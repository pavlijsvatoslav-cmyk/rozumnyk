import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {requestEmailCode,verifyEmailCode,normalizeEmail,sendCode} from '../server/tutor-email.js';
import {dayKey} from '../server/tutor.js';
function fixture(){
 const sql=new DatabaseSync(':memory:');
 sql.exec(readFileSync('migrations/0001_tutor.sql','utf8'));sql.exec(readFileSync('migrations/0002_tutor_email.sql','utf8'));
 const db={prepare(query){return{bind(...params){return{async first(){return sql.prepare(query).get(...params)||null;},async run(){return {meta:{changes:Number(sql.prepare(query).run(...params).changes)}};}};}}},async batch(items){sql.exec('BEGIN');try{const results=items.map(s=>s.run());sql.exec('COMMIT');return await Promise.all(results);}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const env={TUTOR_EMAIL_ENABLED:'1',TUTOR_EMAIL_SECRET:'test-secret-only-'.repeat(4),BREVO_API_KEY:'test-key-only',TUTOR_EMAIL_FROM:'sender@example.com'};
 const request=new Request('https://study.local/api/tutor',{headers:{'CF-Connecting-IP':'192.0.2.1'}}),sent=[];
 const sender=async(env,address,code,id)=>sent.push({address,code,id});
 const send=(email,now=Date.now(),transport=sender)=>requestEmailCode(request,{email},db,env,now,transport);
 const verify=(email,code,now=Date.now())=>verifyEmailCode(request,{email,code},db,env,now);
 return{sql,db,env,send,verify,sent};
}
test('email validation and inactive setup never send or collect an address',async()=>{
 const f=fixture();f.env.TUTOR_EMAIL_ENABLED='0';assert.equal((await f.send('a@example.com')).status,503);assert.equal(f.sent.length,0);
 for(const email of ['x@example.com\r\nBcc: victim@example.com','a@@x.com','a..b@x.com','a@x.com,b@y.com','<a@x.com>'])assert.equal(normalizeEmail(email),null);
 assert.equal(normalizeEmail('  First.Last+study@Googlemail.com ').identity,'firstlast@gmail.com');
});
test('verified mailbox keeps quota across new codes, aliases and sessions; no raw address or code in DB',async()=>{
 const f=fixture(),now=Date.now(),email='first.last+study@gmail.com';
 const request=await f.send(email,now),body=await request.json();assert.equal(request.status,200);assert(body.sent);assert(!JSON.stringify(body).includes(f.sent[0].code));
 assert.equal((await f.verify('other@gmail.com',f.sent[0].code,now)).status,401);
 const accepted=await f.verify(email,f.sent[0].code,now);assert.equal(accepted.status,200);assert.match(accepted.headers.get('Set-Cookie'),/HttpOnly; Secure; SameSite=Lax/);assert.equal((await accepted.json()).remaining,6);
 assert.equal((await f.verify(email,f.sent[0].code,now)).status,401);
 const user=f.sql.prepare('SELECT * FROM tutor_users').get();
 f.sql.prepare('INSERT INTO tutor_requests VALUES(?,?,?,?,?,?,?)').run(crypto.randomUUID(),user.id,dayKey(now),'hash','done','Test answer',now);
 assert.equal((await f.send('firstlast@gmail.com',now+61000)).status,200);
 const second=await f.verify('FirstLast@gmail.com',f.sent[1].code,now+61000);assert.equal(second.status,200);assert.equal((await second.json()).remaining,5);
 assert.equal(f.sql.prepare('SELECT COUNT(*) AS n FROM tutor_users').get().n,1);
 for(const table of ['tutor_users','tutor_email_challenges','tutor_email_limits']){
  const rows=JSON.stringify(f.sql.prepare('SELECT * FROM '+table).all());assert(!rows.includes('gmail.com'));assert(!rows.includes(f.sent[1].code));
 }
});
test('cooldown, expiry, concurrent single-use verification and failed provider',async()=>{
 const f=fixture(),now=Date.now();await f.send('a@example.com',now);
 assert.equal((await f.send('a@example.com',now+1000)).status,429);
 const results=await Promise.all([f.verify('a@example.com',f.sent[0].code,now),f.verify('a@example.com',f.sent[0].code,now)]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,401]);
 const g=fixture();await g.send('a@example.com',now);assert.equal((await g.verify('a@example.com',g.sent[0].code,now+900001)).status,401);
 const h=fixture();assert.equal((await h.send('a@example.com',now,async()=>{throw Error('Provider failure with sensitive text');})).status,503);
 assert.equal(h.sql.prepare('SELECT COUNT(*) AS n FROM tutor_users').get().n,0);
 assert.equal(h.sql.prepare('SELECT COUNT(*) AS n FROM tutor_email_challenges').get().n,0);
});
test('resending does not reset guessing limit; disabled account cannot be re-enabled',async()=>{
 const f=fixture(),now=Math.floor(Date.now()/900000)*900000+1000;await f.send('a@example.com',now);
 let wrong='11111111';if(wrong===f.sent[0].code)wrong='22222222';
 for(let i=0;i<8;i++)assert.equal((await f.verify('a@example.com',wrong,now)).status,401);
 await f.send('a@example.com',now+61000);
 assert.equal((await f.verify('a@example.com',f.sent[1].code,now+61000)).status,429);
 const g=fixture();await g.send('b@example.com',now);await g.verify('b@example.com',g.sent[0].code,now);
 g.sql.exec('UPDATE tutor_users SET enabled=0');await g.send('b@example.com',now+61000);
 assert.equal((await g.verify('b@example.com',g.sent[1].code,now+61000)).status,403);
});
test('Brevo sends only to requested mailbox and confirms provider acceptance',async()=>{
 const f=fixture();let payload;
 await sendCode(f.env,'a@example.com','12345678','test-id',async(url,options)=>{assert.equal(url,'https://api.brevo.com/v3/smtp/email');payload=JSON.parse(options.body);assert.equal(options.headers['api-key'],'test-key-only');return Response.json({messageId:'test-message'},{status:201});});
 assert.deepEqual(payload.to,[{email:'a@example.com'}]);assert(!payload.cc&&!payload.bcc);assert(payload.textContent.includes('12345678'));assert(payload.htmlContent.includes('12345678'));
 await assert.rejects(()=>sendCode(f.env,'a@example.com','12345678','test-id',async()=>Response.json({error:'bad'},{status:403})),/email_provider/);
});
