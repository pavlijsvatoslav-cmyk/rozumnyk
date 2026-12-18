import React,{useEffect,useId,useRef,useState} from 'react';
export default function TutorEmailLogin({available,api,onAuthenticated}){
  const uid=useId(),lock=useRef(false),codeInput=useRef(null);
  const [email,setEmail]=useState(''),[code,setCode]=useState(''),[sent,setSent]=useState(false),[busy,setBusy]=useState(false),[wait,setWait]=useState(0),[error,setError]=useState(''),[notice,setNotice]=useState('');
  useEffect(()=>{if(!wait)return;const timer=setTimeout(()=>setWait(v=>Math.max(0,v-1)),1000);return()=>clearTimeout(timer);},[wait]);
  useEffect(()=>{if(sent&&!busy)codeInput.current?.focus();},[sent,busy]);
  if(!available)return <div className="tutor-email-setup"><h3>Код на електронну пошту</h3><p>Готуємо надсилання кодів. Поки що скористайся своїм попереднім особистим кодом нижче.</p></div>;
  async function send(event){
    event?.preventDefault();if(lock.current||wait)return;lock.current=true;setBusy(true);setError('');setNotice('');
    try{
      const r=await api({action:'request-email-code',email});
      if(r.status>=400){setError(r.error);if(r.status===429)setWait(60);}
      else if(r.sent){setSent(true);setCode('');setWait(r.retryAfter||60);setNotice(r.message);}
    }catch{setError('Не вдалося перевірити надсилання. Якщо лист не надійде, повтори через хвилину.');setWait(60);}
    finally{lock.current=false;setBusy(false);}
  }
  async function verify(event){
    event.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);setError('');
    try{const r=await api({action:'verify-email-code',email,code});if(r.status>=400)setError(r.error);else if(r.authenticated){setCode('');setEmail('');onAuthenticated(r);}}
    catch{setError('Не вдалося підтвердити вхід. Онови сторінку: якщо вхід не відбувся, замов новий код.');}
    finally{lock.current=false;setBusy(false);}
  }
  return <div className="tutor-email-login">
    <h3>Отримай код на пошту</h3><p>Введи свою адресу. Надішлемо 8 цифр для входу — пароль придумувати не потрібно.</p>
    <form className="tutor-login" onSubmit={send}>
      <label htmlFor={uid+'-email'}>Твоя електронна пошта</label>
      <input id={uid+'-email'} type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} required disabled={busy||sent} value={email} onChange={e=>setEmail(e.target.value)} aria-describedby={uid+'-privacy'}/>
      {!sent&&<button className="button button-primary" type="submit" disabled={busy||wait>0}>{busy?'Надсилаємо…':wait?'Спробуй через '+wait+' с':'Отримати код на пошту'}</button>}
    </form>
    <p id={uid+'-privacy'} className="tutor-privacy">Адресу передаємо Brevo лише для листа з кодом. Інші учні її не бачать; ШІ її не отримує. У базі зберігаємо захищений ідентифікатор пошти, щоб пам’ятати твій ліміт. Розсилок не буде.</p>
    {notice&&<p className="tutor-email-status" role="status">{notice}</p>}
    {sent&&<>
      <form className="tutor-login" onSubmit={verify}>
        <label htmlFor={uid+'-otp'}>Код із листа</label>
        <input ref={codeInput} id={uid+'-otp'} className="tutor-otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" minLength={8} maxLength={8} required value={code} disabled={busy} onChange={e=>setCode(e.target.value.replace(/\D/g,''))} aria-describedby={uid+'-expiry'}/>
        <small id={uid+'-expiry'}>8 цифр. Діє 15 хвилин, використовується один раз. Новий код не поновлює денний ліміт.</small>
        <button className="button button-primary" disabled={busy} type="submit">{busy?'Перевіряємо…':'Увійти з кодом'}</button>
      </form>
      <div className="tutor-email-actions"><button type="button" className="tutor-text-button" disabled={busy||wait>0} onClick={send}>{wait?'Надіслати знову через '+wait+' с':'Надіслати код ще раз'}</button><button type="button" className="tutor-text-button" disabled={busy} onClick={()=>{setSent(false);setCode('');setError('');setNotice('');}}>Змінити пошту</button></div>
    </>}
    {error&&<p className="tutor-error" role="alert">{error}</p>}
  </div>;
}
