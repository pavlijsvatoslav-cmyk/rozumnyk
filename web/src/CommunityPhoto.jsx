import React,{useId,useState} from 'react';
import GifPreview from './GifPreview.jsx';
export function CommunityPhoto({item}){
 const [failed,setFailed]=useState(false),[playing,setPlaying]=useState(false);
 if(!item?.imageId)return null;
 const src='/api/community-image?id='+encodeURIComponent(item.imageId)+(item.gif&&!playing?'&still=1':'');
 return <figure className="cm-photo">{failed?<p role="status">Фото недоступне. Онови сторінку або звернися до автора.</p>:<img key={src} src={src} alt={item.imageAlt||'Фото до матеріалу'} loading="lazy" decoding="async" onLoad={()=>setFailed(false)} onError={()=>setFailed(true)}/>}{item.imageAlt&&<figcaption>{item.imageAlt}</figcaption>}{item.gif&&!failed&&<button type="button" className="button button-outline cm-play" onClick={()=>setPlaying(v=>!v)}>{playing?'Зупинити GIF':'Відтворити GIF'}</button>}</figure>;
}
async function preparePhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Підтримуються JPG, PNG і WebP. Для HEIC обери експорт у JPG.');
 if(file.size>10*1024*1024)throw Error('Обери фото розміром до 10 МБ.');
 const bitmap=await createImageBitmap(file);
 try{
  const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  for(const quality of [0.88,0.75,0.6,0.45]){const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));if(blob&&blob.size<=250000)return blob;}
  throw Error('Фото надто деталізоване. Обріж зайве або вибери менше зображення.');
 }finally{bitmap.close();}
}
export default function PhotoEditor({item,onChange,onBusy,project}){
 const id=useId(),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [pending,preview]=useState(null);
 function pick(event){
  const file=event.target.files?.[0];event.target.value='';if(!file||busy)return;
  setError('');preview(null);
  if(project&&file.type==='image/gif'){preview(file);return}
  upload(file);
 }
 async function upload(file){
  preview(null);setBusy(true);onBusy(true);setError('');
  try{
   const gif=project&&file.type==='image/gif';
   if(gif&&file.size>250000)throw Error('GIF завеликий. Вибери анімацію до 250 КБ.');
   const blob=gif?file:await preparePhoto(file),response=await fetch('/api/community-image',{method:'POST',credentials:'same-origin',headers:{'Content-Type':gif?'image/gif':'image/jpeg'},body:blob});
   const data=await response.json();if(!response.ok)throw Error(data.error||'Не вдалося додати фото.');
   onChange({imageId:data.id,imageAlt:'',gif:gif||undefined});
  }catch(e){setError(e.message||'Не вдалося прочитати фото.');}finally{setBusy(false);onBusy(false);}
 }
 return <div className="cm-photo-editor"><label htmlFor={id}>{project?(item.imageId?'Замінити фото або GIF':'Додати фото або GIF'):(item.imageId?'Замінити фото':'Додати фото')}<input id={id} type="file" accept={project?'image/jpeg,image/png,image/webp,image/gif':'image/jpeg,image/png,image/webp'} disabled={busy} onChange={pick}/></label><p className="cm-photo-hint">JPG, PNG або WebP, до 10 МБ. Фото автоматично зменшується.{project&&' GIF до 5 МБ можна зменшити на пристрої до 250 КБ. Для готового GIF діє межа 960 × 960 пікселів, 100 кадрів і 24 млн пікселів сумарно. Один файл на розділ.'}</p>{pending&&<GifPreview key={id+pending.lastModified} file={pending} upload={upload} cancel={()=>preview(null)}/>}{busy&&<p role="status">Завантажуємо зображення…</p>}{error&&<p className="cm-error" role="alert">{error}</p>}{item.imageId&&<><CommunityPhoto key={item.imageId} item={item}/><label>{item.gif?'Підпис анімації':'Підпис фото'}<input maxLength={240} value={item.imageAlt||''} placeholder="Коротко опиши, що зображено (від 3 символів)" onChange={e=>onChange({imageAlt:e.target.value})}/></label><button type="button" className="cm-text-button" onClick={()=>onChange({imageId:undefined,imageAlt:undefined,gif:undefined})}>{item.gif?'Прибрати GIF':'Прибрати фото'}</button></>}<p className="cm-photo-hint">Додавай власні фото або зображення з дозволом на поширення. Зображення та написи на них перевіряються перед публікацією.</p></div>;
}
