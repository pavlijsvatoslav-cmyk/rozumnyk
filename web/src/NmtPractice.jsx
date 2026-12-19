import React,{useState} from 'react';
import './nmt-practice.css';

const sets=[
 ['Математика','uk','Запиши число без одиниць вимірювання. Можна ставити кому або крапку.',[
  ['Після знижки 20 % квиток коштує 100 грн. Яка початкова ціна у гривнях?',125,'Після знижки залишилося 80 % ціни. Ділимо 100 на 0,8 і отримуємо 125.'],
  ['Катети прямокутного трикутника дорівнюють 5 см і 5 см. Знайди його площу у см².',12.5,'Половина добутку катетів дорівнює 5 × 5 ÷ 2 = 12,5.'],
  ['Знайди менший корінь рівняння x² + x − 6 = 0.',-3,'Розкладаємо на множники (x + 3)(x − 2) = 0. З чисел −3 і 2 меншим є −3.']]],
 ['Українська мова','uk','Установи відповідність між реченням і типом зв’язку між його частинами.',[
  ['Зірвався вітер, і затремтіло листя.',2,'Дві рівноправні частини поєднує сполучник «і».'],
  ['Я зупинилася, бо почула музику.',0,'Друга частина пояснює причину зупинки. Питаємо «чому?».'],
  ['Розвиднілося, прокинулися птахи.',3,'Є дві граматичні основи. Події перелічено без сполучника.']],
  ['Підрядний','Поєднання різних видів зв’язку','Сурядний','Безсполучниковий']],
 ['Англійська','en','Де можна побачити кожне з цих оголошень?',[
  ['Return borrowed books at the desk before leaving for the summer.',1,'Borrowed books означає книжки, які взяли почитати.'],
  ['Show your ticket to the driver before taking a seat.',3,'Driver і ticket вказують на поїздку автобусом.'],
  ['Please shower before entering the water.',0,'Прохання прийняти душ перед входом у воду стосується плавців.']],
  ['At a swimming pool','In a library','At a bakery','On a bus']],
 ['Німецька','de','Добери до кожного повідомлення відповідне місце.',[
  ['Der Zug nach Berlin fährt heute von Gleis drei ab.',2,'Zug — потяг, Gleis drei — третя колія.'],
  ['Bitte geben Sie die Bücher in zwei Wochen zurück.',1,'Bücher zurückgeben означає повернути книжки.'],
  ['Frische Brötchen gibt es täglich ab sieben Uhr.',3,'Frische Brötchen — свіжі булочки.']],
  ['Im Kino','In der Bibliothek','Am Bahnhof','In der Bäckerei']],
 ['Французька','fr','Де можна прочитати ці повідомлення?',[
  ['La séance de ce film commence à 18 heures.',3,'Séance у цьому контексті означає кіносеанс.'],
  ['Ne touchez pas les tableaux de cette exposition.',0,'Tableaux — картини, exposition — виставка.'],
  ['Le train pour Lyon partira de la voie cinq.',1,'Train — потяг, voie cinq — п’ята колія.']],
  ['Au musée','À la gare','À la piscine','Au cinéma']],
 ['Іспанська','es','Добери до кожного оголошення відповідне місце.',[
  ['El vuelo a Madrid sale por la puerta ocho.',0,'Vuelo означає авіарейс. Puerta ocho — вихід номер вісім.'],
  ['Devuelve los libros antes del viernes.',2,'Devuelve los libros означає поверни книжки.'],
  ['La entrada incluye una visita guiada a la exposición.',1,'Visita guiada a la exposición — екскурсія виставкою з гідом.']],
  ['En el aeropuerto','En el museo','En la biblioteca','En la farmacia']]
];

function Exercise({set}){
 const [,lang,prompt,rows,options]=set;
 const [answers,change]=useState(()=>rows.map(()=>''));
 const [checked,show]=useState(false);
 const parse=v=>v.trim().replace(',','.').replace('−','-');
 const valid=answers.map(v=>options?v!=='':/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(parse(v)));
 const right=rows.map((row,i)=>valid[i]&&Number(parse(answers[i]))===row[1]);
 const field=i=>({value:answers[i],onChange:e=>{change(answers.map((v,k)=>k===i?e.target.value:v));show(false)}});
 return <form onSubmit={e=>{e.preventDefault();show(true)}}>
  <p>{prompt}</p>
  {rows.map(([task,key,note],i)=><div className="np-row" key={i}>
   <label><span lang={lang}>{i+1}. {task}</span>
    {options?<select {...field(i)} lang={lang}><option value="" lang="uk">Обери відповідь</option>{options.map((v,n)=><option value={n} key={n}>{v}</option>)}</select>
      :<input type="text" maxLength={18} placeholder="Твоя відповідь" {...field(i)}/>}
   </label>
   {checked&&<p className={right[i]?'np-ok':'np-edit'}><b>{right[i]?'Правильно. ':valid[i]?'Перевір відповідь. ':options?'Вибери варіант. ':'Введи число. '}</b>
    {valid[i]&&<>{options&&<strong lang={lang}>{options[key]}. </strong>}{note}</>}</p>}
  </div>)}
  <button type="submit" className="button button-primary">Перевірити</button>
  <span role="status">{checked?' Правильних відповідей '+right.filter(Boolean).length+' із '+rows.length:''}</span>
 </form>
}
export default function NmtPractice(){
 const [active,pick]=useState(0);
 return <details className="np">
  <summary>Без таймера · Відповідності й короткі відповіді</summary>
  <p>Окрема розминка перед іспитом. Результат не впливає на бал симуляції.</p>
  <div role="group" aria-label="Вибір вправи">{sets.map(([name],i)=><button type="button" key={name} aria-pressed={active===i} onClick={()=>pick(i)}>{name}</button>)}</div>
  {sets.map((set,i)=><div key={i} hidden={active!==i}><Exercise set={set}/></div>)}
 </details>
}
