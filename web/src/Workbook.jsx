import React from 'react';
import './workbook.css';

// Fractions and radicals use native math layout, without HTML from course content.
function Formula({value}){
 return <div className="wb-math" dir="ltr">{value.split(/(\[[^\]]+\]|√\{[^}]+\})/g).map((part,i)=>{
  if(part.startsWith('[')){
   const [a,b]=part.slice(1,-1).split('/');
   return <math key={i} display="inline"><mstyle displaystyle="true"><mfrac><mtext>{a}</mtext><mtext>{b}</mtext></mfrac></mstyle></math>
  }
  if(part.startsWith('√{'))return <math key={i}><msqrt><mtext>{part.slice(2,-1)}</mtext></msqrt></math>;
  return part
 })}</div>
}

// Each drawing belongs to a specific problem. Coordinates are in a 300 × 166 viewBox.
const drawings={
 tri:['Прямокутний трикутник із катетами 6 і 8','M50 22V142H210Z M50 129H63V142','M50 22L210 142',[[35,20,'B'],[35,148,'C'],[223,147,'A'],[29,87,'6'],[129,160,'8'],[152,72,'?']]],
 angle:['Бісектриса OM ділить кут 70 градусів','M116 11L66 147H261 M84 98A52 52 0 0 1 118 147','M66 147L218 41',[[98,16,'B'],[228,40,'M'],[275,151,'A'],[50,156,'O'],[138,104,'70°']]],
 rect:['Прямокутник зі сторонами 8 і 5','M61 20H237V130H61Z','M61 20V130H237',[[149,152,'8 см'],[32,81,'5 см']]],
 mirror:['Осьова симетрія відносно осі y','M150 10V151 M20 116H283','M60 49H240 M60 45v8 M240 45v8',[[56,34,'A'],[241,34,'A′'],[61,136,'−3'],[241,136,'3'],[166,23,'y'],[280,104,'x'],[138,43,'2']]],
 para:['Основа 9, висота 4 і бічна сторона 5','M25 126L85 46H265L205 126Z','M85 46V126H98V113H85',[[116,149,'9'],[42,76,'5'],[101,89,'4']]],
 rhomb:['Перпендикулярні діагоналі ромба','M54 83L150 11L246 83L150 155Z','M150 11V155 M54 83H246 M150 73H160V83',[[128,46,'6'],[207,76,'8']]],
 circle:['Радіус і діаметр кола','M85 82a65 65 0 1 0 130 0a65 65 0 1 0 -130 0 M85 82H215','M150 82V17',[[160,101,'O'],[133,50,'5'],[65,85,'A'],[234,85,'B']]],
 box:['Прямокутний паралелепіпед','M70 54H190V144H70Z M70 54L114 20H234L190 54 M234 20V110L190 144','M70 54V144H190L234 110',[[52,100,'5'],[132,162,'4'],[229,140,'3']]],
 iso:['Медіана до основи рівнобедреного трикутника','M30 133L150 43L270 133Z','M150 43V133 M90 128v10 M210 128v10',[[22,151,'A'],[150,152,'M'],[279,151,'B'],[150,29,'C'],[76,78,'5'],[224,78,'5'],[86,153,'4'],[214,153,'4']]],
 obtuse:['Висота до продовження основи','M32 128H192L252 68Z','M192 128H252V68 M240 128V116H252',[[24,149,'A'],[192,149,'B'],[253,54,'C'],[270,106,'3'],[106,148,'8']]],
 tangent:['Радіус до точки дотику','M94 77a56 56 0 1 0 112 0a56 56 0 1 0 -112 0 M23 133H277','M150 77V133H163V120H150',[[150,67,'O'],[175,104,'5'],[150,154,'T']]],
 trap:['Середня лінія трапеції','M38 130L82 42H214L258 130Z M82 42V130','M60 86H236',[[148,33,'6'],[150,152,'10'],[100,70,'4'],[145,79,'8']]],
 sector:['Сектор у чверть круга','M86 82a64 64 0 1 0 128 0a64 64 0 1 0 -128 0','M150 18A64 64 0 0 1 214 82H150Z',[[129,54,'6'],[172,69,'90°']]],
 line:['Графік y = 2x','M29 140H275 M66 150V12 M186 140V20H66','M66 140L192 14',[[186,157,'3'],[49,26,'6'],[230,37,'(3; 6)'],[53,157,'0'],[264,131,'x'],[81,18,'y']]],
 motion:['Залежність шляху від часу','M29 140H275 M66 150V12 M216 140V20H66','M66 140L222 15',[[216,158,'5'],[48,24,'15'],[50,157,'0'],[268,130,'t, с'],[89,40,'s, м']]],
 parabola:['Парабола з вершиною у точці (2; 1)','M20 140H283 M90 150V9 M150 140V121H90','M78 11Q150 231 222 11',[[150,158,'2'],[75,127,'1'],[195,120,'V(2; 1)'],[276,129,'x'],[103,16,'y']]],
 interval:['Відкритий проміжок від мінус двох до двох','M22 87H276 M150 81V93','M78 87H222 M62 87a8 8 0 1 0 16 0a8 8 0 1 0 -16 0 M222 87a8 8 0 1 0 16 0a8 8 0 1 0 -16 0',[[70,113,'−2'],[230,113,'2'],[150,113,'0'],[44,66,'+'],[150,66,'−'],[257,66,'+']]],
 ray:['Промені симетричні відносно нормалі','M20 128H280 M150 128V12','M19 52L150 128L281 52 M78 77L89 93L70 91 M218 80L230 82L225 94',[[114,89,'60°'],[187,89,'60°'],[150,151,'дзеркало']]],
 swing:['Одне повне коливання від A до B і назад','M150 19L78 121 Q150 168 222 121L150 19V144','M150 19L78 121 M70 121a8 8 0 1 0 16 0a8 8 0 1 0 -16 0',[[57,128,'A'],[240,128,'B'],[150,162,'O']]],
 series:['Два послідовні резистори','M28 48H60M125 48H175M240 48H272V122H150 M140 122H28V48 M140 109V135 M150 115V129','M60 35H125V61H60Z M175 35H240V61H175Z',[[92,25,'4 Ом'],[207,25,'8 Ом'],[145,153,'6 В']]],
 parallel:['Дві паралельні гілки','M44 30V137H140 M150 137H258V30 M44 30H113 M188 30H258 M44 83H113 M188 83H258 M140 124V150 M150 130V144','M113 17H188V43H113Z M113 70H188V96H113Z',[[150,36,'6 Ом'],[150,89,'3 Ом'],[181,143,'6 В']]],
 water:['Будова молекули води','M90 116L150 66L210 116','M125 66a25 25 0 1 0 50 0a25 25 0 1 0 -50 0 M72 116a18 18 0 1 0 36 0a18 18 0 1 0 -36 0 M192 116a18 18 0 1 0 36 0a18 18 0 1 0 -36 0',[[90,122,'H'],[210,122,'H'],[150,72,'O'],[150,29,'δ−'],[54,124,'δ+'],[247,124,'δ+']]],
 co2:['Два подвійних зв’язки в молекулі CO₂','M65 77H129 M65 89H129 M171 77H235 M171 89H235','',[[45,89,'O'],[150,89,'C'],[255,89,'O']]],
 sol:['Розчинність за двох температур','M40 140H272 M50 140V14 M50 74H112V140 M50 35H228V140','M112 74L228 35',[[27,40,'40'],[28,80,'25'],[112,157,'t₁'],[228,157,'t₂'],[131,20,'г на 100 г води']]],
 mix:['12 г солі та 108 г води','M30 57H270V100H30Z','M30 57H54V100H30Z M42 57V34H70',[[111,38,'12 г солі'],[162,84,'108 г води'],[150,130,'120 г розчину']]],
 ions:['Дисоціація натрій хлориду','M98 82H141L132 74 M141 82L132 90','M160 82a23 23 0 1 0 46 0a23 23 0 1 0 -46 0 M226 82a23 23 0 1 0 46 0a23 23 0 1 0 -46 0',[[58,87,'NaCl'],[183,87,'Na⁺'],[249,87,'Cl⁻']]],
 states:['Від упорядкованих до віддалених частинок','M9 22V122H91V22 M109 22V122H191V22 M209 22V122H291V22','',[[50,146,'лід'],[150,146,'вода'],[250,146,'пара']]]
};
function Diagram({id,question}){
 if(id==='oxide')return <svg viewBox="0 0 300 138" role="img" aria-label="Два атоми Магнію й молекула кисню дають дві формульні одиниці магній оксиду">
  <path d="M137 54H164L156 46 M164 54L156 62"/>
  {[24,62,192,251].map(x=><g key={x}><circle cx={x} cy="54" r="18"/><text x={x} y="59" textAnchor="middle" style={{fill:'#0f1c30',stroke:'none'}}>Mg</text></g>)}
  {[[107,40],[107,68],[219,54],[278,54]].map(([x,y])=><g key={x+y}><circle cx={x} cy={y} r="13" style={{fill:'#c9baff'}}/><text x={x} y={y+5} textAnchor="middle" style={{fill:'#0f1c30',stroke:'none'}}>O</text></g>)}
  <text x="69" y="111" textAnchor="middle">2 Mg і 2 O</text><text x="231" y="111" textAnchor="middle">2 Mg і 2 O</text>
 </svg>;
 const [label,base,accent,labels]=drawings[id];
 return <svg viewBox="0 0 300 166" role="img" aria-label={label}>
  <path d={base}/><path className="wb-accent" d={accent}/>
  {id==='states'&&[[25,106],[49,106],[73,106],[25,82],[49,82],[73,82],[120,104],[142,110],[169,104],[180,82],[136,88],[157,79],[220,47],[254,29],[279,61],[246,79],[271,103],[225,108]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="6"/>)}
  {labels.map(([x,y,t])=><text key={x+'-'+y} x={x} y={y} textAnchor="middle">{id==='tri'&&t==='?'&&question.startsWith('Для гострого')?'10':t}</text>)}
 </svg>
}
function Sketch({id,question}){
 const ref=React.useRef(null);
 React.useEffect(()=>{
  const el=ref.current;
  if(!window.IntersectionObserver||!matchMedia('(prefers-reduced-motion:no-preference)').matches)return;
  const observer=new IntersectionObserver(entries=>{
   if(!entries.some(x=>x.isIntersecting))return;
   el.querySelectorAll('path').forEach(path=>path.setAttribute('pathLength','1'));
   el.classList.add('wb-drawn');
   observer.disconnect();
  },{threshold:.2});
  observer.observe(el);
  return ()=>observer.disconnect();
 },[id]);
 return <div ref={ref} className="wb-sketch"><Diagram id={id} question={question}/></div>
}
function Problem({problem}){
 const [question,working,why,result,diagram]=problem;
 return <div className="wb-problem">
  <h3>{question}</h3>
  {diagram && <Sketch id={diagram} question={question}/>}
  <div className="wb-line"><span>Розв’язання</span><Formula value={working}/></div>
  <p>{why}</p>
  <div className="wb-line wb-final"><span>Відповідь</span><Formula value={result}/></div>
 </div>
}
export default function Workbook({lesson}){
 return <section className="wb" aria-label="Розібрані приклади">
  <h2><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20"/></svg>Розібраний приклад</h2>
  <Problem problem={lesson.worked[0]}/>
  {lesson.worked.slice(1).map((problem,i)=><details key={problem[0]}><summary>Приклад {i+2} · {problem[0]}</summary><Problem problem={problem}/></details>)}
  {lesson.original_example&&<details><summary>Ще один приклад з уроку</summary><p>{lesson.original_example}</p></details>}
 </section>
}
