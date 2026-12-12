import React,{useId,useState} from 'react';
export function CommunityPhoto({item}){
 const [failed,setFailed]=useState(false);
 if(!item?.imageId)return null;
 return <figure className="cm-photo">{failed?<p role="status">Фото недоступне. Онови сторінку або звернися до автора.</p>:<img key={item.imageId} src={'/api/community-image?id='+encodeURIComponent(item.imageId)} alt={item.imageAlt||'Фото до матеріалу'} loading="lazy" decoding="async" onLoad={()=>setFailed(false)} onError={()=>setFailed(true)}/>}{item.imageAlt&&<figcaption>{item.imageAlt}</figcaption>}</figure>;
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
export default function PhotoEditor({item,onChange,onBusy}){
 const id=useId(),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function upload(event){
  const file=event.target.files?.[0];event.target.value='';if(!file||busy)return;
  setBusy(true);onBusy(true);setError('');
  try{
   const blob=await preparePhoto(file),response=await fetch('/api/community-image',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'image/jpeg'},body:blob});
   const data=await response.json();if(!response.ok)throw Error(data.error||'Не вдалося додати фото.');
   onChange({imageId:data.id,imageAlt:''});
  }catch(e){setError(e.message||'Не вдалося прочитати фото.');}finally{setBusy(false);onBusy(false);}
 }
 return <div className="cm-photo-editor"><label htmlFor={id}>{item.imageId?'Замінити фото':'Додати фото'}<input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={upload}/></label><p className="cm-photo-hint">JPG, PNG або WebP, до 10 МБ. Фото автоматично зменшується для швидкого відкриття.</p>{busy&&<p role="status">Готуємо й завантажуємо фото…</p>}{error&&<p className="cm-error" role="alert">{error}</p>}{item.imageId&&<><CommunityPhoto key={item.imageId} item={item}/><label>Підпис фото<input maxLength={240} value={item.imageAlt||''} placeholder="Коротко опиши, що зображено (від 3 символів)" onChange={e=>onChange({imageAlt:e.target.value})}/></label><button type="button" className="cm-text-button" onClick={()=>onChange({imageId:undefined,imageAlt:undefined})}>Прибрати фото</button></>}<p className="cm-photo-hint">Додавай власні фото або зображення з дозволом на поширення. Зображення та написи на них перевіряються перед публікацією.</p></div>;
}
