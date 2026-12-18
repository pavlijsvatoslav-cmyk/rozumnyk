const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));
const base='https://study.local';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':undefined),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader'],headless:true});
 const errors=[];
 const page=await browser.newPage({viewport:{width:1366,height:1000},reducedMotion:'reduce'});
 page.setDefaultTimeout(45000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('net::ERR_FAILED'))console.log(m.text().slice(0,170))});
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.origin!==base)return r.abort();
  const f=path.join(process.cwd(),'dist',path.extname(u.pathname)?u.pathname:'index.html');
  if(!fs.existsSync(f))return r.fulfill({status:404});
  return r.fulfill({path:f,contentType:{'.js':'application/javascript','.webp':'image/webp','.bin':'application/octet-stream','.css':'text/css','.html':'text/html'}[path.extname(f)]})
 });
 const button=name=>page.getByRole('button',{name,exact:true});
 const find=s=>page.locator(s);
 async function size(name){
  for(const width of [320,390,768,1366]){
   await page.setViewportSize({width,height:950});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow '+width);
   if(name==='graph'&&width===390){await find('.gx-choose').selectOption('abs');assert.equal(await find('.gx-edit h3').innerText(),'Модуль');await find('.gx-choose').selectOption('square')}
   if(process.argv.includes('--screens')&&[390,1366].includes(width))await page.screenshot({path:'../'+name+width+'.png'});
  }
 }
 try{
  const {functions,tasks,value,plot}=await import('../web/src/graphMath.js');
  const inv={kind:'inverse',a:1,b:0};
  assert.equal(value(inv,0),null);assert.equal(plot(inv,8).split('M').length,3);
  assert.equal(value({...inv,kind:'root'},-1),null);
  await page.goto(base+'/graphs?grade=8');
  await button('y = ax² + b').click();
  assert.equal(await find('.gx output').innerText(),'f(2) = 4');
  await size('graph');
  await button('Закріпити для порівняння').click();
  await find('.gx summary').click();
  for(const [i,k] of Object.keys(functions).entries()){
   await find('.gx-types button').nth(i).click();
   await button('Підказка').click();
   for(const j of [0,1]){
    const v=tasks[k][j+2];
    await find('.gx-edit input').nth(j).focus();
    const offset=2*(v-(j===0?1:0));
    for(let n=0;n<Math.abs(offset);n++)await page.keyboard.press(offset>0?'ArrowRight':'ArrowLeft');
   }
   await button('Перевірити графік').click();
   assert.match(await find('.gx-goal [role=status]').innerText(),/Правильно/);
   assert.equal(await find('.gx-table tbody td').count(),15);
  }
  await button('y = a/x + b').click();await find('.gx-edit input').last().press('Home');await find('.gx-plane').click({position:await find('.gx-plane').evaluate(el=>({x:el.getBoundingClientRect().width/2,y:50}))});
  assert.match(await find('.gx output').innerText(),/не визначено/);
  await button('y = ax² + b').click();await find('.gx-edit input').last().press('End');
  await button('Точка поза полем · показати').click();assert.equal(await find('.gx-plane circle').count(),2);
  await page.reload();await find('.gx-goal small').filter({hasText:'Виконано'}).waitFor();
  console.log('graphs OK');
  await page.goto(base+'/videos?grade=8');
  await button('▷ Дивитися').click();await page.waitForTimeout(500);await button('Ⅱ Пауза').click();
  assert(+await find('.gx-player input').inputValue()>0);
  await size('lesson');
  for(const title of ['Пряма','Парабола','Гіпербола']){
   await button(title).click();
   for(let i=0;i<5;i++)await find('.gx-chapters button').nth(i).click();
   await find('.gx-player input').press('End');await button('↻ Повторити').click();await button('Ⅱ Пауза').click();
  }
  await find('.gx-chapters a').click();await button('y = a/x + b').waitFor();assert.equal(await button('y = a/x + b').getAttribute('aria-pressed'),'true');
  console.log('clips OK');
  await page.goto(base+'/tours?grade=8');
  for(const [n,kind] of ['museum','globe','space'].entries()){
   await find('.tr-list button').nth(n).click();
   await find('.ax-stage canvas').waitFor();
   await find('.ax-wait').waitFor({state:'hidden'});
   assert.equal(await find('.ax-still').count(),0);
   if(!n)await size('tour');
   for(let i=0;i<5;i++){
    await find('.tr-answers button').first().click();
    await find('.tr-yes').waitFor();
    if(!n&&!i){await page.reload();await find('.tr-yes').waitFor()}
    await find('.tr-next').click();
   }
   await find('.tr-finish').waitFor();assert.equal(await find('.tr-finish>div').count(),5);
   await button('Пройти ще раз').click();await find('.tr-answers button').first().waitFor();
   console.log(kind,'OK');
  }
  assert.deepEqual(errors,[]);
 }catch(e){console.log(errors,(await page.locator('body').innerText()).slice(-470));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
