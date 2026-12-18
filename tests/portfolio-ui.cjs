const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));

const http=require('node:http'),root=path.resolve('dist');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/index.html'){res.writeHead(308,{Location:'/'});return res.end()}
 if(url.pathname==='/api/community'){
  const items=Array.from({length:10},(_,i)=>({id:'12345678-1054-4908-90af-00000000000'+i,kind:['quiz','project','presentation','text'][i%4],author:'Астроном',title:'Будова Сонячної системи '+i,status:'published',subject:'Фізика',summary:'Як утворилися планети навколо Сонця та чому на них різний клімат?',votes:i,rating:i?4.5:null,grade:7}));
  const ids=url.searchParams.get('ids')?.split(',');
  res.setHeader('Content-Type','application/json');
  return res.end(JSON.stringify({items:ids?ids.map(id=>items.find(x=>x.id===id)).filter(Boolean):items}));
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

 await open('/portfolio?grade=5');
 await page.locator('.pf-hero').waitFor();
 assert.equal(await page.locator('.pf-won,.pf-paper').count(),0);
 await page.evaluate(()=>{
  const p={};
  for(let i=1;i<=11;i++)p['5:math:'+i]={passed:true,score:4,total:4,at:Date.now()};
  for(const key of ['5:unknown:1','5:math:50000','6:math:2'])p[key]={passed:true};
  localStorage.setItem('rozumnyk-progress-v3',JSON.stringify(p));
 });
 await page.reload();
 await page.locator('.pf-paper').waitFor();
 assert.equal(await page.locator('.pf-won').count(),3);
 assert.equal(await page.locator('.pf-stats strong').first().innerText(),'11');
 await capture('pf');
 await page.locator('.pf-won a').last().click();
 await page.locator('.pf-cert input').fill('Сяйво');
 assert.match(await page.locator('.pf-paper').textContent(),/Нові вершини/);
 const download=page.waitForEvent('download');
 await page.getByText('Завантажити PNG').click();
 const file=await download;
 const png=fs.readFileSync(await file.path());
 assert.equal(png.readUInt32BE(16),2400);
 assert.equal(png.readUInt32BE(20),1680);
 if(process.argv.includes('--screens')){
  const img=await context.newPage();
  await img.setContent('<style>body{margin:0}</style><img width=770 src="data:image/png;base64,'+png.toString('base64')+'">');
  await img.locator('img').screenshot({path:'../pf-cert.png'});await img.close();
 }
 const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true});
 assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
 console.log('Awards, PNG and one-page PDF OK');
 const boxes=page.locator('.pf-options input');
 await boxes.first().check();await boxes.nth(9).check();
 await page.locator('.pf-selection button[aria-label^="Вище"]').last().click();
 const link=await page.locator('.pf-selection input').inputValue();
 assert(link.startsWith(base+'/exhibition#12345678-1054-4908-90af-000000000009,'));
 assert(!link.includes('Сяйво'));
 for(let i=1;i<=6;i++)await boxes.nth(i).check();
 assert(await boxes.nth(7).isDisabled());
 for(const width of [320,390,820,1240]){
  await page.setViewportSize({width,height:915});
  await fit();if(width===390){await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await capture('pf390')}
 }
 await open(link.substring(base.length));
 await page.locator('.pf-gallery article').first().waitFor();
 assert.equal(await page.locator('.pf-gallery article').count(),2);
 assert.match(await page.locator('.pf-gallery h3').first().innerText(),/9$/);
 assert.equal(await page.locator('.pf-cert,.pf-stats').count(),0);
 await page.locator('.pf-head select').selectOption('quiz');
 assert.equal(await page.locator('.pf-gallery article').count(),1);
 await open('/exhibition');
 await page.locator('.pf-gallery article').first().waitFor();
 assert.equal(await page.locator('.pf-gallery article').count(),9);
 await capture('pf-gallery');
 await page.setViewportSize({width:320,height:900});await fit();
 await open('/portfolio?grade=7');
 await page.locator('.pf-hero').waitFor();
 assert.equal(await page.locator('.pf-cert').count(),0);
 await page.getByRole('button',{name:'English',exact:true}).click();
 await page.getByRole('heading',{name:'My portfolio'}).waitFor();
 await fit();
 assert.deepEqual(errors,[]);
 console.log('Mobile widths, English, collection, order, limit and rating filters OK');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
