import LibraryProject,{levelsFor} from './LibraryProject.jsx';
import {studyToday} from './streak.js';
import React,{useState} from 'react';
import {pageUrl} from './state.js';
import './labs.css';

const levels=[
 ['Сонячна бібліотека',5,8,6],['Зимовий день',3,9,9],['Дах майстерні',4,13,10]
];
function Solar({level,pass}){
 const [title,hours,need,roof]=levels[level];
 const [count,adjust]=useState(2),[kind,choose]=useState(0),[hint,say]=useState('');
 const panels=[[300,4],[500,7]],energy=(i,n)=>panels[i][0]*hours*n/1000;
 const power=energy(kind,count),cost=count*panels[kind][1];
 const best=Math.min(...panels.map(([w,c])=>Math.ceil(need*1000/(w*hours))).map((n,i)=>n<=roof?n*panels[i][1]:Infinity));
 const num=n=>n.toLocaleString('uk-UA');
 function check(){
  if(power<need)return say('Не вистачає ще '+num(need-power)+' кВт·год. Додай панелі або зміни їхню потужність.');
  if(cost>best)return say('Енергії вистачає. Спробуй зняти зайву панель або порівняй вартість з іншим типом.');
  pass('За '+cost+' балів вартості твоя станція дає '+num(power)+' кВт·год. Це найдешевший варіант серед доступних.');
 }
 return <><div className="job-screen">
  <svg viewBox="0 0 560 340" role="img" aria-label={'Станція з '+count+' панелей. Енергія за день '+num(power)+' кВт·год'}>
   <defs><linearGradient id="dawn" x2="0" y2="1"><stop stopColor="#1c4876"/><stop offset="1" stopColor="#ecad92"/></linearGradient>
   <linearGradient id="silicon" x2="1" y2="1"><stop stopColor="#457dcb"/><stop offset="1" stopColor="#162c66"/></linearGradient></defs>
   <rect width="560" height="340" fill="url(#dawn)"/>
   <circle cx="418" cy="82" r="80" fill="#ffdc9033"/><circle cx="418" cy="82" r="53" fill="#ffdf8e66"/><circle cx="418" cy="82" r="37" fill="#fff0ae"/>
   <path d="M0 154L90 62l96 82 70-58 70 60 54-36 60 23 72-49 48 48V340H0Z" fill="#59648a"/>
   <path d="M0 194L109 125l99 31 93-25 151 42 108-40V340H0Z" fill="#253e60"/>
   <path d="M0 214L560 181V340H0Z" fill="#163047"/>
   {[0,1].map(row=><g key={row} transform={'translate('+(54-row*23)+' '+(147+row*82)+') skewX(-16)'}>
    {Array.from({length:5},(_,i)=>{const n=row*5+i;if(n>=roof)return null;
    return <g key={n} transform={'translate('+i*97+' 0)'}>
     <rect y="5" width="90" height="72" rx="3" fill="#0f1d35"/>
     <rect width="90" height="72" rx="3" fill={n<count?'url(#silicon)':'#1b334e'} stroke={n<count?kind?'#ffde94':'#a4ecff':'#6c8da4'} strokeWidth="3" strokeDasharray={n<count?'':'6 4'}/>
     {n<count&&<path stroke="#bbdefc88" strokeWidth="1.5" d="M0 24H90 M0 48H90 M18 0V72 M36 0V72 M54 0V72 M72 0V72"/>}
    </g>})}
   </g>)}
   <text x="24" y="41" fill="white" fontWeight="700" fontSize="24">{hours} год сонця</text>
  </svg>
  <div className="job-stats"><span>Енергія<b>{num(power)} / {need} кВт·год</b></span><span>Вартість<b>{cost} балів</b></span></div>
 </div><div className="job-desk"><h2>{title}</h2>
 <p>Дай школі щонайменше {need} кВт·год за день за найменшу вартість. На даху є {roof} місць. Обери один тип панелей.</p>
 <div className="job-picks">{panels.map(([w,c],i)=><button key={w} aria-pressed={kind===i} onClick={()=>{choose(i);say('')}}>{w} Вт · {c} {i?'балів':'бали'}</button>)}</div>
 <label>Панелей на даху · {count}<input type="range" min={1} max={roof} value={count} onChange={e=>{adjust(+e.target.value);say('')}}/></label>
 <p className="job-note">У спрощеній моделі без втрат енергія дорівнює потужності в кВт, помноженій на час. Маємо {num(panels[kind][0]/1000)} × {count} × {hours} = {num(power)} кВт·год.</p>
 <Check hint={hint} onClick={check}/></div></>
}

