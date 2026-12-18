import React,{useState} from 'react';
const Science=React.lazy(()=>import('./Science.jsx'));
const Graph=React.lazy(()=>import('./Graph.jsx'));
import {read,write} from './Study.jsx';
import {pageUrl} from './state.js';

const experiments=[
 {name:'Рух',question:'Який шлях подолає велосипедист?',x:'Час, год',y:'Швидкість, км/год',max:6,limit:30,start:[2,12],unit:'км',formula:'s = v × t',value:(x,y)=>x*y,tip:'Подвой час, не змінюючи швидкість. Шлях теж подвоїться. Нахил прямої показує швидкість.'},
 {name:'Площа',question:'Скільки місця займає клумба?',x:'Ширина, м',y:'Довжина, м',max:12,limit:12,start:[4,6],unit:'м²',formula:'S = a × b',value:(x,y)=>x*y,tip:'Зміни обидві сторони вдвічі. Площа зросте в чотири рази, бо кожен вимір дає свій множник.'},
 {name:'Розчин',question:'Як вода змінює частку солі?',x:'Маса води, г',y:'Маса солі, г',max:200,limit:10,min:40,start:[90,10],unit:'%',formula:'w = 100 × m солі / (m води + m солі)',value:(x,y)=>100*y/(x+y),tip:'Залиш масу солі сталою й додай воду. Загальна маса зростає, а відсоток солі зменшується. Модель передбачає повне розчинення.'}
];
function Lab(){
 const [i,set]=useState(0),e=experiments[i],[[x,y],change]=useState(e.start),[sample,save]=useState(null);
 const fmt=n=>n.toLocaleString('uk',{maximumFractionDigits:2})+' '+e.unit;
 const now=e.value(x,y),px=40+300*x/e.max,py=190-160*now/(e.max*e.limit);
 return <section className="rz-box basic-lab"><div className="rz-actions">{experiments.map((z,j)=><button aria-pressed={i===j} key={j} onClick={()=>{set(j);change(z.start);save(null)}}>{z.name}</button>)}</div><h2>{e.question}</h2>
 <div className="rz-split"><div>
 <label>{e.x} · {x}<input type="range" min={e.min||1} max={e.max} value={x} onChange={v=>change([+v.target.value,y])}/></label>
 <label>{e.y} · {y}<input type="range" min="1" max={e.limit} value={y} onChange={v=>change([x,+v.target.value])}/></label>
 <p>{e.formula}</p><output aria-live="polite">{fmt(now)}</output>
 </div><svg viewBox="0 0 380 235" role="img" aria-label={e.question+' '+fmt(now)}>
 {i===0?<><path d="M40 20V190H355" stroke="#90a2c6" fill="none"/>{[1,2,3,4,5,6].map(n=><g key={n}><path d={'M'+(40+50*n)+' 30v160'} stroke="#425371"/><text x={36+50*n} y="210">{n}</text></g>)}<text x="5" y="22">км</text><text x="317" y="232">год</text><path d={'M40 190 L340 '+(190-160*y/30)} stroke="#76ecd5" strokeWidth="3"/><circle cx={px} cy={py} r="7" fill="#ffca85"/><text x={Math.min(px,270)} y={py-12}>{fmt(now)}</text></>:i===1?<>{Array.from({length:x*y},(_,n)=><rect key={n} x={100+n%x*16} y={206-Math.floor(n/x)*16} width="14" height="14" rx="2" fill="#72e6ca"/>)}<text x="8" y="18">1 м²</text></>:<><rect x="108" y={216-(x+y)*.88} width="164" height={(x+y)*.88} fill={'hsl(200 85% '+(70-now)+'%)'}/><path d="M105 20V219H275V20" fill="none" stroke="white" strokeWidth="4"/><text x="139" y="205">{x+y} г</text></>}
 </svg></div><p>{e.tip}</p>
 <div className="rz-actions"><button onClick={()=>save([x,y,now])}>Зафіксувати результат</button><button onClick={()=>{change(e.start);save(null)}}>Скинути</button></div>
 {sample&&<p>Було {fmt(sample[2])} за значень {sample[0]} і {sample[1]}. Зміна становить {i===2?(now-sample[2]).toLocaleString('uk',{maximumFractionDigits:2})+' в. п.':fmt(now-sample[2])}</p>}</section>
}
const missions=[
 ['Зелений двір','Обчисли площу клумби в лабораторії.','Намалюй план із доріжками та познач розміри.','Поясни, які рослини підійдуть для освітлення ділянки.'],
 ['Маршрут велосипедом','У лабораторії вибери час і швидкість.','Порівняй два варіанти поїздки за той самий час.','Намалюй графік і поясни, як нахил залежить від швидкості.'],
 ['Словник омонімів','Добери три слова з різними значеннями, наприклад «коса».','Для кожного значення склади речення.','Додай малюнки і склади запитання для читачів.']
];
function Missions({grade}){
 const key='missions:'+grade,[done,set]=useState(()=>read(key,{})),[error,fail]=useState(false);
 return <>{missions.map(([name,...steps],i)=>{
 const count=steps.filter((s,j)=>done[i+'-'+j]).length;
 return <section key={name} className="rz-box"><small>{count===3?'✓ ГОТОВО':'КРОКИ · '+count+' / 3'}</small><h2>{name}</h2>{steps.map((s,j)=>{let id=i+'-'+j;return <label key={s}><input type="checkbox" checked={!!done[id]} onChange={e=>{const next={...done,[id]:e.target.checked};set(next);fail(!write(key,next))}}/> {s}</label>})}
 <div className="rz-actions">{i!==2&&<a href={pageUrl('/laboratories',grade)}>До лабораторії</a>}{count===3&&<a href={pageUrl('/community?mode=new&kind=project',grade)}>Оформити проєкт →</a>}</div></section>})}{error&&<p role="alert">Зміни є лише до оновлення сторінки.</p>}</>
}
function Daily({grade}){
 const d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000),key='daily:'+grade;
 const x=day%13+grade,y=day%8+2,v=day%12+4,t=day%4+2;
 const tasks=[
 grade<=6?['На '+y+' полицях по '+x+' книжок. Скільки їх разом?',x*y,x+' × '+y+' = '+x*y]:
 grade<=8?['Знайди x, якщо '+y+'x + 3 = '+(y*x+3),x,'Віднімаємо 3 і ділимо на '+y+'.']:
 ['Обчисли f('+x+'), якщо f(x) = x² − '+y,x*x-y,x+'² − '+y+' = '+(x*x-y)],
 ['Велосипедист їде '+t+' год зі швидкістю '+v+' км/год. Скільки кілометрів він подолає?',v*t,'Шлях дорівнює добутку швидкості й часу. '+v+' × '+t+' = '+v*t],
 ['Прямокутна ділянка має сторони '+x+' м і '+y+' м. Знайди '+(day%2?'периметр у метрах.':'площу в квадратних метрах.'),day%2?2*(x+y):x*y,day%2?'Додай довжину і ширину та помнож на два.':'Помнож довжину на ширину.']
 ];
 const cached=read(key,{}),[answers,set]=useState(()=>cached.day===day?cached.answers:[]),[value,input]=useState(''),[checked,show]=useState(false),[error,fail]=useState(false);
 const current=tasks[answers.length];
 return <section className="rz-box"><small>{d.toLocaleDateString('uk-UA')} · {grade} КЛАС</small>
 {current?<form onSubmit={e=>{e.preventDefault();if(!checked){if(value.trim())show(true);return}const next=[...answers,Number(value)];set(next);fail(!write(key,{day,answers:next}));input('');show(false)}}>
 <h2>{answers.length+1} / 3 · {current[0]}</h2><label>Відповідь числом<input type="number" required readOnly={checked} value={value} onChange={e=>input(e.target.value)}/></label>
 {checked&&<p role="status">{Number(value)===current[1]?'Правильно!':'Правильна відповідь — '+current[1]+'.'} {current[2]}</p>}
 <button>{checked?(answers.length===2?'Завершити':'Далі →'):'Перевірити'}</button></form>:<><h2>Виконано · {answers.filter((a,i)=>a===tasks[i][1]).length} з 3 правильно</h2>{tasks.map(([q,a,why],i)=><p key={q}>{q} Твоя відповідь — {answers[i]}. Правильна — {a}. {why}</p>)}<p>Завтра з’являться нові вправи.</p><button onClick={()=>{set([]);fail(!write(key,{day,answers:[]}))}}>Потренуватися ще</button></>}
 {error&&<p role="alert">Браузер не зберіг результат.</p>}</section>
}
export default function Practice({grade,kind}){
 return <div className="rz">{kind==='missions'?<Missions grade={grade}/>:kind==='laboratories'?<><React.Suspense fallback={<p role="status">Завантажуємо досліди…</p>}><Science/></React.Suspense><h2 id="basic-labs">Рух, площа й розчини</h2><div className="rz-actions"><a href={pageUrl('/graphs',grade)}>Графіки функцій →</a><a href={pageUrl('/videos',grade)}>Анімовані уроки →</a></div><Lab/><React.Suspense fallback={<p>Завантажуємо графіки…</p>}><Graph grade={grade}/></React.Suspense></>:<><Daily grade={grade}/><div className="rz-actions"><a href={pageUrl('/arena',grade)}>Спробувати навчальні змагання →</a></div></>}</div>
}
