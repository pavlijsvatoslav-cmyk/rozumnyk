import React,{useState} from 'react';
import TutorEmailLogin from './TutorEmailLogin.jsx';
import {PROGRESS_KEY,readProgress,topicKey} from './state.js';

async function mail(body){
 const r=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 return {...await r.json(),status:r.status};
}
function localRows(grade){
 const rows=[];
 for(const [key,item] of Object.entries(readProgress())){
   const [g,s,id]=key.split(':');
   if(+g===grade&&item?.passed)rows.push([s,+id,item.score,item.total,item.at]);
 }
 return rows;
}
export default function ProgressSync({grade}){
 const [state,set]=useState(null),[open,expand]=useState(false);
 const [busy,wait]=useState(false),[notice,say]=useState('');
 const url='/api/progress?grade='+grade;
 async function load(){
  wait(true);say('');set(null);
  try{
   const r=await fetch(url,{cache:'no-store'});
   if(r.status===401){const info=await (await fetch('/api/tutor',{cache:'no-store'})).json();set({login:true,email:info.emailAvailable});return}
   if(!r.ok)throw Error();
   set(await r.json());
  }catch{say('Не вдалося перевірити вхід. Спробуй ще раз.')}finally{wait(false)}
 }
 async function sync(upload){
  if(!state?.proof||busy)return;
  wait(true);say('');
  try{
   const rows=upload?localRows(grade):[];
   let cloud=[];
   for(let i=0;i<Math.max(1,rows.length);i+=400){
     const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({proof:state.proof,passed:rows.slice(i,i+400)})});
     if(!r.ok){set(null);say((await r.json()).error||'Повтори синхронізацію.');return}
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
   set({...state,count:cloud.length});say('Готово. На пристрої оновлено тем — '+added+'.');
  }catch{say('Не вдалося завершити перенесення. Перевір інтернет та вільне місце і спробуй ще раз.')}finally{wait(false)}
 }
 return <section className="rz-box">
 <small>МІЙ ПОСТУП · {grade} КЛАС</small><h3>Продовжити на іншому пристрої</h3>
 <p>На першому пристрої об’єднай результати, а на другому увійди з тією самою поштою й отримай їх. Збережеться найкращий результат кожного пройденого уроку цього класу.</p>
 {!open?<button onClick={()=>{expand(true);load()}}>Перевірити вхід</button>:<>
 {state?.login&&(state.email?<TutorEmailLogin available api={mail} onAuthenticated={load}/>:<p>Вхід через пошту тимчасово недоступний.</p>)}
 {state?.proof&&<><p>На пристрої — {localRows(grade).length} тем. В обліковому записі — {state.count}.</p>
 <p>Об’єднання надсилає тільки номери тем, предмети, результати й дати. Приватні нотатки й календар залишаються тут. На спільному комп’ютері результати можуть належати кільком людям і залишаються в браузері після виходу. Скористайся власним пристроєм.</p>
 <div className="rz-actions"><button disabled={busy||!localRows(grade).length} onClick={()=>sync(true)}>Об’єднати мої результати</button>
 <button disabled={busy||!state.count} onClick={()=>sync(false)}>Тільки отримати</button>
 <button disabled={busy} onClick={async()=>{try{const a=await mail({action:'logout'});if(a.status>=400)throw Error();set(null);expand(false);say('Вихід виконано.')}catch{say('Не вдалося вийти. Спробуй ще раз.')}}}>Вийти з акаунта</button></div></>}
 {!state&&!busy&&<button onClick={load}>Перевірити ще раз</button>}</>}
 <p role="status">{busy?'З’єднання…':notice}</p></section>
}
