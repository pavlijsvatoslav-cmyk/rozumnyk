import React,{useEffect,useRef,useState} from 'react';
import {daysText} from './streak.js';
import './streakMilestones.css';

const milestones={
 2:  ['Перша іскра','ignite','#ff6842','#ffca62'],
 15: ['Вогняна орбіта','orbit','#ff5a90','#ffb3ac'],
 30: ['Зорепад','meteor','#396eff','#77eaff'],
 75: ['Крила полум’я','wings','#14b598','#94ffe0'],
 100:['Сонячне сяйво','solar','#ff8328','#ffe679'],
 200:['Крижаний кристал','prism','#9755fd','#d3baff'],
 300:['Корона знань','royal','#ee9135','#ffea85']
};
export const isMilestone=n=>Object.hasOwn(milestones,n);

function Spark({x,y,index}){
 return <g transform={'translate('+x+' '+y+')'}>
  <path className="sm-star" style={{'--delay':index*.14+'s'}} fill={index%2?'var(--light)':'#fffcdb'} d="M-1-3h2v2h2v2H1v2h-2V1h-2v-2h2z"/>
 </g>;
}
function Wings(){
 return [-1,1].map(side=><g key={side} transform={'translate(32 0) scale('+side+' 1)'}>
  <g className="sm-wing">
   <path fill="var(--base)" d="M8 32h6v-4h6v-4h5v-5h5v12h-3v7h-4v5h-5v5h-6v3H8z"/>
   <path fill="var(--light)" d="M9 34h6v-4h6v-4h5v-5h3v8h-4v4h-5v3h-6v3H9zm6 6h5v-3h5v3h-4v3h-6z"/>
   <path fill="#fffce6" d="M21 26h5v-5h3v5h-3v3h-5z"/>
  </g>
 </g>);
}
function Motif({kind}){
 switch(kind){
  case 'ignite':return <g className="sm-kindling" fill="var(--light)">{[12,20,43,51].map((x,i)=><rect key={x} x={x} y={34+i%2*12} width="3" height="4" style={{'--delay':i*.23+'s'}}/>)}</g>;
  case 'orbit':return <g transform="rotate(-30 32 32)">
   <ellipse cx="32" cy="32" rx="29" ry="15" stroke="var(--light)" strokeWidth="1.4" fill="none" opacity=".85"/>
   <g className="sm-orbit"><rect x="-3" y="-3" width="6" height="6" fill="var(--light)"/><rect x="-2" y="-2" width="3" height="3" fill="white"/></g>
  </g>;
  case 'meteor':return [5,20,41].map((x,i)=><g key={x} transform={'translate('+x+' '+(21+i*9)+')'}>
   <g className="sm-comet" style={{'--delay':i*.38+'s'}}><path d="M0 0L18 -18" stroke="var(--base)" strokeWidth="3"/><path d="M0 0L10 -10" stroke="var(--light)" strokeWidth="2"/><path d="M0 -4v8m-4 -4h8" stroke="white" strokeWidth="2"/></g>
  </g>);
  case 'wings':return <Wings/>;
  case 'solar':return <g className="sm-sun">{Array.from({length:16},(_,i)=><path key={i} d={i%2?'M30 10l2-6 2 6z':'M29 11l3-10 3 10z'} transform={'rotate('+i*22.5+' 32 32)'} fill={i%2?'var(--base)':'var(--light)'}/>)}<circle cx="32" cy="32" r="20" fill="none" stroke="var(--light)" strokeWidth="1.5"/></g>;
  case 'prism':return <g className="sm-prism" stroke="var(--light)" strokeWidth="1.3">
   <path d="M32 3L56 16V43L32 61 8 43V16Z" fill="#51269d"/>
   <path d="M32 3L46 20 56 16M46 20L49 40 32 61 15 40 18 20 32 3M8 16L18 20H46M8 43L15 40H49L56 43" fill="#9c80ff" fillOpacity=".4"/>
  </g>;
  case 'royal':return <><Wings/><g className="sm-crown">
   <path d="M16 7h4v4h5v3h2V9h3V4h4v5h3v5h2v-3h5V7h4v9h-3v7H19v-7h-3z" fill="#ffab23" stroke="#4d2237" strokeWidth="2"/>
   <path d="M19 9h2v4h4v3h-5zm12-4h2v6h-2zm-10 14h22v2H21zm22-9h3v5h-3z" fill="#fff7a1"/>
   <path d="M32 11l4 5-4 4-4-4z" fill="#eb427d"/>
  </g></>;
 }
}
function Emblem({kind}){
 return <svg className="sm-emblem" aria-hidden="true" viewBox="0 0 64 64" shapeRendering="crispEdges">
  <Motif kind={kind}/>
  <g transform={kind==='royal'?'translate(6.4 12) scale(.8)':''}>
   <g className="sm-flame">
    <path d="M26 11h5v5h5v4h4v10h4v-5h3v7h3v13h-4v5h-6v3H24v-3h-6v-5h-4V33h4v-6h4v5h4z" fill="var(--base)" stroke="#14152c" strokeWidth="2.3"/>
    <path d="M28 13h3v5h4v5h-4v-3h-3zM18 35h4v3h3v-4h4v-8h5v5h4v6h4v-4h4v10h-4v5h-5v3H26v-3h-5v-5h-3z" fill="var(--light)"/>
    <path d="M27 47v-6h3v-5h3v4h3v4h2v5h-3v2h-7v-4z" fill="#fff9cb"/>
   </g>
  </g>
  {[ [10,15],[52,10],[54,47],[16,53],[41,56] ].map(([x,y],i)=><Spark key={x} x={x} y={y} index={i}/>)}
 </svg>
}

export function StreakCelebration({day,dismiss}){
 const [title,kind,base,light]=milestones[day];
 const live=Boolean(dismiss);
 return <aside className={'sm-card'+(live?' sm-live':'')} data-milestone={day} style={{'--base':base,'--light':light}} role="status" aria-atomic="true">
  <div className="sm-sky" aria-hidden="true">{Array.from({length:14},(_,i)=><i key={i} style={{left:(i*37%96+2)+'%',top:(i*53%85+8)+'%','--delay':i*.11+'s'}}/>)}</div>
  <Emblem kind={kind}/>
  <div className="sm-copy">
   <strong>{!live?'Попередній перегляд':day===2?'Стрік відкрито!':'Новий рубіж стріку!'}</strong>
   <b>{daysText(day)} поспіль</b><span>{title}</span>
  </div>
  {live&&<button type="button" aria-label="Закрити сповіщення" onClick={dismiss}>×</button>}
 </aside>
}

export function StreakPreview(){
 const [open,setOpen]=useState(false),[day,choose]=useState(2),[replay,play]=useState(0);
 const panel=useRef(null);
 useEffect(()=>{
  if(location.hash==='#streak'){
   panel.current.open=true;
   panel.current.scrollIntoView({block:'center'});
  }
 },[]);
 return <details id="streak" ref={panel} className="sm-preview" onToggle={e=>setOpen(e.currentTarget.open)}>
  <summary>Анімації стріку</summary>
  {open&&<div className="sm-preview-body">
   <div>
    <p>Обери кількість днів, щоб переглянути анімацію. Стрік і бали залишаться без змін.</p>
    <div role="group" aria-label="Дні стріку">{Object.keys(milestones).map(n=><button type="button" key={n} aria-label={daysText(+n)} aria-pressed={day===+n} onClick={()=>{choose(+n);play(v=>v+1)}}>{n}</button>)}</div>
   </div>
   <StreakCelebration key={replay} day={day}/>
  </div>}
 </details>
}
