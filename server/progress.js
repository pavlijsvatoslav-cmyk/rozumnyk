import {syncIsland} from './island.js';
import {session,readBody,hash,json} from './tutor.js';

function valid(record,gradeKeys,now){
 if(!Array.isArray(record)||record.length!==5)return false;
 const [slug,id,score,total,stamp]=record;
 return typeof slug==='string'&&Object.hasOwn(gradeKeys,slug)&&
  Number.isInteger(id)&&id>=1&&id<=gradeKeys[slug].length&&
  Number.isInteger(score)&&Number.isInteger(total)&&score>=1&&score<=total&&total<=120&&
  Number.isSafeInteger(stamp)&&stamp>0&&stamp<=now+86400000;
}
export function combine(previous,incoming){
 const map=new Map();
 for(const row of [...previous,...incoming]){
  const key=row[0]+':'+row[1],old=map.get(key);
  if(!old||row[2]*old[3]>old[2]*row[3]||(row[2]*old[3]===old[2]*row[3]&&row[4]>old[4]))map.set(key,row);
 }
 return [...map.values()];
}
export async function progress(request,env,keys,now=Date.now()){
 const fail=(s,message)=>json({error:message},s);
 if(request.method!=='GET'&&request.method!=='POST')return fail(405,'Непідтримуваний метод.');
 const url=new URL(request.url),g=Number(url.searchParams.get('grade'));
 if(!Number.isInteger(g)||g<5||g>11||!keys[g])return fail(400,'Вибери клас.');
 if(request.headers.get('Sec-Fetch-Site')==='cross-site')return fail(403,'Відкрий сторінку Розумника.');
 const db=env.TUTOR_DB.withSession?env.TUTOR_DB.withSession('first-primary'):env.TUTOR_DB;
 const user=await session(request,db,now);
 if(!user?.id?.startsWith('email:'))return fail(401,'Увійди через пошту.');
 const proof=await hash('study-sync:'+user.token_hash+':'+g);
 const select=()=>db.prepare('SELECT revision,records,updated_at FROM study_progress WHERE user_id=? AND grade=?').bind(user.id,g).first();
 if(request.method==='GET'){
  const row=await select();
  return json({proof,count:row?JSON.parse(row.records).length:0,updated:row?.updated_at||null});
 }
 const {body,error}=await readBody(request);
 if(error)return error;
 if(body.proof!==proof)return fail(409,'Вхід або клас змінився. Онови сторінку.');
 if(Object.hasOwn(body,'island'))return syncIsland(db,user.id,g,body,now);
 const rows=body.passed;
 if(!Array.isArray(rows)||rows.length>400||!rows.every(x=>valid(x,keys[g],now)))return fail(400,'Некоректні результати.');
 for(let attempt=0;attempt<4;attempt++){
  const current=await select();
  const data=combine(current?JSON.parse(current.records):[],rows);
  const records=JSON.stringify(data);
  if(!rows.length||current?.records===records)return json({passed:data});
  const op=current?
   db.prepare('UPDATE study_progress SET records=?,updated_at=?,revision=revision+1 WHERE user_id=? AND grade=? AND revision=?').bind(records,now,user.id,g,current.revision):
   db.prepare('INSERT OR IGNORE INTO study_progress(user_id,grade,records,updated_at) VALUES(?,?,?,?)').bind(user.id,g,records,now);
  if((await op.run()).meta.changes===1)return json({passed:data});
 }
 return fail(409,'Інший пристрій зараз зберігає результати. Спробуй повторно.');
}
