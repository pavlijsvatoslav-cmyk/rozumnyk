import {isMilestone,StreakCelebration,StreakPreview} from './StreakMilestones.jsx';
import {daysText} from './streak.js';
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import Planner from './Planner.jsx';
import {pageUrl} from './state.js';
import {rates} from './rewards.js';
import './achievements.css';

// Original pixel emblems, drawn on a 16 × 16 grid.
const icons={
 book:['#5fdcfb','M1 3h5v1h4V3h5v10h-5v1H6v-1H1z','M2 4h4v1h1v7H6v-1H2zm7 1h1V4h4v7h-4v1H9z'],
 target:['#ff7765','M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z','M6 3h4v1h2v2h1v4h-1v2h-2v1H6v-1H4v-2H3V6h1V4h2zm0 3v4h4V6z'],
 compass:['#69e6c0','M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z','M12 4v3h-2v3H7v2H4V9h2V6h3V4z'],
 peak:['#9daaff','M1 12h2V9h2V6h2V3h2v3h2v3h2v3h2v2H1z','M5 6h2V3h2v3h2v3H9V8H7v2H5z'],
 flame:['#fe7849','M7 1h2v2h2v3h2V5h1v7h-2v2H5v-1H3v-2H2V7h2V5h1v2h2z','M7 8h2v2h2v3h-1v1H6v-1H5v-3h2z'],
 star:['#ffbf46','M7 1h2v3h1v2h5v2h-2v2h-2v2h1v3h-2v-1H9v-1H7v1H6v1H4v-3h1v-2H3V8H1V6h5V4h1z','M7 5h2v2h2v1H8v2H7V8H4V7h3z'],
 spark:['#ffb545','M8 1h5v2h-2v2H9v2h4v2h-2v2H9v2H7v2H4v-2h1v-3H3V8h1V6h2V4h2z','M8 3h2v2H8v2H6V5h2zM5 8h5v1H5z'],
 gem:['#46edbc','M4 2h8v2h2v2h1v2h-2v2h-2v2H9v2H7v-2H5v-2H3V8H1V6h1V4h2z','M4 4h3v2h6v1H8v4H7V7H3V6h1z'],
 scroll:['#ffbd65','M3 1h10v1h2v4h-3v7h-2v2H2v-1H1v-4h2z','M5 3h6v1H5zm0 3h4v1H5zm0 3h5v1H5zm-2 3h6v1H3z'],
 flag:['#fc849c','M3 1h2v1h6v1h4v6h-5V8H5v7H3z','M5 3h5v1H5zm-2 6h1v5H3z'],
 sun:['#ffba3d','M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zm13 0h3v2h-3zM2 2h2v2H2zm10 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2zM6 4h4v2h2v4h-2v2H6v-2H4V6h2z','M6 6h3v1H7v2H6z'],
 crown:['#ffc352','M1 4h2v2h2v1h1V5h1V2h2v3h1v2h1V6h2V4h2v5h-1v5H2V9H1z','M3 11h10v1H3zM7 7h2v2H7z']
};
function Pixel({name}){
 const [color,base,shine]=icons[name];
 return <svg className="xp-pixel" aria-hidden="true" viewBox="0 0 16 17" shapeRendering="crispEdges"><path fill="#07111d" stroke="#07111d" strokeWidth="1" transform="translate(0 1)" d={base}/><path fill={color} d={base}/><path fill="#fffcde" fillRule="evenodd" d={shine}/></svg>
}
const openCalendar=()=>window.dispatchEvent(new Event('rz-open-calendar'));
export function RewardBar({grade,subjects,data,streak}){
 const [calendar,show]=useState(false),dialog=useRef(null);
 const [queue,setQueue]=useState([]),previous=useRef(null);
 const toast=queue[0];
 const previousDay=useRef(streak);
 const status=streak.current?'lit':streak.count?'pending':'idle';
 const label=streak.current?'Стрік · '+daysText(streak.current):'Стрік · '+streak.count+' з 2 днів';
 useEffect(()=>{
  const old=previousDay.current;previousDay.current=streak;
  if(streak.active&&streak.current&&(!old.active||old.today!==streak.today)){
   setQueue(q=>[...q,{icon:'flame',streak:true,day:streak.current,earned:true,title:'Стрік продовжено!',duration:daysText(streak.current)}]);
  }
 },[streak]);
 useEffect(()=>{
  const open=()=>show(true);
  window.addEventListener('rz-open-calendar',open);
  return()=>window.removeEventListener('rz-open-calendar',open);
 },[]);
 useEffect(()=>{if(calendar)dialog.current.showModal()},[calendar]);
 useEffect(()=>{
  const old=previous.current;previous.current=data;
  if(!old||!data||data.xp<=old.xp)return;
  const badges=data.earned.filter(b=>!old.earned.some(o=>o.icon===b.icon));
  const base=data.xp-old.xp-(data.bonuses-old.bonuses);
  const notices=badges.map((b,i)=>({...b,points:b.bonus+(i?0:base)}));
  if(!notices.length)notices.push({icon:'gem',title:'Бали за навчання',points:base});
  setQueue(q=>[...q,...notices]);
 },[data]);
 useEffect(()=>{
  if(!toast)return;
  const timer=setTimeout(()=>setQueue(q=>q.slice(1)),toast.earned?4700:2350);
  return()=>clearTimeout(timer);
 },[toast]);
 const dismiss=()=>setQueue(q=>q.slice(1));
 const notice=toast?.streak&&isMilestone(toast.day)
  ?<StreakCelebration key={toast.day} day={toast.day} dismiss={dismiss}/>
  :toast&&<aside className={'xp-toast'+(toast.earned?'':' xp-plain')} role="status" aria-atomic="true" key={toast.icon}>
  <Pixel name={toast.icon}/><div><strong>{toast.streak?toast.title:toast.earned?'Досягнення здобуто!':'Завдання виконано!'}</strong>
   {toast.streak?<span>{toast.duration} поспіль</span>:<><span>{toast.title}</span><small>+{toast.points} XP{toast.points>toast.bonus?' · з них бонус +'+toast.bonus:''}</small></>}</div>
  <button type="button" aria-label="Закрити сповіщення" onClick={dismiss}>×</button>
 </aside>;
 return <>
  <button type="button" className="xp-calendar" aria-haspopup="dialog" onClick={openCalendar}>
   <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/></svg>Календар
  </button>
  <a className="xp-balance" href={pageUrl('/achievements',grade)} aria-label={'Мої досягнення · '+(data?.xp??0)+' XP'} title="Мої досягнення"><Pixel name="gem"/><span>{data?.xp??0} XP</span></a>
  <button type="button" className="streak-button" data-state={status} aria-label={label} title={label+' · Відкрити календар'} aria-haspopup="dialog" onClick={openCalendar}>
   <Pixel name="flame"/><span>{streak.count===1?'1/2':streak.current}</span>
  </button>
  {calendar?createPortal(<dialog className="xp-dialog" aria-label="Календар" ref={dialog} onClose={()=>show(false)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
    <div className="rz"><button className="xp-close" aria-label="Закрити календар" onClick={()=>dialog.current.close()}>×</button>
     <Planner streak={streak} grade={grade} subjects={subjects||[]}/></div>{notice}
   </dialog>,document.body):notice&&createPortal(notice,document.body)}
 </>
}

export default function Achievements({data,grade}){
 const {badges,earned,xp,level,activity,bonuses}=data;
 const routes={subjects:pageUrl('/',grade)+'#subjects',missions:pageUrl('/missions',grade),daily:pageUrl('/daily-practice',grade)};
 const names={topic:'Пройдені теми',daily:'Правильні відповіді у завданнях дня',mission:'Завершені місії',plan:'Дні з виконаною справою'};
 return <section className="page-wrap xp-page">
  <div className="xp-heading"><div><span>{grade} КЛАС · {earned.length} ІЗ {badges.length} ВІДЗНАК</span><h1>Мої досягнення</h1></div><a href={pageUrl('/universe',grade)}>Мій всесвіт ✦</a><a href={pageUrl('/portfolio',grade)}>Сертифікати →</a></div>
  <section className="xp-level"><Pixel name={level>=5?'crown':'gem'}/><div><div><b>Рівень {level}</b><strong>{xp} XP</strong></div>
   <progress value={xp%100} max={100} aria-label="Поступ до наступного рівня"/><span>До рівня {level+1} залишилося {100-xp%100} XP</span></div>
  </section>
  <StreakPreview/>
  <details className="xp-rules"><summary>Як заробити бали?</summary>
   {Object.entries(activity).map(([key,n])=><div key={key}><span>{names[key]}</span><b>{n} × {rates[key]} = {n*rates[key]} XP</b></div>)}
   <div><span>Бонуси за відзнаки</span><b>+{bonuses} XP</b></div>
   <p>Кожна тема, місія й відзнака дає бали один раз. Кожну вправу дня можна виправити й отримати бали за першу правильну відповідь. У календарі зараховується одна виконана справа за сьогодні.</p>
   <p>Бали завдань зберігаються у цьому браузері окремо для кожного класу. Відновлення поступу переносить лише результати тем.</p>
  </details>
  <div className="xp-grid">{badges.map(b=><article key={b.icon} className={b.earned?'xp-won':''}>
   <header><Pixel name={b.icon}/><strong>+{b.bonus} XP</strong></header>
   <h2>{b.title}</h2><p>{b.description}</p>
   <footer>{b.earned?<span>✓ Здобуто</span>:b.route==='calendar'?<button onClick={openCalendar}>До календаря →</button>:<a href={routes[b.route]}>Почати →</a>}<span>{b.count} / {b.goal}</span></footer>
   <progress max={b.goal} value={b.count} aria-label={b.title}/>
  </article>)}</div>
 </section>
}
