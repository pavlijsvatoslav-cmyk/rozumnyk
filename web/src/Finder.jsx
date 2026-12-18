import React,{useEffect,useMemo,useRef,useState} from 'react';
import {englishTitle} from './Language.jsx';
import {accessible,lessonIndex} from './Study.jsx';
import {pageUrl,topicKey} from './state.js';
import {useOnline,savedPaths} from './Offline.jsx';
import './finder.css';

const norm=value=>value.toLocaleLowerCase('uk').normalize('NFC').replace(/[’'ʼ‘\x60]/g,'').replace(/[\s,.:;!?()«»"/–—‑-]+/g,' ').trim();
const terms=value=>norm(value+' '+englishTitle(value));
const empty={query:'',all:false,subject:'',state:'',year:0,limit:8};
const chapter=(g,s)=>'/data/subjects/'+g+'/'+s.slug+'.json';

function useSearchData(grade,all,active,online){
 const [indices,set]=useState({}),[paths,save]=useState(null),[attempt,retry]=useState(0);
 const years=useMemo(()=>all?[5,6,7,8,9,10,11]:[grade],[all,grade]);
 useEffect(()=>{
  if(!active)return;
  let live=true;
  async function load(){
   const saved=online?null:await savedPaths().catch(()=>[]);
   if(!live)return;
   save(saved);
   const grades=years.filter(g=>!saved||saved.some(p=>p.startsWith('/data/subjects/'+g+'/')));
   const failed=[];
   await Promise.all(grades.map(async g=>{
    try{
     const value=await lessonIndex(g);
     if(live)set(old=>({...old,[g]:value}));
    }catch{failed.push(g)}
   }));
   if(live&&failed.length)set(old=>({...old,...Object.fromEntries(failed.map(g=>[g,false]))}));
  }
  load();
  return()=>{live=false}
 },[active,years,online,attempt]);
 const eligible=online?years:years.filter(g=>paths?.some(p=>p.startsWith('/data/subjects/'+g+'/')));
 return {indices,years,paths:online?null:paths||[],loading:active&&((!online&&!paths)||eligible.some(g=>indices[g]===undefined)),
  failed:eligible.filter(g=>indices[g]===false),again:()=>{set({});retry(n=>n+1)}};
}

const normalized=new WeakMap();
function titleTerms(row){
 if(!normalized.has(row)){
  const title=row[0],en=englishTitle(title);
  normalized.set(row,[norm(title),en===title?'':norm(en)]);
 }
 return normalized.get(row)
}

function matches(catalog,years,indices,paths,query){
 const words=query.split(' ');
 const subjects=[],lessons=[];
 for(const g of years)for(const s of catalog[g]||[]){
  if(paths&&!paths.includes(chapter(g,s)))continue;
  const name=terms(s.name);
  if(words.every(w=>name.includes(w)))subjects.push({g,s});
  if(query.length<2)continue;
  const rows=indices[g]?.[s.slug];
  if(!Array.isArray(rows))continue;
  for(let i=0;i<rows.length;i++){
   const row=rows[i],[t,translated]=titleTerms(row);
   const inTitle=w=>t.includes(w)||translated.includes(w);
   if(!words.some(inTitle)||!words.every(w=>inTitle(w)||name.includes(w)))continue;
   const rank=t===query||translated===query?0:t.startsWith(query)||translated.startsWith(query)?1:
    inTitle(query)?2:words.every(inTitle)?3:4;
   lessons.push({s,g,row,id:i+1,rank,key:topicKey(g,s.slug,i+1)});
  }
 }
 return {subjects,lessons};
}

function initial(grade){
 const saved=history.state?.finder;
 if(saved?.grade!==grade||typeof saved.query!=='string')return empty;
 return {...empty,...saved};
}

export default function Finder({grade,catalog,progress,english,children}){
 const [filters,change]=useState(()=>initial(grade)),input=useRef(null);
 const {query,all,subject,state,year,limit}=filters,term=norm(query),active=term.length>=2;
 const online=useOnline();
 const {indices,years,paths,loading,failed,again}=useSearchData(grade,all,active,online);
 const {subjects,lessons}=useMemo(()=>matches(catalog,years,indices,active?paths:null,term),[catalog,years,indices,online||!active?null:paths,term]);
 const status=m=>progress[m.key]?.passed?'done':accessible(progress,m.g,m.s.slug,m.id,m.row)?'ready':'locked';
 const entries=lessons.map(m=>({...m,status:status(m)})).filter(m=>(!subject||subject===m.s.slug)&&(!state||state===m.status));
 const totals=new Map();
 for(const m of entries)totals.set(m.g,(totals.get(m.g)||0)+1);
 const rows=entries.filter(m=>!year||m.g===year).sort((a,b)=>a.rank-b.rank||Number(a.status==='locked')-Number(b.status==='locked')||Number(b.g===grade)-Number(a.g===grade)||a.g-b.g||a.id-b.id);
 const choices=new Map(lessons.map(m=>[m.s.slug,m.s.name]));
 const narrowed=subject||year||state;
 const label=g=>english?'Grade '+g:g+' клас';
 function update(patch){
  const next={...filters,limit:8,...patch};
  change(next);
  if(history.state?.finder)history.replaceState({...history.state,finder:null},'');
 }
 function reset(){update(empty);input.current?.focus()}
 function remember(e){
  if(term&&e.target.closest('a'))history.replaceState({...history.state,finder:{...filters,grade}},'');
 }
 useEffect(()=>{
  function jump(){
   if(location.hash==='#search'){input.current?.focus({preventScroll:true});document.getElementById('subjects')?.scrollIntoView({behavior:'instant'})}
   else if(location.hash==='#subjects')document.getElementById('subjects')?.scrollIntoView({behavior:'instant'});
  }
  jump();window.addEventListener('hashchange',jump);return()=>window.removeEventListener('hashchange',jump)
 },[]);
 return <div className="finder" onClickCapture={remember}>
  {all?<div className="section-heading"><div><p className="eyebrow">ОБИРАЙ, ЩО ЦІКАВО</p><h2>Пошук тем</h2></div><p>{year?label(year):'Усі класи (5–11)'}</p></div>:<div className="section-heading"><div><p className="eyebrow">ОБИРАЙ, ЩО ЦІКАВО</p><h2>Предмети · {grade} клас</h2></div><p>{catalog[grade].length} напрямів навчання</p></div>}
  <div role="search" id="search" className="find-tools">
   <div className="search-box">
    <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
    <input type="text" ref={input} maxLength={120} autoComplete="off" value={query} onChange={e=>update({...empty,all,query:e.target.value})} onKeyDown={e=>{if(e.key==='Escape')reset()}} placeholder="Знайти предмет або тему…" aria-label="Пошук предмета або теми"/>
    {query&&<button type="button" aria-label="Очистити пошук" onClick={reset}>×</button>}
   </div>
   <div className="find-scope" role="group" aria-label="Де шукати">
    <button aria-pressed={!all} onClick={()=>update({...empty,query})}>{label(grade)}</button>
    <button aria-pressed={all} onClick={()=>update({...empty,query,all:true})}>Усі класи (5–11)</button>
   </div>
  </div>
  {term.length===1&&<p className="find-info">Для пошуку тем введи щонайменше дві літери.</p>}
  {all&&!term&&<div className="rz find-examples"><p>Введи назву теми чи предмета. Пошук охопить усі класи.</p>
   {['Дроби','Складне речення','Енергія','Клітина'].map(q=><button key={q} onClick={()=>{update({query:q});input.current?.focus()}}>{q}</button>)}</div>}
  {active&&!online&&<p className="find-info">Без інтернету пошук охоплює лише збережені предмети. <a href={pageUrl('/offline',grade)}>Відкрити збережене →</a></p>}
  {all&&active&&subjects.length>0&&!narrowed&&<div className="find-courses">{subjects.map(({g,s})=><a key={g+s.slug} href={pageUrl('/subject/'+s.slug,g)}>{s.icon} {s.name} · {label(g)} ↗</a>)}</div>}
  {active&&<div className="rz rz-results find-results" aria-busy={loading}>
   {!!failed.length&&<p role="status">Не вдалося завантажити теми для класів {failed.join(', ')}. <button onClick={again}>Спробувати ще раз</button></p>}
   {(lessons.length>0||narrowed)&&<div className="find-filters">
    <h3 aria-live="polite">Знайдено тем · {rows.length}</h3>
    <select aria-label="Фільтр за предметом" value={subject} onChange={e=>update({subject:e.target.value,year:0})}><option value="">Усі предмети</option>
     {Array.from(choices,([slug,name])=><option value={slug} key={slug}>{name}</option>)}</select>
    <select aria-label="Доступність тем" value={state} onChange={e=>update({state:e.target.value,year:0})}>
     <option value="">Усі теми</option><option value="ready">Можна почати</option><option value="done">Пройдені</option><option value="locked">Закриті</option>
    </select>
    {Boolean(narrowed)&&<button onClick={()=>update({subject:'',year:0,state:''})}>Скинути фільтри</button>}
   </div>}
   {all&&(totals.size>1||year>0)&&<div className="find-years" role="group" aria-label="Фільтр за класом">
    <button aria-pressed={!year} onClick={()=>update({year:0})}>Усі класи</button>
    {years.filter(g=>totals.has(g)).map(g=><button key={g} aria-pressed={g===year} onClick={()=>update({year:g})}>{label(g)} <span>{totals.get(g)}</span></button>)}
   </div>}
   {loading&&<p role="status">Шукаю теми…</p>}
   {!loading&&!rows.length&&(!subjects.length||narrowed)&&failed.length<years.length&&<div className="find-empty" role="status">
    <strong>{narrowed?'За цими фільтрами тем немає.':'Збігів не знайдено.'}</strong>
    {!narrowed&&<p>Спробуй коротший запит.</p>}
    {!all&&<button onClick={()=>update({...empty,query,all:true})}>Шукати в усіх класах →</button>}
   </div>}
   <div className="find-list">{rows.slice(0,limit).map(({s,g,id,row,status,key})=>
    <a key={key} data-state={status} href={status==='locked'?pageUrl('/subject/'+s.slug,g)+'#topic-'+id:pageUrl('/lesson/'+s.slug+'/'+id,g)}>
     <small><b>{label(g)}</b> {s.name} · №{id}</small>
     <strong>{row[0].replace(/^Тема (\d+)\.\s*/i,(prefix,n)=>Number(n)===id?'':prefix)}</strong>
     <span>{status==='locked'?'Закрито · до карти тем →':status==='done'?'✓ Повторити →':'Відкрити урок →'}</span>
    </a>)}</div>
   {rows.length>limit&&<button onClick={()=>update({limit:limit+12})}>Показати ще теми</button>}
  </div>}
  {!all&&children(term?subjects.map(m=>m.s):catalog[grade])}
 </div>
}
