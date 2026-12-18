import {json,startSession} from './tutor.js';
const encoder=new TextEncoder();
const TTL=15*60*1000;
export function normalizeEmail(value){
  if(typeof value!=='string')return null;
  const email=value.trim().toLowerCase();
  if(email.length>254||! /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(email))return null;
  let [local,domain]=email.split('@');
  if(local.length>64||local.startsWith('.')||local.endsWith('.')||local.includes('..'))return null;
  // Gmail aliases belong to the same mailbox and must share the same quota.
  if(domain==='googlemail.com')domain='gmail.com';
  if(domain==='gmail.com')local=local.split('+')[0].replaceAll('.','');
  if(!local)return null;
  return {address:email,identity:local+'@'+domain};
}
export function emailReady(env){return env.TUTOR_EMAIL_ENABLED==='1'&&typeof env.TUTOR_EMAIL_SECRET==='string'&&env.TUTOR_EMAIL_SECRET.length>=32&&Boolean(env.BREVO_API_KEY)&&Boolean(normalizeEmail(env.TUTOR_EMAIL_FROM));}
async function digest(env,value){
  const key=await crypto.subtle.importKey('raw',encoder.encode(env.TUTOR_EMAIL_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
}
function code8(){let n;do{n=crypto.getRandomValues(new Uint32Array(1))[0];}while(n>=4200000000);return String(n%100000000).padStart(8,'0');}
async function limit(db,bucket,max,now,windowMs,cooldown=0){
  return db.prepare('INSERT INTO tutor_email_limits(bucket,attempts,next_at,expires_at) VALUES(?,1,?,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1,next_at=excluded.next_at WHERE attempts<? AND next_at<=? RETURNING attempts')
    .bind(bucket,now+cooldown,now+windowMs,max,now).first();
}
export async function cleanEmail(db,now){await db.batch([
  db.prepare('DELETE FROM tutor_email_challenges WHERE expires_at<?').bind(now),
  db.prepare('DELETE FROM tutor_email_limits WHERE expires_at<?').bind(now),
]);}
export async function sendCode(env,address,code,id,transport=fetch){
  const text='Твій код входу до ШІ-помічника Розумника: '+code+'\n\nКод діє 15 хвилин і лише один раз. Введи його на https://rozumnyk.pages.dev/tutor\nНікому не передавай цей код. Якщо ти не просив/просила код, просто проігноруй цей лист.\nПовторний вхід не поновлює денний ліміт запитів.';
  const response=await transport('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'Content-Type':'application/json','api-key':env.BREVO_API_KEY},signal:AbortSignal.timeout(15000),body:JSON.stringify({sender:{name:'Розумник',email:env.TUTOR_EMAIL_FROM},to:[{email:address}],subject:'Твій код входу — Розумник',textContent:text,htmlContent:'<html lang="uk"><body><h1>Твій код входу</h1><p style="font-size:32px;letter-spacing:6px"><strong>'+code+'</strong></p><p>Код діє 15 хвилин і лише один раз.</p><p>Введи його на <a href="https://rozumnyk.pages.dev/tutor">сайті Розумника</a>. Нікому не передавай код.</p><p>Якщо ти не просив/просила код, проігноруй лист. Повторний вхід не поновлює денний ліміт.</p></body></html>',headers:{IdempotencyKey:id}})});
  if(!response.ok)throw Error('email_provider');
  const result=await response.json();
  if(typeof result.messageId!=='string')throw Error('email_provider');
}
export async function requestEmailCode(request,body,db,env,now=Date.now(),sender=sendCode){
  if(!emailReady(env))return json({error:'Надсилання листів ще налаштовується. Поки що можна увійти з раніше отриманим кодом.'},503);
  const email=normalizeEmail(body.email);
  if(!email)return json({error:'Перевір адресу електронної пошти.'},400);
  await cleanEmail(db,now);
  const emailKey=await digest(env,'email:'+email.identity),ipKey=await digest(env,'ip:'+(request.headers.get('CF-Connecting-IP')||'unknown'));
  const quarter=Math.floor(now/TTL),day=Math.floor(now/86400000);
  if(!await limit(db,'send-ip:'+quarter+':'+ipKey,5,now,TTL)||!await limit(db,'send-mail:'+day+':'+emailKey,3,now,86400000,60000))return json({error:'Забагато запитів листа. Повторити можна не частіше ніж раз на хвилину та до трьох разів на добу для однієї пошти.'},429,{'Retry-After':'60'});
  if(!await limit(db,'send-global:'+day,40,now,86400000))return json({error:'На сьогодні надсилання нових кодів призупинено. Спробуй завтра.'},429);
  const code=code8(),id=crypto.randomUUID(),codeHash=await digest(env,'code:'+emailKey+':'+code);
  await db.prepare('INSERT INTO tutor_email_challenges(id,email_key,code_hash,created_at,expires_at) VALUES(?,?,?,?,?)').bind(id,emailKey,codeHash,now,now+TTL).run();
  try{
    await sender(env,email.address,code,id);
    await db.prepare('UPDATE tutor_email_challenges SET sent=1 WHERE id=?').bind(id).run();
  }catch{
    await db.prepare('DELETE FROM tutor_email_challenges WHERE id=?').bind(id).run();
    return json({error:'Не вдалося підтвердити надсилання. Зачекай хвилину й замов новий код. Денний ліміт запитань не змінено.'},503);
  }
  return json({sent:true,expiresIn:900,retryAfter:60,message:'Лист передано поштовому сервісу. Перевір вхідні та папку «Спам».'});
}
export async function verifyEmailCode(request,body,db,env,now=Date.now()){
  if(!emailReady(env))return json({error:'Вхід через пошту ще налаштовується.'},503);
  const email=normalizeEmail(body.email),code=typeof body.code==='string'?body.code.trim():'';
  if(!email||! /^\d{8}$/.test(code))return json({error:'Введи свою пошту й 8 цифр із листа.'},400);
  await cleanEmail(db,now);
  const emailKey=await digest(env,'email:'+email.identity),ipKey=await digest(env,'ip:'+(request.headers.get('CF-Connecting-IP')||'unknown')),quarter=Math.floor(now/TTL);
  if(!await limit(db,'verify-ip:'+quarter+':'+ipKey,20,now,TTL)||!await limit(db,'verify-mail:'+quarter+':'+emailKey,8,now,TTL))return json({error:'Забагато спроб. Зачекай 15 хвилин і замов новий код.'},429);
  const codeHash=await digest(env,'code:'+emailKey+':'+code);
  const claimed=await db.prepare('UPDATE tutor_email_challenges SET consumed=1 WHERE id=(SELECT id FROM tutor_email_challenges WHERE email_key=? AND code_hash=? AND sent=1 AND consumed=0 AND expires_at>? ORDER BY created_at DESC LIMIT 1) AND consumed=0 RETURNING id').bind(emailKey,codeHash,now).first();
  if(!claimed)return json({error:'Код не підійшов, уже використаний або прострочений. Перевір пошту й код або замов новий.'},401);
  // A stable pseudonymous user ID preserves quota across codes and devices.
  const userId='email:'+emailKey;
  await db.batch([
    db.prepare('UPDATE tutor_email_challenges SET consumed=1 WHERE email_key=? AND created_at<=?').bind(emailKey,now),
    db.prepare('INSERT OR IGNORE INTO tutor_users(id,code_hash,enabled,created_at) VALUES(?,?,1,?)').bind(userId,await digest(env,'legacy-disabled:'+crypto.randomUUID()),now),
  ]);
  const user=await db.prepare('SELECT id FROM tutor_users WHERE id=? AND enabled=1').bind(userId).first();
  if(!user)return json({error:'Цей доступ недоступний. Звернися до адміністратора.'},403);
  return startSession(user,db,now);
}
