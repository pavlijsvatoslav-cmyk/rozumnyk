import {studyToday} from './streak.js';
import React,{useEffect,useState} from 'react';
import {models,fmt} from './science.js';
import Scene from './ScienceScene.jsx';
import './science.css';

const subjects=['Фізика','Хімія','Біологія'];
function initial(){
 return models.find(m=>m.id===location.hash.slice(1))||models[0];
}
const reading=(control,n)=>control.options?.[n]??(fmt(n)+(control.unit==='°'?'':' ')+control.unit);
function Control({control:c,n,change}){
 if(c.options)return <label>{c.label}<select value={n} onChange={e=>change(+e.target.value)}>
  {c.options.map((option,i)=><option key={i} value={i}>{option}</option>)}
 </select></label>
 return <label><span>{c.label}<b>{reading(c,n)}</b></span>
  <input type="range" aria-label={c.label} aria-valuetext={reading(c,n)} value={n} min={c.min} max={c.max} step={c.step} onChange={e=>change(+e.target.value)}/>
 </label>
}

function Experiment({model:m,paused,toggle}){
 const [[x,y],set]=useState(m.initial),[saved,save]=useState(null),[checked,check]=useState(null);
 const v=m.value(x,y);
 const unit=n=>fmt(n)+(m.unit?(m.unit==='°'?'':' ')+m.unit:'');
 const change=pair=>{set(pair);check(null)};
 const params=a=>m.controls.map((c,i)=>reading(c,a[i])).join(' · ');
 return <>
 <h2>{m.question}</h2>
 <div className="sc-layout">
  <div className={'sc-board'+(paused?' sc-paused':'')}>
   <Scene id={m.id} x={x} y={y} v={v} title={m.name+' · '+params([x,y])+' · '+m.result+' '+unit(v)}/>
   <div className="sc-toolbar"><span>{m.formula}</span><button type="button" onClick={()=>toggle(!paused)}>{paused?'Продовжити анімацію':'Пауза'}</button></div>
  </div>
  <div className="sc-panel">
   <div className="sc-reading"><span>{m.result}</span><output aria-live="polite">{unit(v)}</output></div>
   <Control control={m.controls[0]} n={x} change={a=>change([a,y])}/>
   <Control control={m.controls[1]} n={y} change={b=>change([x,b])}/>
   <div className="sc-actions"><button type="button" className="sc-primary" onClick={()=>save([x,y,v])}>{saved?'Оновити зразок':'Запам’ятати результат'}</button>
   <button type="button" onClick={()=>{change(m.initial);save(null)}}>Спочатку</button></div>
  </div>
 </div>
 {saved&&<div className="sc-compare" role="status"><div>Було <strong>{unit(saved[2])}</strong><small>{params(saved)}</small></div>
  <div>Стало <strong>{unit(v)}</strong><small>{params([x,y])}</small></div>
  <div>Зміна <strong>{v>saved[2]?'+':''}{m.unit==='%'?fmt(v-saved[2])+' в. п.':unit(v-saved[2])}</strong></div>
  <button onClick={()=>change(saved.slice(0,2))}>Повернути умови</button></div>}
 <div className="sc-summary">
  <div><h3>Що відбувається?</h3><p>{m.why(x,y,v)}</p><p className="sc-note">{m.note}</p>
   <a href={m.source} target="_blank" rel="noreferrer">Докладніше англійською ↗</a></div>
  <div className="sc-task"><h3>Спробуй самостійно</h3><p>{m.task}</p>
   <button type="button" onClick={()=>{const correct=Boolean(m.check(x,y,v));check(correct);if(correct)studyToday()}}>Перевірити умови</button>
   {checked!==null&&<p className={checked?'sc-ok':'sc-hint'} role="status">{checked?'✓ Вийшло! Умови виконано.':m.hint}</p>}
  </div>
 </div>
 </>
}

export default function Science(){
 const [model,select]=useState(initial);
 const [paused,toggle]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const match=matchMedia('(prefers-reduced-motion: reduce)');
  const stop=()=>toggle(match.matches);
  const jump=()=>{const found=models.find(m=>m.id===location.hash.slice(1));if(found){select(found);document.getElementById('science')?.scrollIntoView({behavior:'instant'})}};
  jump();match.addEventListener?.('change',stop);window.addEventListener('hashchange',jump);
  return()=>{match.removeEventListener?.('change',stop);window.removeEventListener('hashchange',jump)}
 },[]);
 function choose(m){
  select(m);
  history.replaceState(history.state,'','#'+m.id);
 }
 return <section className="sc-lab" id="science">
  <div className="sc-top"><h1>Віртуальні лабораторії</h1><a href="#basic-labs">Ще три досліди ↓</a></div>
  <div className="sc-subjects" role="group" aria-label="Предмет досліду">
   {subjects.map((s,i)=><button key={s} aria-pressed={model.subject===s} onClick={()=>{if(s!==model.subject)choose(models.find(m=>m.subject===s))}}>
   <svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28" stroke="currentColor" fill="none" strokeWidth="2" strokeLinejoin="round">
    {i===0?<><path d="M4 4H28M16 4V23M16 4L6 20M16 4L26 20"/>{[[6,20],[16,23],[26,20]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill="currentColor"/>)}</>:i===1?<path d="M9 4H23M12 4V13L4 26Q3 29 6 29H26Q29 29 28 26L20 13V4M9 19H23M13 24H15M18 22H20"/>:<path d="M7 24C0 12 14 4 28 4Q28 32 7 24L3 29L21 11M13 18V11M13 18H21"/>}
   </svg>{s}</button>)}
  </div>
  <div className="sc-models" role="group" aria-label="Вибір досліду">{models.filter(m=>m.subject===model.subject).map(m=><button key={m.id} aria-pressed={m===model} onClick={()=>choose(m)}>{m.name}</button>)}</div>
  <Experiment key={model.id} model={model} paused={paused} toggle={toggle}/>
 </section>
}
