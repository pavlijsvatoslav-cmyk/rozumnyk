import {watchPictures} from './pictureMotion.js';
import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {read,write} from './Study.jsx';

const Sky=createContext(null);
export const useSky=()=>useContext(Sky);
export const seasons={auto:'За календарем',winter:'Зима',spring:'Весна',summer:'Літо',autumn:'Осінь'};
const times={dawn:'Світанок',day:'День',dusk:'Захід сонця',night:'Ніч'};
const enTimes={dawn:'Dawn',day:'Day',dusk:'Sunset',night:'Night'};
const enSeasons={auto:'By calendar',winter:'Winter',spring:'Spring',summer:'Summer',autumn:'Autumn'};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function localSky(){
 const now=new Date(),hour=now.getHours();
 const phase=hour<5?'night':hour<8?'dawn':hour<17?'day':hour<20?'dusk':'night';
 const season=['winter','spring','summer','autumn'][Math.floor(((now.getMonth()+1)%12)/3)];
 return {phase,season};
}
function preference(key,choices){
 const value=read(key,'auto');
 return typeof value==='string'&&Object.hasOwn(choices,value)?value:'auto';
}
export function Atmosphere({children}){
 const [local,update]=useState(localSky);
 const [time,setTime]=useState(()=>preference('lighting',times));
 const [setting,setSeason]=useState(()=>preference('season',seasons));
 const [quiet,setQuiet]=useState(()=>read('calm',false)===true);
 const [reduced,reduce]=useState(motion.matches);
 const [paused,pause]=useState(false);
 const [temporary,warn]=useState(false);
 const root=useRef(null);
 const calm=quiet||reduced;
 const season=setting==='auto'?local.season:setting;
 const phase=time==='auto'?local.phase:time;

 useEffect(()=>{
  function sync(){
   const next=localSky();
   update(prev=>prev.phase===next.phase&&prev.season===next.season?prev:next);
   reduce(motion.matches);
  }
  function restore(event){
   if(event.type==='storage'&&event.key&&!['rz:season','rz:lighting','rz:calm'].includes(event.key))return;
   sync();
   setTime(preference('lighting',times));
   setSeason(preference('season',seasons));
   setQuiet(read('calm',false)===true);
  }
  const tick=setInterval(sync,60000);
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',restore);
  window.addEventListener('storage',restore);
  return ()=>{
   clearInterval(tick);
   motion.removeEventListener('change',sync);
   document.removeEventListener('visibilitychange',sync);
   window.removeEventListener('pageshow',restore);
   window.removeEventListener('storage',restore);
  };
 },[]);
 useEffect(()=>{
  if(calm||paused)return;
  const shell=root.current;
  let frame=0;
  function move(e){
   if(e.pointerType!=='mouse'||frame)return;
   frame=requestAnimationFrame(()=>{
    frame=0;
    shell.style.setProperty('--sky-x',(e.clientX/innerWidth-.5)*26+'px');
    shell.style.setProperty('--sky-y',(e.clientY/innerHeight-.5)*16+'px');
   });
  }
  function reset(){
   cancelAnimationFrame(frame);frame=0;
   shell.style.removeProperty('--sky-x');shell.style.removeProperty('--sky-y');
  }
  window.addEventListener('pointermove',move);
  document.documentElement.addEventListener('pointerleave',reset);
  return ()=>{
   reset();
   window.removeEventListener('pointermove',move);
   document.documentElement.removeEventListener('pointerleave',reset);
  };
 },[calm,paused]);
 function save(key,set,value){
  set(value);
  if(!write(key,value))warn(true);
 }
 useEffect(()=>{
  if(!calm&&!paused&&root.current)return watchPictures(root.current);
 },[calm,paused]);
 const value={phase,season,setting,time,automatic:local.phase,calm,reduced,paused,pause,temporary,
  choose:v=>save('season',setSeason,v),light:v=>save('lighting',setTime,v),relax:v=>save('calm',setQuiet,v)};
 return <Sky.Provider value={value}>
  <div ref={root} className="app-shell" data-phase={phase} data-season={season} data-calm={calm} data-still={calm||paused}>
   <div className="sky-wash" aria-hidden="true"/>
   <div className="space-grain" aria-hidden="true"/>
   {children}
  </div>
 </Sky.Provider>
}

