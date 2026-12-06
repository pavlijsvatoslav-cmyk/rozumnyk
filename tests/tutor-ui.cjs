const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {chromium}=require(path.join(path.dirname(process.execPath),"..","node_modules","playwright"));
const dist=path.join(process.cwd(),"dist");
(async()=>{
 const browser=await chromium.launch({executablePath:"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  let available=false,authenticated=false,remaining=6,dropNext=true,callIds=new Set(),lastId;
  const status=()=>({available,authenticated,remaining,limit:6,resetAt:"2026-12-06T22:00:00.000Z"});
  await page.route("https://study.local/**",async route=>{
   const u=new URL(route.request().url());
   if(u.pathname==="/api/tutor"){
    const body=route.request().postDataJSON();
    let data=status(),http=200;
    if(body?.action==="login"){authenticated=true;data=status();}
    if(body?.action==="logout"){authenticated=false;data=status();}
    if(body?.action==="ask"){
     lastId=body.requestId;
     if(!callIds.has(lastId)){callIds.add(lastId);remaining--;}
     if(dropNext){dropNext=false;return route.abort("failed");}
     data={...status(),answer:"Тестова відповідь для перевірки інтерфейсу.\nВідніми другий вираз від першого: (3x + 9) − (3x + 4) = 5.\nРізниця додатна, тому перший вираз більший.\n<img src=x onerror=alert(1)> має залишитися звичайним текстом."};
    }
    return route.fulfill({status:http,contentType:"application/json",body:JSON.stringify(data)});
   }
   const rel=path.extname(u.pathname)?u.pathname:"/index.html";
   await route.fulfill({path:path.join(dist,rel),contentType:{".js":"application/javascript",".html":"text/html",".css":"text/css",".json":"application/json"}[path.extname(rel)]});
  });
  await page.goto("https://study.local/tutor");
  await page.getByText("Пілот готується до запуску",{exact:true}).waitFor();
  available=true;await page.getByRole("button",{name:"Перевірити доступ",exact:true}).click();
  await page.getByLabel("Особистий код",{exact:true}).fill("a".repeat(48));
  await page.getByRole("button",{name:"Увійти до помічника"}).click();
  await page.getByText("6 із 6",{exact:true}).waitFor();
  await page.getByRole("button",{name:"Простіше",exact:true}).click();
  await page.getByRole("button",{name:"Отримати пояснення"}).click();
  await page.getByRole("button",{name:"Перевірити відповідь",exact:true}).waitFor();
  const retryId=lastId;
  await page.getByRole("button",{name:"Перевірити відповідь",exact:true}).click();
  await page.locator(".tutor-answer").waitFor();
  assert.equal(lastId,retryId);assert.equal(callIds.size,1);assert.equal(remaining,5);
  assert.equal(await page.locator(".tutor-answer img").count(),0);
  assert.equal(await page.locator(".tutor-answer").evaluate(el=>el===document.activeElement),true);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator(".tutor-panel").screenshot({path:"../tutor-desktop.png"});
  await page.setViewportSize({width:390,height:844});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator(".tutor-panel").screenshot({path:"../tutor-mobile.png"});
  for(let i=0;i<5;i++){
   await page.getByRole("button",{name:"Простіше",exact:true}).click();
   await page.getByRole("button",{name:"Отримати пояснення"}).click();
   await page.getByText((4-i)+" із 6",{exact:true}).waitFor();
  }
  await page.getByRole("button",{name:"Про «Розумник Про»"}).click();
  await page.getByText("«Розумник Про» — у планах",{exact:true}).waitFor();
  assert.equal(await page.getByRole("button",{name:"Отримати пояснення"}).count(),0);
  await page.locator(".tutor-panel").screenshot({path:"../tutor-limit-mobile.png"});
  assert.equal(callIds.size,6);
  await page.getByRole("button",{name:"Вийти",exact:true}).click();
  await page.getByLabel("Особистий код",{exact:true}).waitFor();
  assert.equal(await page.locator(".tutor-answer").count(),0);
  assert.deepEqual(errors,[]);
  console.log("Pilot unavailable state, code login, same-ID network retry, focus, safe text rendering, 6/6 counter, Pro preview, sign-out, desktop and mobile passed.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
