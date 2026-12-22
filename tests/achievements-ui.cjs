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
 const context=await browser.newContext({viewport:{width:1366,height:940},reducedMotion:'no-preference'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 await page.route('https://**/*',r=>r.abort());

 const open=async url=>page.goto(base+url,{waitUntil:'domcontentloaded'});
 const capture=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../'+name+'.png'})};
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);





 const click=name=>page.getByRole('button',{name,exact:true}).click();
 const balance=page.locator('.xp-balance'),toast=page.locator('.xp-toast');
 const expectXP=async xp=>{await page.waitForFunction(n=>document.querySelector('.xp-balance')?.innerText.trim()===n+' XP',xp)};
 await open('/achievements?grade=7');await page.locator('.xp-grid').waitFor();
 assert.equal(await page.locator('.xp-grid article').count(),12);
 for(const width of [1366,960,390,320]){
  await page.setViewportSize({width,height:920});await fit();
  if(width===1366||width===390)await capture('detail-xp'+width);
 }
 await click('Календар');await page.locator('.xp-dialog[open]').waitFor();await fit();
 await click('Наступний місяць');await click('Попередній місяць');await click('Сьогодні');
 await page.locator('.xp-dialog form input').fill('Вивчити правило');
 await click('Додати до плану');const item=page.locator('.xp-dialog input[type=checkbox]').first();
 await item.check();await expectXP(10);await toast.waitFor();await page.waitForTimeout(550);
 await capture('detail-calendar');await fit();
 await page.keyboard.press('Escape');await page.locator('.xp-dialog').waitFor({state:'detached'});
 await page.reload();await expectXP(10);await click('Календар');await item.uncheck();await item.check();await expectXP(10);
 assert.equal(await toast.count(),0);
 await click('Закрити календар');
 await page.setViewportSize({width:1366,height:940});
 await page.route('**/api/quiz',route=>{
  const {items}=route.request().postDataJSON();
  return route.fulfill({json:{passed:true,total:items.length,score:items.length,review:items.map(()=>({correct:true,correctOption:0}))}});
 });
 for(let attempt=0;attempt<2;attempt++){
  await open('/lesson/physics/1?grade=7');await page.locator('.quiz-steps').waitFor();
  const n=await page.locator('.quiz-steps i').count();assert(n>0);
  for(let j=0;j<n;j++){
   await page.locator('input[name=quiz-'+j+']').first().waitFor({state:'attached'});
   await page.locator('.quiz-options label').first().click();
  }
  await page.locator('.quiz-result').waitFor();await expectXP(55);
  if(!attempt){
   await toast.waitFor();await page.waitForTimeout(600);
   assert.match(await toast.innerText(),/Перший крок/);
   await capture('detail-toast');
   await page.waitForFunction(()=>document.querySelector('.xp-toast')?.innerText.includes('Точно в ціль'));
   await page.waitForTimeout(450);
   await click('Закрити сповіщення');
  }else assert.equal(await toast.count(),0);
 }
 await open('/daily-practice?grade=7');
 const answer=async()=>{const a=await page.locator('form h2').first().innerText();const [,n,b,c]=a.match(/(\d+)x \+ (\d+) = (\d+)/);await page.locator('input[type=number]').fill(String((c-b)/n));await click('Перевірити')};
 await answer();await expectXP(65);await page.reload();await answer();await expectXP(65);assert.equal(await toast.count(),0);
 await open('/missions?grade=7');const boxes=page.locator('.ms-card').first().locator('input[type=checkbox]');
 for(let j=0;j<3;j++)await boxes.nth(j).check();
 await expectXP(95);await boxes.last().uncheck();await boxes.last().check();await expectXP(95);
 await balance.click();await page.locator('.xp-grid').waitFor();await expectXP(95);
 assert.equal(await page.locator('.xp-won').count(),5);
 await open('/achievements?grade=6');await page.locator('.xp-grid').waitFor();await expectXP(0);
 await page.emulateMedia({reducedMotion:'reduce'});await open('/missions?grade=6');
 for(let j=0;j<3;j++)await boxes.nth(j).check();
 await expectXP(30);assert.equal(await toast.evaluate(n=>getComputedStyle(n).animationName),'none');
 assert.deepEqual(errors,[]);console.log('Passed: 12 achievements, calendar, queue, daily and mission XP, retries, grades and reduced motion.');
 }finally{await browser?.close();server.close()} })().catch(e=>{console.error(e);process.exitCode=1})