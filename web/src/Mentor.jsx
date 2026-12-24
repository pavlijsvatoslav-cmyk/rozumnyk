import React,{useState,useEffect} from 'react';
import {useIndex,accessible,read,write} from './Study.jsx';
import {readMistakes,pageUrl,topicKey,readProgress} from './state.js';
import LessonTutor from './LessonTutor.jsx';
import {studyToday} from './streak.js';
import './paths.css';

function Exercise({topic,grade}){
 const [lesson,set]=useState(null);
 useEffect(()=>{
  let active=true;
  fetch('/data/subjects/'+grade+'/'+topic.slug+'.json?v=review2')
   .then(r=>r.ok?r.json():null).then(book=>{if(active)set(book?.lessons?.[topic.id-1])}).catch(()=>{});
  return()=>{active=false}
 },[grade,topic.tag]);
 if(!lesson||typeof lesson.task!=='string')return null;
 return <div className="path-task"><small>ВПРАВА ЗА ТЕМОЮ</small><p>{lesson.task}</p>
 {typeof lesson.example==='string'&&<details><summary>Показати схожий приклад</summary><p>{lesson.example}</p></details>}</div>
}
function Practice({row,done}){
 const [choice,pick]=useState(null);
 const correct=choice===row.correctIndex;
 return <div className="path-practice">
 <h3>{row.question}</h3>
 {row.options.map((a,i)=><button key={i} disabled={correct} aria-pressed={choice===i} onClick={()=>{pick(i);if(i===row.correctIndex)done()}}>{a}</button>)}
 <p role="status">{correct?'Правильно! Поясни своїми словами, чому цей варіант підходить.':choice!==null?'Спробуй ще раз або попроси підказку в наставника.':''}</p>
 </div>
}
const steps=['Розбери приклад','Знайди закономірність','Перевір себе','Поясни іншому','Зміни умову','Пригадай без підказки','Підбий підсумки'];
const goals=['Поясни ідею простими словами й наведи один приклад.','Порівняй два схожі випадки. Як їх розрізнити?','Дай два нові завдання, по одному за раз. Спочатку дочекайся моєї відповіді.','Попроси мене пояснити правило та допоможи знайти неточність у поясненні.','Зміни одну умову у прикладі. Запитай, як це вплине на результат.','Задай мені одне коротке запитання для самоперевірки без підказок.','Дай короткий підсумок тем тижня й три запитання на повторення.'];
function monday(){
 const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d;
}
export default function Mentor({grade,subjects}){
 const index=useIndex(grade),start=monday(),today=(new Date().getDay()+6)%7;
 const key='mentor:'+grade+':'+start.getTime();
 const [day,select]=useState(today),[done,set]=useState(()=>read(key,{})),[warn,warning]=useState(false);
 const [focus,choose]=useState('');
 const [misses]=useState(()=>readMistakes().filter(x=>x?.grade===grade&&Array.isArray(x.options)&&typeof x.options[x.correctIndex]==='string'));
 if(index===null||!subjects)return <p role="status">Готуємо план…</p>;
 const progress=readProgress(),list=[];
 for(const subject of subjects){
  const slug=subject.slug;
  (index?.[slug]||[]).forEach((row,i)=>{
   const id=i+1,tag=topicKey(grade,slug,id);
   if(accessible(progress,grade,slug,id,row))list.push({tag,slug,id,name:subject.name,title:row[0],passed:progress[tag]?.passed,errors:[]});
  });
 }
 const tags=new Map(list.map(t=>[t.tag,t]));
 for(const m of misses)tags.get(topicKey(grade,m.subjectSlug,m.lessonId))?.errors.push(m);
 const weak=list.filter(x=>x.errors.length).sort((a,b)=>b.errors.length-a.errors.length);
 const fresh=subjects.map(s=>list.find(t=>t.slug===s.slug&&!t.passed&&!t.errors.length)).filter(Boolean);
 const order=[...weak,...fresh,...list.filter(t=>t.passed&&!t.errors.length)];
 const pool=focus?list.filter(t=>t.slug===focus).sort((a,b)=>b.errors.length-a.errors.length||Number(!!a.passed)-Number(!!b.passed)):order;
 if(today&&pool.length>today&&pool[0].errors.length)[pool[today],pool[0]]=[pool[0],pool[today]];
 const plan=steps.map((_,i)=>(focus&&tags.get(done[i])?.slug!==focus?null:tags.get(done[i]))||pool[i%pool.length]);
 const topic=plan[day],problem=topic?.errors[day%topic.errors.length],finished=done[day]===topic?.tag;
 function complete(){
  const next={...done,[day]:topic.tag};set(next);warning(!write(key,next));studyToday()
 }
 const prompt=topic&&['Я навчаюся у '+grade+' класі. '+topic.name+' — '+topic.title+'.',problem?'У тесті виникла складність із запитанням «'+problem.question+'». '+(problem.options[problem.chosenIndex]?'Мій варіант «'+problem.options[problem.chosenIndex]+'». ':'')+'За ключем відповідь «'+problem.options[problem.correctIndex]+'». Поясни можливу причину помилки.':'',day===6?'За тиждень у плані — '+[...new Set(plan.filter(Boolean).map(t=>t.title))].join(', '):'',goals[day]].join(' ').slice(0,1900);
 return <section className="paths"><small>НАСТАВНИК · {grade} КЛАС</small>
 <h1>Твій навчальний тиждень</h1>
 {!index?<p>Під’єднайся до мережі або збережи предмет для офлайн-доступу.</p>:<>
 <p>{weak.length?'Теми з помилками — '+weak.length+'. Спочатку повторимо ті, де було найбільше труднощів.':'У доступних темах немає збережених помилок. Почни з наступного уроку.'} План оновлюється після тестів на цьому пристрої.</p>
 <label>Предмет <select value={focus} onChange={e=>choose(e.target.value)}><option value="">Усі предмети</option>{subjects.filter(x=>order.some(t=>t.slug===x.slug)).map(x=><option value={x.slug} key={x.slug}>{x.name}</option>)}</select></label>
 <div className="path-grid"><nav aria-label="Дні тижня">{steps.map((step,i)=>{
  const d=new Date(start);d.setDate(d.getDate()+i);
  return <button key={step} aria-pressed={day===i} onClick={()=>select(i)}><small>{d.toLocaleDateString('uk-UA',{weekday:'short',day:'numeric',month:'short'})} {today===i?'· Сьогодні':''} {done[i]===plan[i]?.tag?'✓':''}</small>{step}</button>
 })}</nav>
 {topic&&<article key={topic.tag+day}>
 <small>{topic.name} · {topic.errors.length?'Помилок у тесті — '+topic.errors.length:'Навчання'}</small>
 <h2>{topic.title}</h2><p>{steps[day]}. {['Розбери один приклад з уроку за кроками.','Випиши, що спільного у двох прикладах.','Склади два власні запитання за темою.','Поясни правило так, ніби навчаєш друга.','Придумай новий приклад зі зміненою умовою.','Запиши правило з пам’яті та звір з уроком.','Запиши три речі, які вдалися, і одну, яку ще варто повторити.'][day]}</p>
 <a href={pageUrl('/lesson/'+topic.slug+'/'+topic.id,grade)}>Відкрити урок →</a>
 {problem&&<Practice row={problem} done={complete}/>}
 <Exercise topic={topic} grade={grade}/><div><button className="go" disabled={finished} onClick={complete}>{finished?'Крок виконано ✓':'Позначити крок виконаним'}</button></div>
 <p>План і повторення працюють на пристрої. Для розбору з ШІ перевір підготовлений запит і надішли його. Це використає один запит із ліміту.</p>
 <LessonTutor grade={grade} slug={topic.slug} lessonId={topic.id} lessonTitle={topic.title} initialMessage={prompt}/>
 {warn&&<p role="alert">Браузер не зберіг позначку.</p>}
 </article>}</div></>}
 <a href={pageUrl('/offline',grade)}>Нагадування про навчання →</a></section>
}
