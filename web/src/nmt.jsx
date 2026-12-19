import NmtPractice from './NmtPractice.jsx';
import Explain from "./Explain.jsx";
import React, { useEffect, useRef, useState } from "react";
import { pageUrl } from "./state.js";
import { checkAnswers } from "./quiz.jsx";
import { recordMistakes } from "./state.js";

const CORE = ["ukr-mova","algebra","geometry","history-ukraine"];
const SIZES={'ukr-mova':30,algebra:14,geometry:8,'history-ukraine':30,'ukr-lit':30,english:32,biology:30,geography:30,physics:22,chemistry:24};

export function NmtPage({grade,catalog}) {
  const [optional,setOptional]=useState("");
  const [fullMode,setFullMode]=useState(false);
  const [started,setStarted]=useState(false);
  const [questions,setQuestions]=useState([]);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const subjects=catalog["11"]||[];
  const electives=subjects.filter(subject=>!CORE.includes(subject.slug)&&Object.hasOwn(SIZES,subject.slug));
  async function start() {
    if(!optional)return;
    setLoading(true);setError("");
    try {
      const list=await Promise.all(CORE.concat(optional).map(async slug=>{
        const response=await fetch("/data/subjects/11/"+encodeURIComponent(slug)+".json?v=review2");
        if(!response.ok)throw new Error("Не вдалося завантажити теми обраного предмета.");
        const subject=await response.json();
        if(subject.quiz_version!=='review2')throw Error('Під’єднайся до мережі й онови збережені предмети перед тренуванням.');
        return subject;
      }));
      const picked=[];
      list.forEach(subject=>{
        const bank=[];
        (subject.lessons||[]).forEach((lesson,index)=>(lesson.control_work||[]).forEach((question,qindex)=>bank.push({subjectSlug:subject.slug,lessonId:index+1,questionIndex:qindex,question,subjectName:subject.name})));
        const count=fullMode?SIZES[subject.slug]:subject.slug==='algebra'?3:subject.slug==='geometry'?2:5;
        const seen=new Set();
        while(bank.length&&seen.size<count){
          const n=Math.floor(Math.random()*bank.length),entry=bank.splice(n,1)[0];
          const key=entry.question.question+'|'+entry.question.options.slice().sort().join('|');
          if(seen.has(key))continue;
          seen.add(key);picked.push(entry);
        }
        if(seen.size<count)throw Error('Для цього предмета бракує різних запитань.');
      });
      if(picked.length<4)throw new Error("Для цих предметів поки недостатньо запитань.");
      setQuestions(picked);setStarted(true);
    } catch(failure) {setError(failure.message||"Не вдалося підготувати тест.");}
    finally {setLoading(false);}
  }
  if(grade!==11)return <section className="locked-card"><p className="eyebrow">ПІДГОТОВКА ДО НМТ</p><h1>Тренувальний варіант доступний у 11 класі</h1><p>Перейди до 11 класу, щоб відкрити симулятор.</p><a className="button button-primary" href={pageUrl("/",11)}>Перейти до 11 класу →</a></section>;
  return <section className="page-wrap nmt-page"><nav className="crumb"><a href={pageUrl("/",grade)}>Предмети</a><span> / </span><span>Тренувальний НМТ</span></nav>{!started?<><header className="nmt-hero"><p className="eyebrow">ТРЕНУВАЛЬНИЙ ІСПИТ · 11 КЛАС</p><h1>Спробуй формат НМТ у своєму темпі</h1><p>Навчальний варіант бере запитання з тем 11 класу. Це тренування, а не офіційний демонстраційний тест.</p></header><div className="nmt-subject-pick"><div className="rz"><div className="rz-actions"><button aria-pressed={!fullMode} onClick={()=>setFullMode(false)}>Короткий</button><button aria-pressed={fullMode} onClick={()=>setFullMode(true)}>Два етапи</button></div><p>{fullMode?'Спершу українська мова й математика, після перерви — історія України та вибраний предмет. На кожен етап є 120 хвилин.':'20 запитань, до 120 хвилин.'} Завдання з одним варіантом відповіді. <a href="https://testportal.gov.ua/skladnyky-nmt-2026/">Структура НМТ 2026</a></p></div><h2>Обери четвертий предмет</h2><p>Українська мова, математика та історія України вже входять до тренувального набору.</p><label><span>Предмет на вибір</span><select value={optional} onChange={event=>setOptional(event.target.value)}><option value="">Обери предмет…</option>{electives.map(subject=><option value={subject.slug} key={subject.slug}>{subject.name}</option>)}</select></label><button className="button button-primary" disabled={!optional||loading} onClick={start}>{loading?"Готуємо запитання…":fullMode?"Почати · 2 × 120 хв →":"Почати тренування · 120 хв →"}</button>{error&&<p className="quiz-error" role="alert">{error}</p>}</div><NmtPractice/></>:<NmtQuiz fullMode={fullMode} questions={questions} onRestart={()=>{setStarted(false);setQuestions([]);}}/>}</section>;
}

