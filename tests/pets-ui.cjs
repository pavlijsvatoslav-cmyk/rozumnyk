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
 await open('/universe?grade=9#pets');
 const view=page.locator('.uv-view');
 const status=page.locator('.uv-growth-title h3');
 async function xp(value,stage){
  await page.evaluate(value=>{
   const rows=Array.from({length:Math.max(0,value/5-1)},(_,i)=>['plan:'+new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10),true]);
   localStorage.setItem('rz:earned:9',JSON.stringify(Object.fromEntries(rows)));
   dispatchEvent(new Event('rozumnyk-progress'));
  },value);
  await page.locator('.uv-growth-title').getByText(value+' XP',{exact:true}).waitFor();
  assert.equal(await status.innerText(),'Етап росту '+stage+' з 4');
  assert.equal(await page.locator('.uv-growth li button').count(),stage);
 }
 await page.locator('.uv-location').filter({hasText:'3D'}).waitFor();
 const shot=async name=>{
  await page.waitForTimeout(340);
  if(process.argv.includes('--screens'))await view.screenshot({path:'../pet-'+name+'.png'})
 };
 await xp(0,1);await tap('Стрибок');await shot('small');
 await xp(95,1);await xp(100,2);await page.getByText('Новий трюк · Пірует',{exact:true}).waitFor();await tap('Пірует');await shot('turn');
 await xp(495,2);await xp(500,3);
 for(const [name,move] of [['Іскра','Вогняне коло'],['Луна','Місячний танець'],['Хмарка','Листопад']]){
  await tap(name);await shot(name);await tap(move);
  assert((await page.locator('.uv-panel [role=status]').innerText()).includes(move));await shot(move);
 }
 await xp(995,3);await xp(1000,4);await tap('Політ');await shot('flight');
 await tap('Пауза');await tap('Погратися');assert.equal(await view.locator('.uv-hearts').count(),0);
 await tap('Продовжити');await tap('Луна');await shot('moon');
 await view.scrollIntoViewIfNeeded();await capture('pet-page');
 await tap('Профіль');await shot('world');await tap('Улюбленці');
 for(const width of [320,390,760,1024,1440]){
  await page.setViewportSize({width,height:846});await fit();
 }
 await page.setViewportSize({width:390,height:846});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const supported=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
   if(type==='webgl2'&&this.closest('.uv-view'))return null;
   return supported.call(this,type,...args);
  }
 });
 await page.reload();await page.locator('.uv-location').filter({hasText:'Ілюстрація'}).waitFor();
 await tap('Політ');await shot('flat');
 assert.equal(await page.locator('.uv-flat-pet').count(),1);
 assert.equal(await view.locator('.uv-hearts').count(),0);
 await open('/universe?grade=8#pets');await status.waitFor();
 assert.equal(await status.innerText(),'Етап росту 1 з 4');
 assert.deepEqual(errors,[]);console.log('All 4 growth stages, 3 companions, tricks, pause, 2D, layout and grades OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
