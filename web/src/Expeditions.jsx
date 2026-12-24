import React,{useEffect,useRef,useState} from 'react';
import {pageUrl} from './state.js';
import {studyToday} from './streak.js';
import './paths.css';
const trips=[
 ['Організм',[
 ['Усередині судини','Еритроцити нагадують диски із заглибленням з обох боків. Така форма збільшує площу обміну газами. Усередині цих клітин гемоглобін переносить кисень.','Що зв’язує кисень в еритроцитах?',['Гемоглобін','Вода','Кальцій'],0],
 ['На повороті','Артерії несуть кров від серця. Легенева артерія прямує до легень і несе бідну на кисень кров. Напрямок руху допомагає впізнати судину краще за колір на схемі.','Куди тече кров в артерії?',['До серця','Від серця','Лише до легень'],1],
 ['Вузький прохід','У тонких капілярах еритроцити змінюють форму та рухаються по одному. Через тонку стінку судини кисень потрапляє до тканин.','Що полегшує обмін газами?',['Товста стінка','Нерухомі клітини','Тонка стінка'],2],
 ['Легені · Альвеоли','Наприкінці дихальних шляхів є крихітні повітряні мішечки — альвеоли. Під час вдиху вони розширюються. Блакитні точки показують, як кисень проходить крізь тонку стінку в кров. Вуглекислий газ рухається у зворотному напрямку.','Куди переходить кисень з альвеол?',['У кров','У шлунок','Назовні з видихом'],0]
 ]],
 ['Стародавні міста',[
 ['Афіни · Агора','На міській площі давніх греків торгували, обмінювалися новинами й обговорювали громадські справи. Знайди відкритий простір перед колонами.','Де зустрічалися мешканці міста?',['У водогоні','На агорі','У вежі'],1],
 ['Афіни · Під колонадою','Довгу криту галерею з рядом колон називали стоєю. Крізь відкритий бік усередину потрапляло світло, а дах давав затінок.','Яка частина стої давала тінь?',['Дах','Сходи','Площа'],0],
 ['Рим · Амфітеатр','У римському амфітеатрі глядачі оточували арену. Кожен наступний ряд був вищим, щоб люди спереду менше затуляли огляд. Модель поєднує споруди різних античних міст.','Для чого піднімали задні ряди?',['Для оздоблення','Для зберігання води','Для кращого огляду'],2],
 ['Александрія · Фароський маяк','Уяви, що твій корабель наближається до Єгипту в темряві. На острові Фарос над гаванню височів маяк. Простеж за кораблем і спробуй побачити вогонь із рівня води. Вигляд вежі на моделі умовний.','Для чого вогонь піднімали високо?',['Щоб нагріти воду','Щоб освітити дно','Щоб його бачили здалеку'],2]
 ]],
 ['Атоми та молекули',[
 ['Атом Гідрогену','У ядрі найпоширенішого ізотопу Гідрогену один протон. Навколо нього показано електронну хмару. Крапки позначають можливі положення одного електрона.','Скільки електронів має нейтральний атом Гідрогену?',['Один','Два','Безліч'],0],
 ['Молекула води','Червона кулька позначає Оксиген, дві світлі — Гідроген. Зв’язки утворюють кут приблизно 104,5°. Оберни модель і подивись на неї з різних боків.','Яка формула відповідає моделі?',['CO₂','H₂O','O₂'],1],
 ['Вуглекислий газ','Між двома атомами Оксигену — атом Карбону. Всі три лежать на одній прямій. Порівняй цю модель із кутовою молекулою води.','Яка форма молекули CO₂?',['Кутова','Трикутна','Лінійна'],2],
 ['Метан · Чотири вершини','У молекулі метану CH₄ атом Карбону в центрі, а чотири атоми Гідрогену лежать у вершинах тетраедра. Поверни модель, щоб побачити всі зв’язки. Кут між ними приблизно 109,5°.','Яка фігура вийде, якщо з’єднати центри білих кульок?',['Квадрат','Тетраедр','Куб'],1]
 ]],
 ['Космос',[
 ['Вісім орбіт','Простеж за маленьким Меркурієм біля Сонця і далеким синім Нептуном. Що далі планета від Сонця, то довший її шлях і менша середня орбітальна швидкість. Час повного оберту називаємо роком цієї планети.','Де рік коротший?',['На Нептуні','На Меркурії','Однаковий'],1],
 ['Земля і Місяць','Земля обертається навколо осі, а Місяць рухається навколо Землі. Уяви, що світло падає з одного боку. Із Землі ми бачимо різні частини освітленої половини Місяця. Так змінюються його фази.','Що змінюється від молодика до повні?',['Розмір Місяця','Кількість світла від Сонця','Видима нам частка освітленої поверхні'],2],
 ['Сатурн · Світ із кільцями','Подивись на кільця згори, а тоді поверни їх ребром. Вони простягаються на величезну відстань, але дуже тонкі. Здалеку смуги здаються суцільними, хоча складаються з безлічі окремих частинок, переважно водяного льоду.','Що утворює кільця?',['Частинки льоду та інша речовина','Суцільний диск','Хмари пари'],0],
 ['Спіральна галактика','Віддалися від Сонячної системи й уяви спіральну галактику збоку. Тепер поглянь згори. У диску видно рукави з молодими зорями, газом і пилом. Наш Чумацький Шлях також має спіральні рукави.','Звідки найкраще видно спіраль?',['З ребра диска','Згори над диском','Із поверхні планети'],1]
 ]]
];
const routes=['body','city','matter','space'];
const total=trips.reduce((sum,[,stops])=>sum+stops.length,0);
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
 const query=new URLSearchParams(location.search);
 const [trip,select]=useState(()=>Math.max(0,routes.indexOf(query.get('route'))));
 const stops=trips[trip][1];
 const [step,go]=useState(()=>Object.hasOwn(stops,Number(query.get('step'))-1)?Number(query.get('step'))-1:0);
 const [picked,pick]=useState(null);
 const panel=useRef();
 const key='rz:expeditions:'+grade;
 const [done,save]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}});
 const [title,info,q,answers,right]=trips[trip][1][step];
 function choose(i){pick(i);if(i===right){
  const updated={...done,[trip+'-'+step]:true};save(updated);studyToday();
  try{localStorage.setItem(key,JSON.stringify(updated))}catch{}
 }}
 function change(i,n,focus=false){
  select(i);go(n);pick(null);
  history.replaceState(null,'',pageUrl('/expeditions?route='+routes[i]+'&step='+(n+1),grade));
  if(focus)panel.current?.scrollIntoView({block:'start'});
 }
 const count=i=>trips[i][1].filter((_,j)=>done[i+'-'+j]).length;
 const resume=i=>Math.max(0,trips[i][1].findIndex((_,j)=>!done[i+'-'+j]));
 const last=step===stops.length-1,next=(trip+1)%trips.length;
 return <section className="paths"><small>НАУКОВІ МАРШРУТИ · {routes.reduce((sum,_,i)=>sum+count(i),0)} / {total}</small><h1>3D-експедиції</h1>
 <nav className="trip-picker" aria-label="Маршрути">{trips.map(([label,list],i)=><button key={label} aria-label={label} aria-pressed={trip===i} onClick={()=>change(i,resume(i))}>
 {label}<small>{count(i)} / {list.length} пройдено</small></button>)}</nav>
 <nav ref={panel} className="trip-stops" aria-label="Зупинки">{stops.map(([name],i)=><button key={name} title={name} aria-label={'Зупинка '+(i+1)+' · '+name} aria-pressed={i===step} onClick={()=>change(trip,i)}>{i+1}{done[trip+'-'+i]?' ✓':''}</button>)}</nav>
 <article className="trip-layout">
 <Model key={trip+'-'+step} {...{trip,step}}/>
 <div><small>ЗУПИНКА {step+1} / {stops.length}</small><h2>{title}</h2><p>{info}</p>
 <h3>{q}</h3>{answers.map((v,i)=><button key={v} aria-pressed={picked===i} onClick={()=>choose(i)}>{v}</button>)}
 <p role="status">{picked!==null&&(picked===right?'Правильно! Зупинку пройдено.':'Прочитай підказку над запитанням і спробуй ще.')}</p>
 {step>0&&<button onClick={()=>change(trip,step-1,true)}>Назад</button>}
 <button className="go" onClick={()=>last?change(next,resume(next),true):change(trip,step+1,true)}>{last?'Інший маршрут →':'Наступна зупинка →'}</button></div>
 </article>{trip===3&&navigator.onLine&&<a href={pageUrl("/tours?route=space",grade)}>Детальні моделі планет онлайн ↗</a>}<p>Потягни модель, щоб оглянути її. Форми, розміри й швидкості умовні. Поступ зберігається у цьому браузері.</p>
 </section>
}
