import {hasContact} from '../../shared/private-fields.js';
import React,{useEffect,useRef,useState} from 'react';
import {motions,speeds} from '../../shared/motions.js';
import {missionProject} from './missions.js';
import {gradeFromUrl} from './state.js';
import TutorEmailLogin from './TutorEmailLogin.jsx';
import PhotoEditor,{CommunityPhoto} from './CommunityPhoto.jsx';
import './community.css';
import Workshop from './Workshop.jsx';
import SlideImport from './SlideImport.jsx';
import {materialLanguageIssue,languageMessage} from '../../shared/community-language.js';
const names={text:'Текст',quiz:'Тест',project:'Проєкт',presentation:'Презентація'};
const statusNames={draft:'Чернетка',pending:'На перевірці',published:'Опубліковано',rejected:'Потрібні зміни'};
const icons={text:'Аа',quiz:'✓',project:'✦',presentation:'▤'};
const link=(values={})=>'/community?'+new URLSearchParams(values).toString();
async function api(query={},body){
 const response=await fetch('/api/community?'+new URLSearchParams(query),{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const value=await response.json();if(!response.ok)throw Object.assign(Error(value.error||'Не вдалося виконати дію.'),{status:response.status});return value;
}
const blankItem=kind=>kind==='quiz'?{question:'',options:['','','',''],correct:0,explanation:''}:{title:'',body:''};
function RatingSummary({item}){const count=new Intl.PluralRules('uk').select(item.votes),word={one:'оцінка',few:'оцінки',many:'оцінок',other:'оцінки'}[count];return <span className="cm-rating"><span aria-hidden="true">★</span> {item.votes?`${item.rating} із 5 · ${item.votes} ${word}`:'Ще немає оцінок'}</span>;}
export default function Community(){
 const params=new URLSearchParams(location.search),view=params.get('view')||'feed',id=params.get('id'),mode=params.get('mode');
 const [account,setAccount]=useState(null),[emailAvailable,setEmailAvailable]=useState(false),[error,setError]=useState('');
 async function refresh(){const auth=await api({view:'session'});setAccount(auth);fetch('/api/tutor',{cache:'no-store'}).then(r=>r.json()).then(t=>setEmailAvailable(t.emailAvailable===true)).catch(()=>setEmailAvailable(false));}
 useEffect(()=>{refresh().catch(e=>setError(e.message));},[]);
 async function loginApi(body){const r=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(body)});return {...await r.json(),status:r.status};}
 return <div className="community"><header className="cm-hero"><div><p className="eyebrow">СТВОРЮЙ · ДІЛИСЯ · ДОСЛІДЖУЙ</p><h1>Майстерня знань</h1><p>Публікуй навчальні тексти, презентації, проєкти й тести з фото. У проєктах можна додати GIF та анімації розділів. Схвалені матеріали доступні всім — для читання не потрібно входити.</p></div><div className="cm-hero-art" aria-hidden="true"><span>?</span><span>✦</span><span>Аа</span></div></header>
  <nav className="cm-tabs" aria-label="Майстерня"><a className={!id&&!mode&&view==='feed'?'is-active':''} href="/community">Бібліотека</a><a className={view==='mine'?'is-active':''} href={link({view:'mine'})}>Мої матеріали</a><a href="/portfolio#works">Моє портфоліо</a><a href="/exhibition">Виставка робіт</a><a className={view==='teams'?'is-active':''} href={link({view:'teams'})}>Спільні проєкти</a><a className={view==='contest'?'is-active':''} href={link({view:'contest'})}>Конкурси</a>{account?.moderator&&<a className={view==='review'?'is-active':''} href={link({view:'review'})}>Перевірка матеріалів</a>}<a className="button button-primary" href={link({mode:'new'})}>＋ Створити матеріал</a>{account?.authenticated&&<button className="cm-text-button" onClick={async()=>{try{const r=await loginApi({action:'logout'});if(r.status>=400)throw Error(r.error);location.href='/community';}catch(e){setError(e.message);}}}>Вийти</button>}</nav>
  {error&&<p className="cm-error" role="alert">{error} <button onClick={()=>{setError('');refresh().catch(e=>setError(e.message));}}>Повторити</button></p>}
  {!account&&!error&&<p role="status">Відкриваємо майстерню…</p>}
  {account&&!account.canCreate&&<details className="cm-login" open={mode==='new'||mode==='edit'||view==='mine'||view==='teams'}><summary>Увійти, щоб створювати матеріали та ставити зірки</summary><TutorEmailLogin available={emailAvailable} api={loginApi} onAuthenticated={()=>refresh().catch(e=>setError(e.message))}/></details>}
  {account&&((view==='teams'||view==='contest')?(view==='contest'||account.canCreate?<Workshop view={view} id={id} account={account} api={api}/>:<Empty title="Створюй разом з іншими" text="Увійди через пошту, щоб приєднатися за кодом або зібрати свою команду."/>):(mode==='new'||mode==='edit')?(account.canCreate&&<Editor id={mode==='edit'?id:null} initialKind={params.get('kind')}/>):id?<Material id={id} account={account}/>:view==='mine'&&!account.canCreate?<Empty title="Твої ідеї починаються тут" text="Увійди через пошту, щоб зберігати чернетки й надсилати їх на перевірку."/>:view==='review'&&!account.moderator?<Empty title="Ця сторінка для модератора" text="У бібліотеці можна переглядати опубліковані роботи."/>:<Library view={view} submitted={params.get('submitted')==='1'}/>)}
 </div>;
}
function Empty({title,text}){return <section className="cm-empty"><span aria-hidden="true">✦</span><h2>{title}</h2><p>{text}</p></section>;}
function Portfolio({items}){
 const [marked,choose]=useState([]);
 const published=items.filter(x=>x.status==='published');
 const [done,notify]=useState('');
 if(!published.length)return null;
 const picked=published.filter(x=>marked.includes(x.id));
 const list=picked.map(x=>x.title+' · '+x.subject+' · '+x.grade+' клас\n'+location.origin+link({id:x.id})).join('\n\n');
 return <details className="rz rz-box"><summary>Моє портфоліо · обрати роботи</summary>
 <a href="/portfolio#works">Створити виставку з усіх сторінок →</a><p>Вибери опубліковані роботи на цій сторінці. До списку потрапляють лише їхні назви, предмети, класи та публічні посилання.</p>
 {published.map(x=><label key={x.id}><input type="checkbox" checked={marked.includes(x.id)} onChange={e=>{notify('');choose(e.target.checked?[...marked,x.id]:marked.filter(k=>k!==x.id))}}/>{x.title}</label>)}
 {picked.length>0&&<><textarea readOnly rows={6} aria-label="Портфоліо для копіювання" value={list}/><button onClick={async()=>{try{await navigator.clipboard.writeText(list);notify('Скопійовано')}catch{notify('Виділи текст вище й скопіюй його вручну.')}}}>Копіювати портфоліо</button><p role="status">{done}</p></>}
 </details>
}
function Library({view,submitted}){
 const [sort,order]=useState('new'), [favorites,setFavorites]=useState(()=>{try{const ids=JSON.parse(localStorage.getItem('rz:library')||'[]');return Array.isArray(ids)?ids.filter(id=>/^[0-9a-f-]{36}$/.test(id)):[]}catch{return []}});
 function toggle(id){
   const next=favorites.includes(id)?favorites.filter(x=>x!==id):[id,...favorites];
   try{localStorage.setItem('rz:library',JSON.stringify(next));setFavorites(next)}catch{setError('Не вдалося зберегти добірку на пристрої.')}
 }
 const [data,setData]=useState(null),[error,setError]=useState(''),[kind,setKind]=useState(''),[grade,setGrade]=useState(''),[search,setSearch]=useState(''),[q,setQ]=useState(''),[page,setPage]=useState(0);
 useEffect(()=>{let active=true;setError('');setData(null);api({view,kind,grade,q,page,sort}).then(d=>{if(active)setData(d);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[view,kind,grade,q,page,sort]);
 return <>{view==='feed'&&<section className="cm-publish-guide" aria-label="Як опублікувати матеріал"><h2>Поділися тим, що знаєш</h2><p>1. Увійди через пошту. 2. Створи матеріал. 3. Надішли на перевірку. Схвалені ШІ роботи одразу з’являться в бібліотеці.</p><div className="cm-format-links">{Object.entries(names).map(([kind,name])=><a className="button button-outline" key={kind} href={link({mode:'new',kind})}>{icons[kind]} {name}</a>)}</div></section>}{view==='mine'&&submitted&&<p className="cm-notice" role="status">Матеріал надіслано на перевірку. Робота поки приватна. Відкрий її, щоб побачити причину ручної перевірки.</p>}<div className="cm-section-title"><h2>{view==='mine'?'Мої матеріали':view==='review'?'Черга перевірки':'Відкриття від спільноти'}</h2><p>{view==='mine'?'Чернетки доступні тобі та модератору. Матеріали зі статусом «Опубліковано» бачать усі.':view==='review'?'Тут залишаються роботи для ручної перевірки та скарги читачів. Перевір точність, авторство й відсутність особистих даних.':'Тексти, презентації, проєкти й тести для всіх відвідувачів. Шукай за назвою, предметом, форматом або класом.'}</p></div>
  {view==='feed'&&<div className="rz rz-actions"><label>Спочатку <select value={sort} onChange={e=>{order(e.target.value);setPage(0)}}><option value="new">Нові роботи</option><option value="rating">Найвищі оцінки</option><option value="popular">Найбільше голосів</option></select></label><details><summary>Улюблені на пристрої · {favorites.length}</summary>{favorites.map((id,i)=><p key={id}><a href={link({id})}>Матеріал {i+1} ↗</a> <button onClick={()=>toggle(id)}>Прибрати</button></p>)}</details></div>}
  <form className="cm-filters" onSubmit={e=>{e.preventDefault();setPage(0);setQ(search);}}><label>Пошук<input value={search} maxLength={100} onChange={e=>setSearch(e.target.value)} placeholder="Назва або предмет"/></label><label>Формат<select value={kind} onChange={e=>{setKind(e.target.value);setPage(0);}}><option value="">Усі формати</option>{Object.entries(names).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label><label>Клас<select value={grade} onChange={e=>{setGrade(e.target.value);setPage(0);}}><option value="">Усі класи</option>{[5,6,7,8,9,10,11].map(g=><option key={g} value={g}>{g} клас</option>)}</select></label><button className="button button-outline">Знайти</button></form>
  {error&&<p className="cm-error" role="alert">{error}</p>}{!data&&!error&&<p role="status">Завантажуємо матеріали…</p>}
  {data&&!data.items.length&&<Empty title={view==='review'?'Черга порожня':view==='mine'?'Створи свою першу роботу':'Тут з’являться ваші відкриття'} text={view==='feed'?'Стань одним із перших авторів. Після перевірки твій матеріал побачать інші.':'За цими умовами матеріалів поки немає.'}/>}
  {view==='mine'&&data&&<Portfolio items={data.items}/>}
  <div className="cm-grid">{data?.items.map(item=><article key={item.id} className={'cm-card cm-'+item.kind}><div className="cm-card-top"><span className="cm-icon" aria-hidden="true">{icons[item.kind]}</span><span>{names[item.kind]} · {item.grade} клас</span></div><p className="cm-subject">{item.subject}</p><h3><a href={link({id:item.id})}>{item.title}</a></h3><p className="cm-summary">{item.summary||'Опис ще не додано.'}</p><p className="cm-author">Автор: {item.author}</p><RatingSummary item={item}/>{view==='feed'&&<button className="cm-text-button" aria-pressed={favorites.includes(item.id)} onClick={()=>toggle(item.id)}>{favorites.includes(item.id)?'♥ У добірці':'♡ До добірки'}</button>}{view!=='feed'&&<p className="cm-status">{statusNames[item.status]}</p>}{item.reports?.length>0&&<div className="cm-report-list"><strong>Повідомлення читачів</strong>{item.reports.map((r,i)=><p key={i}>{r.reason}</p>)}</div>}<a className="button button-outline" href={link({id:item.id})}>{view==='review'?'Перевірити матеріал':'Відкрити'}</a></article>)}</div>
  {data&&<div className="cm-pagination"><button className="button button-outline" disabled={page===0} onClick={()=>setPage(p=>p-1)}>← Назад</button><span>Сторінка {page+1}</span><button className="button button-outline" disabled={!data.hasMore} onClick={()=>setPage(p=>p+1)}>Далі →</button></div>}
 </>;
}
function ProjectSection({item,index}){
 const root=useRef(null),[replay,setReplay]=useState(0);
 useEffect(()=>{
  if(!item.motion||!root.current||!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){setReplay(n=>n+1);observer.disconnect();}
  });
  observer.observe(root.current);
  return ()=>observer.disconnect();
 },[item.motion]);
 return <section ref={root} className="cm-project-part">
  <div className="cm-item-heading"><span className="eyebrow">РОЗДІЛ {index+1}</span>
   {item.motion&&<button type="button" className="cm-text-button cm-replay" onClick={()=>setReplay(n=>n+1)}>Повторити ефект</button>}
  </div>
  <div key={replay} style={{animationDuration:(item.duration||800)+'ms'}} className={replay&&item.motion?'cm-motion cm-motion-'+item.motion:''}>
   <h3>{item.title||'Без назви'}</h3><CommunityPhoto key={item.imageId} item={item}/><p className="cm-prose">{item.body}</p>
  </div>
 </section>;
}
function Entrance({item,children}){
 const [tick,replay]=useState(0);
 if(!item.motion)return children;
 return <div className="cm-entrance">
  <div key={tick} className={'cm-motion cm-motion-'+item.motion} style={{animationDuration:(item.duration||800)+'ms'}}>{children}</div>
  <button className="cm-text-button cm-replay" type="button" onClick={()=>replay(n=>n+1)}>Повторити ефект</button>
 </div>
}
function MotionEditor({item,kind,onChange,applyAll}){
 const label={quiz:'Анімація запитання',presentation:'Анімація слайда',project:'Анімація розділу'}[kind];
 const title=item.question||item.title||label;
 const hint=kind==='quiz'?'Ефект з’явиться разом із запитанням. Кнопки відповідей залишаться на місці.':kind==='presentation'?'Ефект відтвориться, коли відкриють цей слайд.':'Ефект з’явиться, коли читач дійде до розділу. Власну GIF-анімацію можна завантажити вище.';
 return <div className="cm-motion-editor">
  <div className="cm-field-grid"><label>{label}
   <select value={item.motion||''} onChange={e=>onChange({motion:e.target.value||undefined,duration:e.target.value?item.duration:undefined})}>
    <option value="">Без ефекту</option>{Object.entries(motions).map(([key,name])=><option key={key} value={key}>{name}</option>)}
   </select></label>
   {item.motion&&<label>Швидкість ефекту<select value={item.duration||800} onChange={e=>onChange({duration:Number(e.target.value)})}>
    {speeds.map((t,i)=><option key={t} value={t}>{['Швидко · 0,45 с','Звичайно · 0,8 с','Повільно · 1,4 с'][i]}</option>)}
   </select></label>}
  </div>
  {item.motion&&<><p className="cm-photo-hint">{hint}</p>
   <div className="cm-motion-demo"><Entrance key={item.motion+'-'+item.duration} item={item}>
    <strong>{title.slice(0,120)}</strong><p>{(item.body||item.options?.filter(Boolean).join(' · ')||'Тут з’явиться твій текст.').slice(0,140)}</p>
   </Entrance></div></>}
  {applyAll&&<button type="button" className="cm-text-button" onClick={applyAll}>{item.motion?'Застосувати ефект до всіх':'Прибрати ефекти з усіх'}</button>}
 </div>
}
function Editor({id,initialKind}){
 const startingKind=Object.hasOwn(names,initialKind)?initialKind:'quiz';
 const [mission]=useState(()=>!id&&startingKind==='project'?missionProject(gradeFromUrl()):null);
 useEffect(()=>{
  if(!mission)return;
  history.replaceState(history.state,'',location.pathname+location.search);
  try{sessionStorage.removeItem('rz:transfer')}catch{}
 },[mission]);
 const [value,setValue]=useState({kind:startingKind,title:'',summary:'',subject:'Математика',grade:gradeFromUrl(),author:'',items:[blankItem(startingKind)],...mission}),[saved,setSaved]=useState(null),[ready,setReady]=useState(!id),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[dirty,setDirty]=useState(false),[consent,setConsent]=useState(false),[preview,setPreview]=useState(false);
 const busyRef=useRef(false);
 const [uploading,setUploading]=useState(false);
 const issue=materialLanguageIssue(value);
 const languageIssue=issue?languageMessage(issue):hasContact(value)?'Прибери з роботи контакти або повне ім’я в підписі. Використай псевдонім.':'';
 const dragSource=useRef(null);
 const [auto,setAuto]=useState(false);
 useEffect(()=>{
    if(!auto||!dirty||busy||uploading||languageIssue||!value.title.trim()||value.author.trim().length<2||!value.subject.trim()||saved&&saved.status!=='draft')return;
    const timer=setTimeout(()=>save(false),4000);
    return()=>clearTimeout(timer);
 },[auto,dirty,busy,uploading,languageIssue,value,saved]);
 function move(from,to){
   const a=[...value.items], [item]=a.splice(from,1);a.splice(to,0,item);change({items:a});
 }
 useEffect(()=>{if(id)api({view:'detail',id}).then(d=>{if(!d.item.own)throw Error('Редагувати можна лише свою роботу.');setValue(d.item);setSaved(d.item);setReady(true);}).catch(e=>setError(e.message));},[id]);
 useEffect(()=>{const warn=e=>{if(dirty){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
 function change(next){setValue(v=>({...v,...next}));setDirty(true);setNotice('');setConsent(false);}
 function applyEffect({motion,duration}){
  if(value.items.some(x=>x.motion&&x.motion!==motion)&&!window.confirm('Замінити наявні ефекти в усій роботі?'))return;
  change({items:value.items.map(x=>({...x,motion,duration}))});
  setNotice(motion?'Ефект застосовано до всіх наявних елементів.':'Ефекти прибрано.');
 }
 function itemChange(index,patch){change({items:value.items.map((x,i)=>i===index?{...x,...patch}:x)});}
 async function save(submit=false){
  if(languageIssue){setError(languageIssue);return;}
  if(busyRef.current||uploading)return;busyRef.current=true;setBusy(true);setError('');setNotice('');
  try{
   let stored=saved;
   if(dirty||!stored){stored=await api({}, {action:'save',id:saved?.id,revision:saved?.revision,material:value});setSaved(stored);setDirty(false);}
   if(submit){
    setNotice(value.items.some(i=>i.imageId)?'Передаємо роботу з ілюстраціями модератору…':'ШІ перевіряє роботу. Це може тривати кілька секунд…');
    const result=await api({}, {action:'submit',id:stored.id,revision:stored.revision,consent});
    location.href=link(result.status==='published'||result.status==='rejected'?{id:stored.id}:{view:'mine',submitted:'1'});
   }
   else setNotice('Чернетку збережено. Вона доступна у «Моїх матеріалах».');
  }catch(e){setNotice('');setAuto(false);setError(e.message);}finally{busyRef.current=false;setBusy(false);}
 }
 if(!ready)return <p className="cm-error" role="alert">{error||'Відкриваємо чернетку…'}</p>;
 return <section className="cm-editor"><div className="cm-section-title"><h2>{saved?'Редагування матеріалу':'Нова ідея — новий матеріал'}</h2><p>Пиши зрозуміло, додавай приклади та пояснення своїми словами. Не публікуй телефони, адреси, коди входу або чужі особисті дані.</p></div>
  {mission&&!saved&&<p className="cm-notice" role="status">Три розділи з місії вже тут. Переглянь відповіді, додай псевдонім і збережи чернетку. Роботу ще не опубліковано.</p>}
  {saved?.status==='published'&&<p className="cm-notice">Після збереження змін публікація стане чернеткою і потребуватиме нової перевірки. Оцінки попередньої версії не переносяться. Проєкт також втратить участь і голоси в конкурсах.</p>}
  {saved?.feedback&&<p className="cm-notice">Відгук перевірки: {saved.feedback}</p>}
  <fieldset disabled={busy||uploading} className="cm-fields"><legend className="sr-only">Дані матеріалу</legend><div className="cm-field-grid"><label>Формат<select value={value.kind} disabled={Boolean(saved)} onChange={e=>{if(value.items.some(i=>i.question||i.title||i.body||i.imageId||i.motion)&&!window.confirm('Зміна формату очистить запитання або розділи. Продовжити?'))return;change({kind:e.target.value,items:[blankItem(e.target.value)]});}}>{Object.entries(names).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label><label>Клас<select value={value.grade} onChange={e=>change({grade:Number(e.target.value)})}>{[5,6,7,8,9,10,11].map(g=><option key={g} value={g}>{g} клас</option>)}</select></label><label>Предмет<input value={value.subject} maxLength={60} onChange={e=>change({subject:e.target.value})}/></label><label>Публічний псевдонім<input value={value.author} maxLength={40} placeholder="Наприклад, Дослідник зорь" onChange={e=>change({author:e.target.value})}/></label></div>
  <label>Назва матеріалу<input value={value.title} maxLength={120} placeholder="Про що твоє відкриття?" onChange={e=>change({title:e.target.value})}/></label><label>Короткий опис<textarea rows={3} value={value.summary} maxLength={500} placeholder="Що дізнається читач? Для публікації — щонайменше 15 символів." onChange={e=>change({summary:e.target.value})}/></label>
  {value.kind==='project'&&<p className="cm-notice">{saved?.status==='draft'&&!dirty?<a href={link({view:'teams',id:saved.id})}>Запросити учасників або переглянути пропозиції →</a>:'Збережи проєкт як чернетку, щоб запросити команду.'}</p>}
  {value.kind==='presentation'&&!preview&&<SlideImport value={value} onApply={items=>{setAuto(false);change({items});}}/>}
  {(!saved||saved.status==='draft')&&<label className="cm-consent"><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/>Зберігати чернетку автоматично через 4 с після змін. Спочатку заповни назву, предмет і псевдонім.</label>}
  {value.kind!=='quiz'&&value.items.length===1&&!value.items[0].title&&!value.items[0].body&&!value.items[0].imageId&&<div className="rz rz-actions">Шаблони {Object.entries({'Дослідження':['Запитання','Моя гіпотеза','Хід роботи','Що вдалося з’ясувати'],'Рецензія':['Про книжку','Герої','Мої враження','Кому раджу'],'Хронологія':['Передумови','Головні події','Наслідки']}).map(([n,t])=><button type="button" key={n} onClick={()=>change({items:t.map(title=>({title,body:''}))})}>{n}</button>)}</div>}
  <div className="cm-editor-heading"><h3>{value.kind==='quiz'?'Запитання':value.kind==='presentation'?'Слайди':value.kind==='text'?'Розділи тексту':'Розділи проєкту'}</h3><button type="button" className="button button-outline" onClick={()=>setPreview(p=>!p)}>{preview?'Повернутися до редагування':'Попередній перегляд'}</button></div>
  {preview?<div className="cm-preview"><h2>{value.title||'Назва матеріалу'}</h2>{value.kind==='presentation'?<Slides items={value.items}/>:value.kind==='project'?<div className="cm-project">{value.items.map((item,i)=><ProjectSection key={i} item={item} index={i}/>)}</div>:value.items.map((item,i)=><article key={i}><Entrance item={item}><h3>{i+1}. {item.question||item.title||'Без назви'}</h3><CommunityPhoto key={item.imageId} item={item}/>{item.options?<><ol>{item.options.map((o,j)=><li key={j}>{o||'Варіант відповіді'}{item.correct===j?' ✓':''}</li>)}</ol><p>{item.explanation}</p></>:<p className="cm-prose">{item.body}</p>}</Entrance></article>)}</div>:value.items.map((item,i)=><section className="cm-editor-item" key={i} onDragOver={e=>{if(dragSource.current!==null){e.preventDefault();e.dataTransfer.dropEffect='move'}}} onDrop={e=>{const from=dragSource.current;if(from===null)return;e.preventDefault();dragSource.current=null;if(from!==i&&!busy&&!uploading)move(from,i)}}><div className="cm-item-heading"><h3>{value.kind==='quiz'?'Запитання':value.kind==='presentation'?'Слайд':'Розділ'} {i+1}</h3><div><span title="Перетягни розділ" aria-hidden="true" className="cm-text-button" draggable={!busy&&!uploading} onDragStart={e=>{dragSource.current=i;e.dataTransfer.setData('text/plain',String(i+1));e.dataTransfer.effectAllowed='move'}} onDragEnd={()=>dragSource.current=null}>⠿</span><button type="button" className="cm-text-button" disabled={i===0} aria-label={'Перемістити елемент '+(i+1)+' вище'} onClick={()=>{const a=[...value.items];[a[i-1],a[i]]=[a[i],a[i-1]];change({items:a});}}>↑ Вище</button><button className="cm-text-button" type="button" disabled={i===value.items.length-1} onClick={()=>move(i,i+1)}>↓ Нижче</button><button className="cm-text-button" type="button" disabled={value.items.length>=(value.kind==='quiz'?30:20)} onClick={()=>{const items=[...value.items];items.splice(i+1,0,structuredClone(item));change({items})}}>Дублювати</button><button type="button" className="cm-text-button" disabled={value.items.length===1} onClick={()=>{if(window.confirm('Видалити цей елемент?'))change({items:value.items.filter((_,j)=>j!==i)});}}>Видалити</button></div></div>
    {value.kind==='quiz'?<><label>Текст запитання<textarea rows={2} maxLength={600} value={item.question} onChange={e=>itemChange(i,{question:e.target.value})}/></label><div className="cm-options-edit">{item.options.map((option,j)=><label key={j}>Варіант {j+1}<input maxLength={250} value={option} onChange={e=>itemChange(i,{options:item.options.map((v,k)=>k===j?e.target.value:v)})}/></label>)}</div><label>Правильна відповідь<select value={item.correct} onChange={e=>itemChange(i,{correct:Number(e.target.value)})}>{item.options.map((_,j)=><option key={j} value={j}>Варіант {j+1}</option>)}</select></label><label>Пояснення правильної відповіді<textarea rows={3} maxLength={1200} value={item.explanation} onChange={e=>itemChange(i,{explanation:e.target.value})}/></label></>:<><label>Заголовок<input maxLength={120} value={item.title} onChange={e=>itemChange(i,{title:e.target.value})}/></label><label>Пояснення, приклади та джерела<textarea rows={7} maxLength={2500} value={item.body} onChange={e=>itemChange(i,{body:e.target.value})}/></label></>}
    <PhotoEditor project={value.kind==='project'} item={item} onChange={patch=>itemChange(i,patch)} onBusy={setUploading}/>
    {value.kind!=='text'&&<MotionEditor item={item} kind={value.kind} applyAll={value.items.length>1?()=>applyEffect(item):null} onChange={patch=>itemChange(i,patch)}/> }
   </section>)}
   <button type="button" className="button button-outline" disabled={value.items.length>=(value.kind==='quiz'?30:20)} onClick={()=>change({items:[...value.items,blankItem(value.kind)]})}>＋ Додати {value.kind==='quiz'?'запитання':value.kind==='presentation'?'слайд':'розділ'}</button>
  </fieldset><div className="cm-save"><p><strong>Перед публікацією</strong> перевір текст, усі слайди, фото й кадри GIF. Прибери справжні імена, контакти й адресу школи. Для підпису вибери псевдонім.</p><p>{value.kind==='quiz'?'Для публікації: від 3 до 30 запитань, відповіді й пояснення.':'До 20 слайдів або розділів із текстом і фото. Презентація створюється прямо на сайті.'} Збережену чернетку можна відкрити в «Моїх матеріалах».</p><p>Без лайки — також іншими мовами, латиницею або з символами між літерами. Якщо перевірка помилилася, перефразуй позначене поле.</p>{languageIssue&&<p className="cm-error" role="status">{languageIssue}</p>}<p className="cm-review-info"><strong>Як працює перевірка</strong><br/>Для робіт без вкладень ШІ Cloudflare перевіряє текст і псевдонім на лайку, образи, особисті дані та спам. Схвалені роботи відразу бачать усі. Фото, GIF і неоднозначні випадки перегляне модератор. ШІ може помилятися.</p><label className="cm-consent"><input type="checkbox" checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/>Це моя робота або я маю дозвіл її поширювати. Погоджуюся на публікацію під псевдонімом після перевірки.</label><div className="cm-actions"><button className="button button-outline" disabled={busy||uploading||Boolean(languageIssue)} onClick={()=>save(false)}>{busy?'Зберігаємо…':'Зберегти чернетку'}</button><button className="button button-primary" disabled={busy||uploading||!consent||Boolean(languageIssue)} onClick={()=>save(true)}>Опублікувати після перевірки</button></div><p className="cm-notice" role="status">{notice}</p>{error&&<p className="cm-error" role="alert">{error}</p>}</div>
 </section>;
}
function Slides({items}){
 const [index,setIndex]=useState(0),[large,setLarge]=useState(false),root=useRef(null);const active=Math.min(index,items.length-1);
 useEffect(()=>{
  if(!large)return;const previous=document.activeElement,overflow=document.body.style.overflow;document.body.style.overflow='hidden';root.current?.querySelector('button:not(:disabled)')?.focus();
  const onKey=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setIndex(n=>Math.max(0,Math.min(items.length-1,n+(e.key==='ArrowRight'?1:-1))))}if(e.key==='Escape')setLarge(false);if(e.key==='Tab'){const buttons=[...root.current.querySelectorAll('button:not(:disabled)')],first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};window.addEventListener('keydown',onKey);
  return()=>{document.body.style.overflow=overflow;window.removeEventListener('keydown',onKey);previous?.focus();};
 },[large,items.length]);
 return <div ref={root} role={large?'dialog':undefined} aria-modal={large?true:undefined} aria-label={large?'Перегляд презентації':undefined} className={'cm-slides '+(large?'cm-slides-large':'')}><div className="cm-slide"><span className="cm-slide-number">{String(active+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span><Entrance key={active} item={items[active]}><h2>{items[active]?.title||'Заголовок слайда'}</h2><CommunityPhoto key={items[active]?.imageId} item={items[active]}/><p className="cm-prose">{items[active]?.body||'Тут з’явиться пояснення.'}</p></Entrance></div><div className="cm-slide-controls"><button className="button button-outline" disabled={active===0} onClick={()=>setIndex(active-1)}>← Назад</button><span aria-live="polite">Слайд {active+1} із {items.length}</span><button className="button button-outline" onClick={()=>setLarge(v=>!v)}>{large?'Зменшити':'Збільшити'}</button><button className="button button-primary" disabled={active===items.length-1} onClick={()=>setIndex(active+1)}>Далі →</button></div></div>;
}
function Quiz({item}){
 const [answers,setAnswers]=useState([]),[result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');const locked=useRef(false);
 async function finish(a){setBusy(true);setError('');try{setResult(await api({}, {action:'attempt',id:item.id,revision:item.revision,answers:a}));}catch(e){setError(e.message);}finally{setBusy(false);locked.current=false;}}
 async function choose(j){if(locked.current)return;locked.current=true;const next=[...answers,j];setAnswers(next);if(next.length===item.items.length)await finish(next);else requestAnimationFrame(()=>{locked.current=false;});}
 if(result)return <section className="cm-quiz-result"><p className="eyebrow">ТЕСТ ЗАВЕРШЕНО</p><h2>{result.score} із 12 балів</h2><p>Правильних відповідей: {result.correct} із {result.total}. Це результат тренування, а не шкільна оцінка.</p>{result.results.map((r,i)=><article className={r.ok?'cm-answer-ok':'cm-answer-wrong'} key={i}><h3>{i+1}. {r.question}</h3><p>{r.ok?'✓ Правильно':'↺ Варто повторити'} · Твоя відповідь: {r.chosen}</p>{!r.ok&&<p><strong>Правильна відповідь: {r.correct}</strong></p>}<p>{r.explanation}</p></article>)}<button className="button button-primary" onClick={()=>{setAnswers([]);setResult(null);}}>Пройти ще раз</button></section>;
 if(answers.length===item.items.length)return <section className="cm-quiz"><p role="status">{busy?'Перевіряємо відповіді…':'Відповіді збережено в цій вкладці.'}</p>{error&&<><p role="alert" className="cm-error">{error}</p><button className="button button-primary" disabled={busy} onClick={()=>finish(answers)}>Повторити перевірку</button></>}</section>;
 const q=item.items[answers.length];
 return <section className="cm-quiz"><p aria-live="polite">Запитання {answers.length+1} із {item.items.length}</p><progress aria-label="Проходження тесту" value={answers.length} max={item.items.length}/><Entrance key={answers.length} item={q}><h2>{q.question}</h2><CommunityPhoto key={q.imageId} item={q}/></Entrance><p>Обери одну відповідь — відкриється наступне запитання.</p><div className="cm-quiz-options">{q.options.map((o,j)=><button key={answers.length+':'+j} disabled={busy} onClick={()=>choose(j)}><b>{String.fromCharCode(1040+j)}</b><span>{o}</span></button>)}</div>{answers.length>0&&<button className="cm-text-button" onClick={()=>setAnswers(a=>a.slice(0,-1))}>← Попереднє запитання</button>}</section>;
}
function PublicLink({id}){
 const url=new URL(link({id}),location.origin).href,[message,setMessage]=useState('');
 async function copy(){try{await navigator.clipboard.writeText(url);setMessage('Посилання скопійовано. Його можна надіслати будь-кому.');}catch{setMessage('Виділи посилання в полі та скопіюй його вручну.');}}
 return <section className="cm-public-link"><h3>Доступно всім</h3><p>Цей матеріал можна читати без входу. Поділися посиланням з друзями або класом.</p><label>Посилання на публікацію<input readOnly value={url} onFocus={e=>e.target.select()}/></label><button className="button button-outline" onClick={copy}>Копіювати посилання</button>{message&&<p role="status">{message}</p>}</section>;
}
function Material({id,account}){
 const [item,setItem]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[reason,setReason]=useState(''),[report,setReport]=useState(''),[notice,setNotice]=useState('');const lock=useRef(false);
 async function refresh(){const d=await api({view:'detail',id});setItem(d.item);}
 useEffect(()=>{refresh().catch(e=>setError(e.message));},[id]);
 async function act(action,extra={}){if(lock.current)return;lock.current=true;setBusy(true);setError('');setNotice('');try{await api({}, {action,id,revision:item.revision,...extra});if(action==='delete'){location.href=link({view:'mine'});return;}await refresh();setReason('');setNotice(action==='moderate'?(extra.decision==='publish'?'Публікацію схвалено. Робота доступна всім.':'Роботу повернуто автору.'):action==='review-pending'?'Статус перевірки оновлено.':action==='rate'?'Оцінку збережено.':action==='report'?'Повідомлення передано на перевірку.':'Готово.'); }catch(e){if(e.status===409){try{await refresh();setReason('');}catch{}}
  setError(e.message);
 }finally{lock.current=false;setBusy(false);}}
 const canRequest=item?.status==='pending'&&!item.feedback&&!item.items.some(i=>i.imageId)&&(item.own||account.moderator);
 const messages=<>{notice&&<p className="cm-notice" role="status">{notice}</p>}{error&&<p className="cm-error" role="alert">{error}</p>}</>;
 if(!item)return <p role={error?'alert':'status'}>{error||'Відкриваємо матеріал…'}</p>;
 return <article className="cm-material"><header className="cm-material-title"><p className="eyebrow">{names[item.kind]} · {item.subject} · {item.grade} клас</p><h2>{item.title}</h2><p>{item.summary}</p><p>Автор: <strong>{item.author}</strong> · {statusNames[item.status]}</p><RatingSummary item={item}/></header>
  {item.own&&item.kind==='project'&&<a className="button button-outline" href={item.status==='published'?link({view:'contest'}):link({view:'teams',id:item.id})}>{item.status==='published'?'Перейти до конкурсу':'Команда й пропозиції'}</a>}
  {item.status==='published'&&<PublicLink id={item.id}/>}
  {item.own&&<div className="cm-owner"><p>{item.feedback||'Це твій матеріал. Редагування публікації поверне її до чернеток.'}</p><div className="cm-actions"><a className="button button-outline" href={link({mode:'edit',id})}>Редагувати</a>{['pending','published'].includes(item.status)&&<button className="button button-outline" disabled={busy} onClick={()=>act('withdraw')}>Повернути в чернетки</button>}<button className="cm-text-button" disabled={busy} onClick={()=>{if(window.confirm('Назавжди видалити матеріал та його оцінки?'))act('delete');}}>Видалити матеріал</button></div></div>}
  {canRequest&&<section className="cm-owner"><p>Робота в черзі. ШІ Cloudflare перевірить текст і псевдонім. Після схвалення роботу одразу побачать усі.</p><button type="button" className="button button-primary" disabled={busy} onClick={()=>act('review-pending')}>{busy?'Перевіряємо…':'Перевірити через ШІ'}</button></section>}
  {account.moderator&&<section className="cm-moderation"><h3>Перевірка публікації</h3>{item.feedback&&!item.own&&<p>{item.feedback}</p>}{item.status==='draft'&&<p>Це чернетка. Автор має підтвердити згоду й надіслати її на перевірку.</p>}{item.status==='rejected'&&<p>Роботу повернуто. Зачекай, поки автор надішле виправлення.</p>}{['pending','published'].includes(item.status)&&<><p>Переглянь усі запитання, відповіді, слайди, фото та написи. Запусти кожен GIF і перевір увесь цикл. Переконайся, що немає приватних даних чи чужих матеріалів без дозволу.</p>{item.kind==='quiz'&&<details><summary>Правильні відповіді для перевірки</summary>{item.items.map((q,i)=><div key={i}><p>{i+1}. {q.question} → {q.options[q.correct]}<br/>{q.explanation}</p><CommunityPhoto item={q}/></div>)}</details>}<label>Відгук автору<textarea rows={3} maxLength={500} value={reason} onChange={e=>setReason(e.target.value)}/></label>{item.status==='published'&&!item.hasReports&&<p>Матеріал уже в бібліотеці. Повторне схвалення не потрібне.</p>}<div className="cm-actions">{(item.status==='pending'||item.hasReports)&&<button className="button button-primary" type="button" disabled={busy} onClick={()=>act('moderate',{decision:'publish',reason})}>{busy?'Зберігаємо рішення…':item.status==='published'?'Залишити опублікованим':'Схвалити публікацію'}</button>}<button className="button button-outline" disabled={busy||reason.trim().length<5} onClick={()=>act('moderate',{decision:'reject',reason})}>Повернути з поясненням</button></div></>}{messages}</section>}
  {item.kind==='quiz'?<Quiz key={item.revision} item={item}/>:item.kind==='presentation'?<Slides items={item.items}/>:<div className="cm-project">{item.items.map((s,i)=>item.kind==='project'?<ProjectSection key={i} item={s} index={i}/>:<section key={i}><span className="eyebrow">РОЗДІЛ {i+1}</span><h3>{s.title}</h3><CommunityPhoto item={s}/><p className="cm-prose">{s.body}</p></section>)}</div>}
  {item.status==='published'&&<section className="cm-feedback"><h3>Наскільки корисним був матеріал?</h3><RatingSummary item={item}/>{!account.canCreate?<p>Увійди через пошту, щоб залишити оцінку або повідомити про проблему.</p>:item.own?<p>Автор не оцінює власну роботу. Тут з’являться оцінки читачів.</p>:<><div className="cm-stars" role="group" aria-label="Оцінка матеріалу від 1 до 5 зірок">{[1,2,3,4,5].map(n=><button key={n} disabled={busy} aria-label={n+' із 5 зірок'} aria-pressed={item.myRating===n} className={n<=item.myRating?'is-filled':''} onClick={()=>act('rate',{stars:n})}>★</button>)}</div><p>{item.myRating?`Твоя оцінка: ${item.myRating} із 5. Її можна змінити.`:'Один користувач — одна оцінка. Обери від 1 до 5 зірок.'}</p></>}
   {account.canCreate&&<details><summary>Повідомити про неточність або неприйнятний матеріал</summary><label>Що потрібно перевірити?<textarea rows={3} maxLength={500} minLength={10} value={report} onChange={e=>setReport(e.target.value)}/></label><button className="button button-outline" disabled={busy||report.trim().length<10} onClick={()=>act('report',{reason:report})}>Надіслати повідомлення</button></details>}
  </section>}{!account.moderator&&messages}
 </article>;
}
