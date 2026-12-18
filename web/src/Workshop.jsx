import React,{useEffect,useRef,useState} from 'react';
import './workshop.css';
const paths={teams:'/community?view=teams',contest:'/community?view=contest',new:'/community?mode=new&kind=project'};
const button='button button-outline',primary='button button-primary';
const shortDate=value=>new Date(value).toLocaleString('uk-UA',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function Medal(){
 return <svg viewBox="0 0 220 180" aria-hidden="true" className="wk-medal">
  <g fill="none" stroke="#9c93ed" strokeWidth="1" opacity=".6"><circle cx="110" cy="90" r="78"/><circle cx="110" cy="90" r="66" strokeDasharray="2 8"/><ellipse cx="110" cy="90" rx="106" ry="40" transform="rotate(-20 110 90)"/></g>
  <path fill="#9985fc" d="M81 88 48 151l22-5 10 20 31-65 30 65 10-20 22 5-34-63Z"/>
  <path fill="#6654b7" d="m81 88-15 29 29 17 16-33 15 33 28-17-15-29Z"/>
  <circle cx="110" cy="73" r="52" fill="#ffdc8e"/><circle cx="110" cy="73" r="42" fill="#efab59"/>
  <path fill="#fff2c6" d="m110 41 10 20 22 3-16 16 4 22-20-11-20 11 4-22-16-16 22-3Z"/>
  <path fill="#85eacb" d="m29 45 4 11 11 4-11 4-4 11-4-11-11-4 11-4Zm156 46 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>
 </svg>
}
export default function Workshop({view,id,api,account}){
 const params=new URLSearchParams(location.search),archive=params.get('archive')==='1',page=Math.min(500,Math.max(0,parseInt(params.get('page'))||0));
 const [data,setData]=useState(),[busy,wait]=useState(false),[error,fail]=useState(''),[notice,say]=useState(''),[code,show]=useState(null);
 const lock=useRef(false);
 const refresh=async()=>setData(await api({view,id:id||'',archive:archive?1:0,page}));
 useEffect(()=>{refresh().catch(e=>fail(e.message))},[]);
 async function act(action,fields={},message='Зміни збережено.'){
  if(lock.current)return;
  lock.current=true;wait(true);fail('');say('');
  try{
   const result=await api({},{action,id:id||undefined,revision:data?.revision,month:data?.month,...fields});
   if(action==='team-join'){location.href=paths.teams+'&id='+result.id;return}
   if(action==='team-remove'&&!data.own){location.href=paths.teams;return}
   if(result.code)show(result.code);
   if(action==='team-remove')show(null);
   await refresh();say(message);return true;
  }catch(e){fail(e.message);return false}
  finally{lock.current=false;wait(false)}
 }
 return <div className="wk">
  {error&&<p className="cm-error" role="alert">{error} <button className="cm-text-button" onClick={()=>location.reload()}>Оновити сторінку</button></p>}
  <p role="status" className="wk-status">{busy?'Зберігаємо…':notice}</p>
  {!data&&!error&&<p>Завантажуємо…</p>}
  {data&&<fieldset disabled={busy} className="cm-fields">
   {view==='contest'?<Contest {...{data,act,account,archive,page}}/>:id?<Project {...{data,act,code,show}}/>:<Teams {...{data,act}}/>}
  </fieldset>}
 </div>
}
function Teams({data,act}){
 return <>
  <div className="wk-columns">
   <section className="wk-pane"><small>ДЛЯ АВТОРА</small><h2>Збери команду</h2><p>Збережи проєкт як чернетку й створи одноразовий код. Учасники запропонують свої розділи, а ти вибереш, що додати.</p><a className={primary} href={paths.new}>Створити проєкт</a></section>
   <form className="wk-pane" onSubmit={e=>{e.preventDefault();act('team-join',Object.fromEntries(new FormData(e.currentTarget)))}}>
    <small>ДЛЯ УЧАСНИКА</small><h2>Долучитися</h2>
    <label>Код запрошення<input name="code" autoComplete="off" required maxLength={40} placeholder="Встав код від автора"/></label>
    <label>Псевдонім у команді<input name="alias" required minLength={2} maxLength={32} placeholder="Наприклад, Комета"/></label>
    <button className={button}>Приєднатися за кодом</button>
   </form>
  </div>
  <h2>Спільні проєкти</h2>
  {!data.items.length&&<p>Тут з’являться твої чернетки проєктів і команди, до яких ти долучишся.</p>}
  {data.items.map(p=><a className="wk-row" key={p.id} href={paths.teams+'&id='+p.id}><span><small>{p.own?'Автор':'Учасник'} · {p.status==='draft'?'Чернетка':'Роботу призупинено'}</small><strong>{p.title}</strong></span><span aria-hidden="true">→</span></a>)}
 </>
}
function Project({data:d,act,code,show}){
 const [copy,notify]=useState('');
 const labels={pending:'На розгляді',accepted:'Додано',declined:'Відхилено'};
 return <>
  <a href={paths.teams}>← Мої команди</a>
  <section className="wk-pane"><small>{d.own?'АВТОР':'УЧАСНИК'} · ВЕРСІЯ {d.revision}</small><h2>{d.title}</h2><p>{d.summary}</p>
   {d.headings.length>0&&<details><summary>План проєкту</summary><ol>{d.headings.map((h,i)=><li key={i}>{h||'Без заголовка'}</li>)}</ol></details>}
   {!d.active&&<p>Пропозиції призупинено, поки проєкт не повернеться до чернеток.</p>}
   {d.own?<a className={button} href={'/community?mode=edit&id='+d.id}>Відкрити редактор</a>:<button className="cm-text-button" onClick={()=>confirm('Вийти з команди? Нерозглянуті пропозиції буде видалено.')&&act('team-remove')}>Вийти з команди</button>}
  </section>
  {d.own&&<section className="wk-pane">
   <h3>Команда · {d.seats.length} / 8</h3>
   <p>Передай код особисто тому, кому довіряєш. Він діє 24 години для однієї людини. Учасник бачить назву, опис і заголовки чернетки. Пошта, фото й тексти інших учасників залишаються приватними.</p>
   {d.active&&<button className={primary} disabled={d.seats.length>=8} onClick={()=>{notify('');act('team-invite',{},'Запрошення створено.')}}>Створити запрошення</button>}
   {code&&<div className="wk-code"><label>Одноразовий код<input readOnly value={code} onFocus={e=>e.target.select()}/></label>
    <button className={button} onClick={async()=>{try{await navigator.clipboard.writeText(code);notify('Скопійовано')}catch{notify('Виділи код і скопіюй вручну')}}}>Копіювати код</button>
    <button className="cm-text-button" onClick={()=>show(null)}>Сховати</button><span role="status">{copy}</span><p>Скопіюй код зараз. Після закриття побачити його знову не вийде.</p></div>}
   {d.seats.map((s,i)=><div className="wk-row" key={s.id}><strong>{s.alias||'Запрошення '+(i+1)+' · до '+shortDate(s.expires)}</strong>
    <button className="cm-text-button" onClick={()=>confirm(s.alias?'Відкликати доступ і видалити нерозглянуті пропозиції учасника?':'Скасувати запрошення?')&&act('team-remove',{seat:s.id})}>{s.alias?'Відкликати доступ':'Скасувати код'}</button></div>)}
  </section>}
  {!d.own&&d.active&&<form className="wk-pane" onSubmit={async e=>{
   e.preventDefault();const form=e.currentTarget;
   if(await act('team-propose',{...Object.fromEntries(new FormData(form)),consent:true},'Розділ передано автору.'))form.reset()
  }}>
   <h3>Запропонувати розділ</h3><label>Назва розділу<input name="title" maxLength={120} required/></label>
   <label>Текст розділу<textarea name="text" rows={5} required minLength={10} maxLength={2500} placeholder="Поясни ідею своїми словами. Залиш особисті дані поза проєктом."/></label>
   <label className="cm-consent"><input type="checkbox" required/>Дозволяю автору додати мій текст до проєкту й опублікувати після перевірки.</label>
   <button className={primary}>Надіслати автору</button>
  </form>}
  <div className="cm-item-heading"><h3>{d.own?'Історія пропозицій':'Мої пропозиції'} · останні 40</h3><button className="cm-text-button" onClick={()=>location.reload()}>Оновити</button></div>
  {!d.log.length&&<p>Пропозицій ще немає.</p>}
  {d.log.map(s=><article key={s.id} className="wk-pane"><small>{s.alias} · {shortDate(s.created)} · {labels[s.status]} {s.revision?'у версії '+s.revision:''}</small><h3>{s.title}</h3><p className="cm-prose">{s.body}</p>
   {d.own&&d.active&&s.status==='pending'&&<div className="cm-actions">
    <button className={primary} onClick={()=>act('team-accept',{suggestion:s.id},'Розділ додано в кінець чернетки.')}>Додати до чернетки</button>
    <button className={button} onClick={()=>act('team-decline',{suggestion:s.id})}>Відхилити</button>
   </div>}
  </article>)}
 </>
}
function Contest({data:d,act,account,archive,page}){
 const month=new Date(d.month+'-01T12:00Z').toLocaleDateString('uk-UA',{month:'long',year:'numeric'});
 const url=paths.contest+(archive?'&archive=1':'');
 return <>
  <header className="wk-contest wk-pane"><div><small>{archive?'ПІДСУМКИ':'КОНКУРС ПРОЄКТІВ'} · {month}</small>
   <h2>{d.title}</h2><p>{d.challenge}</p>
   <a href={paths.contest+(archive?'':'&archive=1')}>{archive?'До поточного конкурсу':'Підсумки минулого місяця'} →</a>
  </div><Medal/></header>
  <section className="wk-pane"><h3>Як обираємо улюблені роботи</h3>
   <p>До кінця місяця за київським часом можна виставити один схвалений проєкт за темою й віддати один голос. Голос можна переносити між чужими роботами. Першими у списку йдуть проєкти з найбільшою кількістю голосів. За однакового результату роботи ділять місце.</p>
   {!archive&&(!account.canCreate?<p>Для участі та голосування увійди через пошту вгорі сторінки.</p>:d.mine?<div className="cm-actions"><a href={'/community?id='+d.mine}>Переглянути свою роботу</a>
    <button className="cm-text-button" onClick={()=>confirm('Зняти проєкт із конкурсу? Його конкурсні голоси буде видалено.')&&act('contest-leave',{id:d.mine})}>Зняти з конкурсу</button></div>:d.options.length?
    <form onSubmit={e=>{e.preventDefault();const work=d.options.find(x=>x.id===e.currentTarget.elements.project.value);act('contest-enter',{id:work.id,revision:work.revision,consent:true},'Проєкт бере участь!')}}>
     <label>Мій опублікований проєкт<select name="project">{d.options.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
     <label className="cm-consent"><input type="checkbox" required/>Проєкт відповідає темі. Погоджуюсь на участь і публічний показ результату. Редагування або зняття роботи видалить її з конкурсу разом із голосами.</label>
     <button className={primary}>Взяти участь</button>
    </form>:<><p>Спочатку створи проєкт і надішли на перевірку. Після схвалення повернись сюди, щоб додати його до конкурсу.</p><a className={primary} href={paths.new}>Створити проєкт</a></>)}
  </section>
  <h2>{archive?'Результати':'Роботи учасників'}</h2>
  {!d.entries.length&&<p>{archive?'Немає опублікованих робіт за цей місяць.':'Тут з’являться перші роботи учасників.'}</p>}
  <div className="cm-grid">{d.entries.map(p=><article key={p.id} className="cm-card">
   <div className="cm-item-heading"><small>{p.subject} · {p.grade} клас</small><strong>Голосів · {p.votes}</strong></div>
   <h3><a href={'/community?id='+p.id}>{p.title}</a></h3><p className="cm-summary">{p.summary}</p><p>{p.author}</p>
   {!archive&&account.canCreate&&(p.own||p.contributor?<strong>Твоя робота</strong>:<button className={p.voted?primary:button} aria-pressed={!!p.voted} onClick={()=>act(p.voted?'contest-unvote':'contest-vote',{id:p.id},p.voted?'Голос відкликано.':'Твій голос зараховано.')}>{p.voted?'✓ Відкликати голос':'Віддати голос'}</button>)}
  </article>)}</div>
  {(page>0||d.more)&&<nav className="cm-pagination">{page>0&&<a href={url+'&page='+(page-1)}>← Назад</a>}<span>Сторінка {page+1}</span>{d.more&&<a href={url+'&page='+(page+1)}>Далі →</a>}</nav>}
 </>
}
