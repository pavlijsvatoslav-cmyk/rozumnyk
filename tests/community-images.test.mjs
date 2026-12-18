import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {communityImage,cleanJpeg,MAX_IMAGE_BYTES} from '../server/community-images.js';
import {community,validateMaterial} from '../server/community.js';
import {materialLanguageIssue} from '../shared/community-language.js';
import {hash,COOKIE} from '../server/tutor.js';
const base='https://study.local';
// Marker fixture tests sanitation; the browser test uses a real encoded photo.
const jpeg=new Uint8Array([255,216,255,225,0,8,69,120,105,102,0,0,255,192,0,11,8,0,1,0,1,1,1,17,0,255,218,0,8,1,1,0,0,63,0,42,255,217,60,120,62]);
async function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const n of ['0001_tutor','0004_community','0005_community_images','0006_community_text'])sql.exec(readFileSync('migrations/'+n+'.sql','utf8'));
 const db={prepare(q){return{bind(...p){return{async first(){return sql.prepare(q).get(...p)||null;},async all(){return{results:sql.prepare(q).all(...p)};},async run(){return{meta:{changes:Number(sql.prepare(q).run(...p).changes)}};}};}};},async batch(items){sql.exec('BEGIN');try{const out=[];for(const s of items)out.push(await s.run());sql.exec('COMMIT');return out;}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const now=Date.now(),tokens={author:'a'.repeat(64),other:'b'.repeat(64),mod:'c'.repeat(64)};
 for(const [role,token] of Object.entries(tokens)){sql.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run('email:'+role,role,now);sql.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(token),'email:'+role,now+86400000);}
 const env={TUTOR_DB:db,COMMUNITY_MODERATOR_ID:'email:mod'};
 const headers=(role)=>role?{Cookie:COOKIE+'='+tokens[role]}:{};
 const image=(role,id,body,extra={})=>communityImage(new Request(base+'/api/community-image'+(id?'?id='+id:''),{method:body?'POST':'GET',headers:{...headers(role),Origin:base,'Content-Type':'image/jpeg',...extra},...(body?{body}:{})}),env,now);
 const call=async(role,body)=>{const r=await community(new Request(base+'/api/community',{method:'POST',headers:{...headers(role),Origin:base,'Content-Type':'application/json'},body:JSON.stringify(body)}),env,now);return {...await r.json(),status:r.status};};
 const material=id=>({kind:'project',title:'Молекула води',summary:'Будова молекули води на простій схемі.',subject:'Хімія',grade:7,author:'Дослідник',items:[{title:'Дослід',body:'Вода складається з молекул. Розглянь будову.',imageId:id,imageAlt:'Схема молекули води'}]});
 return {sql,image,call,material,now};
}
test('JPEG parser removes metadata and trailing payload; rejects unsupported, corrupt and huge images',()=>{
 const cleaned=cleanJpeg(jpeg);assert(!Buffer.from(cleaned).includes('Exif'));assert.equal(cleaned.at(-1),217);assert(!Buffer.from(cleaned).includes('<x>'));
 for(const data of [new TextEncoder().encode('<svg onload="alert(1)"></svg>'),jpeg.slice(0,-6),new Uint8Array(MAX_IMAGE_BYTES+1),new Uint8Array([255,216,255,217])])assert.throws(()=>cleanJpeg(data));
 const huge=jpeg.slice();huge[19]=255;assert.throws(()=>cleanJpeg(huge));
});
test('uploads require verified session, same origin, bounded JPEG and limited writes',async()=>{
 const f=await fixture();try{
  assert.equal((await f.image(null,null,jpeg)).status,401);
  assert.equal((await f.image('author',null,jpeg,{Origin:'https://evil.example'})).status,403);
  assert.equal((await f.image('author',null,jpeg,{'Content-Type':'image/svg+xml'})).status,415);
  assert.equal((await f.image('author',null,new Uint8Array(MAX_IMAGE_BYTES+1))).status,413);
  const uploaded=await f.image('author',null,jpeg);assert.equal(uploaded.status,201);const {id}=await uploaded.json();
  assert.equal((await f.image('other',id)).status,404);assert.equal((await f.image(null,id)).status,404);
  const own=await f.image('author',id);assert.equal(own.status,200);assert.equal(own.headers.get('X-Content-Type-Options'),'nosniff');assert.match(own.headers.get('Cache-Control'),/no-store/);assert.deepEqual(new Uint8Array(await own.arrayBuffer()),cleanJpeg(jpeg));assert.equal((await f.image('mod',id)).status,200);
  f.sql.prepare("UPDATE community_limits SET attempts=30 WHERE bucket LIKE 'images:%'").run();assert.equal((await f.image('author',null,jpeg)).status,429);
 }finally{f.sql.close();}
});
test('photo ownership and publication ACL follow atomic material edits, withdrawal and deletion',async()=>{
 const f=await fixture();try{
  const {id}=await (await f.image('author',null,jpeg)).json(),material=f.material(id);
  assert.equal((await f.call('other',{action:'save',material})).status,400);
  const saved=await f.call('author',{action:'save',material});assert.equal(saved.status,201);
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM community_image_refs').get().n,1);
  await f.call('author',{action:'submit',id:saved.id,revision:1,consent:true});assert.equal((await f.image(null,id)).status,404);
  await f.call('mod',{action:'moderate',id:saved.id,revision:2,decision:'publish'});assert.equal((await f.image(null,id)).status,200);
  await f.call('author',{action:'withdraw',id:saved.id,revision:2});assert.equal((await f.image(null,id)).status,404);
  const noPhoto={...material,items:material.items.map(({imageId,imageAlt,...rest})=>rest)};
  assert.equal((await f.call('author',{action:'save',id:saved.id,revision:2,material:noPhoto})).status,409);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM community_image_refs').get().n,1);
  assert.equal((await f.call('author',{action:'save',id:saved.id,revision:3,material:noPhoto})).status,200);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM community_image_refs').get().n,0);
  await f.call('author',{action:'save',id:saved.id,revision:4,material});await f.call('author',{action:'delete',id:saved.id,revision:5});assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM community_image_refs').get().n,0);assert.equal((await f.image(null,id)).status,404);
 }finally{f.sql.close();}
});
test('image captions are required for publication and checked for disguised profanity',async()=>{
 const f=await fixture();try{const {id}=await (await f.image('author',null,jpeg)).json(),value=f.material(id);value.items[0].imageAlt='';assert(validateMaterial(value));assert.equal(validateMaterial(value,true),null);value.items[0].imageAlt='f u c k';assert(materialLanguageIssue(value));assert.equal((await f.call('author',{action:'save',material:value})).status,422);value.items[0].imageId='https://evil.example/pixel';assert.equal(validateMaterial(value),null);}finally{f.sql.close();}
});

