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
 const context=await browser.newContext({viewport:{width:1366,height:940},reducedMotion:'no-preference',timezoneId:'Europe/Kyiv'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 await page.route('https://**/*',r=>r.abort());

 const open=async url=>page.goto(base+url,{waitUntil:'domcontentloaded'});
 const capture=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../'+name+'.png'})};
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);
 const shell=page.locator('.app-shell'),dialog=page.locator('.sky-dialog');
 const menu=()=>page.locator('.sky-trigger').click();
 const done=()=>dialog.locator('.sky-done').click();
 const pick=phase=>dialog.locator('[data-phase='+phase+']').click();
 const style=(selector,property)=>page.locator(selector).first().evaluate((el,property)=>getComputedStyle(el)[property],property);
 await open('/?grade=9');await page.locator('.cosmic-hero').waitFor();
 const hour=await page.evaluate(()=>new Date().getHours());
 assert.equal(await shell.getAttribute('data-phase'),hour<5?'night':hour<8?'dawn':hour<17?'day':hour<20?'dusk':'night');
 await menu();
 assert.equal(await dialog.locator('.sky-auto').getAttribute('aria-pressed'),'true');
 for(const [phase,season] of [['dawn','spring'],['day','summer'],['dusk','autumn'],['night','winter']]){
  await pick(phase);await dialog.locator('select').selectOption(season);
  assert.equal(await shell.getAttribute('data-phase'),phase);
  assert.equal(await shell.getAttribute('data-season'),season);
  assert.equal(await page.locator('.season-scene select').inputValue(),season);
  await done();
  await page.waitForTimeout(500);
  assert(await page.locator('.sky-weather i').count()>0);
  await capture('detail-sky-'+phase);
  await menu();
 }
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:780});await fit();
  assert(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  if(width===390)await capture('detail-sky-mobile');
 }
 await dialog.locator('select').selectOption('spring');
 await page.keyboard.press('Escape');
 await page.mouse.move(45,85);await page.waitForTimeout(150);
 assert(await shell.evaluate(el=>!!el.style.getPropertyValue('--sky-x')));
 await page.locator('.landscape button').click();
 assert.equal(await style('.sky-weather i','animationPlayState'),'paused');
 await page.locator('.landscape button').click();
 await menu();await dialog.getByRole('switch').check();await done();
 assert.equal(await page.locator('.sky-weather').count(),0);
 assert.equal(await style('.sky-orb','animationName'),'none');
 await page.locator('.season-scene select').selectOption('winter');
 await page.locator('.winter-poster').waitFor();
 await page.locator('.rz-nav a[href*="/progress"]').first().click();
 await page.waitForURL('**/progress**');await shell.waitFor();
 assert.equal(await shell.getAttribute('data-calm'),'true');
 assert.equal(await shell.getAttribute('data-phase'),'night');
 assert.equal(await style('main','animationName'),'none');
 await menu();await dialog.getByRole('switch').uncheck();
 await dialog.locator('.sky-auto').click();await done();
 await page.goBack();await page.locator('.winter-display').waitFor();
 await page.waitForFunction(()=>document.querySelector('.app-shell').dataset.calm==='false');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>document.querySelector('.app-shell').dataset.calm==='true');
 await menu();assert(await dialog.getByRole('switch').isDisabled());await done();
 assert.deepEqual(errors,[]);
 console.log('Lighting, seasons, small screens, pointer, pause, navigation, saved choices and reduced motion passed');
 }finally{await browser?.close();server.close()} })().catch(e=>{console.error(e);process.exitCode=1})