import {studyToday} from './streak.js';
import React,{useState,useId,useMemo} from 'react';
import {functions,tasks,value,formula,fmt,plot} from './graphMath.js';
import {pageUrl} from './state.js';
import './graphs.css';

const scales=[4,8,16,32,64,128,256,512];
const initial={kind:'line',a:1,b:0};
const range=(n)=>Array.from({length:2*n+1},(_,i)=>i-n);

export function Plane({fn,compare,extent,x,onPoint,trace=1}){
 const clip=useId(),scale=288/extent,y=value(fn,x);
 const px=320+x*scale,py=208-y*scale;
 const curve=useMemo(()=>plot(fn,extent),[fn.kind,fn.a,fn.b,extent]);
 const ghost=useMemo(()=>compare?plot(compare,extent):'', [compare,extent]);
 function pick(e){
  const svg=e.currentTarget,pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  onPoint(Math.round(Math.max(-Math.min(8,extent),Math.min(8,extent,(pt.x-320)/scale))*10)/10);
 }
 return <svg viewBox="0 0 640 420" className="gx-plane" role="img" aria-label={'Графік y = '+formula(fn)+'. При x = '+fmt(x)+' значення y '+fmt(y)}
  onPointerDown={onPoint?e=>{e.currentTarget.setPointerCapture(e.pointerId);pick(e)}:undefined}
  onPointerMove={onPoint?e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))pick(e)}:undefined}>
  <defs><clipPath id={clip}><rect x="31" y="15" width="578" height="386"/></clipPath></defs>
  {range(8).map(k=><g key={k}>
   <path d={'M'+(320+k*36)+' 16V400'+(Math.abs(k)<=5?' M32 '+(208-k*36)+'H608':'')} stroke={!k?'#9fb8d3':k%2?'#182f47':'#243f59'} strokeWidth={k?1:1.6}/>
   {k%2===0&&<text x={320+k*36+(k?0:-13)} y="233" textAnchor="middle">{fmt(k*extent/8)}</text>}
   {!!k&&!(k%2)&&Math.abs(k)<=4&&<text x="308" y={215-k*36} textAnchor="end">{fmt(k*extent/8)}</text>}
  </g>)}
  <text x="616" y="200">x</text><text x="332" y="25">y</text>
  <path d="M601 203l7 5-7 5M315 23l5-7 5 7" fill="none" stroke="#acc2de" strokeWidth="2"/>
  <g clipPath={'url(#'+clip+')'} fill="none" strokeLinejoin="round">
   {compare&&<path d={ghost} stroke="#c3a7ff" strokeWidth="4" strokeDasharray="9 7"/>}
   <path d={curve} pathLength="1" strokeDasharray={trace<1?trace+' 1':undefined} stroke="#65f1cd" strokeWidth="4.3"/>
   {fn.kind==='inverse'&&!fn.a&&<circle cx="320" cy={208-fn.b*scale} r="7" stroke="#65f1cd" strokeWidth="3" fill="#09182a"/>}
  </g>
  {y!==null&&Math.abs(y*scale)<=192&&Math.abs(x)<=extent&&<>
   <path stroke="#ffc87c" strokeDasharray="6 5" strokeWidth="2.4" d={'M320 '+py+'H'+px+'V208'} fill="none"/>
   <circle cx={px} cy={py} r="15" fill="#ffc87c" opacity=".2"/><circle cx={px} cy={py} r="8" stroke="#09182a" strokeWidth="3" fill="#ffd294"/>
  </>}
 </svg>
}

function Goal({fn,grade}){
 const [q,hint,a,b]=tasks[fn.kind],key='rz:graph:'+grade+':'+fn.kind;
 const [tip,show]=useState(false),[result,tell]=useState(''),[done,finish]=useState(()=>{try{return localStorage.getItem(key)==='yes'}catch{return false}});
 React.useEffect(()=>tell(""),[fn]);
 function check(){
  if(fn.a!==a||fn.b!==b){tell(fn.b!==b?'Ще трохи. Спочатку перевір, на якій висоті має бути графік. Зміни b.':'Зсув правильний! Перевір знак і величину a.');return}
  studyToday();finish(true);tell('Правильно! Отримали y = '+formula(fn)+'.');
  try{localStorage.setItem(key,'yes')}catch{tell('Правильно! У цьому браузері результат не збережеться.')}
 }
 return <div className="gx-goal"><small>{done?'✓ Виконано':'Спробуй самостійно'}</small><h3>{q}</h3>
 <div><button onClick={check}>Перевірити графік</button><button aria-expanded={tip} onClick={()=>show(!tip)}>{tip?'Сховати підказку':'Підказка'}</button></div>
 {tip&&<p>{hint}</p>}<div role="status">{result}</div></div>
}