test('project GIF has a static poster, verified type, private lifecycle and allowlisted effects',async()=>{
 const f=await fixture();try{
  const gif=Buffer.from('47494638396101000100800000000000ffffff21fe0358595a0021f90400140000002c000000000100010000020244010021f90400140000002c00000000010001000002024c01003b','hex');
  const upload=body=>f.image('author',null,body,{'Content-Type':'image/gif'});
  const bad=Buffer.from(gif);bad[7]=255;
  for(const invalid of [jpeg,bad,gif.slice(0,-3)])assert.equal((await upload(invalid)).status,415);
  const r=await upload(gif);assert.equal(r.status,201);const {id}=await r.json();
  const value=f.material(id),part=value.items[0];
  assert.equal((await f.call('author',{action:'save',material:value})).status,400);
  part.gif=true;part.motion='url(external)';assert.equal(validateMaterial(value),null);
  part.motion='turn';assert.equal(validateMaterial({...value,kind:'text'}),null);
  const saved=await f.call('author',{action:'save',material:value});assert.equal(saved.status,201);
  assert.equal((await f.image(null,id+'&still=1')).status,404);
  await f.call('author',{action:'submit',id:saved.id,revision:1,consent:true});
  await f.call('mod',{action:'moderate',id:saved.id,revision:2,decision:'publish'});
  const live=await f.image(null,id),poster=await f.image(null,id+'&still=1');
  assert.equal(live.headers.get('Content-Type'),'image/gif');
  const bytes=Buffer.from(await live.arrayBuffer());assert(!bytes.includes('XYZ'));
  assert.equal(bytes.filter(n=>n===44).length,2);
  assert.equal(Buffer.from(await poster.arrayBuffer()).filter(n=>n===44).length,1);
  await f.call('author',{action:'withdraw',id:saved.id,revision:2});assert.equal((await f.image(null,id)).status,404);
 }finally{f.sql.close();}
});
