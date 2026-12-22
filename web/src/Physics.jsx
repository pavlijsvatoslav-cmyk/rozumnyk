import {studyToday} from './streak.js';
import React,{useEffect,useRef,useState} from 'react';
import {labs,modelsFor,fmt} from './physics.js';
import {draw} from './physicsScene.js';
import {pageUrl} from './state.js';
import './physics.css';

function Stage({id,x,playing,restart}){
 const canvas=useRef(null),drag=useRef(null),clock=useRef(0);
 const front=['critical','spectrum','refraction','mirror','lens','day','ohm','series','parallel','power'].includes(id);
 const [view,rotate]=useState(id==='shadow'?[.73,.21]:id==='orbit'?[.15,.69]:id==='day'?[-.28,.14]:front?[.09,.08]:[.35,.29]);
 const turn=(a,b)=>rotate(([yaw,pitch])=>[yaw+a,Math.max(-.58,Math.min(1.28,pitch+b))]);
 useEffect(()=>{clock.current=0},[x,restart]);
 useEffect(()=>{
  const c=canvas.current;
  let raf,visible=false,last=0;
  const render=()=>draw(c,id,x,clock.current,...view);
  const resize=()=>{
   const d=Math.min(devicePixelRatio||1,2);
   c.width=Math.max(1,Math.round(c.clientWidth*d));c.height=Math.max(1,Math.round(c.clientHeight*d));
   render();
  };
  function frame(now){
   if(!playing||!visible)return;
   if(!last||now-last>=30){
    if(last)clock.current+=Math.min(.08,(now-last)/1000);
    last=now;render();
   }
   raf=requestAnimationFrame(frame);
  }
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;last=0;cancelAnimationFrame(raf);
   if(visible&&playing)raf=requestAnimationFrame(frame);
  });
  const size=new ResizeObserver(resize);size.observe(c);observer.observe(c);resize();
  return ()=>{size.disconnect();observer.disconnect();cancelAnimationFrame(raf)};
 },[id,x,view,playing,restart]);
 return <canvas ref={canvas} tabIndex={0} role="img" aria-label={labs[id].name+'. Повертай модель перетягуванням або клавішами зі стрілками.'}
  onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current=[e.clientX,e.clientY]}}
  onLostPointerCapture={()=>{drag.current=null}}
  onPointerMove={e=>{if(!drag.current)return;const [a,b]=drag.current;turn((a-e.clientX)*.012,(e.clientY-b)*.009);drag.current=[e.clientX,e.clientY]}}
  onKeyDown={e=>{const step={ArrowRight:[-.16,0],ArrowLeft:[.16,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(step){e.preventDefault();turn(...step)}}}/>;
}

function Experiment({id,grade,inline,next}){
 const m=labs[id];
 const [x,set]=useState(m.start),[saved,save]=useState(null),[restart,reset]=useState(0);
 const [playing,play]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches);
 const format=v=>fmt(v)+(m.unit==='°'?'':' ')+m.unit;
 return <section className="px-lab" aria-label="Інтерактивний дослід">
  <div className="px-stage">
   <header><span>3D · {grade} клас</span><strong>{m.formula}</strong></header>
   <Stage id={id} x={x} playing={playing} restart={restart} key={restart}/>
   <div className="px-tools">
    <button type="button" onClick={()=>play(!playing)}>{playing?'Ⅱ Пауза':'▶ Запустити'}</button>
    <button type="button" onClick={()=>{set(m.start);save(null);reset(n=>n+1)}}>↺ Скинути</button>
    <small>Перетягни, щоб обернути</small>
   </div>
  </div>
  <div className="px-notes">
   <h2>{m.name}</h2>
   <p>{m.task}</p>
   <label><span>{m.label} <b>{format(x)}</b></span>
    <input type="range" aria-label={m.label} aria-valuetext={format(x)} min={m.min} max={m.max} step={m.step} value={x} onChange={e=>set(+e.target.value)}/>
   </label>
   <div className="px-value"><span>{m.result}</span><output aria-live="polite">{m.read(x)}</output></div>
   {saved!==null&&<small className="px-saved">Було при {format(saved)} → {m.read(saved)}</small>}
   <div className="px-actions">
    <button type="button" onClick={()=>{save(x);studyToday()}}>{saved===null?'Запам’ятати результат':'Оновити зразок'}</button>
    {inline?<a href={pageUrl('/physics-lab?model='+id,grade)}>Усі досліди →</a>:<button type="button" onClick={next}>Далі →</button>}
   </div>
  </div>
  <div className="px-why"><b>Що відбувається?</b> {m.why} <small>Масштаб і темп анімації умовні.</small></div>
 </section>;
}

export default function Physics({grade,model}){
 const list=modelsFor(grade),requested=new URLSearchParams(location.search).get('model');
 const [id,select]=useState(list.includes(requested)?requested:list[0]);
 const position=list.indexOf(id);
 const choose=value=>{
  select(value);
  const url=new URL(location.href);url.searchParams.set('model',value);history.replaceState(history.state,'',url);
 };
 if(model)return <Experiment key={model} id={model} grade={grade} inline/>;
 return <section className="page-wrap px-page">
  <nav aria-label="3D-дослідження">{[['museum','Музей'],['globe','Глобус'],['space','Космос'],['physics-lab','Фізика'],['tours','Екскурсії']].map(([path,name])=><a key={path} aria-current={path==='physics-lab'?'page':undefined} href={pageUrl('/'+path,grade)}>{name}</a>)}</nav>
  <header><h1>Фізика у 3D</h1>
   <nav aria-label="Вибрати клас">{[5,6,7,8,9,10,11].map(g=><a key={g} href={pageUrl('/physics-lab',g)} aria-label={g+' клас'} aria-current={g===grade?'page':undefined}>{g}</a>)}</nav>
  </header>
  <div className="px-pick"><label htmlFor="px-model">Дослід {position+1} із {list.length}</label>
   <select id="px-model" value={id} onChange={e=>choose(e.target.value)}>{list.map(key=><option key={key} value={key}>{labs[key].name}</option>)}</select>
   <a href={pageUrl('/subject/'+(grade===5?'science':'physics'),grade)}>До тем предмета →</a>
  </div>
  <Experiment key={id} id={id} grade={grade} next={()=>choose(list[(position+1)%list.length])}/>
  <div className="px-index" role="group" aria-label="Досліди класу">{list.map((key,i)=><button key={key} type="button" aria-pressed={id===key} onClick={()=>{choose(key);document.querySelector('.px-pick').scrollIntoView({block:'start'})}}><span>{String(i+1).padStart(2,'0')}</span>{labs[key].name}</button>)}</div>
 </section>;
}