function NmtQuiz({questions,fullMode,onRestart}) {
  const [paused,pause]=useState(false);
  const [stage,setStage]=useState(1);
  const [deadline,resetClock]=useState(()=>Date.now()+7200000);
  const end=fullMode&&stage===1?52:questions.length;
  const pending=useRef(false);
  function advance(){
    timedOut.current=false;pending.current=false;
    resetClock(Date.now()+7200000);setSeconds(7200);setStage(2);setStep(52);pause(false);
  }
  const [step,setStep]=useState(0);
  const [answers,setAnswers]=useState([]);
  const [result,setResult]=useState(null);
  const [seconds,setSeconds]=useState(7200);
  const [submitting,setSubmitting]=useState(false);
  const [error,setError]=useState("");
  const timedOut=useRef(false);
  useEffect(()=>{
    if(result||submitting||paused||timedOut.current)return;
    const timer=window.setInterval(()=>setSeconds(Math.max(0,Math.ceil((deadline-Date.now())/1000))),500);
    return()=>window.clearInterval(timer);
  },[result,submitting,deadline,paused]);
  const time=String(Math.floor(seconds/3600)).padStart(2,"0")+":"+String(Math.floor((seconds%3600)/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
  async function finish(finalAnswers) {
    if(submitting||result)return;
    setSubmitting(true);setError("");
    try {
      const full=questions.map((_,index)=>finalAnswers[index]===undefined?-1:finalAnswers[index]);
      const items=full.map((choiceIndex,index)=>({subjectSlug:questions[index].subjectSlug,lessonId:questions[index].lessonId,questionIndex:questions[index].questionIndex,choiceIndex}));
      const data=await checkAnswers(11,items);
      recordMistakes(11,questions.map(item=>({subjectSlug:item.subjectSlug,lessonId:item.lessonId,questionIndex:item.questionIndex,questionData:item.question})),data);
      setResult(data);
    } catch(failure) {setError(failure.message||"Не вдалося перевірити результат.");}
    finally {setSubmitting(false);}
  }
  useEffect(()=>{
    if(!seconds&&!paused&&!result&&!submitting&&!timedOut.current){
      timedOut.current=true;
      if(fullMode&&stage===1)pause(true);else finish(answers);
    }
  },[seconds,paused,result,submitting,answers,stage]);
  function choose(index) {
    if(!seconds||answers[step]!==undefined||result||submitting||pending.current||Date.now()>=deadline)return;
    const next=answers.slice();next[step]=index;setAnswers(next);
    if(step+1<end)setStep(s=>s+1);
    else if(fullMode&&stage===1)pause(true);
    else {pending.current=true;timedOut.current=true;finish(next)}
  }
  if(paused)return <section className="rz rz-box"><h2>Перший етап завершено</h2><p>Зроби перерву. Далі — історія України та обраний предмет. Відлік наступних 120 хвилин почнеться після натискання кнопки. Не закривай вкладку.</p><button onClick={advance}>Почати другий етап →</button></section>;
  if(result)return <div className="nmt-result"><p className="eyebrow">ТРЕНУВАЛЬНИЙ ВАРІАНТ ЗАВЕРШЕНО</p><h2>Твій результат · {result.score} із {result.total}</h2><p>Помилки показані нижче. Це підказка, які теми повторити, а не прогноз офіційного бала НМТ.</p><div className="answer-review">{result.review.map((item,index)=>!item.correct&&<article key={index}><strong>{index+1}. {questions[index].question.question}</strong><small>{questions[index].subjectName}</small><span>Твоя відповідь: {answers[index]===undefined?"Без відповіді":questions[index].question.options[answers[index]]}</span><span>Виправлення: {questions[index].question.options[item.correctOption]}</span><Explain grade={11} question={questions[index].question.question} choice={questions[index].question.options[answers[index]]} correct={questions[index].question.options[item.correctOption]}/></article>)}</div><button className="button button-primary" onClick={onRestart}>Завершити й обрати предмет знову</button></div>;
  const current=questions[step];
  if(!current)return <div className="locked-card"><h2>Не вдалося зібрати запитання.</h2><button className="button" onClick={onRestart}>Назад</button></div>;
  return <div className="nmt-test"><header><div><p className="eyebrow">ЗАПИТАННЯ {step+1} З {questions.length} · {current.subjectName}</p><h2>{fullMode?'Етап '+stage+' з 2':'Тренувальний варіант'}</h2></div><div className={"exam-clock "+(seconds<600?"clock-warning":"")} aria-label="Час, що залишився">◷ {time}</div></header><div className="quiz-progress"><span style={{width:((step+1)/questions.length*100)+"%"}}/></div><fieldset key={step} className="quiz-question" disabled={answers[step]!==undefined}><legend>{current.question.question}</legend><div className="quiz-options">{current.question.options.map((option,index)=><label className={answers[step]===index?"selected":""} key={index}><input type="radio" name={"nmt-answer-"+step} key={step} checked={answers[step]===index} onChange={()=>choose(index)}/><span>{option}</span></label>)}</div></fieldset>{submitting&&<p className="quiz-wait">Перевіряємо результат…</p>}{error&&<div className="quiz-error" role="alert"><p>{error}</p><button className="button button-small" onClick={()=>finish(answers)}>Повторити перевірку</button></div>}</div>;
}
