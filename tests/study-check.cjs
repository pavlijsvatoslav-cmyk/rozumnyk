const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(path.join(path.dirname(process.execPath),'..','node_modules','playwright'));
const dist=path.resolve('dist');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const bank=read('functions/data/answers.json'),catalog=read('dist/data/catalog.json');
let lessons=0,questions=0;
for(const [g,ss] of Object.entries(catalog)){
 const index=read('dist/data/search-'+g+'.json');
 for(const {slug} of ss){
 const list=read('dist/data/subjects/'+g+'/'+slug+'.json').lessons;
 assert.equal(index[slug].length,list.length);
 for(const [i,l] of list.entries()){
  lessons++;assert.equal(index[slug][i][0],l.title);
  assert(l.control_work.length>=2);assert.equal(bank[g][slug][i].control.length,l.control_work.length);
  for(const [j,q] of l.control_work.entries()){
    questions++;assert.equal(new Set(q.options).size,q.options.length);assert(q.options.length>=2);assert(!('answer' in q));assert(q.options[bank[g][slug][i].control[j]]);
  }
 }
 }
}
console.log({lessons,questions});
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:840}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000);page.on('pageerror',e=>console.error(e.message));
 await page.route('**/*',async r=>{
   const url=new URL(r.request().url());if(url.host!=='study.local')return r.abort();
   if(url.pathname.startsWith('/api/'))return r.fulfill({json:{authenticated:false,available:false}});
   const file=path.join(dist,url.pathname);if(!file.startsWith(dist))return r.abort();
   return r.fulfill({path:fs.existsSync(file)&&fs.statSync(file).isFile()?file:path.join(dist,'index.html')});
 });
 const go=async p=>{await page.goto('https://study.local'+p);await page.locator('.rz-nav').waitFor();};
 const button=t=>page.getByRole('button',{name:t,exact:true});
 await go('/?grade=11');await button('☰ Меню').click();await page.locator('#extra-links a[href*="community"]').waitFor();
 await page.locator('.search-box input').fill('Складне речення');await page.locator('.rz-results a').first().click();await page.locator('.rz-strip').waitFor();
 await button('☆ Зберегти урок').click();await page.locator('.rz details summary').click();await button('Перевернути картку').click();
 await go('/progress?grade=11');await page.locator('.rz-results a').first().waitFor();await page.locator('a[href*="/lesson/ukr-mova/1?grade=11"]').first().waitFor();
 await go('/laboratories?grade=7');assert.equal(await page.locator('.rz-box output').first().innerText(),'24 км');await button('Площа').click();assert.equal(await page.locator('.rz-box output').first().innerText(),'24 м²');await button('Розчин').click();assert.equal(await page.locator('.rz-box output').first().innerText(),'10 %');await page.locator('.basic-lab input[type=range]').first().press('ArrowRight');assert.notEqual(await page.locator('.rz-box output').first().innerText(),'10 %');
 await page.locator('.gx-choose').selectOption('square');assert.equal(await page.locator('.gx output').innerText(),'f(2) = 4');
 await go('/subject/ukr-mova?grade=5');await page.locator('.rz-path button').nth(1).click();await page.getByText(/Спершу заверши тему 1/).waitFor();
 await go('/missions?grade=7');for(let i=0;i<3;i++)await page.locator('input[type=checkbox]').nth(i).check();await page.reload();await page.locator('.rz-box a[href*="kind=project"]').waitFor();
 await go('/daily-practice?grade=7');for(let i=0;i<3;i++){await page.locator('[type=number]').fill('1');await button('Перевірити').click();await button(i===2?'Завершити':'Далі →').click()}
 await page.reload();await button('Потренуватися ще').waitFor();
 await go('/nmt/simulation?grade=11');await button('Два етапи').click();await page.locator('.nmt-subject-pick select').selectOption('biology');await button('Почати · 2 × 120 хв →').click();await page.getByText(/ЗАПИТАННЯ 1 З 112/).waitFor();
 for(let i=0;i<52;i++)await page.locator('.quiz-options label').first().click();
 await button('Почати другий етап →').click();await page.getByText(/ЗАПИТАННЯ 53 З 112/).waitFor();
 for(const w of [320,390,1440]){
  await page.setViewportSize({width:w,height:850});
  for(const p of ['/laboratories','/missions','/progress','/lesson/ukr-mova/1']){await go(p+'?grade=5');await page.locator('main .rz').first().waitFor();
   const dx=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(dx<3,p+' at '+w+' overflow '+dx)}
 }
 assert.deepEqual(errors,[]);console.log('Study UI passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
