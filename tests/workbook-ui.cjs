const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));

const http=require('node:http'),root=path.resolve('dist');
let fixture;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(fixture&&url.pathname==='/data/subjects/9/algebra.json'){
  res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(fixture))
 }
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


 const examples=new Map();let count=0;
 for(let grade=6;grade<=11;grade++)for(const slug of ['algebra','geometry','physics','chemistry']){
  const data=JSON.parse(fs.readFileSync(path.join(root,'data/subjects',String(grade),slug+'.json')));
  for(const lesson of data.lessons){
   assert(lesson.explain&&lesson.worked?.length,lesson.title);count++;
   for(const problem of lesson.worked){
    assert([4,5].includes(problem.length)&&problem.every(Boolean));
    examples.set(problem[0],problem)
   }
  }
 }
 console.log(count,'lessons',examples.size,'examples');
 const wb=page.locator('.wb');
 for(const [slug,g,w] of [['algebra',9,320],['geometry',9,1280],['physics',9,390],['chemistry',9,320],['physics',7,820],['geometry',6,390]]){
  await page.setViewportSize({width:w,height:900});
  await open('/lesson/'+slug+'/1?grade='+g);
  await wb.waitFor();await fit();
  assert(await page.locator('.lesson-block').first().isVisible());
  assert.equal(await page.locator('.example-card').count(),0);
  if(await wb.locator('details').count()){
   await wb.locator('summary').first().click();await fit();await wb.locator('summary').first().click()
  }
  if(process.argv.includes('--screens'))await wb.screenshot({path:'../wb-'+slug+g+'.png'})
 }
 await open('/lesson/math/1?grade=5');await page.locator('.example-card').waitFor();
 // Render the entire library in a single temporary lesson, without modifying the course.
 fixture=JSON.parse(fs.readFileSync(path.join(root,'data/subjects/9/algebra.json')));
 fixture.lessons[0].worked=[...examples.values()];
 await page.setViewportSize({width:320,height:880});
 await open('/lesson/algebra/1?grade=9');
 await page.waitForFunction(n=>document.querySelectorAll('.wb-problem').length===n,examples.size);
 await wb.locator('details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 await fit();
 assert.equal(await page.locator('.wb-problem svg').count(),[...examples.values()].filter(x=>x.length===5).length);
 const overflow=await wb.locator('.wb-math').evaluateAll(nodes=>nodes.filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>n.textContent));
 assert.deepEqual(overflow,[]);
 assert(await wb.locator('mfrac').count()>20);
 assert(await wb.locator('msqrt').count()>3);
 assert.deepEqual(errors,[]);console.log('Workbook UI passed')
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
