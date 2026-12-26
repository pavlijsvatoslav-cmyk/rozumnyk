import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lessonQuestions,optionKey,differences} from '../web/src/lessonChoices.js';
import {loadDraft,saveDraft,signature} from '../web/src/quizStorage.js';
const sample=[
 {question:'A',options:['Na','NA','nA']},
 {question:'B',options:['Під\u00a0час','Під час','Підчас']},
 {question:'C',options:['NA','nA','Na']},
 {question:'D',options:['По українськи','По-українськи','Поукраїнськи']},
 {question:'E',options:['О\u200bдин','Один','Два']}
];
assert.deepEqual(lessonQuestions(sample).map(q=>q.sourceIndex),[0,3]);
const pair=differences(['Інший вислів','У цьому прикладі маємо дві основи','У цьому прикладі маємо три основи']);
assert.equal(pair[0],null);
assert.equal(pair[1][1],'дві');assert.equal(pair[2][1],'три');
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
saveDraft({key:'sample',grade:9,slug:'physics',lessonId:1,title:'sample',total:sample.length,
 signature:signature(sample),version:'review2',answers:[0,1,1,2]});
assert.deepEqual(loadDraft('sample','review2',lessonQuestions(sample),sample).answers,[0,2]);
const json=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const root='dist/data/subjects',bank=json('functions/data/answers.json');
let lessons=0,rawCount=0,displayed=0,affected=0;
for(const grade of fs.readdirSync(root)){
 for(const file of fs.readdirSync(root+'/'+grade)){
  const book=json(root+'/'+grade+'/'+file);
  book.lessons.forEach((lesson,index)=>{
   const raw=lesson.control_work,questions=lessonQuestions(raw);
   lessons++;rawCount+=raw.length;displayed+=questions.length;
   if(questions.length!==raw.length)affected++;
   const seen=new Set();
   assert(questions.length>=2,grade+' '+file+' '+index);
   for(const q of questions){
    const labels=q.options.map(optionKey),set=JSON.stringify([...labels].sort());
    assert.equal(labels.length,new Set(labels).size);
    assert(!seen.has(set));seen.add(set);
    const correct=bank[grade][book.slug][index].control[q.sourceIndex];
    assert(q.options[correct]);assert.equal(q.options[correct],raw[q.sourceIndex].options[correct]);
    const parts=differences(q.options);
    parts.forEach((row,i)=>{if(row)assert.equal(row.join(''),q.options[i])});
   }
  });
 }
}
console.log({lessons,rawCount,displayed,affected,removed:rawCount-displayed});
