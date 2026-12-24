import React,{useState,useEffect} from 'react';
import {pageUrl} from './state.js';
import {studyToday} from './streak.js';
import TutorEmailLogin from './TutorEmailLogin.jsx';
import {mail} from './transferLessons.js';
import './paths.css';
const levels=[['Бронзова',0,'#f2ad76','Мідний метеор'],['Срібна',3,'#d4e7ff','Срібна орбіта'],['Золота',5,'#ffdb71','Золоте сонце'],['Діамантова',7,'#65ecfe','Крижана зоря'],['Легендарна',9,'#d5afff','Серце галактики']];
const level=n=>levels.filter(x=>n>=x[1]).at(-1);
function Medal({tier}){
 const color=tier[2];
 return <svg width="78" height="88" viewBox="0 0 80 88" aria-hidden="true">
 <path d="M14 45L7 88l22-11 11 8 11-8 22 11-7-43" fill="#6155b7"/>
 <path d="M40 1 77 20 73 58 40 77 7 58 3 20Z" fill={color}/>
 <path d="M40 7 71 24 68 54 40 70 12 54 9 24Z" fill="#192751"/>
 <path d="M40 12 46 32 66 37 46 44 40 63 34 44 14 37 34 32Z" fill={color}/>
 <path d="M40 12 40 38 66 37 46 32Z" fill="white"/></svg>
}
export default function League({grade}){
 const [data,set]=useState(null),[busy,wait]=useState(false),[note,say]=useState(''),[a,pick]=useState([]);
 async function run(action){
  wait(true);say('');
  try{
   const r=await fetch('/api/league?grade='+grade,action?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({proof:data.proof,action,answers:action==='finish'?a:undefined})}:{cache:'no-store'});
   if(r.status===401){set({login:true});pick([]);return}
   const d=await r.json();
   if(!r.ok){say(d.error||'Онови сторінку.');return}
   if(action==='finish'&&d.score!=null)studyToday();
   if(action!=='finish'||d.score!=null)pick([]);
   set(d);
  }catch{say('Перевір з’єднання та повтори спробу.')}finally{wait(false)}
 }
 useEffect(()=>{run()},[]);
 const q=data?.questions?.[a.length];
 return <section className="paths"><small>МАТЕМАТИКА · {grade} КЛАС</small><h1>Тижнева ліга</h1>
 <p>Щопонеділка за київським часом відкривається новий тур. Усі учасники твого класу на сайті отримують однакові 10 завдань. Зараховується перший надісланий результат.</p>
 <div className="path-medals">{levels.map(t=><div key={t[0]} style={{color:t[2]}}><Medal tier={t}/><b>{t[0]}</b><small>від {t[1]} балів</small></div>)}</div>
 {data?.login&&<article><h2>Вхід для участі</h2><TutorEmailLogin available api={mail} onAuthenticated={()=>run()}/></article>}
 {data?.week&&<article><small>Тиждень від {data.week}</small>
 {!data.joined?<><h2>Долучайся за бажанням</h2>
 <p>У рейтингу цього класу інші учасники побачать випадковий псевдонім та бали. Можна вийти й приховати результат. У твоєму акаунті збережуться бал та нагорода за тиждень.</p>
 <button disabled={busy} className="go" onClick={()=>run('join')}>Взяти участь</button></>:<>
 <p>Твій псевдонім · {data.alias}</p>
 {data.score!=null?<h2>{data.score} / 10 · {level(data.score)[0]} ліга</h2>:q?<div className="path-practice"><small>Завдання {a.length+1} / 10</small>
 <h2>{q.question}</h2>{q.options.map((v,i)=><button key={a.length+'-'+i} disabled={busy} onClick={()=>pick([...a,i])}>{v}</button>)}</div>:
 <button className="go" disabled={busy} onClick={()=>run('finish')}>Надіслати 10 відповідей</button>}
 {a.length>0&&data.score==null&&<button disabled={busy} onClick={()=>pick(a.slice(0,-1))}>Назад</button>}
 {data.score!=null&&<><h3>Найкращі результати тижня · до 30 учасників</h3>
 {data.board.map((x,i)=><p key={i}>{i+1}. {x.alias} · {x.score} / 10 · {level(x.score)[0]}</p>)}<button disabled={busy} onClick={()=>run()}>Оновити рейтинг</button></>}
 <button disabled={busy} onClick={()=>run('leave')}>Вийти з ліги й приховати результат</button>
 </>}</article>}
 <p role="status">{busy?'Оновлення…':note}</p>{note&&<button disabled={busy} onClick={()=>run()}>Перевірити стан</button>}
 {data?.history?.length>0&&<><h2>Мої нагороди</h2><div className="path-medals">{data.history.map(x=><div key={x.week}><Medal tier={level(x.score)}/><b>{level(x.score)[3]}</b><span>{x.week} · {x.score}/10</span></div>)}</div></>}
 <a href={pageUrl('/arena',grade)}>Тренування поза лігою →</a></section>
}
