import React,{useState,useEffect} from 'react';
import {pageUrl,topicKey,readProgress} from './state.js';
import NextLessons from './NextLessons.jsx';
import ProgressSync from './ProgressSync.jsx';
import {Backup,offlineLesson} from './Planner.jsx';
import './study.css';

export const read=(key,initial)=>{try{return JSON.parse(localStorage.getItem('rz:'+key))??initial}catch{return initial}};
export const write=(key,value)=>{try{localStorage.setItem('rz:'+key,JSON.stringify(value));return true}catch{return false}};
const url=(g,s,i)=>pageUrl('/lesson/'+s+'/'+i,g);
const starKey=g=>'stars:'+g;
function Bookmark({grade,slug,id,title}) {
 const key=starKey(grade),href=url(grade,slug,id);
 const [marked,set]=useState(()=>read(key,[]).some(x=>x.href===href));
 const [error,fail]=useState(false);
 function toggle(){
   let next=read(key,[]).filter(x=>x.href!==href);
   if(!marked)next.unshift({href,title});
   if(write(key,next)){set(!marked);fail(false)}else fail(true)
 }
 return <><button aria-pressed={marked} onClick={toggle}>{marked?'★ У закладках':'☆ Зберегти урок'}</button>{error&&<span role="alert">Збереження недоступне.</span>}</>
}
export function LessonTools({grade,slug,lessonId,lesson,subject}){
 const [card,flip]=useState(0);
 const [revealed,reveal]=useState(false);
 const [reading,mode]=useState(()=>read('reading',false));
 useEffect(()=>{write('last:'+grade,{slug,id:lessonId})},[grade,slug,lessonId]);
 useEffect(()=>{document.body.classList.toggle('rz-reading',reading);return()=>document.body.classList.remove('rz-reading')},[reading]);
 const cards=[['Поясни тему своїми словами',lesson.explain],['Наведи приклад',lesson.example],['Що варто запам’ятати?',lesson.rule||lesson.curiosity]].filter(c=>typeof c[1]==='string'&&c[1]);
 return <div className="rz">
 <div className="rz-actions screen"><Bookmark grade={grade} slug={slug} id={lessonId} title={subject.name+' · '+lesson.title}/><button aria-pressed={reading} onClick={()=>{mode(!reading);write('reading',!reading)}}>Аа · Читання</button><button onClick={()=>window.print()}>Друк конспекту</button><button onClick={()=>offlineLesson(lesson,subject,grade,lessonId)}>Текст уроку офлайн ↓</button></div>
 {lesson.diagram&&<figure className="rz-strip"><figcaption>{grade===5?'Учасники діалогу':'Граматичні основи'}</figcaption><strong>{lesson.diagram[0]}</strong><span aria-hidden="true">⟶</span><strong>{lesson.diagram[1]}</strong></figure>}
 <details className="screen"><summary>Картки для повторення · {cards.length}</summary><div className="rz-box"><small>{card+1} / {cards.length}</small><h3>{cards[card][0]}</h3>{revealed&&<p>{cards[card][1]}</p>}<div className="rz-actions"><button onClick={()=>reveal(!revealed)}>{revealed?'Приховати':'Перевернути картку'}</button><button onClick={()=>{flip((card+1)%cards.length);reveal(false)}}>Наступна →</button></div></div></details>
 <article className="rz-print"><h1>{lesson.title}</h1><p>{subject.name} · {grade} клас</p>{[['Головне',lesson.explain],['Приклад',lesson.example],['Практика',lesson.task]].map(([h,v])=><section key={h}><h2>{h}</h2><p>{v}</p></section>)}<hr/><p>Мій висновок</p></article>
 </div>
}

