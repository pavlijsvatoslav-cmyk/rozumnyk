import {PROGRESS_KEY,readProgress,topicKey} from './state.js';
export async function mail(body){
 const r=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 return {...await r.json(),status:r.status};
}
export function localRows(grade){
 const rows=[];
 for(const [key,item] of Object.entries(readProgress())){
   const [g,s,id]=key.split(':');
   if(+g===grade&&item?.passed)rows.push([s,+id,item.score,item.total,item.at]);
 }
 return rows;
}

export async function transferLessons(grade,proof,upload){
 const url='/api/progress?grade='+grade;
   const rows=upload?localRows(grade):[];
   let cloud=[];
   for(let i=0;i<Math.max(1,rows.length);i+=400){
     const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({proof:proof,passed:rows.slice(i,i+400)})});
     if(!r.ok)throw new Error((await r.json()).error||'Повтори синхронізацію.');
     cloud=(await r.json()).passed;
   }
   const local=readProgress();let added=0;
   for(const [slug,id,score,total,at] of cloud){
     const key=topicKey(grade,slug,id),old=local[key];
     if(!old?.passed||score*old.total>old.score*total||score*old.total===old.score*total&&at>old.at){
       local[key]={passed:true,score,total,at};added++;
     }
   }
   if(added)localStorage.setItem(PROGRESS_KEY,JSON.stringify(local));
   window.dispatchEvent(new Event('rozumnyk-progress'));
   return {count:cloud.length,added};
}
