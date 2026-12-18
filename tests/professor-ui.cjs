const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(path.join(path.dirname(process.execPath),'..','node_modules','playwright'));
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1050}});let owner=false,configured=true,status='pending',fail=false;const errors=[],posts=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://study.local/**',async route=>{
   const u=new URL(route.request().url());
   if(u.pathname==='/api/tutor')return route.fulfill({json:{available:true,emailAvailable:true,authenticated:false,limit:6}});
   if(u.pathname==='/api/professor'){
    if(route.request().method()==='POST'){
     posts.push(route.request().postDataJSON());
     return route.fulfill(fail?{status:503,json:{error:'Тестова помилка підготовки.'}}:{json:{sandbox:true,checkoutUrl:'https://www.liqpay.ua/api/3/checkout',data:'TEST_DATA',signature:'TEST_SIGNATURE',estimatedAccessUntil:Date.parse('2027-01-09T12:00:00Z')}});
    }
    return route.fulfill({json:owner?{canTest:true,configured,selling:false,...(u.searchParams.has('order')?{order:{status,accessUntil:status==='confirmed'?Date.parse('2027-01-09T12:00:00Z'):null}}:{})}:{canTest:false,selling:false}});
   }
   const rel=path.extname(u.pathname)?u.pathname:'/index.html';return route.fulfill({path:path.join(process.cwd(),'dist',rel),contentType:{'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json'}[path.extname(rel)]});
  });
  await page.goto('https://study.local/tutor');await page.getByRole('button',{name:'Оплата ще недоступна',exact:true}).waitFor();assert.equal(await page.locator('.professor-test').count(),0);
  owner=true;await page.evaluate(()=>window.dispatchEvent(new Event('rozumnyk-tutor-auth')));await page.locator('.professor-test').waitFor();
  const prepare=page.getByRole('button',{name:'Підготувати тестову оплату',exact:true});assert(await prepare.isDisabled());
  await page.locator('.professor-test input[type=checkbox]').check();fail=true;await prepare.click();await page.getByText('Тестова помилка підготовки.',{exact:true}).waitFor();
  fail=false;await prepare.click();await page.getByRole('button',{name:'Перейти до тестового LiqPay',exact:true}).waitFor();
  assert.deepEqual(posts[1],{action:'checkout',testOnly:true});assert.equal(await page.locator('.professor-test form').getAttribute('action'),'https://www.liqpay.ua/api/3/checkout');assert.equal(await page.locator('.professor-test form').getAttribute('method'),'POST');
  for(const width of [320,390,650,1440]){await page.setViewportSize({width,height:1050});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow at '+width);}
  await page.locator('.professor-test').screenshot({path:'../professor-test-panel.png'});
  owner=false;await page.evaluate(()=>window.dispatchEvent(new Event('rozumnyk-tutor-auth')));await page.locator('.professor-test').waitFor({state:'detached'});
  owner=true;await page.goto('https://study.local/tutor?professor_order=test_example&status=success');await page.getByText('Чекаємо підтвердження від LiqPay',{exact:true}).waitFor();assert.equal(await page.getByText('Тестову оплату підтверджено сервером',{exact:true}).count(),0);
  status='confirmed';await page.getByRole('button',{name:'Перевірити статус',exact:true}).click();await page.getByText('Тестову оплату підтверджено сервером',{exact:true}).waitFor();
  configured=false;await page.reload();await page.getByText('Тестові ключі LiqPay ще не додані в захищені налаштування сайту.',{exact:true}).waitFor();assert.equal(await prepare.count(),0);
  assert.deepEqual(errors,[]);console.log('Owner visibility, checkbox, failures, test checkout, server-only confirmation, missing keys and mobile layout passed. No provider submission or charge.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
