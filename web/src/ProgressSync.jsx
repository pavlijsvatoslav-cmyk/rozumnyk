import React,{useState} from 'react';
import TutorEmailLogin from './TutorEmailLogin.jsx';
import {mail,localRows,transferLessons} from './transferLessons.js';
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
   const {count,added}=await transferLessons(grade,state.proof,upload);
   set({...state,count});say('Готово. На пристрої оновлено тем — '+added+'.');
  }catch{set(null);say('Не вдалося завершити перенесення. Перевір інтернет та вільне місце і спробуй ще раз.')}finally{wait(false)}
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
