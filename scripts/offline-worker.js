const SHELL='rz-static-'+VERSION,BOOKS='rz-books-v1';
const base=['/index.html','/data/catalog.json','/favicon.svg','/winter-story.webp','/app-192.png','/app-512.png','/app.webmanifest'];
const core=new Set([...base,...ASSETS]);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(SHELL);
 for(let i=0;i<ASSETS.length;i+=6)await cache.addAll(ASSETS.slice(i,i+6));
 // Pages redirects /index.html to /. Redirected responses cannot serve offline navigations.
 const fresh=await fetch('/',{cache:'reload',redirect:'error'});
 const html=await fresh.clone().text();
 if(!fresh.ok||!ASSETS.some(k=>k.startsWith('/assets/index-')&&k.endsWith('.js')&&html.includes(k)))throw Error('Shell version mismatch');
 await cache.put('/index.html',fresh);
 await cache.addAll(base.slice(1));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('rz-static-')&&name!==SHELL)await caches.delete(name);
 await self.clients.claim();
})()));
async function load(req,path,nav,book){
 const cache=await caches.open(book?BOOKS:SHELL);
 const key=nav?'/index.html':path;
 if(!nav&&path.startsWith('/assets/')){
  const cached=await cache.match(key);
  if(cached)return cached;
 }
 try{
  const response=await fetch(req);
  if(response.ok)return response;
  if(response.status<500)return response;
  return (await cache.match(key))||response;
 }catch{
  return (await cache.match(key))||new Response('Offline',{status:503});
 }
}
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),path=url.pathname;
 if(req.method!=='GET'||url.origin!==self.location.origin||path.startsWith('/api/'))return;
 const nav=req.mode==='navigate'&&!path.includes('.');
 const book=/^\/data\/(subjects\/(?:[5-9]|10|11)\/[a-z0-9-]+|search-(?:[5-9]|10|11))\.json$/.test(path);
 if(nav||book||core.has(path))event.respondWith(load(req,path,nav,book));
});

self.addEventListener('message',event=>{
 if(event.data?.type!=='study-ready'||!event.ports[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(SHELL);
  const saved=new Set((await cache.keys()).map(req=>new URL(req.url).pathname));
  event.ports[0].postMessage(ASSETS.includes(event.data.entry)&&[...core].every(path=>saved.has(path)));
 })());
});
