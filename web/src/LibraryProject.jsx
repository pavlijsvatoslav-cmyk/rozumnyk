import React,{useState} from 'react';

const briefs={
 architecture:['План бібліотеки','Поділи приміщення 10 × 6 м на читальну залу площею 36 м² і майстерню площею 24 м². Посунь перегородку.'],
 programming:['Лічильник місць','У залі 12 місць. Налаштуй умову, за якої можна впустити ще одного читача. Перевір граничні випадки.'],
 engineering:['Вечірнє освітлення','Для 12 місць потрібно щонайменше 6 ламп по 10 Вт. Підбери найменший запас енергії на 4 години роботи. Втрати не враховуємо.'],
 design:['Бронювання з телефона','Зроби екран для читачів. На кнопці має бути зрозуміло, що бронюють. Висота кнопки за завданням від 48 пікселів. Розмісти її одразу після кількості вільних місць.']
};
export function levelsFor(job){return Object.hasOwn(briefs,job)?[0,1,2,3]:[0,1,2]}
function Picks({label,options,value,set}){
 return <div role="group" aria-label={label}>{label}<div className="job-picks">{options.map(v=><button key={v} aria-pressed={value===v} onClick={()=>set(v)}>{v}</button>)}</div></div>
}
function Range({label,value,set,min,max,step=1,suffix}){
 return <label>{label} · {value} {suffix}<input aria-label={label} type="range" {...{min,max,step,value}} onChange={e=>set(Number(e.target.value))}/></label>
}
export default function LibraryProject({job,pass}){
 const [a,setA]=useState({architecture:4,programming:10,engineering:4,design:36}[job]);
 const [b,setB]=useState({programming:'≤',engineering:180,design:'Далі'}[job]);
 const [top,place]=useState(false),[hint,say]=useState('');
 const [title,task]=briefs[job];
 let screen,inputs,problem,feedback;
 if(job==='architecture'){
  const width=a*40;
  screen=<svg viewBox="0 0 460 320" role="img" aria-label={'Зала '+a*6+' м² і майстерня '+(10-a)*6+' м²'}>
   <defs><pattern id="square-meter" patternUnits="userSpaceOnUse" width="40" height="40"><path d="M0 40V0H40" stroke="#dbffff" strokeOpacity=".5" strokeWidth="2" fill="none"/></pattern></defs>
   <g transform="translate(30 40)"><rect width={width} height="240" fill="#175b69"/><rect x={width} width={400-width} height="240" fill="#493983"/>
   <rect width="400" height="240" fill="url(#square-meter)" stroke="#fff" strokeWidth="4"/>
   <path d={'M'+width+' 0v240'} stroke="#ffce90" strokeWidth="8"/>
   {Array.from({length:10},(_,i)=><g key={i} fill={i<a?'#91ead8':'#d6beff'}><rect x={i*40+7} y="15" width="26" height="17" rx="4"/><rect x={i*40+7} y="204" width="26" height="17" rx="4"/></g>)}
   <g fill="#fff" fontSize="23" textAnchor="middle" fontWeight="700">
    <text x={width/2} y="-12">{a} м</text><text x={200+width/2} y="-12">{10-a} м</text>
    <text x={width/2} y="128">{6*a} м²</text><text x={200+width/2} y="128">{6*(10-a)} м²</text>
   </g></g>
  </svg>;
  inputs=<Range label="Ширина зали" value={a} set={setA} min={2} max={8} suffix="м"/>;
  problem=a!==6&&'Глибина обох кімнат 6 м. Поділи площу зали на 6, щоб отримати ширину.';
  feedback='Зала займає 6 × 6 м, а майстерня 4 × 6 м. Усі 60 м² розподілено.';
 }else if(job==='programming'){
  const rows=Array.from({length:13},(_,i)=>i).map(n=>[n,b==='<'?n<a:b==='≤'?n<=a:n>a]);
  const wrong=rows.find(([n,ok])=>ok!==(n<12));
  screen=<div className="lib-preview"><code>if (читачів {b} {a})</code>
   {rows.filter(([n])=>[0,10,11,12].includes(n)).map(([n,ok])=><div key={n} className="lib-row"><span>{n} / 12</span><strong>{ok?'Впустити':'Зачекати'}</strong></div>)}</div>;
  inputs=<><Picks label="Порівняння" options={['<','≤','>']} value={b} set={setB}/><Range label="Межа" min={8} max={13} value={a} set={setA}/></>;
  problem=wrong&&'Перевір випадок, коли зайнято '+wrong[0]+' місць. '+(wrong[1]?'Вільних місць немає.':'Ще є вільне місце.');
  feedback='Усі 13 перевірок пройдено. Умови «менше ніж 12» і «не більше ніж 11» тут рівнозначні.';
 }else if(job==='engineering'){
  const need=a*40;
  screen=<div className="lib-preview">
   <svg viewBox="0 0 400 180" aria-label={'Ламп увімкнено '+a} role="img">{Array.from({length:8},(_,i)=><g key={i} transform={'translate('+(50+i%4*100)+' '+(38+Math.floor(i/4)*85)+')'}>
    <circle r="34" fill={i<a?'#ffdf7333':'#263554'}/><circle r="22" fill={i<a?'#ffdb7f':'#445679'}/><path stroke="#a6bada" strokeWidth="7" d="M-11 23h22M-8 32H8"/></g>)}</svg>
   <div className="lib-row">Потрібно <strong>{need} Вт·год</strong></div>
   <div className="lib-row">У запасі <strong>{b} Вт·год</strong></div></div>;
  inputs=<><Range label="Лампи" min={3} max={8} value={a} set={setA}/><Range label="Запас" min={120} max={360} step={20} value={b} set={setB} suffix="Вт·год"/></>;
  problem=a<6?'Потрібно хоча б 6 ламп.':b<need?'Помнож потужність усіх ламп на 4 години.':b>240?'Спробуй менший запас та мінімальну кількість ламп.':'';
  feedback='6 ламп × 10 Вт × 4 год = 240 Вт·год. Більше ламп потребуватиме більшого запасу.';
 }else{
  const cta=<div className="lib-cta" style={{minHeight:a}}>{b}</div>;
  screen=<div className="lib-preview lib-phone"><small>ЧИТАЛЬНА ЗАЛА</small><h3>3 вільні місця</h3>{top&&cta}<hr/><p>Сьогодні до 18:00<br/>Другий поверх</p>{!top&&cta}</div>;
  inputs=<><Picks label="Напис" options={['Далі','Забронювати місце','ОК']} value={b} set={setB}/>
   <Picks label="Розміщення" options={['Після розкладу','Після кількості місць']} value={top?'Після кількості місць':'Після розкладу'} set={v=>place(v==='Після кількості місць')}/>
   <Range label="Висота кнопки" min={32} max={64} step={4} suffix="пікс." value={a} set={setA}/></>;
  problem=b!=='Забронювати місце'?'Назви дію та її об’єкт.':!top?'Перенеси кнопку ближче до числа вільних місць.':a<48?'Збільш висоту, щоб у кнопку було легше влучити пальцем.':'';
  feedback='Читач бачить доступні місця та дію поруч, а кнопка достатньо велика за умовами макета.';
 }
 return <><div className="job-screen">{screen}</div><div className="job-desk" onChange={()=>say('')} onClickCapture={e=>{if(e.target.closest('.job-picks'))say('')}}>
 <small>ПРОЄКТ · БІБЛІОТЕКА</small><h2>{title}</h2><p>{task}</p>{inputs}
 <button className="learn-main" onClick={()=>problem?say(problem):pass(feedback)}>Перевірити рішення →</button>
 <div className="job-hint" role="status">{hint}</div></div></>
}
