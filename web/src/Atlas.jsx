import React,{useEffect,useRef,useState} from 'react';
import {sections,artifacts,planets,trips} from './atlasData.js';
import {pageUrl} from './state.js';
import './atlas.css';
import Orbits from './Orbits.jsx';

const pad=n=>String(n).padStart(2,'0');
const atlasLink=(kind,grade,id)=>pageUrl('/'+kind,grade)+(id?'#'+id:'');
const labels={museum:'Експонати',globe:'Подорожі',space:'Сонячна система'};
const short={museum:'Музей',globe:'Глобус',space:'Космос'};
function Quiz({item,completed,pass}){
 const [selected,choose]=useState(null);
 return <section className="ax-quiz">
  <small>Самоперевірка {completed?' · пройдено ✓':''}</small>
  <h3>{item.question}</h3>
  <div>{item.answers.map((a,i)=><button key={a} aria-pressed={i===selected} className={selected!==i?'':i===item.right?'correct':'wrong'} onClick={()=>{choose(i);if(i===item.right)pass()}}>{a}</button>)}</div>
  <p role="status">{selected===null?'':selected===item.right?'Правильно! '+item.note:'Спробуй ще раз. Підказку знайдеш у поясненні до моделі.'}</p>
 </section>
}
export function Drawing({item,kind,places,onPick,layer,grid}){
 const canvas=useRef(),viewer=useRef(),stage=useRef(),current=useRef(),pick=useRef();
 pick.current=onPick;
 const [error,fail]=useState(false),[loading,load]=useState(true),[full,expand]=useState(false);
 const [playing,play]=useState(()=>kind==='space'&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
 current.current={item,layer,grid,playing};
 useEffect(()=>{
  let alive=true;
  import('./atlasScene.js').then(async m=>{
   if(!alive)return;
   const v=await m.createViewer(canvas.current,kind,places,{pick:id=>pick.current(id),loaded:()=>alive&&load(false),fail:()=>alive&&fail(true),stop:()=>play(false)});
   if(!alive){v.dispose();return}
   viewer.current=v;
   const a=current.current;v.show(a.item,a.layer,a.grid);v.play(a.playing)
  }).catch(()=>alive&&fail(true));
  return()=>{alive=false;viewer.current?.dispose();viewer.current=null}
 },[]);
 useEffect(()=>{if(viewer.current){try{viewer.current.show(item,layer,grid)}catch{fail(true)}}},[item,grid,layer]);
 useEffect(()=>{viewer.current?.play(playing)},[playing]);
 useEffect(()=>{const onFull=()=>expand(!!document.fullscreenElement);document.addEventListener('fullscreenchange',onFull);return()=>document.removeEventListener('fullscreenchange',onFull)},[]);
 const control=op=>viewer.current?.control(op);
 return <div className={'ax-stage ax-'+item.id} ref={stage}>
  <div className="ax-stage-top"><span>{item.title}</span>{document.fullscreenEnabled&&<button title={full?'Згорнути':'На весь екран'} aria-label={full?'Згорнути':'На весь екран'} onClick={()=>full?document.exitFullscreen():stage.current.requestFullscreen().catch(()=>{})}>
   <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button>}</div>
  <canvas ref={canvas} tabIndex={error?-1:0} hidden={error} aria-label={'3D-модель. '+item.title+'. Обертай перетягуванням або стрілками, змінюй масштаб клавішами плюс і мінус.'}/>
  {error?<><img className="ax-still" src={'/atlas/'+(kind==='globe'?'world':item.id)+'-view.webp'} alt={kind==='globe'?'Огляд Землі':item.title}/><span className="ax-fallback">3D недоступне · статичний огляд</span></>:<>
  {loading&&<span className="ax-wait" role="status">Готуємо модель…</span>}
  <div className="ax-tools">
   <button title="Зменшити" aria-label="Зменшити" onClick={()=>control('out')}>−</button>
   <button title="Збільшити" aria-label="Збільшити" onClick={()=>control('in')}>+</button>
   <button title="Початковий ракурс" aria-label="Початковий ракурс" onClick={()=>control('reset')}>↺</button>
   <button className="ax-spin" aria-pressed={playing} onClick={()=>play(!playing)}>{playing?'Ⅱ  Пауза':'▷  Обертати'}</button>
  </div></>}
 </div>
}
function Finder({places,item,select,layer,change,grid,toggle}){
 const [q,setQ]=useState('');
 const hits=q.trim()?places.filter(p=>p.title.toLowerCase().includes(q.toLowerCase().trim())).slice(0,8):[];
 return <div className="ax-finder">
  <label>Знайти країну або територію<input type="search" value={q} placeholder="Наприклад, Японія" onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setQ('');if(e.key==='Enter'&&hits.length){select(hits[0].id);setQ('')}}}/></label>
  {q.trim()&&<div className="ax-hits">{hits.map(p=><button key={p.id} onClick={()=>{select(p.id);setQ('')}}>{p.title}</button>)}{!hits.length&&'Нічого не знайдено'}</div>}
  <div className="ax-layers">{[['borders','Кордони'],['political','Країни'],['land','Рельєф']].map(([key,name])=><button key={key} aria-pressed={layer===key} onClick={()=>change(key)}>{name}</button>)}</div>
  <label className="ax-check"><input type="checkbox" checked={grid} onChange={e=>toggle(e.target.checked)}/>Меридіани, паралелі й екватор</label>
 </div>
}
function GeoNotes({places,item}){
 const stop=trips.find(x=>x[0]===item.id),[from,start]=useState('UKR'),[km,measure]=useState(null);
 const a=places.find(p=>p.id===from);
 useEffect(()=>{let alive=true;import('./earthMap.js').then(({distance})=>{if(alive)measure(distance(a,item))});return()=>{alive=false}},[a,item]);
 return <>
  {stop&&<p className="ax-text">{stop[2]}</p>}
  <dl><div><dt>Широта</dt><dd>{Math.abs(item.lat).toFixed(1)}° {item.lat>=0?'пн.':'пд.'}</dd></div><div><dt>Довгота</dt><dd>{Math.abs(item.lon).toFixed(1)}° {item.lon>=0?'сх.':'зх.'}</dd></div></dl>
  {stop&&<p>Столиця · <strong>{stop[1]}</strong></p>}
  <div className="ax-distance"><small>Відстань між мітками</small><p>{a.title} → {item.title}</p><strong>≈ {km?.toLocaleString('uk-UA')} км</strong>
   <p>Найкоротша дуга на сфері між умовними мітками територій.</p>
   <button onClick={()=>start(item.id)} disabled={item===a}>Відлічувати звідси</button></div>
 </>;
}
export default function Atlas({kind,grade}){
 const globe=kind==='globe',museum=kind==='museum';
 const [places,fill]=useState(null),[error,bad]=useState(false),[mode,layer]=useState('borders'),[grid,toggle]=useState(false);
 const fallback=globe?'UKR':museum?'pot':'saturn';
 const [id,setId]=useState(location.hash.slice(1)||fallback);
 const [note,tell]=useState(''),[challenge,ask]=useState(null);
 const [done,mark]=useState(()=>{try{const values=JSON.parse(localStorage.getItem('rz:atlas:'+kind));return Array.isArray(values)?values:[]}catch{return []}});
 const rail=useRef(null);
 useEffect(()=>{
  if(globe)import('./earthMap.js').then(m=>m.loadPlaces()).then(fill).catch(()=>bad(true));
  const hash=()=>setId(location.hash.slice(1)||fallback);window.addEventListener('hashchange',hash);
  return()=>window.removeEventListener('hashchange',hash)
 },[]);
 useEffect(()=>{
  const row=rail.current,el=row?.querySelector('[aria-current="true"]');
  if(el)row.scrollLeft=el.offsetLeft-(row.clientWidth-el.offsetWidth)/2
 },[id,places]);
 if(error)return <p>Не вдалося завантажити карту. <button onClick={()=>location.reload()}>Спробувати ще раз</button></p>;
 if(globe&&!places)return <p role="status">Готуємо глобус…</p>;
 const all=globe?places:museum?artifacts:planets;
 const item=all.find(i=>i.id===id)||all.find(i=>i.id===fallback);
 const list=globe?trips.map(([k])=>places.find(x=>x.id===k)).filter(Boolean):all;
 const index=list.indexOf(item);
 function pass(k){
  const next=[...new Set([...done,k])];mark(next);
  try{localStorage.setItem('rz:atlas:'+kind,JSON.stringify(next))}catch{}
 }
 function select(k){
  if(!k){tell('Тут вода. Спробуй натиснути на суходіл.');return}
  setId(k);history.replaceState(null,'','#'+k);tell('');
  if(challenge){
   if(k===challenge.id){ask(null);pass(k);tell('Правильно! Це '+challenge.title+'.')}
   else tell('Ти обрав іншу територію. Спробуй ще раз.')
  }
 }
 function task(){
  const pool=list.filter(x=>x!==item&&!done.includes(x.id));
  ask(pool[Math.floor(Math.random()*pool.length)]||list[(index+1)%list.length]);tell('');layer('political')
 }
 return <article className={'ax ax-'+kind}>
  <header className="ax-header"><h1>{sections[kind]}</h1>
   <nav aria-label="3D-дослідження">{Object.keys(sections).map(k=><a key={k} aria-current={k===kind?'page':undefined} href={pageUrl('/'+k,grade)}>{short[k]}</a>)}<a href={pageUrl('/physics-lab',grade)}>Фізика</a><a href={pageUrl('/tours?route='+kind,grade)}>Екскурсії</a></nav>
  </header>
  <div className="ax-layout">
   <div className="ax-left">
    <Drawing {...{item,kind,places,grid}} onPick={select} layer={mode}/>
    <div className="ax-caption"><span>{globe?'Обертай глобус і натискай на суходіл':'Перетягни, щоб роздивитися з усіх боків'}</span><span>{museum?'Художня реконструкція':globe?'Узагальнена карта':'Масштаб умовний'}</span></div>
    <div className="ax-subhead"><h3>{labels[kind]}</h3><span>Виконано {list.filter(x=>done.includes(x.id)).length} / {list.length}</span></div>
    <div className="ax-rail" ref={rail}>{list.map((p,i)=><button key={p.id} onClick={()=>select(p.id)} aria-current={p.id===item.id} disabled={!!challenge}>
    {globe?<span>{pad(i+1)}</span>:<img src={'/atlas/'+p.id+'-view.webp'} alt="" loading="lazy"/>}
    {p.title}{done.includes(p.id)&&' ✓'}</button>)}</div>
   </div>
   <aside>
    {globe&&!challenge&&<Finder {...{places,item,select,grid,toggle}} layer={mode} change={layer}/>}
    {globe&&<div className="ax-task">
     {challenge?<><strong>Знайди на глобусі · {challenge.title}</strong><p>Підказка · {challenge.category}</p>
     <button onClick={()=>{const key=challenge.id;ask(null);setId(key);history.replaceState(null,'','#'+key);tell('Місце показано. Спробуй інше завдання.')}}>Показати відповідь</button></>:<button onClick={task}>Грати «Знайди країну» →</button>}
     <div role="status">{note}</div></div>}
    <div className="ax-index"><small>{item.category}</small><div>
    {[-1,1].map((v,i)=><button key={v} aria-label={i?'Далі':'Назад'} disabled={!!challenge} onClick={()=>select(list[index===-1?(i?0:list.length-1):(index+v+list.length)%list.length].id)}>{i?'→':'←'}</button>)}</div></div>
    <h2>{item.title}</h2>
    {globe?<GeoNotes {...{places,item,select}}/>:<>
     <dl>{museum?<><div><dt>Час</dt><dd>{item.era}</dd></div><div><dt>Матеріал</dt><dd>{item.material}</dd></div></>:<><div><dt>Середній діаметр</dt><dd>{item.diameter} км</dd></div>{item.id!=='sun'&&<div><dt>{item.id==='moon'?'Оберт навколо Землі':'Рік на планеті'}</dt><dd>{item.period}</dd></div>}</>}</dl>
     <p className="ax-text">{item.text}</p>
     <div className="ax-note"><small>{museum?'Деталі епохи':'Цікавий факт'}</small><p>{item.note}</p></div>
     <a className="ax-source" href={item.source} target="_blank" rel="noreferrer">{item.credit} ↗</a>
    </>}
   </aside>
  </div>
  {!globe&&<Quiz key={item.id} item={item} completed={done.includes(item.id)} pass={()=>pass(item.id)}/>}
  {kind==='space'&&<Orbits select={select}/>}
  <footer>{museum?'Моделі передають характерні риси предметів різних епох. Деталі й пропорції умовні.':<>Текстури · <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), зменшено й перетворено на WebP. {globe?<>Карта · <a href="https://www.naturalearthdata.com/">Natural Earth</a> 1:50 млн, адаптовано для навчання. Межі узагальнені, малі острови можуть бути відсутні.</>:'Кольори, розміри, швидкість і напрямок обертання моделей умовні.'}</>}</footer>
 </article>
}
