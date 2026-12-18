import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {monthLater,encodeData,liqpaySignature,createTestCheckout,testCallback,professorStatus} from '../server/professor-test.js';
import {hash,COOKIE} from '../server/tutor.js';
const base='https://rozumnyk.pages.dev';
async function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec(readFileSync('migrations/0001_tutor.sql','utf8'));sql.exec(readFileSync('migrations/0003_professor_test.sql','utf8'));
 const db={prepare(query){return{bind(...params){return{async first(){return sql.prepare(query).get(...params)||null;},async run(){return{meta:{changes:Number(sql.prepare(query).run(...params).changes)}};}};}}}};
 const now=Date.parse('2026-12-09T12:00:00Z'),token='c'.repeat(64);
 sql.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run('owner','hash',now);
 sql.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(token),'owner',now+86400000);
 const env={TUTOR_DB:db,PROFESSOR_TEST_ENABLED:'1',PROFESSOR_TEST_USER_ID:'owner',LIQPAY_TEST_PUBLIC_KEY:'sandbox_test_public',LIQPAY_TEST_PRIVATE_KEY:'sandbox_test_private_secret'};
 const request=(body,origin=base,cookie=COOKIE+'='+token)=>new Request(base+'/api/professor',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,Cookie:cookie},body:JSON.stringify(body)});
 const create=()=>createTestCheckout(request({action:'checkout',testOnly:true,amount:1,currency:'USD',user_id:'other',subscribe:1}),env,now);
 const cb=async(value,time=now,key=env.LIQPAY_TEST_PRIVATE_KEY)=>{const data=encodeData(value),signature=liqpaySignature(data,key);return testCallback(new Request(base+'/api/liqpay-test-callback',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({data,signature})}),env,time);};
 return {sql,env,now,token,request,create,cb};
}
test('calendar month preserves Kyiv wall clock, clamps month end and handles DST',()=>{
 assert.equal(new Date(monthLater(Date.parse('2026-01-31T10:15:00Z'))).toISOString(),'2026-02-28T10:15:00.000Z');
 assert.equal(new Date(monthLater(Date.parse('2028-01-31T10:15:00Z'))).toISOString(),'2028-02-29T10:15:00.000Z');
 assert.equal(new Date(monthLater(Date.parse('2026-03-09T10:00:00Z'))).toISOString(),'2026-04-09T09:00:00.000Z');
 assert.equal(new Date(monthLater(Date.parse('2026-10-09T09:00:00Z'))).toISOString(),'2026-11-09T10:00:00.000Z');
 assert.equal(new Date(monthLater(Date.parse('2026-12-31T10:00:00.123Z'))).toISOString(),'2027-01-31T10:00:00.123Z');
});
test('SHA3 signing matches independent Node crypto and documented LiqPay vector',()=>{
 const key='a4825234f4bae72a0be04eafe9e8e2bada209255';
 const data='eyJwdWJsaWNfa2V5IjoiaTAwMDAwMDAwIiwidmVyc2lvbiI6NywiYWN0aW9uIjoicGF5IiwiYW1vdW50IjoiMyIsImN1cnJlbm5jeSI6IlVBSCJ9';
 assert.equal(liqpaySignature(data,key),createHash('sha3-256').update(key+data+key).digest('base64'));
 const documented='eyJwdWJsaWNfa2V5IjoiaTAwMDAwMDAwIiwidmVyc2lvbiI6NywiYWN0aW9uIjoicGF5IiwiYW1vdW50IjoiMyIsImN1cnJlbmN5IjoiVUFIIiwiZGVzY3JpcHRpb24iOiJ0ZXN0Iiwib3JkZXJfaWQiOiIwMDAwMDEifQ==';
 assert.equal(liqpaySignature(documented,key),'0adgJ8F2Ds5HCVkcz4AlmdLMRoIJf7IxsL3QmeFRz/s=');
});
test('checkout is owner-only, test-only, fixed amount, no recurring fields and reuses a pending order',async()=>{
 const f=await fixture();try{
  assert.equal((await createTestCheckout(f.request({action:'checkout',testOnly:true},'https://evil.example'),f.env,f.now)).status,403);
  assert.equal((await createTestCheckout(f.request({action:'checkout',testOnly:true},base,''),f.env,f.now)).status,403);
  f.env.LIQPAY_TEST_PUBLIC_KEY='live_key';assert.equal((await f.create()).status,503);f.env.LIQPAY_TEST_PUBLIC_KEY='sandbox_test_public';
  f.env.LIQPAY_TEST_PRIVATE_KEY='live_secret';assert.equal((await f.create()).status,503);f.env.LIQPAY_TEST_PRIVATE_KEY='sandbox_test_private_secret';
  const pair=await Promise.all([f.create(),f.create()]);const a=await pair[0].json(),b=await pair[1].json();assert.equal(a.order.id,b.order.id);
  const payload=JSON.parse(Buffer.from(a.data,'base64').toString('utf8'));
  assert.equal(payload.amount,'450.00');assert.equal(payload.currency,'UAH');assert.equal(payload.action,'pay');assert.equal(payload.sandbox,1);assert.equal(payload.version,7);
  assert.equal(payload.server_url,base+'/api/liqpay-test-callback');assert(!/subscribe|recurring|card_token|private|owner/.test(JSON.stringify(payload)));
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM professor_test_orders').get().n,1);
 }finally{f.sql.close();}
});
test('forged callbacks, wrong merchant, amount, currency and non-test success cannot confirm a purchase',async()=>{
 const f=await fixture();try{
  const order=(await (await f.create()).json()).order;
  const good={public_key:f.env.LIQPAY_TEST_PUBLIC_KEY,order_id:order.id,action:'pay',amount:450,currency:'UAH',status:'sandbox',payment_id:123};
  assert.equal((await f.cb(good,f.now,'wrong_key')).status,403);
  for(const patch of [{public_key:'sandbox_other'},{amount:1},{currency:'USD'},{action:'subscribe'},{status:'success'},{payment_id:null}])assert.equal((await f.cb({...good,...patch})).status,400);
  assert.equal(f.sql.prepare('SELECT status FROM professor_test_orders').get().status,'pending');
  const results=await Promise.all([f.cb(good),f.cb(good)]);assert(results.every(r=>r.status===200));
  const initial=f.sql.prepare('SELECT * FROM professor_test_orders').get();assert.equal(initial.status,'confirmed');assert.equal(initial.access_until,monthLater(f.now));
  await f.cb(good,f.now+86400000);assert.equal(f.sql.prepare('SELECT access_until FROM professor_test_orders').get().access_until,initial.access_until);
  await f.cb({...good,status:'processing'});assert.equal(f.sql.prepare('SELECT status FROM professor_test_orders').get().status,'confirmed');
  await f.cb({...good,status:'reversed'});await f.cb(good);const reversed=f.sql.prepare('SELECT * FROM professor_test_orders').get();assert.equal(reversed.status,'reversed');assert.equal(reversed.access_until,null);
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM tutor_requests').get().n,0);
 }finally{f.sql.close();}
});
test('status comes from the database and no callback personal data is retained',async()=>{
 const f=await fixture();try{
  const order=(await (await f.create()).json()).order;
  const request=new Request(base+'/api/professor?order='+order.id+'&status=success',{headers:{Cookie:COOKIE+'='+f.token}});
  assert.equal((await (await professorStatus(request,f.env,f.now)).json()).order.status,'pending');
  assert.equal((await (await professorStatus(new Request(request.url),f.env,f.now)).json()).canTest,false);
  await f.cb({public_key:f.env.LIQPAY_TEST_PUBLIC_KEY,order_id:order.id,action:'pay',amount:'450.00',currency:'UAH',status:'sandbox',payment_id:777,sender_phone:'PRIVATE_PHONE',sender_card_mask2:'PRIVATE_CARD',sender_first_name:'PRIVATE_NAME'});
  assert(!JSON.stringify(f.sql.prepare('SELECT * FROM professor_test_orders').all()).includes('PRIVATE_'));
  f.sql.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run('someone_else','other_hash',f.now);
  f.sql.prepare('UPDATE professor_test_orders SET user_id=?').run('someone_else');assert.equal((await professorStatus(request,f.env,f.now)).status,404);
 }finally{f.sql.close();}
});
