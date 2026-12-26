import React,{useState,useRef,useEffect} from 'react';
import {furniture,pets} from './universe.js';
import {useSky} from './Atmosphere.jsx';
import {pageUrl} from './state.js';
import './room.css';

const categories=[...new Set(furniture.map(row=>row[4]))];
const icons={
 orbitRug:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M4 12c-7 10 23-3 16-5',
 flowerRug:'M9 9C5-1 19-1 15 9 25 5 25 19 15 15 19 25 5 25 9 15-1 19-1 5 9 9Z M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 mushroom:'M2 13c0-14 20-14 20 0ZM10 13l-2 8h8l-2-8M8 9h.5M13 6h.5M16 10h.5',
 prism:'M12 2 4 9l8 11 8-11zM4 9h16M12 2v18M5 22h14',
 palm:'M12 14Q-2 14 3 5q8 0 9 9 1-11 9-12 3 10-9 12M6 15h12l-2 7H8Z',
 scope:'M3 11 19 3l3 6-16 7zM14 6l3 5M13 13l-5 9m5-9 5 9M2 14l1 2',
 sunset:'M2 15h20M5 15a7 7 0 0 1 14 0M6 19h12M12 2v2M3 5l2 2M21 5l-2 2',
 saturn:'M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M5 12C-9 27 34 4 18 9'
};
function Symbol({id,color}){
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="32" height="32" stroke={color} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7"><path d={icons[id]}/></svg>
}
export function RoomDecor({p,preview,crystals,grade,examine,change}){
 const [category,pick]=useState(categories[0]);
 return <div className="room-decor">
  <h2>Облаштуй кімнату</h2>
  <p>Переглянь річ у кімнаті перед покупкою. Кожні 10 XP дають 1 кристал. Зібрані речі можна змінювати безкоштовно.</p>
  <div className="room-slots">{categories.map(name=><button aria-pressed={category===name} key={name} onClick={()=>{pick(name);examine(null)}}>{name}</button>)}</div>
  {furniture.filter(row=>row[4]===category).map(([id,label,cost,color])=>{
   const owned=p.owned.includes(id),on=p.worn.includes(id);
   return <div className="room-product" key={id}>
    <Symbol id={id} color={color}/><div><strong>{label}</strong><span>{owned?on?'У кімнаті':'У колекції':cost+' '+(cost<5?'кристали':'кристалів')}</span></div>
    {owned?<button aria-label={(on?'Прибрати ':'Поставити ')+label} onClick={()=>change(id,on?'hide':'show')}>{on?'Прибрати':'Поставити'}</button>:
     <button aria-label={'Переглянути '+label} aria-pressed={preview===id} onClick={()=>examine(preview===id?null:id)}>{preview===id?'Скасувати':'Перегляд'}</button>}
   </div>
  })}
  <p>Кристалів у тебе · {crystals} <a href={pageUrl('/daily-practice',grade)}>До завдань →</a></p>
  <a href="#island-sync">Зберегти кімнату разом з островом →</a>
 </div>
}
function RoomPoster({p}){
 const palette=p.night?['#383769','#292850','#725186']:['#87bdc9','#84a5ce','#cb966b'];
 return <svg className="room-flat" viewBox="0 0 440 335" role="img" aria-label="Ілюстрація кімнати">
 <path fill={palette[2]} d="M15 215 210 120 425 215 222 323Z"/>
 <path fill={palette[0]} d="M15 215V75L210 9v139Z"/>
 <path fill={palette[1]} d="M210 9 425 75V215L210 148Z"/>
 <g transform="matrix(1 -.34 0 1 46 85)"><rect width="100" height="65" fill="#263f6d" stroke="#fff2d8" strokeWidth="6"/><circle cx="72" cy="25" r="15" fill={p.night?"#f7f3ff":"#ffcf7e"}/><path d="M0 56 27 26 58 57 81 44 100 65H0" fill="#70cbb8"/></g>
 <path fill="#73486b" d="M45 201v29l73 32v-31zM118 231v31l107-54v-26z"/><path fill="#ffc887" d="M45 201 153 155 225 182 118 231Z"/>
 <path fill="#544e76" d="M259 157 399 207V137L259 94Z"/>
 <path fill="#ffe5d3" d="M259 153 400 198 317 242 182 197Z"/>
 <path fill="#9767ce" d="M249 165 378 210 317 242 182 197Z"/>
 <path fill="#694ba4" d="M182 197 317 242 400 198V223L317 267 182 220Z"/>
 <ellipse cx="198" cy="253" rx="77" ry="37" fill="#ffda9f"/>
 <g transform="translate(92 161)"><rect width="59" height="32" rx="4" fill="#212751" stroke="#776bc8" strokeWidth="4"/><path d="M10 10H40M10 18H32" stroke="#73e7d6" strokeWidth="3"/></g>
 {furniture.filter(([id])=>p.worn.includes(id)).map(([id,,,color,slot])=>{
 const [x,y]=[[174,231],[49,155],[349,228],[304,68]][categories.indexOf(slot)];
 return <g key={id} transform={'translate('+x+' '+y+') scale(1.45)'}><circle cx="16" cy="16" r="19" fill="#25264e"/><Symbol id={id} color={color}/></g>
 })}
 </svg>
}
export function RoomView({p,stage,preview,crystals,cancel,confirm,night}){
 const {calm}=useSky(),canvas=useRef(null),engine=useRef(null),drag=useRef(null);
 const [mode,set]=useState('loading'),[paused,pause]=useState(false);
 const item=furniture.find(row=>row[0]===preview);
 useEffect(()=>{
  let alive=true;set('loading');
  function fail(){if(alive){engine.current?.dispose();engine.current=null;set('flat')}}
  import('./roomScene.js').then(({createRoom})=>{
   if(!alive)return;
   engine.current=createRoom(canvas.current,p.pet,stage,p.worn.includes('bow'),fail);
   set('ready');
  }).catch(fail);
  return ()=>{alive=false;engine.current?.dispose();engine.current=null};
 },[p.pet,stage,p.worn.includes('bow')]);
 useEffect(()=>{engine.current?.decorate(p.worn,!!p.night,!(calm||paused))},[p,stage,mode,calm,paused]);
 return <div className="uv-view room-view" data-night={!!p.night}>
  <span className="uv-location">Моя кімната · {mode==='ready'?'3D':mode==='flat'?'Ілюстрація':'Завантаження…'}</span>
  <button className="room-sky" onClick={night}>{p.night?'☀ День':'☾ Ніч'}</button>
  {mode!=='ready'&&<RoomPoster p={p}/>}
  <canvas ref={canvas} hidden={mode==='flat'} role="img" aria-label={'Кімната для навчання · '+pets.find(v=>v[0]===p.pet)[1]}
   onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
   onLostPointerCapture={()=>drag.current=null}
   onPointerMove={e=>{if(drag.current!==null){engine.current?.rotate((drag.current-e.clientX)*.008);drag.current=e.clientX}}}/>
  {item?<div className="room-offer"><strong>{item[1]}</strong><div>
   <button aria-label="Скасувати перегляд" onClick={cancel}>Назад</button>
   <button className="uv-primary" disabled={crystals<item[2]} onClick={()=>confirm(item[0],'buy')}>{crystals<item[2]?'Бракує '+(item[2]-crystals)+' ◆':'Придбати за '+item[2]+' ◆'}</button>
   </div></div>:mode==='ready'&&<div className="uv-controls">
    <button aria-label="Повернути ліворуч" onClick={()=>engine.current.rotate(-.22)}>↶</button>
    <button aria-label="Віддалити" onClick={()=>engine.current.zoom(.85)}>−</button>
    {!calm&&<button onClick={()=>pause(!paused)}>{paused?'Продовжити':'Пауза'}</button>}
    <button aria-label="Наблизити" onClick={()=>engine.current.zoom(1.18)}>＋</button>
    <button aria-label="Повернути праворуч" onClick={()=>engine.current.rotate(.22)}>↷</button>
   </div>}
 </div>
}
