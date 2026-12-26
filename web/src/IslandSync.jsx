import React,{useState,useRef} from 'react';
import {heroes,pets,worlds,items,projects,weatherLabels} from './universe.js';
import {snapshot,restore} from './islandTransfer.js';
import {mail,transferLessons,localRows} from './transferLessons.js';
import TutorEmailLogin from './TutorEmailLogin.jsx';

function TownPreview({town,world}){
 const id=React.useId();
 const ground={grove:'#76debb',ice:'#9cdffd',rose:'#ffadd3'}[world];
 const {night,weather}=town;
 const buildings=projects.filter((_,i)=>town[i]).map(row=>row[0]);
 return <div className="uv-landscape">
 <svg viewBox="0 0 340 98" aria-hidden="true">
  <defs><linearGradient id={id} x2="0" y2="1">
   <stop stopColor={night?'#151b4d':'#426dc0'}/><stop offset="1" stopColor={night?'#654fa4':'#8bdadd'}/>
  </linearGradient></defs>
  <rect width="340" height="98" fill={'url(#'+id+')'}/>
  {night?<path d="M304 9a14 14 0 1 0 16 19 14 14 0 0 1-16-19" fill="#fff4c6"/>:<circle cx="306" cy="22" r="13" fill="#ffe29d"/>}
  <path fill="#293469" opacity=".5" d="M0 66 44 30 74 56 125 22 170 60 224 28 295 65 340 41V98H0Z"/>
  {Array.from({length:14},(_,i)=><path key={i} transform={'translate('+i*26+' 79)'} d={'M-16 0L0 -'+(14+i*7%18)+' 16 0Z'} fill="#23446a"/>)}
  <path d="M0 74Q71 69 131 76T340 73V98H0Z" fill={ground}/>
  <path d="M171 75L196 98H140L164 75Z" fill="#ffe1ae"/>
  {[1,0,2].map((n,i)=>town[n]?<g key={n} transform={'translate('+(81+88*i)+' 74)'}>
   <rect x="-26" y="-33" width="52" height="34" fill="#ffdfad"/>
   {n===2?<><path d="M-26 -33a26 26 0 0 1 52 0Z" fill="#6fd3f2"/><path d="M0 -45l19 -17" stroke="#274574" strokeWidth="9"/></>:<path d="M-34 -32L0 -55 34 -32Z" fill={n===0?'#e35955':'#9372f7'}/>}
   <path d="M-31 -32H31M-29 0H29" stroke="#443364" strokeWidth="4"/>
   <path d="M-6 0V-21H6V0" fill="#533955"/>
   {[-20,11].map(x=><rect key={x} x={x} y="-22" width="9" height="12" fill={night?'#ffe657':'#33658a'}/>)}
   {n===1&&<path d="M-24 -29V-2M-9 -29V-2M9 -29V-2M24 -29V-2" stroke="#fff6dc" strokeWidth="4"/>}
  </g>:<path key={n} transform={'translate('+(81+88*i)+' 74)'} d="M0 -30L-12 -12H-8L-16 0H16L8 -12H12Z" fill="#237d76"/>)}
  {(night||weather>0)&&Array.from({length:35},(_,i)=>{
   const x=(i*73+17)%340,y=(i*i*11+5)%97;
   return weather===1?<path key={i} d={'M'+x+' '+y+'l-4 8'} stroke="#bcf2ff" strokeWidth="1.4"/>:<circle key={i} cx={x} cy={weather?y:y*.37} r={weather?1.8:.95} fill="white"/>
  })}
 </svg>
 <small>{night?'Ніч':'День'} · {weatherLabels[weather]}</small>
 <small>{buildings.join(' · ')||'Без будівель'}</small>
 </div>
}
function Summary({title,value,count,stamp}){
 const find=(list,id)=>list.find(row=>row[0]===id)?.[1];
 return <div className="uv-copy"><strong>{title}</strong>
  {value?<><span>{[find(heroes,value.hero),find(pets,value.pet),find(worlds,value.world)].join(' · ')}</span>
   <small>Колекція {value.owned.length}/{items.length} · Перемоги {value.wins.length}/3 · Теми {count}</small>
   {value.town?<TownPreview town={value.town} world={value.world}/>:<small>{stamp?'У цій копії немає даних про забудову.':'Забудову й погоду ще не налаштовано.'}</small>}
   {stamp&&<small>Збережено {new Date(stamp).toLocaleString('uk-UA',{dateStyle:'medium',timeStyle:'short'})}</small>}</>:
   <span>Острів ще не збережено. Пройдених тем — {count}.</span>}
 </div>
}
export default function IslandSync({grade,onApplied}){
 const [state,set]=useState(null),[busy,wait]=useState(false),[note,say]=useState('');
 const [includeTown,toggle]=useState(true);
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
    toggle(true);set({...account,...save});return;
   }
   const {proof,revision}=state;
   const upload=action==='merge';
   const current=await request({proof,island:'view'});
   if(current.revision!==revision)throw new Error('Збереження змінилося. Звір варіанти ще раз.');
   const {count,added}=await transferLessons(grade,proof,upload);
   const cloud=upload?await request({proof,island:'merge',revision,snapshot:snapshot(grade,includeTown)}):current;
   if(!cloud.snapshot)throw new Error('Спершу збережи острів на першому пристрої.');
   onApplied(restore(grade,cloud.snapshot,!upload&&includeTown));
   set({proof,count,...cloud});
   say((upload?'Збережено в акаунті.':'Острів відновлено на пристрої.')+(added?' Оновлено тем на пристрої — '+added+'.':''));
  }catch(error){
   set(null);
   say(error instanceof TypeError||error instanceof SyntaxError?'Перевір з’єднання й вільне місце в браузері. Повтори спробу.':error.message);
  }finally{lock.current=false;wait(false)}
 }
 return <section id="island-sync" className="uv-sync" aria-labelledby="island-sync-title">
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
   <label className="uv-include"><input type="checkbox" checked={includeTown} disabled={busy} onChange={e=>toggle(e.target.checked)}/>Переносити будівлі, час доби й погоду</label>
   <p>{includeTown?'Якщо в обраній копії є забудова, вона замінить поточну. Копія без цих даних залишить будівлі та погоду без змін.':'Забудова й погода залишаться окремими на кожному пристрої.'}</p>
   <p>«Зберегти» скопіює вигляд острова й кімнати в акаунт. «Відновити» поверне збережений вигляд на цей пристрій. Прикраси, перемоги, бали за днями й найкращі результати уроків із датами об’єднаються без повторів.</p>
   <p>На спільному пристрої інші люди бачать місцеві дані навіть після виходу. Перевір, що це твій поступ. Псевдонім, зміст нотаток і справ залишаться тут.</p>
   <div className="uv-sync-actions"><button disabled={busy} className="uv-primary" onClick={()=>run('merge')}>Зберегти в акаунті</button>
   <button disabled={busy||!state.snapshot} onClick={()=>run('restore')}>Відновити</button>
   <button disabled={busy} onClick={()=>run('logout')}>Вийти з акаунта</button></div>
  </>}
  <div role="status">{busy?'З’єднання…':note}</div>
 </section>
}
