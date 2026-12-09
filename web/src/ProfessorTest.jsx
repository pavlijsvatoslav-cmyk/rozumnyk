import React,{useEffect,useState} from 'react';
function date(ms){return new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',dateStyle:'long',timeStyle:'short'}).format(new Date(ms));}
export default function ProfessorTest(){
  const [state,setState]=useState(null),[checkout,setCheckout]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState(false);
  const returned=new URLSearchParams(location.search).get('professor_order');
  async function refresh(){
    const suffix=returned?'?order='+encodeURIComponent(returned):'';
    const r=await fetch('/api/professor'+suffix,{credentials:'same-origin',cache:'no-store'}),body=await r.json();
    if(!r.ok)throw Error(body.error||'Не вдалося перевірити тестове замовлення.');
    setState(body);return body;
  }
  useEffect(()=>{
    let active=true;
    const check=()=>refresh().catch(e=>{if(active)setError(e.message);});
    check();window.addEventListener('rozumnyk-tutor-auth',check);
    return()=>{active=false;window.removeEventListener('rozumnyk-tutor-auth',check);};
  },[]);
  async function prepare(){
    if(busy||!confirmed)return;setBusy(true);setError('');
    try{
      const r=await fetch('/api/professor',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'checkout',testOnly:true})}),body=await r.json();
      if(!r.ok)throw Error(body.error||'Не вдалося підготувати тест.');
      if(body.sandbox!==true||body.checkoutUrl!=='https://www.liqpay.ua/api/3/checkout')throw Error('Некоректний тестовий режим.');
      setCheckout(body);
    }catch(e){setError(e.message);}finally{setBusy(false);}
  }
  if(!state?.canTest)return null;
  return <aside className="professor-test" aria-labelledby="professor-test-title"><p className="eyebrow">ЛИШЕ ДЛЯ ВЛАСНИКА САЙТУ</p><h3 id="professor-test-title">Перевірка LiqPay без списання</h3><p>Тестуємо покупку на 450 грн за один календарний місяць. Справжні гроші не списуються; тест не вмикає платні можливості та не створює підписку.</p>
    {state.order&&<div className="tutor-notice" role="status"><strong>{({pending:'Чекаємо підтвердження від LiqPay',expired:'Термін тестового замовлення минув',confirmed:'Тестову оплату підтверджено сервером',failed:'Тестову оплату не завершено',reversed:'Тестову оплату повернено'})[state.order.status]}</strong>{state.order.accessUntil&&<p>Приклад завершення місячного доступу: {date(state.order.accessUntil)} за Києвом. Автопродовження вимкнено.</p>}<p>Повернення на цю сторінку саме по собі не підтверджує оплату.</p><button className="button button-outline" type="button" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{await refresh();}catch(e){setError(e.message);}finally{setBusy(false);}}}>Перевірити статус</button></div>}
    {!state.configured?<p>Тестові ключі LiqPay ще не додані в захищені налаштування сайту.</p>:!checkout?<><label className="professor-test-check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>Розумію, що це лише перевірка без купівлі плану.</label><button type="button" className="button button-outline" disabled={busy||!confirmed} onClick={prepare}>{busy?'Готуємо тест…':'Підготувати тестову оплату'}</button></>:<div><p>Сума в тесті: <strong>450 грн</strong>. Орієнтовне завершення місяця: {date(checkout.estimatedAccessUntil)}. Фактичний тестовий період почнеться після підтвердження LiqPay.</p><p>На сторінці LiqPay використовуй лише тестові реквізити з <a href="https://www.liqpay.ua/doc/api/testing" target="_blank" rel="noreferrer">офіційної інструкції</a>. Справжню картку вводити не потрібно.</p><form method="POST" action="https://www.liqpay.ua/api/3/checkout" acceptCharset="utf-8"><input type="hidden" name="data" value={checkout.data}/><input type="hidden" name="signature" value={checkout.signature}/><button type="submit" className="button button-primary">Перейти до тестового LiqPay</button></form></div>}
    {error&&<p className="tutor-error" role="alert">{error}</p>}
  </aside>;
}
