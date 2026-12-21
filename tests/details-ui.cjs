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

 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);



 const subjects=new Set();
 const widths=[320,375,540,650,768,821,1024,1366];
 const shot=async name=>{if(process.argv.includes('--screens'))await page.screenshot({path:'../detail-final'+name+'.png'})};
 for(const grade of [5,9,11]){
  await open('/?grade='+grade);await page.locator('.subject-card').first().waitFor();
  const slugs=await page.locator('.subject-card').evaluateAll(links=>links.map(a=>new URL(a.href).pathname.split('/').pop()));
  slugs.forEach(s=>subjects.add(s));
  assert.equal(await page.locator('.subject-card svg.course-art').count(),slugs.length);
  for(const width of widths){
   await page.setViewportSize({width,height:950});await fit();
   const broken=await page.locator('.subject-card').evaluateAll(cards=>cards.filter(card=>{
    const art=card.querySelector('.course-art').getBoundingClientRect();
    const desc=card.querySelector('.subject-description').getBoundingClientRect();
    return desc.top<art.bottom-9||card.scrollWidth>card.clientWidth+3;
   }).map(c=>c.querySelector('h3').textContent));
   assert.deepEqual(broken,[],'Card layout '+grade+' / '+width+': '+broken);
  }
 }
 console.log('Illustrated subjects in three grades:',subjects.size);
 await page.locator('.season-scene select').selectOption('winter');
 await page.locator('.winter-horizon').waitFor();
 await page.setViewportSize({width:375,height:900});
 await page.locator('.winter-display').scrollIntoViewIfNeeded();await shot('winter');
 for(const season of ['spring','summer','autumn']){
  await page.locator('.season-scene select').selectOption(season);
  await page.locator('.landscape').first().waitFor();
  assert.equal(await page.locator('.winter-horizon').count(),0);await fit();
 }
 await page.locator('.lang-toggle>button').click();
 await page.locator('.course-tally').first().getByText('Completed').waitFor();
 await page.locator('.lang-toggle>button').click();
 await page.evaluate(()=>{
  const p={};for(let n=1;n<=32;n++)p['9:geometry:'+n]={score:10,total:12,passed:true};
  localStorage.setItem('rozumnyk-progress-v3',JSON.stringify(p));
 });
 await open('/subject/geometry?grade=9');await page.locator('.topic-detail h3').waitFor();
 assert.match(await page.locator('.subject-hero .course-tally').innerText(),/32\s*\//);
 const inView=()=>page.locator('.rz-path button[aria-pressed=true]').evaluate(button=>{
  const row=button.getBoundingClientRect(),grid=button.parentElement.getBoundingClientRect();
  return row.top>=grid.top-1&&row.bottom<=grid.bottom+1;
 });
 assert(await inView());
 await page.locator('.topic-detail button').last().click();assert(await inView());
 assert.equal(await page.locator('.topic-detail a[href*="/34?"]').count(),0);
 await page.locator('.topic-detail button').first().click();
 await page.locator('.topic-detail a').first().click();await page.locator('.lesson-heading .course-art').waitFor();
 for(const width of widths){await page.setViewportSize({width,height:860});await fit()}
 await page.setViewportSize({width:375,height:820});
 await page.locator('.jump-quiz').click();assert(page.url().endsWith('#quiz'));
 await page.locator('.quiz-options label').first().click();
 await page.locator('.quiz-steps .answered').first().waitFor();
 assert.equal(await page.locator('.quiz-steps .current').count(),1);
 await page.getByRole('button',{name:'Аа · Читання'}).click();
 assert(await page.locator('.lesson-block p:not(.eyebrow)').first().evaluate(p=>parseFloat(getComputedStyle(p).fontSize)>=21));
 await fit();assert.deepEqual(errors,[]);console.log('Details, seasons, English, resume, topic navigation, quiz and reading passed');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