const stops=[
 [[0,2],[4,2],[1,0],[3,0]],
 [[0,0],[5,2],[2,1],[1,3],[4,0]],
 [[2,1],[5,3],[0,2],[3,0],[5,0],[2,3]]
];
const names=['Склад','Музей','Школа','Кінотеатр','Парк','Бібліотека'];
function distance([x,y],[a,b]){return Math.abs(x-a)+Math.abs(y-b)}
function shortest(pts,at,left){
 return left.length?Math.min(...left.map(i=>distance(pts[at],pts[i])+shortest(pts,i,left.filter(j=>j!==i)))):distance(pts[at],pts[0]);
}
function Delivery({level,pass}){
 const pts=stops[level],ids=pts.map((_,i)=>i).slice(1),best=shortest(pts,0,ids);
 const [path,move]=useState([0]),[msg,tell]=useState('');
 const full=path.length===pts.length,route=full?[...path,0]:path;
 const length=route.slice(1).reduce((sum,n,i)=>sum+distance(pts[n],pts[route[i]]),0);
 const xy=([x,y])=>[52+91*x,45+82*y];
 function change(next){move(next);tell('')}
 function add(i){if(i&&!path.includes(i))change([...path,i])}
 function check(){
  if(!full)return tell('Потрібно відвідати ще '+(pts.length-path.length)+' зуп. Після останньої ти автоматично повернешся на склад.');
  if(length>best)return tell('Можна скоротити шлях ще на '+(length-best)*100+' м. Перевір, де доводиться їхати назад.');
  pass('Найкоротше коло — '+length*100+' м. Інший порядок теж може дати таку саму довжину.');
 }
 return <><div className="job-screen">
 <svg viewBox="0 0 560 336" role="img" aria-label={'Схема кварталів. '+route.map(i=>names[i]).join(' → ')}>
 <rect width="560" height="336" fill="#263b52"/>
 {Array.from({length:15},(_,n)=><g key={n} transform={'translate('+(62+n%5*91)+' '+(55+Math.floor(n/5)*82)+')'}>
  <rect width="71" height="62" rx="9" fill={n%4===0?'#22594f':'#14283f'}/>
  {n%4===0?<><circle cx="23" cy="30" r="14" fill="#348674"/><circle cx="46" cy="40" r="11" fill="#4ba28c"/></>:<path d="M10 10H62V26H10ZM10 34H34V52H10ZM42 34H62V52H42Z" fill="#334c6a"/>}
 </g>)}
 {route.slice(1).map((i,k)=>{const [x,y]=xy(pts[route[k]]),[a,b]=xy(pts[i]);return <path key={k} d={'M'+x+' '+y+'H'+a+'V'+b} fill="none" stroke="#7bf5d1" strokeWidth="6" strokeLinejoin="round"/>})}
 {pts.map((p,i)=>{const [x,y]=xy(p);return <g key={i} transform={'translate('+x+' '+y+')'} onClick={()=>add(i)} style={{cursor:i&&!path.includes(i)?'pointer':'default'}}>
 <circle r="21" fill={i===0?'#ffd18c':path.includes(i)?'#7deed2':'#d0bdff'} stroke="#172740" strokeWidth="3"/>
 <text fontWeight="800" fontSize="20" y="7" textAnchor="middle" fill="#102337">{i||'С'}</text></g>})}
 </svg><div className="job-stats"><span>Пройдено<b>{length*100} м</b></span><span>Одна ділянка<b>100 м</b></span></div>
 </div><div className="job-desk"><h2>Доставка книжок</h2>
 <p>Зі складу «С» відвідай усі адреси найкоротшим шляхом. Рухайся вулицями по сітці. Повернення на склад автоматичне.</p>
 <div className="job-picks">{ids.map(i=><button key={i} disabled={path.includes(i)} onClick={()=>add(i)}>{i} · {names[i]}</button>)}</div>
 <p className="job-note">{route.map(i=>names[i]).join(' → ')}</p>
 <div className="job-picks"><button disabled={path.length===1} onClick={()=>change(path.slice(0,-1))}>↶ Назад</button><button onClick={()=>change([0])}>Очистити</button></div>
 <Check hint={msg} onClick={check}/></div></>
}
const palettes=[['#182339','Ніч'],['#fff4d5','Пісок'],['#5e489f','Ірис'],['#86edd2','М’ята'],['#8390a6','Сталь'],['#ffffff','Сніг']];
function light(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
 return r*.2126+g*.7152+b*.0722;
}
function Design({level,pass}){
 const [title,bg,minimum,size]=[['Ніч у музеї',0,7,18],['Книжковий клуб',1,6,20],['День науки',2,5,22]][level];
 const [ink,pick]=useState(4),[font,change]=useState(16),[hint,msg]=useState('');
 const [background,color]=[palettes[bg][0],palettes[ink][0]];
 const a=light(background),b=light(color),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 function check(){
  if(ratio<minimum)return msg('Бракує контрасту. Спробуй '+(a>.5?'темніший':'світліший')+' відтінок тексту.');
  if(font<size)return msg('Колір підійшов. Збільш розмір тексту ще на '+(size-font)+' пкс.');
  pass('Текст відповідає вимогам замовлення. Зверни увагу, що від зміни розміру літер сам коефіцієнт контрасту не змінюється.');
 }
 return <><div className="job-screen">
 <div className="job-poster" style={{background,color}}>
 <svg viewBox="0 0 340 150" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
 {Array.from({length:10},(_,n)=><ellipse key={n} cx="170" cy="75" rx="83" ry="31" transform={'rotate('+(n*14-62)+' 170 75)'} opacity={.35+n*.06}/>)}
 <circle cx="170" cy="75" r="13" fill="currentColor"/><path d="M30 25V47M19 36H41M290 95V129M273 112H307"/>
 </svg><b style={{fontSize:font*1.45}}>{title}</b><span style={{fontSize:font}}>Субота · 12:00<br/>Шкільна зала · Вхід вільний</span>
 </div><div className="job-stats"><span>Контраст<b>{ratio.toFixed(2).replace('.',',')} : 1</b></span><span>Текст<b>{font} пкс</b></span></div></div>
 <div className="job-desk"><h2>Афіша події</h2>
 <p>Фон уже погоджено. Обери колір і розмір написів. Організатори просять контраст від {minimum} : 1 і основний текст від {size} пкс.</p>
 <div className="job-picks">{palettes.map(([c,title],i)=><button key={i} aria-pressed={ink===i} onClick={()=>{pick(i);msg('')}}><i style={{background:c}}/>{title}</button>)}</div>
 <label>Розмір тексту · {font} пкс<input type="range" min="14" max="28" value={font} onChange={e=>{change(+e.target.value);msg('')}}/></label>
 <p className="job-note">Що більша різниця в яскравості фону й тексту, то вищий коефіцієнт контрасту. Значення 1 : 1 означає однакову яскравість.</p>
 <Check hint={hint} onClick={check}/></div></>
}

