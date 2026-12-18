const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(path.join(path.dirname(process.execPath),'..','node_modules','playwright'));
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});let emailAvailable=true,authenticated=false,sends=0,failSend=false;
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://study.local/**',async route=>{
   const u=new URL(route.request().url());
   if(u.pathname==='/api/tutor'){
    const b=route.request().postDataJSON();let data={available:true,emailAvailable,authenticated,remaining:4,limit:6,resetAt:'2026-12-08T22:00:00.000Z'},status=200;
    if(b?.action==='request-email-code'){sends++;status=failSend?503:200;data=failSend?{error:'Не вдалося підтвердити надсилання.'}:{sent:true,retryAfter:60,message:'Тестовий лист передано сервісу.'};}
    if(b?.action==='verify-email-code'){if(b.code==='12345678'){authenticated=true;data={...data,authenticated};}else{status=401;data={error:'Код не підійшов або прострочений.'};}}
    if(b?.action==='logout'){authenticated=false;data={authenticated:false};}
    return route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
   }
   const rel=path.extname(u.pathname)?u.pathname:'/index.html';return route.fulfill({path:path.join(process.cwd(),'dist',rel),contentType:{'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json'}[path.extname(rel)]});
  });
  await page.goto('https://study.local/tutor');await page.getByLabel('Твоя електронна пошта',{exact:true}).fill('student@example.com');
  await page.getByRole('button',{name:'Отримати код на пошту',exact:true}).click();
  const otp=page.getByLabel('Код із листа',{exact:true});await otp.waitFor();
  await page.waitForFunction(()=>document.activeElement?.classList.contains('tutor-otp'));assert(await page.getByRole('button',{name:/Надіслати знову через/}).isDisabled());assert.equal(sends,1);
  await page.locator('.tutor-email-login').screenshot({path:'../email-login-desktop.png'});
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator('.tutor-email-login').screenshot({path:'../email-login-mobile.png'});
  await otp.fill('11111111');await page.getByRole('button',{name:'Увійти з кодом',exact:true}).click();await page.getByRole('alert').waitFor();assert(await otp.isVisible());
  await otp.fill('12345678');await page.getByRole('button',{name:'Увійти з кодом',exact:true}).click();await page.getByText('4 із 6',{exact:true}).waitFor();
  assert.equal(await page.getByLabel('Код із листа',{exact:true}).count(),0);
  await page.getByRole('button',{name:'Вийти',exact:true}).click();await page.getByLabel('Твоя електронна пошта',{exact:true}).waitFor();
  failSend=true;await page.getByLabel('Твоя електронна пошта',{exact:true}).fill('student@example.com');await page.getByRole('button',{name:'Отримати код на пошту',exact:true}).click();await page.getByRole('alert').waitFor();assert.equal(await page.getByLabel('Код із листа',{exact:true}).count(),0);
  emailAvailable=false;await page.reload();await page.getByText('Готуємо надсилання кодів.',{exact:false}).waitFor();assert.equal(await page.getByLabel('Твоя електронна пошта',{exact:true}).count(),0);await page.getByLabel('Особистий код',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);console.log('Email request, focus, resend cooldown, invalid/valid OTP, preserved quota, failure, inactive setup and mobile layout passed. Mock mail only.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
