import React, {useEffect,useId,useRef,useState} from "react";
import "./tutor.css";
import TutorStar from "./TutorStar.jsx";
import TutorEmailLogin from "./TutorEmailLogin.jsx";
import TutorPlans from "./TutorPlans.jsx";

function RevisionCards({text}){
  const deck=text.split(/\r?\n/).map(line=>line.split('||').map(v=>v.trim())).filter(parts=>parts.length===2&&parts.every(Boolean)).slice(0,10);
  const [pile,order]=useState(null),[flipped,flip]=useState(false);
  if(deck.length<2||deck.length!==text.split(/\r?\n/).filter(row=>row.trim()).length)return <div>{text}</div>;
  const remaining=pile??deck;
  const current=remaining[0];
  return <section className="coach-cards" aria-label="Картки для повторення">
   <div aria-live="polite">{current?<><small>Залишилося {remaining.length} з {deck.length}</small><h3>{current[0]}</h3>
    {flipped?<><p>{current[1]}</p>
     <button type="button" onClick={()=>{order(remaining.slice(1));flip(false)}}>Знаю ✓</button>
     <button type="button" onClick={()=>{order([...remaining.slice(1),current]);flip(false)}}>Повторити пізніше</button></>:
     <button type="button" onClick={()=>flip(true)}>Показати відповідь</button>}</>:<><strong>Усі картки пройдено!</strong>
     <button type="button" onClick={()=>{order(null);flip(false)}}>Почати ще раз</button></>}</div>
   <small>Гортання карток не витрачає запити.</small>
  </section>
}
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
function Thinking(){
  const status=useRef(null);
  useEffect(()=>{
    // The submit button can be a full screen below the conversation on mobile.
    const node=status.current;
    const frame=requestAnimationFrame(()=>{
      const bounds=node.getBoundingClientRect(),host=node.closest('dialog')?.getBoundingClientRect();
      if(bounds.top<(host?.top??0)+68||bounds.bottom>Math.min(host?.bottom??innerHeight,innerHeight)){
        node.scrollIntoView({block:'center',behavior:'instant'});
      }
    });
    return ()=>cancelAnimationFrame(frame);
  },[]);
  return <div ref={status} className="tutor-thinking" role="status" aria-live="polite"><TutorStar className="tutor-thinking-orb" mode="thinking"/><div><strong>Готую відповідь<span className="tutor-thinking-dots" aria-hidden="true"><i/><i/><i/></span></strong><p>Це може зайняти кілька десятків секунд.</p><span aria-hidden="true" className="tutor-wave">{Array.from({length:26},(_,i)=><i key={i} style={{animationDelay:(-i*.09)+'s'}}/>)}</span></div></div>;
}
export default function LessonTutor({grade,slug,lessonId,lessonTitle,initiallyOpen=false,initialMessage="",review=false,onPhase}) {
  const uid=useId(),[open,setOpen]=useState(initiallyOpen),[account,setAccount]=useState(null);
  const [code,setCode]=useState(""),[message,setMessage]=useState(initialMessage),[style,setStyle]=useState(review?"steps":"auto"),[conversation,setConversation]=useState([]);
  const [error,setError]=useState(""),[busy,setBusy]=useState(false),[uncertain,setUncertain]=useState(false),[asking,setAsking]=useState(false);
  const hasLesson=grade!==undefined&&slug!==undefined&&lessonId!==undefined;
  const pending=useRef(null),lock=useRef(false),answerRef=useRef(null);
  const phase=asking?'thinking':message.trim()?'writing':conversation.length&&!error?'answer':'idle';
  useEffect(()=>{onPhase?.(phase);},[onPhase,phase]);
  useEffect(()=>{window.dispatchEvent(new Event('rozumnyk-tutor-auth'));},[account?.authenticated]);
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
  useEffect(()=>{
    if(!open||review)return;
    const sync=()=>refresh();
    window.addEventListener('rz-review-closed',sync);
    return()=>window.removeEventListener('rz-review-closed',sync);
  },[open,review]);
  async function signIn(event) {
    event.preventDefault();if(lock.current)return;
    lock.current=true;setBusy(true);setError("");
    try{const r=await api({action:"login",code:code.trim()});if(r.status>=400)setError(r.error);else{setAccount(a=>({...a,...r}));setCode("");}}
    catch{setError("Не вдалося увійти. Перевір з’єднання й спробуй знову.");}
    finally{lock.current=false;setBusy(false);}
  }
  async function signOut() {
    if(lock.current)return;lock.current=true;setBusy(true);
    try{const r=await api({action:"logout"});if(r.status>=400)setError(r.error);else{setAccount(a=>({...a,available:true,authenticated:false}));setConversation([]);setMessage("");setError("");pending.current=null;setUncertain(false);}}
    catch{setError("Не вдалося вийти. Спробуй ще раз.");}
    finally{lock.current=false;setBusy(false);}
  }
  async function submit(event) {
    event?.preventDefault();
    if(lock.current||(!pending.current&&!message.trim()))return;
    lock.current=true;setBusy(true);setAsking(true);setError("");
    if(!pending.current)pending.current={action:"ask",...(style==="auto"?{}:{style}),...(hasLesson?{grade,subjectSlug:slug,lessonId}:{}),history:conversation.slice(-6).map(item=>({role:item.role,content:item.content.slice(0,2000)})),message:message.trim(),requestId:crypto.randomUUID()};
    try{
      const r=await api(pending.current);
      if(Number.isInteger(r.remaining))setAccount(a=>({...a,remaining:r.remaining,limit:r.limit,resetAt:r.resetAt}));
      if(r.answer){
        const question=pending.current.message,mode=pending.current.style;
        setConversation(items=>[...items,{role:"user",content:question},{role:"assistant",content:r.answer,mode}]);setMessage("");pending.current=null;setUncertain(false);
        requestAnimationFrame(()=>{
          const answer=answerRef.current;
          if(!answer)return;
          answer.focus({preventScroll:true});
          const {top}=answer.getBoundingClientRect(),host=answer.closest('dialog')?.getBoundingClientRect();
          if(top<(host?.top??0)+56||top>Math.min(host?.bottom??innerHeight,innerHeight)-80){
            answer.scrollIntoView({block:'start',behavior:'instant'});
          }
        });
      }else if(r.pending){setUncertain(true);setError(r.error);}
      else if(r.status>=400){
        setError(r.error||"Відповідь не надійшла.");
        if(r.failed||[400,404,409,413,429].includes(r.status)){pending.current=null;setUncertain(false);}
        else if(r.status===401){setAccount(a=>({...a,available:true,authenticated:false}));setConversation([]);pending.current=null;setUncertain(false);}
        else setUncertain(true);
      }
    }catch{setUncertain(true);setError("З’єднання перервалося. Перевір відповідь: повторна перевірка цього запитання не списує ще один запит.");}
    finally{lock.current=false;setBusy(false);setAsking(false);}
  }
  const exhausted=account?.remaining===0;
  return <section className="tutor-panel" aria-labelledby={uid+"-title"}>
    <div className="tutor-heading"><div>{!onPhase&&<TutorStar className="tutor-lesson-star" mode={phase}/>}<p className="eyebrow">РОЗУМНИК · ШІ-ПОМІЧНИК</p><h2 id={uid+"-title"}>{review?"Перевірмо відповідь":hasLesson?"Розберімося разом":"Про що хочеш запитати?"}</h2><p>{review?"Запитання та варіанти відповідей уже в чернетці.":hasLesson?"Можеш запитати про цей урок або перейти до іншого питання.":"Навчання, ідеї, програмування та все, що тобі цікаво."}</p></div><button className="button button-outline" type="button" aria-expanded={open} aria-controls={uid+"-body"} onClick={()=>setOpen(v=>!v)}>{open?"Згорнути":"Запитати ШІ"}</button></div>
    <p className="tutor-disclaimer">ШІ може помилятися, перевіряйте важливу інформацію</p>
    {open&&<div id={uid+"-body"} className="tutor-body">
      {hasLesson&&<p className="tutor-context-label">Контекст уроку: {lessonTitle||"поточна тема"}. Запитання може стосуватися й іншої теми.</p>}
      {!account&&!error&&<p role="status">Перевіряємо доступ…</p>}
      {account?.available===false&&<div className="tutor-notice"><strong>Помічник зараз недоступний</strong><p>Уроки, приклади й тести залишаються доступними.</p><button className="button button-small" type="button" disabled={busy} onClick={refresh}>Перевірити доступ</button></div>}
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
        <div className="tutor-quota"><span><strong>{account.remaining} із {account.limit}</strong> запитів залишилося</span><div><button className="tutor-text-button" type="button" disabled={busy||uncertain||!conversation.length} onClick={()=>{setConversation([]);setMessage("");setError("");}}>Нова розмова</button><button className="tutor-text-button" type="button" disabled={busy} onClick={signOut}>Вийти</button></div></div>
        <p className="tutor-reset">Ліміт відновиться {resetText(account.resetAt)}. Нова розмова його не скидає.</p>
        {!!conversation.length&&<div className="tutor-conversation" aria-label="Поточна розмова">{conversation.map((item,index)=><article key={index} className={item.role==='user'?'tutor-question-bubble':'tutor-answer'} tabIndex={item.role==='assistant'?-1:undefined} ref={index===conversation.length-1?answerRef:undefined}><p className="eyebrow">{item.role==='user'?'ТВОЄ ЗАПИТАННЯ':'РОЗУМНИК · ВІДПОВІДЬ'}</p>{item.mode==='cards'?<RevisionCards text={item.content}/>:<div>{item.content}</div>}</article>)}</div>}
        {asking&&<Thinking/>}
        {exhausted&&!uncertain?<div className="tutor-notice"><h3>На сьогодні запити використано</h3><p>Нові будуть доступні після відновлення ліміту. Уроки й тести працюють далі.</p><a className="tutor-text-button" href="/tutor#professor">Про майбутній план «ПРОФЕСОР» →</a></div>:<form onSubmit={submit} aria-busy={asking}>
          <label htmlFor={uid+"-question"}>{conversation.length?"Уточни відповідь або постав нове запитання":"Твоє запитання"}</label>
          {!review&&!conversation.length&&<div className="tutor-suggestions">{(hasLesson?["Поясни головну ідею цього уроку простими словами.","Наведи приклад із життя за цією темою.","Дай підказку до вправи без готової відповіді.","Перевір мій розв’язок і допоможи знайти першу помилку. Ось мої кроки — "]:["Поясни простіше на прикладі з життя — ","Допоможи розібрати мою помилку — ","Чому небо блакитне?","Чим атом відрізняється від молекули?","Запропонуй сюжет оповідання про подорож у часі."]).map(text=><button type="button" key={text} disabled={busy||uncertain} onClick={()=>setMessage(text)}>{text}</button>)}</div>}
          <textarea id={uid+"-question"} rows={review?8:4} maxLength={2000} required disabled={busy||uncertain} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Напиши своє запитання. Наприклад: як працює інтернет?" aria-describedby={uid+"-privacy"}/>
          <fieldset className="coach-styles" disabled={busy||uncertain}>
            <legend>Як пояснити?</legend>
            {Object.entries({auto:"На розсуд ШІ",simple:"Простими словами",steps:"За кроками",example:"На прикладі",hint:"Лише підказка",cards:"Картки",coach:"Тренування",plan:"План на 3 дні"}).map(([key,title])=><button key={key} type="button" aria-pressed={style===key} onClick={()=>setStyle(key)}>{title}</button>)}
          </fieldset>
          {style==='cards'&&<p className="coach-note">Укажи тему. ШІ запропонує п’ять карток. Відкривай відповіді та повторюй складні картки без додаткових запитів.</p>}
          {style==='coach'&&<p className="coach-note">ШІ ставить по одному запитанню й пояснює помилки. Кожна надіслана репліка використовує один запит.</p>}
          {style==='plan'&&<p className="coach-note">Укажи тему, клас і що саме складно. Отримаєш план з вправами та самоперевіркою на три дні.</p>}
          <div className="tutor-form-bottom"><small>{!asking&&<TutorStar className="tutor-pen-star" mode={phase}/>}{message.length}/2000</small><button className="button button-primary" disabled={busy||(!message.trim()&&!uncertain)} type={uncertain?"button":"submit"} onClick={uncertain?()=>submit():undefined}>{asking?"Готую відповідь…":uncertain?"Перевірити відповідь":"Надіслати запитання"}</button></div>
          <p id={uid+"-privacy"} className="tutor-privacy">Для відповіді Cloudflare отримує запитання, до трьох попередніх пар запитань і відповідей та, за наявності, матеріал уроку. Не вводь приватних даних. Розмова зникне після оновлення сторінки або виходу. Запитання не записуємо в базу; відповіді зберігаємо до 24 годин для відновлення після збою. Пошук в інтернеті та завантаження файлів поки недоступні.</p>
        </form>}
      </>}
      {error&&<p className="tutor-error" role="alert">{error}</p>}
      {!account&&error&&<button className="button button-outline" onClick={refresh} disabled={busy}>Перевірити доступ</button>}
    </div>}
  </section>;
}
export function TutorPilotPage() {
  const [mode,setMode]=useState("idle");
  return <section className="page-wrap tutor-pilot"><header className="tutor-intro"><TutorStar className="tutor-hero-star" mode={mode}/><p className="eyebrow">ЦІКАВІСТЬ БЕЗ МЕЖ ПРЕДМЕТА</p><h1>Твоє запитання.<br/><em>Зрозуміла відповідь.</em></h1><p>Пиши своїми словами. Не потрібно обирати тему зі списку — помічник відповідає на запитання з різних сфер і враховує уточнення в поточній розмові.</p><div className="tutor-intro-tags"><span>6 безкоштовних запитів на день</span><span>Вхід через пошту</span><a href={"/mentor"+location.search}>Наставник · план на тиждень →</a><a href="#professor">План «ПРОФЕСОР» ↓</a></div></header><LessonTutor initiallyOpen onPhase={setMode}/><TutorPlans/></section>;
}
