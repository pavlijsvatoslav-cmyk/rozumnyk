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
 const cards=page.locator('.nl-list article');
 const first=cards.first().locator('a').first();
 const season=page.locator('.season-scene select');
 await open('/?grade=5');
 await first.waitFor();
 assert.equal(await cards.count(),3);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.equal(await page.evaluate(async()=> (await caches.match('/index.html')).redirected),false);
 await capture('spring');
 await page.locator('.next-lessons').screenshot({path:process.argv.includes('--screens')?'../road.png':undefined});
 await fit();
 await page.locator('.landscape.still button').click();
 assert.equal(await page.locator('.landscape.still').count(),0);
 await season.selectOption('summer');
 await page.locator('.boat').waitFor();
 await season.selectOption('autumn');
 await page.reload();
 await page.locator('.autumn-hero .float').waitFor();
 await page.evaluate(()=>{
 localStorage.setItem('rz:last:5','{"slug":"math","id":2}');
 localStorage.setItem('rz:stars:5','[{"href":"/lesson/math/2?grade=5"}]');
 localStorage.setItem('rozumnyk-mistakes-v1','[{"subjectSlug":"math","lessonId":2,"grade":5}]');
 });
 await page.reload();await first.waitFor();
 assert.equal(await page.locator('.nl-list [href="/lesson/math/2?grade=5"]').count(),0);
 await page.evaluate(()=>localStorage.setItem('rozumnyk-progress-v3','{"5:math:1":{"passed":true}}'));
 await page.reload();await first.waitFor();
 assert.equal(await first.getAttribute('href'),'/lesson/math/2?grade=5');
 assert.match(await cards.first().innerText(),/помилки/);
 await cards.first().locator('button').click();
 await page.reload();await first.waitFor();
 assert.notEqual(await first.getAttribute('href'),'/lesson/math/2?grade=5');
 await page.getByText('Повернути відкладені теми').click();
 assert.equal(await first.getAttribute('href'),'/lesson/math/2?grade=5');
 await page.evaluate(()=>localStorage.removeItem('rozumnyk-mistakes-v1'));
 await page.reload();await first.waitFor();
 await page.locator('.next-lessons select').selectOption('math');
 assert.match(await cards.first().innerText(),/Обраний/);
 console.log('Queue and seasons OK');
 await page.getByRole('button',{name:'English',exact:true}).click();
 await page.locator('html[lang=en]').waitFor();
 assert.equal(await page.locator('.grade-picker option:checked').innerText(),'Grade 5');
 const input=page.locator('.search-box input');
 await input.fill('math');
 await page.locator('.subject-card').first().waitFor();
 assert.match(await page.locator('.subject-card').first().innerText(),/Mathematics/);
 for(const width of [1024,820,390,320]){
 await page.setViewportSize({width,height:900});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await fit();
 if(width===390)await capture('spring390')
 }
 await page.getByRole('button',{name:'Українська',exact:true}).click();
 assert.equal(await input.inputValue(),'math');
 assert.match(await page.locator('.subject-card').first().innerText(),/Математика/);
 await page.setViewportSize({width:1240,height:860});
 await page.getByRole('button',{name:'English',exact:true}).click();
 await open('/?grade=11');
 await page.locator('html[lang=en] .subject-card').first().waitFor();
 await first.waitFor();
 assert.deepEqual((await page.locator('body').innerText()).split('\n').filter(x=>/[а-яїіє]/i.test(x)&&x.trim()!=='УКР'),[]);
 await page.getByRole('button',{name:'Українська',exact:true}).click();
 await open('/subject/math?grade=5');
 await page.getByText('Зберегти предмет офлайн ↓').click();
 await page.getByText('✓ Доступно офлайн').waitFor();
 await context.setOffline(true);
 await open('/?grade=5');
 await page.locator('.autumn-hero').waitFor();
 await season.selectOption('winter');
 await page.locator('.winter-hero').waitFor();
 await page.reload();
 await page.locator('.winter-hero').waitFor();
 await open('/offline?grade=5');
 await page.locator('.shelf article a').first().waitFor();
 await capture('shelf');
 await page.locator('.shelf article a').first().click();
 await page.locator('.subject-hero').waitFor();
 await open('/lesson/math/1?grade=5');
 await page.locator('.lesson-heading').waitFor();
 assert((await page.locator('.lesson-heading h1').innerText()).length>2);
 await context.setOffline(false);
 await open('/offline?grade=5');
 await page.getByText('Видалити копію').click();
 await page.locator('.shelf article').waitFor({state:'detached'});
 assert(await page.evaluate(async()=>{
 for(const name of await caches.keys())for(const r of await (await caches.open(name)).keys())if(r.url.includes('/api/')||r.url.includes('/subjects/'))return false;
 return JSON.parse(localStorage.getItem('rozumnyk-progress-v3'))['5:math:1'].passed;
 }));
 assert.deepEqual(errors,[]);
 console.log('English, widths, offline and removal OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
