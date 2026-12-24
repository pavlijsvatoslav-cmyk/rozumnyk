import {studyToday} from './streak.js';
import React,{useState} from 'react';
import {rounds} from './rounds.js';
import Explain from './Explain.jsx';
import './labs.css';

const valid=n=>/^[1-9]\d{5}$/.test(n);
const newCode=()=>String(100000+Math.floor(Math.random()*900000));
const labels=['Орбіта','Комета'];
const count=6;
function Trophy(){
 return <svg viewBox="0 0 300 245" fill="none" aria-hidden="true" className="cup">
 <defs>
 <linearGradient id="gold" x2="1" y2=".2"><stop stopColor="#c07336"/><stop offset=".34" stopColor="#fff0b3"/><stop offset=".75" stopColor="#ffc165"/><stop offset="1" stopColor="#db8536"/></linearGradient>
 <linearGradient id="stand" x2="0" y2="1"><stop stopColor="#af9bff"/><stop offset="1" stopColor="#7256d4"/></linearGradient>
 </defs>
 <ellipse cx="150" cy="210" rx="92" ry="13" fill="#080f2466"/>
 <path d="M95 49H48Q47 117 117 117M205 49H252Q253 117 183 117" stroke="url(#gold)" strokeWidth="12" strokeLinejoin="round"/>
 <path d="M140 120H160V157Q160 172 180 175H120Q140 172 140 157Z" fill="url(#gold)"/>
 <path d="M84 35H216Q215 140 150 140Q85 140 84 35" fill="url(#gold)"/>
 <rect x="77" y="26" width="146" height="15" rx="7" fill="#ffdb87"/>
 <path d="m150 55 9 18 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3Z" fill="#a5572d"/>
 <rect x="104" y="173" width="92" height="31" rx="7" fill="url(#stand)"/>
 <path d="M94 205H206" stroke="#c8b9ff" strokeWidth="10" strokeLinecap="round"/>
 <path d="M36 127v24m-12-12h24M265 14v20m-10-10h20M231 144v30m-15-15h30" stroke="#89f2d5" strokeWidth="5" strokeLinecap="round"/>
 </svg>
}
function score(list,answers){return list.filter((q,i)=>q.answer===answers[i]).length}
function best(key){try{return Number(localStorage.getItem(key))||0}catch{return 0}}
export default function Arena({grade}){
 const urlCode=new URLSearchParams(location.search).get('round');
 const [code,setCode]=useState(()=>valid(urlCode)?urlCode:newCode());
 const [duo,mode]=useState(false),[phase,show]=useState('lobby'),[team,turn]=useState(0);
 const [answers,set]=useState([[],[]]),[choice,pick]=useState(null),[info,tell]=useState('');
 const key='rz:record:v1:'+grade;
 const banks=[rounds(grade,code),rounds(grade,code,1)],index=answers[team].length;
 const active=banks[team][index],scores=banks.map((bank,t)=>score(bank,answers[t]));
 const href=location.origin+'/arena?grade='+grade+'&round='+code;
 function transition(next){
  show(next);pick(null);tell('');
  requestAnimationFrame(()=>document.getElementById('arena-stage')?.focus({preventScroll:false}));
 }
 function lobby(fresh){
  const n=fresh?newCode():code;
  history.replaceState(null,'','/arena?grade='+grade+'&round='+n);
  setCode(n);turn(0);set([[],[]]);transition('lobby');
 }
 async function copy(){
  try{await navigator.clipboard.writeText(href);tell('Посилання скопійовано. Воно відкриє такий самий набір задач.')}
  catch{tell(href)}
 }
 function submit(){
  if(choice===null)return;
  const next=[...answers[team],choice];
  set(answers.map((a,i)=>i===team?next:a));
  if(next.length<count){transition('play');return}
  if(duo&&team===0){turn(1);transition('switch');return}
  studyToday();transition('results');
  if(!duo)try{localStorage.setItem(key,String(Math.max(best(key),score(banks[0],next))))}catch{tell('Не вдалося зберегти рекорд у браузері.')}
 }
 return <section className="learn arena">
 <header><div><small>МАТЕМАТИКА · {grade} КЛАС</small><h1>Навчальні змагання</h1><a href={'/league?grade='+grade}>Тижнева ліга ↗</a></div>
 {phase!=='lobby'&&<button onClick={()=>lobby(false)}>{phase==='results'?'Повторити набір':'Завершити без результату'}</button>}</header>
 <div id="arena-stage" tabIndex={-1} key={phase+index}>
 {phase==='lobby'?<div className="arena-lobby">
  <div><a className="button button-outline" href={'/battle?grade='+grade}>Битва знань з Оріоном ↗</a><h2>Шість задач до фінішу</h2>
   <div className="job-picks">{['На рекорд','Удвох на одному пристрої'].map((s,i)=><button key={s} aria-pressed={duo===!!i} onClick={()=>mode(!!i)}>{s}</button>)}</div>
   <p>{duo?'Спочатку грає «Орбіта», потім «Комета». У кожної команди свій варіант тих самих шести задач. Передайте пристрій після першого раунду.':'Спробуй перевершити свій результат або скопіюй посилання для друга й порівняйте бали самостійно.'}</p>
   <p>По одному балу за правильну відповідь. Час необмежений.</p>
   <button className="learn-main" onClick={()=>transition('play')}>{duo?'Старт · Орбіта →':'Почати змагання →'}</button>
  </div>
  <div className="arena-cup"><Trophy/><small>ОСОБИСТИЙ РЕКОРД · {grade} КЛАС</small><strong>{best(key)} з {count}</strong></div>
  <div className="arena-share"><b>Набір № {code}</b><div className="job-picks"><button onClick={copy}>Скопіювати посилання</button><button onClick={()=>lobby(true)}>Інший набір</button></div></div>
 </div>:phase==='switch'?<div className="arena-panel"><small>ПЕРШИЙ РАУНД ЗАВЕРШЕНО</small><h2>Передайте пристрій команді «Комета»</h2><p>Результати обох команд з’являться разом після другого раунду.</p><button className="learn-main" onClick={()=>transition('play')}>Старт · Комета →</button></div>:
 phase==='play'?<div className="arena-panel">
 <small>{duo?labels[team]+' · ':''}{active.label} · {index+1} з {count}</small>
 <div className="arena-dots">{banks[team].map((_,i)=><i key={i} className={i<index?'filled':i===index?'current':''}/>)}</div>
 <h2>{active.question}</h2>
 <div className="arena-choices">{active.options.map((n,j)=><button key={n} aria-pressed={choice===n} onClick={()=>pick(n)}><span>{'АБВГ'[j]}</span>{n}</button>)}</div>
 <button className="learn-main" disabled={choice===null} onClick={submit}>{index+1===count?'Завершити раунд':'Наступна задача →'}</button>
 </div>:<div className="arena-results">
 <div className="arena-score"><Trophy/><div><small>НАБІР № {code}</small>
 <h2>{duo?scores[0]===scores[1]?'Нічия!':'Перемагає «'+labels[scores[0]>scores[1]?0:1]+'»':'Твій результат · '+scores[0]+' із '+count}</h2>
 <p>{duo?'Орбіта · '+scores[0]+' балів   /   Комета · '+scores[1]+' балів':'Особистий рекорд у цьому класі · '+best(key)+' із '+count}</p>
 <button className="learn-main" onClick={()=>lobby(true)}>Новий набір →</button></div></div>
 <h2>Розбір відповідей</h2>
 {banks.slice(0,duo?2:1).map((bank,t)=><div key={t}>{duo&&<h3>{labels[t]}</h3>}{bank.map((q,i)=>{
  const right=answers[t][i]===q.answer;
  return <details key={i} open={!right}><summary>{right?'✓ Правильно':'Повторити'} · {i+1}. {q.label}</summary>
  <p>{q.question}</p><b>{right?'Відповідь — '+q.answer:'Твій варіант — '+answers[t][i]+'. Правильно — '+q.answer}</b>
  <p>{q.why}</p>{!right&&<Explain grade={grade} question={q.question} choice={answers[t][i]} correct={q.answer}/>}</details>
 })}</div>)}
 </div>}
 </div>
 <div role="status">{info}</div><p className="learn-foot">Рекорд сольної гри зберігається в цьому браузері. Посилання містить тільки клас і номер набору.</p>
 </section>
}
