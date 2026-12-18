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
 browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':undefined),headless:true});
 const context=await browser.newContext({viewport:{width:1366,height:940},reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(()=>{if(!localStorage.getItem('rz:season'))localStorage.setItem('rz:season','"spring"')});
 const open=async url=>page.goto(base+url,{waitUntil:'domcontentloaded'});
 const capture=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../'+name+'.png'})};
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);

 const {models,species}=await import('../web/src/science.js');
 assert.equal(models.length,6);
 for(const m of models){
  const [a,b]=m.controls.map(c=>c.options?c.options.map((_,i)=>i):Array.from({length:1+(c.max-c.min)/c.step},(_,i)=>c.min+i*c.step));
  let reached=false;
  for(const x of a)for(const y of b){
   const v=m.value(x,y);
   assert(Number.isFinite(v));if(m.check(x,y,v))reached=true;
   if(m.id==='atom')assert.equal(species(x,y).levels.reduce((a,b)=>a+b,0),v);
  }
  assert(reached,m.id);
 }
 const lab=page.locator('.sc-lab'),button=t=>lab.getByRole('button',{name:t,exact:true}),out=lab.locator('output');
 const shot=async id=>{
  await lab.evaluate(el=>el.scrollIntoView({behavior:'instant'}));await capture('sci-'+id);
 };
 const want=async text=>assert.equal(await out.innerText(),text);
 async function set(values){
  for(const [i,n] of values.entries()){
   const control=lab.locator('.sc-panel input,.sc-panel select').nth(i);
   if(await control.evaluate(x=>x.tagName==='SELECT'))await control.selectOption(String(n));
   else await control.evaluate((el,value)=>{
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,value);
    el.dispatchEvent(new Event('input',{bubbles:true}))
   },n);
  }
 }
 const solutions=[[25,0],[49,1],[10,300],[3,1],[90,60],[10000,20]];
 await open('/laboratories?grade=8');
 await lab.waitFor();await want('2,01 с');
 assert.equal(await lab.locator('.sc-bob').evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
 await button('Продовжити анімацію').click();
 assert.equal(await lab.locator('.sc-bob').evaluate(e=>getComputedStyle(e).animationPlayState),'running');
 await button('Пауза').click();
 for(const [i,m] of models.entries()){
  await button(m.subject).click();
  await button(m.name).click();
  await page.setViewportSize({width:1320,height:960});
  await fit();await shot(m.id);
  await button('Перевірити умови').click();await lab.locator('.sc-hint').waitFor();
  const before=await out.innerText();
  await button('Запам’ятати результат').click();await set(solutions[i]);
  assert.notEqual(await out.innerText(),before);
  await button('Перевірити умови').click();await lab.locator('.sc-ok').waitFor();
  for(const width of [320,390,900]){
   await page.setViewportSize({width,height:900});await fit();
   if(width===390&&m.id==='gas')await shot('mobile')
  }
  await button('Повернути умови').click();await want(before);
  await button('Спочатку').click();
  assert.equal(await lab.locator('.sc-compare').count(),0);
  console.log(m.name,'OK')
 }
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await open('/lesson/math/1?grade=5');
 const legend=page.locator('#quiz legend');await legend.waitFor();
 assert.equal(await legend.evaluate(e=>getComputedStyle(e).animationName),'cm-rise');
 const beforeQuestion=await legend.innerText();
 await page.locator('#quiz .quiz-options label').first().click();
 await page.locator('#quiz .quiz-count').filter({hasText:'Запитання 2'}).waitFor();
 assert.notEqual(await legend.innerText(),beforeQuestion);
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await legend.evaluate(e=>getComputedStyle(e).animationName),'none');
 await context.setOffline(true);
 await open('/laboratories?grade=6#atom');await lab.waitFor();
 await want('11');await set([0,1]);await want('10');
 assert.deepEqual(errors,[]);
 console.log('Direct links and offline labs OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
