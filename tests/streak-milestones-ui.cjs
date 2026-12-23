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






 await page.clock.setFixedTime(new Date('2026-12-10T12:00:00Z'));
 const days=[2,15,30,75,100,200,300];
 const effects=['sm-ember','sm-loop','sm-fall','sm-spread','sm-beam','sm-turn','sm-land'];
 const number=page.locator('.streak-button span');
 const notice=page.locator('.sm-live');
 const save=page.locator('.px-actions button').first();
 await open('/physics-lab?grade=7');await save.waitFor();
 async function setup(day){
  await page.evaluate(n=>{
   const today=Date.UTC(2026,11,10)/86400000;
   localStorage.setItem('rz:study-days:v1',JSON.stringify(Array.from({length:n-1},(_,i)=>today-i-1)));
  },day);
  await page.reload();await save.waitFor();
  assert.equal(await number.innerText(),day===2?'1/2':String(day-1));
  assert.equal(await notice.count(),0);
  await save.click();
 }
 for(const [i,day] of days.entries()){
  await page.setViewportSize({width:i%2?320:1366,height:870});
  await setup(day);
  await notice.waitFor();
  assert.equal(await notice.getAttribute('data-milestone'),String(day));
  assert.equal(await number.innerText(),String(day));
  assert(await notice.evaluate((n,name)=>n.getAnimations({subtree:true}).some(a=>a.animationName===name),effects[i]));
  await page.waitForTimeout(880);
  assert(await notice.evaluate(n=>n.getBoundingClientRect().left>=0&&n.getBoundingClientRect().right<=innerWidth+1&&n.scrollWidth<=n.clientWidth+1));
  if(process.argv.includes('--screens')){
   const r=await notice.boundingBox();
   await page.screenshot({path:'../detail-day'+day+'.png',clip:{x:r.x-9,y:r.y-9,width:r.width+18,height:r.height+18}});
  }
  if(i===0)await notice.waitFor({state:'detached',timeout:7000});
  else await notice.locator('button').click();
  await save.click();assert.equal(await notice.count(),0);
  console.log('Day',day,effects[i]);
 }
 await page.reload();await save.waitFor();assert.equal(await notice.count(),0);
 await setup(16);await page.locator('.xp-toast').waitFor();
 assert.equal(await notice.count(),0);
 await page.setViewportSize({width:390,height:830});
 await open('/achievements?grade=7');await page.locator('.sm-preview summary').click();
 const choices=page.locator('.sm-preview button');
 assert.equal(await choices.count(),7);
 for(let i=0;i<7;i++){
  await choices.nth(i).click();
  assert.equal(await page.locator('.sm-preview .sm-card').getAttribute('data-milestone'),String(days[i]));
  await fit();
 }
 await page.locator('.sm-preview .sm-card').scrollIntoViewIfNeeded();await page.waitForTimeout(950);await capture('detail-demo');
 assert.equal(await number.innerText(),'16');
 assert.equal(await page.locator('.xp-balance').innerText(),'0 XP');
 await open('/achievements?grade=7#streak');await page.locator('.sm-preview .sm-card').waitFor();
 await page.emulateMedia({reducedMotion:'reduce'});
 await open('/physics-lab?grade=7');await save.waitFor();await setup(300);await notice.waitFor();
 assert.equal(await notice.evaluate(n=>n.getAnimations({subtree:true}).length),0);
 assert.deepEqual(errors,[]);console.log('Passed milestones, preview, replay protection, reduced motion, adjacent days and mobile');
 }finally{await browser?.close();server.close()} })().catch(e=>{console.error(e);process.exitCode=1})