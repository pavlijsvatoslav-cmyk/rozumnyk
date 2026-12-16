import React,{useState} from 'react';
import {pageUrl} from './state.js';

export function TopicMap({lessons,grade,slug,passed}){
 const first=lessons.findIndex((x,i)=>!passed(i+1));
 const [id,select]=useState(first<0?1:first+1);
 const [filter,setFilter]=useState('');
 const current=lessons[id-1];
 const open=n=>n===1||lessons[n-1].collection_start||passed(n)||passed(n-1);
 const hits=lessons.map((l,i)=>({title:l.title,n:i+1})).filter(l=>l.title.toLowerCase().includes(filter.trim().toLowerCase()));
 const start=lessons.findIndex((l,i)=>i<id&&!passed(i+1)&&open(i+1)&&!lessons.slice(i+1,id).some(x=>x.collection_start))+1;
 return <section className="rz rz-box"><div className="rz-actions"><h2>Карта тем</h2><small>✓ Пройдено · ○ Доступно · · Закрито</small></div>
 <div className="rz-split"><div><label>Знайти тему в курсі<input type="search" placeholder="Назва теми" value={filter} onChange={e=>setFilter(e.target.value)}/></label>
 <div className="rz-path">{hits.map(({title,n})=><button key={n} className={passed(n)?'passed':open(n)?'next':''} aria-label={n+'. '+title} aria-pressed={id===n} title={title} onClick={()=>select(n)}>{passed(n)?'✓':open(n)?'○':'·'} {n}</button>)}{!hits.length&&<p>Спробуй коротший запит.</p>}</div></div>
 <div aria-live="polite"><small>ТЕМА {id} / {lessons.length}</small><h3>{current.title}</h3>
 {open(id)?<><p>{passed(id)?'Тему пройдено. Можна повернутися до пояснення.':'Тема доступна для навчання.'}</p><a href={pageUrl('/lesson/'+slug+'/'+id,grade)}>{passed(id)?'Повторити':'Відкрити урок'} →</a></>:<><p>Спершу заверши тему {id-1} «{lessons[id-2].title}».</p>{start>0&&<a href={pageUrl('/lesson/'+slug+'/'+start,grade)}>Продовжити з теми {start} →</a>}</>}
 <div className="rz-actions"><button disabled={id<=1} onClick={()=>select(id-1)}>← Назад</button><button disabled={id>=lessons.length} onClick={()=>select(id+1)}>Далі →</button></div>
 </div></div></section>
}

export function Graph(){
 const [a,setA]=useState(1),[b,setB]=useState(0),[quadratic,type]=useState(false),[x,point]=useState(2);
 const f=t=>a*(quadratic?t*t:t)+b;
 const X=t=>180+20*t,Y=t=>160-20*t;
 const points=Array.from({length:321},(_,n)=>{let t=(n-160)/20;return X(t)+','+Y(f(t))}).join(' ');
 const controls=[['Коефіцієнт a',a,setA,-4,4],['Зсув b',b,setB,-5,5],['Точка x',x,point,-8,8]];
 return <section className="rz-box"><small>МАТЕМАТИКА · КООРДИНАТНА ПЛОЩИНА</small><h2>Графіки функцій</h2>
 <div className="rz-actions"><button aria-pressed={!quadratic} onClick={()=>type(false)}>y = ax + b</button><button aria-pressed={quadratic} onClick={()=>type(true)}>y = ax² + b</button></div>
 <div className="rz-split"><div>{controls.map(([name,v,set,min,max])=><label key={name}>{name} = {v}<input type="range" value={v} min={min} max={max} onChange={e=>set(+e.target.value)}/></label>)}
 <output>f({x}) = {f(x)}</output><p>{Math.abs(f(x))>7?'Точка за межами графіка. Наблизь x до нуля. ':''}{a===0?'За нульового коефіцієнта весь графік горизонтальний.':quadratic?'Знак a визначає напрям гілок параболи. Вершина — (0, '+b+').':'Зміна x на одиницю змінює y на '+a+'.'} Перетин з віссю y завжди в точці (0, {b}).</p>
 <button onClick={()=>{setA(1);setB(0);point(2);type(false)}}>Початкові значення</button></div>
 <svg viewBox="0 0 360 320" role="img" aria-label={'Графік функції. При x = '+x+' значення y = '+f(x)}>
 {Array.from({length:17},(_,n)=>n-8).map(k=><g key={k}><path stroke={k===0?'#dcf1ff':'#223955'} d={'M'+X(k)+' 10V310 M10 '+Y(k)+'H350'}/>{k%2===0&&<text x={X(k)-5} y="177" fontSize="12">{k}</text>}{k!==0&&k%2===0&&Math.abs(k)<8&&<text x="185" y={Y(k)+4} fontSize="12">{k}</text>}</g>)}
 <text x="343" y="153">x</text><text x="165" y="18">y</text><polyline stroke="#79ecd2" fill="none" strokeWidth="3" points={points}/>
 {Math.abs(f(x))<=7&&<><path d={'M180 '+Y(f(x))+'H'+X(x)+'V160'} stroke="#ffc883" strokeDasharray="4 3" fill="none"/><circle cx={X(x)} cy={Y(f(x))} r="6" fill="#ffc883"/></>}
 </svg></div></section>
}
