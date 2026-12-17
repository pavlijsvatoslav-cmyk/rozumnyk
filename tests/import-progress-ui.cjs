const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(path.dirname(process.execPath),'..','node_modules')]}));
(async()=>{
 const {progress}=await import('../server/progress.js');
 const {community}=await import('../server/community.js'),{hash,COOKIE}=await import('../server/tutor.js');
 const sql=new DatabaseSync(':memory:');for(const n of ['0001_tutor','0004_community','0005_community_images','0006_community_text','0007_study_progress'])sql.exec(fs.readFileSync('migrations/'+n+'.sql','utf8'));
 const db={prepare(query){return{bind(...p){return{async first(){return sql.prepare(query).get(...p)||null;},async all(){return{results:sql.prepare(query).all(...p)};},async run(){return{meta:{changes:Number(sql.prepare(query).run(...p).changes)}};}};}};},async batch(items){sql.exec('BEGIN');try{const a=[];for(const s of items)a.push(await s.run());sql.exec('COMMIT');return a;}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const tokens={author:'a'.repeat(64),reader:'b'.repeat(64),mod:'c'.repeat(64)},now=Date.now();
 for(const [r,t] of Object.entries(tokens)){sql.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run('email:'+r,r,now);sql.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(t),'email:'+r,now+86400000);}
 const env={TUTOR_DB:db,COMMUNITY_MODERATOR_ID:'email:mod'};let role='author';const errors=[];
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':undefined),headless:true});
 let page;
 try{
  const keys=require('../functions/data/answers.json'),writes=[],external=[];
  async function device(){
   const page=await browser.newPage({viewport:{width:390,height:840}});
   page.setDefaultTimeout(14000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.origin!=='https://study.local'){external.push(u.origin);return route.abort()}
    const method=route.request().method();
    if(method==='POST')writes.push([u.pathname,route.request().postDataJSON()]);
    if(u.pathname==='/api/progress'){
     const result=await progress(new Request(u,{method,headers:{Origin:u.origin,'Content-Type':'application/json',Cookie:COOKIE+'='+tokens[role]},body:route.request().postData()}),env,keys);
     return route.fulfill({status:result.status,json:await result.json()});
    }
   if(u.pathname==='/api/community'){
    const method=route.request().method(),request=new Request(u,{method,headers:{Origin:u.origin,'Content-Type':'application/json',...(role?{Cookie:COOKIE+'='+tokens[role]}:{})},...(method==='POST'?{body:route.request().postData()}:{})});
    try{const result=await community(request,env);return route.fulfill({status:result.status,contentType:'application/json',body:await result.text()});}catch(e){errors.push(e.message);return route.fulfill({status:500,json:{error:'Unexpected test server failure'}});}
   }
   if(u.pathname==='/api/tutor')return route.fulfill({json:{available:true,emailAvailable:true,authenticated:Boolean(role)}});
   const rel=path.extname(u.pathname)?u.pathname:'/index.html';return route.fulfill({path:path.join(process.cwd(),'dist',rel),contentType:{'.mjs':'application/javascript','.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json'}[path.extname(rel)]});
  });
   return page;
  }
  page=await device();
  const url='https://study.local/progress?grade=5';
  await page.goto(url);
  await page.evaluate(()=>{
   localStorage.setItem('rozumnyk-progress-v3',JSON.stringify({'5:math:1':{passed:true,score:4,total:5,at:Date.now(),note:'private note'},'6:math:1':{passed:true,score:5,total:5,at:Date.now()}}));
  });
  const button=(p,name)=>p.getByRole('button',{name,exact:true});
  await button(page,'Перевірити вхід').click();
  await button(page,'Об’єднати мої результати').waitFor();
  assert.equal(writes.length,0);
  await button(page,'Об’єднати мої результати').click();
  await page.getByText(/Готово. На пристрої/).waitFor();
  assert.equal(writes.length,1);
  assert.equal(writes[0][1].passed.length,1);
  assert(!JSON.stringify(writes).includes('private note'));
  const next=await device();
  await next.goto(url);
  await button(next,'Перевірити вхід').click();
  await button(next,'Тільки отримати').click();
  await next.getByText(/Готово. На пристрої оновлено тем — 1/).waitFor();
  const results=await next.evaluate(()=>JSON.parse(localStorage.getItem('rozumnyk-progress-v3')));
  assert.deepEqual(Object.keys(results),['5:math:1']);
  assert.equal(results['5:math:1'].score,4);
  assert.deepEqual(writes[1][1].passed,[]);
  console.log('OK two devices, opt-in, grade isolation');
  await next.close();
  await page.goto('https://study.local/community?mode=new&kind=presentation');
  await page.locator('.cm-import summary').click();
  external.length=0;
  const pick=(name,buffer)=>page.locator('.cm-import input[type=file]').setInputFiles({name,mimeType:'application/octet-stream',buffer});
  await pick('broken.pptx',Buffer.from('broken'));
  await page.locator('.cm-import [role=status]').filter({hasText:'Не вдалося'}).waitFor();
  const {zipSync,strToU8}=require('fflate');
  const parts={'ppt/presentation.xml':strToU8('<presentation xmlns:r="urn:rel"><sldId r:id="b"/><sldId r:id="a"/><sldId r:id="c"/></presentation>'),'ppt/_rels/presentation.xml.rels':strToU8('<Relationships><Relationship Id="a" Target="slides/slide1.xml"/><Relationship Id="b" Target="slides/slide2.xml"/><Relationship Id="c" Target="slides/slide3.xml"/></Relationships>')};
  for(let n=1;n<=3;n++)parts['ppt/slides/slide'+n+'.xml']=strToU8('<sld xmlns:a="urn:dml" show="'+(n===3?0:1)+'"><a:p><a:t>Сонце '+n+'</a:t></a:p><a:p><a:t>Зоря &amp; планети.</a:t></a:p></sld>');
  await pick('sample.pptx',Buffer.from(zipSync(parts)));
  const boxes=page.locator('.cm-import-list input');
  await boxes.first().waitFor();
  assert.equal(await boxes.count(),2);
  await boxes.nth(1).uncheck();
  assert.equal(await page.locator('.cm-editor-item input[maxlength="120"]').inputValue(),'');
  const apply=button(page,'Додати вибрані слайди');
  await apply.click();
  const titles=page.locator('.cm-editor-item input[maxlength="120"]');
  assert.equal(await titles.first().inputValue(),'Сонце 2');
  console.log('OK PPTX selection, hidden slides and order');
  const content='BT /F1 14 Tf 50 750 Td (Stars) Tj 0 -30 Td (Solar system facts) Tj ET';
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>','<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let pdf='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n';
  for(const [i,obj] of objects.entries()){xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'}
  pdf+=xref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
  await pick('sample.pdf',Buffer.from(pdf));
  await apply.click();
  assert.equal(await titles.count(),2);
  assert.equal(await titles.nth(1).inputValue(),'Stars');
  assert.equal(await page.locator('.cm-editor-item textarea').last().inputValue(),'Solar system facts');
  assert.equal(await page.locator('.cm-import').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  assert.equal(writes.length,2);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  await page.getByLabel('Назва матеріалу',{exact:true}).fill('Планети');
  await page.getByLabel('Публічний псевдонім',{exact:true}).fill('Дослідник');
  await button(page,'Зберегти чернетку').click();
  await page.getByText(/Чернетку збережено/).waitFor();
  assert.equal(writes.length,3);
  assert.equal(writes[2][1].action,'save');
  console.log('OK PDF, mobile, no network uploads before explicit save, draft only');
 }catch(e){console.error(errors,await page?.locator('.cm-import [role=status]').allTextContents());throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
