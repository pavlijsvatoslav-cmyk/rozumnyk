import {credit,creditMissions} from './rewards.js';
import React,{useState} from 'react';
const Science=React.lazy(()=>import('./Science.jsx'));
const Graph=React.lazy(()=>import('./Graph.jsx'));
import {read,write} from './Study.jsx';
import DailyPacks from './DailyPacks.jsx';
import {missions,missionAnswers,stageMission} from './missions.js';
import {pageUrl} from './state.js';

const experiments=[
 {name:'Рух',question:'Який шлях подолає велосипедист?',x:'Час, год',y:'Швидкість, км/год',max:6,limit:30,start:[2,12],unit:'км',formula:'s = v × t',value:(x,y)=>x*y,tip:'Подвой час, не змінюючи швидкість. Шлях теж подвоїться. Нахил прямої показує швидкість.'},
 {name:'Площа',question:'Скільки місця займає клумба?',x:'Ширина, м',y:'Довжина, м',max:12,limit:12,start:[4,6],unit:'м²',formula:'S = a × b',value:(x,y)=>x*y,tip:'Зміни обидві сторони вдвічі. Площа зросте в чотири рази, бо кожен вимір дає свій множник.'},
 {name:'Розчин',question:'Як вода змінює частку солі?',x:'Маса води, г',y:'Маса солі, г',max:200,limit:10,min:40,start:[90,10],unit:'%',formula:'w = 100 × m солі / (m води + m солі)',value:(x,y)=>100*y/(x+y),tip:'Залиш масу солі сталою й додай воду. Загальна маса зростає, а відсоток солі зменшується. Модель передбачає повне розчинення.'}
];
function Lab(){
 React.useEffect(()=>{if(location.hash==='#basic-labs')document.getElementById('basic-labs')?.scrollIntoView()},[]);
 const [i,set]=useState(()=>new URLSearchParams(location.search).get('basic')==='1'?1:0),e=experiments[i],[[x,y],change]=useState(e.start),[sample,save]=useState(null);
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
function MissionMark({id,count}){
 return <div className="ms-mark" aria-hidden="true"><svg viewBox="0 0 88 88">
 <circle cx="44" cy="44" r="39"/><circle className="ms-meter" cx="44" cy="44" r="39" pathLength="3" strokeDasharray="3" strokeDashoffset={3-count} transform="rotate(-90 44 44)"/>
 <g className="ms-emblem">{id==='garden'?<><path d="M44 64V42Q25 45 24 26Q47 26 44 42 M44 51Q44 30 65 30Q66 51 44 51 M32 65Q44 56 56 65"/></>:id==='ride'?<><circle cx="28" cy="52" r="10"/><circle cx="61" cy="52" r="10"/><path d="M28 52L37 36H55L45 52H28 M45 52L33 29H28 M61 52L52 25H61 M31 29H39"/></>:<path d="M44 33Q34 26 22 29V58Q35 54 44 61Q53 54 66 58V29Q54 26 44 33V61 M29 38L37 39 M29 46L37 47 M51 39L59 38 M51 47L59 46"/>}</g>
 </svg>{count===3&&<span className="ms-stars">{Array.from({length:10},(_,i)=><i key={i} style={{'--angle':(i*36)+'deg'}}/>)}</span>}</div>
}
function MissionCard({mission:m,index,grade,done,mark}){
 const count=m.steps.filter((_,j)=>done[index+'-'+j]).length;
 const [answers,setAnswers]=useState(()=>missionAnswers(grade,m.id)),[warning,warn]=useState('');
 const filled=answers.filter(a=>a.trim()).length;
 function update(next){
  setAnswers(next);
  try{
   sessionStorage.setItem('rz:answers:'+grade+':'+m.id,JSON.stringify(next));
   warn('');
  }catch{warn('Не вдалося зберегти записи у вкладці. Скопіюй їх перед виходом.')}
 }
 function transfer(){
  const token=stageMission(grade,m.id);
  if(!token){warn('Відкрий доступ до сховища браузера, щоб перенести відповіді.');return}
  location.href=pageUrl('/community?mode=new&kind=project',grade)+'#'+token
 }
 return <section className={'rz-box ms-card ms-'+m.id+(count===3?' ms-complete':'')}>
  <header><MissionMark id={m.id} count={count}/><div><small role="status">{count===3?'✓ ГОТОВО':'КРОКИ · '+count+' / 3'}</small><h2>{m.name}</h2></div></header>
  {m.steps.map(([title,step,hint],j)=>{
   const id=index+'-'+j;
   return <div key={id} className="ms-step">
    <label><input type="checkbox" checked={!!done[id]} onChange={e=>mark(id,e.target.checked)}/><span>{step}</span></label>
    <details><summary>{answers[j].trim()?'Моя відповідь':'Записати відповідь'}</summary>
     <textarea aria-label={title} rows="3" maxLength="2000" placeholder={hint} value={answers[j]} onChange={e=>update(answers.map((a,i)=>i===j?e.target.value:a))}/>
     <div className="ms-count">{answers[j].length} / 2000</div>
    </details>
   </div>
  })}
  {warning&&<p role="alert">{warning}</p>}
  {count===3&&<p className="ms-help">Заповнено {filled} з 3. У Майстерні можна дописати текст і додати малюнки. Робота не публікується автоматично.</p>}
  <div className="rz-actions">
   {count===3&&<button className="ms-create" disabled={!!warning} onClick={transfer}>{filled?'Перенести відповіді в проєкт':'Створити проєкт за кроками'}</button>}
   {count===3&&!filled&&<a href={pageUrl('/community?mode=new&kind=project',grade)}>Порожній проєкт</a>}
   {m.lab!=null&&<a href={pageUrl('/laboratories?basic='+m.lab,grade)+'#basic-labs'}>До лабораторії</a>}
   {filled>0&&<button type="button" className="ms-clear" onClick={()=>{if(confirm('Очистити записи цієї місії у вкладці? Позначки виконання залишаться.'))update(['','',''])}}>Очистити записи</button>}
  </div>
 </section>
}
function Missions({grade}){
 const key='missions:'+grade,[done,set]=useState(()=>read(key,{})),[error,fail]=useState(false);
 function mark(id,value){const next={...done,[id]:value};set(next);fail(!write(key,next)||!creditMissions(grade,done,next))}
 return <><p className="ms-info">Позначай виконані кроки. За кожну завершену місію отримаєш 15 XP. Відповіді зберігаються в цій вкладці до її закриття. Не вказуй імен, адрес або контактів.</p>
 {missions.map((mission,index)=><MissionCard key={grade+mission.id} {...{mission,index,grade,done,mark}}/>)}
 {error&&<p role="alert">Позначки збережено лише до оновлення сторінки.</p>}</>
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
 {current?<form onSubmit={e=>{e.preventDefault();if(!checked){if(value.trim()){show(true);if(Number(value)===current[1]&&!credit(grade,['daily:'+day+':numbers:'+answers.length]))fail(true)}return}const next=[...answers,Number(value)];set(next);fail(!write(key,{day,answers:next}));input('');show(false)}}>
 <h2>{answers.length+1} / 3 · {current[0]}</h2><label>Відповідь числом<input type="number" required readOnly={checked} value={value} onChange={e=>input(e.target.value)}/></label>
 {checked&&<p role="status">{Number(value)===current[1]?'Правильно!':'Правильна відповідь — '+current[1]+'.'} {current[2]}</p>}
 <button>{checked?(answers.length===2?'Завершити':'Далі →'):'Перевірити'}</button></form>:<><h2>Виконано · {answers.filter((a,i)=>a===tasks[i][1]).length} з 3 правильно</h2>{tasks.map(([q,a,why],i)=><p key={q}>{q} Твоя відповідь — {answers[i]}. Правильна — {a}. {why}</p>)}<p>Завтра з’являться нові вправи.</p><button onClick={()=>{set([]);fail(!write(key,{day,answers:[]}))}}>Потренуватися ще</button></>}
 {error&&<p role="alert">Браузер не зберіг результат.</p>}</section>
}
export default function Practice({grade,kind}){
 return <div className="rz">{kind==='missions'?<Missions grade={grade}/>:kind==='laboratories'?<><React.Suspense fallback={<p role="status">Завантажуємо досліди…</p>}><Science/></React.Suspense><h2 id="basic-labs">Рух, площа й розчини</h2><div className="rz-actions"><a href={pageUrl('/graphs',grade)}>Графіки функцій →</a><a href={pageUrl('/videos',grade)}>Анімовані уроки →</a></div><Lab/><React.Suspense fallback={<p>Завантажуємо графіки…</p>}><Graph grade={grade}/></React.Suspense></>:<><DailyPacks grade={grade}><Daily grade={grade}/></DailyPacks><div className="rz-actions"><a href={pageUrl('/arena',grade)}>Спробувати навчальні змагання →</a></div></>}</div>
}