const indexes=new Map();
export function lessonIndex(grade){
 if(!indexes.has(grade)){
  const loading=fetch('/data/search-'+grade+'.json')
   .then(r=>{if(!r.ok)throw Error();return r.json()})
   .then(index=>{if(!index||!Array.isArray(index['ukr-mova']))throw Error();return index})
   .catch(error=>{indexes.delete(grade);throw error});
  indexes.set(grade,loading);
 }
 return indexes.get(grade);
}
export function useIndex(grade){
 const [index,set]=useState(null);
 useEffect(()=>{let live=true;lessonIndex(grade).then(v=>{if(live)set(v)}).catch(()=>{if(live)set(false)});return()=>{live=false}},[grade]);
 return index
}
export function accessible(progress,grade,s,i,row){return i===1||row[1]||progress[topicKey(grade,s,i)]?.passed||progress[topicKey(grade,s,i-1)]?.passed}

export function StudyMenu({grade}){
 return <div className="rz rz-links">{[['/daily-practice','01','Завдання дня','Обчислення, мова й географія'],['/laboratories','02','Лабораторія','Досліди зі зміною умов'],['/missions','03','Місії','Від задуму до проєкту']].map(([p,n,name,tip])=><a key={p} href={pageUrl(p,grade)}><small>{n} / {grade} КЛАС</small><h3>{name} ↗</h3>{tip}</a>)}</div>
}
export function Dashboard({grade,catalog}){
 const key='profile:'+grade,[profile,save]=useState(()=>read(key,{avatar:'🦉',goal:2,plan:''}));
 const [err,fail]=useState(false);
 const progress=readProgress(),today=new Date().toDateString();
 const done=Object.entries(progress).filter(([k,v])=>k.startsWith(grade+':')&&v.passed);
 const n=done.filter(([,v])=>new Date(v.at).toDateString()===today).length;
 const active=new Set(done.map(([k])=>k.split(':')[1])).size;
 const edit=delta=>{const v={...profile,...delta};save(v);fail(!write(key,v))};
 const stars=read(starKey(grade),[]);
 return <div className="rz"><section className="rz-box"><div className="rz-actions"><button onClick={()=>window.dispatchEvent(new Event('rz-open-calendar'))}>Календар</button><a href={pageUrl('/mentor',grade)}>Мій тиждень із наставником →</a><a href={pageUrl('/achievements',grade)}>Мої досягнення →</a></div><small>ОСОБИСТИЙ КАБІНЕТ · НА ЦЬОМУ ПРИСТРОЇ</small><h2>{profile.avatar} Мій план на сьогодні</h2>
 <div className="rz-actions"><label>Аватар <select value={profile.avatar} onChange={e=>edit({avatar:e.target.value})}>{['🦉','🐈','🐼','🦊','🐬','🚀'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Ціль на день <select value={profile.goal} onChange={e=>edit({goal:+e.target.value})}>{[1,2,3,5,7].map(x=><option key={x} value={x}>{x} {x===1?'тема':x<5?'теми':'тем'}</option>)}</select></label></div>
 <progress max={profile.goal} value={n} aria-label="Виконання цілі"/> {n} / {profile.goal}
 <p>{n>=profile.goal?'🏅 Ціль дня виконано! ':''}{done.length?'🏆 Перший урок пройдено. ':''}{active>=3?'🌍 Дослідник трьох предметів.':''}</p>
 <label>Що хочу вивчити?<input maxLength={140} placeholder="Наприклад, повторити дроби" value={profile.plan} onChange={e=>edit({plan:e.target.value})}/></label>
 {err&&<p role="alert">Браузер не зберіг зміни.</p>}</section>
 <ProgressSync key={grade} grade={grade}/><Backup catalog={catalog}/><NextLessons grade={grade} subjects={catalog[grade]}/><StudyMenu grade={grade}/>
 <section className="rz-results"><h3>Мої закладки · {stars.length}</h3>{stars.length?stars.map(x=><a key={x.href} href={x.href}>{x.title}</a>):<p>Натисни «Зберегти урок» на сторінці теми.</p>}</section></div>
}
