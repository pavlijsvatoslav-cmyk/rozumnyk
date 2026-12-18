import React,{useEffect,useState} from 'react';
import {Plane} from './Graph.jsx';
import {value,formula,fmt,functions} from './graphMath.js';
import {pageUrl} from './state.js';

const lessons={
 line:['Чому пряма стає крутішою?',[
  [1,0,0,'Стартуємо з нуля','На прямій y = x крок праворуч на одну клітинку дає одну клітинку вгору. Один крок сітки дорівнює одиниці.'],
  [1,0,2,'Зробимо два кроки','Відлічи дві клітинки вправо. Жовта точка підніметься на дві клітинки. Її координати (2, 2).'],
  [2,0,2,'Подвоїмо нахил','Залишаємо x = 2 і змінюємо a з 1 до 2. Тепер кожен крок вправо дає два вгору. Точка піднялася до (2, 4).'],
  [2,1,2,'Піднімемо пряму','Додаємо одиницю до кожного значення y. Пряма змістилася вгору без зміни нахилу. Порівняй її з пунктиром.'],
  [2,1,0,'Де перетин з віссю y?','При x = 0 добуток 2x зникає. Залишається 1. У рівнянні y = ax + b саме b задає висоту перетину.']
 ]],
 square:['Чому парабола симетрична?',[
  [1,0,-2,'Почнемо зліва','У точці x = −2 маємо (−2)² = 4. Добуток двох від’ємних чисел додатний.'],
  [1,0,0,'Спускаємося до вершини','Коли x наближається до нуля, його квадрат зменшується. У точці (0, 0) він найменший.'],
  [1,0,2,'Знайдемо пару','Праворуч при x = 2 висота знову 4. Піднесення до квадрата дає той самий результат для протилежних чисел.'],
  [-1,0,2,'Відобразимо криву','Мінус перед квадратом змінює знак усіх значень y. Гілки тепер спрямовані вниз, а симетрія збереглася.'],
  [-1,3,2,'Перенесемо вершину','Додай 3 до кожного значення. Вершина переїде в (0, 3), а точка (2, −4) потрапить у (2, −1).']
 ]],
 inverse:['Чому гіпербола має дві гілки?',[
  [4,0,4,'Розділимо чотири','Уяви прямокутник площею 4 м². Якщо його ширина 4 м, то довжина 1 м. Для додатної ширини x маємо y = 4/x.'],
  [4,0,2,'Зменшимо ширину','Тепер ширина 2 м. Щоб зберегти площу, довжину треба подвоїти. Отримали квадрат зі стороною 2 м.'],
  [4,0,1,'Звужуємо далі','Якщо ширина становить 1 м, довжина дорівнює 4 м. Добуток x і y у кожній точці кривої дорівнює 4.'],
  [4,0,0,'Що буде в нулі?','Жодне число при множенні на нуль не дасть 4. Тому на осі y немає точки цього графіка. Жовта мітка зникає.'],
  [4,0,-2,'За межами прикладу','Від’ємна ширина не має фізичного змісту. А от у формулу можна підставити −2. Отримаємо −2, і це точка на другій гілці.']
 ]]
};
const clock=s=>'0:'+String(Math.floor(s)).padStart(2,'0');
const duration=45;
function Movie({kind,grade}){
 const [time,seek]=useState(0),[playing,play]=useState(false),[rate,speed]=useState(1);
 const [title,steps]=lessons[kind],i=Math.min(4,Math.floor(time/9)),part=time-i*9;
 const [a,b,x,caption,description]=steps[i],prior=steps[Math.max(i-1,0)];
 const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,part/2.4);
 const mix=(n,k)=>prior[k]+(n-prior[k])*t*t*(3-2*t);
 const fn={kind,a:mix(a,0),b:mix(b,1)},px=mix(x,2),y=value(fn,px);
 const compare=prior[0]===a&&prior[1]===b?null:{kind,a:prior[0],b:prior[1]};
 useEffect(()=>{
  if(!playing)return;
  let prev=performance.now();
  const timer=setInterval(()=>{
   const now=performance.now(),delta=now-prev;prev=now;
   if(!document.hidden)seek(s=>Math.min(duration,s+delta*rate/1000));
  },40);
  return()=>clearInterval(timer);
 },[playing,rate]);
 useEffect(()=>{if(time>=duration)play(false)},[time]);
 function jump(n){seek(n);play(false)}
 return <>
 <h2>{title}</h2>
 <div className="gx-body">
  <div className="gx-plot gx-lesson">
   <div className="gx-bar"><strong>y = {formula({kind,a,b})}</strong><span>{t<1?'Змінюємо графік…':y===null?'x = 0 · ділити не можна':t===1?'('+fmt(px)+'; '+fmt(y)+')':'Крок '+(i+1)+' / 5'}</span></div>
   <Plane {...{fn,x:px,compare}} extent={8}/>
   <div className="gx-player">
    <input aria-label="Позиція уроку" aria-valuetext={clock(time)} type="range" value={time} min="0" max={duration} step=".1" onChange={e=>jump(+e.target.value)}/>
    <button onClick={()=>{if(time>=duration)seek(0);play(!playing)}}>{playing?'Ⅱ Пауза':time>=duration?'↻ Повторити':'▷ Дивитися'}</button>
    <span>{clock(time)} / 0:45</span>
    <select aria-label="Швидкість відтворення" value={rate} onChange={e=>speed(+e.target.value)}>{[.5,1,1.5,2].map(k=><option key={k} value={k}>{fmt(k)}×</option>)}</select>
   </div>
  </div>
  <div className="gx-chapters">
   <small>КРОК {i+1} З 5</small><h3>{caption}</h3><p aria-live="polite">{description}</p>
   <div>{steps.map((s,j)=><button key={j} aria-pressed={i===j} onClick={()=>jump(j*9+2.5)}><span>{clock(j*9)}</span> {s[3]}</button>)}</div>
   <a href={pageUrl('/graphs?fn='+kind,grade)}>Відтворити графік самостійно →</a>
  </div>
 </div></>
}
export default function Clips({grade}){
 const first=new URLSearchParams(location.search).get('fn');
 const [kind,select]=useState(Object.hasOwn(lessons,first)?first:'line');
 return <article className="rz gx gx-clips"><header><div><small>МАТЕМАТИКА · 45 СЕКУНД</small><h1>Анімовані уроки</h1></div>
 <a href={pageUrl('/graphs',grade)}>До графіків →</a></header>
 <div className="rz-actions">{Object.keys(lessons).map(k=><button key={k} aria-pressed={kind===k} onClick={()=>{select(k);history.replaceState(null,'',pageUrl('/videos?fn='+k,grade))}}>{functions[k][0]}</button>)}</div>
 <Movie key={kind} {...{kind,grade}}/>
 </article>
}
