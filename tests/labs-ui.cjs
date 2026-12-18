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
  if(u.pathname==='/api/tutor'){
   const payload=r.request().postDataJSON();
   if(payload?.action==='ask')requests.push(payload);
   return r.fulfill({json:{authenticated:true,available:true,limit:6,remaining:6-requests.length,...(payload?{answer:'Тестове пояснення'}:{})}});
  }
  if(u.pathname==='/api/quiz'){
   const {items}=r.request().postDataJSON();
   return r.fulfill({json:{score:0,total:items.length,required:items.length,passed:false,review:items.map(q=>({correct:false,correctOption:1}))}});
  }
  const f=path.join(process.cwd(),'dist',path.extname(u.pathname)?u.pathname:'index.html');
  if(!fs.existsSync(f))return r.fulfill({status:404});
  return r.fulfill({path:f,contentType:{'.js':'application/javascript','.webp':'image/webp','.bin':'application/octet-stream','.css':'text/css','.html':'text/html'}[path.extname(f)]})
 });
 const button=name=>page.getByRole('button',{name,exact:true});
 const find=s=>page.locator(s);
 const requests=[];
 async function size(name){
  for(const width of [320,390,768,1366]){
   await page.setViewportSize({width,height:945});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(1)))));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow '+width);
   if(process.argv.includes('--screens')&&[390,1366].includes(width))await page.screenshot({path:'../'+name+width+'.png'});
  }
 }
 const range=async value=>find('.job-desk input').fill(String(value));
 const check=async()=>{await button('Перевірити рішення →').click();await find('.job-success').waitFor({timeout:5000})};
 const next=async()=>button('Наступна задача →').click();
 try{
  await page.goto(base+'/career-guide?grade=8');
  await page.getByRole('link',{name:'Симулятори професій →'}).click();
  await find('.job-screen').waitFor();await size('energy');
  await button('Перевірити рішення →').click();assert.match(await find('.job-hint').innerText(),/вистачає/);
  await range(6);await check();await next();
  await button('500 Вт · 7 балів').click();await range(6);await check();await next();
  await button('500 Вт · 7 балів').click();await range(7);await check();
  await find('.job-list button').nth(1).click();await size('delivery');
  for(const order of [[1,3,2],[2,3,1,4],[2,5,1,4,3]]){
   for(const i of order)await find('.job-desk .job-picks').first().locator('button').nth(i-1).click();
   await check();if(order.length!==5)await next();
  }
  await find('.job-list button').nth(2).click();
  for(const [label,size] of [['Сніг',18],['Ніч',20],['Сніг',22]]){
   await button(label).click();await range(size);await check();if(size!==22)await next();
  }
  await find('.job-list button').nth(3).click();
  for(const [id,club] of [[1,'Роботи'],[2,'Роботи'],[0,'Театр']]){
   await find('.job-desk select').selectOption(String(id));await button(club).click();await check();if(id)await next();
  }
  await page.reload();await find('.job-list').waitFor();
  assert.equal(await find('.job-list small').filter({hasText:'3 з 3'}).count(),4);
  console.log('12 simulations OK');
  const {rounds}=await import('../web/src/rounds.js');
  for(let g=5;g<12;g++)for(let seed=100000;seed<100100;seed++){
   for(const [j,item] of rounds(g,seed).entries()){
    assert.notEqual(item.question,rounds(g,seed,1)[j].question);
    assert.equal(new Set(item.options).size,4);assert(item.options.includes(item.answer));
   }
  }
  const match=async(team,win)=>{
   for(const q of rounds(8,234567,team)){
    const j=q.options.findIndex(v=>win?v===q.answer:v!==q.answer);
    await find('.arena-choices button').nth(j).click();await find('.arena-panel .learn-main').click();
   }
  };
  await page.goto(base+'/arena?grade=8&round=234567');await find('.arena-cup').waitFor();await size('arena');
  await button('Удвох на одному пристрої').click();await button('Старт · Орбіта →').click();
  await match(0,true);await button('Старт · Комета →').click();await match(1,false);
  assert.match(await find('.arena-score').innerText(),/Перемагає «Орбіта»/);
  assert.equal(await find('.arena-results details[open]').count(),6);
  await button('Повторити набір').click();await button('На рекорд').click();await button('Почати змагання →').click();await match(0,true);await page.reload();
  await find('.arena-cup strong').filter({hasText:'6 з 6'}).waitFor();
  console.log('Solo, record, duo, variants OK');
  await page.goto(base+'/lesson/math/1?grade=5');
  await find('#quiz').waitFor();
  for(let i=0;i<12;i++){
   if(await find('.quiz-result').count())break;
   await page.locator('input[name="quiz-'+i+'"]').first().locator('..').click();
   await page.waitForFunction(i=>document.querySelector('.quiz-result')||document.querySelector('input[name="quiz-'+(i+1)+'"]'),i);
  }
  await find('#quiz .coach-launch').first().click();
  const draft=find('.coach-window textarea');await draft.waitFor();assert.match(await draft.inputValue(),/У ключі тесту/);assert.equal(requests.length,0);
  await size('coach');await button('На прикладі').click();await draft.fill('Поясни приклад');await button('Надіслати запитання').click();await find('.coach-window .tutor-answer').waitFor();
  assert.equal(requests.length,1);assert.equal(requests[0].style,'example');assert.equal(requests[0].message,'Поясни приклад');
  await page.keyboard.press('Escape');assert.equal(await find('.coach-window').count(),0);assert(await find('#quiz .quiz-result').count());
  assert.deepEqual(errors,[]);console.log('Editable review, privacy and style OK');
 }catch(e){console.log(errors,(await page.locator('body').innerText()).slice(-540));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
