import {hash,json} from './tutor.js';
import {materialLanguageIssue} from '../shared/community-language.js';
const fail=(error,status=400)=>json({error},status);
const conflict=()=>fail('Стан роботи змінився. Онови сторінку й перевір ще раз.',409);
const deny=()=>fail('Ця дія недоступна.',403);
const project="kind='project' AND is_text=0";
const draft=project+" AND status='draft'";
const param=(x,n)=>typeof x==='string'&&x.trim().length<=n?x.trim():'';
export async function workshop({db,user,now,body,url,validateMaterial,hasContact,screenPublic}){
 const me=user?.id||'';
 const first=(sql,...args)=>db.prepare(sql).bind(...args).first();
 const rows=async(sql,...args)=>(await db.prepare(sql).bind(...args).all()).results;
 const write=async(sql,...args)=>(await db.prepare(sql).bind(...args).run()).meta.changes;
 const view=url.searchParams.get('view');
 const action=body?.action;
 const id=param(body?.id||url.searchParams.get('id'),36);
 if(view==='contest'||action?.startsWith('contest-')){
  const [m,y]=new Intl.DateTimeFormat('en-US',{month:'2-digit',year:'numeric',timeZone:'Europe/Kyiv'}).format(now).split('/');
  const current=y+'-'+m;
  const previous=m==='01'?(+y-1)+'-12':y+'-'+String(+m-1).padStart(2,'0');
  const month=!body&&url.searchParams.get('archive')==='1'?previous:current;
  const themes=[
   ['Світло й тінь','Покажи, як змінюється тінь предмета протягом дня.'],
   ['Місто майбутнього','Придумай, як зробити вулицю зручнішою для всіх.'],
   ['Математика довкола','Знайди закономірність у природі, спорті чи мистецтві.'],
   ['Мова мого краю','Розкажи історію місцевого слова чи вислову.'],
   ['Таємниці води','Поясни одне явище за допомогою спостереження за водою.'],
   ['Космічна подорож','Спроєктуй дослідницьку станцію на іншій планеті.']
  ];
  const [title,challenge]=themes[Number(month.slice(-2))%themes.length];
  if(!body){
   const page=Math.max(0,Math.min(500,parseInt(url.searchParams.get('page'))||0));
   const entries=await rows(`SELECT p.id,p.title,p.subject,p.grade,p.author,p.summary,
    (SELECT COUNT(*) FROM contest_votes v WHERE v.month=e.month AND v.project=p.id) votes,
    e.owner=? own, EXISTS(SELECT 1 FROM project_sections s WHERE s.project=p.id AND s.status='accepted' AND s.contributor=?) contributor,
    EXISTS(SELECT 1 FROM contest_votes v WHERE v.month=e.month AND v.project=p.id AND v.voter=?) voted
    FROM contest_entries e JOIN community_materials p ON p.id=e.project
    WHERE e.month=? AND p.status='published' AND e.revision=p.revision
    ORDER BY votes DESC,e.created,p.id LIMIT 13 OFFSET ?`,me,me,me,month,page*12);
   const mine=me?await first('SELECT project FROM contest_entries WHERE month=? AND owner=?',month,me):null;
   const options=me&&!mine&&month===current?await rows("SELECT id,title,revision FROM community_materials WHERE "+project+" AND user_id=? AND status='published' ORDER BY updated_at DESC",me):[];
   return json({month,title,challenge,mine:mine?.project,options,entries:screenPublic(entries.slice(0,12)),more:entries.length>12});
  }
  if(body.month!==current)return conflict();
  if(action==='contest-enter'){
   if(body.consent!==true||!Number.isInteger(body.revision))return deny();
   const result=await write("INSERT OR IGNORE INTO contest_entries(month,project,owner,revision,created) SELECT ?,id,user_id,revision,? FROM community_materials WHERE "+project+" AND id=? AND user_id=? AND revision=? AND status='published'",month,now,id,me,body.revision);
   return result?json({ok:true}):fail('Потрібен схвалений проєкт. За місяць можна виставити одну роботу.',409);
  }
  if(action==='contest-leave')return await write('DELETE FROM contest_entries WHERE month=? AND project=? AND owner=?',month,id,me)?json({ok:true}):deny();
  if(action==='contest-unvote')return await write('DELETE FROM contest_votes WHERE month=? AND voter=? AND project=?',month,me,id)?json({ok:true}):conflict();
  if(action==='contest-vote'){
   const result=await write(`INSERT INTO contest_votes(month,project,voter)
   SELECT e.month,e.project,? FROM contest_entries e JOIN community_materials p ON e.project=p.id
   WHERE e.month=? AND e.project=? AND e.owner!=? AND p.status='published' AND e.revision=p.revision
   AND NOT EXISTS(SELECT 1 FROM project_sections WHERE project=p.id AND contributor=? AND status='accepted')
   ON CONFLICT(month,voter) DO UPDATE SET project=excluded.project`,me,month,id,me,me);
   return result?json({ok:true}):deny();
  }
  return deny();
 }
 if(!me.startsWith('email:'))return fail('Увійди через пошту.',401);
 if(!body&&!id){
  const items=await rows(`SELECT p.id,p.title,p.status,p.user_id=? own FROM community_materials p WHERE ${project}
    AND (p.user_id=? OR EXISTS(SELECT 1 FROM project_seats s WHERE s.project=p.id AND s.member=?))
    AND (p.status='draft' OR EXISTS(SELECT 1 FROM project_seats s WHERE s.project=p.id))
    ORDER BY p.updated_at DESC LIMIT 100`,me,me,me);
  return json({items});
 }
 if(action==='team-join'){
  const alias=param(body.alias,32),code=param(body.code,32).toLowerCase();
  if(!/^[a-f0-9]{32}$/.test(code)||alias.length<2||!/^[\p{L} ’'_-]+$/u.test(alias)||materialLanguageIssue({author:alias,items:[]})||hasContact({author:alias,items:[]}))return fail('Перевір код і введи псевдонім літерами без контактів.');
  const seat=await first(`UPDATE project_seats SET member=?,alias=?,invite_hash=NULL WHERE invite_hash=? AND member IS NULL AND expires>?
   AND project IN(SELECT id FROM community_materials WHERE ${draft} AND user_id!=?)
   AND project NOT IN(SELECT project FROM project_seats WHERE member=?) AND (SELECT COUNT(*) FROM project_seats WHERE member=?)<40 RETURNING project`,me,alias,await hash(code),now,me,me,me);
  return seat?json({id:seat.project}):fail('Код недійсний, уже використаний або ти вже в команді.',409);
 }
 const p=await first('SELECT * FROM community_materials WHERE '+project+' AND id=?',id);
 if(!p)return deny();
 const own=p.user_id===me;
 const seat=own?null:await first('SELECT id,alias FROM project_seats WHERE project=? AND member=?',id,me);
 if(!own&&!seat)return deny();
 const active=p.status==='draft';
 if(!body){
  const seats=own?await rows('SELECT id,alias,expires FROM project_seats WHERE project=? AND (member IS NOT NULL OR expires>?) ORDER BY expires',id,now):[];
  const log=await rows('SELECT id,alias,title,body,status,created,revision FROM project_sections WHERE project=?'+(own?'':' AND contributor=?')+" ORDER BY (status='pending') DESC,created DESC LIMIT 40",id,...(own?[]:[me]));
  return json({id,title:p.title,summary:active?p.summary:'',revision:p.revision,own,active,seats,log,
   headings:active?JSON.parse(p.content).map(i=>i.title):[]});
 }
 if(action==='team-remove'){
  const count=await write('DELETE FROM project_seats WHERE project=? AND id=?',id,own?param(body.seat,36):seat.id);
  return count?json({ok:true}):conflict();
 }
 if(!active)return conflict();
 if(action==='team-invite'&&own){
  const code=crypto.randomUUID().replaceAll('-','');
  await write('DELETE FROM project_seats WHERE project=? AND member IS NULL AND expires<=?',id,now);
  const created=await write(`INSERT INTO project_seats(id,project,invite_hash,expires) SELECT ?,id,?,? FROM community_materials WHERE id=? AND ${draft} AND (SELECT COUNT(*) FROM project_seats WHERE project=?)<8`,crypto.randomUUID(),await hash(code),now+86400000,id,id);
  return created?json({code}):fail('Можна мати до 8 учасників разом із запрошеннями. Скасуй зайве.',409);
 }
 if(action==='team-propose'&&seat){
  const title=param(body.title,120),content=param(body.text,2500);
  const value={author:seat.alias,kind:'project',title:p.title,items:[{title,body:content}]};
  if(!title||content.length<10||body.consent!==true)return fail('Введи назву, додай пояснення від 10 символів і підтвердь згоду.');
  if(materialLanguageIssue(value)||hasContact(value))return fail('Прибери особисті дані або неприйнятні слова.',422);
  const created=await write(`INSERT INTO project_sections(id,project,contributor,alias,title,body,created)
    SELECT ?,project,member,alias,?,?,? FROM project_seats WHERE id=? AND member=? AND project=?
    AND project IN(SELECT id FROM community_materials WHERE ${draft})
    AND (SELECT COUNT(*) FROM project_sections WHERE project=? AND status='pending')<20
    AND (SELECT COUNT(*) FROM project_sections WHERE project=?)<120`,crypto.randomUUID(),title,content,now,seat.id,me,id,id,id);
  return created?json({ok:true}):fail('Пропозиції закрито або досягнуто ліміту розділів.',409);
 }
 if(own&&['team-accept','team-decline'].includes(action)){
  const suggestion=param(body.suggestion,36);
  if(body.revision!==p.revision)return conflict();
  const s=await first("SELECT title,body FROM project_sections WHERE id=? AND project=? AND status='pending'",suggestion,id);
  if(!s)return conflict();
  const accept=action==='team-accept';
  if(accept){
   const value=validateMaterial({...p,items:[...JSON.parse(p.content),s]});
   if(!value)return fail('Немає місця для розділу. Скороти проєкт до 20 розділів і 40 КБ разом із новим текстом.');
   if(hasContact(value)||materialLanguageIssue(value))return fail('Перевір текст і приватні дані.',422);
  }
  // project_append appends and increments the revision in this same SQLite statement.
  const count=await write(`UPDATE project_sections SET status=?,decided=?,revision=? WHERE id=? AND project=? AND status='pending'
    AND EXISTS(SELECT 1 FROM community_materials WHERE id=? AND user_id=? AND revision=? AND ${draft})`,
    accept?'accepted':'declined',now,accept?p.revision+1:null,suggestion,id,id,me,p.revision);
  return count?json({ok:true}):conflict();
 }
 return deny();
}
