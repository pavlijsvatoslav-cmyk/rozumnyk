import React,{useState,useEffect} from 'react';
export default function GifPreview({file,upload,cancel}){
 const [edge,resize]=useState(0),[result,set]=useState(),[error,fail]=useState(''),[playing,play]=useState(false);
 useEffect(()=>{
  const ctrl=new AbortController();
  let poster,url;
  set(null);fail('');play(false);
  import('./resizeGif.js').then(m=>m.resizeGif(file,edge,ctrl.signal)).then(r=>{
   if(ctrl.signal.aborted)return;
   url=URL.createObjectURL(r.blob);poster=URL.createObjectURL(r.poster);
   set({...r,url,poster});
  }).catch(e=>{if(!ctrl.signal.aborted)fail(e.name==='Error'?e.message:'Не вдалося прочитати GIF. Вибери інший файл.')});
  return ()=>{ctrl.abort();if(url)URL.revokeObjectURL(url);if(poster)URL.revokeObjectURL(poster)};
 },[file,edge]);
 return <div className="cm-gif-preview">
  <strong>Перегляд перед завантаженням</strong>
  <label>Розмір GIF<select value={edge} onChange={e=>resize(+e.target.value)}>
   <option value="0">Автоматично · до 250 КБ</option>
   {[480,320,200,128,80].map(n=><option key={n} value={n}>До {n} пікселів</option>)}
  </select></label>
  {error?<p className="cm-error" role="alert">{error}</p>:!result?<p role="status">Готуємо анімацію на пристрої…</p>:<>
   <img src={playing?result.url:result.poster} alt="Попередній перегляд GIF"/>
   <span>{result.width} × {result.height} пікселів · {Math.ceil(file.size/1000)} КБ → {Math.ceil(result.blob.size/1000)} КБ</span>
   {!result.original&&<small>Після стиснення прозорі ділянки мають темний фон. Кольори й частота кадрів можуть змінитися.</small>}
   <div className="cm-actions"><button type="button" className="cm-text-button" onClick={()=>play(!playing)}>{playing?'Зупинити перегляд':'Переглянути рух'}</button>
   <button className="button button-primary" type="button" onClick={()=>upload(result.blob)}>Додати цю анімацію</button></div>
  </>}
  <button className="cm-text-button" type="button" onClick={cancel}>Скасувати вибір GIF</button>
 </div>
}
