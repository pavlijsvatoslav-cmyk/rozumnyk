const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));

const http=require('node:http'),root=path.resolve('dist');
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/index.html'){res.writeHead(308,{Location:'/'});return res.end()}
 if(url.pathname.startsWith('/api/')){res.setHeader('Content-Type','application/json');return res.end('{"authenticated":true,"available":true,"remaining":6,"limit":6}')}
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
 browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':undefined),headless:true,args:['--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Europe/Kyiv'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 await page.route('https://**/*',r=>r.abort());

 const open=async url=>page.goto(base+url,{waitUntil:'domcontentloaded'});
 const capture=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../'+name+'.png'})};
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);
 const btn=name=>page.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).click();

 await open('/?grade=9');
 await page.locator('.study-doors').waitFor();await fit();
 assert.equal(await page.locator('.study-doors a').count(),3);
 await open('/offline?grade=9');
 await page.getByText(/готові до роботи офлайн/).waitFor();await fit();
 await page.evaluate(()=>{
  const ev=new Event('beforeinstallprompt',{cancelable:true});
  ev.prompt=()=>{window.didPrompt=true};ev.userChoice=Promise.resolve({outcome:'dismissed'});
  window.dispatchEvent(ev);
 });
 await tap('Встановити застосунок');
 assert(await page.evaluate(()=>window.didPrompt));
 await page.locator('.mobile-study select').first().selectOption('ukr-mova');
 await tap('Зберегти предмет офлайн ↓');
 await page.locator('.shelf article').waitFor();
 await page.locator('input[type=time]').fill('00:00');
 await page.locator('.study-fields select').selectOption('expeditions');
 await tap('Зберегти нагадування');
 await page.locator('aside[role=status] a[href*="/expeditions"]').waitFor();
 await tap('Закрити на сьогодні');
 await page.locator('.study-days button').nth(await page.evaluate(()=>(new Date().getDay()+6)%7)).click();
 await tap('Зберегти нагадування');
 assert.equal(await page.locator('aside[role=status] a[href*="/expeditions"]').count(),0);
 await tap('Вимкнути');
 for(const day of ['Пн','Вт','Ср','Чт','Пт','Сб','Нд']){
  if(await btn(day).getAttribute('aria-pressed')==='true')await tap(day);
 }
 assert(await btn('Зберегти нагадування').isDisabled());
 await tap('Пн');await tap('Ср');
 const dl=page.waitForEvent('download');await tap('Завантажити для календаря (.ics)');
 const file=fs.readFileSync(await (await dl).path(),'utf8');
 assert(file.includes('RRULE:FREQ=WEEKLY;BYDAY=MO,WE')&&file.includes('/expeditions?grade=9'));
 await page.locator('.study-days').scrollIntoViewIfNeeded();await capture('mobile-reminders');
 console.log('Study schedule, calendar, install prompt and save OK');
 await context.setOffline(true);
 await open('/lesson/ukr-mova/1?grade=9');await page.locator('.lesson-page').waitFor();
 for(const [route,answers] of Object.entries({
  body:['Гемоглобін','Від серця','Тонка стінка','У кров'],
  city:['На агорі','Дах','Для кращого огляду','Щоб його бачили здалеку'],
  matter:['Один','H₂O','Лінійна','Тетраедр'],
  space:['На Меркурії','Видима нам частка освітленої поверхні','Частинки льоду та інша речовина','Згори над диском']
 })){
  await open('/expeditions?route='+route+'&grade=9');
  for(let i=0;i<4;i++){
   await tap('Наблизити');await tap('Повернути праворуч');await tap('Віддалити');
   await fit();
   if(route==='space'&&i===2){await page.locator('.trip-view').scrollIntoViewIfNeeded();await capture('mobile-saturn')}
   await tap(answers[i]);await page.locator('.trip-layout [role=status]').filter({hasText:'Правильно'}).waitFor();
   if(i<3)await tap('Наступна зупинка →');
  }
  console.log(route,'offline OK')
 }
 assert.equal(await page.evaluate(()=>Object.keys(JSON.parse(localStorage['rz:expeditions:9'])).length),16);
 const adjust=async(name,count)=>{for(let i=0;i<count;i++)await page.getByRole('slider',{name,exact:true}).press('ArrowRight')};
 for(const id of ['architecture','programming','engineering','design']){
  await open('/simulators?job='+id+'&level=4&grade=9');
  await tap('Перевірити рішення →');await page.locator('.job-hint:not(:empty)').waitFor();
  if(id==='architecture')await adjust('Ширина зали',2);
  if(id==='programming'){await tap('<');await adjust('Межа',2)}
  if(id==='engineering'){await adjust('Лампи',2);await adjust('Запас',3)}
  if(id==='design'){await tap('Забронювати місце');await tap('Після кількості місць');await adjust('Висота кнопки',3)}
  await tap('Перевірити рішення →');await page.locator('.job-success').waitFor();await fit();
  console.log(id,'offline OK')
 }
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage['rz:sim1:9']).length),4);
 assert.deepEqual(errors,[]);console.log('Mobile study OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
