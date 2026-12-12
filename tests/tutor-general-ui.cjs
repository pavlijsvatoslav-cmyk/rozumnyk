const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(path.join(path.dirname(process.execPath),'..','node_modules','playwright'));
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1050}});let authenticated=true,remaining=6,fail=false;
  let release,started;const asks=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://study.local/**',async route=>{
   const u=new URL(route.request().url());
   if(u.pathname==='/api/professor')return route.fulfill({json:{canTest:false,selling:false}});
   if(u.pathname==='/api/tutor'){
    const body=route.request().postDataJSON();let data={available:true,emailAvailable:true,authenticated,remaining,limit:6,resetAt:'2026-12-09T22:00:00.000Z'},status=200;
    if(body?.action==='ask'){
     asks.push(body);started?.();await new Promise(r=>{release=r});
     if(fail){status=503;data={error:'Тестова помилка провайдера.',failed:true,remaining,limit:6};}
     else{remaining--;data={answer:'Молекула — це група зв’язаних атомів. Наприклад, молекула води H2O містить два атоми Гідрогену й один Оксигену.',remaining,limit:6};}
    }
    if(body?.action==='logout'){authenticated=false;data={authenticated:false};}
    return route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
   }
   const rel=path.extname(u.pathname)?u.pathname:'/index.html';return route.fulfill({path:path.join(process.cwd(),'dist',rel),contentType:{'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json'}[path.extname(rel)]});
  });
  await page.goto('https://study.local/tutor');
  const input=page.getByLabel('Твоє запитання',{exact:true});await input.waitFor();
  assert.equal(await page.getByText('Обери тему для проби',{exact:true}).count(),0);
  assert.equal(await input.getAttribute('maxlength'),'2000');
  assert(await page.getByRole('button',{name:'Оплата ще недоступна',exact:true}).isDisabled());
  async function ask(text){const ready=new Promise(r=>{started=r});await page.locator('.tutor-body textarea').fill(text);await page.getByRole('button',{name:'Надіслати запитання',exact:true}).click();await ready;await page.locator('.tutor-thinking').waitFor();}
  await ask('Поясни молекулу');
  assert(!('grade' in asks[0]));assert.deepEqual(asks[0].history,[]);
  assert(await input.isDisabled());assert.equal(await page.getByRole('button',{name:'Готую відповідь…',exact:true}).isDisabled(),true);
  await page.locator('.tutor-thinking').screenshot({path:'../tutor-thinking.png'});
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.locator('.tutor-thinking-orb').evaluate(e=>getComputedStyle(e).animationName),'none');
  release();await page.getByText('5 із 6',{exact:true}).waitFor();assert.equal(await page.locator('.tutor-thinking').count(),0);
  await ask('Наведи ще один приклад');assert.equal(asks[1].history.length,2);assert.equal(asks[1].history[0].content,'Поясни молекулу');release();await page.getByText('4 із 6',{exact:true}).waitFor();
  assert.equal(await page.locator('.tutor-conversation article').count(),4);
  await page.getByRole('button',{name:'Нова розмова',exact:true}).click();assert.equal(await page.locator('.tutor-conversation').count(),0);await page.getByText('4 із 6',{exact:true}).waitFor();
  fail=true;await ask('Перевірка збою');assert.deepEqual(asks[2].history,[]);release();await page.getByRole('alert').waitFor();assert.equal(await page.locator('.tutor-thinking').count(),0);assert.equal(await page.locator('.tutor-body textarea').inputValue(),'Перевірка збою');
  for(const width of [320,390,650,1440]){await page.setViewportSize({width,height:1050});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow at '+width);}
  await page.screenshot({path:'../tutor-general-desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'../tutor-general-mobile.png',fullPage:true});
  await page.getByRole('button',{name:'Вийти',exact:true}).click();await page.getByLabel('Твоя електронна пошта',{exact:true}).waitFor();assert.equal(await page.locator('.tutor-conversation').count(),0);
  assert.deepEqual(errors,[]);console.log('General chat, follow-up context, quota preservation, loading animation, reduced motion, failure recovery, plan gate and responsive layout passed. No real AI calls or payments.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
