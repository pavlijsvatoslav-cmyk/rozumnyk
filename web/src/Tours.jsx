import React,{useState,useEffect} from 'react';
import {Drawing} from './Atlas.jsx';
import {artifacts,planets,trips} from './atlasData.js';
import {pageUrl} from './state.js';
import './tours.css';

const routes={
 museum:['Історія в деталях','mace',[
 ['pot','Розгорни орнамент','Уяви, що темна лінія на одному уламку обривається. Що шукатимеш на другому?',['Продовження малюнка','Сліди карбування','Знак гетьмана'],0,'Лінії й вигин поверхні мають збігтися там, де уламки торкаються.'],
 ['torque','Золото, яке носили','Що на моделі підказує, як носили цю прикрасу?',['Золотий колір','Форма обруча з розімкненими кінцями','Кількість витків'],1,'Вигин повторює форму шиї. Сам колір металу про призначення скаже мало.'],
 ['coin','Два боки однієї монети','Яку деталь порівняєш із сучасним гербом України?',['Форму краю','Колір срібла','Обриси княжого знака'],2,'Знайомі контури тризуба можна впізнати навіть на стилізованій моделі.'],
 ['mace','Як побачити владу','Який висновок підкріплює коштовне оздоблення булави?',['Її використовували тільки в бою','Вона підкреслювала статус власника','Нею карбували гроші'],1,'Разом з історичними джерелами оздоблення допомагає зрозуміти урочисте призначення предмета.'],
 ['flag','Перевір підпис до фото','На фото прапор уже майорить над куполом. З якою подією порівняєш кадр?',['Підняття прапора 4 вересня','Внесення стяга до зали 24 серпня','Карбування срібляника'],0,'Ключ до розгадки — місце. Для точної дати самого кадру потрібно перевірити й підпис в архіві.']
 ]],
 globe:['Від Карпат до Анд','world',[
 ['UKR','Слідами гірської дуги','У якому напрямку від центру України шукати Карпати?',['На сході','На заході','На півночі'],1,'Подивися на західну частину України. Гірська дуга продовжується за державним кордоном.'],
 ['EGY','Річка серед пісків','У якого моря річка розгалужується в дельту?',['Середземного','Чорного','Балтійського'],0,'Простеж шлях Нілу на північ. Біля узбережжя зелена смуга стає ширшою.'],
 ['KEN','Крок між півкулями','Яка лінія ділить Кенію між Північною й Південною півкулями?',['Нульовий меридіан','Північний тропік','Екватор'],2,'Екватор проходить по широті 0°. Мітка території може лежати по один бік, а країна — по обидва.'],
 ['BRA','Уздовж Амазонки','У якому напрямку річка прямує до Атлантики?',['На захід','На схід','На південь'],1,'Знайди східне узбережжя Південної Америки. Там Амазонка виходить до Атлантичного океану.'],
 ['CHL','Вузька смуга суходолу','Який шлях через Чилі загалом довший?',['З півночі на південь','Із заходу на схід','Відстані однакові'],0,'Країна витягнулася вздовж Анд і тихоокеанського узбережжя. Поверни глобус, щоб оцінити її форму.']
 ]],
 space:['Читаємо сліди в космосі','saturn',[
 ['mercury','Рельєф під ударами','Що полегшує дрібним тілам шлях до поверхні Меркурія?',['Густа хмарність','Майже повна відсутність атмосфери','Кільця'],1,'На шляху мало газу, який міг би сповільнити невелике тіло. Круглі сліди ударів — кратери.'],
 ['venus_atmosphere','За хмарами Венери','Чому відстані до Сонця замало, щоб передбачити температуру?',['Важлива також атмосфера','Важлива тільки маса','Вирішальним є колір хмар'],0,'Щільна атмосфера Венери утримує тепло. Венера гарячіша за ближчий до Сонця Меркурій.'],
 ['mars','Палітра Марса','На що за походженням схожий рудий пил Марса?',['На сніг','На вугілля','На іржу'],2,'І марсіанському пилу, і земній іржі рудого кольору надають сполуки заліза.'],
 ['jupiter','Пляма в смугах','Що побачили б ми, якби спостерігали Велику червону пляму в часі?',['Рух хмар у вихорі','Виверження вулкана','Зміну берегів материка'],0,'На Юпітері спостерігаємо атмосферу. На цій моделі хмари зображені однією текстурою.'],
 ['saturn','Зникаючі кільця','Чому при погляді з ребра кільця майже зникають?',['Вони тануть','Вони дуже тонкі порівняно з шириною','Їх затуляє Земля'],1,'Так само аркуш паперу майже зникає з поля зору, коли повертаєш його ребром.']
 ]]
};
function read(key,steps){
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved)&&saved.length<=steps.length&&saved.every((v,i)=>Number.isInteger(v)&&steps[i][3][v]))return saved;
 }catch{}
 return [];
}
function Journey({kind,grade}){
 const [name,,steps]=routes[kind],key='rz:tour:1:'+grade+':'+kind;
 const [answers,set]=useState(()=>read(key,steps)),[index,go]=useState(()=>{
  try{
   const last=Number(localStorage.getItem(key+':stop'));
   if(Number.isInteger(last)&&last>=0&&last<=answers.length)return last;
  }catch{}
  return answers.length;
 });
 const [places,fill]=useState(null),[error,fail]=useState(false),[picked,show]=useState(''),[local,warn]=useState(false);
 const globe=kind==='globe',done=index===steps.length;
 useEffect(()=>{if(globe)import('./earthMap.js').then(m=>m.loadPlaces()).then(fill).catch(()=>fail(true))},[kind]);
 function save(next){
  set(next);
  try{localStorage.setItem(key,JSON.stringify(next));warn(false)}catch{warn(true)}
 }
 function visit(i){
  go(i);show('');
  try{localStorage.setItem(key+':stop',String(i))}catch{warn(true)}
  document.getElementById('journey')?.scrollIntoView({block:'start'});
 }
 if(error)return <p role="alert">Карта недоступна. <button onClick={()=>location.reload()}>Спробувати ще раз</button></p>;
 if(globe&&!places)return <p role="status">Готуємо глобус…</p>;
 const [id,stop,question,options,right,why]=steps[done?0:index];
 const item=(globe?places:kind==='space'?planets:artifacts).find(x=>x.id===id);
 const note=globe?trips.find(x=>x[0]===id)[2]:item.text;
 const chosen=answers[index],score=answers.filter((a,i)=>a===steps[i][4]).length;
 return <section id="journey">
 <div className="tr-title"><h2>{name}</h2><div>{steps.map((s,i)=><button key={s[0]} aria-current={index===i?'step':undefined} aria-label={i+1+'. '+s[1]} disabled={i>answers.length} onClick={()=>visit(i)}>{i+1}{answers[i]!==undefined&&(answers[i]===s[4]?' ✓':' ·')}</button>)}</div></div>
 {local&&<p role="alert">Результат доступний лише до перезавантаження сторінки.</p>}
 {done?<div className="tr-finish"><h3>Екскурсію завершено · {score} із {steps.length} правильних відповідей</h3>
 {steps.map(([k,title,,opts,correct,explain],i)=><div key={k}><button onClick={()=>visit(i)}>{answers[i]===correct?'✓':'↺'} {title}</button>
 {answers[i]!==correct&&<p>Твоя відповідь — {opts[answers[i]]}. Правильно — {opts[correct]}. {explain}</p>}</div>)}
 <button className="tr-next" onClick={()=>{save([]);visit(0)}}>Пройти ще раз</button></div>:
 <div className="ax-layout">
  <div>
   <Drawing kind={kind} item={item} places={places} layer="borders" grid={globe} onPick={k=>show(places?.find(p=>p.id===k)?.title||'Вода')}/>
   <div className="ax-caption"><span>{globe?'Торкнись країни, щоб дізнатися назву':'Обертай модель і наближай деталі'}</span><span role="status">{picked}</span></div>
   <a className="ax-source" href={pageUrl('/'+kind,grade)+'#'+id}>Відкрити у вільному режимі ↗</a>
  </div>
  <aside key={id}><small>ЗУПИНКА {index+1} / {steps.length} · {item.title}</small>
  <h3>{stop}</h3><p>{note}</p><strong>{question}</strong>
  <div className="tr-answers">{options.map((a,i)=><button key={i} disabled={chosen!==undefined} className={chosen===undefined?'':right===i?'tr-yes':chosen===i?'tr-no':''} onClick={()=>save([...answers,i])}>{chosen!==undefined&&(right===i?'✓ ':chosen===i?'× ':'')}{a}</button>)}</div>
  {chosen!==undefined&&<><p role="status"><b>{chosen===right?'Правильно! ':'Правильна відповідь — '+options[right]+'. '}</b>{why}</p>
  <button className="tr-next" onClick={()=>visit(index+1)}>{index+1===steps.length?'Підсумок':'Наступна зупинка →'}</button>
  {answers.length===steps.length&&index+1!==steps.length&&<button onClick={()=>visit(steps.length)}>До підсумку</button>}</>}
  {item.credit&&<a className="ax-source" target="_blank" rel="noreferrer" href={item.source}>{item.credit} ↗</a>}
  </aside>
 </div>}
 </section>
}
export default function Tours({grade}){
 const initial=new URLSearchParams(location.search).get('route');
 const [kind,select]=useState(Object.hasOwn(routes,initial)?initial:'museum');
 return <article className={'ax tr ax-'+kind}><header className="ax-header"><h1>Віртуальні екскурсії</h1><a href={pageUrl('/'+kind,grade)}>До 3D-досліджень →</a></header>
 <p><a href={pageUrl('/expeditions',grade)} style={{color:'#85ebdd'}}>Нові 3D-експедиції · кровообіг, античне місто й атоми →</a></p>
 <nav className="tr-list" aria-label="Маршрути">{Object.entries(routes).map(([k,[title,image]])=><button key={k} aria-pressed={kind===k} onClick={()=>{select(k);history.replaceState(null,'',pageUrl('/tours?route='+k,grade))}}>
 <img src={'/atlas/'+image+'-view.webp'} alt=""/><span><small>{{museum:'ІСТОРІЯ',globe:'ГЕОГРАФІЯ',space:'АСТРОНОМІЯ'}[k]}</small>{title}</span></button>)}</nav>
 <Journey key={kind} {...{kind,grade}}/>
 <footer>Поступ зберігається в цьому браузері. Музейні моделі — художні реконструкції. Масштаб небесних тіл умовний. Текстури · <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), зменшено й адаптовано. Карта · <a href="https://www.naturalearthdata.com/">Natural Earth</a>.</footer>
 </article>
}
