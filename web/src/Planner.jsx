import {dayNumber,daysText} from './streak.js';
import {credit} from './rewards.js';
import React,{useState} from 'react';
import {PROGRESS_KEY,readProgress,pageUrl} from './state.js';

function download(text,name,type){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([text],{type}));link.download=name;link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
export function offlineLesson(lesson,subject,grade,lessonId){
 const doc=document.implementation.createHTMLDocument(lesson.title);
 doc.documentElement.lang='uk';
 const meta=doc.createElement('meta');meta.setAttribute('charset','utf-8');doc.head.prepend(meta);
 const view=doc.createElement('meta');view.name='viewport';view.content='width=device-width,initial-scale=1';doc.head.append(view);
 const add=(tag,text)=>{const el=doc.createElement(tag);el.textContent=text;doc.body.append(el)};
 add('style','body{margin:5vh auto;max-width:42rem;padding:0 5%;color:#152941;font:19px/1.6 system-ui}h1,h2{line-height:1.2}h2{color:#385593}p{white-space:pre-wrap}');
 add('small','РОЗУМНИК · '+grade+' клас · '+subject.name);add('h1',lesson.title);
 for(const [h,v] of [['Пояснення',lesson.explain],['Приклад',lesson.example],['Цікавий факт',lesson.curiosity],['Спробуй самостійно',lesson.task],['Самоперевірка',lesson.solution]])if(v){add('h2',h);add('p',v)}
 add('h2','Перевір себе');
 for(const q of lesson.control_work){add('h3',q.question);for(const v of q.options)add('p','○ '+v)}
 add('small','Для перевірки відповідей відкрий тест на сайті.');
 download('<!doctype html>'+doc.documentElement.outerHTML,'rozumnyk-'+grade+'-'+subject.slug+'-'+lessonId+'.html','text/html;charset=utf-8');
}
function validEntry(k,v,catalog){
 const [g,slug,i,...tail]=k.split(':');
 return !tail.length&&/^(?:[5-9]|10|11)$/.test(g)&&/^[1-9]\d*$/.test(i)&&catalog[g].some(s=>s.slug===slug&&+i<=s.lesson_count)&&v?.passed===true&&Number.isSafeInteger(v.at)&&v.at>0&&v.at<=Date.now()+86400000&&Number.isInteger(v.total)&&v.total>=1&&v.total<=120&&Number.isInteger(v.score)&&v.score>=0&&v.score<=v.total;
}
export function Backup({catalog}){
 const [feedback,msg]=useState('');
 async function restore(file){
   if(!file)return;
   try{
     if(file.size>3000000)throw Error();
     const b=JSON.parse(await file.text());
     if(b.version!=='rozumnyk-passed-1'||!b.passed||Array.isArray(b.passed)||typeof b.passed!=='object')throw Error();
     const result=readProgress();
     let count=0;
     for(const [k,v] of Object.entries(b.passed)){
       if(!validEntry(k,v,catalog))throw Error();
       if(!result[k]?.passed){result[k]={passed:true,at:v.at,total:v.total,score:v.score};count++}
     }
     if(count)localStorage.setItem(PROGRESS_KEY,JSON.stringify(result));
     window.dispatchEvent(new Event('rozumnyk-progress'));
     msg('Додано пройдених тем — '+count+'. Попередні результати залишилися.');
   }catch{msg('Не вдалося завантажити копію. Перевір файл і доступ до пам’яті браузера.')}
 }
 return <details><summary>Перенести поступ на інший пристрій</summary><p>Файл містить результати пройдених тем усіх класів. Нотатки, облікові дані та проєкти залишаться поза копією. Імпорт доповнить твій поступ. Зберігай файл у себе.</p>
 <button onClick={()=>download(JSON.stringify({version:'rozumnyk-passed-1',passed:Object.fromEntries(Object.entries(readProgress()).filter(([k,v])=>validEntry(k,v,catalog)))}),'rozumnyk-progress.json','application/json')}>Завантажити копію</button>
 <label>Додати результати з файлу<input type="file" accept=".json" onChange={e=>{restore(e.target.files?.[0]);e.target.value=''}}/></label><p role="status">{feedback}</p></details>
}
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function StreakInfo({streak}){
 const {current,count,best,active,temporary}=streak;
 const tip=current
  ?active?'Сьогоднішній день зараховано.':'Сьогодні ще є час продовжити стрік.'
  :count?active?'Перший день зараховано. Ще один завтра — і стрік відкрито!':'Учора був перший день. Сьогодні можна відкрити стрік.'
  :'Два дні навчання поспіль відкривають стрік.';
 return <section className="streak-info" aria-label="Серія навчальних днів">
  <div><strong>{current?'🔥 Стрік · '+daysText(current):'Стрік · '+count+' з 2'}</strong><span>Рекорд · {daysText(best)}</span></div>
  <p role="status">{tip}</p>
  <details><summary>Які дні зараховуються?</summary>
   <p>Пройди тему, правильно виконай вправу дня, заверши місію або познач виконану справу за сьогодні. Також зараховуються завершене змагання, розв’язане завдання з графіків чи лабораторії та збережений результат 3D-досліду.</p>
   <p>Усі класи мають спільний стрік у цьому браузері. День зараховується один раз за місцевим часом. Якщо пропустити цілий день, серія почнеться заново. Рекорд і XP збережуться.</p>
  </details>
  {temporary&&<p role="alert">Не вдалося зберегти стрік у браузері. Цей день видно лише до оновлення сторінки.</p>}
 </section>
}
export default function Planner({grade,subjects,streak}){
 const key='rz:calendar:'+grade;
 const [dates,set]=useState(()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}});
 const [selected,pick]=useState(()=>dateKey(new Date())),[name,input]=useState(''),[err,fail]=useState(false);
 const [year,month]=selected.split('-').map(Number);
 const days=new Date(year,month,0).getDate(),pad=(new Date(year,month-1,1).getDay()+6)%7;
 const progress=readProgress();
 const passed=Object.entries(progress).filter(([k,v])=>k.startsWith(grade+':')&&v?.passed);
 const active=new Set(passed.map(([,v])=>dateKey(new Date(v.at))));
 function monthBy(delta){pick(dateKey(new Date(year,month-1+delta,1)))}
 function update(v,completed=false){
  const next={...dates,[selected]:v};set(next);
  try{localStorage.setItem(key,JSON.stringify(next));fail(completed&&selected===dateKey(new Date())&&!credit(grade,["plan:"+selected]))}catch{fail(true)}
 }
 const now=dateKey(new Date());
 const plans=dates[selected]||[];
 const focus=subjects.map(s=>({...s,done:passed.filter(([k])=>k.startsWith(grade+':'+s.slug+':')).length})).filter(s=>s.done<s.lesson_count).sort((a,b)=>b.done/b.lesson_count-a.done/a.lesson_count)[0];
 return <section className="rz-box"><div className="rz-actions"><h2>Календар · {grade} клас</h2><button onClick={()=>pick(now)}>Сьогодні</button><input aria-label="Обрати дату" type="date" value={selected} onChange={e=>{if(e.target.value)pick(e.target.value)}}/></div>
 <StreakInfo streak={streak}/>
 <div className="xp-month"><button aria-label="Попередній місяць" onClick={()=>monthBy(-1)}>‹</button><b>{new Date(year,month-1,1).toLocaleDateString('uk',{month:'long',year:'numeric'})}</b><button aria-label="Наступний місяць" onClick={()=>monthBy(1)}>›</button></div>
 <p><span className="streak-day-key"> день навчання</span> · ● план · ✓ теми</p>
 <div className="rz-calendar">{['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].map(d=><small key={d}>{d}</small>)}{Array.from({length:pad},(_,i)=><span key={'p'+i}/>)}
 {Array.from({length:days},(_,i)=>{const d=dateKey(new Date(year,month-1,i+1));const learned=streak.history.has(dayNumber(new Date(year,month-1,i+1)));return <button key={d} data-study={learned} aria-label={d+(learned?', день навчання':'')+(dates[d]?.length?', є план':'')} aria-current={now===d?"date":undefined} aria-pressed={selected===d} onClick={()=>pick(d)}>{i+1}<small>{dates[d]?.length?'●':''}{active.has(d)?'✓':''}</small></button>})}</div>
 <h3>План на {selected.split('-').reverse().join('.')}</h3>
 {plans.map(({text,done},i)=><div key={i} className="rz-actions"><label><input type="checkbox" checked={done} onChange={()=>update(plans.map((x,n)=>n===i?{...x,done:!done}:x),!done)}/>{text}</label><button aria-label={'Прибрати '+text} onClick={()=>update(plans.filter((_,j)=>i!==j))}>×</button></div>)}
 <form onSubmit={e=>{e.preventDefault();if(!name.trim())return;update([...plans,{text:name.trim(),done:false}]);input('')}}><label>Справа на день<input maxLength={110} required value={name} onChange={e=>input(e.target.value)} placeholder="Що потрібно зробити?"/></label><button>Додати до плану</button></form>
 <p>Перша виконана справа за сьогодні дає +5 XP.</p>{focus&&<p>Рекомендація за поступом · <a href={pageUrl('/subject/'+focus.slug,grade)}>{focus.name} →</a> Пройдено {focus.done} з {focus.lesson_count} тем.</p>}{err&&<p role="alert">Не вдалося зберегти на пристрої.</p>}</section>
}
