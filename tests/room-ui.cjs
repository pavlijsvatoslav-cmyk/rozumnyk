const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));

const http=require('node:http'),root=path.resolve('dist');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/index.html'){res.writeHead(308,{Location:'/'});return res.end()}
 if(url.pathname.startsWith('/api/')){res.setHeader('Content-Type','application/json');return res.end('{"authenticated":false,"available":false}')}
 const f=path.join(root,path.extname(url.pathname)?url.pathname:'index.html');
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'})[path.extname(f)]||'application/octet-stream');
 fs.createReadStream(f).pipe(res)
});
(async()=>{
 let browser;
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':undefined),headless:true,args:["--enable-unsafe-swiftshader"]});
 const context=await browser.newContext({viewport:{width:1366,height:940},reducedMotion:'no-preference',timezoneId:'Europe/Kyiv'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 page.setDefaultTimeout(18000);
 await page.route('https://**/*',r=>r.abort());

 const open=async url=>page.goto(base+url,{waitUntil:'domcontentloaded'});
 const capture=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../'+name+'.png'})};
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);
 const btn=name=>page.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).click();

 const openRoom=()=>open('/universe?grade=9#room');
 const profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('rz:universe:1:9')));
 const amount=async n=>assert.equal(await page.locator('.uv-wallet strong').innerText(),String(n));
 const ready=async()=>page.locator('.room-view .uv-location').filter({hasText:'3D'}).waitFor();
 const shot=async name=>{
  if(process.argv.includes('--screens'))await page.locator('.room-view').screenshot({path:'../room-'+name+'.png'});
 };
 await openRoom();await ready();await tap('Пауза');await amount(3);await shot('start');
 await tap('Повернути ліворуч');await tap('Повернути праворуч');await tap('Наблизити');await tap('Віддалити');
 await tap('Переглянути Орбіти');await amount(3);await tap('Скасувати перегляд');await amount(3);
 await tap('Переглянути Орбіти');await tap('Придбати за 2 ◆');await amount(1);
 await tap('Прибрати Орбіти');await amount(1);await tap('Поставити Орбіти');await amount(1);
 await tap('Переглянути Ромашка');assert(await btn('Бракує 2 ◆').isDisabled());
 await tap('Скасувати перегляд');
 await page.reload();await ready();await amount(1);assert.deepEqual((await profile()).worn,['orbitRug']);
 await page.evaluate(()=>{
  const entries=Array.from({length:140},(_,i)=>['plan:'+new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10),true]);
  localStorage.setItem('rz:earned:9',JSON.stringify(Object.fromEntries(entries)));
  dispatchEvent(new Event('rozumnyk-progress'));
 });
 for(const [tab,label,cost] of [['Килим','Ромашка',3],['Куточок','Телескоп',6],['Стіл','Кристал світла',4],['Картина','Сатурн',5]]){
  await tap(tab);await tap('Переглянути '+label);await tap('Придбати за '+cost+' ◆')
 }
 assert.deepEqual((await profile()).worn,['flowerRug','prism','scope','saturn']);
 assert.equal((await profile()).owned.length,5);
 await tap('☾ Ніч');await ready();await shot('night');
 await tap('Килим');await tap('Поставити Орбіти');await shot('galaxy');
 await tap('Куточок');await tap('Переглянути Монстера');await tap('Придбати за 3 ◆');
 await tap('Стіл');await tap('Переглянути Грибний ліхтар');await tap('Придбати за 2 ◆');
 await tap('Картина');await tap('Переглянути Захід сонця');await tap('Придбати за 3 ◆');
 await tap('☀ День');await ready();await shot('warm');await capture('room-page');
 assert.deepEqual((await profile()).worn,['orbitRug','mushroom','palm','sunset']);
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 await context.setOffline(true);await page.reload();await ready();
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:846});await fit();
  if(width===390)await shot('mobile');
 }
 await tap('Улюбленці');await tap('Луна');await tap('Моя кімната');await ready();
 await page.locator('.room-view canvas[aria-label*="Луна"]').waitFor();
 await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
   if(type==='webgl2'&&this.closest('.room-view'))return null;
   return original.call(this,type,...args);
  }
 });
 await page.reload();await page.locator('.room-view .uv-location').filter({hasText:'Ілюстрація'}).waitFor();
 await shot('fallback');await fit();await tap('Прибрати Орбіти');
 await open('/universe?grade=8#room');await page.locator('.room-decor').waitFor();await amount(3);
 assert.deepEqual(errors,[]);console.log('Room 3D, previews, balance, swaps, restore, grade separation, mobile, offline and 2D OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})