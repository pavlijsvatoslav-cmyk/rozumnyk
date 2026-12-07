import React, {useEffect,useId,useRef,useState} from "react";
import "./tutor.css";
import TutorEmailLogin from "./TutorEmailLogin.jsx";

async function api(body) {
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),65000);
  try {
    const response=await fetch("/api/tutor",{...(body?{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify(body)}:{credentials:"same-origin",cache:"no-store"}),signal:controller.signal});
    const data=await response.json();
    return {...data,status:response.status};
  } finally {clearTimeout(timer);}
}
function resetText(value) {
  if(!value)return "опівночі за Києвом";
  return new Intl.DateTimeFormat("uk-UA",{timeZone:"Europe/Kyiv",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}).format(new Date(value))+" за Києвом";
}
export default function LessonTutor({grade,slug,lessonId,initiallyOpen=false}) {
  const uid=useId(),[open,setOpen]=useState(initiallyOpen),[account,setAccount]=useState(null);
  const [code,setCode]=useState(""),[message,setMessage]=useState(""),[reply,setReply]=useState("");
  const [error,setError]=useState(""),[busy,setBusy]=useState(false),[uncertain,setUncertain]=useState(false),[pro,setPro]=useState(false);
  const pending=useRef(null),lock=useRef(false),answerRef=useRef(null);
  useEffect(()=>{
    if(!open)return;
    let active=true;
    api().then(r=>{if(active){setAccount(r);if(r.status>=400)setError(r.error);}}).catch(()=>{if(active)setError("Не вдалося з’єднатися. Спробуй перевірити доступ ще раз.");});
    return()=>{active=false;};
  },[open]);
  async function refresh() {
    if(lock.current)return;
    lock.current=true;setBusy(true);setError("");
    try{const r=await api();setAccount(r);if(r.status>=400)setError(r.error);}
    catch{setError("З’єднання перервалося. Урок і тест залишаються доступними.");}
    finally{lock.current=false;setBusy(false);}
  }
  async function signIn(event) {
    event.preventDefault();if(lock.current)return;
    lock.current=true;setBusy(true);setError("");
    try{const r=await api({action:"login",code:code.trim()});if(r.status>=400)setError(r.error);else{setAccount(a=>({...a,...r}));setCode("");}}
    catch{setError("Не вдалося увійти. Перевір з’єднання й спробуй знову.");}
    finally{lock.current=false;setBusy(false);}
  }
  async function signOut() {
    if(lock.current)return;lock.current=true;setBusy(true);
    try{const r=await api({action:"logout"});if(r.status>=400)setError(r.error);else{setAccount(a=>({...a,available:true,authenticated:false}));setReply("");setMessage("");setError("");pending.current=null;setUncertain(false);}}
    catch{setError("Не вдалося вийти. Спробуй ще раз.");}
    finally{lock.current=false;setBusy(false);}
  }
  async function submit(event) {
    event?.preventDefault();
    if(lock.current||(!pending.current&&!message.trim()))return;
    lock.current=true;setBusy(true);setError("");
    if(!pending.current)pending.current={action:"ask",grade,subjectSlug:slug,lessonId,message:message.trim(),requestId:crypto.randomUUID()};
    try{
      const r=await api(pending.current);
      if(Number.isInteger(r.remaining))setAccount(a=>({...a,remaining:r.remaining,limit:r.limit,resetAt:r.resetAt}));
      if(r.answer){
        setReply(r.answer);setMessage("");pending.current=null;setUncertain(false);
        requestAnimationFrame(()=>answerRef.current?.focus());
      }else if(r.pending){setUncertain(true);setError(r.error);}
      else if(r.status>=400){
        setError(r.error||"Відповідь не надійшла.");
        if(r.failed||r.status===429||r.status===400||r.status===404){pending.current=null;setUncertain(false);}
        else if(r.status===401){setAccount(a=>({...a,available:true,authenticated:false}));pending.current=null;setUncertain(false);}
        else setUncertain(true);
      }
    }catch{setUncertain(true);setError("З’єднання перервалося. Перевір відповідь: повторна перевірка цього запитання не списує ще один запит.");}
    finally{lock.current=false;setBusy(false);}
  }
  const exhausted=account?.remaining===0;
  return <section className="tutor-panel" aria-labelledby={uid+"-title"}>
    <div className="tutor-heading"><div><p className="eyebrow">ШІ-ПОМІЧНИК · ПРОБНИЙ ДОСТУП</p><h2 id={uid+"-title"}>Розберімося ще раз</h2><p>Інші слова. Знайомий приклад. Один крок за раз.</p></div><button className="button button-outline" type="button" aria-expanded={open} aria-controls={uid+"-body"} onClick={()=>setOpen(v=>!v)}>{open?"Згорнути":"Поясни простіше"}</button></div>
    <p className="tutor-disclaimer">ШІ може помилятися, перевіряйте важливу інформацію</p>
    {open&&<div id={uid+"-body"} className="tutor-body">
      {!account&&!error&&<p role="status">Перевіряємо доступ…</p>}
      {account?.available===false&&<div className="tutor-notice"><strong>Пілот готується до запуску</strong><p>Після підключення помічника тут можна буде отримати додаткове пояснення. Зараз користуйся прикладами й тестом у темі.</p><button className="button button-small" type="button" disabled={busy} onClick={refresh}>Перевірити доступ</button></div>}
      {account?.available&& !account.authenticated&&<>
      <TutorEmailLogin available={account.emailAvailable} api={api} onAuthenticated={r=>{setAccount(a=>({...a,...r}));setCode('');setError('');}}/>
      <details className="tutor-legacy" open={!account.emailAvailable}><summary>Маю попередній особистий код</summary><form className="tutor-login" onSubmit={signIn}>
        <p>Якщо адміністратор уже видав тобі довгий особистий код, він продовжує працювати.</p>
        <label htmlFor={uid+"-code"}>Особистий код</label>
        <input id={uid+"-code"} type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} minLength={48} maxLength={48} required aria-describedby={uid+"-code-help"}/>
        <small id={uid+"-code-help"}>48 символів. Не передавай свій код іншим. Ліміт спільний для твоїх пристроїв.</small>
        <button className="button button-primary" disabled={busy} type="submit">{busy?"Входимо…":"Увійти до помічника"}</button>
      </form></details></>}
      {account?.authenticated&&<>
        <div className="tutor-quota"><span><strong>{account.remaining} із {account.limit}</strong> запитів залишилося</span><button className="tutor-text-button" type="button" disabled={busy} onClick={signOut}>Вийти</button></div>
        <p className="tutor-reset">Ліміт відновиться {resetText(account.resetAt)}.</p>
        {exhausted&&!uncertain?<div className="tutor-notice"><h3>На сьогодні — шість пояснень</h3><p>Повернися завтра. Усі уроки, малюнки та тести залишаються доступними.</p><button className="button button-outline" type="button" aria-expanded={pro} onClick={()=>setPro(v=>!v)}>Про «Розумник Про»</button>{pro&&<div className="tutor-pro"><h3>«Розумник Про» — у планах</h3><p>Плануємо більше запитів і додаткові вправи. Ціну ще не визначено, оплата поки недоступна.</p></div>}</div>:<form onSubmit={submit}>
          <label htmlFor={uid+"-question"}>Що саме незрозуміло в цій темі?</label>
          <div className="tutor-suggestions">{["Поясни основне правило простішими словами.","Наведи зрозумілий приклад із життя.","Покажи розв’язання схожої задачі крок за кроком."].map(text=><button type="button" key={text} disabled={busy||uncertain} onClick={()=>setMessage(text)}>{text.startsWith("Поясни")?"Простіше":text.startsWith("Наведи")?"Приклад із життя":"Крок за кроком"}</button>)}</div>
          <textarea id={uid+"-question"} rows={3} maxLength={600} required disabled={busy||uncertain} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Наприклад: чому під час множення на від’ємне число змінюється знак нерівності?" aria-describedby={uid+"-privacy"}/>
          <div className="tutor-form-bottom"><small>{message.length}/600</small><button className="button button-primary" disabled={busy||(!message.trim()&&!uncertain)} type={uncertain?"button":"submit"} onClick={uncertain?()=>submit():undefined}>{busy?"Готуємо пояснення…":uncertain?"Перевірити відповідь":"Отримати пояснення"}</button></div>
          <p id={uid+"-privacy"} className="tutor-privacy">Запитання та матеріал теми передаються Cloudflare для відповіді ШІ. Не вводь імен, контактів чи інших особистих даних. Запитання не записуємо в базу; отриману відповідь тимчасово зберігаємо для відновлення після збою.</p>
        </form>}
        {busy&&<p className="tutor-working" role="status">Це може зайняти кілька десятків секунд.</p>}
        {reply&&<div className="tutor-answer" tabIndex={-1} ref={answerRef}><p className="eyebrow">ДОДАТКОВЕ ПОЯСНЕННЯ</p><div>{reply}</div><small>ШІ може помилятися, перевіряйте важливу інформацію</small></div>}
      </>}
      {error&&<p className="tutor-error" role="alert">{error}</p>}
      {!account&&error&&<button className="button button-outline" onClick={refresh} disabled={busy}>Перевірити доступ</button>}
    </div>}
  </section>;
}
export function TutorPilotPage() {
  const [topics,setTopics]=useState([]),[selected,setSelected]=useState(""),[error,setError]=useState(false);
  useEffect(()=>{fetch("/data/tutor-pilot.json").then(r=>{if(!r.ok)throw Error();return r.json();}).then(rows=>{setTopics(rows);setSelected(rows[0]?.key||"");}).catch(()=>setError(true));},[]);
  const topic=topics.find(t=>t.key===selected),[grade,slug,id]=selected.split(":");
  return <section className="page-wrap tutor-pilot"><header><p className="eyebrow">ПРОБНИЙ ЗАПУСК · 9 КЛАС</p><h1>Зрозуміти можна по-різному</h1><p>Спробуй ШІ-помічника на шести темах з математики. Особистий код дає 6 запитів на день на всі теми разом.</p></header>
    {error?<p role="alert">Не вдалося завантажити теми. Онови сторінку.</p>:!topic?<p role="status">Завантажуємо теми…</p>:<>
      <label htmlFor="pilot-topic">Обери тему для проби</label><select id="pilot-topic" value={selected} onChange={e=>setSelected(e.target.value)}>{topics.map(t=><option value={t.key} key={t.key}>{t.subject} · {t.title}</option>)}</select>
      <article className="tutor-source"><h2>{topic.title}</h2><p>{topic.explain}</p><p><strong>Приклад: </strong>{topic.example}</p></article>
      <LessonTutor key={selected} grade={Number(grade)} slug={slug} lessonId={Number(id)} initiallyOpen/>
    </>}
  </section>;
}
