import React,{useState} from 'react';
import './slide-import.css';

export default function SlideImport({value,onApply}){
 const [pages,show]=useState([]),[chosen,choose]=useState([]),[busy,wait]=useState(false),[msg,say]=useState('');
 const {items,kind,title,summary,author,grade,subject}=value;
 const existing=items.length===1&&!items[0].body&&!items[0].title&&!items[0].imageId?[]:items;
 const room=20-existing.length;
 const available=pages.filter(Boolean);
 const selected=available.filter(p=>chosen.includes(p.number));
 const next=[...existing,...selected.map(({title,body})=>({title,body}))];
 const tooLarge=new TextEncoder().encode(JSON.stringify({items:next,kind,title,summary,author,grade,subject})).length>40000;
 async function read(e){
  const file=e.target.files[0];
  e.target.value='';
  if(!file)return;
  wait(true);say('');show([]);choose([]);
  try{
   const {readSlides}=await import('./importSlides.js');
   const result=await readSlides(file);
   show(result);choose(result.filter(Boolean).slice(0,room).map(p=>p.number));
  }catch(e){say(e.name==='TypeError'?'Не вдалося відкрити імпорт. Перевір з’єднання й повтори спробу.':e.message)}
  finally{wait(false)}
 }
 return <details className="cm-import">
  <summary>Імпортувати текст із PowerPoint або PDF</summary>
  <p>До 10 МБ і 80 сторінок. Вибери текст для слайдів і перевір, чи немає особистих даних. Файл залишиться на пристрої. Оформлення, зображення й анімації можна додати окремо.</p>
  <label>Вибрати PPTX або PDF<input type="file" disabled={busy||!room} accept=".pptx,.pdf" onChange={read}/></label>
  <div role="status">{busy?'Читаємо текст…':!room?'У презентації вже є 20 слайдів.':msg}</div>
  {pages.length>0&&<>
   <div className="cm-editor-heading"><strong>Вибрано {selected.length} · можна додати {room}</strong>
   <button type="button" className="cm-text-button" onClick={()=>choose(selected.length?[]:available.slice(0,room).map(p=>p.number))}>{selected.length?'Зняти вибір':'Вибрати перші '+Math.min(room,available.length)}</button></div>
   {available.length<pages.length&&<p>Пропущено сторінок без тексту або прихованих слайдів — {pages.length-available.length}.</p>}
   <div className="cm-import-list">{available.map(p=>{
    const checked=chosen.includes(p.number);
    return <label key={p.number} className="cm-consent"><input type="checkbox" checked={checked} disabled={!checked&&selected.length>=room} onChange={()=>choose(checked?chosen.filter(n=>n!==p.number):[...chosen,p.number])}/>
     <span><strong>{p.number}. {p.title}</strong>{p.shortened&&<em>Скорочено до 2500 символів</em>}<span>{p.body}</span></span></label>
   })}</div>
   {tooLarge&&<p role="alert">Забагато тексту для однієї роботи. Вибери менше сторінок.</p>}
   <button type="button" className="button button-primary" disabled={!selected.length||selected.length>room||tooLarge} onClick={()=>{onApply(next);say('Додано слайдів — '+selected.length+'. Перевір їх нижче й збережи чернетку вручну.');show([]);choose([])}}>Додати вибрані слайди</button>
   <button type="button" className="cm-text-button" onClick={()=>{show([]);choose([])}}>Скасувати імпорт</button>
  </>}
 </details>
}
