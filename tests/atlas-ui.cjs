const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));
const base='https://study.local';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':undefined),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader'],headless:true});
 const errors=[],capture=process.argv.includes('--capture');
 const page=await browser.newPage({viewport:{width:1366,height:1000},reducedMotion:'reduce'});
 page.setDefaultTimeout(18000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('net::ERR_FAILED'))console.log(m.text().slice(0,170))});
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.origin!==base)return r.abort();
  const f=path.join(process.cwd(),'dist',path.extname(u.pathname)?u.pathname:'index.html');
  if(!fs.existsSync(f))return r.fulfill({status:404});
  return r.fulfill({path:f,contentType:{'.js':'application/javascript','.webp':'image/webp','.bin':'application/octet-stream','.css':'text/css','.html':'text/html'}[path.extname(f)]})
 });
 const canvas=page.locator('.ax-stage canvas');
 const wait=async()=>{
  await canvas.waitFor();
  await page.locator('.ax-wait').waitFor({state:'hidden'});
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))));
 };
 const open=async kind=>{await page.goto(base+'/'+kind+'?grade=7');await wait()};
 const button=name=>page.getByRole('button',{name,exact:true});
 try{
  const {artifacts,planets}=await import('../web/src/atlasData.js');
  for(const [kind,list] of [['museum',artifacts],['space',planets],['globe',[{id:'world',title:'Україна'}]]]){
   await open(kind);
   if(kind==='space')await page.screenshot({path:'../space.png'});
   for(const item of list){
    if(kind!=='globe')await page.locator('.ax-rail button').filter({hasText:item.title}).first().click();
    await page.locator('.ax-index+h2').filter({hasText:item.title}).waitFor();
    await wait();
    if(capture){
     const data=await canvas.evaluate(el=>new Promise(ok=>{
      el.focus();
      el.dispatchEvent(new KeyboardEvent('keydown',{key:'0'}));
      requestAnimationFrame(()=>{
       const c=document.createElement('canvas'),size=Math.min(el.width,el.height);
       c.width=c.height=640;c.getContext('2d').drawImage(el,(el.width-size)/2,(el.height-size)/2,size,size,0,0,640,640);
       ok(c.toDataURL('image/webp',.84).split(',')[1]);
      })
     }));
     const bytes=Buffer.from(data,'base64');console.log(item.id,bytes.length);
     assert(bytes.length>1600);fs.writeFileSync('web/public/atlas/'+item.id+'-view.webp',bytes);
    }
    if(item.id==='pot'||item.id==='world'||item.id==='mace')await page.screenshot({path:'../'+item.id+'.png'});
   }
   await button('Збільшити').click();await button('Початковий ракурс').click();
   if(kind!=='globe'){
    if(kind==='space'){
     await button('+ 1 рік').click();await page.locator('.ax-lab select').selectOption('0');
     assert.match(await page.locator('.ax-lab dd').last().innerText(),/^4[,.]15/);
     await button('Спочатку').click();await button('▷ Запустити').click();await button('Ⅱ Пауза').click();
    }
    const last=list.at(-1);await button(last.answers[last.right]).click();await page.locator('.ax-quiz .correct').waitFor();
   }else{
    const box=await canvas.boundingBox();
    await page.mouse.click(box.x+box.width/2+box.height*.011,box.y+box.height*.539);
    await page.waitForTimeout(200);
    assert.equal(await page.locator('.ax-index+h2').innerText(),'Україна');
    assert.equal(await page.locator('.ax-task [role=status]').innerText(),'');
    await page.getByRole('searchbox').fill('Японія');await page.getByRole('searchbox').press('Enter');
    await page.locator('.ax-index+h2').filter({hasText:'Японія'}).waitFor();
    await button('Країни').click();await page.getByRole('checkbox').check();
    await button('Грати «Знайди країну» →').click();await button('Показати відповідь').click();
   }
   for(const width of [320,390,768,1366]){
    await page.setViewportSize({width,height:950});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),kind+' overflow '+width);
    if(width===390)await page.screenshot({path:'../'+kind+'-phone.png'})
   }
   console.log(kind,'OK');
  }
  await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...a){return type.startsWith('webgl')?null:original.call(this,type,...a)}});
  await page.goto(base+'/museum');await page.locator('.ax-still').evaluate(el=>el.decode());
  console.log('Static fallback OK');assert.deepEqual(errors,[]);
 }catch(e){console.log(errors,(await page.locator('body').innerText()).slice(0,500));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
