const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));

const http=require('node:http'),root=path.resolve('dist');
const reads=[],server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname.startsWith('/data/search-'))reads.push(url.pathname);
 if(url.pathname==='/data/search-10.json'&&reads.filter(p=>p===url.pathname).length===1){res.writeHead(503);return res.end()}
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

 const input=page.locator('.search-box input'),all=page.locator('.find-scope button').last();
 const cards=page.locator('.find-list a'),status=page.locator('.find-filters select').nth(1);
 const go=async()=>{await open('/?grade=5#search');await input.waitFor()};
 await go();
 await page.locator('.nl-list article').first().waitFor();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert(await input.evaluate(el=>document.activeElement===el));
 await input.fill('дроб');await cards.first().waitFor();
 assert.deepEqual([...new Set(reads)],['/data/search-5.json']);
 await all.click();await page.locator('.find-results p[role=status] button').click();
 await page.locator('.find-results p[role=status]').waitFor({state:'detached'});
 await page.locator('.find-filters h3').getByText(/54$/).waitFor();
 assert.equal(new Set(reads).size,7);
 assert.equal(await cards.count(),8);
 await page.getByText('Показати ще теми',{exact:true}).click();assert.equal(await cards.count(),20);
 await input.fill('Складне речення');
 await page.locator('.find-years button').filter({hasText:'9 клас'}).click();
 await page.locator('.find-filters select').first().selectOption('ukr-mova');
 await page.locator('.find-years button').filter({hasText:'9 клас'}).click();
 await page.locator('#subjects').evaluate(el=>el.scrollIntoView({behavior:'instant'}));assert.equal(await page.locator('#subjects .section-heading>p').innerText(),'9 клас');await capture('find9');await fit();
 await page.setViewportSize({width:390,height:850});
 await page.locator('#subjects').evaluate(el=>el.scrollIntoView({behavior:'instant'}));await capture('find390');await fit();
 await page.setViewportSize({width:320,height:850});await fit();
 assert.equal(await cards.first().getAttribute('href'),'/lesson/ukr-mova/1?grade=9');
 await status.selectOption('locked');
 const card=page.locator('.find-list a[href*="#topic-6"]').first();
 const target=await card.getAttribute('href');
 assert.match(target,/subject\/ukr-mova\?grade=[67]#topic-6/);
 await card.click();await page.locator('.rz-path button[aria-pressed=true]').waitFor();
 assert.match(await page.locator('.rz-path button[aria-pressed=true]').innerText(),/6$/);
 await page.getByText(/Продовжити з теми 1 →/).first().waitFor();
 await page.goBack();
 await cards.first().waitFor();
 assert.equal(await input.inputValue(),'Складне речення');
 assert.equal(await status.inputValue(),'locked');
 await input.fill('зв’язку');await cards.first().waitFor();
 const total=await page.locator('.find-filters h3').innerText();
 await input.fill("зв'ЯЗКУ");assert.equal(await page.locator('.find-filters h3').innerText(),total);
 await input.fill("складне речення");await page.locator('.find-list a[href="/lesson/ukr-mova/1?grade=9"]').first().click();
 await page.locator('.lesson-heading h1').waitFor();
 await go();
 await page.evaluate(()=>{localStorage.setItem('rozumnyk-progress-v3','{"9:ukr-mova:1":{"passed":true}}');window.dispatchEvent(new Event('rozumnyk-progress'))});
 await all.click();await input.fill('складне речення');
 await page.locator('.find-list a[data-state=done]').waitFor();
 await status.selectOption('done');
 assert.equal(await cards.count(),1);
 await input.press('Escape');
 assert.equal(await input.inputValue(),'');
 await input.fill('математика');
 await page.locator('.subject-card').first().waitFor();
 await input.fill('щщщщщщщ');
 await page.locator('.find-empty button').click();
 await page.locator('.find-empty').waitFor();
 assert.equal(await all.getAttribute('aria-pressed'),'true');
 await input.fill('physics');
 await page.locator('.find-courses a').first().waitFor();
 await page.getByRole('button',{name:'English',exact:true}).click();
 await page.getByRole('button',{name:'Grades 5–11',exact:true}).waitFor();await fit();
 await page.getByRole('button',{name:'Українська',exact:true}).click();
 console.log('Search, failure recovery, filters, locked and unlocked navigation, English and mobile passed');
 await open('/subject/math?grade=5');
 await page.getByText('Зберегти предмет офлайн ↓').click();
 await page.getByText('✓ Доступно офлайн').waitFor();
 await context.setOffline(true);
 await go();await all.click();await input.fill('дроб');
 await cards.first().waitFor();
 assert(await cards.evaluateAll(list=>list.every(x=>x.href.includes('/math')&&x.href.includes('grade=5'))));
 await input.fill('українська');
 await page.locator('.find-empty').waitFor();
 assert.equal(await page.locator('.find-courses a').count(),0);
 assert.deepEqual(errors,[]);
 console.log('Offline matches limited to saved subjects');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
