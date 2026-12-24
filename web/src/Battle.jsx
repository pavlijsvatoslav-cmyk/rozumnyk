import React,{useRef,useState} from 'react';
import {rounds} from './rounds.js';
import {studyToday} from './streak.js';
import {categories,updateProfile} from './universe.js';
import {pageUrl} from './state.js';
import Explain from './Explain.jsx';
import './battle.css';

// In each row the answer precedes the alternatives. Shuffle a copy for each round.
const words=[
 ['У якому слові потрібен апостроф?','п…ять','св…ято','моркв…яний','Після губного п перед я в слові «п’ять» пишемо апостроф.'],
 ['Яке слово називає ознаку предмета?','сонячний','сонце','сяяти','Прикметник відповідає на питання «який?».'],
 ['У якому рядку антоніми?','день і ніч','хата й оселя','великий і чималий','Антоніми мають протилежні значення.'],
 ['У якому слові три склади?','веселка','дощ','місяць','Ве-сел-ка. Три голосні звуки утворюють три склади.'],
 ['Обери правильне звертання до Олени.','Олено!','Олена!','Олені!','У звертанні вживаємо кличний відмінок.'],
 ['Знайди прислівник.','стрімко','стрімкий','стрімкість','Слово «стрімко» вказує на спосіб дії.'],
 ['Яке речення питальне?','Куди пливе човен?','Біжи швидше!','Човен біля берега.','Слово «куди» допомагає запитати про напрям руху.'],
 ['Що означає «байдики бити»?','Ледарювати','Поспішати','Сперечатися','Цей фразеологізм означає нічого не робити.'],
 ['Обери підмет у реченні «За лісом встає сонце».','сонце','лісом','встає','Запитай «Що встає?». Відповідь називає підмет.'],
 ['Яке слово є числівником?','сьомий','сімка','усемеро','«Сьомий» позначає порядок під час лічби.']
];
const earth=[
 ['Яка планета найближча до Сонця?','Меркурій','Марс','Венера','Меркурій має найменшу орбіту серед планет Сонячної системи.'],
 ['Що перетворює водяну пару на краплини?','Конденсація','Випаровування','Плавлення','Під час охолодження пара може переходити в рідину.'],
 ['Чому на Землі змінюються день і ніч?','Земля обертається навколо осі','Змінюються фази Місяця','Сонце час від часу згасає','Земля повертається до Сонця різними боками.'],
 ['Який газ рослини поглинають під час фотосинтезу?','Вуглекислий газ','Гелій','Водень','Вуглець із цього газу входить до складу утворених цукрів.'],
 ['Де звук не поширюється?','У вакуумі','У воді','У сталі','Для поширення механічних звукових хвиль потрібне середовище.'],
 ['Чим вимірюють атмосферний тиск?','Барометром','Компасом','Термометром','Барометр реагує на зміни тиску повітря.'],
 ['Який океан має найбільшу площу?','Тихий','Індійський','Атлантичний','Тихий океан простягається між Азією, Австралією та Америками.'],
 ['Що з цього є відновлюваним джерелом енергії?','Вітер','Вугілля','Нафта','Повітряні потоки відновлюються завдяки нерівномірному нагріванню Землі.'],
 ['Яка тварина вигодовує малят молоком?','Дельфін','Акула','Форель','Дельфін належить до ссавців.'],
 ['Що утримує Місяць на орбіті Землі?','Земне тяжіння','Вітер','Тиск хмар','Сила тяжіння постійно змінює напрям руху Місяця.']
];
// A versioned seed makes the same six questions available without storing a room or identity.
function invite(grade){
 const parts=/^#duel=1\.(5|6|7|8|9|10|11)\.(math|earth|words)\.([1-9]\d{5})\.([0-6])$/.exec(location.hash);
 return parts&&Number(parts[1])===grade?{kind:parts[2],seed:Number(parts[3]),score:Number(parts[4])}:null;
}
function race(grade,kind,target,challenge){
 const seed=challenge?.seed??Math.floor(Math.random()*900000)+100000;
 let value=seed;
 function shuffle(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){
   value=(Math.imul(value,1664525)+1013904223)>>>0;
   const j=Math.floor(value/4294967296*(i+1));
   [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
 }
 const bank=kind==='math'?rounds(grade,seed):shuffle(kind==='words'?words:earth).slice(0,6).map(([question,answer,a,b,why])=>({question,answer,why,options:shuffle([answer,a,b])}));
 return {seed,bank,opponent:shuffle([0,1,2,3,4,5]).slice(0,target)};
}

function ShareRound({kind,grade,seed,points}){
 const [message,tell]=useState('');
 const link=location.origin+'/battle?grade='+grade+'#duel=1.'+grade+'.'+kind+'.'+seed+'.'+points;
 async function copy(){
  try{await navigator.clipboard.writeText(link);tell('Скопійовано. Надішли посилання другові.')}
  catch{tell('Виділи посилання нижче й скопіюй вручну.')}
 }
 return <div className="duel-share">
  <h3>Кинь виклик другу</h3>
  <p>За посиланням можна пройти ті самі запитання й порівняти бали. У ньому є клас, предмет, номер набору й твій результат. Імені та відповідей немає.</p>
  <div><input readOnly value={link} aria-label="Посилання на виклик" onFocus={e=>e.target.select()}/><button onClick={copy}>Скопіювати виклик</button></div>
  <span role="status">{message}</span>
 </div>
}

function Retry({rows,close}){
 const [queue,change]=useState(rows);
 const [choice,pick]=useState(null);
 const q=queue[0];
 function next(){
  const other=queue.slice(1);
  change(choice===q.answer?other:[...other,q]);pick(null);
 }
 return <div className="duel-retry">
  <small>ПОВТОРЕННЯ · ЗАЛИШИЛОСЯ {queue.length} З {rows.length}</small>
  {q?<><h2>{q.question}</h2>
   <div className="duel-row">{q.options.map(a=><button key={a} disabled={choice!==null} data-result={choice===null?'':a===q.answer?'yes':choice===a?'no':''} onClick={()=>pick(a)}>{a}</button>)}</div>
   {choice!==null&&<><p role="status">{choice===q.answer?'Правильно!':'Спробуєш ще раз. Відповідь — '+q.answer+'.'} {q.why}</p>
    <button className="uv-primary" onClick={next}>Далі →</button></>}</>:<><h2>Тепер усе правильно!</h2><p>Усі складні запитання пройдено. Початковий рахунок битви зберігся.</p></>}
  <button onClick={close}>До результату</button>
 </div>
}
function LaunchArt(){
 return <svg viewBox="0 0 400 340" className="duel-art" aria-hidden="true">
  <defs>
   <radialGradient id="duelSun" cx=".28" cy=".18" r=".86"><stop stopColor="#ffeaba"/><stop offset=".36" stopColor="#ff986c"/><stop offset=".75" stopColor="#ac577f"/><stop offset="1" stopColor="#4d3269"/></radialGradient>
   <linearGradient id="duelHull" x2="0" y2="1"><stop stopColor="#fff"/><stop offset=".48" stopColor="#e1f1ff"/><stop offset=".5" stopColor="#7890cb"/><stop offset="1" stopColor="#41558c"/></linearGradient>
   <linearGradient id="boost"><stop stopColor="#83eefa" stopOpacity="0"/><stop offset="1" stopColor="#adffff"/></linearGradient>
   <g id="duelShip">
    <path d="M-198 5L-40-9H0V12H-50Z" fill="url(#boost)"/>
    <path d="M-24-16L-51-43Q-13-47 19-13V16Q-14 44-51 44L-24 16" fill="currentColor"/>
    <path d="M-32-15Q22-41 70 0Q24 42-32 15Z" fill="url(#duelHull)"/>
    <path d="M44-16Q58-11 70 0Q58 11 44 16Q36 0 44-16" fill="currentColor"/>
    <circle cx="14" r="15" fill="#273969" stroke="#fff" strokeWidth="3"/>
    <circle cx="14" r="9" fill="#64dbea"/><path d="M11-6L7-2" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
    <rect x="-40" y="-16" width="11" height="32" rx="4" fill="#485281"/>
    <path d="M-15-3Q-28-11-70 0Q-22 11-15 3" fill="currentColor"/>
   </g>
  </defs>
  {Array.from({length:40},(_,i)=><circle key={i} cx={12+i*113%360} cy={20+i*i*17%296} r={i%3?.94:2} fill="#adcbff"/>)}
  <g transform="translate(247 139) rotate(-23)">
   <ellipse rx="135" ry="34" fill="none" stroke="#dea2ff" opacity=".65" strokeWidth="9"/>
   <circle r="82" fill="url(#duelSun)"/>
   <path d="M-135 0A135 34 0 0 0 135 0" fill="none" stroke="#ffcebe" strokeWidth="9"/>
   <path d="M-149 0A149 44 0 0 0 149 0" fill="none" stroke="#d7aaff" strokeWidth="2"/>
  </g>
  <g transform="translate(121 123) rotate(-34) scale(.69)" color="#ff8b63"><use href="#duelShip"/></g>
  <g transform="translate(212 222) rotate(-31) scale(1.2)" color="#52f3ce"><use href="#duelShip"/></g>
  <path d="M324 227l4 14 14 4-14 4-4 14-4-14-14-4 14-4ZM74 51l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="#ffdf98"/>
 </svg>
}
function Track({name,score}){
 return <div className="duel-track"><strong>{name} · {score}</strong><div>
  <svg viewBox="0 0 48 31" style={{left:score*100/6+'%'}} aria-hidden="true"><path fill="currentColor" d="M10 16 3 0l27 7 17 9-17 8L3 31Z"/><path fill="#071630" d="M16 16 4 6l30 10L4 25Z"/><circle fill="white" cx="27" cy="15.5" r="3"/></svg>
 </div></div>
}
export default function Battle({grade}){
 const [challenge,accept]=useState(()=>invite(grade)),[retry,repeat]=useState(false);
 const [kind,choose]=useState(challenge?.kind||'math'),[target,level]=useState(3),[game,set]=useState(null);
 const [answers,save]=useState([]),[notice,say]=useState(''),[index,step]=useState(0);
 const focus=useRef(null);
 const points=game&&answers.filter((a,i)=>a===game.bank[i].answer).length;
 const bot=challenge?.score??(game?.opponent.filter(i=>i<answers.length).length||0);
 const wrong=game?.bank.filter((row,i)=>row.answer!==answers[i]);
 const q=game?.bank[index],locked=index<answers.length;
 function advance(n){step(n);requestAnimationFrame(()=>focus.current?.focus())}
 function begin(){set(race(grade,kind,target,challenge));save([]);say('');advance(0)}
 function finish(){
  studyToday();
  if(!challenge&&points>bot){
   let first=false;
   const saved=updateProfile(grade,p=>{first=!p.wins.includes(kind);return first?{...p,wins:[...p.wins,kind]}:p});
   say(!saved?'Не вдалося зберегти перемогу.':first?'+3 кристали за першу перемогу в цьому напрямі.':'Нагороду за цей напрям уже отримано.');
  }
  advance(6)
 }
 return <section className="duel" id="battle" ref={focus} tabIndex={-1}>
  <small>БИТВА ЗНАНЬ · {grade} КЛАС</small>
  {!game?challenge?<><LaunchArt/><h1>Виклик від друга</h1>
   <p>{categories[kind]} · 6 запитань. {challenge.score===6?'Друг набрав 6 із 6. Спробуй теж відповісти без помилок!':'Твоя ціль — перевершити результат друга ('+challenge.score+' із 6).'} Це дружня гра за посиланням. Рахунок вказаний у посиланні, додаткових кристалів за гру немає.</p>
   <button className="uv-primary" onClick={begin}>Прийняти виклик →</button>
   <button onClick={()=>{history.replaceState(null,'',location.pathname+location.search);accept(null)}}>До звичайної битви</button>
  </>:<><LaunchArt/><h1>Випереди Оріона</h1>
   <p>Шість запитань без таймера. Кожна правильна відповідь дає один бал. Набери більше балів, ніж обрано для віртуального суперника. За першу перемогу в кожному напрямі отримаєш 3 кристали.</p>
   <div className="duel-row">{Object.entries(categories).map(([k,v])=><button key={k} aria-pressed={kind===k} onClick={()=>choose(k)}>{v}</button>)}</div>
   <div className="duel-row"><b>Сила Оріона</b>{[2,3,5].map(n=><button key={n} aria-pressed={n===target} onClick={()=>level(n)}>{n} з 6</button>)}</div>
   <button className="uv-primary" onClick={begin}>Почати битву →</button> <a href={pageUrl('/universe',grade)}>Мій всесвіт</a></>:
  retry?<Retry rows={wrong} close={()=>{repeat(false);advance(6)}}/>:<>
   <div aria-live="polite"><Track name="Ти" score={points}/><Track name={challenge?'Друг':'Оріон'} score={bot}/></div>
   {q?<><small>{categories[kind]} · {index+1} / 6</small><h2>{q.question}</h2>
    <div className="duel-row">{q.options.map(a=><button key={a} disabled={locked} data-result={locked?a===q.answer?'yes':a===answers[index]?'no':'':undefined} onClick={()=>save([...answers,a])}>{a}</button>)}</div>
    {locked&&<><p role="status">{answers[index]===q.answer?'Правильно!':'Правильна відповідь — '+q.answer+'.'} {q.why}</p>
     <button className="uv-primary" onClick={()=>index===5?finish():advance(index+1)}>{index===5?'Результат':'Далі →'}</button></>}
    <button onClick={()=>set(null)}>Вийти з битви</button></>:
    <><h2>{points>bot?'Твоя перемога!':points===bot?'Нічия!':challenge?'Друг попереду':'Оріон попереду'} {points} : {bot}</h2><p role="status">{notice}</p>
    <button onClick={begin}>Зіграти ще</button><button onClick={()=>{set(null);if(challenge){history.replaceState(null,'',location.pathname+location.search);accept(null)}}}>Інший напрям</button><a href={pageUrl('/universe',grade)+'#shop'}>Крамниця →</a>
    {wrong.length>0&&<button className="uv-primary" onClick={()=>{repeat(true);focus.current?.focus()}}>Повторити помилки ({wrong.length})</button>}
    <ShareRound grade={grade} kind={kind} seed={game.seed} points={points}/>
    {points<6&&<h3>Попрацюй над помилками</h3>}
    {game.bank.map((row,i)=>answers[i]!==row.answer&&<article key={i}><b>{row.question}</b><p>Твоя відповідь — {answers[i]}. Правильна — {row.answer}. {row.why}</p><Explain grade={grade} question={row.question} choice={answers[i]} correct={row.answer}/></article>)}</>}
  </>}
 </section>
}
