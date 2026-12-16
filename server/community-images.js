import {json,session} from './tutor.js';
import {cleanGif} from './community-gif.js';
export const MAX_IMAGE_BYTES=250000;
const fail=(error,status=400)=>json({error},status);
// For photos, remove all APP/EXIF/XMP/ICC/comment segments
// and trailing bytes even if a caller bypasses the browser's re-encoding.
export function cleanJpeg(bytes){
 if(bytes.length<4||bytes.length>MAX_IMAGE_BYTES||bytes[0]!==255||bytes[1]!==216)throw Error('JPEG');
 const parts=[bytes.subarray(0,2)];let p=2,frame=false,scan=false;
 while(p<bytes.length){
  const start=p;if(bytes[p++]!==255)throw Error('marker');
  while(bytes[p]===255)p++;const marker=bytes[p++];
  if(marker===217){if(!frame||!scan)throw Error('empty');parts.push(new Uint8Array([255,217]));const out=new Uint8Array(parts.reduce((n,b)=>n+b.length,0));let at=0;for(const b of parts){out.set(b,at);at+=b.length;}return out;}
  if(marker===0||marker===216||marker===1||(marker>=208&&marker<=215)||p+2>bytes.length)throw Error('marker');
  const length=(bytes[p]<<8)|bytes[p+1];if(length<2||p+length>bytes.length)throw Error('length');
  if([192,193,194].includes(marker)){
   if(length<8)throw Error('frame');const h=(bytes[p+3]<<8)|bytes[p+4],w=(bytes[p+5]<<8)|bytes[p+6];
   if(!w||!h||w>1600||h>1600)throw Error('dimensions');frame=true;
  }else if(marker>=195&&marker<=207&&![196,200,204].includes(marker))throw Error('unsupported frame');
  const end=p+length;if(!(marker>=224&&marker<=239)&&marker!==254)parts.push(bytes.subarray(start,end));p=end;
  if(marker===218){
   if(!frame)throw Error('scan');scan=true;const dataStart=p;
   while(p<bytes.length){if(bytes[p]!==255){p++;continue;}let next=p+1;while(bytes[next]===255)next++;if(bytes[next]===0||(bytes[next]>=208&&bytes[next]<=215)){p=next+1;continue;}break;}
   parts.push(bytes.subarray(dataStart,p));
  }
 }
 throw Error('truncated');
}
async function boundedBytes(request){
 if(Number(request.headers.get('Content-Length'))>MAX_IMAGE_BYTES)return null;
 const reader=request.body?.getReader();if(!reader)return null;let length=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>MAX_IMAGE_BYTES){await reader.cancel();return null;}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(length);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}return bytes;
}
export async function communityImage(request,env,now=Date.now()){
 if(!env.TUTOR_DB)return fail('Фото тимчасово недоступні.',503);
 const db=env.TUTOR_DB.withSession?env.TUTOR_DB.withSession('first-primary'):env.TUTOR_DB;
 const user=await session(request,db,now),moderator=Boolean(user&&user.id===env.COMMUNITY_MODERATOR_ID),url=new URL(request.url);
 if(request.method==='GET'){
  const id=url.searchParams.get('id');if(!/^[a-f0-9-]{36}$/.test(id||''))return fail('Фото не знайдено.',404);
  const row=await db.prepare("SELECT data FROM community_images i WHERE i.id=? AND (i.user_id=? OR ?=1 OR EXISTS(SELECT 1 FROM community_image_refs r JOIN community_materials m ON m.id=r.material_id WHERE r.image_id=i.id AND m.status='published'))").bind(id,user?.id||'',moderator?1:0).first();
  if(!row)return fail('Фото не знайдено.',404);
  const data=new Uint8Array(row.data),gif=data[0]===71;
  const content=gif&&url.searchParams.get('still')==='1'?cleanGif(data,true):data;
  return new Response(content,{headers:{'Content-Type':gif?'image/gif':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cross-Origin-Resource-Policy':'same-origin','Content-Disposition':gif?'inline; filename="animation.gif"':'inline; filename="photo.jpg"'}});
 }
 if(request.method!=='POST')return json({error:'Метод недоступний.'},405,{Allow:'GET, POST'});
 if(!user?.id.startsWith('email:'))return fail('Для додавання фото увійди через пошту.',401);
 if(request.headers.get('Origin')!==url.origin)return fail('Невідоме джерело запиту.',403);
 const gif=request.headers.get('Content-Type')==='image/gif';
 if(!gif&&request.headers.get('Content-Type')!=='image/jpeg')return fail('Вибери JPG, PNG або WebP через кнопку додавання фото.',415);
 await db.prepare('DELETE FROM community_limits WHERE expires_at<?').bind(now).run();
 const allowed=await db.prepare('INSERT INTO community_limits(bucket,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<30 RETURNING attempts').bind('images:'+user.id+':'+Math.floor(now/86400000),now+86400000).first();
 if(!allowed)return fail('Сьогодні вже додано багато фото. Спробуй завтра (до 30 завантажень на добу).',429);
 const raw=await boundedBytes(request);if(!raw)return fail('Фото завелике. Спробуй зменшити його.',413);
 let data;try{data=gif?cleanGif(raw):cleanJpeg(raw);}catch{return fail(gif?'Потрібен анімований GIF до 250 КБ, до 960 × 960 пікселів і до 100 кадрів. Спробуй зменшити файл або скоротити анімацію.':'Не вдалося прочитати фото. Вибери інший JPG, PNG або WebP.',415);}
 // Unattached uploads expire; attached drafts remain private and persistent.
 await db.prepare('DELETE FROM community_images WHERE created_at<? AND NOT EXISTS(SELECT 1 FROM community_image_refs r WHERE r.image_id=community_images.id)').bind(now-7*86400000).run();
 const id=crypto.randomUUID();
 const result=await db.prepare('INSERT INTO community_images(id,user_id,data,size,created_at) SELECT ?,?,?,?,? WHERE (SELECT COALESCE(SUM(size),0) FROM community_images WHERE user_id=?)+?<=10000000 AND (SELECT COALESCE(SUM(size),0) FROM community_images)+?<=100000000').bind(id,user.id,data,data.length,now,user.id,data.length,data.length).run();
 if(!result.meta.changes)return fail('Місце для фото заповнене. Спробуй пізніше або звернися до адміністратора.',429);
 return json({id},201);
}
