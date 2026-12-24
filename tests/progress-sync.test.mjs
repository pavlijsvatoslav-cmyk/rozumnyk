import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {progress} from '../server/progress.js';
import {hash,COOKIE} from '../server/tutor.js';
const db=new DatabaseSync(':memory:');
for(const file of ['0001_tutor','0007_study_progress'])db.exec(readFileSync('migrations/'+file+'.sql','utf8'));
const env={TUTOR_DB:{prepare(q){return {async run(){return {meta:db.prepare(q).run()}},bind(...vals){return {async first(){return db.prepare(q).get(...vals)},async run(){return {meta:db.prepare(q).run(...vals)}}}}}}}};
const now=Date.now(),origin='https://study.local',keys={5:{math:[{},{}]},6:{math:[{}]}};
for(const letter of ['a','b','c']){
 const id=letter==='c'?'guest':'email:'+letter;
 db.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run(id,letter,now);
 db.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(letter.repeat(64)),id,now+600000);
}
async function call(letter,post,grade=5,from=origin){
 const headers={'Content-Type':'application/json',Cookie:COOKIE+'='+letter.repeat(64),Origin:from};
 const req=new Request(origin+'/api/progress?grade='+grade,{headers,method:post?'POST':'GET',body:JSON.stringify(post)});
 const r=await progress(req,env,keys,now);
 assert.equal(r.headers.get('cache-control'),'no-store');
 return {status:r.status,...await r.json()};
}
test('only active email accounts, correct session and same origin',async()=>{
 for(const key of ['z','c'])assert.equal((await call(key)).status,401);
 const {proof}=await call('a');
 assert.equal((await call('b',{proof,passed:[]})).status,409);
 assert.equal((await call('a',{proof,passed:[]},6)).status,409);
 assert.equal((await call('a',{proof,passed:[]},5,'https://other.local')).status,403);
});
test('rejects unknown lessons, arbitrary private fields and invalid marks',async()=>{
 const {proof}=await call('a');
 for(const record of [['math',3,4,5,now],['math',1,6,5,now],['math',1,4,5,now,'note'],['toString',1,4,5,now]]){
  assert.equal((await call('a',{proof,passed:[record]})).status,400);
 }
});
test('merge keeps best, stays separate by account and grade, supports concurrent devices',async()=>{
 const {proof}=await call('a');
 const send=passed=>call('a',{proof,passed});
 const [x,y]=await Promise.all([send([['math',1,5,5,now-1]]),send([['math',2,4,5,now]])]);
 assert.equal(x.status,200);assert.equal(y.status,200);
 const res=await send([['math',1,4,5,now]]);
 assert.equal(res.passed.length,2);assert.equal(res.passed.find(r=>r[1]===1)[2],5);
 assert.deepEqual((await send([])).passed,res.passed);
 assert.equal((await call('b')).count,0);
 assert.equal((await call('a',undefined,6)).count,0);
});
test('island snapshots require the same session and grade, disallow private fields, and preserve awards',async()=>{
 const {proof}=await call('a');
 const read=async()=>call('a',{proof,island:'view'});
 assert.equal((await read()).snapshot,null);
 const base={hero:'nova',pet:'fox',world:'grove',owned:['bow'],worn:['bow'],wins:['words'],days:[[20325,1]],missions:['garden']};
 const post={proof,island:'merge',revision:0,snapshot:base};
 const town={0:true,1:false,2:true,night:true,weather:2};
 for(const invalid of [null,[],{}, {...town,name:'private'}, {...town,night:1},{...town,0:2},{...town,weather:-1},{...town,weather:'2'}]){
  assert.equal((await call('a',{...post,snapshot:{...base,town:invalid}})).status,400);
 }
 for(const patch of [{name:'private'},{xp:500},{wins:['bad']},{worn:['moon']},{days:[[2,4096]]},{owned:['bow','bow']},{hero:'invalid'},{missions:['x']}]){
  assert.equal((await call('a',{...post,snapshot:{...base,...patch}})).status,400);
 }
 assert.equal((await call('b',post)).status,409);
 assert.equal((await call('a',post,6)).status,409);
 assert.equal((await call('a',post,5,'https://other.local')).status,403);
 const parallel=await Promise.all([call('a',post),call('a',post)]);
 assert.deepEqual(parallel.map(r=>r.status).sort(),[200,409]);
 const saved=await read();
 assert.equal(saved.revision,1);assert.deepEqual(saved.snapshot,base);
 const newer={...base,town,pet:'cat',world:'ice',owned:['moon'],worn:[],days:[[20325,512],[20326,4]],wins:['math']};
 const merged=await call('a',{...post,snapshot:newer,revision:1});
 assert.deepEqual(merged.snapshot,{...newer,days:[[20325,513],[20326,4]],wins:['math','words'],owned:['moon','bow']});
 assert.equal((await call('a',post)).status,409);
 const legacy=await call('a',{...post,revision:2});
 assert.deepEqual(legacy.snapshot.town,town);
 const clear={0:false,1:false,2:false,night:false,weather:0};
 const removed=await call('a',{...post,revision:3,snapshot:{...base,town:clear}});
 assert.deepEqual(removed.snapshot.town,clear);
 for(const [letter,grade] of [['a',6],['b',5]]){
  const other=await call(letter,undefined,grade);
  assert.equal((await call(letter,{proof:other.proof,island:'view'},grade)).snapshot,null);
 }
});
test('local island transfer keeps the nickname local and merges time independent award ids',async()=>{
 const {snapshot,restore}=await import('../web/src/islandTransfer.js');
 const {profile,updateProfile}=await import('../web/src/universe.js');
 const {credit,rewards}=await import('../web/src/rewards.js');
 const data=new Map();
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.window=new EventTarget();
 try{
  updateProfile(5,p=>({...p,name:'Private',world:'ice',wins:['words'],owned:['crown'],worn:['crown']}));
  credit(5,['daily:20100:uk:1','daily:20100:geo:2','mission:garden','plan:2025-02-15'],false);
  const original=rewards(5,[]).xp;
  const saved=snapshot(5);
  assert(!JSON.stringify(saved).includes('Private'));
  data.clear();
  restore(5,saved);restore(5,saved);
  assert.deepEqual(profile(5).owned,['crown']);
  assert.equal(profile(5).name,'Комета');
  assert.equal(rewards(5,[]).xp,original);
  assert.equal(rewards(6,[]).xp,0);
  assert.deepEqual(profile(6).wins,[]);
 }finally{delete globalThis.localStorage;delete globalThis.window}
});

test('layout transfer is optional and scoped to one grade, including older local data',async()=>{
 const {snapshot,restore}=await import('../web/src/islandTransfer.js');
 const {townKey,readTown}=await import('../web/src/universe.js');
 const map=new Map();
 globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 try{
  const legacy=snapshot(5);
  assert.equal(legacy.town,undefined);
  const current={0:true,1:true,2:true,night:true,weather:2};
  localStorage.setItem(townKey(5),JSON.stringify({...current,notes:'private'}));
  assert.deepEqual(snapshot(5).town,current);
  assert.equal(snapshot(5,false).town,undefined);
  assert.equal(snapshot(6).town,undefined);
  restore(5,legacy);assert.deepEqual(readTown(5),current);
  const daytime={...current,night:false,weather:0};
  restore(5,{...legacy,town:daytime},false);assert.deepEqual(readTown(5),current);
  restore(5,{...legacy,town:daytime});assert.deepEqual(readTown(5),daytime);
  localStorage.setItem(townKey(5),JSON.stringify({1:true,weather:1}));
  assert.deepEqual(snapshot(5).town,{0:false,1:true,2:false,night:false,weather:1});
 }finally{delete globalThis.localStorage}
});
