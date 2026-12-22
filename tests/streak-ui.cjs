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
 const context=await browser.newContext({viewport:{width:1366,height:940},reducedMotion:'reduce',timezoneId:'Europe/Kyiv'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 await page.route('https://**/*',r=>r.abort());

 const open=async url=>page.goto(base+url,{waitUntil:'domcontentloaded'});
 const capture=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../'+name+'.png'})};
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);





 const {summarize,dayNumber,daysText}=await import('../web/src/streak.js');
 const day=(y,m,d)=>dayNumber(new Date(y,m-1,d,12));
 assert.equal(day(2028,3,1)-day(2028,2,28),2);
 assert.equal(day(2027,1,1)-day(2026,12,31),1);
 assert.equal(summarize([12,14,11,12],14).current,0);
 assert.equal(summarize([30,31,32,33],34).current,4);
 assert.equal(summarize([30,31,32,33],35).current,0);
 assert.equal(summarize([30,31,32,33,35],35).best,4);
 assert.equal(daysText(22),'22 дні');
 const counter=page.locator('.streak-button'),save=page.locator('.px-actions button').first();
 async function expectCount(value){
  await page.waitForFunction(s=>document.querySelector('.streak-button span')?.textContent===s,String(value));
 }
 async function date(iso){
  await page.clock.setFixedTime(new Date(iso));
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 }
 await date('2026-03-27T21:58:00Z');
 await open('/physics-lab?grade=7');await save.waitFor();await expectCount(0);
 await save.click();await expectCount('1/2');
 await save.click();await expectCount('1/2');await page.reload();await expectCount('1/2');
 await date('2026-03-27T22:01:00Z');
 await open('/missions?grade=8');await expectCount('1/2');
 const boxes=page.locator('.ms-card').first().locator('input[type=checkbox]');
 for(let j=0;j<3;j++)await boxes.nth(j).check();
 await expectCount(2);
 await page.getByText('Стрік відкрито!',{exact:true}).waitFor();
 await capture('detail-run');
 await open('/physics-lab?grade=9');await expectCount(2);
 await date('2026-03-29T12:00:00Z');await save.click();await expectCount(3);
 await date('2026-03-30T12:00:00Z');await save.click();await expectCount(4);
 await page.reload();await expectCount(4);await counter.click();
 await page.locator('.streak-info').waitFor();
 assert.equal(await page.locator('[data-study=true]').count(),4);
 assert.match(await page.locator('.streak-info').innerText(),/Рекорд · 4 дні/);
 await capture('detail-streak');
 for(const width of [390,320]){
  await page.setViewportSize({width,height:892});await fit();
  assert(await page.locator('.xp-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  if(width===390)await capture('detail-streakMobile');
 }
 await page.keyboard.press('Escape');
 await date('2026-03-31T20:59:59Z');await expectCount(4);
 await date('2026-03-31T21:00:00Z');await expectCount(0);
 await page.reload();await expectCount(0);await save.click();await expectCount('1/2');
 await counter.click();assert.match(await page.locator('.streak-info').innerText(),/Рекорд · 4 дні/);
 await page.keyboard.press('Escape');
 await open('/achievements?grade=8');await expectCount('1/2');
 assert.equal(await page.locator('.xp-balance').innerText(),'30 XP');
 await page.evaluate(()=>{localStorage.clear();localStorage.setItem('rozumnyk-progress-v3',JSON.stringify({'7:physics:1':{passed:true,at:Date.now()-86400000}}));});
 await page.reload();await expectCount('1/2');
 await open('/daily-practice?grade=7');
 const a=await page.locator('form h2').first().innerText();const [,n,b,c]=a.match(/(\d+)x \+ (\d+) = (\d+)/);
 await page.locator('input[type=number]').fill(String((c-b)/n));await page.getByRole('button',{name:'Перевірити',exact:true}).click();await expectCount(2);
 assert.deepEqual(errors,[]);console.log('Passed: local midnight, 4 days, skipped day, restart, record, XP, class change, prior results, practice and mobile.');
 }finally{await browser?.close();server.close()} })().catch(e=>{console.error(e);process.exitCode=1})