export default function Graph({grade}){
 const raw=new URLSearchParams(location.search).get('fn');
 const [fn,set]=useState(()=>({...initial,kind:Object.hasOwn(functions,raw)?raw:'line'}));
 const [x,point]=useState(2),[extent,zoom]=useState(8),[saved,save]=useState(null);
 const {kind,a,b}=fn,y=value(fn,x),[name,,,description]=functions[kind];
 const limit=8;
 const outside=y!==null&&(Math.abs(y)>extent*2/3||Math.abs(x)>extent);
 function reset(k){
  set({...initial,kind:k});point(2);zoom(8);
  if(location.pathname==='/graphs'){
   const url=new URL(location.href);url.searchParams.set('fn',k);history.replaceState(null,'',url);
  }
 }
 const sample=range(2).map(n=>Math.round((Math.max(-6,Math.min(6,x))+n)*10)/10);
 return <section className="gx" id="graphs">
  <header><div><small>МАТЕМАТИКА · ЛАБОРАТОРІЯ</small><h2>Графіки функцій</h2></div>
   <a href={pageUrl('/videos?fn='+kind,grade)}>▷ Анімовані уроки</a></header>
  <select className="gx-choose" aria-label="Функція" value={kind} onChange={e=>reset(e.target.value)}>
   {Object.entries(functions).map(([k,[label,f]])=><option key={k} value={k}>{label} · y = {f} + b</option>)}
  </select>
  <div className="gx-types">{Object.entries(functions).map(([k,[label,f]])=><button key={k} aria-label={'y = '+f+' + b'} aria-pressed={kind===k} onClick={()=>reset(k)}><strong>{label}</strong><span>y = {f} + b</span></button>)}</div>
  <div className="gx-body">
   <div className="gx-plot">
    <div className="gx-bar"><div><strong>y = {formula(fn)}</strong>{saved&&<span>┄ y = {formula(saved)}</span>}</div>
     <div>{[[-1,'+','Наблизити'],[1,'−','Віддалити']].map(([d,s,l])=>{const size=scales[scales.indexOf(extent)+d];return <button key={d} aria-label={l} disabled={!size} onClick={()=>zoom(size)}>{s}</button>})}</div>
    </div>
    <Plane {...{fn,compare:saved,extent,x,onPoint:point}}/>
    <div className="gx-read"><output>{'f('+fmt(x)+') '+(y!==null?(Math.abs(y-Number(y.toFixed(3)))>1e-9?'≈ ':'= '):'')+fmt(y)}</output>
     {outside?<button onClick={()=>zoom(scales.find(n=>Math.abs(x)<=n&&Math.abs(y)<=n*2/3)||512)}>Точка поза полем · показати</button>:<span>{y===null?(kind==='root'?'Вибери x ≥ 0':'На нуль ділити не можна'):'Вибери x від −8 до 8 на графіку'}</span>}
    </div>
   </div>
   <div className="gx-edit">
    <h3>{name}</h3>
    {[[ 'Коефіцієнт a',a,4,.5,n=>set({...fn,a:n})],['Зсув b',b,5,.5,n=>set({...fn,b:n})],['Точка x',x,limit,.1,point]].map(([label,v,max,step,update])=>
     <label key={label}>{label}<b>{fmt(v)}</b><input type="range" min={-max} max={max} step={step} value={v} onChange={e=>update(+e.target.value)}/></label>)}
    <div><button aria-pressed={!!saved} onClick={()=>save(saved?null:fn)}>{saved?'Прибрати копію':'Закріпити для порівняння'}</button><button onClick={()=>{reset(kind);save(null)}}>Скинути</button></div>
    <p>{saved?'Зміни параметри або вибери іншу функцію. Пунктир показує закріплений графік.':a===0?'При a = 0 значення y дорівнює b на всій області визначення.':description}</p>
   </div>
  </div>
  <details><summary>Таблиця значень</summary>
  <div className="gx-table"><table><thead><tr><th>x</th><th>y = {formula(fn)}</th>{saved&&<th>Копія · y = {formula(saved)}</th>}</tr></thead>
   <tbody>{sample.map(n=><tr key={n} className={n===x?'selected':''}><td><button onClick={()=>point(n)}>{fmt(n)}</button></td><td>{fmt(value(fn,n))}</td>{saved&&<td>{fmt(value(saved,n))}</td>}</tr>)}</tbody></table></div>
   <p>Торкнись числа x, щоб вибрати точку. Значення округлено до тисячних.</p>
  </details>
  <Goal key={kind} {...{fn,grade}}/>
 </section>
}