export function Appearance({english}){
 const dialog=useRef(null);
 const {phase,time,automatic,light,setting,choose,calm,relax,reduced,temporary}=useSky();
 const labels=english?enTimes:times;
 const title=english?'Appearance':'Вигляд';
 return <>
  <button className="sky-trigger" type="button" aria-haspopup="dialog" onClick={()=>dialog.current.showModal()} translate="no">
   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
   {phase==='night'?<path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11ZM17 3v5m-2.5-2.5h5"/>:<><circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></>}
   </svg>{title}
  </button>
  {createPortal(<dialog className="sky-dialog" ref={dialog} aria-labelledby="sky-name" translate="no" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <div className="sky-panel">
    <header><h2 id="sky-name">{english?'Site appearance':'Вигляд сайту'}</h2>
    <button type="button" aria-label={english?'Close':'Закрити'} onClick={()=>dialog.current.close()}>×</button></header>
    <fieldset><legend>{english?'Lighting':'Освітлення'}</legend>
     <button type="button" className="sky-auto" aria-pressed={time==='auto'} onClick={()=>light('auto')}>{english?'Use device time':'За часом пристрою'}<span>{labels[automatic]}</span></button>
     <div className="sky-picker">
      {Object.entries(labels).map(([key,label])=><button type="button" key={key} data-phase={key} aria-pressed={time===key} onClick={()=>light(key)}><i aria-hidden="true"/>{label}</button>)}
     </div>
    </fieldset>
    <label className="sky-season">{english?'Season':'Пора року'}<select value={setting} onChange={e=>choose(e.target.value)}>{Object.entries(english?enSeasons:seasons).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label>
    <label className="sky-quiet"><span>{english?'Calm mode':'Спокійний режим'}</span>
     <input type="checkbox" role="switch" checked={calm} disabled={reduced} onChange={e=>relax(e.target.checked)} aria-describedby="sky-help"/>
    </label>
    <p id="sky-help">{reduced?(english?'Reduced motion is enabled on this device.':'На пристрої ввімкнено зменшення руху.'):(english?'Pause the sky, landscape, pictures and AI effects. Skip page transitions.':'Зупиняє рух неба, пейзажу, ілюстрацій і сфери ШІ та вимикає переходи між сторінками.')}</p>
    {temporary&&<p role="status">{english?'Storage unavailable. Changes only apply to this page.':'Зберегти вибір не вдалося. Зміни діють на цій сторінці.'}</p>}
    <button type="button" className="sky-done" onClick={()=>dialog.current.close()}>{english?'Done':'Готово'}</button>
   </div>
  </dialog>,document.body)}
 </>
}

export function Panorama(){
 const {season,phase,calm}=useSky();
 const box=useRef(null);
 const [visible,setVisible]=useState(true);
 useEffect(()=>{
  if(!window.IntersectionObserver)return;
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
  observer.observe(box.current);
  return ()=>observer.disconnect();
 },[]);
 const night=phase==='night';
 const count={winter:52,spring:43,summer:22,autumn:19}[season];
 const duration={winter:10,spring:1.7,summer:7,autumn:12}[season];
 return <><div ref={box} className="sky-panorama" aria-hidden="true" data-visible={visible}>
  <div className="sky-depth">
   <svg className="sky-art" width="100%" height="100%" viewBox="0 0 1400 700" preserveAspectRatio="none">
    <defs>
     <linearGradient id="skyVeil" x1=".4" y1="1" x2=".55" y2=".04">
      <stop stopColor="var(--ray)" stopOpacity=".65"/><stop offset=".53" stopColor="var(--flare)" stopOpacity=".32"/><stop offset="1" stopColor="var(--flare)" stopOpacity="0"/>
     </linearGradient>
     <linearGradient id="skyRidge" x2="0" y2="1"><stop stopColor="var(--rim)"/><stop offset="1" stopColor="#112039"/></linearGradient>
     <path id="skyFir" d="M0 0l-9 24 5-2-10 19 7-3-13 22 17-4v11h6V56l17 4L7 38l7 3L4 22l5 2Z"/>
    </defs>
    <g className="sky-ribbons">
     <path fill="url(#skyVeil)" d="M-30 352C228 280 304 37 615 173S1024 244 1169 156Q1313 74 1440 101V-90H-30Z"/>
     <path fill="url(#skyVeil)" opacity=".62" d="M-30 348C239 294 331 44 617 182S980 301 1181 152Q1310 55 1440 112V-115H-30Z"/>
     <path stroke="var(--ray)" strokeWidth="1.4" fill="none" opacity=".6" d="M-30 352C228 280 304 37 615 173S1024 244 1169 156Q1313 74 1440 101"/>
    </g>
    {phase!=='day'&&Array.from({length:109},(_,i)=><circle key={i} cx={i*283%1399} cy={i*i*61%495} r={i%12===0?2:1} fill="#fff" opacity={.2+i%6/9}/>)}
    <path fill="url(#skyRidge)" d="M0 490L185 391 360 530 497 410 565 495 740 311 894 419 1041 316 1103 349 1240 210 1400 360V700H0Z"/>
    <path fill="var(--ray)" opacity=".23" d="M565 495L740 311 709 381 752 369 643 485 641 443ZM1103 349L1240 210 1197 322 1190 289Z"/>
    <path fill="#162845" d="M0 484Q420 650 705 491T1039 493Q1260 422 1400 357V700H0Z"/>
    {Array.from({length:85},(_,i)=><use href="#skyFir" fill="#0d1d36" key={i} transform={'translate('+i*17+' '+(550+57*Math.sin(i*.14)-i*i*.018-i%5*6)+') scale('+(1+(i*7)%5*.29)+')'}/>)}
    <path fill="#0d1d36" d="M0 579Q315 706 650 504T1400 352V700H0Z"/>
   </svg>
  </div>
 </div>
 {!calm&&<div className="sky-weather" data-visible={visible} key={season}>
  {night&&<><b className="sky-meteor"/><b className="sky-meteor second"/></>}{Array.from({length:count},(_,i)=>
   <i key={i} style={{left:((i*47.11)%102)+'%',top:season==='summer'?35+i*17%57+'%':undefined,opacity:.28+(i%8)*.08,
    animationDuration:duration*(.72+i%7*.106)+'s',animationDelay:-duration*(i*1.371%1.7)+'s','--size':(2+i%4)+'px'}}/>
  )}</div>}
 </>
}
