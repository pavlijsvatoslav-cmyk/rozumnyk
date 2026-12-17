import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {progress} from '../server/progress.js';
import {hash,COOKIE} from '../server/tutor.js';
const db=new DatabaseSync(':memory:');
for(const file of ['0001_tutor','0007_study_progress'])db.exec(readFileSync('migrations/'+file+'.sql','utf8'));
const env={TUTOR_DB:{prepare(q){return {bind(...vals){return {async first(){return db.prepare(q).get(...vals)},async run(){return {meta:db.prepare(q).run(...vals)}}}}}}}};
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