import {json} from './tutor.js';
import {heroes,pets,worlds,categories,items,validTown} from '../web/src/universe.js';

const table=`CREATE TABLE IF NOT EXISTS universe_saves (
 user_id TEXT NOT NULL REFERENCES tutor_users(id) ON DELETE CASCADE,
 grade INTEGER NOT NULL CHECK(grade BETWEEN 5 AND 11),
 revision INTEGER NOT NULL DEFAULT 1,
 snapshot TEXT NOT NULL,
 updated_at INTEGER NOT NULL,
 PRIMARY KEY(user_id,grade)
);`;
const has=(rows,id)=>rows.some(row=>row[0]===id);
function list(array,allowed){
 return Array.isArray(array)&&array.length<=allowed.length&&
  new Set(array).size===array.length&&array.every(v=>allowed.includes(v));
}
function validDay(row){
 return Array.isArray(row)&&row.length===2&&Number.isInteger(row[0])&&row[0]>=1&&row[0]<=99999&&
  Number.isInteger(row[1])&&row[1]>0&&row[1]<=1023;
}
function valid(s){
 const allowed=['hero','pet','world','owned','worn','wins','days','missions','town'];
 return s&&typeof s==='object'&&Object.keys(s).every(k=>allowed.includes(k))&&
  (!Object.hasOwn(s,'town')||validTown(s.town))&&
  has(heroes,s.hero)&&has(pets,s.pet)&&has(worlds,s.world)&&
  list(s.owned,items.map(i=>i[0]))&&list(s.worn,s.owned)&&list(s.wins,Object.keys(categories))&&
  list(s.missions,['garden','ride','words'])&&Array.isArray(s.days)&&s.days.length<=3200&&s.days.every(validDay);
}
function union(a,b){return [...new Set([...a,...b])]}
function combine(s,old){
 const days=new Map();
 for(const [day,flags] of [...old.days,...s.days])days.set(day,(days.get(day)||0)|flags);
 return {...(old.town?{town:old.town}:{}),...s,days:[...days],missions:union(s.missions,old.missions),wins:union(s.wins,old.wins),owned:union(s.owned,old.owned)};
}
export async function syncIsland(db,user,grade,body,now){
 const conflict=()=>json({error:'Інший пристрій оновив острів. Звір обидва варіанти ще раз.'},409);
 const read=()=>db.prepare('SELECT revision,snapshot,updated_at FROM universe_saves WHERE user_id=? AND grade=?').bind(user,grade).first();
 let row;
 try{row=await read()}catch(error){
  // A new installation may not have applied 0009 yet. No changes to lesson tables.
  if(!/no such table: (?:main\.)?universe_saves/i.test(String(error.message)))throw error;
  await db.prepare(table).run();
  row=await read();
 }
 const stored=row?JSON.parse(row.snapshot):null;
 if(body.island==='view')return json({revision:row?.revision||0,updated:row?.updated_at||null,snapshot:stored});
 if(body.island!=='merge'||!valid(body.snapshot))return json({error:'Невірний формат острова.'},400);
 if((row?.revision||0)!==body.revision)return conflict();
 const snapshot=combine(body.snapshot,stored||body.snapshot);
 if(snapshot.days.length>3200)return json({error:'Забагато днів для одного збереження.'},413);
 const data=JSON.stringify(snapshot);
 const op=row?
  db.prepare('UPDATE universe_saves SET snapshot=?,updated_at=?,revision=revision+1 WHERE user_id=? AND grade=? AND revision=?').bind(data,now,user,grade,row.revision):
  db.prepare('INSERT OR IGNORE INTO universe_saves(user_id,grade,snapshot,updated_at) VALUES(?,?,?,?)').bind(user,grade,data,now);
 if((await op.run()).meta.changes!==1)return conflict();
 return json({snapshot,revision:(row?.revision||0)+1,updated:now});
}
