import React,{useEffect,useRef,useState} from 'react';
import {pageUrl} from './state.js';
import {studyToday} from './streak.js';
import './paths.css';
const trips=[
 ['Кровообіг',[
 ['Усередині судини','Еритроцити нагадують диски із заглибленням з обох боків. Така форма збільшує площу обміну газами. Усередині цих клітин гемоглобін переносить кисень.','Що зв’язує кисень в еритроцитах?',['Гемоглобін','Вода','Кальцій'],0],
 ['На повороті','Артерії несуть кров від серця. Легенева артерія прямує до легень і несе бідну на кисень кров. Напрямок руху допомагає впізнати судину краще за колір на схемі.','Куди тече кров в артерії?',['До серця','Від серця','Лише до легень'],1],
 ['Вузький прохід','У тонких капілярах еритроцити змінюють форму та рухаються по одному. Через тонку стінку судини кисень потрапляє до тканин.','Що полегшує обмін газами?',['Товста стінка','Нерухомі клітини','Тонка стінка'],2]
 ]],
 ['Античне місто',[
 ['Агора','На міській площі давніх греків торгували, обмінювалися новинами й обговорювали громадські справи. Знайди відкритий простір перед колонами.','Де зустрічалися мешканці міста?',['У водогоні','На агорі','У вежі'],1],
 ['Під колонадою','Довгу криту галерею з рядом колон називали стоєю. Крізь відкритий бік усередину потрапляло світло, а дах давав затінок.','Яка частина стої давала тінь?',['Дах','Сходи','Площа'],0],
 ['Амфітеатр','У римському амфітеатрі глядачі оточували арену. Кожен наступний ряд був вищим, щоб люди спереду менше затуляли огляд. Модель поєднує споруди різних античних міст.','Для чого піднімали задні ряди?',['Для оздоблення','Для зберігання води','Для кращого огляду'],2]
 ]],
 ['Атоми та молекули',[
 ['Атом Гідрогену','У ядрі найпоширенішого ізотопу Гідрогену один протон. Навколо нього показано електронну хмару. Крапки позначають можливі положення одного електрона.','Скільки електронів має нейтральний атом Гідрогену?',['Один','Два','Безліч'],0],
 ['Молекула води','Червона кулька позначає Оксиген, дві світлі — Гідроген. Зв’язки утворюють кут приблизно 104,5°. Оберни модель і подивись на неї з різних боків.','Яка формула відповідає моделі?',['CO₂','H₂O','O₂'],1],
 ['Вуглекислий газ','Між двома атомами Оксигену — атом Карбону. Всі три лежать на одній прямій. Порівняй цю модель із кутовою молекулою води.','Яка форма молекули CO₂?',['Кутова','Трикутна','Лінійна'],2]
 ]]
];
function Model({trip,step}){
 const ref=useRef(),engine=useRef(),[state,set]=useState('loading');
 const [pause,toggle]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  let active=true;
  import('./journeyScene.js').then(({scene})=>{
   if(!active)return;
   engine.current=scene(ref.current,trip,step,pause);set('ready');
  }).catch(()=>{if(active)set('flat')});
  return()=>{active=false;engine.current?.dispose();engine.current=null}
 },[trip,step]);
 return <div className="trip-view">
 <canvas hidden={state==='flat'} ref={ref} aria-label={trips[trip][1][step][0]} role="img"/>
 {state==='flat'?<p>3D недоступне на цьому пристрої. Можна пройти текстовий маршрут і відповісти на запитання.</p>:
 <div>{state==='loading'?'Завантаження…':<><button aria-label="Повернути ліворуч" onClick={()=>engine.current.turn(-.4)}>↶</button>
 <button onClick={()=>{engine.current.pause(!pause);toggle(!pause)}}>{pause?'Анімація':'Пауза'}</button>
 <button aria-label="Повернути праворуч" onClick={()=>engine.current.turn(.4)}>↷</button>
 <button aria-label="Наблизити" onClick={()=>engine.current.zoom(1.15)}>＋</button><button aria-label="Віддалити" onClick={()=>engine.current.zoom(1/1.15)}>−</button></>}</div>}
 </div>
}
export default function Expeditions({grade}){
 const [trip,select]=useState(0),[step,go]=useState(0),[picked,pick]=useState(null);
 const key='rz:expeditions:'+grade;
 const [done,save]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}});
 const [title,info,q,answers,right]=trips[trip][1][step];
 function choose(i){pick(i);if(i===right){
  const updated={...done,[trip+'-'+step]:true};save(updated);studyToday();
  try{localStorage.setItem(key,JSON.stringify(updated))}catch{}
 }}
 function change(i,n){select(i);go(n);pick(null)}
 return <section className="paths"><small>НАУКОВІ МАРШРУТИ · {Object.keys(done).length} / 9</small><h1>3D-експедиції</h1>
 <nav>{trips.map(([label],i)=><button key={label} aria-pressed={trip===i} onClick={()=>change(i,0)}>{label}</button>)} <a href={pageUrl('/tours?route=space',grade)}>У космос ↗</a></nav>
 <article className="trip-layout">
 <Model key={trip+'-'+step} {...{trip,step}}/>
 <div><small>ЗУПИНКА {step+1} / 3</small><h2>{title}</h2><p>{info}</p>
 <h3>{q}</h3>{answers.map((v,i)=><button key={v} aria-pressed={picked===i} onClick={()=>choose(i)}>{v}</button>)}
 <p role="status">{picked!==null&&(picked===right?'Правильно! Зупинку пройдено.':'Прочитай підказку над запитанням і спробуй ще.')}</p>
 {step>0&&<button onClick={()=>change(trip,step-1)}>Назад</button>}
 <button className="go" onClick={()=>step<2?change(trip,step+1):change((trip+1)%3,0)}>{step===2?'Інший маршрут →':'Наступна зупинка →'}</button></div>
 </article><p>Потягни модель, щоб оглянути її. Форми й масштаби умовні. Поступ зберігається у цьому браузері.</p>
 </section>
}
