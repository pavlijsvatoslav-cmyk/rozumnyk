import {Reminders} from './Reminders.jsx';
import React,{useState,useEffect} from 'react';
import {pageUrl} from './state.js';

const bookCache='rz-books-v1';
let promptEvent=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;window.dispatchEvent(new Event('rz-install'))});
window.addEventListener('appinstalled',()=>{promptEvent=null;window.dispatchEvent(new Event('rz-install'))});
if(import.meta.env.PROD&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(()=>{});
}
export function useOnline(){
 const [online,set]=useState(navigator.onLine);
 useEffect(()=>{
  const check=()=>set(navigator.onLine);
  window.addEventListener('online',check);window.addEventListener('offline',check);
  return()=>{window.removeEventListener('online',check);window.removeEventListener('offline',check)}
 },[]);
 return online;
}
const address=(g,s)=>'/data/subjects/'+g+'/'+s+'.json';
export {keys as savedPaths};
async function keys(){
 const cache=await caches.open(bookCache);
 return (await cache.keys()).map(r=>new URL(r.url).pathname);
}
export function SaveSubject({grade,slug,onChange}){
 const path=address(grade,slug),online=useOnline();
 const [saved,set]=useState(null),[busy,lock]=useState(false),[error,fail]=useState('');
 useEffect(()=>{let active=true;keys().then(rows=>{if(active)set(rows.includes(path))}).catch(()=>{if(active)fail('Браузер не дозволив збереження.')});return()=>{active=false}},[path]);
 async function run(remove){
  lock(true);fail('');
  try{
   const cache=await caches.open(bookCache);
   if(remove){
    await cache.delete(path);set(false);
    if(!(await keys()).some(s=>s.startsWith('/data/subjects/'+grade+'/')))await cache.delete('/data/search-'+grade+'.json');
   }else{
    if(!('serviceWorker' in navigator))throw Error();
    const idx='/data/search-'+grade+'.json';
    const [book,search]=await Promise.all([path+'?v=review2',idx].map(u=>fetch(u,{cache:'reload'})));
    if(!book.ok||!search.ok)throw Error();
    const [data,index]=await Promise.all([book.clone().json(),search.clone().json()]);
    if(data.slug!==slug||!data.lessons?.length||!index[slug])throw Error();
    await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,20000))]);
    await cache.put(idx,search);await cache.put(path,book);set(true);
   }
   onChange?.();
  }catch{fail('Не вдалося змінити копію. Перевір з’єднання та вільне місце на пристрої.')}
  finally{lock(false)}
 }
 return <div className="rz shelf-button">
 {saved===true&&<span>✓ Доступно офлайн</span>}
 {online&&saved!==null&&<button disabled={busy} onClick={()=>run(false)}>{busy?'Зачекай…':saved?'Оновити копію':'Зберегти предмет офлайн ↓'}</button>}
 {saved===true&&<button disabled={busy} onClick={()=>run(true)}>Видалити копію</button>}
 {error&&<span role="status">{error}</span>}</div>
}
export function OfflineBanner({grade}){
 const online=useOnline();
 return online?null:<div className="rz offline-note" role="status">Без інтернету доступні збережені предмети. Для ШІ, синхронізації та перевірки тестів потрібне з’єднання. <a href={pageUrl('/offline',grade)}>Відкрити збережене →</a></div>
}
export function Offline({grade,catalog}){
 const [files,fill]=useState(null),[ready,change]=useState(!!promptEvent);
 const [installed,finish]=useState(()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone);
 const [error,fail]=useState('');
 function refresh(){keys().then(fill).catch(()=>fail('Браузер не дозволив збереження.'))}
 useEffect(()=>{
  refresh();
  const update=()=>change(!!promptEvent),done=()=>finish(true);
  window.addEventListener('rz-install',update);window.addEventListener('appinstalled',done);
  return()=>{window.removeEventListener('rz-install',update);window.removeEventListener('appinstalled',done)}
 },[]);
 async function install(){
  const prompt=promptEvent;if(!prompt)return;
  promptEvent=null;change(false);
  try{await prompt.prompt();await prompt.userChoice}catch{fail('Скористайся меню браузера для встановлення.')}
 }
 const books=Object.entries(catalog).flatMap(([g,items])=>items.filter(s=>files?.includes(address(g,s.slug))).map(s=>({...s,grade:g})));
 return <section className="rz shelf"><small>РОЗУМНИК</small><h1>Застосунок і офлайн-доступ</h1>
 <section className="rz-box"><h2>{installed?'Застосунок встановлено':'Розумник на головному екрані'}</h2>
 {!installed&&(ready?<button onClick={install}>Встановити застосунок</button>:<p>На iPhone відкрий сайт у Safari, натисни «Поділитися» й додай на початковий екран. На Android відкрий меню браузера та вибери встановлення або додавання на головний екран.</p>)}
 <p>Відкрий предмет з інтернетом і збережи його. Після першого завантаження застосунку офлайн доступні нові 3D-експедиції. У збережених предметах можна читати доступні теми, робити нотатки й повторювати картки. Для перевірки тестів, ШІ та спільних матеріалів потрібне з’єднання.</p>
 <a href={pageUrl('/',grade)+'#subjects'}>До предметів →</a></section>
 <Reminders grade={grade}/><h2>Збережені предмети</h2>
 {error&&<p role="alert">{error}</p>}
 {files&&!books.length&&<p>Тут з’являться предмети, які ти збережеш у цьому браузері.</p>}
 {books.map(s=><article className="rz-box" key={s.grade+s.slug}><a href={pageUrl('/subject/'+s.slug,s.grade)}>{s.icon} {s.name} · {s.grade} клас →</a><SaveSubject slug={s.slug} grade={s.grade} onChange={refresh}/></article>)}
 <p>Копії зберігаються на цьому пристрої. Очищення даних браузера може видалити їх. Видалення копії предмета з цього списку залишає нотатки й поступ.</p></section>
}
