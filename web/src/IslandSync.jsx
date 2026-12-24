import React,{useState,useRef} from 'react';
import {heroes,pets,worlds,items} from './universe.js';
import {snapshot,restore} from './islandTransfer.js';
import {mail,transferLessons,localRows} from './transferLessons.js';
import TutorEmailLogin from './TutorEmailLogin.jsx';

function Summary({title,value,count,stamp}){
 const find=(list,id)=>list.find(row=>row[0]===id)?.[1];
 return <div className="uv-copy"><strong>{title}</strong>
  {value?<><span>{[find(heroes,value.hero),find(pets,value.pet),find(worlds,value.world)].join(' · ')}</span>
   <small>Прикраси {value.owned.length}/{items.length} · Перемоги {value.wins.length}/3 · Теми {count}</small>
   {stamp&&<small>Збережено {new Date(stamp).toLocaleString('uk-UA',{dateStyle:'medium',timeStyle:'short'})}</small>}</>:
   <span>Острів ще не збережено. Пройдених тем — {count}.</span>}
 </div>
}
export default function IslandSync({grade,onApplied}){
 const [state,set]=useState(null),[busy,wait]=useState(false),[note,say]=useState('');
 const lock=useRef(false);
 const url='/api/progress?grade='+grade;
 async function request(body){
  const r=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
  const result=await r.json();
  if(r.status===401&&!body)return {login:true,email:(await (await fetch('/api/tutor',{cache:'no-store'})).json()).emailAvailable};
  if(!r.ok)throw new Error(result.error||'Перевір вхід і повтори спробу.');
  return result;
 }
 async function run(action){
  if(lock.current)return;
  lock.current=true;wait(true);say('');
  try{
   if(action==='logout'){
    const response=await mail({action:'logout'});
    if(response.status>=400)throw new Error('Не вдалося вийти.');
    set(null);say('Вихід виконано. Місцеві дані залишилися в браузері.');return;
   }
   if(action==='open'){
    const account=await request();
    if(account.login){set(account);return}
    const save=await request({proof:account.proof,island:'view'});
    set({...account,...save});return;
   }
   const {proof,revision}=state;
   const upload=action==='merge';
   const current=await request({proof,island:'view'});
   if(current.revision!==revision)throw new Error('Збереження змінилося. Звір варіанти ще раз.');
   const {count,added}=await transferLessons(grade,proof,upload);
   const cloud=upload?await request({proof,island:'merge',revision,snapshot:snapshot(grade)}):current;
   if(!cloud.snapshot)throw new Error('Спершу збережи острів на першому пристрої.');
   onApplied(restore(grade,cloud.snapshot));
   set({proof,count,...cloud});
   say((upload?'Збережено в акаунті.':'Острів відновлено на пристрої.')+(added?' Оновлено тем на пристрої — '+added+'.':''));
  }catch(error){
   set(null);
   say(error instanceof TypeError||error instanceof SyntaxError?'Перевір з’єднання й вільне місце в браузері. Повтори спробу.':error.message);
  }finally{lock.current=false;wait(false)}
 }
 return <section className="uv-sync" aria-labelledby="island-sync-title">
  <header>
   <svg viewBox="0 0 64 52" width="60" aria-hidden="true"><path d="M19 41C-1 41 0 15 17 16C24-3 50 3 49 21C65 22 64 41 48 41Z" fill="#2a4274" stroke="#bcb6ff" strokeWidth="2.5"/><path d="M26 46V22l-7 7m7-7 7 7m6-5v23l7-7m-7 7-7-7" fill="none" stroke="#73efdb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
   <div><h2 id="island-sync-title">Острів на іншому пристрої</h2>
   <p>Збережи його тут. На іншому пристрої відкрий цей клас, увійди з тією ж поштою й вибери «Відновити».</p></div>
   {!state&&<button className="uv-primary" disabled={busy} onClick={()=>run('open')}>Перевірити вхід</button>}
  </header>
  {state?.login&&(state.email?<TutorEmailLogin available api={mail} onAuthenticated={()=>run('open')}/>:<p>Вхід поштою тимчасово недоступний.</p>)}
  {state?.proof&&<>
   <div className="uv-copies">
    <Summary title="На цьому пристрої" value={snapshot(grade)} count={localRows(grade).length}/>
    <Summary title="В акаунті" value={state.snapshot} count={state.count} stamp={state.updated}/>
   </div>
   <p>«Зберегти» скопіює вигляд острова в акаунт. «Відновити» поверне збережений вигляд на цей пристрій. Прикраси, перемоги, бали за днями й найкращі результати уроків із датами об’єднаються без повторів.</p>
   <p>На спільному пристрої інші люди бачать місцеві дані навіть після виходу. Перевір, що це твій поступ. Псевдонім, зміст нотаток і справ залишаться тут.</p>
   <div className="uv-sync-actions"><button disabled={busy} className="uv-primary" onClick={()=>run('merge')}>Зберегти в акаунті</button>
   <button disabled={busy||!state.snapshot} onClick={()=>run('restore')}>Відновити</button>
   <button disabled={busy} onClick={()=>run('logout')}>Вийти з акаунта</button></div>
  </>}
  <div role="status">{busy?'З’єднання…':note}</div>
 </section>
}
