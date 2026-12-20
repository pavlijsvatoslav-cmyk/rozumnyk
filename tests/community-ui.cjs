const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const {chromium}=require(path.join(path.dirname(process.execPath),'..','node_modules','playwright'));
(async()=>{
 const {communityImage}=await import('../server/community-images.js');
 const {community}=await import('../server/community.js'),{hash,COOKIE}=await import('../server/tutor.js');
 const sql=new DatabaseSync(':memory:');for(const n of ['0001_tutor','0004_community','0005_community_images','0006_community_text','0008_workshop'])sql.exec(fs.readFileSync('migrations/'+n+'.sql','utf8'));
 const db={prepare(query){return{bind(...p){return{async first(){return sql.prepare(query).get(...p)||null;},async all(){return{results:sql.prepare(query).all(...p)};},async run(){return{meta:{changes:Number(sql.prepare(query).run(...p).changes)}};}};}};},async batch(items){sql.exec('BEGIN');try{const a=[];for(const s of items)a.push(await s.run());sql.exec('COMMIT');return a;}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const tokens={author:'a'.repeat(64),reader:'b'.repeat(64),mod:'c'.repeat(64)},now=Date.now();
 for(const [r,t] of Object.entries(tokens)){sql.prepare('INSERT INTO tutor_users VALUES(?,?,1,?)').run('email:'+r,r,now);sql.prepare('INSERT INTO tutor_sessions VALUES(?,?,?)').run(await hash(t),'email:'+r,now+86400000);}
 const env={TUTOR_DB:db,COMMUNITY_MODERATOR_ID:'email:mod'};let role=null;const errors=[];
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 let page;
 try{
  page=await browser.newPage({viewport:{width:1440,height:1050}});page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://study.local/**',async route=>{
   const u=new URL(route.request().url());
   if(u.pathname==='/api/community-image'){
    const method=route.request().method(),request=new Request(u,{method,headers:{Origin:u.origin,'Content-Type':route.request().headers()['content-type']||'image/jpeg',...(role?{Cookie:COOKIE+'='+tokens[role]}:{})},...(method==='POST'?{body:route.request().postDataBuffer()}:{})});
    try{const result=await communityImage(request,env);return route.fulfill({status:result.status,headers:Object.fromEntries(result.headers),body:Buffer.from(await result.arrayBuffer())});}catch(e){errors.push(e.message);return route.fulfill({status:500,json:{error:'Image test failure'}});}
   }
   if(u.pathname==='/api/community'){
    const method=route.request().method(),request=new Request(u,{method,headers:{Origin:u.origin,'Content-Type':'application/json',...(role?{Cookie:COOKIE+'='+tokens[role]}:{})},...(method==='POST'?{body:route.request().postData()}:{})});
    try{const result=await community(request,env);return route.fulfill({status:result.status,contentType:'application/json',body:await result.text()});}catch(e){errors.push(e.message);return route.fulfill({status:500,json:{error:'Unexpected test server failure'}});}
   }
   if(u.pathname==='/api/tutor')return route.fulfill({json:{available:true,emailAvailable:true,authenticated:Boolean(role)}});
   const rel=path.extname(u.pathname)?u.pathname:'/index.html';return route.fulfill({path:path.join(process.cwd(),'dist',rel),contentType:{'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json'}[path.extname(rel)]});
  });
  await page.goto('https://study.local/community');await page.getByText('Тут з’являться ваші відкриття',{exact:true}).waitFor();
  role='author';await page.goto('https://study.local/community?mode=new');await page.getByLabel('Назва матеріалу',{exact:true}).fill('f u c k');assert(await page.getByRole('button',{name:'Зберегти чернетку',exact:true}).isDisabled());await page.getByLabel('Назва матеріалу',{exact:true}).fill('Будова води');await page.getByLabel('Публічний псевдонім',{exact:true}).fill('Мандрівник');await page.getByLabel('Короткий опис',{exact:true}).fill('Дізнайся, з чого складаються молекули води.');
  for(let i=0;i<3;i++){
   if(i)await page.getByRole('button',{name:'＋ Додати запитання',exact:true}).click();
   const el=page.locator('.cm-editor-item').nth(i);if(i===0)await el.getByLabel(/^Анімація запитання/).selectOption('curtain');await el.getByLabel('Текст запитання',{exact:true}).fill('Яка формула води? '+(i+1));
   for(let j=0;j<4;j++)await el.getByLabel('Варіант '+(j+1),{exact:true}).fill(['H₂O','CO₂','O₂','N₂'][j]);
   await el.getByLabel('Пояснення правильної відповіді',{exact:true}).fill('Молекула води містить два атоми Гідрогену та один Оксигену.');
  }
  const photo=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=900;c.height=600;const x=c.getContext('2d');x.fillStyle='#c4dfff';x.fillRect(0,0,900,600);x.fillStyle='#3063bb';x.beginPath();x.arc(450,300,170,0,Math.PI*2);x.fill();x.fillStyle='white';x.font='bold 70px sans-serif';x.fillText('H₂O',370,320);return c.toDataURL('image/png').split(',')[1];}),'base64');
  await page.locator('.cm-editor-item input[type=file]').first().setInputFiles({name:'water.png',mimeType:'image/png',buffer:photo});await page.getByLabel('Підпис фото',{exact:true}).fill('Схема молекули води');await page.locator('.cm-photo img').first().evaluate(img=>img.decode());
  await page.getByRole('button',{name:'Зберегти чернетку',exact:true}).click();await page.getByText('Чернетку збережено. Вона доступна у «Моїх матеріалах».',{exact:true}).waitFor();
  const quiz=sql.prepare('SELECT id FROM community_materials').get();
  assert.equal((await (await community(new Request('https://study.local/api/community?view=detail&id='+quiz.id),env)).json()).error,'Матеріал не знайдено.');
  await page.getByRole('checkbox',{name:/Це моя робота/}).check();await page.getByRole('button',{name:'Опублікувати після перевірки',exact:true}).click();await page.getByText('На перевірці',{exact:true}).waitFor();
  role='mod';await page.goto('https://study.local/community?view=review');await page.getByRole('link',{name:'Перевірити матеріал',exact:true}).click();await page.getByRole('button',{name:'Схвалити публікацію',exact:true}).click();await page.getByText('Опубліковано',{exact:false}).waitFor();await page.locator('.cm-moderation [role=status]').filter({hasText:'Публікацію схвалено'}).waitFor();await page.getByText(/Повторне схвалення/).waitFor();assert.equal(await page.getByRole('button',{name:'Схвалити публікацію'}).count(),0);
  role='reader';await page.goto('https://study.local/community?id='+quiz.id);await page.locator('.cm-quiz .cm-motion-curtain').waitFor();await page.getByAltText('Схема молекули води',{exact:true}).evaluate(img=>img.decode());for(let i=0;i<3;i++){await page.getByText('Запитання '+(i+1)+' із 3',{exact:true}).waitFor();await page.locator('.cm-quiz-options button').nth(i===1?1:0).click();}
  await page.getByRole('heading',{name:'8 із 12 балів',exact:true}).waitFor();await page.getByText('Правильна відповідь: H₂O',{exact:true}).waitFor();
  await page.getByRole('button',{name:'5 із 5 зірок',exact:true}).click();await page.getByText('Твоя оцінка: 5 із 5. Її можна змінити.',{exact:true}).waitFor();await page.getByRole('button',{name:'3 із 5 зірок',exact:true}).click();await page.getByText('Твоя оцінка: 3 із 5. Її можна змінити.',{exact:true}).waitFor();assert.equal(sql.prepare('SELECT COUNT(*) n FROM community_ratings').get().n,1);
  await page.screenshot({path:'../community-quiz-result.png',fullPage:true});
  role='author';await page.goto('https://study.local/community?mode=new');await page.getByLabel(/^Формат/).selectOption('presentation');await page.getByLabel('Назва матеріалу',{exact:true}).fill('Малі відкриття');await page.getByLabel('Публічний псевдонім',{exact:true}).fill('Мандрівник');await page.getByLabel('Короткий опис',{exact:true}).fill('Два слайди про цікаві явища навколо нас.');
  for(let i=0;i<2;i++){if(i)await page.getByRole('button',{name:'＋ Додати слайд',exact:true}).click();const el=page.locator('.cm-editor-item').nth(i);await el.getByLabel('Заголовок',{exact:true}).fill(i?'Другий слайд':'Перший слайд');await el.getByLabel('Пояснення, приклади та джерела',{exact:true}).fill('Цікавий дослід можна почати з простого спостереження за водою.');}
  await page.getByLabel(/^Анімація слайда/).first().selectOption('leaf');
  await page.getByLabel('Швидкість ефекту').first().selectOption('450');
  await page.getByRole('button',{name:'Застосувати ефект до всіх'}).click();
  assert.equal(await page.getByLabel(/^Анімація слайда/).last().inputValue(),'leaf');
  await page.locator('.cm-editor-item input[type=file]').first().setInputFiles({name:'slide.png',mimeType:'image/png',buffer:photo});await page.getByLabel('Підпис фото',{exact:true}).fill('Модель води на слайді');
  await page.getByRole('button',{name:'Попередній перегляд',exact:true}).click();await page.getByRole('button',{name:'Збільшити',exact:true}).click();await page.getByRole('dialog',{name:'Перегляд презентації'}).waitFor();
  await page.keyboard.press('ArrowRight');await page.locator('.cm-slide .cm-motion-leaf h2').getByText('Другий слайд').waitFor();
  await page.keyboard.press('ArrowLeft');await page.getByAltText('Модель води на слайді',{exact:true}).evaluate(img=>img.decode());await page.screenshot({path:'../community-photo-slide.png',fullPage:true});await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'detached'});
  await page.getByRole('button',{name:'Далі →',exact:true}).click();await page.getByRole('heading',{name:'Другий слайд',exact:true}).waitFor();
  await page.getByRole('checkbox',{name:/Це моя робота/}).check();await page.getByRole('button',{name:'Опублікувати після перевірки',exact:true}).click();await page.getByText('На перевірці',{exact:true}).waitFor();
  const presentation=sql.prepare("SELECT id FROM community_materials WHERE kind='presentation'").get();role='mod';await page.goto('https://study.local/community?id='+presentation.id);await page.getByRole('button',{name:'Схвалити публікацію',exact:true}).click();await page.getByText('Опубліковано',{exact:false}).waitFor();
  role=null;await page.goto('https://study.local/community');await page.locator('.cm-card').first().waitFor();assert.equal(await page.locator('.cm-card').count(),2);
  for(const width of [320,390,650,1440]){await page.setViewportSize({width,height:1050});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Library overflow '+width);}
  await page.screenshot({path:'../community-library.png',fullPage:true});await page.goto('https://study.local/community?id='+presentation.id);await page.locator('.cm-slide .cm-motion-leaf').waitFor();await page.getByRole('heading',{name:'Перший слайд',exact:true}).waitFor();await page.getByAltText('Модель води на слайді',{exact:true}).evaluate(img=>img.decode());
  for(const width of [320,390,650,1440]){await page.setViewportSize({width,height:1050});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Slides overflow '+width);}
  role='author';await page.goto('https://study.local/community?mode=new');await page.getByLabel(/^Формат/).selectOption('project');await page.getByLabel('Назва матеріалу',{exact:true}).fill('<img src=x onerror=alert(1)>');await page.getByLabel('Публічний псевдонім',{exact:true}).fill('Автор');await page.getByRole('button',{name:'Попередній перегляд',exact:true}).click();assert.equal(await page.locator('.cm-preview img').count(),0);
  for(const width of [320,390,650,1440]){await page.setViewportSize({width,height:1050});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Editor overflow '+width);}
  await page.getByRole('button',{name:'Повернутися до редагування'}).click();
  await page.getByLabel('Назва матеріалу',{exact:true}).fill('Світло та тінь');
  await page.getByLabel('Короткий опис',{exact:true}).fill('Як змінюється освітлення протягом дня.');
  await page.getByLabel('Заголовок',{exact:true}).fill('Спостереження');
  await page.getByLabel('Пояснення, приклади та джерела',{exact:true}).fill('Порівняй два кадри та опиши зміну яскравості.');
  await page.getByLabel(/^Анімація розділу/).selectOption('turn');
  await page.locator('.cm-editor-item input[type=file]').first().setInputFiles({name:'sample.gif',mimeType:'image/gif',buffer:Buffer.from('47494638396101000100800000000000ffffff21fe0358595a0021f90400140000002c000000000100010000020244010021f90400140000002c00000000010001000002024c01003b','hex')});
  await page.getByLabel('Розмір GIF').selectOption('128');
  await page.getByRole('button',{name:'Переглянути рух'}).click();
  await page.locator('.cm-gif-preview img').evaluate(img=>img.decode());
  await page.getByRole('button',{name:'Додати цю анімацію'}).click();
  await page.getByLabel('Швидкість ефекту').selectOption('1400');
  await page.getByLabel('Підпис анімації').fill('Зміна освітлення');
  await page.getByRole('button',{name:'Попередній перегляд'}).click();
  await page.locator('.cm-preview .cm-project-part').scrollIntoViewIfNeeded();
  await page.locator('.cm-motion-turn').waitFor();
  await page.getByRole('button',{name:'Повторити ефект'}).click();
  await page.getByRole('button',{name:'Відтворити GIF'}).click();
  await page.locator('.cm-preview img').evaluate(img=>img.decode());
  await page.getByRole('button',{name:'Зупинити GIF'}).click();
  assert.match(await page.locator('.cm-preview img').getAttribute('src'),/still=1/);
  await page.getByRole('checkbox',{name:/Це моя робота/}).check();await page.getByRole('button',{name:'Опублікувати після перевірки'}).click();
  await page.getByText('Матеріал надіслано на перевірку.',{exact:false}).waitFor();
  const project=sql.prepare("SELECT id FROM community_materials WHERE kind='project' AND is_text=0").get();
  role='mod';await page.goto('https://study.local/community?id='+project.id);
  await page.getByRole('button',{name:'Схвалити публікацію'}).click();await page.getByRole('heading',{name:'Доступно всім'}).waitFor();
  role=null;await page.emulateMedia({reducedMotion:'reduce'});await page.goto('https://study.local/community?id='+project.id);
  await page.locator('.cm-project-part').scrollIntoViewIfNeeded();
  await page.locator('.cm-motion-turn').waitFor();
  assert.equal(await page.locator('.cm-motion-turn').evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.match(await page.locator('.cm-project-part img').getAttribute('src'),/still=1/);
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:950});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Animation overflow '+width);}
  await page.emulateMedia({reducedMotion:'no-preference'});
  role='author';const contestURL='https://study.local/community?view=contest',teamURL='https://study.local/community?view=teams';
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  await page.goto(contestURL);
  await page.getByRole('checkbox',{name:/Проєкт відповідає/}).check();await click('Взяти участь');
  await page.getByText('Твоя робота',{exact:true}).waitFor();
  role='reader';await page.goto(contestURL);await click('Віддати голос');
  await page.getByText('Голосів · 1').waitFor();
  await page.screenshot({path:'../contest-verified.png',fullPage:true});
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:920});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Contest overflow '+width)}
  role='author';await page.goto('https://study.local/community?mode=new&kind=project');
  await page.getByLabel('Назва матеріалу',{exact:true}).fill('Міські птахи');
  await page.getByLabel('Публічний псевдонім',{exact:true}).fill('Дослідник');
  await page.getByLabel('Заголовок',{exact:true}).fill('Парк');
  await click('Зберегти чернетку');
  await page.getByRole('link',{name:/Запросити учасників/}).click();
  await click('Створити запрошення');
  const invite=await page.getByLabel('Одноразовий код').inputValue();
  const manage=page.url();
  role='reader';await page.goto(teamURL);
  await page.getByLabel('Код запрошення').fill(invite);
  await page.getByLabel('Псевдонім у команді').fill('Комета');
  await click('Приєднатися за кодом');
  await page.getByLabel('Назва розділу').fill('Синиці');
  await page.getByLabel('Текст розділу').fill('Описуємо спостереження за птахами.');
  await page.getByRole('checkbox',{name:/Дозволяю автору/}).check();await click('Надіслати автору');
  await page.getByText('Розділ передано автору.').waitFor();
  role='author';await page.goto(manage);
  await click('Додати до чернетки');
  await page.getByText(/Додано у версії 2/).waitFor();
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:920});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Team overflow '+width)}
  await page.getByRole('link',{name:'Відкрити редактор'}).click();
  assert.equal(await page.getByLabel('Заголовок',{exact:true}).nth(1).inputValue(),'Синиці');
  console.log('Teams, GIF encoding and contest passed');
  // Test the real submit/publication flow with a deterministic model response.
  env.AI={async run(){return {choices:[{finish_reason:'stop',message:{content:'SAFE_SCHOOL'}}]}}};
  role='author';await page.goto('https://study.local/community');await page.getByRole('link',{name:'Аа Текст',exact:true}).click();assert.equal(await page.getByLabel(/^Формат/).inputValue(),'text');
  await page.getByLabel('Назва матеріалу',{exact:true}).fill('Чому вода важлива');await page.getByLabel('Публічний псевдонім',{exact:true}).fill('Мандрівник');await page.getByLabel('Короткий опис',{exact:true}).fill('Короткий текст про значення води для життя.');await page.getByLabel('Заголовок',{exact:true}).fill('Вода навколо нас');await page.getByLabel('Пояснення, приклади та джерела',{exact:true}).fill('Вода потрібна рослинам, тваринам і людям. Бережімо її щодня.');
  await page.getByRole('checkbox',{name:/Це моя робота/}).check();await page.getByRole('button',{name:'Опублікувати після перевірки',exact:true}).click();await page.getByRole('heading',{name:'Доступно всім',exact:true}).waitFor();
  await page.getByText(/ШІ перевірив роботу/).waitFor();
  const article=sql.prepare('SELECT id FROM community_materials WHERE is_text=1 AND status=\'published\'').get();delete env.AI;
  role=null;await page.goto('https://study.local/community?id='+article.id);await page.getByText('Вода потрібна рослинам, тваринам і людям. Бережімо її щодня.',{exact:true}).waitFor();assert.equal(await page.getByLabel('Посилання на публікацію',{exact:true}).inputValue(),'https://study.local/community?id='+article.id);
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:1050});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Public article overflow '+width);}
  await page.screenshot({path:'../community-public-text.png',fullPage:true});
  await page.goto('https://study.local/community');await page.getByLabel(/^Формат/).selectOption('text');await page.waitForFunction(()=>document.querySelectorAll('.cm-card').length===1);await page.getByRole('link',{name:'Чому вода важлива',exact:true}).waitFor();
  // Mission notes stay in the current tab until an explicit transfer to a new project.
  {
   role=null;
   page.setDefaultTimeout(25000);
   const openPath=path=>page.goto('https://study.local'+path);
   const press=label=>page.getByRole('button',{name:label,exact:true}).click();
   const first=page.locator('.ms-card').first(),notes=['Площа клумби становить двадцять квадратних метрів.','Довкола клумби є дві доріжки з каменю.','На сонячному місці ростимуть чорнобривці.'];
   await page.setViewportSize({width:320,height:900});
   await openPath('/missions?grade=7');
   for(let i=0;i<3;i++){
    await first.locator('summary').nth(i).click();
    await first.locator('textarea').nth(i).fill(notes[i]);
    await first.locator('summary').nth(i).click();
    await first.locator('input').nth(i).check();
   }
   await first.locator('.ms-create').waitFor();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(process.argv.includes('--screens'))await first.screenshot({path:'../mission-card.png'});
   await openPath('/missions?grade=8');assert.equal(await first.locator('textarea').first().inputValue(),'');
   await openPath('/missions?grade=7');
   assert.equal(await first.locator('textarea').first().inputValue(),notes[0]);
   await first.locator('.ms-create').click();await page.locator('.cm-login').waitFor();
   assert(!decodeURIComponent(page.url()).includes(notes[0]));
   role='author';await page.reload();await page.setViewportSize({width:1120,height:850});
   await page.locator('.cm-editor').waitFor();assert.equal(await page.locator('.cm-editor-item').count(),3);
   assert.equal(await page.getByLabel('Назва матеріалу',{exact:true}).inputValue(),'Зелений двір');
   assert.equal(await page.locator('.cm-editor').getByLabel(/^Клас/).inputValue(),'7');
   assert(!page.url().includes('#'));
   for(let i=0;i<3;i++)assert.equal(await page.getByLabel('Пояснення, приклади та джерела').nth(i).inputValue(),notes[i]);
   const motions=page.getByLabel(/^Анімація розділу/).first();
   for(const motion of ['prism','unroll','sweep','orbit','iris']){
    await motions.selectOption(motion);
    const demo=page.locator('.cm-motion-demo .cm-motion-'+motion);
    await demo.waitFor();
    assert.equal(await demo.evaluate(e=>getComputedStyle(e).animationName),'cm-'+motion);
   }
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await page.locator('.cm-motion-demo .cm-motion-iris').evaluate(e=>getComputedStyle(e).animationName),'none');
   await press('Застосувати ефект до всіх');
   await page.getByLabel('Публічний псевдонім',{exact:true}).fill('Садівник');
   assert.equal(sql.prepare("SELECT count(*) n FROM community_materials WHERE title='Зелений двір'").get().n,0);
   await press('Зберегти чернетку');
   await page.getByText('Чернетку збережено. Вона доступна у «Моїх матеріалах».',{exact:true}).waitFor();
   assert.equal(sql.prepare("SELECT status FROM community_materials WHERE title='Зелений двір'").get().status,'draft');
   await openPath('/community?mode=new&kind=project&grade=7');
   assert.equal(await page.getByLabel('Назва матеріалу',{exact:true}).inputValue(),'');
   await openPath('/missions?grade=7');
   await first.locator('a[href*="laboratories"]').click();await page.locator('.basic-lab').waitFor();
   assert.match(await page.locator('.basic-lab output').innerText(),/24 м/);
   await page.setViewportSize({width:320,height:900});
   await openPath('/daily-practice?grade=7');
   for(const label of ['Українська мова','Географія']){
    await press(label);
    for(let j=0;j<3;j++){
     await page.locator('.day-options button').nth(1).click();
     await page.locator('.day-right').waitFor();await press(j===2?'Завершити':'Далі →');
    }
    await page.getByText('Потренуватися ще',{exact:true}).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   }
   await page.reload();await press('Українська мова');await press('Потренуватися ще');
   await press('Географія');await page.getByText('Потренуватися ще',{exact:true}).waitFor();
   await press('Обчислення');await page.locator('input[type=number]').waitFor();
   console.log('Mission transfer, draft, effects, reduced motion and separate daily tasks passed');
  }
  assert.deepEqual(errors,[]);console.log('Browser flow passed: author draft → submit → moderator publish → reader quiz and stars; presentations, focus, privacy, text safety and mobile widths. No real users, mail or public demo content.');
 }catch(e){if(page){await page.screenshot({path:'../community-ui-failure.png',fullPage:true});console.error((await page.locator('body').innerText()).slice(0,5000));}throw e;}finally{await browser.close();sql.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