const clubs=['Шахи','Театр','Роботи','Футбол'];
const stats=[
 [[30,21],[50,30],[20,18],[40,32]],
 [[40,32],[25,18],[60,45],[50,38]],
 [[24,12],[30,24],[40,20],[20,19]]
];
function Analyst({level,pass}){
 const [mode,setMode]=useState(0),[choice,pick]=useState(-1),[hint,tell]=useState('');
 const data=stats[level],metric=([all,done])=>[done,100*done/all,all-done];
 const wanted=[1,2,0][level],labels=['Завершили','Частка, %','Не завершили'];
 const values=data.map(row=>metric(row)[mode]),max=Math.max(...values,1);
 const targets=data.map(row=>metric(row)[wanted]),right=targets.indexOf(Math.max(...targets));
 function check(){
  if(mode!==wanted)return tell('Спочатку зміни показник на діаграмі. Перечитай, що саме потрібно порівняти.');
  if(choice!==right)return tell('Поглянь на найдовшу смужку й вибери відповідний гурток.');
  pass('Гурток «'+clubs[right]+'» має найбільший показник — '+targets[right]+(wanted===1?' %.':'.')+' Різні показники можуть давати різних лідерів.');
 }
 return <><div className="job-screen"><div className="job-chart">
 <small>{labels[mode].toUpperCase()}</small>
 {clubs.map((name,i)=><div key={name}><span>{name} · {data[i][1]} із {data[i][0]}</span><strong>{values[i]}{mode===1?' %':''}</strong><div><i style={{width:values[i]/max*100+'%'}}/></div></div>)}
 </div></div><div className="job-desk"><h2>Гуртки школи</h2>
 <p>На діаграмі підписано, скільки учасників завершили курс із тих, хто почав. {['Де найбільший відсоток тих, хто дійшов до кінця?','Де найбільше учасників не завершили курс?','Де найбільше учасників завершили курс?'][level]}</p>
 <label>Показник діаграми<select value={mode} onChange={e=>{setMode(+e.target.value);tell('')}}>{labels.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label>
 <div className="job-picks">{clubs.map((name,i)=><button key={i} aria-pressed={choice===i} onClick={()=>{pick(i);tell('')}}>{name}</button>)}</div>
 <p className="job-note">Щоб порівняти частки, поділи кількість випускників на початкову кількість учасників і помнож на 100.</p>
 <Check hint={hint} onClick={check}/></div></>
}

function Check({hint,onClick}){
 return <><button className="learn-main" onClick={onClick}>Перевірити рішення →</button><div className="job-hint" role="status">{hint}</div></>
}
function Architect({level,pass}){
 const [w,width]=useState(3),[h,height]=useState(3),[hint,say]=useState('');
 const [area,length,name]=[[24,20,'Читальна зала'],[35,24,'Майстерня'],[48,28,'Музична студія']][level];
 const check=()=>w*h!==area?say('Спочатку знайди пари чисел із добутком '+area+'.'):2*(w+h)!==length?say('Площа підходить. Перевір суму довжин чотирьох стін.'):pass(w+' × '+h+' = '+area+' м². Довжина стін — '+length+' м.');
 return <><div className="job-screen">
 <svg viewBox="0 0 360 320" role="img" aria-label={'План кімнати '+w+' на '+h+' метрів'}>
 <defs><pattern id="floorGrid" width="25" height="25" patternUnits="userSpaceOnUse"><rect width="25" height="25" stroke="#8db4e2" fill="#21508a"/></pattern></defs>
 <g transform={'translate('+(180-w*12.5)+' '+(160-h*12.5)+')'}>
 <rect width={25*w} height={25*h} fill="url(#floorGrid)" stroke="#89f9d4" strokeWidth="6"/>
 <path stroke="#21508a" strokeWidth="8" d="M21 0h28"/><path d="M20 0V28A28 28 0 0 0 48 0" fill="none" stroke="white"/>
 <g fill="white" fontSize="16" textAnchor="middle"><text x={12.5*w} y="-12">{w} м</text><text x={-25} y={12.5*h}>{h} м</text></g></g></svg>
 <div className="job-stats"><span>Площа<b>{w*h} м²</b></span><span>Периметр<b>{2*(w+h)} м</b></span></div>
 </div><div className="job-desk"><h2>{name}</h2><p>Спроєктуй прямокутну кімнату площею {area} м² і периметром {length} м. Одна клітинка — квадратний метр.</p>
 {[[w,width,'Ширина'],[h,height,'Довжина']].map(([v,set,label])=><label key={label}>{label} · {v} м<input type="range" min="3" max="10" value={v} onChange={e=>{set(+e.target.value);say('')}}/></label>)}
 <Check hint={hint} onClick={check}/></div></>
}
function Programmer({level,pass}){
 const [code,write]=useState([]),[hint,say]=useState('');
 const wall=[[6,11,18],[1,6,11,12,23],[5,6,7,13,16,17,18]][level];
 const moves=[['↑',-5],['→',1],['↓',5],['←',-1]];
 const path=[0];let problem='';
 for(const i of code){
  const at=path.at(-1),n=at+moves[i][1];
  if(n<0||n>=25||Math.abs(n%5-at%5)>1||wall.includes(n)){problem='Команда '+path.length+' веде в перешкоду або за межі поля.';break}
  path.push(n);
 }
 function edit(next){write(next);say('')}
 return <><div className="job-screen"><svg viewBox="0 0 300 300" role="img" aria-label={'Маршрут від верхнього лівого кута до нижнього правого. Номери перешкод від 1 до 25 по рядках — '+wall.map(n=>n+1).join(', ')}>
 {Array.from({length:25},(_,i)=><rect key={i} x={i%5*60+3} y={Math.floor(i/5)*60+3} rx="10" width="54" height="54" fill={wall.includes(i)?'#985165':i===24?'#ffc674':'#214066'}/>)}
 <polyline points={path.map(n=>(30+n%5*60)+','+(30+Math.floor(n/5)*60)).join(' ')} fill="none" stroke="#73efcf" strokeWidth="6" strokeLinejoin="round"/>
 <circle cx={path.at(-1)%5*60+30} cy={Math.floor(path.at(-1)/5)*60+30} r="16" fill="white" stroke="#53dbd5" strokeWidth="6"/></svg>
 </div><div className="job-desk"><h2>Маршрут робота</h2><p>Доведи робота до жовтої клітинки. Червоні блоки перекриті. Склади програму з 8 команд.</p>
 <div className="job-picks">{moves.map(([icon],i)=><button key={icon} aria-label={['Вгору','Праворуч','Вниз','Ліворуч'][i]} disabled={code.length>=8||!!problem} onClick={()=>edit([...code,i])}>{icon}</button>)}</div>
 <p aria-live="polite">{code.map(i=>moves[i][0]).join(' ')} · {code.length}/8 {problem}</p>
 <div className="job-picks"><button onClick={()=>edit(code.slice(0,-1))}>Скасувати крок</button><button onClick={()=>edit([])}>Очистити</button></div>
 <Check hint={hint} onClick={()=>!problem&&path.at(-1)===24?pass('Алгоритм досяг мети за 8 кроків.'):say(problem||'До фінішу треба зміститися на чотири клітинки праворуч і чотири вниз.')}/></div></>
}
const jobs={
 architecture:['Архітектор','Архітектура',Architect,'M2 11 12 2l10 9M5 9v12h14V9M10 21v-8h4v8'],
 programming:['Програміст','Алгоритми',Programmer,'M7 6l-5 6 5 6m10-12 5 6-5 6m-3-15-4 18'],
 engineering:['Інженер з енергетики','Енергія',Solar,'M14 2 4 14h7l-1 8 10-13h-7Z'],
 logistics:['Логіст','Маршрути',Delivery,'M3 4h6v6H3z M15 14h6v6h-6z M9 7h8v4 M15 17H6v-4'],
 design:['UX-дизайнер','Дизайн',Design,'M3 3h18v18H3z M3 9h18 M10 9v12 M6 6h1'],
 digital:['Аналітик даних','Дані',Analyst,'M3 2v19h19 M8 16v-5 M13 16V4 M18 16V8']
};
export default function Simulators({grade}){
 const raw=new URLSearchParams(location.search).get('job'),key='rz:sim1:'+grade;
 const [job,select]=useState(Object.hasOwn(jobs,raw)?raw:'engineering');
 const [done,set]=useState(()=>{try{const a=JSON.parse(localStorage.getItem(key));return Array.isArray(a)?a:[]}catch{return []}});
 const [level,go]=useState(()=>{const n=Number(new URLSearchParams(location.search).get("level"))-1;return levelsFor(job).includes(n)?n:0}),[result,tell]=useState(''),[error,warn]=useState(false);
 const [name,,Task]=jobs[job],levels=levelsFor(job),more=level<levels.length-1;
 function choose(k,n){
  go(n);select(k);tell('');
  history.replaceState(null,'',pageUrl('/simulators?job='+k+'&level='+(n+1),grade));
 }
 function pass(message){
  studyToday();
  const next=Array.from(new Set([...done,job+level]));
  set(next);tell(message);try{localStorage.setItem(key,JSON.stringify(next))}catch{warn(true)}
 }
 const ids=['architecture','programming','engineering','design','logistics','digital'],next=ids[(ids.indexOf(job)+1)%ids.length];
 return <section className="learn job">
 <header><div><small>ПРОФОРІЄНТАЦІЯ</small><h1>Симулятори професій</h1></div><a href={pageUrl('/career-guide',grade)}>Тест інтересів ↗</a></header>
 <nav className="job-list" aria-label="Професії">{ids.map(k=><button key={k} aria-pressed={job===k} onClick={()=>choose(k,0)}>
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={jobs[k][3]}/></svg>
 <span>{jobs[k][0]}<small>{levelsFor(k).filter(n=>done.includes(k+n)).length} з {levelsFor(k).length} виконано</small></span></button>)}</nav>
 <div className="job-level"><h2>{name}</h2><div className="job-picks">{levels.map(i=><button key={i} aria-pressed={level===i} onClick={()=>choose(job,i)}>{i===3?"Проєкт":"Задача "+(i+1)}{done.includes(job+i)&&' ✓'}</button>)}</div></div>
 <div key={job+level} className="job-grid" onClickCapture={e=>{if(result&&!e.target.closest('.job-success')&&e.target.closest('button,svg'))tell('')}} onChangeCapture={()=>result&&tell('')}>{level===3?<LibraryProject job={job} pass={pass}/>:<Task level={level} pass={pass}/>}
 {result&&<div className="job-success" role="status"><div><strong>Задачу виконано ✓</strong><p>{result}</p></div>
 <button className="learn-main" onClick={()=>more?choose(job,level+1):choose(next,0)}>{more?(level===2?'До проєкту →':'Наступна задача →'):'Далі · '+jobs[next][0]+' →'}</button></div>}</div>
 <p className="learn-foot">{error?'Браузер не зберіг результат.':'Виконані задачі зберігаються в цьому браузері.'} Умови й дані навчальні.</p>
 </section>
}
