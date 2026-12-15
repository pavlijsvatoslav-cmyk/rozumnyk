import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {community,validateMaterial} from '../server/community.js';
import {COOKIE,hash} from '../server/tutor.js';
const base='https://study.local';
async function fixture(){
 const sql=new DatabaseSync(':memory:');for(const name of ['0001_tutor','0004_community','0005_community_images','0006_community_text'])sql.exec(readFileSync('migrations/'+name+'.sql','utf8'));
 const db={prepare(query){return {bind(...params){return {async first(){return sql.prepare(query).get(...params)||null;},async all(){return {results:sql.prepare(query).all(...params)};},async run(){return {meta:{changes:Number(sql.prepare(query).run(...params).changes)}};}};}};},async batch(statements){sql.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sql.exec('COMMIT');return out;}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const now=Date.now(),tokens={author:'a'.repeat(64),reader:'b'.repeat(64),other:'c'.repeat(64),mod:'d'.repeat(64),legacy:'e'.repeat(64)};
 for(const [role,token] of Object.entries(tokens)){const id=role==='legacy'?'legacy':'email:'+role;sql.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run(id,role,now);sql.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(token),id,now+86400000);}
 const env={TUTOR_DB:db,COMMUNITY_MODERATOR_ID:'email:mod'};
 const call=async(role,query={},body,origin=base)=>{const request=new Request(base+'/api/community?'+new URLSearchParams(query),{method:body?'POST':'GET',headers:{...(role?{Cookie:COOKIE+'='+tokens[role]}:{}),...(body?{'Content-Type':'application/json',Origin:origin}:{})},...(body?{body:JSON.stringify(body)}:{})});const r=await community(request,env,now);return {status:r.status,body:await r.json()};};
 const material=(kind='quiz')=>({kind,title:'Вода та МОЛЕКУЛИ',summary:'Пояснюємо будову води простими словами.',subject:'Хімія',grade:7,author:'Дослідник',items:kind==='quiz'?Array.from({length:3},(_,i)=>({question:'Запитання '+(i+1)+' про воду?',options:['Вода','Повітря'],correct:0,explanation:'Це вода, тому що вона складається з молекул H₂O.'})):[{title:'Будова води',body:'У молекулі води два атоми Гідрогену і один Оксигену.'}]});
 const create=async(kind='quiz')=>(await call('author',{}, {action:'save',material:material(kind)})).body;
 const publish=async(kind='quiz')=>{const saved=await create(kind);assert.equal((await call('author',{}, {action:'submit',id:saved.id,revision:saved.revision,consent:true})).status,200);assert.equal((await call('mod',{}, {action:'moderate',id:saved.id,revision:2,decision:'publish'})).status,200);return {...saved,revision:2};};
 return {sql,env,call,material,create,publish,now};
}
test('private drafts, email identity, CSRF and owner permissions are enforced',async()=>{
 const f=await fixture();try{
  for(const role of [null,'legacy'])assert.equal((await f.call(role,{}, {action:'save',material:f.material()})).status,401);
  assert.equal((await f.call('author',{}, {action:'save',material:f.material()},'https://evil.example')).status,403);
  const saved=await f.create();assert.equal((await f.call(null)).body.items.length,0);
  assert.equal((await f.call('reader',{view:'detail',id:saved.id})).status,404);
  const own=(await f.call('author',{view:'detail',id:saved.id})).body.item;assert.equal(own.items[0].correct,0);
  assert(!JSON.stringify(own).includes('email:'));assert(!('user_id' in own));
  assert.equal((await f.call('reader',{}, {action:'delete',id:saved.id,revision:1})).status,403);
  assert.equal((await f.call('reader',{}, {action:'save',id:saved.id,revision:1,material:f.material()})).status,409);
  assert.equal((await f.call('reader',{view:'review'})).status,403);
 }finally{f.sql.close();}
});
test('submit requires complete original work consent; moderator is the only publication path',async()=>{
 const f=await fixture();try{
  const value=f.material();value.items=[{question:'',options:['',''],correct:0,explanation:''}];
  const draft=(await f.call('author',{}, {action:'save',material:value})).body;
  assert.equal((await f.call('author',{}, {action:'submit',id:draft.id,revision:1,consent:true})).status,400);
  assert.equal((await f.call('author',{}, {action:'moderate',id:draft.id,revision:1,decision:'publish'})).status,403);
  const ready=await f.create();assert.equal((await f.call('author',{}, {action:'submit',id:ready.id,revision:1})).status,400);
  await f.call('author',{}, {action:'submit',id:ready.id,revision:1,consent:true});assert.equal((await f.call(null)).body.items.length,0);
  assert.equal((await f.call('mod',{view:'review'})).body.items.length,1);
  await f.call('mod',{}, {action:'moderate',id:ready.id,revision:2,decision:'reject',reason:'Додай точніше пояснення.'});
  const rejected=(await f.call('author',{view:'detail',id:ready.id})).body.item;assert.equal(rejected.status,'rejected');assert.match(rejected.feedback,/пояснення/);
  assert.equal((await f.call(null,{view:'detail',id:ready.id})).status,404);
 }finally{f.sql.close();}
});
test('public quiz hides answers until server grading and rejects stale or malformed attempts',async()=>{
 const f=await fixture();try{
  const quiz=await f.publish();const detail=(await f.call(null,{view:'detail',id:quiz.id})).body.item;
  assert(!('correct' in detail.items[0]));assert(!('explanation' in detail.items[0]));assert(!('feedback' in detail));
  const graded=await f.call(null,{}, {action:'attempt',id:quiz.id,revision:2,answers:[0,1,0]});assert.equal(graded.body.score,8);assert.equal(graded.body.correct,2);assert.equal(graded.body.results[1].correct,'Вода');assert(graded.body.results[1].explanation);
  for(const answers of [[0],[-1,0,0],[0,0,3],['0',0,0]])assert.equal((await f.call(null,{}, {action:'attempt',id:quiz.id,revision:2,answers})).status,400);
  assert.equal((await f.call(null,{}, {action:'attempt',id:quiz.id,revision:1,answers:[0,0,0]})).status,409);
  assert.equal((await f.call(null,{q:'молекули'})).body.items.length,1);
  assert.equal((await f.call(null,{q:"' OR 1=1 --"})).body.items.length,0);
 }finally{f.sql.close();}
});
test('one rating per account, changes and averages; author cannot rate; no voter identities returned',async()=>{
 const f=await fixture();try{
  const p=await f.publish('presentation');const vote=(role,stars)=>f.call(role,{}, {action:'rate',id:p.id,revision:2,stars});
  assert.equal((await vote('author',5)).status,403);assert.equal((await vote(null,5)).status,401);
  for(const n of [0,6,2.5,'5'])assert.equal((await vote('reader',n)).status,400);
  await Promise.all([vote('reader',5),vote('reader',5)]);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM community_ratings').get().n,1);
  await vote('reader',3);await vote('other',5);
  const detail=(await f.call('reader',{view:'detail',id:p.id})).body.item;assert.equal(detail.rating,4);assert.equal(detail.votes,2);assert.equal(detail.myRating,3);assert(!JSON.stringify(detail).includes('email:'));
 }finally{f.sql.close();}
});
test('edits unpublish, reset visible ratings, and stale save or approval cannot overwrite newer content',async()=>{
 const f=await fixture();try{
  const p=await f.publish('project');await f.call('reader',{}, {action:'rate',id:p.id,revision:2,stars:5});
  const result=await f.call('author',{}, {action:'save',id:p.id,revision:2,material:{...f.material('project'),title:'Нова версія'}});assert.equal(result.body.revision,3);
  assert.equal((await f.call(null,{view:'detail',id:p.id})).status,404);
  assert.equal((await f.call('author',{}, {action:'save',id:p.id,revision:2,material:f.material('project')})).status,409);
  assert.equal((await f.call('mod',{}, {action:'moderate',id:p.id,revision:2,decision:'publish'})).status,409);
  await f.call('author',{}, {action:'submit',id:p.id,revision:3,consent:true});await f.call('mod',{}, {action:'moderate',id:p.id,revision:4,decision:'publish'});
  const item=(await f.call(null,{view:'detail',id:p.id})).body.item;assert.equal(item.title,'Нова версія');assert.equal(item.votes,0);assert.equal(item.rating,null);
 }finally{f.sql.close();}
});
test('reports appear only to moderator; hide and delete remove public visibility and related rows',async()=>{
 const f=await fixture();try{
  const p=await f.publish();await f.call('reader',{}, {action:'report',id:p.id,revision:2,reason:'У запитанні неправильне пояснення.'});
  const queue=(await f.call('mod',{view:'review'})).body.items;assert.equal(queue.length,1);assert.equal(queue[0].reports.length,1);assert(!JSON.stringify(queue).includes('email:reader'));
  assert(!('reports' in (await f.call(null)).body.items[0]));
  await f.call('mod',{}, {action:'moderate',id:p.id,revision:2,decision:'reject',reason:'Потрібно виправити пояснення.'});assert.equal((await f.call(null,{view:'detail',id:p.id})).status,404);
  assert.equal((await f.call('mod',{view:'review'})).body.items.length,0);
  await f.call('author',{}, {action:'delete',id:p.id,revision:2});assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM community_reports').get().n,0);
 }finally{f.sql.close();}
});
test('texts, projects and presentations publish for anonymous readers; filters, edits and privacy remain correct',async()=>{
 const f=await fixture();try{
  for(const kind of ['text','project','presentation']){
   const saved=await f.create(kind);
   assert.equal((await f.call(null,{view:'detail',id:saved.id})).status,404);
   assert.equal((await f.call('author',{view:'detail',id:saved.id})).body.item.kind,kind);
   await f.call('author',{}, {action:'submit',id:saved.id,revision:1,consent:true});
   assert.equal((await f.call(null,{kind})).body.items.length,0);
   assert.equal((await f.call('mod',{}, {action:'moderate',id:saved.id,revision:2,decision:'publish'})).status,200);
   const publicItem=(await f.call(null,{view:'detail',id:saved.id})).body.item;
   assert.equal(publicItem.kind,kind);assert(publicItem.items[0].body);assert(!JSON.stringify(publicItem).includes('email:'));
   const feed=(await f.call(null,{kind})).body.items;assert.equal(feed.length,1);assert.equal(feed[0].id,saved.id);
   assert.equal((await f.call('reader',{}, {action:'rate',id:saved.id,revision:2,stars:5})).status,200);
   const updated=await f.call('author',{}, {action:'save',id:saved.id,revision:2,material:f.material(kind)});assert.equal(updated.status,200);
   assert.equal((await f.call('author',{view:'detail',id:saved.id})).body.item.kind,kind);
   assert.equal((await f.call(null,{view:'detail',id:saved.id})).status,404);
  }
 }finally{f.sql.close();}
});
test('bounded input, text-only content and write limits',async()=>{
 const f=await fixture();try{
  assert.equal(validateMaterial({...f.material(),author:'mail@example.com'}),null);
  assert.equal(validateMaterial({...f.material(),grade:100}),null);
  assert.equal(validateMaterial({...f.material(),items:Array(31).fill(f.material().items[0])}),null);
  const code='<img src=x onerror=alert(1)>';const draft=(await f.call('author',{}, {action:'save',material:{...f.material('project'),title:code}})).body;
  assert.equal((await f.call('author',{view:'detail',id:draft.id})).body.item.title,code);
  for(let n=0;n<9;n++)assert.equal((await f.call('author',{}, {action:'save',material:f.material()})).status,201);
  assert.equal((await f.call('author',{}, {action:'save',material:f.material()})).status,429);
  const tooLarge=new Request(base+'/api/community',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({content:'x'.repeat(50000)})});assert.equal((await community(tooLarge,f.env)).status,413);
 }finally{f.sql.close();}
});
test('server blocks profanity even when editor is bypassed; submit and moderation recheck stored text',async()=>{
 const f=await fixture();try{
  const bad=await f.call('author',{}, {action:'save',material:{...f.material(),title:'b l y a t'}});assert.equal(bad.status,422);assert(!bad.body.error.includes('blyat'));assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM community_materials').get().n,0);
  const draft=await f.create();f.sql.prepare('UPDATE community_materials SET title=? WHERE id=?').run('F.u.c.k',draft.id);
  assert.equal((await f.call('author',{}, {action:'submit',id:draft.id,revision:1,consent:true})).status,422);
  f.sql.prepare("UPDATE community_materials SET status='pending' WHERE id=?").run(draft.id);
  assert.equal((await f.call('mod',{}, {action:'moderate',id:draft.id,revision:1,decision:'publish'})).status,422);
  assert.equal((await f.call(null)).body.items.length,0);
  const publicItem=await f.publish();assert.equal((await f.call('reader',{}, {action:'report',id:publicItem.id,revision:2,reason:'Here is a f u c k word'})).status,422);
 }finally{f.sql.close();}
});
