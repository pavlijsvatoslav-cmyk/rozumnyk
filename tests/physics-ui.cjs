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

 const open=async url=>page.goto(base+url,{waitUntil:'domcontentloaded'});
 const capture=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../'+name+'.png'})};
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);




 const {modelsFor,labs,modelForLesson}=await import('../web/src/physics.js');
 const seen=new Set();
 const stage=page.locator('.px-lab canvas');
 const hash=()=>stage.evaluate(c=>c.toDataURL().slice(0,55000));
 for(let grade=5;grade<=11;grade++){
  const slug=grade===5?'science':'physics';
  const lessons=JSON.parse(fs.readFileSync(path.join(root,'data','subjects',String(grade),slug+'.json'),'utf8')).lessons;
  const mapped=lessons.map(l=>modelForLesson(grade,l));
  console.log(grade,'grade:',mapped.filter(Boolean).length,'of',lessons.length,'lessons');
  if(grade>5)assert.deepEqual(lessons.filter((l,i)=>!mapped[i]).map(l=>l.title),[]);
  await open('/lesson/'+slug+'/1?grade='+grade);
  await stage.waitFor();await fit();
  assert.equal(await page.locator('.px-notes h2').innerText(),labs[mapped[0]].name);
  await open('/physics-lab?grade='+grade);
  await stage.waitFor();
  for(const key of modelsFor(grade)){
   assert(labs[key]);if(seen.has(key))continue;
   seen.add(key);
   const m=labs[key];
   await page.locator('#px-model').selectOption(key);
   assert.equal(await page.locator('.px-notes h2').innerText(),m.name);
   await page.waitForFunction(()=>document.querySelector('.px-stage canvas').width>300);
   assert.equal(await page.locator('.px-value output').textContent(),m.read(m.start));
   await page.locator('.px-actions button').first().click();
   const range=page.locator('.px-notes input');
   for(const [action,n] of [['Home',m.min],['End',m.max]]){
    await range.press(action);
    assert.equal(await page.locator('.px-value output').textContent(),m.read(n),key);
   }
   await page.locator('.px-tools button').last().click();
   assert.equal(await page.locator('.px-saved').count(),0);
   await fit();
  }
 }
 assert.equal(seen.size,Object.keys(labs).length);
 console.log(seen.size,'models');
 await page.locator('#px-model').selectOption('generator');
 await stage.scrollIntoViewIfNeeded();
 const before=await hash();
 const playButton=page.locator('.px-tools button').first();
 await playButton.click();await page.waitForTimeout(410);await playButton.click();
 assert((await hash())!==before,'Animation');
 const paused=await hash();await page.waitForTimeout(135);assert((await hash())===paused,'Pause');
 await stage.press('ArrowRight');await page.waitForTimeout(125);assert((await hash())!==paused,'Rotate');
 await page.setViewportSize({width:360,height:800});
 await open('/museum?grade=7');await page.locator('.ax-header a[href*="physics-lab"]').click();
 await stage.waitFor();await fit();
 for(let grade=5;grade<=11;grade++){
  await page.locator('.px-page header nav a[aria-label="'+grade+' клас"]').click();
  await stage.waitFor();await fit();
  await page.locator('.px-actions button').last().click();
  assert.equal(new URL(page.url()).searchParams.get('model'),modelsFor(grade)[1]);
 }
 await open('/lesson/physics/1?grade=9');await stage.waitFor();await fit();
 await capture('detail-inline');
 await open('/lesson/physics/2?grade=9');await page.locator('.locked-card').waitFor();assert.equal(await stage.count(),0);
 assert.deepEqual(errors,[]);
 console.log('3D physics UI passed');
 }finally{await browser?.close();server.close()} })().catch(e=>{console.error(e);process.exitCode=1})