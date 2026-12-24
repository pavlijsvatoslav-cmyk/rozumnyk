const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));

const http=require('node:http'),root=path.resolve('dist');
let handle;
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/index.html'){res.writeHead(308,{Location:'/'});return res.end()}
 if(url.pathname==='/api/league'){
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const r=await handle(req,Buffer.concat(chunks).toString());
  res.writeHead(r.status,{'Content-Type':'application/json'});res.end(await r.text());return;
 }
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
 const {DatabaseSync}=require('node:sqlite'),{readFileSync}=fs;
 const {league}=await import('../server/league.js'),{hash,COOKIE}=await import('../server/tutor.js');
 const db=new DatabaseSync(':memory:');
for(const file of ['0001_tutor','0007_study_progress'])db.exec(readFileSync('migrations/'+file+'.sql','utf8'));
const env={TUTOR_DB:{prepare(q){return {async run(){return {meta:db.prepare(q).run()}},bind(...vals){return {async all(){return {results:db.prepare(q).all(...vals)}},async first(){return db.prepare(q).get(...vals)},async run(){return {meta:db.prepare(q).run(...vals)}}}}}}}};
const now=Date.now(),origin='https://study.local';
for(const letter of ['a','b','c']){
 const id=letter==='c'?'guest':'email:'+letter;
 db.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run(id,letter,now);
 db.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(letter.repeat(64)),id,now+600000);
}

 handle=(req,body)=>league(new Request(origin+req.url,{method:req.method,headers:{Origin:origin,'Content-Type':'application/json',Cookie:COOKIE+'='+'a'.repeat(64)},body:body||undefined}),env,now);
 browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':undefined),headless:true,args:['--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1366,height:940},reducedMotion:'reduce',timezoneId:'Europe/Kyiv'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 await page.route('https://**/*',r=>r.abort());

 const open=async url=>page.goto(base+url,{waitUntil:'domcontentloaded'});
 const capture=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../'+name+'.png'})};
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);
 const btn=name=>page.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).click();

 await open('/mentor?grade=9');
 await page.evaluate(()=>{
  localStorage.setItem('rozumnyk-mistakes-v1',JSON.stringify([{id:'9:ukr-mova:1:0',grade:9,subjectSlug:'ukr-mova',lessonId:1,questionIndex:0,question:'Вибери слово',options:['Книга','123'],correctIndex:0}]));
  localStorage.setItem('rozumnyk-progress-v3',JSON.stringify(Object.fromEntries([1,2,3,4].map(i=>['9:ukr-mova:'+i,{passed:true,total:4,score:4,at:Date.now()}]))));
 });
 await page.reload();await page.locator('.path-grid nav button').filter({hasText:'Сьогодні'}).click();
 await page.locator('.path-task').waitFor();await tap('123');await tap('Книга');await tap('Запитати ШІ');
 assert((await page.locator('.tutor-panel textarea').inputValue()).includes('Вибери слово'));
 await fit();await capture('path-mentor');console.log('Mentor OK');
 await open('/league?grade=9');await tap('Взяти участь');
 for(let i=0;i<10;i++)await page.locator('.path-practice button').first().click();
 await tap('Надіслати 10 відповідей');await page.getByText('Мої нагороди').waitFor();
 await tap('Вийти з ліги й приховати результат');await btn('Взяти участь').waitFor();console.log('League OK');
 await open('/universe?grade=9');await tap('Будівництво');
 for(const n of ['Дім','Бібліотека','Лабораторія'])await tap('Збудувати · '+n);
 await tap('Ніч');await tap('Сніг');
 await page.locator('.uv-location').filter({hasText:'3D'}).waitFor();
 await page.locator('.uv-view').scrollIntoViewIfNeeded();await capture('path-town');await page.reload();await tap('Будівництво');await btn('Прибрати · Лабораторія').waitFor();
 console.log('Town OK');
 await open('/expeditions?grade=9');
 for(const name of ['Організм','Стародавні міста','Атоми та молекули','Космос']){
  await tap(name);
  for(let i=0;i<4;i++){
   await tap('Наблизити');await tap('Повернути праворуч');await fit();
   if(i===0)await capture('path-trip-'+name.slice(0,2));
   if(i<3)await tap('Наступна зупинка →');
  }
 }
 console.log('Expeditions OK');
 await open('/simulators?job=programming&grade=9');
 for(let i=0;i<8;i++)await tap(i<4?'Праворуч':'Вниз');
 await tap('Перевірити рішення →');await page.locator('.job-success').waitFor();
 await open('/simulators?job=architecture&grade=9');
 const sliders=page.getByRole('slider');
 await sliders.first().press('ArrowRight');for(let i=0;i<3;i++)await sliders.last().press('ArrowRight');
 await tap('Перевірити рішення →');await page.locator('.job-success').waitFor();
 console.log('Simulators OK');
 await open('/offline?grade=9');await tap('Зберегти нагадування');await tap('Вимкнути');
 const dl=page.waitForEvent('download');await tap('Завантажити для календаря (.ics)');
 assert(fs.readFileSync(await (await dl).path(),'utf8').includes('RRULE:FREQ=DAILY'));
 console.log('Reminder OK');
 await page.setViewportSize({width:360,height:790});
 for(const route of ['mentor','league','universe','offline','simulators','expeditions']){
  await open('/'+route+'?grade=9');
  await page.locator('main h1').first().waitFor();await page.waitForTimeout(350);await fit();
 }
 await open('/subject/ukr-mova?grade=9');await tap('Зберегти предмет офлайн ↓');
 await page.getByText('✓ Доступно офлайн',{exact:true}).first().waitFor();
 await context.setOffline(true);
 await open('/expeditions?grade=9');await tap('Наблизити');
 await open('/lesson/ukr-mova/1?grade=9');await page.locator('.lesson-page').waitFor();
 console.log('Offline OK');
 assert.deepEqual(errors,[]);console.log('Mobile OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
