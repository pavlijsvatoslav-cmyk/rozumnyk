import {readProgress} from './state.js';

export const streakKey='rz:study-days:v1';
// Count local calendar dates, including days with 23 or 25 hours.
export function dayNumber(date=new Date()){
 return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
}
export function daysText(n){
 const last=n%10,teen=n%100>=11&&n%100<=14;
 return n+' '+(!teen&&last===1?'день':!teen&&last>=2&&last<=4?'дні':'днів');
}
export function summarize(days,today){
 const history=new Set([...days].filter(n=>Number.isInteger(n)&&n>0&&n<=today).sort((a,b)=>a-b));
 let last=null,run=0,best=0;
 for(const n of history){
  run=n===last+1?run+1:1;
  best=Math.max(run,best);
  last=n;
 }
 const count=last!==null&&last>=today-1?run:0;
 return {history,today,count,current:count>=2?count:0,best:best>=2?best:0,active:history.has(today)};
}

function read(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function earlierActivity(){
 const days=new Set();
 for(const row of Object.values(readProgress()||{})){
  if(row?.passed===true&&Number.isSafeInteger(row.at))days.add(dayNumber(new Date(row.at)));
 }
 for(let grade=5;grade<=11;grade++){
  const earned=read('rz:earned:'+grade);
  for(const [key,value] of Object.entries(earned||{})){
   if(value!==true)continue;
   const daily=/^daily:(\d+):(?:numbers|uk|geo):[0-2]$/.exec(key);
   const plan=/^plan:(\d{4}-\d{2}-\d{2})$/.exec(key);
   if(daily)days.add(Number(daily[1]));
   if(plan)days.add(Date.parse(plan[1]+'T00:00:00Z')/86400000);
  }
 }
 return days;
}
const temporary=new Set();
export function readStreak(){
 const stored=read(streakKey);
 const days=new Set(Array.isArray(stored)?stored:earlierActivity());
 for(const day of temporary)days.add(day);
 return {...summarize(days,dayNumber()),temporary:temporary.size>0};
}
export function studyToday(){
 const {active,today,history}=readStreak();
 if(active&&!temporary.size)return;
 history.add(today);
 try{
  localStorage.setItem(streakKey,JSON.stringify([...history]));
  temporary.clear();
 }catch{temporary.add(today)}
 window.dispatchEvent(new Event('rz-study-day'));
}
