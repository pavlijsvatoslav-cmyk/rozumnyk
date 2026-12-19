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



 const bank=JSON.parse(fs.readFileSync('functions/data/answers.json'));
 const source=fs.readFileSync('functions/api/quiz.js','utf8').replace('import answerBank from "../data/answers.json";','const answerBank='+JSON.stringify(bank)+';');
 const {onRequestPost}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const check=body=>onRequestPost({request:new Request(base+'/api/quiz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
 const slugs=['biology','geography','informatics','ukr-mova','english'];
 const units=JSON.parse(fs.readFileSync('course_materials/interactive.json'));
 let lessons=0;const seen=new Set();
 for(const grade of [8,9,10,11])for(const slug of slugs){
  const subject=JSON.parse(fs.readFileSync(root+'/data/subjects/'+grade+'/'+slug+'.json'));
  const version=subject.quiz_version;
  for(const [i,l] of subject.lessons.entries()){
   if(!l.interactive)continue;
   lessons++;
   assert.equal(l.control_work.length,6);
   const items=l.control_work.map((q,j)=>{
    seen.add(q.question);
    const row=units[l.interactive].questions.find(r=>r[0]===q.question);
    const index=q.options.indexOf(row[1]);assert(index>=0);
    assert(!('answer' in q));
    return {subjectSlug:slug,lessonId:i+1,questionIndex:j,choiceIndex:j===1?(index+1)%3:index}
   });
   const res=await check({grade,version,items});
   assert.equal(res.status,200);
   const data=await res.json();assert.equal(data.score,5);assert.equal(data.review[1].correct,false);
   assert(data.review.every(q=>q.explanation?.length));
  }
 }
 assert.equal(lessons,60);assert.equal(seen.size,80);
 assert.equal((await check({grade:8,version:'review1',items:[]})).status,409);
 console.log({lessons,questions:seen.size});
 await page.route('**/api/quiz',async route=>{
  const res=await check(route.request().postDataJSON());
  await route.fulfill({status:res.status,contentType:'application/json',body:await res.text()});
 });
 for(const grade of [8,9])for(const slug of slugs){
  await page.setViewportSize({width:grade===8?360:320,height:810});
  await open('/lesson/'+slug+'/1?grade='+grade);
  const lab=page.locator('.ll');await lab.waitFor();
  for(const b of await lab.locator('.ll-choices button').all()){
   await b.click();assert.equal(await b.getAttribute('aria-pressed'),'true');await fit();
  }
  for(const slider of await lab.locator('input').all()){
   const output=lab.locator('[aria-live] strong'),before=await output.innerText();
   await slider.press('ArrowRight');assert.notEqual(await output.innerText(),before);
  }
  if(process.argv.includes('--screens')&&grade===8&&['geography','biology'].includes(slug))await lab.screenshot({path:'../ll-'+slug+'.png'});
  await page.setViewportSize({width:1340,height:915});await fit();
  if(grade===8&&slug==='biology'){
   for(let j=0;j<6;j++)await page.locator('.quiz-question:enabled .quiz-options label').nth((bank['8'].biology[0].control[j]+1)%3).click();
   await page.locator('.answer-review article').first().waitFor();
   assert.equal(await page.locator('.answer-review article').count(),6);
  }
 }
 await page.setViewportSize({width:340,height:810});
 await open('/nmt/simulation?grade=11');await page.locator('.np summary').click();
 const exercise=page.locator('.np form:visible');
 for(const [index,values] of [['125','12,5','−3'],[2,0,3],[1,3,0],[2,1,3],[3,0,1],[0,2,1]].entries()){
  await page.locator('.np [role=group] button').nth(index).click();
  for(const [j,v] of values.entries())if(index)await exercise.locator('select').nth(j).selectOption(String(v));else await exercise.locator('input').nth(j).fill(v);
  await exercise.locator('button').click();assert.equal(await exercise.locator('.np-ok').count(),3);await fit();
 }
 assert.deepEqual(errors,[]);console.log('All diagrams, grading and NMT practice passed');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(String(e).slice(0,600),e.stack?.split('\n').find(line=>line.includes('interactive-ui.cjs')));process.exitCode=1});
