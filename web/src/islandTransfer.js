import {receipts,credit} from './rewards.js';
import {profile,updateProfile,readTown,townKey,validTown} from './universe.js';

// A daily bitset carries nine exercise completions and one calendar credit.
// No usernames, calendar entries, quiz responses or other free text.
const packs=['numbers','uk','geo'];
export function snapshot(grade,includeTown=true){
 const town=includeTown&&readTown(grade);
 const {hero,pet,world,owned,worn,wins}=profile(grade);
 const days=new Map(),missions=[];
 for(const id of receipts(grade)){
  const [kind,value,pack,index]=id.split(':');
  if(kind==='mission'){
   if(['garden','ride','words'].includes(value))missions.push(value);
   continue;
  }
  const day=kind==='daily'?Number(value):Date.parse(value+'T00:00:00Z')/86400000;
  if(!Number.isInteger(day)||day<=0||day>99999)continue;
  const bit=kind==='daily'?3*packs.indexOf(pack)+Number(index):9;
  days.set(day,(days.get(day)||0)|(1<<bit));
 }
 return {hero,pet,world,owned,worn,wins,missions,days:[...days],...(town?{town}:{})};
}
export function restore(grade,s,includeTown=true){
 if(includeTown&&s.town!==undefined&&!validTown(s.town))throw new Error('Не вдалося прочитати забудову острова.');
 const ids=s.missions.map(id=>'mission:'+id);
 for(const [day,bits] of s.days){
  for(let i=0;i<9;i++)if(bits&(1<<i))ids.push('daily:'+day+':'+packs[Math.floor(i/3)]+':'+i%3);
  if(bits&512)ids.push('plan:'+new Date(day*86400000).toISOString().slice(0,10));
 }
 if(!credit(grade,ids,false))throw new Error('Бракує місця для балів на пристрої.');
 const result=updateProfile(grade,last=>({...last,hero:s.hero,pet:s.pet,world:s.world,
  worn:s.worn,owned:[...last.owned,...s.owned],wins:[...last.wins,...s.wins]}));
 if(!result)throw new Error('Не вдалося зберегти острів у браузері. Спробуй ще раз.');
 if(includeTown&&s.town){
  try{localStorage.setItem(townKey(grade),JSON.stringify(s.town))}
  catch{throw new Error('Профіль відновлено, але для забудови забракло місця на пристрої.')}
 }
 return result;
}
