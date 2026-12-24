import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {league,monday,questions} from '../server/league.js';
import {hash,COOKIE} from '../server/tutor.js';
const db=new DatabaseSync(':memory:');
for(const file of ['0001_tutor','0007_study_progress'])db.exec(readFileSync('migrations/'+file+'.sql','utf8'));
const env={TUTOR_DB:{prepare(q){return {async run(){return {meta:db.prepare(q).run()}},bind(...vals){return {async all(){return {results:db.prepare(q).all(...vals)}},async first(){return db.prepare(q).get(...vals)},async run(){return {meta:db.prepare(q).run(...vals)}}}}}}}};
const now=Date.now(),origin='https://study.local';
for(const letter of ['a','b','c']){
 const id=letter==='c'?'guest':'email:'+letter;
 db.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run(id,letter,now);
 db.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(letter.repeat(64)),id,now+600000);
}


async function api(letter,body,grade=9){
 const r=await league(new Request(origin+'/api/league?grade='+grade,{method:body?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json',Cookie:COOKIE+'='+letter.repeat(64)},body:JSON.stringify(body)}),env,now);
 return {code:r.status,...await r.json()}
}
test('weekly boundaries and ten valid questions per grade',()=>{
 assert.equal(monday(Date.parse('2026-11-15T21:59:00Z')),'2026-11-09');
 assert.equal(monday(Date.parse('2026-11-15T22:00:00Z')),'2026-11-16');
 for(let grade=5;grade<=11;grade++)for(let i=0;i<52;i++){
  const bank=questions(grade,monday(now+604800000*i));
  assert.equal(new Set(bank.map(q=>q.question)).size,10);
  for(const q of bank)assert(q.options.includes(q.answer));
 }
});
test('email only, opt in, one result, separate classes, hidden on exit',async()=>{
 assert.equal((await api('c')).code,401);
 const {proof,week}=await api('a'),join={proof,action:'join'};
 assert.equal((await api('b',join)).code,409);
 assert.equal((await api('a',join,6)).code,409);
 const me=await api('a',join);
 assert(!me.questions.some(q=>'answer' in q));
 const answers=questions(9,week).map(q=>q.options.indexOf(q.answer));
 const post={proof,action:'finish',answers};
 assert.equal((await api('a',{...post,answers:[1]})).code,400);
 assert.equal((await api('a',post)).score,10);
 assert.equal((await api('a',{...post,answers:answers.map(i=>(i+1)%4)})).score,10);
 const other=await api('b',{action:'join',proof:(await api('b')).proof});
 assert.deepEqual(other.board,[{alias:me.alias,score:10}]);
 assert.equal((await api('a',{proof,action:'leave'})).joined,false);
 assert.deepEqual((await api('b')).board,[]);
 assert.equal((await api('a',join)).score,10);
});
