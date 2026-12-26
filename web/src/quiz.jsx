import {lessonQuestions} from './lessonChoices.js';
import {useOptionText} from './OptionText.jsx';
import {studyToday} from './streak.js';
import {useOnline} from "./Offline.jsx";
import Explain from "./Explain.jsx";
import {loadDraft,clearDraft,saveDraft,signature,rememberReview} from "./quizStorage.js";
import React, { useEffect,useRef,useState } from "react";
import { pageUrl, PROGRESS_KEY, readProgress, recordMistakes, topicKey } from "./state.js";

async function checkAnswers(grade, items, version="review2") {
  const response = await fetch("/api/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grade, items, version }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Не вдалося перевірити відповіді.");
  return data;
}

export { checkAnswers };

function Choices({options,step,selected,choose}){
  const {group,render}=useOptionText(options);
  return <div ref={group} className="quiz-options">{options.map((option,index)=>
    <label className={selected===index?'selected':''} key={index}>
      <input type="radio" name={'quiz-'+step} checked={selected===index} onChange={()=>choose(index)}/>
      {render(index)}
    </label>)}</div>;
}

export default function QuizCard({ version, grade, slug, lessonId, questions:raw, title, rule }) {
  const questions=React.useMemo(()=>lessonQuestions(raw),[raw]);
  const online=useOnline();
  const id=topicKey(grade,slug,lessonId);
  const [draft]=useState(()=>loadDraft(id,version,questions,raw));
  const [answers,setAnswers]=useState(()=>draft?.answers||[]);
  const [step,setStep]=useState(()=>answers.length);
  const [notice,notify]=useState(draft?.invalid?'Запитання змінилися. Почни тест заново.':draft?'Попередні відповіді відновлено.':'');
  const stamp=useRef(draft?.stamp),busy=useRef(false),[stored,mark]=useState(!!draft?.answers);
  const hadDisconnect=useRef(!online);
  useEffect(()=>{if(!online){hadDisconnect.current=true;setError("")}},[online]);
  const complete=questions.length>0&&step===questions.length;
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // A finished draft is checked only in its lesson. A network failure leaves a manual retry.
  useEffect(()=>{
    if(online&&complete&&!result&&!error&&!busy.current)finish(answers);
  },[online,complete]);
  useEffect(()=>{
    if(answers.length<=step)return;
    const timer=setTimeout(()=>setStep(answers.length),300);
    return ()=>clearTimeout(timer);
  },[answers,step]);
  if (!questions.length) return <aside className="quiz-card"><p className="eyebrow">ПЕРЕВІР СЕБЕ</p><h2>Тест скоро з’явиться</h2><p>Поки що повтори пояснення й приклад цієї теми.</p></aside>;

  async function finish(finalAnswers) {
    if (busy.current||result||!online) return;
    busy.current=true;
    setSubmitting(true); setError("");
    const items = finalAnswers.map((choiceIndex, index) => ({ subjectSlug: slug, lessonId, questionIndex: questions[index].sourceIndex, choiceIndex: Number(choiceIndex) }));
    try {
      if(draft?.answers||hadDisconnect.current){
        const response=await fetch('/data/subjects/'+grade+'/'+slug+'.json?v=review2',{cache:'no-store'});
        if(!response.ok)throw Error('Не вдалося оновити запитання. Повтори перевірку пізніше.');
        const book=await response.json(),fresh=book.lessons?.[lessonId-1]?.control_work;
        if(!fresh||book.quiz_version!==version||signature(fresh)!==signature(raw)){
          throw Error('Запитання змінилися. Онови сторінку й пройди новий тест.');
        }
      }
      const data = await checkAnswers(grade, items, version);
      setResult(data);
      clearDraft(id,stamp.current);
      if(!rememberReview({grade,slug,lessonId,title,rule,questions,review:data.review}))
        notify('Не вдалося зберегти запитання для тренування.');
      else notify('');
      recordMistakes(grade, questions.map((questionData, questionIndex) => ({ subjectSlug: slug, lessonId, questionIndex:questionData.sourceIndex, chosenIndex:finalAnswers[questionIndex], questionData })), data);
      if (data.passed) { try {
        studyToday();
        const progress = readProgress();
        const key = topicKey(grade, slug, lessonId), previous = progress[key];
        if (!previous?.passed || previous.score * data.total <= data.score * previous.total) {
          progress[key] = { passed: true, score: data.score, total: data.total, at: Date.now() };
        }
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
        window.dispatchEvent(new Event("rozumnyk-progress"));
      }catch{notify('Результат отримано, але не вдалося зберегти поступ на цьому пристрої.')} }
    } catch (failure) {
      if(!navigator.onLine)return;
      setError(failure instanceof TypeError?"З’єднання перервалося. Спробуй перевірити тест ще раз.":failure.message || "З’єднання перервалося. Спробуй перевірити тест ще раз.");
    } finally {
      busy.current=false;setSubmitting(false);
    }
  }

  function choose(index) {
    if (result || submitting || answers[step] !== undefined) return;
    const updated = answers.slice(); updated[step] = index; setAnswers(updated);
    stamp.current=Date.now();
    const saved=saveDraft({key:id,grade,slug,lessonId,title:title||'Тема '+lessonId,version,stamp:stamp.current,
      answers:updated,signature:signature(questions),total:questions.length});
    mark(saved);
    notify(saved?'':'Браузер не зберіг відповіді. Залиш сторінку відкритою до перевірки.');
  }

  function retry() { clearDraft(id,stamp.current);mark(false);notify("");setStep(0); setAnswers([]); setResult(null); setError(""); }

  return <aside id="quiz" tabIndex={-1} className="quiz-card" aria-live="polite">
    <p className="eyebrow">{questions.length<=3?"КОРОТКА ПЕРЕВІРКА":"КОНТРОЛЬНА"} · {questions.length} {questions.length<5?"ЗАПИТАННЯ":"ЗАПИТАНЬ"}</p>
    <h2>{result ? "Твій результат" : "Перевір, що запам’яталося"}</h2>
    {notice&&<p role="status">{notice}</p>}
    {!online&&!result&&<p role="status">{stored?'Відповіді збережено на пристрої. ':''}Можна відповідати без інтернету. Перевірка почнеться, коли ця тема буде відкрита з інтернетом.</p>}
    {!result && <>
      <p className="quiz-intro">Для проходження потрібно {Math.ceil(questions.length*(grade>=8?.75:.8))} з {questions.length}. Після вибору відповіді відкриється наступне запитання.</p>
      <div className="quiz-steps" aria-hidden="true">{questions.map((q,n)=><i key={n} className={n<step?'answered':n===step?'current':''}/>)}</div>
      <p className="quiz-count">Запитання {Math.min(step+1,questions.length)} з {questions.length}</p>
      {complete&&!submitting ? <div className="quiz-pending"><strong>Усі відповіді готові</strong><p>{error?"Очікуємо на повторну перевірку.":"Очікуємо на з’єднання…"}</p><a href={pageUrl("/offline",grade)+"#practice"}>Мої тести й тренування →</a></div> : submitting ? <div className="quiz-wait"><span className="pulse-dot"/>Перевіряємо відповіді…</div> : <fieldset key={step} className="quiz-question" disabled={answers[step]!==undefined}><legend>{questions[step]?.question}</legend><Choices options={questions[step].options} step={step} selected={answers[step]} choose={choose}/></fieldset>}
    </>}
    {error && <div className="quiz-error" role="alert"><p>{error}</p><button className="button button-small" disabled={!online} onClick={()=>finish(answers)}>Перевірити ще раз</button></div>}
    {result && <div className="quiz-result"><a className="button button-outline" href={pageUrl("/offline",grade)+"#practice"}>Тренування без інтернету →</a><a className="button button-outline" href={pageUrl('/mentor',grade)}>План повторення з наставником →</a><div className={"score-medallion "+(result.passed?"score-pass":"score-try")}><strong>{result.score}</strong><span>з {result.total}</span></div><p>{result.passed?"Чудово! Наступна тема вже відкрита.":"Потрібно щонайменше "+result.required+" правильних відповідей. Переглянь пояснення й спробуй ще раз."}</p><div className="answer-review">{result.review.map((item,index)=>!item.correct&&<article key={index}><strong>{index+1}. {questions[index]?.question}</strong><span>Твоя відповідь — {questions[index]?.options?.[answers[index]]}</span><span>Правильна відповідь: {questions[index]?.options?.[item.correctOption]}</span>{item.explanation && <p className="answer-explanation">{item.explanation}</p>}<Explain grade={grade} question={questions[index]?.question} choice={questions[index]?.options?.[answers[index]]} correct={questions[index]?.options?.[item.correctOption]}/></article>)}</div>{result.passed?<a className="button button-primary" href={pageUrl("/subject/"+slug,grade)}>Повернутися до тем →</a>:<button className="button button-primary" onClick={retry}>Пройти тест ще раз ↺</button>}</div>}
  </aside>;
}
