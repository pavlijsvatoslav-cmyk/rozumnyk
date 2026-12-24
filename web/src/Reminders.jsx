import React,{useEffect,useState} from 'react';
import {pageUrl} from './state.js';
const key='rz:reminder-v1',seen='rz:reminder-seen';
const weekdays=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'],codes=['MO','TU','WE','TH','FR','SA','SU'];
const targets={mentor:'План тижня',expeditions:'3D-екскурсії',simulators:'Симулятори професій'};
const day=d=>(d.getDay()+6)%7;
const all=[0,1,2,3,4,5,6];
const destination=r=>Object.hasOwn(targets,r?.target)?r.target:'mentor';
function setting(){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
export function ReminderBanner(){
 const [show,set]=useState(null);
 useEffect(()=>{
  function check(){
   const r=setting(),now=new Date();
   try{
    if(!r||!(r.days||all).includes(day(now))||localStorage.getItem(seen)===now.toDateString())return set(null);
    set(now.toTimeString().slice(0,5)>=r.time?r:null);
   }catch{set(null)}
  }
  check();const timer=setInterval(check,30000);
  window.addEventListener('rz-reminder',check);window.addEventListener('storage',check);
  return()=>{clearInterval(timer);window.removeEventListener('rz-reminder',check);window.removeEventListener('storage',check)}
 },[]);
 function hide(){set(null);try{localStorage.setItem(seen,new Date().toDateString())}catch{}}
 return show?<aside className="rz rz-box" role="status">Час для короткого заняття. <a onClick={hide} href={pageUrl('/'+destination(show),show.grade)}>{targets[destination(show)]} →</a> <button onClick={hide}>Закрити на сьогодні</button></aside>:null
}
export function Reminders({grade}){
 const [time,pick]=useState(()=>setting()?.time||'17:00'),[saved,set]=useState(setting),[note,say]=useState('');
 const [days,select]=useState(()=>setting()?.days||all),[target,aim]=useState(()=>destination(setting()));
 const valid=!!time&&days.length>0;
 function save(enable){
  try{
   if(enable){
    localStorage.setItem(key,JSON.stringify({time,grade,days,target}));
    localStorage.removeItem(seen);
   }else localStorage.removeItem(key);
   set(setting());window.dispatchEvent(new Event('rz-reminder'));say(enable?'Розклад збережено.':'');
  }catch{say('Не вдалося зберегти в браузері.')}
 }
 function exportEvent(){
  if(!valid)return;
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const d=new Date(),[h,m]=time.split(':').map(Number);d.setHours(h,m,0,0);
  if(d<=new Date())d.setDate(d.getDate()+1);
  while(!days.includes(day(d)))d.setDate(d.getDate()+1);
  const repeat=days.length===7?'FREQ=DAILY':'FREQ=WEEKLY;BYDAY='+days.map(i=>codes[i]).join(',');
  const start=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('')+'T'+time.replace(':','')+'00';
  const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Rozumnyk//Study//UK','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@rozumnyk.pages.dev','DTSTAMP:'+stamp(new Date()),'DTSTART:'+start,'DURATION:PT15M','RRULE:'+repeat,'SUMMARY:Розумник · '+targets[target],'URL:'+location.origin+pageUrl('/'+target,grade),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Час для заняття','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));a.download='rozumnyk.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 return <section className="rz-box mobile-study"><h2>Нагадування про заняття</h2>
 <p>{saved?targets[destination(saved)]+' · '+saved.grade+' клас · '+saved.time+' · '+(saved.days||all).map(i=>weekdays[i]).join(', '):'Нагадування вимкнено.'} У вибрані дні відкритий застосунок покаже підказку за місцевим часом.</p>
 <div className="study-fields"><label>Час <input type="time" value={time} onChange={e=>pick(e.target.value)}/></label>
 <label>Що відкрити <select value={target} onChange={e=>aim(e.target.value)}>{Object.entries(targets).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
 <div className="study-days" role="group" aria-label="Дні занять">{weekdays.map((label,i)=><button key={label} aria-pressed={days.includes(i)} onClick={()=>select(days.includes(i)?days.filter(n=>n!==i):[...days,i].sort())}>{label}</button>)}</div>
 {!valid&&<p>Вибери час і хоча б один день.</p>}
 <div className="rz-actions"><button disabled={!valid} onClick={()=>save(true)}>Зберегти нагадування</button>
 {saved&&<button onClick={()=>save(false)}>Вимкнути</button>}</div><p role="status">{note}</p>
 <p>Щоб отримувати нагадування й після закриття сайту, завантаж розклад і відкрий файл у календарі. Ця подія діє незалежно від перемикача в застосунку. Змінити або видалити її можна в самому календарі.</p>
 <button disabled={!valid} onClick={exportEvent}>Завантажити для календаря (.ics)</button></section>
}
