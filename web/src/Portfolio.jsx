import React,{useEffect,useState} from 'react';
import {readProgress,pageUrl} from './state.js';
import {Trophy,Medal,Certificate} from './Award.jsx';
import './portfolio.css';

const formats={text:'Текст',quiz:'Тест',presentation:'Презентація',project:'Проєкт'};
const symbol={text:'Aa',quiz:'?',presentation:'▤',project:'✦'};
function useGallery(query){
 const [attempt,retry]=useState(0),[data,set]=useState(null);
 useEffect(()=>{
  const controller=new AbortController();
  set(null);
  fetch('/api/community?'+query,{cache:'no-store',signal:controller.signal})
   .then(async response=>{
    if(response.status===401)return {login:true};
    if(!response.ok)throw Error();
    const value=await response.json();
    if(!Array.isArray(value.items))throw Error();
    return {items:value.items.filter(item=>item.status==='published')};
   }).then(value=>{if(!controller.signal.aborted)set({...value,query})})
   .catch(()=>{if(!controller.signal.aborted)set({error:true,query})});
  return()=>controller.abort()
 },[attempt,query]);
 const current=data?.query===query?data:null;
 if(!current)return <p role="status">Завантажуємо роботи…</p>;
 if(current.login)return <p>Щоб обрати свої опубліковані роботи, <a href="/community?view=mine">увійди в Майстерню →</a></p>;
 if(current.error)return <p role="status">Виставка потребує з’єднання. Не вдалося завантажити роботи. <button onClick={()=>retry(x=>x+1)}>Повторити</button></p>;
 return current.items;
}

function Gallery({items}){
 return <div className="pf-gallery">{items.map(item=><article key={item.id} data-format={item.kind}>
  <div className="pf-cover"><b aria-hidden="true">{symbol[item.kind]}</b><span>{formats[item.kind]}</span><span>{item.grade} клас</span></div>
  <div className="pf-copy"><small translate="no">{item.subject}</small><h3><a translate="no" href={'/community?id='+item.id}>{item.title}</a></h3>
  <p translate="no">{item.summary}</p><div><span translate="no">{item.author}</span><strong>{item.votes?'★ '+item.rating+' / 5':'Без оцінок'}</strong></div></div>
 </article>)}</div>
}

