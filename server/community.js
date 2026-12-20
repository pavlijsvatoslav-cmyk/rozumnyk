import {reviewPending} from './community-review.js';
import {hasContact,screenPublic} from '../shared/private-fields.js';
import {json,readBody,session} from './tutor.js';
import {materialLanguageIssue,hasForbiddenLanguage,languageMessage} from '../shared/community-language.js';
import {workshop} from './workshop.js';
import {motions,speeds} from '../shared/motions.js';
const kinds=['quiz','project','presentation','text'];
const text=(v,max,min=0)=>typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max?v.trim():null;
const uid=v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v);
const fail=(message,status=400)=>json({error:message},status);
export {hasContact};
export function validateMaterial(value,strict=false){
 if(!value||!kinds.includes(value.kind))return null;
 const out={kind:value.kind,title:text(value.title,120,1),summary:text(value.summary,500,strict?15:0),subject:text(value.subject,60,1),author:text(value.author,40,2),grade:value.grade};
 if(Object.values(out).some(v=>v===null)||!Number.isInteger(out.grade)||out.grade<5||out.grade>11||out.author.includes('@'))return null;
 if(!Array.isArray(value.items)||value.items.length<1||value.items.length>(value.kind==='quiz'?30:20))return null;
 out.items=[];
 for(const item of value.items){
  if(!item||typeof item!=='object')return null;
  if(value.kind==='quiz'){
   const question=text(item.question,600,strict?5:0),explanation=text(item.explanation,1200,strict?5:0);
   if(question===null||explanation===null||!Array.isArray(item.options)||item.options.length<2||item.options.length>4||!Number.isInteger(item.correct)||item.correct<0||item.correct>=item.options.length)return null;
   const options=item.options.map(v=>text(v,250,strict?1:0));
   if(options.some(v=>v===null)||(strict&&new Set(options.map(v=>v.toLowerCase())).size!==options.length))return null;
   out.items.push({question,options,correct:item.correct,explanation});
  }else{
   const title=text(item.title,120,strict?1:0),body=text(item.body,2500,strict?10:0);
   if(title===null||body===null)return null;out.items.push({title,body});
  }
  if(item.motion!==undefined){
   if(value.kind==='text'||typeof item.motion!=='string'||!Object.hasOwn(motions,item.motion))return null;
   out.items.at(-1).motion=item.motion;
  }
  if(item.duration!==undefined){
   if(!item.motion||!speeds.includes(item.duration))return null;
   out.items.at(-1).duration=item.duration;
  }
  if(item.gif!==undefined){
   if(value.kind!=='project'||item.gif!==true||!item.imageId)return null;
   out.items.at(-1).gif=true;
  }
  if(item.imageId){
   const imageAlt=text(item.imageAlt,240,strict?3:0);
   if(!uid(item.imageId)||imageAlt===null)return null;
   Object.assign(out.items.at(-1),{imageId:item.imageId,imageAlt});
  }
 }
 if(strict&&out.kind==='quiz'&&out.items.length<3)return null;
 if(new TextEncoder().encode(JSON.stringify(out)).length>40000)return null;
 return out;
}
const select=`SELECT m.*, (SELECT AVG(r.stars) FROM community_ratings r WHERE r.material_id=m.id AND r.revision=m.revision) AS rating, (SELECT COUNT(*) FROM community_ratings r WHERE r.material_id=m.id AND r.revision=m.revision) AS votes FROM community_materials m`;
function card(row){return {id:row.id,kind:row.is_text?'text':row.kind,title:row.title,summary:row.summary,subject:row.subject,grade:row.grade,author:row.author,status:row.status,revision:row.revision,rating:row.rating===null?null:Math.round(row.rating*10)/10,votes:row.votes||0,updatedAt:row.updated_at};}
function content(row,privateView){const items=JSON.parse(row.content);return row.kind==='quiz'&&!privateView?items.map(({question,options,imageId,imageAlt,motion,duration})=>({question,options,...(imageId?{imageId,imageAlt}:{}),...(motion?{motion,duration}:{})})):items;}
async function all(db,sql,args=[]){return (await db.prepare(sql).bind(...args).all()).results;}
async function throttle(db,user,now){
 await db.prepare('DELETE FROM community_limits WHERE expires_at<?').bind(now).run();
 return db.prepare('INSERT INTO community_limits(bucket,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<30 RETURNING attempts').bind(user.id+':'+Math.floor(now/60000),now+120000).first();
}
export async function community(request,env,now=Date.now()){
 if(!env.TUTOR_DB)return fail('Майстерня тимчасово недоступна.',503);
 if(!['GET','POST'].includes(request.method))return json({error:'Метод недоступний.'},405,{Allow:'GET, POST'});
 const db=env.TUTOR_DB.withSession?env.TUTOR_DB.withSession('first-primary'):env.TUTOR_DB;
 const user=await session(request,db,now),verified=Boolean(user?.id.startsWith('email:'));
 const moderator=Boolean(user&&env.COMMUNITY_MODERATOR_ID&&user.id===env.COMMUNITY_MODERATOR_ID);
 const url=new URL(request.url);
 if(request.method==='GET'){
  const view=url.searchParams.get('view')||'feed';
  if(view==='teams'||view==='contest')return workshop({db,user,now,url,validateMaterial,hasContact,screenPublic});
  if(view==='session')return json({authenticated:Boolean(user),canCreate:verified,moderator});
  if(view==='portfolio'){
   if(!verified)return fail('Увійди через свою пошту.',401);
   const rows=await all(db,select+" WHERE m.status='published' AND m.user_id=? ORDER BY m.updated_at DESC,m.id LIMIT 50",[user.id]);
   return json({items:screenPublic(rows.map(card))});
  }
  if(view==='exhibition'){
   const ids=(url.searchParams.get('ids')||'').split(',');
   if(ids.length>8||!ids.every(uid)||new Set(ids).size!==ids.length)return fail('Перевір посилання на виставку.');
   // The public view must never inherit the owner's or moderator's detail permissions.
   const rows=await all(db,select+" WHERE m.status='published' AND m.id IN ("+ids.map(()=>'?').join(',')+")",ids);
   const cards=new Map(rows.map(row=>[row.id,card(row)]));
   return json({items:screenPublic(ids.map(id=>cards.get(id)).filter(Boolean))});
  }
  if(view==='detail'){
   const id=url.searchParams.get('id');if(!uid(id))return fail('Матеріал не знайдено.',404);
   const row=await db.prepare(select+' WHERE m.id=?').bind(id).first();
   if(!row||(row.status!=='published'&&row.user_id!==user?.id&&!moderator))return fail('Матеріал не знайдено.',404);
   const own=row.user_id===user?.id;
   const hasReports=moderator&&row.status==='published'&&Boolean(await db.prepare("SELECT 1 FROM community_reports WHERE material_id=? AND resolved=0 LIMIT 1").bind(row.id).first());
   const rating=user?await db.prepare('SELECT stars FROM community_ratings WHERE material_id=? AND user_id=? AND revision=?').bind(id,user.id,row.revision).first():null;
   return json({item:{...(own||moderator?{...card(row),items:content(row,true)}:screenPublic({...card(row),items:content(row,false)})),own,...(moderator?{hasReports}:{}),myRating:rating?.stars||0,...(own||moderator?{feedback:row.feedback}:{})},moderator});
  }
  if(!['feed','mine','review'].includes(view))return fail('Невідома сторінка.');
  if(view==='mine'&&!verified)return fail('Увійди через свою пошту.',401);
  if(view==='review'&&!moderator)return fail('Немає доступу.',403);
  const page=Math.min(500,Math.max(0,Number.parseInt(url.searchParams.get('page'),10)||0)),clauses=[],args=[];
  if(view==='mine'){clauses.push('m.user_id=?');args.push(user.id);}
  else if(view==='review')clauses.push("(m.status='pending' OR EXISTS(SELECT 1 FROM community_reports p WHERE p.material_id=m.id AND p.resolved=0))");
  else clauses.push("m.status='published'");
  const kind=url.searchParams.get('kind'),grade=Number(url.searchParams.get('grade')),q=(url.searchParams.get('q')||'').trim().slice(0,100);
  if(kinds.includes(kind)){clauses.push('m.kind=? AND m.is_text=?');args.push(kind==='text'?'project':kind,kind==='text'?1:0);}
  if(Number.isInteger(grade)&&grade>=5&&grade<=11){clauses.push('m.grade=?');args.push(grade);}
  if(q){clauses.push('instr(m.search_text,?)>0');args.push(q.toLocaleLowerCase('uk'));}
  const sort=url.searchParams.get('sort'),ordering=view!=='feed'?'':sort==='popular'?'votes DESC,rating DESC,':sort==='rating'?'rating DESC,votes DESC,':'';
  const rows=await all(db,select+' WHERE '+clauses.join(' AND ')+' ORDER BY '+ordering+'m.updated_at DESC,m.id LIMIT 13 OFFSET ?',[...args,page*12]);
  const items=rows.slice(0,12).map(card);
  if(view==='review')for(const item of items)item.reports=await all(db,'SELECT reason FROM community_reports WHERE material_id=? AND resolved=0 LIMIT 20',[item.id]);
  return json({items:view==='feed'?screenPublic(items):items,hasMore:rows.length>12,page});
 }
 const parsed=await readBody(request);if(parsed.error)return parsed.error;
 const body=parsed.body;
 if(body.action==='attempt'){
  if(!uid(body.id))return fail('Тест не знайдено.',404);
  const row=await db.prepare('SELECT * FROM community_materials WHERE id=?').bind(body.id).first();
  if(!row||row.kind!=='quiz'||(row.status!=='published'&&row.user_id!==user?.id&&!moderator))return fail('Тест не знайдено.',404);
  if(body.revision!==row.revision)return fail('Автор оновив тест. Онови сторінку й почни знову.',409);
  const items=JSON.parse(row.content);
  if(!Array.isArray(body.answers)||body.answers.length!==items.length||body.answers.some((v,i)=>!Number.isInteger(v)||v<0||v>=items[i].options.length))return fail('Дай відповідь на кожне запитання.');
  const results=items.map((q,i)=>({question:q.question,chosen:q.options[body.answers[i]],correct:q.options[q.correct],ok:body.answers[i]===q.correct,explanation:q.explanation}));
  const correct=results.filter(r=>r.ok).length;
  return json({correct,total:items.length,score:Math.max(1,Math.round(correct/items.length*12)),results});
 }
 if(!verified&&!(moderator&&['moderate','review-pending'].includes(body.action)))return fail('Для цієї дії увійди через свою пошту.',401);
 if(!await throttle(db,user,now))return fail('Забагато дій за хвилину. Зачекай трохи.',429);
 if(typeof body.action==='string'&&/^(team|contest)-/.test(body.action))return workshop({db,user,now,url,body,validateMaterial,hasContact,screenPublic});
 if(body.action==='save'){
  const value=validateMaterial(body.material);if(!value)return fail('Перевір назву, псевдонім, клас і розмір матеріалу. Максимум 30 запитань або 20 розділів; загальний текст — до 40 КБ.');
  if(hasContact(value))return fail('Прибери з роботи номери телефонів, електронні адреси та особисті дані автора. Використай псевдонім.',422);
  const issue=materialLanguageIssue(value);if(issue)return fail(languageMessage(issue),422);
  const images=[...new Set(value.items.map(i=>i.imageId).filter(Boolean))];
  if(images.length){const found=await all(db,'SELECT id, hex(substr(data,1,3)) AS signature FROM community_images WHERE user_id=? AND id IN ('+images.map(()=>'?').join(',')+')',[user.id,...images]);if(found.length!==images.length||value.items.some(i=>i.imageId&&Boolean(i.gif)!==(found.find(f=>f.id===i.imageId)?.signature==='474946')))return fail('Одне з фото недоступне. Додай його повторно зі свого пристрою.',400);}
  const searchText=(value.title+' '+value.subject).toLocaleLowerCase('uk');
  const storedKind=value.kind==='text'?'project':value.kind,isText=value.kind==='text'?1:0;
  if(body.id){
   if(!uid(body.id)||!Number.isInteger(body.revision))return fail('Некоректний матеріал.');
   const changed=await db.prepare("UPDATE community_materials SET kind=?,is_text=?,title=?,summary=?,subject=?,grade=?,author=?,content=?,search_text=?,status='draft',revision=revision+1,feedback='',updated_at=?,published_at=NULL WHERE id=? AND user_id=? AND revision=?")
    .bind(storedKind,isText,value.title,value.summary,value.subject,value.grade,value.author,JSON.stringify(value.items),searchText,now,body.id,user.id,body.revision).run();
   if(!changed.meta.changes)return fail('Не вдалося зберегти: матеріал змінено в іншій вкладці або немає доступу. Онови сторінку.',409);
   return json({id:body.id,revision:body.revision+1,status:'draft'});
  }
  const id=crypto.randomUUID();
  const result=await db.prepare("INSERT INTO community_materials(id,user_id,kind,is_text,title,summary,subject,grade,author,content,search_text,created_at,updated_at) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM community_materials WHERE user_id=?)<50 AND (SELECT COUNT(*) FROM community_materials WHERE user_id=? AND created_at>?)<10")
   .bind(id,user.id,storedKind,isText,value.title,value.summary,value.subject,value.grade,value.author,JSON.stringify(value.items),searchText,now,now,user.id,user.id,now-86400000).run();
  if(!result.meta.changes)return fail('Можна мати до 50 матеріалів і створювати до 10 на добу.',429);
  return json({id,revision:1,status:'draft'},201);
 }
 if(!uid(body.id))return fail('Матеріал не знайдено.',404);
 const row=await db.prepare('SELECT * FROM community_materials WHERE id=?').bind(body.id).first();
 if(!row)return fail('Матеріал не знайдено.',404);
 const own=row.user_id===user.id;
 if(['submit','withdraw','delete','review-pending'].includes(body.action)){
  const existing=body.action==='review-pending';
  if(!own&&!(existing&&moderator))return fail('Немає доступу.',403);
  if(body.revision!==row.revision)return fail('Матеріал уже змінено. Онови сторінку.',409);
  if(body.action==='delete'){
   const r=await db.prepare('DELETE FROM community_materials WHERE id=? AND user_id=? AND revision=?').bind(row.id,user.id,body.revision).run();
   return r.meta.changes?json({deleted:true}):fail('Матеріал уже змінено.',409);
  }
  if(body.action==='withdraw'){
   const r=await db.prepare("UPDATE community_materials SET status='draft',feedback='',revision=revision+1,updated_at=?,submitted_at=NULL,published_at=NULL WHERE id=? AND user_id=? AND revision=?")
    .bind(now,row.id,user.id,body.revision).run();
   return r.meta.changes?json({ok:true}):fail('Матеріал уже змінено.',409);
  }
  if(existing){
   if(row.status!=='pending'||row.feedback||!row.submitted_at)return fail('Матеріал уже перевірено або він не в черзі. Онови сторінку.',409);
  }else{
   if(body.consent!==true)return fail('Підтвердь право опублікувати матеріал.');
   if(row.status!=='draft')return fail(row.status==='rejected'?'Внеси виправлення й збережи роботу перед повторним надсиланням.':'Матеріал уже на перевірці або опублікований.',409);
  }
  const value={...row,kind:row.is_text?'text':row.kind,items:JSON.parse(row.content)};
  if(hasContact(value))return fail('Прибери з роботи особисті дані перед публікацією.',422);
  const issue=materialLanguageIssue(value);if(issue)return fail(languageMessage(issue),422);
  const checked=validateMaterial(value,true);
  if(!checked)return fail('Заповни опис (від 15 символів), усі розділи, пояснення та підписи фото (від 3 символів). Для тесту потрібно щонайменше 3 запитання з різними варіантами відповідей.');
  const claim=existing
   ?db.prepare("UPDATE community_materials SET feedback='Перевіряє ШІ…' WHERE id=? AND revision=? AND status='pending' AND feedback=''").bind(row.id,row.revision)
   :db.prepare("UPDATE community_materials SET status='pending',feedback='Перевіряє ШІ…',revision=revision+1,updated_at=?,submitted_at=?,published_at=NULL WHERE id=? AND user_id=? AND revision=? AND status='draft'").bind(now,now,row.id,user.id,row.revision);
  if(!(await claim.run()).meta.changes)return fail('Статус уже змінився. Онови сторінку.',409);
  const revision=existing?row.revision:row.revision+1;
  const result=await reviewPending(db,env,{...row,revision},checked,now);
  return result?json({ok:true,revision,...result}):fail('Роботу змінили під час перевірки. Онови сторінку.',409);
 }
 if(body.action==='moderate'){
  if(!moderator)return fail('Немає доступу.',403);
  if(!['publish','reject'].includes(body.decision)||body.revision!==row.revision)return fail('Матеріал змінено. Перевір нову версію.',409);
  if(body.decision==='publish'&&row.status!=='pending'&&row.status!=='published')return fail('Матеріал не на перевірці.',409);
  const reason=text(body.reason||'',500,body.decision==='reject'?5:0);if(reason===null)return fail('Додай причину повернення (5–500 символів).');
  if(hasForbiddenLanguage(reason))return fail(languageMessage('Відгук автору'),422);
  if(body.decision==='publish'){
   const value={...row,kind:row.is_text?'text':row.kind,items:JSON.parse(row.content)};
   if(hasContact(value))return fail('У матеріалі є приватні дані. Поверни його автору для виправлення.',422);
   const issue=materialLanguageIssue(value);if(issue)return fail(languageMessage(issue),422);
   if(!validateMaterial(value,true))return fail('Робота неповна. Поверни її автору для виправлення.',422);
  }
  const results=await db.batch([
   db.prepare('UPDATE community_materials SET status=?,feedback=?,updated_at=?,published_at=? WHERE id=? AND revision=? AND status=?').bind(body.decision==='publish'?'published':'rejected',reason,now,body.decision==='publish'?now:null,row.id,body.revision,row.status),
   db.prepare('UPDATE community_reports SET resolved=1 WHERE material_id=? AND EXISTS(SELECT 1 FROM community_materials WHERE id=? AND revision=? AND status=?)').bind(row.id,row.id,body.revision,body.decision==='publish'?'published':'rejected')
  ]);
  return results[0].meta.changes?json({ok:true}):fail('Матеріал уже змінено.',409);
 }
 if(row.status!=='published')return fail('Матеріал не знайдено.',404);
 if(body.revision!==row.revision)return fail('Матеріал оновлено. Онови сторінку.',409);
 if(body.action==='rate'){
  if(own)return fail('Власний матеріал оцінювати не можна.',403);
  if(!Number.isInteger(body.stars)||body.stars<1||body.stars>5)return fail('Обери від 1 до 5 зірок.');
  const rated=await db.prepare("INSERT INTO community_ratings(material_id,user_id,revision,stars,updated_at) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM community_materials WHERE id=? AND status='published' AND revision=?) ON CONFLICT(material_id,user_id) DO UPDATE SET revision=excluded.revision,stars=excluded.stars,updated_at=excluded.updated_at")
   .bind(row.id,user.id,row.revision,body.stars,now,row.id,row.revision).run();
  return rated.meta.changes?json({ok:true}):fail('Матеріал оновлено. Онови сторінку.',409);
 }
 if(body.action==='report'){
  const reason=text(body.reason,500,10);if(reason===null)return fail('Опиши проблему: 10–500 символів.');
  if(hasForbiddenLanguage(reason))return fail('Опиши проблему без повторення нецензурних слів.',422);
  await db.prepare('INSERT INTO community_reports(material_id,user_id,revision,reason,created_at) VALUES(?,?,?,?,?) ON CONFLICT(material_id,user_id) DO UPDATE SET revision=excluded.revision,reason=excluded.reason,created_at=excluded.created_at,resolved=0').bind(row.id,user.id,row.revision,reason,now).run();
  return json({ok:true});
 }
 return fail('Невідома дія.');
}
