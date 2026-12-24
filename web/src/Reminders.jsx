import React,{useEffect,useState} from 'react';
import {pageUrl} from './state.js';
const key='rz:reminder-v1',seen='rz:reminder-seen';
function setting(){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
export function ReminderBanner(){
 const [show,set]=useState(null);
 useEffect(()=>{
  function check(){
   const r=setting(),now=new Date();
   try{
    if(!r||localStorage.getItem(seen)===now.toDateString())return set(null);
    set(now.toTimeString().slice(0,5)>=r.time?r:null);
   }catch{set(null)}
  }
  check();const timer=setInterval(check,30000);
  window.addEventListener('rz-reminder',check);window.addEventListener('storage',check);
  return()=>{clearInterval(timer);window.removeEventListener('rz-reminder',check);window.removeEventListener('storage',check)}
 },[]);
 function hide(){set(null);try{localStorage.setItem(seen,new Date().toDateString())}catch{}}
 return show?<aside className="rz rz-box" role="status">Час для короткого заняття. <a onClick={hide} href={pageUrl('/mentor',show.grade)}>Відкрити план →</a> <button onClick={hide}>Закрити на сьогодні</button></aside>:null
}
export function Reminders({grade}){
 const [time,pick]=useState(()=>setting()?.time||'17:00'),[saved,set]=useState(setting),[note,say]=useState('');
 function save(enable){
  try{
   if(enable)localStorage.setItem(key,JSON.stringify({time,grade}));else localStorage.removeItem(key);
   set(setting());window.dispatchEvent(new Event('rz-reminder'));say(enable?'Час збережено.':'Нагадування вимкнено.');
  }catch{say('Не вдалося зберегти в браузері.')}
 }
 function exportEvent(){
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const d=new Date(),[h,m]=time.split(':').map(Number);d.setHours(h,m,0,0);
  if(d<=new Date())d.setDate(d.getDate()+1);
  const start=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('')+'T'+time.replace(':','')+'00';
  const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Rozumnyk//Study//UK','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@rozumnyk.pages.dev','DTSTAMP:'+stamp(new Date()),'DTSTART:'+start,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Розумник · навчання','URL:'+location.origin+pageUrl('/mentor',grade),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Час для заняття','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));a.download='rozumnyk.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 return <section className="rz-box"><h2>Щоденне нагадування</h2>
 <p>{saved?'Увімкнено о '+saved.time+' · '+saved.grade+' клас.':'Зараз вимкнено.'} Повідомлення з’явиться у відкритому застосунку за місцевим часом.</p>
 <label>Час <input type="time" value={time} onChange={e=>pick(e.target.value)}/></label>
 <div className="rz-actions"><button disabled={!time} onClick={()=>save(true)}>Зберегти нагадування</button>
 {saved&&<button onClick={()=>save(false)}>Вимкнути</button>}</div><p role="status">{note}</p>
 <p>Щоб отримувати нагадування й після закриття сайту, імпортуй щоденну подію в календар. Змінити або видалити її можна в самому календарі.</p>
 <button disabled={!time} onClick={exportEvent}>Завантажити для календаря (.ics)</button></section>
}
