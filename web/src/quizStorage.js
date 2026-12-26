import {readMistakes,topicKey} from './state.js';

const drafts='rz:quiz-drafts:1',reviews='rz:practice:1';
function read(key){
 try{
  const list=JSON.parse(localStorage.getItem(key));
  return Array.isArray(list)?list:[];
 }catch{return []}
}
function write(key,list){
 try{localStorage.setItem(key,JSON.stringify(list));return true}catch{return false}
}
export function pendingTests(){
 return read(drafts).filter(t=>t&&Number.isInteger(t.grade)&&/^[a-z0-9-]+$/.test(t.slug)
  &&Number.isInteger(t.lessonId)&&Array.isArray(t.answers)&&typeof t.title==='string'&&t.total>=t.answers.length);
}
export function signature(questions){
 return JSON.stringify(questions.map(q=>[q.question,q.options]));
}
export function loadDraft(key,version,questions){
 const draft=pendingTests().find(d=>d.key===key);
 if(!draft)return null;
 if(draft.version!==version||draft.signature!==signature(questions)
   ||draft.total!==questions.length||!draft.answers.every((n,i)=>Number.isInteger(n)&&n>=0&&n<questions[i].options.length))
  return {invalid:true};
 return draft;
}
export function saveDraft(test){
 return write(drafts,[test,...pendingTests().filter(d=>d.key!==test.key)]);
}
export function clearDraft(key,stamp){
 return write(drafts,pendingTests().filter(d=>d.key!==key||d.stamp!==stamp));
}
// Only keep questions the learner actually answered and the server already checked.
export function rememberReview({grade,slug,lessonId,title,questions,review,rule}){
 const lesson=topicKey(grade,slug,lessonId);
 const batch=questions.map((q,i)=>({
  grade,lesson,subjectSlug:slug,lessonId,title,id:lesson+':'+i,question:q.question,
  options:q.options,correctIndex:review[i].correctOption,explanation:review[i].explanation||rule||''
 }));
 return write(reviews,[...batch,...read(reviews).filter(row=>row?.lesson!==lesson)].slice(0,120));
}
export function practiceItems(grade){
 const mistakes=readMistakes().filter(row=>row?.grade===grade);
 const missed=new Set(mistakes.map(row=>row.id));
 const items=new Map();
 for(const row of [...read(reviews),...mistakes]){
  if(row?.grade!==grade||items.has(row.id)||typeof row.question!=='string'||!Array.isArray(row.options)
   ||typeof row.subjectSlug!=='string'||!row.options.every(v=>typeof v==='string')||!Number.isInteger(row.correctIndex)||!row.options[row.correctIndex])continue;
  items.set(row.id,{...row,explanation:typeof row.explanation==='string'?row.explanation:'',missed:missed.has(row.id)});
 }
 return [...items.values()];
}
