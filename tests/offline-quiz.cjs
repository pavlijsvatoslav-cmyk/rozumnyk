const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));

const http=require('node:http'),root=path.resolve('dist');
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/index.html'){res.writeHead(308,{Location:'/'});return res.end()}
 if(url.pathname==='/api/quiz'){
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const {items,version,grade}=JSON.parse(Buffer.concat(chunks));
  const bank=require('../functions/data/answers.json')[grade];
  assert.equal(version,'review2');
  const review=items.map(({subjectSlug,lessonId,questionIndex,choiceIndex})=>{
   const lesson=bank[subjectSlug][lessonId-1],correctOption=lesson.control[questionIndex];
   return {correctOption,correct:correctOption===choiceIndex,explanation:lesson.explanations?.[questionIndex]};
  });
  const score=review.filter(t=>t.correct).length;
  res.setHeader('Content-Type','application/json');
  return res.end(JSON.stringify({review,total:items.length,score,passed:score>=5,required:5}));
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


 const shelf='/offline?grade=9',lesson='/lesson/ukr-mova/1?grade=9#quiz';
 const bank=require('../functions/data/answers.json')['9']['ukr-mova'][0];
 const answer=async(i,n)=>{
  await page.locator('#quiz .quiz-count').filter({hasText:'Запитання '+(i+1)+' з'}).waitFor();
  await page.locator('#quiz .quiz-options label').nth(n).click();
 };
 let calls=0;
 page.on('request',r=>{if(r.url()===base+'/api/quiz')calls++});
 await open(shelf);
 await page.getByText(/готові до роботи офлайн/).waitFor();
 await page.locator('.mobile-study select').first().selectOption('ukr-mova');
 await tap('Зберегти предмет офлайн ↓');await page.locator('.shelf article').waitFor();
 await context.setOffline(true);
 await open(lesson);
 await answer(0,(bank.control[0]+1)%3);
 await page.reload();
 await page.getByText('Попередні відповіді відновлено.').waitFor();
 await answer(1,bank.control[1]);
 await open(shelf);
 await tap('Видалити чернетку');await tap('Залишити');
 await page.locator('.pocket-drafts a').click();
 for(let i=2;i<bank.control.length;i++)await answer(i,bank.control[i]);
 await page.locator('.quiz-pending').waitFor();await fit();
 await page.reload();await page.locator('.quiz-pending').waitFor();
 assert.equal(calls,0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('rozumnyk-progress-v3')),null);
 await context.setOffline(false);
 await page.locator('.score-medallion').waitFor();
 assert.equal(await page.locator('.score-medallion strong').innerText(),'5');
 assert.equal(calls,1);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage['rz:quiz-drafts:1']).length),0);
 const progress=await page.evaluate(()=>localStorage['rozumnyk-progress-v3']);
 assert(JSON.parse(progress)['9:ukr-mova:1'].passed);
 console.log('Offline partial and finished drafts, reconnect and server scoring OK');
 await context.setOffline(true);await open(shelf+'#practice');
 await tap('Лише помилки · 1');
 const opts=page.locator('.pocket-options button');
 const first=require('../dist/data/subjects/9/ukr-mova.json').lessons[0].control_work[0];
 await tap(first.options[(bank.control[0]+1)%3]);
 await page.locator('.pocket-check').waitFor();
 assert.equal(await page.locator('.pocket-check p').innerText(),bank.explanations[0]);
 assert.equal(await page.locator('.pocket-options .right').count(),1);
 await fit();await capture('offline-trainer');
 await tap('Підсумок');await tap('Повторити помилки · 1');await tap(first.options[bank.control[0]]);
 await tap('Підсумок');await page.getByText('Правильно · 1 з 1').waitFor();
 await tap('До вибору предмета');await tap('Почати тренування');
 await opts.first().waitFor();
 assert.equal(calls,1);
 assert.equal(await page.evaluate(()=>localStorage['rozumnyk-progress-v3']),progress);
 console.log('Offline mixed and mistakes-only rounds, explanations, retries and score isolation OK');
 await open(lesson);
 await answer(0,0);
 await page.evaluate(()=>{const arr=JSON.parse(localStorage['rz:quiz-drafts:1']);arr[0].signature='old';localStorage['rz:quiz-drafts:1']=JSON.stringify(arr)});
 await page.reload();await page.getByText(/Запитання змінилися/).waitFor();
 await context.setOffline(false);
 for(let i=0;i<bank.control.length;i++)await answer(i,bank.control[i]);
 await page.locator('.score-medallion').waitFor();assert.equal(calls,2);
 assert.equal(await page.locator('.score-medallion strong').innerText(),'6');
 // A repeated set in another order must not shift scoring of the following question.
 const physics=require('../dist/data/subjects/9/physics.json').lessons[0].control_work;
 const keys=require('../functions/data/answers.json')['9'].physics[0].control;
 const {lessonQuestions}=await import('../web/src/lessonChoices.js');
 const shown=lessonQuestions(physics);
 assert(shown.length<physics.length);
 assert(shown.at(-1).sourceIndex>shown.length-1);
 const posted=page.waitForRequest(r=>r.url()===base+'/api/quiz');
 await open('/lesson/physics/1?grade=9#quiz');
 const sets=new Set();
 for(let i=0;i<shown.length;i++){
  await page.locator('#quiz .quiz-count').filter({hasText:'Запитання '+(i+1)+' з'}).waitFor();
  const labels=await page.locator('#quiz .quiz-options label').allTextContents();
  assert.deepEqual(labels,shown[i].options);
  const set=JSON.stringify([...labels].sort());
  assert(!sets.has(set));sets.add(set);
  await fit();
  if(i===1){
   assert.equal(await page.locator('#quiz .quiz-options b').count(),2);
   await capture('lesson-options');
  }
  await answer(i,keys[shown[i].sourceIndex]);
 }
 assert.deepEqual((await posted).postDataJSON().items.map(it=>it.questionIndex),shown.map(q=>q.sourceIndex));
 await page.locator('#quiz .score-medallion').waitFor();
 assert.equal(await page.locator('#quiz .score-medallion strong').innerText(),String(shown.length));
 console.log('No repeated option sets and full score after skipped items OK');
 assert.deepEqual(errors,[]);console.log('Stale draft rejected, ordinary online quiz OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
