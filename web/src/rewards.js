import {studyToday} from './streak.js';
import {readProgress} from './state.js';
import {missions} from './missions.js';

// Keep the original six certificate criteria and indices stable.
export function milestones(grade,subjects){
 const progress=readProgress();
 const counts=new Map(subjects.map(s=>[s.slug,s.lesson_count]));
 let passed=0,perfect=0;
 const studied=new Set();
 for(const [key,value] of Object.entries(progress||{})){
  const [g,slug,id,extra]=key.split(':');
  if(g!==String(grade)||extra!==undefined||!counts.has(slug)||!/^[1-9]\d*$/.test(id)||+id>counts.get(slug)||value?.passed!==true)continue;
  passed++;studied.add(slug);
  if(Number.isInteger(value.total)&&value.total>0&&value.score===value.total)perfect++;
 }
 const badges=[
  ['Перший крок','Пройдено першу тему',passed,1],
  ['Точно в ціль','Усі відповіді в одному тесті правильні',perfect,1],
  ['Широкий кругозір','Пройдено теми з трьох предметів',studied.size,3],
  ['Нові вершини','Пройдено 10 тем',passed,10],
  ['Сила практики','Пройдено 25 тем',passed,25],
  ['Зірка знань','Пройдено 50 тем',passed,50]
 ].map(([title,description,count,goal],index)=>({title,description,count:Math.min(count,goal),goal,earned:count>=goal,index}));
 return {badges,passed,studied:studied.size}
}

export const rates={topic:20,daily:5,mission:15,plan:5};
const ledgerKey=grade=>'rz:earned:'+grade;
function read(key){
 try{
  const data=JSON.parse(localStorage.getItem(key));
  return data&&typeof data==='object'&&!Array.isArray(data)?data:{};
 }catch{return {}}
}
function completed(flags){
 return missions.filter((mission,i)=>mission.steps.every((_,j)=>flags[i+'-'+j]===true)).map(m=>'mission:'+m.id);
}
// Store completion identifiers only. No dates of birth, notes, answers or task text.
export function receipts(grade){
 const saved=read(ledgerKey(grade));
 const ids=new Set(Object.keys(saved).filter(k=>saved[k]===true&&/^(daily:\d+:(numbers|uk|geo):[0-2]|plan:\d{4}-\d{2}-\d{2}|mission:[a-z-]+)$/.test(k)));
 for(const id of completed(read('rz:missions:'+grade)))ids.add(id);
 return ids;
}
export function credit(grade,ids,activity=true){
 if(!ids.length)return true;
 if(activity)studyToday();
 const earned=receipts(grade);
 for(const id of ids)earned.add(id);
 try{
  localStorage.setItem(ledgerKey(grade),JSON.stringify(Object.fromEntries([...earned].map(k=>[k,true]))));
 }catch{return false}
 window.dispatchEvent(new Event('rozumnyk-progress'));
 return true;
}
export function creditMissions(grade,previous,next){
 const before=completed(previous),after=completed(next);
 return credit(grade,[...before,...after],after.some(id=>!before.includes(id)));
}

const courseIcons=['book','target','compass','peak','flame','star'];
const bonus=[10,15,30,50,100,200];
export function rewards(grade,subjects){
 const course=milestones(grade,subjects);
 let daily=0,mission=0,plan=0;
 const days=new Set(),packs=new Map();
 for(const key of receipts(grade)){
  const [kind,day,pack]=key.split(':');
  if(kind==='daily'){
   daily++;days.add(day);
   const id=day+':'+pack;packs.set(id,(packs.get(id)||0)+1);
  }else if(kind==='mission')mission++;
  else if(kind==='plan')plan++;
 }
 const badges=course.badges.map(b=>({...b,icon:courseIcons[b.index],bonus:bonus[b.index],route:'subjects'}));
 const extra=[
  ['spark','Розминка','Правильно виконай перше завдання дня',daily,1,5,'daily'],
  ['gem','Чиста трійка','Розв’яжи всі три вправи одного напряму за день',Math.max(0,...packs.values()),3,10,'daily'],
  ['scroll','Задумано й зроблено','Познач справу за сьогодні в календарі як виконану',plan,1,5,'calendar'],
  ['flag','Місію виконано','Заверши всі кроки однієї місії',mission,1,15,'missions'],
  ['sun','Знову в ділі','Правильно виконай завдання дня у три різні дні',days.size,3,20,'daily'],
  ['crown','Майстер місій','Заверши всі три навчальні місії',mission,3,40,'missions']
 ];
 for(const [icon,title,description,n,goal,points,route] of extra){
  badges.push({icon,title,description,count:Math.min(n,goal),goal,bonus:points,earned:n>=goal,route});
 }
 const earned=badges.filter(b=>b.earned);
 const activity={topic:course.passed,daily,mission,plan};
 const base=Object.entries(activity).reduce((sum,[k,n])=>sum+n*rates[k],0);
 const bonuses=earned.reduce((sum,b)=>sum+b.bonus,0);
 const xp=base+bonuses;
 return {badges,activity,earned,xp,bonuses,level:1+Math.floor(xp/100)};
}
