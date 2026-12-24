const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));

const http=require('node:http'),root=path.resolve('dist');
let handle;
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/index.html'){res.writeHead(308,{Location:'/'});return res.end()}
 if(url.pathname==='/api/progress'){
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const r=await handle(req,Buffer.concat(chunks).toString());
  res.writeHead(r.status,{'Content-Type':'application/json'});res.end(await r.text());return;
 }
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
 const {DatabaseSync}=require('node:sqlite'),{readFileSync}=fs;
 const {progress}=await import('../server/progress.js'),{hash,COOKIE}=await import('../server/tutor.js');
 const db=new DatabaseSync(':memory:');
for(const file of ['0001_tutor','0007_study_progress'])db.exec(readFileSync('migrations/'+file+'.sql','utf8'));
const env={TUTOR_DB:{prepare(q){return {async run(){return {meta:db.prepare(q).run()}},bind(...vals){return {async first(){return db.prepare(q).get(...vals)},async run(){return {meta:db.prepare(q).run(...vals)}}}}}}}};
const now=Date.now(),origin='https://study.local';
for(const letter of ['a','b','c']){
 const id=letter==='c'?'guest':'email:'+letter;
 db.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run(id,letter,now);
 db.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(letter.repeat(64)),id,now+600000);
}

 handle=(req,body)=>progress(new Request(origin+req.url,{method:req.method,headers:{Origin:origin,'Content-Type':'application/json',Cookie:COOKIE+'='+'a'.repeat(64)},body:body||undefined}),env,{9:{geometry:[{},{},{},{}]}},now);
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
 await open('/universe?grade=9');
 await page.locator('#uv-name').fill('Орбіта');await tap('Зберегти');
 await tap('Улюбленці');await tap('Хмарка');await tap('Крамниця');
 await tap('Приміряти — Сонячна корона');await tap('Придбати Сонячна корона за 3');
 await page.evaluate(()=>localStorage.setItem('rozumnyk-progress-v3',JSON.stringify(Object.fromEntries([1,2,3,4].map(i=>['9:geometry:'+i,{passed:true,score:4,total:5,at:Date.now()}])))));
 await page.reload();await tap('Будівництво');
 for(const name of ['Дім','Бібліотека','Лабораторія'])await tap('Збудувати · '+name);
 await tap('Ніч');await tap('Сніг');
 await tap('Перевірити вхід');await tap('Зберегти в акаунті');
 await page.locator('.uv-sync [role=status]').filter({hasText:'Збережено'}).waitFor();
 await page.locator('.uv-sync').scrollIntoViewIfNeeded();await fit();await capture('detail-save');
 const other=await browser.newPage({viewport:{width:390,height:840},reducedMotion:'reduce'});
 other.on('pageerror',e=>errors.push(e.message));other.setDefaultTimeout(15000);
 await other.route('https://**/*',r=>r.abort());
 const click2=name=>other.getByRole('button',{name,exact:true}).click();
 await other.goto(base+'/universe?grade=9');
 await click2('Перевірити вхід');await click2('Відновити');
 await other.locator('.uv-sync [role=status]').filter({hasText:'відновлено'}).waitFor();
 await click2('Будівництво');
 for(const name of ['Дім','Бібліотека','Лабораторія'])await other.getByRole('button',{name:'Прибрати · '+name,exact:true}).waitFor();
 const climates=async()=>other.locator('.uv-town button[aria-pressed=true]').allTextContents();
 assert.deepEqual(await climates(),['Ніч','Сніг']);
 assert.equal(await other.locator('.uv-landscape').count(),2);
 const restored=await other.evaluate(()=>JSON.parse(localStorage.getItem('rz:universe:1:9')));
 assert.notEqual(restored.name,'Орбіта');assert.deepEqual({...restored,name:'Орбіта'},await profile());
 assert.equal(await other.evaluate(()=>JSON.parse(localStorage.getItem('rozumnyk-progress-v3'))?.['9:geometry:1']?.score),4);
 assert(await other.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 if(process.argv.includes('--screens'))await other.locator('.uv-sync').screenshot({path:'../detail-restore.png'});
 await click2('День');await click2('Дощ');await click2('Прибрати · Дім');
 await other.getByRole('checkbox',{name:'Переносити будівлі, час доби й погоду'}).uncheck();
 await click2('Відновити');
 await other.locator('.uv-sync [role=status]').filter({hasText:'відновлено'}).waitFor();
 assert.deepEqual(await climates(),['День','Дощ']);
 await click2('Зберегти в акаунті');
 await other.locator('.uv-sync [role=status]').filter({hasText:'Збережено'}).waitFor();
 await other.reload();await click2('Перевірити вхід');await click2('Відновити');
 await other.locator('.uv-sync [role=status]').filter({hasText:'відновлено'}).waitFor();
 await click2('Будівництво');
 assert.deepEqual(await climates(),['Ніч','Сніг']);
 await other.getByRole('button',{name:'Прибрати · Дім'}).waitFor();
 console.log('Island transfer, buildings, weather, opt-out OK');
 await open('/battle?grade=9');await tap('Українська мова');
 await page.evaluate(()=>{Math.random=()=>.1});await tap('Почати битву →');
 const bank=[],wrong=[];
 for(let i=0;i<6;i++){
  const question=await page.locator('.duel h2').innerText(),options=page.locator('.duel-row button');
  await options.first().click();
  const answer=await page.locator('.duel [data-result=yes]').innerText();
  if(await options.first().innerText()!==answer)wrong.push({question,answer});
  bank.push({question,answer,options:await options.allInnerTexts()});
  await tap(i===5?'Результат':'Далі →');
 }
 const link=await page.locator('.duel-share input').inputValue();
 assert(link.startsWith(base+'/battle?grade=9#duel=1.9.words.'));
 const score=await page.locator('.duel h2').innerText();assert(wrong.length>0);
 await page.locator('.duel-share').scrollIntoViewIfNeeded();await capture('detail-score');
 await tap('Повторити помилки ('+wrong.length+')');
 for(const row of wrong){
  assert.equal(await page.locator('.duel-retry h2').innerText(),row.question);
  await tap(row.answer);await tap('Далі →');
 }
 assert.equal(await page.locator('.duel-retry h2').innerText(),'Тепер усе правильно!');
 await tap('До результату');assert.equal(await page.locator('.duel h2').innerText(),score);
 await other.goto(link);await click2('Прийняти виклик →');
 for(let i=0;i<6;i++){
  assert.equal(await other.locator('.duel h2').innerText(),bank[i].question);
  assert.deepEqual(await other.locator('.duel-row button').allInnerTexts(),bank[i].options);
  await click2(bank[i].answer);await click2(i===5?'Результат':'Далі →');
 }
 assert((await other.locator('.duel h2').innerText()).includes('6 : '+(6-wrong.length)));
 assert(await other.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const perfect=await other.locator('.duel-share input').inputValue();
 await page.goto(perfect);await page.reload();
 await page.getByText(/Друг набрав 6 із 6/).waitFor();
 assert.deepEqual(errors,[]);console.log('Same six questions and choices, practice and scores OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
