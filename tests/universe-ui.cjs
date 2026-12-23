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
 const btn=name=>page.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).click();
 const crystals=()=>page.locator('.uv-wallet strong').textContent();
 const profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('rz:universe:1:9')));
 const widths=async()=>{for(const width of [320,375,540,768,1024,1440]){
  await page.setViewportSize({width,height:870});await fit();
 }};
 await open('/?grade=9');
 await page.locator('.hero-actions a[href*="universe"]').click();
 await page.locator('.uv').waitFor();
 assert.equal(await crystals(),'3');
 await page.locator('#uv-name').fill('Орбіта');await tap('Зберегти');
 await tap('Хвиля');await tap('Улюбленці');await tap('Хмарка');await tap('Погратися');
 await tap('Світи');await tap('Сад сакур');
 await tap('Крамниця');
 await tap('Приміряти — Сонячна корона');assert.equal(await crystals(),'3');
 await tap('Придбати Сонячна корона за 3');assert.equal(await crystals(),'0');
 await tap('Зняти Сонячна корона');await tap('Одягнути Сонячна корона');
 assert.equal(await crystals(),'0');assert(await btn('Придбати Бант улюбленця за 3').isDisabled());
 await page.reload();await page.locator('.uv').waitFor();
 assert.deepEqual(await profile(),{name:'Орбіта',hero:'aqua',pet:'panda',world:'rose',owned:['crown'],worn:['crown'],wins:[]});
 await page.emulateMedia({reducedMotion:'reduce'});
 await widths();await tap('Крамниця');await widths();
 await page.setViewportSize({width:390,height:840});
 await page.waitForTimeout(750);await capture('detail-island-mobile');
 await page.locator('.uv-links a[href*="battle"]').click();
 await page.locator('.duel').waitFor();
 await widths();await capture('detail-duel');
 const {rounds}=await import('../web/src/rounds.js');
 await page.evaluate(()=>{Math.random=()=>.1});
 const bank=rounds(9,190000);
 for(let match=0;match<2;match++){
  await tap(match?'Зіграти ще':'Почати битву →');
  for(const [i,q] of bank.entries()){
   await page.locator('.duel-row button').filter({hasText:new RegExp('^'+q.answer+'$')}).click();
   await tap(i===5?'Результат':'Далі →');
  }
  assert.match(await page.locator('.duel h2').textContent(),/перемога/i);
  assert.deepEqual((await profile()).wins,['math']);
 }
 await tap('Інший напрям');assert.deepEqual(errors,[]);
 for(const course of ['Українська мова','Природознавство']){
  await tap(course);await tap('Почати битву →');
  for(let i=0;i<6;i++){
   await page.locator('.duel-row button').first().click();
   assert.equal(await page.locator('[data-result=yes]').count(),1);
   await tap(i===5?'Результат':'Далі →');
  }
  await tap('Інший напрям');
 }
 await open('/universe?grade=9');await page.locator('.uv').waitFor();
 assert.equal(await crystals(),String((await profile()).wins.length*3));
 await page.locator('.grade-picker select').selectOption('6');
 await page.waitForURL('**/universe?grade=6');await page.locator('.uv').waitFor();
 assert.equal(await crystals(),'3');assert.equal(await page.locator('#uv-name').inputValue(),'Комета');
 await page.evaluate(()=>{
  const rows={};for(let i=1;i<=6;i++)rows['9:geometry:'+i]={passed:true,score:4,total:5};
  localStorage.setItem('rozumnyk-progress-v3',JSON.stringify(rows));
 });
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
   if(type==='webgl2'&&this.closest('.uv-view'))return null;
   return original.call(this,type,...args);
  };
 });
 await open('/universe?grade=9');
 await page.locator('.uv-location').filter({hasText:'Ілюстрація'}).waitFor();
 assert.match(await page.locator('.uv-id').innerText(),/Шукач зірок/);
 assert.equal(+await crystals(),13+(await profile()).wins.length*3);
 await tap('Улюбленці');assert.match(await page.locator('.uv-panel').innerText(),/Етап росту 2/);
 const asked=[];
 await page.route('**/api/tutor',r=>{
  const body=r.request().method()==='POST'?r.request().postDataJSON():null;
  if(body)asked.push(body.style);
  return r.fulfill({json:{available:true,authenticated:true,remaining:6-asked.length,limit:6,
   ...(body?{answer:body.style==='cards'?'Перше || Один\nДруге || Два':'Навчальна відповідь для тесту.'}:{})}});
 });
 await open('/tutor?grade=9');
 for(const mode of ['Картки','Тренування','План на 3 дні']){
  await tap(mode);await page.locator('.tutor-panel textarea').fill('Повторімо дроби');
  await tap('Надіслати запитання');
  if(mode==='Картки'){
   await tap('Показати відповідь');await tap('Повторити пізніше');
   assert.equal(await page.locator('.coach-cards h3').innerText(),'Друге');
   await tap('Показати відповідь');await tap('Знаю ✓');
   await tap('Показати відповідь');await tap('Знаю ✓');await tap('Почати ще раз');
   assert.equal(asked.length,1);
  }
  await page.locator('.tutor-panel textarea:enabled').waitFor();
 }
 assert.deepEqual(asked,['cards','coach','plan']);await widths();
 assert.deepEqual(errors,[]);console.log('Profile, inventory, rewards, battle, grades, 2D fallback, layouts and AI modes passed');
 }finally{await browser?.close();server.close()} })().catch(e=>{console.error(e);process.exitCode=1})