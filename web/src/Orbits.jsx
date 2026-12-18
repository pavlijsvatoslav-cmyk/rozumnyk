import React,{useEffect,useRef,useState} from 'react';
import {planets} from './atlasData.js';

const days=[87.97,224.7,365.26,686.98,4332.7,10759.5,30685,60190];
const bodies=planets.filter(x=>!['sun','moon'].includes(x.id));
const phase=[2.12,5.5,3.8,.62,1.61,3.18,5.03,.03];
const sizes=[24,30,32,26,56,72,40,39];
export default function Orbits({select}){
 const [day,advance]=useState(0),[running,play]=useState(false),[speed,speedTo]=useState(12),[focus,choose]=useState(2);
 const box=useRef(null);
 useEffect(()=>{
  if(!running)return;
  let raf,last=0,shown=true;
  const frame=t=>{
   if(shown&&t-last>=32){advance(d=>d+Math.min(80,t-last)*speed/1000);last=t}
   raf=requestAnimationFrame(frame)
  };
  const watcher=new IntersectionObserver(([e])=>{shown=e.isIntersecting});watcher.observe(box.current);
  raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);watcher.disconnect()}
 },[speed,running]);
 return <section ref={box} className="ax-orbits">
  <div className="ax-model">
   <svg viewBox="0 0 100 100" aria-hidden="true">{bodies.map((p,i)=><circle key={p.id} cx="50" cy="50" r={9+i*5} stroke={i===focus?'#c4afff':'#495472'} strokeWidth={i===focus?.34:.16} fill="none"/>)}</svg>
   <img className="ax-star" src="/atlas/sun-view.webp" alt="Сонце"/>
   {bodies.map((p,i)=>{
    const a=phase[i]+day/days[i]*2*Math.PI,dist=9+i*5;
    return <button key={p.id} title={p.title} aria-pressed={focus===i} aria-label={'Орбіта · '+p.title} onClick={()=>{choose(i);play(false)}} style={{left:50+dist*Math.cos(a)+'%',top:50-dist*Math.sin(a)+'%',width:sizes[i]/6+'%'}}>
     <img src={'/atlas/'+p.id+'-view.webp'} alt=""/>
    </button>
   })}
  </div>
  <div className="ax-lab">
   <small>Дослід з орбітами</small><h2>Скільки триває рік?</h2>
   <p>Додай один земний рік. Порівняй, скільки обертів зробили Меркурій та Нептун за цей час.</p>
   <label>Планета<select value={focus} onChange={e=>choose(+e.target.value)}>{bodies.map((p,i)=><option key={p.id} value={i}>{p.title}</option>)}</select></label>
   <dl><div><dt>Минуло земних діб</dt><dd>{Math.floor(day).toLocaleString('uk-UA')}</dd></div><div><dt>Обертів навколо Сонця</dt><dd>{(day/days[focus]).toLocaleString('uk-UA',{maximumFractionDigits:3})}</dd></div></dl>
   <div className="ax-row"><button onClick={()=>play(!running)}>{running?'Ⅱ Пауза':'▷ Запустити'}</button><button onClick={()=>{play(false);advance(day+365.26)}}>+ 1 рік</button><button onClick={()=>{advance(0);play(false)}}>Спочатку</button></div>
   <label>Земних діб за секунду · {speed}<input type="range" min="1" max="120" value={speed} onChange={e=>speedTo(+e.target.value)}/></label>
   <button onClick={()=>{select(bodies[focus].id);play(false);document.querySelector('.ax-stage')?.scrollIntoView({block:'center',behavior:'instant'})}}>Відкрити модель · {bodies[focus].title} ↑</button>
   <p className="ax-disclaimer">Схема показує співвідношення періодів обертання. Орбіти спрощено до кіл. Розміри, відстані й початкові положення умовні.</p>
  </div>
 </section>
}