function Showroom({ids}){
 const own=Boolean(ids);
 const [filter,select]=useState('');
 const result=useGallery(own?'view=exhibition&ids='+encodeURIComponent(ids):'view=feed&sort=rating');
 const items=Array.isArray(result)?result.filter(m=>own||m.votes>0):[];
 const filtered=items.filter(m=>!filter||m.kind===filter);
 return <section className="rz pf">
  <div className="pf-hero"><div><small>МАЙСТЕРНЯ ЗНАНЬ</small>
  <h1>{own?'Виставка робіт':'Вибір спільноти'}</h1>
  <p>{own?'Добірка опублікованих матеріалів. Відкрий назву роботи, щоб переглянути її повністю.':'До 12 робіт із найвищою середньою оцінкою читачів. За однакових оцінок вище буде робота з більшою кількістю голосів.'}</p>
  <div className="pf-actions"><a href="/community">Бібліотека →</a><a href="/portfolio#works">Створити свою виставку →</a></div></div><Trophy/></div>
  {!Array.isArray(result)?result:!items.length?<p>{own?'У цій добірці вже немає доступних робіт.':'Тут з’являться опубліковані роботи, які отримають перші оцінки.'}</p>:<>
  {own&&items.length<ids.split(',').length&&<p>Деякі роботи вже недоступні.</p>}
  <div className="pf-head"><h2>Роботи на виставці</h2>
  <select value={filter} aria-label="Формат роботи" onChange={e=>select(e.target.value)}><option value="">Усі формати</option>
  {Object.entries(formats).filter(([k])=>items.some(m=>m.kind===k)).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>
  <Gallery items={filtered}/></>}
 </section>
}

function Curate(){
 const result=useGallery('view=portfolio');
 const [chosen,choose]=useState([]),[status,notify]=useState('');
 const ready=Array.isArray(result),items=ready?result:[];
 const picks=chosen.map(id=>items.find(x=>x.id===id)).filter(Boolean);
 const url=location.origin+'/exhibition#'+picks.map(x=>x.id).join(',');
 function update(ids){choose(ids);notify('')}
 function move(i,step){
  const copy=chosen.slice();
  [copy[i],copy[i+step]]=[copy[i+step],copy[i]];
  update(copy)
 }
 async function copy(){
  try{await navigator.clipboard.writeText(url);notify('Посилання скопійовано.')}catch{notify('Виділи й скопіюй посилання вручну.')}
 }
 return <section className="pf-works" id="works">
  <div className="pf-head"><h2>Моя виставка</h2><a href="/exhibition">Вибір спільноти →</a></div>
  {!ready?result:items.length===0?<><p>Тут з’являться твої роботи після публікації в Майстерні.</p><a href="/community?mode=new">Створити матеріал →</a></>:<>
   <p>Обери до 8 опублікованих робіт з усіх класів. Збережи посилання, щоб відкрити цю добірку знову.</p>
   <div className="pf-picker"><div className="pf-options">{items.map(m=><label key={m.id}>
    <input type="checkbox" checked={chosen.includes(m.id)} disabled={chosen.length>=8&&!chosen.includes(m.id)}
     onChange={e=>update(e.target.checked?[...chosen,m.id]:chosen.filter(id=>id!==m.id))}/>
    <span><strong translate="no">{m.title}</strong><small>{formats[m.kind]} · {m.subject} · {m.grade} клас</small></span></label>)}</div>
    <div className="pf-selection"><h3>Порядок показу · {picks.length} / 8</h3>
    {picks.map((m,i)=><div key={m.id}><span translate="no">{i+1}. {m.title}</span>
     <button aria-label={'Вище · '+m.title} disabled={i===0} onClick={()=>move(i,-1)}>↑</button>
     <button aria-label={'Нижче · '+m.title} disabled={i===picks.length-1} onClick={()=>move(i,1)}>↓</button>
     <button aria-label={'Прибрати · '+m.title} onClick={()=>update(chosen.filter(id=>id!==m.id))}>×</button></div>)}
    <p>За посиланням видно лише відкриті роботи та їхніх авторів. Поступ, сертифікати й нотатки залишаються приватними.</p>
    {picks.length>0&&<><input aria-label="Посилання на виставку" type="text" value={url} readOnly onFocus={e=>e.target.select()}/>
    <div className="pf-actions"><button className="pf-main" onClick={copy}>Копіювати посилання</button><a href={url} target="_blank" rel="noopener noreferrer">Переглянути ↗</a></div>
    <span role="status">{status}</span></>}</div></div>
  </>}
 </section>
}

const goals=['Пройди першу тему','Дай всі правильні відповіді в одному тесті','Пройди теми з трьох предметів','Пройди 10 тем','Пройди 25 тем','Пройди 50 тем'];
function milestones(grade,subjects){
 const progress=readProgress();
 const counts=new Map(subjects.map(s=>[s.slug,s.lesson_count]));
 let passed=0,perfect=0;
 const studied=new Set();
 for(const [key,value] of Object.entries(progress||{})){
  const [g,slug,id,extra]=key.split(':');
  if(g!==String(grade)||extra!==undefined||!counts.has(slug)||!/^[1-9]\d*$/.test(id)||+id>counts.get(slug)||value?.passed!==true)continue;
  passed++;studied.add(slug);
  if(Number.isInteger(value.total)&&value.total>0&&value.score===value.total)perfect++;
 }
 const badges=[
  ['Перший крок','Пройдено першу тему',passed,1],
  ['Точно в ціль','Усі відповіді в одному тесті правильні',perfect,1],
  ['Широкий кругозір','Пройдено теми з трьох предметів',studied.size,3],
  ['Нові вершини','Пройдено 10 тем',passed,10],
  ['Сила практики','Пройдено 25 тем',passed,25],
  ['Зірка знань','Пройдено 50 тем',passed,50]
 ].map(([title,description,count,goal],index)=>({title,description,count:Math.min(count,goal),goal,earned:count>=goal,index}));
 return {badges,passed,studied:studied.size}
}

export default function Portfolio({grade,subjects,exhibition}){
 const [hash,set]=useState(location.hash.slice(1)),[selected,pick]=useState(0);
 useEffect(()=>{
  const sync=()=>set(location.hash.slice(1));window.addEventListener('hashchange',sync);
  if(!exhibition&&hash==='works')document.getElementById('works')?.scrollIntoView();
  return()=>window.removeEventListener('hashchange',sync)
 },[exhibition,hash]);
 if(exhibition){
  const ids=hash.split(',');
  if(hash&&(ids.length>8||ids.some(id=>!/^[0-9a-f-]{36}$/.test(id))||new Set(ids).size!==ids.length))return <section className="rz pf"><h1>Неповне посилання на виставку</h1><a href="/exhibition">Вибір спільноти →</a></section>;
  return <Showroom key={hash} ids={hash}/>
 }
 const {badges,passed,studied}=milestones(grade,subjects);
 const earned=badges.filter(b=>b.earned);
 const badge=badges[selected]?.earned?badges[selected]:earned[0];
 return <div className="rz pf">
  <section className="pf-hero"><div><small>{grade} КЛАС · НА ЦЬОМУ ПРИСТРОЇ</small>
   <h1>Моє портфоліо</h1>
   <div className="pf-stats"><div><strong>{passed}</strong>Пройдено тем</div><div><strong>{studied}</strong>Предметів</div><div><strong>{earned.length} / {badges.length}</strong>Відзнак</div></div>
   <div className="pf-actions"><a className="pf-main" href={badge?'#award':pageUrl('/',grade)+'#subjects'}>{badge?'Мій сертифікат':'Обрати предмет'}</a><a href="#works">Моя виставка ↓</a></div>
  </div><Trophy/></section>
  <div className="pf-head"><h2>Мої відзнаки</h2><a href={pageUrl('/progress',grade)}>Мій поступ →</a></div>
  <div className="pf-badges">{badges.map(b=><article key={b.index} className={b.earned?'pf-won':''}>
   <Medal i={b.index} earned={b.earned}/><div><h3 id={'pf-badge-'+b.index}>{b.title}</h3><p>{b.earned?b.description:goals[b.index]}</p>
   {b.earned?<a href="#award" aria-describedby={'pf-badge-'+b.index} onClick={()=>pick(b.index)}>Відкрити сертифікат →</a>:<div className="pf-meter"><progress value={b.count} max={b.goal} aria-label={b.title}/>{b.count} / {b.goal}</div>}</div>
  </article>)}</div>
  {badge?<Certificate badge={badge} grade={grade}/>:<p>Пройди тест наприкінці першої теми, щоб отримати свій перший сертифікат.</p>}
  <Curate/>
 </div>
}
