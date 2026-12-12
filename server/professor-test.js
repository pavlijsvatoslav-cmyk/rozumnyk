import {sha3_256} from '@noble/hashes/sha3.js';
import {json,readBody,session} from './tutor.js';

const ORIGIN='https://rozumnyk.pages.dev';
const CHECKOUT='https://www.liqpay.ua/api/3/checkout';
const PRICE=45000;
const encoder=new TextEncoder();
const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function parts(ms){return Object.fromEntries(formatter.formatToParts(new Date(ms)).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));}
function wallTime(ms){const p=parts(ms);return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);}
export function monthLater(ms){
  const p=parts(ms),month=p.month===12?1:p.month+1,year=p.month===12?p.year+1:p.year;
  const day=Math.min(p.day,new Date(Date.UTC(year,month,0)).getUTCDate());
  const target=Date.UTC(year,month-1,day,p.hour,p.minute,p.second);
  const offsets=new Set([-36,0,36].map(h=>{const n=target+h*3600000;return wallTime(n)-n;}));
  const candidates=[...offsets].map(offset=>target-offset).sort((a,b)=>a-b);
  // At an autumn overlap choose the earlier instant; at a spring gap move forward.
  const exact=candidates.find(n=>wallTime(n)===target);
  const chosen=exact??candidates.filter(n=>wallTime(n)>target).sort((a,b)=>wallTime(a)-wallTime(b))[0];
  if(chosen===undefined)throw Error('month_boundary');
  return chosen+(ms%1000);
}
function base64(bytes){return btoa(String.fromCharCode(...bytes));}
export function encodeData(value){return base64(encoder.encode(JSON.stringify(value)));}
export function liqpaySignature(data,key){return base64(sha3_256(encoder.encode(key+data+key)));}
async function validSignature(data,signature,key){
  if(typeof signature!=='string'||! /^[A-Za-z0-9+/]{43}=$/.test(signature))return false;
  const expected=encoder.encode(liqpaySignature(data,key)),received=encoder.encode(signature);
  // WebCrypto verifies the fixed-size values without a JS early-exit comparison.
  const hmac=await crypto.subtle.importKey('raw',crypto.getRandomValues(new Uint8Array(32)),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
  const tag=await crypto.subtle.sign('HMAC',hmac,expected);
  return crypto.subtle.verify('HMAC',hmac,tag,received);
}
function credentialsReady(env){
  return env.PROFESSOR_TEST_ENABLED==='1'&&Boolean(env.TUTOR_DB)&&
    typeof env.LIQPAY_TEST_PUBLIC_KEY==='string'&&/^sandbox_[A-Za-z0-9_-]{3,160}$/.test(env.LIQPAY_TEST_PUBLIC_KEY)&&
    typeof env.LIQPAY_TEST_PRIVATE_KEY==='string'&&/^sandbox_[A-Za-z0-9_-]{8,250}$/.test(env.LIQPAY_TEST_PRIVATE_KEY);
}
function allowed(user,env){return Boolean(user&&env.PROFESSOR_TEST_USER_ID&&user.id===env.PROFESSOR_TEST_USER_ID);}
async function limitedText(request,max){
  const reader=request.body?.getReader();if(!reader)return '';
  let bytes=0,chunks=[];
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>max){await reader.cancel();return null;}chunks.push(value);}
  const data=new Uint8Array(bytes);let at=0;for(const c of chunks){data.set(c,at);at+=c.length;}return new TextDecoder('utf-8',{fatal:true}).decode(data);
}
function publicOrder(order,now){
  return {id:order.id,status:order.status==='pending'&&order.expires_at<=now?'expired':order.status,createdAt:order.created_at,expiresAt:order.expires_at,accessUntil:order.access_until,amount:450,currency:'UAH',sandbox:true};
}
export async function professorStatus(request,env,now=Date.now()){
  if(!env.TUTOR_DB)return json({canTest:false,selling:false});
  const db=env.TUTOR_DB.withSession?env.TUTOR_DB.withSession('first-primary'):env.TUTOR_DB;
  const user=await session(request,db,now);
  if(!allowed(user,env))return json({canTest:false,selling:false});
  const id=new URL(request.url).searchParams.get('order');
  let order=null;
  if(id){
    if(! /^test_[a-f0-9-]{36}$/.test(id))return json({error:'Некоректне замовлення.'},400);
    order=await db.prepare('SELECT * FROM professor_test_orders WHERE id=? AND user_id=?').bind(id,user.id).first();
    if(!order)return json({error:'Замовлення не знайдено.'},404);
  }
  return json({canTest:true,configured:credentialsReady(env),selling:false,...(order?{order:publicOrder(order,now)}:{})});
}
export async function createTestCheckout(request,env,now=Date.now()){
  const parsed=await readBody(request);if(parsed.error)return parsed.error;
  if(new URL(request.url).origin!==ORIGIN)return json({error:'Тест доступний лише на основній адресі сайту.'},403);
  if(!credentialsReady(env))return json({error:'Тестові ключі LiqPay ще не підключені. Реальна оплата вимкнена.'},503);
  const db=env.TUTOR_DB.withSession?env.TUTOR_DB.withSession('first-primary'):env.TUTOR_DB;
  const user=await session(request,db,now);
  if(!allowed(user,env))return json({error:'Тест доступний лише власнику сайту після входу.'},403);
  if(parsed.body.action!=='checkout'||parsed.body.testOnly!==true)return json({error:'Потрібно підтвердити тестовий режим.'},400);
  await db.prepare('DELETE FROM professor_test_orders WHERE created_at<?').bind(now-90*86400000).run();
  let order=await db.prepare("SELECT * FROM professor_test_orders WHERE user_id=? AND status='pending' AND expires_at>? ORDER BY created_at DESC LIMIT 1").bind(user.id,now).first();
  if(!order){
    const id='test_'+crypto.randomUUID(),expires=now+30*60000;
    await db.prepare("INSERT INTO professor_test_orders(id,user_id,created_at,expires_at) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM professor_test_orders WHERE user_id=? AND created_at>?)<5 AND NOT EXISTS(SELECT 1 FROM professor_test_orders WHERE user_id=? AND status='pending' AND expires_at>?)")
      .bind(id,user.id,now,expires,user.id,now-86400000,user.id,now).run();
    order=await db.prepare("SELECT * FROM professor_test_orders WHERE user_id=? AND status='pending' AND expires_at>? ORDER BY created_at DESC LIMIT 1").bind(user.id,now).first();
  }
  if(!order)return json({error:'Доступно до п’яти тестових замовлень на добу. Спробуй пізніше.'},429);
  const payload={public_key:env.LIQPAY_TEST_PUBLIC_KEY,version:7,action:'pay',amount:'450.00',currency:'UAH',description:'ТЕСТ — ПРОФЕСОР, 1 місяць, без автопродовження',order_id:order.id,sandbox:1,language:'uk',paytypes:'card',expired_date:new Date(order.expires_at).toISOString().slice(0,19).replace('T',' '),result_url:ORIGIN+'/tutor?professor_order='+order.id+'#professor',server_url:ORIGIN+'/api/liqpay-test-callback'};
  const data=encodeData(payload);
  return json({checkoutUrl:CHECKOUT,data,signature:liqpaySignature(data,env.LIQPAY_TEST_PRIVATE_KEY),order:publicOrder(order,now),estimatedAccessUntil:monthLater(now),sandbox:true});
}
export async function testCallback(request,env,now=Date.now()){
  if(!credentialsReady(env))return json({error:'Test integration unavailable'},503);
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/x-www-form-urlencoded'))return json({error:'Invalid callback format'},415);
  const raw=await limitedText(request,24000);if(raw===null)return json({error:'Callback too large'},413);
  const form=new URLSearchParams(raw),data=form.get('data'),signature=form.get('signature');
  if(form.getAll('data').length!==1||form.getAll('signature').length!==1||typeof data!=='string'||data.length>18000||! /^[A-Za-z0-9+/]+={0,2}$/.test(data))return json({error:'Invalid callback'},400);
  if(!await validSignature(data,signature,env.LIQPAY_TEST_PRIVATE_KEY))return json({error:'Invalid signature'},403);
  let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(data),c=>c.charCodeAt(0))));}catch{return json({error:'Invalid callback'},400);}
  if(!value||typeof value!=='object'||Array.isArray(value))return json({error:'Invalid callback'},400);
  const amount=String(value.amount);
  if(value.public_key!==env.LIQPAY_TEST_PUBLIC_KEY||value.action!=='pay'||value.currency!=='UAH'||! /^450(?:\.0{1,2})?$/.test(amount)||! /^test_[a-f0-9-]{36}$/.test(value.order_id||''))return json({error:'Payment details mismatch'},400);
  const db=env.TUTOR_DB.withSession?env.TUTOR_DB.withSession('first-primary'):env.TUTOR_DB;
  const order=await db.prepare('SELECT * FROM professor_test_orders WHERE id=?').bind(value.order_id).first();
  if(!order||order.amount_minor!==PRICE)return json({error:'Order not found'},404);
  if(value.status==='reversed'){
    await db.prepare("UPDATE professor_test_orders SET status='reversed',access_until=NULL WHERE id=? AND status!='reversed'").bind(order.id).run();
  }else if(value.status==='sandbox'||(value.status==='success'&&String(value.sandbox)==='1')){
    if(! /^(?:[0-9]{1,30}|sandbox_[a-zA-Z0-9_-]{1,100})$/.test(String(value.payment_id||'')))return json({error:'Missing payment reference'},400);
    await db.prepare("UPDATE professor_test_orders SET status='confirmed',confirmed_at=?,access_until=?,payment_id=? WHERE id=? AND status='pending'").bind(now,monthLater(now),String(value.payment_id),order.id).run();
  }else if(value.status==='success')return json({error:'Non-test payment rejected'},400);
  else if(['error','failure'].includes(value.status)){
    await db.prepare("UPDATE professor_test_orders SET status='failed' WHERE id=? AND status='pending'").bind(order.id).run();
  }
  // Never persist the callback body: it can contain card data, names and phone numbers.
  // This table is deliberately disconnected from the AI quota and real entitlements.
  return json({ok:true});
}
