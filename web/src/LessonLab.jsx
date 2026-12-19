import React,{useState} from 'react';
import './lesson-lab.css';

const activities={
 phrase:['Знайди зв’язок між словами',[
  ['Ранок','осінній','ранок','який?','Іменник «ранок» називає предмет опису. Від нього запитуємо про ознаку.'],
  ['Читання','читаю','книжку','що?','Дієслово «читаю» керує іменником. Книжку можна замінити словом «газету».'],
  ['Рух','пливе','повільно','як?','Слово «повільно» показує спосіб дії й залежить від дієслова.']]],
 clauses:['Як поєднати дві думки?',[
  ['Перелік','Стемніло,','засвітилися вікна.','і','Повідомлення рівноправні, їх поєднує сурядний сполучник.'],
  ['Час','Засвітилися вікна,','стемніло.','коли','Вікна засвітилися коли? Друга частина відповідає на питання від першої.'],
  ['Без сполучника','Стемніло,','засвітилися вікна.','','Між двома частинами є пауза. На письмі перелік подій передаємо комою.']]],
 perfect:['Поглянь на час дії',[
  ['Досвід','I have visited Lviv.','Коли саме — не вказано','Present Perfect','Важливо, чи був такий досвід до сьогодні.'],
  ['Результат','I have found my keys.','Ключі зараз у мене','Present Perfect','Минула дія має результат, важливий зараз.'],
  ['Минула дата','I visited Lviv last May.','У травні минулого року','Past Simple','Час завершений і названий. Тому використовуємо visited без have.']]],
 past:['Що відбувалося в цей момент?',[
  ['Процес','I was reading at six.','О шостій читання вже тривало','Past Continuous','Тривала дія позначена смугою. Точка показує момент спостереження.'],
  ['Подія','I was reading when Ann called.','Дзвінок під час читання','Past Simple','Was reading описує фон, called — коротку подію. Ми не знаємо, чи продовжилося читання.'],
  ['Одночасно','While I was reading, Ann was drawing.','Дві дії збіглися в часі','Past Continuous','Обидві смуги показують процеси. Для кожного потрібна своя форма was або were.']]],
 cell:['Досліди клітину листка',[
  ['Ядро','Зберігає основну частину ДНК клітини.','ДНК містить інструкції для утворення білків.'],
  ['Хлоропласт','Перетворює енергію світла під час фотосинтезу.','Усередині є мембрани з хлорофілом.'],
  ['Вакуоля','Центральна вакуоля містить клітинний сік.','Зміна кількості води впливає на пружність клітини.'],
  ['Мітохондрія','У ній відбуваються етапи клітинного дихання.','Клітина отримує АТФ і тоді, коли світла немає.']]],
 body:['Від клітини до системи',[
  ['Клітина','Серцева м’язова клітина','Скорочується у відповідь на збудження.'],
  ['Тканина','Серцева м’язова тканина','Клітини працюють узгоджено й утворюють м’язовий шар серця.'],
  ['Орган','Серце','Кілька тканин разом забезпечують перекачування крові.'],
  ['Система','Серце та судини','Кров рухається від серця до органів і повертається назад.']]],
 map:['Порівняй координати міст',[
  ['Львів',50,24,'З трьох міст Львів розташований найзахідніше. Його східна довгота найменша.'],
  ['Київ',50,30,'Київ східніше Львова. Після округлення обидва міста мають однакову широту.'],
  ['Одеса',46,31,'Одеса південніше Києва, її північна широта менша.']]],
 data:['Як пристрій працює з даними',[
  ['Звук','Мікрофон','Зміна гучності','Навушники','Програма змінює звуковий сигнал, потім навушники його відтворюють.'],
  ['Зображення','Камера','Обрізання','Екран','Камера вводить зображення, програма залишає вибрану частину.'],
  ['Обчислення','Числа 6 і 8','(6 + 8) ÷ 2','Число 7','Те саме правило працює і з іншими парами чисел.']]],
 scale:['Виміряй маршрут',[[ '1 : 25 000',.25],['1 : 50 000',.5],['1 : 100 000',1],['1 : 200 000',2]]],
 function:['Зміни аргументи функції',[['Різниця','diff','−'],['Площа','area','×'],['Сума','sum','+']]]
};
const fmt=n=>n.toLocaleString('uk-UA',{maximumFractionDigits:3});

