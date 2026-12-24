import {session,json,hash,readBody} from './tutor.js';
import {rounds} from '../web/src/rounds.js';
const schema=`CREATE TABLE IF NOT EXISTS study_league (
 user_id TEXT NOT NULL REFERENCES tutor_users(id) ON DELETE CASCADE,
 grade INTEGER NOT NULL CHECK (grade BETWEEN 5 AND 11),
 week TEXT NOT NULL,
 alias TEXT NOT NULL,
 visible INTEGER NOT NULL DEFAULT 1,
 score INTEGER CHECK(score BETWEEN 0 AND 10),
 PRIMARY KEY (user_id,grade,week)
);`;
export function monday(now){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const {year,month,day}=Object.fromEntries(parts.map(p=>[p.type,p.value]));
 const date=new Date(Date.UTC(+year,+month-1,+day));
 date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
 return date.toISOString().slice(0,10);
}
function alias(){
 const n=crypto.getRandomValues(new Uint32Array(1))[0];
 return ['Комета','Метеор','Квазар','Пульсар','Супутник','Фотон','Орбіта','Зоря'][n%8]+' '+(10000+(n>>>3)%90000);
}
export function questions(grade,week){
 const seed=Number(week.replaceAll('-',''));
 const first=rounds(grade,seed);
 const more=rounds(grade,seed+90031,1).filter(q=>!first.some(x=>x.question===q.question));
 const bank=[...first,...more].slice(0,10);
 for(let i=bank.length;i<10;i++){
  const n=grade*11+i+seed%20,a=n*3;
  bank.push({question:'Розв’яжи рівняння x : 3 = '+n,answer:a,options:[a-2,a+3,a,a+2]});
 }
 return bank;
}
export async function league(request,env,now=Date.now()){
 if(!['GET','POST'].includes(request.method))return json({error:'Метод не підтримується.'},405);
 if(request.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Відкрий сайт.'},403);
 const grade=Number(new URL(request.url).searchParams.get('grade'));
 if(!Number.isInteger(grade)||grade<5||grade>11)return json({error:'Обери клас.'},400);
 const db=env.TUTOR_DB.withSession?env.TUTOR_DB.withSession('first-primary'):env.TUTOR_DB;
 const user=await session(request,db,now);
 if(!user?.id.startsWith('email:'))return json({error:'Увійди через пошту.'},401);
 const week=monday(now),proof=await hash('league:'+user.token_hash+':'+grade+':'+week);
 const args=[user.id,grade,week];
 const mine=()=>db.prepare('SELECT alias,visible,score FROM study_league WHERE user_id=? AND grade=? AND week=?').bind(...args).first();
 let me;
 try{me=await mine()}catch(e){
  if(!/no such table: (?:main\.)?study_league/i.test(e.message))throw e;
  await db.prepare(schema).run();me=await mine();
 }
 const bank=questions(grade,week);
 if(request.method==='POST'){
  const {body,error}=await readBody(request);
  if(error)return error;
  if(body.proof!==proof)return json({error:'Онови сторінку. Змінився тиждень, клас або вхід.'},409);
  if(body.action==='join'){
   await db.prepare('INSERT INTO study_league(user_id,grade,week,alias) VALUES(?,?,?,?) ON CONFLICT(user_id,grade,week) DO UPDATE SET visible=1').bind(...args,alias()).run();
  }else if(body.action==='leave'){
   await db.prepare('UPDATE study_league SET visible=0 WHERE user_id=? AND grade=? AND week=?').bind(...args).run();
  }else if(body.action==='finish'&&me?.visible){
   const a=body.answers;
   if(!Array.isArray(a)||a.length!==10||!a.every((n,i)=>Number.isInteger(n)&&n>=0&&n<bank[i].options.length))return json({error:'Відповідай на всі запитання.'},400);
   const score=bank.filter((q,i)=>q.options[a[i]]===q.answer).length;
   await db.prepare('UPDATE study_league SET score=? WHERE user_id=? AND grade=? AND week=? AND visible=1 AND score IS NULL').bind(score,...args).run();
  }else return json({error:'Спершу приєднайся.'},400);
  me=await mine();
 }
 const history=(await db.prepare('SELECT week,score FROM study_league WHERE user_id=? AND grade=? AND score IS NOT NULL ORDER BY week DESC LIMIT 12').bind(user.id,grade).all()).results;
 const result={week,proof,history,joined:!!me?.visible};
 if(!me?.visible)return json(result);
 const board=(await db.prepare('SELECT alias,score FROM study_league WHERE grade=? AND week=? AND visible=1 AND score IS NOT NULL ORDER BY score DESC,alias LIMIT 30').bind(grade,week).all()).results;
 return json({...result,alias:me.alias,score:me.score,board,questions:me.score==null?bank.map(({question,options})=>({question,options})):[]});
}
