import React,{useState} from 'react';
import {readProgress,readMistakes,pageUrl,topicKey} from './state.js';
import {useIndex,read,write,accessible} from './Study.jsx';

export function suggestions({grade,subjects,index,progress,mistakes,stars,last,priority,hidden}){
 const result=[],seen=new Set();
 const rows=s=>Array.isArray(index?.[s])?index[s]:[];
 function add(slug,id,reason,allowPassed=false){
  const subject=subjects.find(s=>s.slug===slug);
  if(!subject||!Number.isSafeInteger(id)||id<1)return;
  const key=topicKey(grade,slug,id),row=rows(slug)[id-1];
  if(!row||seen.has(key)||hidden.includes(key)||(!allowPassed&&progress[key]?.passed)||!accessible(progress,grade,slug,id,row))return;
  result.push({subject,key,id,title:row[0],reason,link:pageUrl('/lesson/'+slug+'/'+id,grade)});
  seen.add(key);
 }
 const next=(slug,from=1)=>{
  const list=rows(slug);
  let id=from;
  while(id<=list.length&&progress[topicKey(grade,slug,id)]?.passed)id++;
  return id;
 };
 const errors=mistakes.filter(m=>m&&Number(m.grade)===grade).reverse();
 for(const m of errors){add(m.subjectSlug,m.lessonId,'Повтори після помилки',true);if(result.length)break}
 if(priority)add(priority,next(priority),'Обраний предмет');
 if(last?.slug&&Number.isInteger(last.id)&&last.id>0)add(last.slug,next(last.slug,last.id),'Продовж навчання');
 for(const star of stars){
  const match=typeof star?.href==='string'&&star.href.match(/^\/lesson\/([a-z0-9-]+)\/(\d+)\?grade=(\d+)$/);
  if(match&&+match[3]===grade)add(match[1],+match[2],'Із твоїх закладок');
 }
 for(const m of errors)add(m.subjectSlug,m.lessonId,'Повтори після помилки',true);
 const active=Object.entries(progress).filter(([k,v])=>k.startsWith(grade+':')&&v?.passed).sort((a,b)=>b[1].at-a[1].at);
 for(const [key] of active){const [,s,i]=key.split(':');if(Number.isSafeInteger(+i)&&+i>0)add(s,next(s,+i),'Наступна тема')}
 for(const s of subjects)add(s.slug,next(s.slug),'Спробуй тему');
 return result.slice(0,3);
}
export default function NextLessons({grade,subjects}){
 const index=useIndex(grade),key='queue:'+grade;
 const now=new Date(),today=[now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');
 const [prefs,set]=useState(()=>read(key,{})),[error,fail]=useState(false);
 const hidden=prefs?.day===today&&Array.isArray(prefs.hidden)?prefs.hidden:[];
 const priority=subjects.some(s=>s.slug===prefs?.priority)?prefs.priority:'';
 const stars=read('stars:'+grade,[]);
 const update=data=>{const next={day:today,priority,hidden,...data};set(next);fail(!write(key,next));window.dispatchEvent(new Event('rozumnyk-progress'))};
 if(!index)return null;
 const list=suggestions({grade,subjects,index,progress:readProgress()||{},mistakes:readMistakes(),stars:Array.isArray(stars)?stars:[],last:read('last:'+grade,null),priority,hidden});
 return <section className="rz next-lessons">
  <header><div><small>ТВІЙ МАРШРУТ</small><h2>Що вивчати далі</h2></div>
  <select aria-label="Пріоритетний предмет" value={priority} onChange={e=>update({priority:e.target.value,hidden:[]})}><option value="">Усі предмети</option>{subjects.map(s=><option key={s.slug} value={s.slug}>{s.name}</option>)}</select></header>
  <div className="nl-list">{list.map(({key,id,title,reason,subject,link})=>
   <article key={key}><small>{reason}</small><a href={link}><span>{subject.icon} {subject.name} · {id}</span><strong>{title}</strong></a>
    <div><a href={link}>Відкрити →</a><button onClick={()=>update({hidden:[...hidden,key]})}>Відкласти</button></div>
   </article>)}</div>
  {!list.length&&<p>{hidden.length?'На сьогодні ти відклав усі доступні рекомендації.':'Усі доступні теми пройдено. Повтори будь-яку тему з каталогу.'}</p>}
  {!!hidden.length&&<button onClick={()=>update({hidden:[]})}>Повернути відкладені теми</button>}
  {error&&<p role="alert">Зміни діятимуть до оновлення сторінки.</p>}
 </section>
}