function Cell({i}){
 return <svg viewBox="0 0 340 177" role="img" aria-label={'Схема клітини листка. Виділено '+activities.cell[1][i][0].toLowerCase()}>
  <path fill="#153347" stroke="#60c5ac" strokeWidth="7" d="M46 16H270Q309 16 313 54L302 131Q297 159 266 159H61Q29 159 27 126L24 47Q25 16 46 16Z"/>
  <path fill="none" stroke="#99e6cf" strokeWidth="1.5" d="M49 23H270Q303 23 306 54L295 131Q291 152 266 152H61Q36 152 34 126L31 47Q32 23 49 23Z"/>
  <g className={i===2?'ll-active':''}><path fill="#245585" d="M114 62Q128 31 198 34Q270 30 272 66T228 138L165 118Q130 118 118 109Q133 94 114 62Z"/><path d="M150 61Q173 45 211 49" fill="none" stroke="#93cfff" strokeWidth="4" strokeLinecap="round"/></g>
  <g className={i===0?'ll-active':''}><circle cx="88" cy="93" r="30" fill="#775dc2"/><circle cx="95" cy="89" r="11" fill="#c5baff"/></g>
  {[[79,43,-12],[72,134,9],[274,106,-55]].map(([x,y,r])=><g className={i===1?'ll-active':''} transform={'translate('+x+' '+y+') rotate('+r+')'} key={x}><ellipse rx="24" ry="11" fill="#2e956b"/><path d="M-13 -4V4M-7 -6V6M0 -6V6M7 -6V6M13 -4V4" stroke="#b7f693" strokeWidth="3"/></g>)}
  <g className={i===3?'ll-active':''} transform="translate(141 135) rotate(14) scale(.82)"><rect x="-28" y="-11" width="56" height="22" rx="11" fill="#bb654b"/><path d="M-20 2L-14 -6L-7 6L0 -6L7 6L14 -6L20 2" fill="none" stroke="#ffd58d" strokeWidth="2.5"/></g>
 </svg>
}
function Levels({i}){
 return <svg viewBox="0 0 360 130" role="img" aria-label="Клітина, тканина, серце та серцево-судинна система">
  {[0,1,2,3].map(n=><g key={n} transform={'translate('+(45+90*n)+' 60)'} opacity={i===n?1:.46}>
   <circle r="38" fill="#203050" stroke={i===n?'#8debd9':'#7482ac'} strokeWidth="2"/>
   {n<=1?[...(n===0?[0]:[-14,0,14])].map(y=><g key={y} transform={'translate(0 '+y+') rotate(-14)'}><rect x="-23" y="-6" width="46" height="12" rx="6" fill="#fa9283"/><ellipse rx="6" ry="4" fill="#834068"/></g>):<>
    {n===3&&<><path d="M-2 -9V-28H19V25H0" fill="none" stroke="#ff9e86" strokeWidth="4"/><path d="M0 25H-20V-28H-2" fill="none" stroke="#88befc" strokeWidth="4"/></>}
    <g transform={n===3?'scale(.6)':'scale(1)'}><path d="M-8 -12V-23M2 -10V-25L13 -27" stroke="#a6caff" strokeWidth="6" fill="none"/><path d="M0 24Q-32 2 -18 -13Q-9 -20 0 -11Q13 -21 19 -11Q28 1 0 24Z" fill="#f38380"/><path d="M0 -11Q-1 9 0 24" stroke="#ffd5a3" fill="none"/></g>
   </>}
   <text y="62" textAnchor="middle">{activities.body[1][n][0]}</text>
  </g>)}
 </svg>
}
function Timeline({id,i}){
 const past=id==='past',point=past?151:i===2?86:225;
 return <svg viewBox="0 0 340 132" role="img" aria-label={activities[id][1][i][2]}>
  <path d="M24 91H320L311 84M320 91L311 98M276 18V96" fill="none" stroke="#859dc5" strokeWidth="1.8"/>
  {past&&<path d="M50 36H224" stroke="#80efd3" strokeLinecap="round" strokeWidth="12"/>}
  {past&&i===2?<path d="M95 63H245" stroke="#c4afff" strokeLinecap="round" strokeWidth="12"/>:<>
   <path d={'M'+point+' 92V34'+(!past&&i!==2?'H276':'')} fill="none" stroke="#ffda8c" strokeWidth="2" strokeDasharray="4 3"/>
   <circle cx={point} cy="35" r="7" fill="#ffda8c"/>
  </>}
  <text x="22" y="119">Минуле</text><text x="242" y="119">Зараз</text>
 </svg>
}
function MapGrid({i}){
 return <svg viewBox="0 0 352 168" role="img" aria-label="Координатна сітка з наближеним положенням трьох міст">
  {[24,26,28,30,32].map(n=><g key={n}><path d={'M'+(55+32*(n-24))+' 16v120'} stroke="#354968"/><text x={55+32*(n-24)} y="158" textAnchor="middle">{n}°</text></g>)}
  {[46,48,50].map(n=><g key={n}><path d={'M36 '+(124-22*(n-46))+'h300'} stroke="#354968"/><text x="4" y={129-22*(n-46)}>{n}°</text></g>)}
  {activities.map[1].map(([name,lat,lon],n)=><g key={name} transform={'translate('+(55+32*(lon-24))+' '+(124-22*(lat-46))+')'}><circle r={i===n?8:4} fill={i===n?'#ffda8c':'#91ead5'}/><text x={n===2?-55:11} y={n===2?-10:-9}>{name}</text></g>)}
 </svg>
}
export default function LessonLab({id}){
 const [i,pick]=useState(0),[a,A]=useState(4),[b,B]=useState(3);
 const [title,rows]=activities[id], [label,x,y,z,why]=rows[i];
 const slider=(key,name,value,change)=><label key={key}>{name}<b>{fmt(value)}</b><input aria-label={name} type="range" min="1" max="10" step={id==='scale'?0.5:1} value={value} onChange={e=>change(+e.target.value)}/></label>;
 let scene,caption=why,output;
 switch(id){
 case 'cell':case 'body':
  scene=id==='cell'?<Cell i={i}/>:<Levels i={i}/>;output=x;caption=y;break;
 case 'map':
  scene=<MapGrid i={i}/>;output=label+' ≈ '+x+'° пн. ш., '+y+'° сх. д.';caption=z+' Координати округлено до цілих градусів.';break;
 case 'perfect':case 'past':
  scene=<><strong lang="en">{x}</strong><Timeline id={id} i={i}/></>;output=y+' · '+z;break;
 case 'phrase':case 'clauses':case 'data':
  scene=<div className="ll-flow">{(id==='data'?[x,y,z]:id==='phrase'&&i===0?[y,z,x]:[x,z||'пауза',y]).map((v,k)=><React.Fragment key={k}>{k>0&&<span aria-hidden="true">→</span>}<b>{v}</b></React.Fragment>)}</div>;
  output=id==='data'?'Введення → опрацювання → виведення':id==='phrase'?'Головне слово → питання → залежне слово':[x,z,y].filter(Boolean).join(' ');break;
 case 'function':
  scene=<>{slider('a','Аргумент a',a,A)}{slider('b','Аргумент b',b,B)}</>;
  output=x+'('+a+', '+b+') = '+a+' '+y+' '+b+' = '+[a-b,a*b,a+b][i];
  caption=['Від першого аргументу віднімаємо другий. Поміняй числа місцями й порівняй знак.','Множимо довжину на ширину, щоб отримати площу прямокутника.','Додаємо два значення. Чи зміниться сума, якщо поміняти їх місцями?'][i];break;
 case 'scale':
  scene=<><svg viewBox="0 0 340 86" role="img" aria-label={'Відрізок '+fmt(a)+' см на умовній лінійці'}><path d="M20 39H320" stroke="#8392b6" strokeWidth="2"/>
   {Array.from({length:11},(_,n)=><g key={n}><path d={'M'+(20+n*30)+' 39v13'} stroke="#8392b6"/><text x={20+n*30} y="71" textAnchor="middle">{n}</text></g>)}
   <path d={'M20 29h'+(30*a)} stroke="#87e8ce" strokeWidth="8" strokeLinecap="round"/></svg>{slider('length','Довжина на карті, см',a,A)}</>;
  output=fmt(a)+' × '+fmt(x)+' = '+fmt(a*x)+' км';caption='За цього масштабу 1 см на карті відповідає '+fmt(x*1000)+' м на місцевості.';break;
 default:return null;
 }
 return <section className="ll" aria-label={title}>
  <h2>{title}</h2>
  <div className="ll-choices" role="group" aria-label={title}>{rows.map(([name],n)=><button type="button" key={name} aria-pressed={i===n} onClick={()=>pick(n)}>{name}</button>)}</div>
  <div key={i} className="ll-figure">{scene}</div>
  <div aria-live="polite" aria-atomic="true"><strong>{output}</strong><p>{caption}</p></div>
 </section>
}
