import CourseArt,{courseTone,CourseProgress} from './CourseArt.jsx';
import DetailIcon from './DetailIcon.jsx';
import React, { useEffect, useState } from "react";
import { CareersPage } from "./careers.jsx";
import {physicsCourse,modelForLesson,modelsFor} from './physics.js';
const Physics=React.lazy(()=>import('./Physics.jsx'));
function PhysicsLink({grade}){
 return <p><a className="button button-primary" href={pageUrl('/physics-lab',grade)}>Фізика у 3D · {grade} клас · {modelsFor(grade).length} моделей →</a></p>;
}
const Simulator=React.lazy(()=>import('./nmt.jsx').then(module=>({default:module.NmtPage})));
function NmtPage(props){
  return <React.Suspense fallback={<p role="status">Завантажуємо завдання…</p>}><Simulator {...props}/></React.Suspense>
}
import Finder from './Finder.jsx';
import NextLessons from './NextLessons.jsx';
import {SaveSubject} from './Offline.jsx';
import {StudyMenu,LessonTools,Dashboard} from './Study.jsx';
import {TopicMap} from './Explore.jsx';
import Practice from './Practice.jsx';
import QuizCard from "./quiz.jsx";
import './learning-motion.css';
const LessonLab=React.lazy(()=>import('./LessonLab.jsx'));
const Workbook=React.lazy(()=>import('./Workbook.jsx'));
import LessonNotes from "./LessonNotes.jsx";
import LessonDrawing from "./LessonDrawing.jsx";
import Explain from "./Explain.jsx";
import LessonTutor from "./LessonTutor.jsx";
import Seasons from "./Seasons.jsx";
import { MISTAKES_KEY, pageUrl, PROGRESS_KEY, readMistakes, readNotes, readProgress, topicKey } from "./state.js";


function lightCard(event){
  if(event.pointerType!=='mouse'||!matchMedia('(prefers-reduced-motion:no-preference)').matches)return;
  const card=event.currentTarget,rect=card.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;
  card.style.setProperty('--shine-x',Math.round(x*100)+'%');
  card.style.setProperty('--shine-y',Math.round(y*100)+'%');
  card.style.setProperty('--card-x',(2-4*y).toFixed(2)+'deg');
  card.style.setProperty('--card-y',(6*x-3).toFixed(2)+'deg');
}

export function HomePage({ grade, catalog, progressTick, english }) {
  const subjects = catalog[String(grade)] || [];
  const progress = readProgress();
  const completed = Object.entries(progress).filter(([key, item]) => key.startsWith(grade + ":") && item && item.passed).length;
  const total = subjects.reduce((sum, subject) => sum + subject.lesson_count, 0);
  return <>
    <Seasons>
      <div className="hero-copy"><p className="eyebrow">ТВОЄ НАВЧАННЯ · ТВОЄ ВІДКРИТТЯ</p><h1>Зрозуміло.<br/><em>Крок за кроком.</em></h1><p className="hero-intro">Предмети, теми, приклади й тести для учнів 5–11 класів. Обирай напрям і вчися у своєму темпі.</p><div className="hero-actions"><a className="button button-primary" href="#subjects">Почати навчання <DetailIcon name="right"/></a><a className="button button-outline" href={pageUrl("/universe",grade)}>{english?'My universe':'Мій всесвіт'} ✦</a>{grade === 11 && <a className="button button-outline" href={pageUrl("/nmt/simulation", grade)}>Тренувальний НМТ ↗</a>}</div><div className="hero-stats"><div><DetailIcon name="stack"/><strong>{subjects.length}</strong><span>предметів у {grade} класі</span></div><div><DetailIcon name="book"/><strong>{total.toLocaleString("uk")}</strong><span>тем для відкриття</span></div><div><DetailIcon name="cup"/><strong>{completed}</strong><span>вже пройдено</span></div></div></div>
    </Seasons>
    {grade === 11 && <NmtBanner grade={grade} subjects={subjects}/>}
    <nav className="study-doors" aria-label={english?'Explore':'Навчання на практиці'}>
     {[
      ['/offline','На телефон','Install app','Уроки без інтернету','Study offline','M18 6h24q4 0 4 4v40q0 4-4 4H18q-4 0-4-4V10q0-4 4-4M26 47h8M30 15v21m-9-9 9 9 9-9'],
      ['/expeditions','3D-екскурсії','3D tours','Від атома до галактики','From atoms to galaxies','M48 30a18 18 0 1 1-36 0 18 18 0 1 1 36 0M12 28C-22 65 87 17 47 19M49 4v9m-4-5h8'],
      ['/simulators','Симулятори професій','Career simulators','Спробуй 6 професій','Try 6 careers','M6 18h48v33H6zM21 18V9h18v9M6 27l20 7m8 0 20-7M26 30h8v8h-8z']
     ].map(([url,uk,en,sub,subEn,d])=><a key={url} href={pageUrl(url,grade)}><svg viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg><span>{english?en:uk}<small>{english?subEn:sub}</small></span><b aria-hidden="true">→</b></a>)}
    </nav>
    <NextLessons grade={grade} subjects={subjects}/><StudyMenu grade={grade}/>
    <section className="facts-section"><div className="section-heading"><div><p className="eyebrow">НЕОЧІКУВАНО, АЛЕ ПРАВДА</p><h2>Світ цікавіший, ніж здається</h2></div><p>Факти, після яких хочеться запитати: «А чому так?»</p></div><div className="facts-grid"><Fact icon="☀️" tag="КОСМОС" title="Світло теж має час у дорозі" text="Промінь від Сонця летить до Землі приблизно 8 хвилин. Ми бачимо Сонце таким, яким воно було кілька хвилин тому."/><Fact icon="🌊" tag="ОКЕАН" title="Морська сіль — величезний запас" text="Якби сіль з океанів рівномірно розсипати по суші, утворився б шар завтовшки з десятки поверхів."/><Fact icon="📜" tag="ІСТОРІЯ" title="Документ Пилипа Орлика мав дві версії" text="У 1710 році уклали документ із 16 статей. Він мав українську й латинську версії та з’явився в еміграції."/></div></section>
    <section id="subjects" className="subjects-section"><Finder {...{grade,catalog,progress,english}}>{visibleSubjects=><div className="subject-grid">{visibleSubjects.map((subject,index)=>{const count=Object.entries(progress).filter(([key,item])=>key.startsWith(grade+":"+subject.slug+":")&&item&&item.passed).length;return <a className="subject-card" onPointerMove={lightCard} style={{"--card-index":index,...courseTone(subject.slug)}} key={subject.slug} href={pageUrl("/subject/"+subject.slug,grade)}><CourseArt slug={subject.slug}/><p className="subject-area">{subject.area||"НАВЧАЛЬНИЙ ПРЕДМЕТ"}</p><h3>{subject.name}</h3><p className="subject-description">{subject.description}</p>{grade===11&&subject.nmt_role&&<span className="nmt-tag">НМТ · {subject.nmt_role}</span>}<div className="subject-meta"><CourseProgress done={count} total={subject.lesson_count}/><span className="card-arrow"><DetailIcon name="arrow"/></span></div></a>;})}</div>}</Finder></section>
    <section className="discover-row"><a href={pageUrl("/career-guide",grade)}><span>✦</span><div><small>ПРОФОРІЄНТАЦІЯ</small><strong>Знайди напрям, який відгукується</strong></div><b>→</b></a><a href={pageUrl("/progress",grade)}><span>↗</span><div><small>ТВОЇ ДОСЯГНЕННЯ</small><strong>Подивись, скільки вже пройдено</strong></div><b>→</b></a></section>
  </>;
}

function Fact({icon,tag,title,text}) { return <article className="fact-card"><p className="fact-tag"><span>{icon}</span>{tag}</p><h3>{title}</h3><p>{text}</p></article>; }

function NmtBanner({grade,subjects}) {
  const required=[["ukr-mova","Українська мова"],["algebra","Математика"],["history-ukraine","Історія України"]];
  return <section className="nmt-banner"><p className="eyebrow">ПІДГОТОВКА ДО НМТ</p><h2>Три основи — впевненіший старт</h2><p>Обов’язкові предмети з поясненнями та тренувальним іспитом.</p><div className="nmt-links">{required.map(([slug,name])=>subjects.some(s=>s.slug===slug)&&<a key={slug} href={pageUrl("/subject/"+slug,grade)}><strong>{name}</strong><span>Теми й приклади →</span></a>)}<a href={pageUrl("/nmt/simulation",grade)}><strong>Предмет на вибір</strong><span>Тренувальний НМТ · 120 хв →</span></a></div></section>;
}

function useSubject(grade,slug) {
  const [subject,setSubject]=useState(null); const [error,setError]=useState(false);
  useEffect(()=>{let alive=true;setSubject(null);setError(false);fetch("/data/subjects/"+grade+"/"+encodeURIComponent(slug)+".json?v=review2").then(r=>{if(!r.ok)throw new Error("subject");return r.json();}).then(data=>{if(alive)setSubject(data);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;};},[grade,slug]);
  return {subject,error};
}

function Crumb({grade,label,slug}) { return <nav className="crumb" aria-label="Навігаційний шлях"><a href={pageUrl("/",grade)+'#subjects'}>Предмети</a><span aria-hidden="true"> › </span>{slug?<><a href={pageUrl("/subject/"+slug,grade)}>{label}</a></>:<span>{label}</span>}</nav>; }

export function SubjectPage({grade,slug,progressTick}) {
  const {subject,error}=useSubject(grade,slug); const [shown,setShown]=useState(50); const progress=readProgress();
  if(error)return <section className="loading-card" role="alert"><h2>Не вдалося відкрити матеріал</h2><button className="button" onClick={()=>location.reload()}>Спробувати ще раз</button> <a href={pageUrl('/',grade)+'#subjects'}>До предметів</a></section>; if(!subject)return <LoadingState/>;
  const lessons = subject.lessons || [];
  const passed = id => Boolean(progress[topicKey(grade, slug, id)]?.passed);
  const start = lessons.findIndex(lesson => lesson.collection_start);
  const newRoute = start < 0 ? [] : lessons.slice(start);
  const firstUnfinished = newRoute.findIndex((_, index) => !passed(start + index + 1));
  const resume = start + 1 + Math.max(0, firstUnfinished);
  const complete = lessons.filter((_, index) => passed(index + 1)).length;
  return <section className="page-wrap course-page" style={courseTone(slug)}><Crumb grade={grade} label={subject.name}/><header className="subject-hero"><CourseArt slug={slug}/><div className="course-title"><p className="eyebrow">{subject.area}</p><h1>{subject.name}</h1><p>{subject.description}</p>{subject.nmt_role&&<span className="nmt-tag">НМТ · {subject.nmt_role}</span>}</div><CourseProgress done={complete} total={lessons.length}/></header>{subject.nmt_role&&<p className="callout">Теми допомагають повторити знання. Це тренування; звіряй формат свого року з матеріалами УЦОЯО.</p>}{physicsCourse(grade,slug)&&<PhysicsLink grade={grade}/>}<SaveSubject grade={grade} slug={slug}/><TopicMap {...{lessons,grade,slug,passed}}/>{newRoute.length > 0 && <aside className="callout"><h2>Практикум НУШ · {newRoute.length} теми</h2><p>Почни окремий маршрут із прикладами та короткими тестами.</p>{grade===9 && subject.reference_book && <p>Орієнтир для тем: {subject.reference_book}. Пояснення та вправи створені для «Розумника».</p>}<a className="button button-primary" href={pageUrl("/lesson/"+slug+"/"+resume,grade)}>{firstUnfinished === -1 ? "Повторити практикум" : "Відкрити тему"} · {lessons[resume-1].title}</a></aside>}<div className="section-heading topic-heading"><div><p className="eyebrow">ТВОЯ НАВЧАЛЬНА МАНДРІВКА · {grade} КЛАС</p><h2>Теми й уроки</h2></div><p><strong>{complete}</strong> / {lessons.length.toLocaleString("uk")} тем пройдено</p></div><div className="route-progress"><span style={{width:(lessons.length?complete/lessons.length*100:0)+"%"}}/></div><p className="route-hint">Теми відкриваються по черзі. Пройди контрольну, щоб відкрити наступну.</p><div className="lesson-route">{lessons.slice(0,shown).map((lesson,index)=>{const id=index+1;const state=progress[topicKey(grade,slug,id)];const done=Boolean(state&&state.passed);const open=id===1 || lesson.collection_start || done || passed(id-1);return <a className={"topic-row "+(done?"is-done ":"")+(open?"is-open":"is-locked")} key={id} href={open?pageUrl("/lesson/"+slug+"/"+id,grade):undefined} aria-disabled={!open}><span className="topic-number">{String(id).padStart(2,"0")}</span><span className="topic-row-copy"><strong>{lesson.title}</strong><small>{done?"Пройдено · "+state.score+"/"+state.total:open?"Пояснення · приклад · вправа · тест":"Спершу пройди попередню тему"}</small></span><span className="topic-state">{done?"✓":open?"→":"🔒"}</span></a>;})}</div>{shown<lessons.length&&<button className="button button-outline load-more" onClick={()=>setShown((n)=>Math.min(n+50,lessons.length))}>Показати ще теми</button>}<p className="page-footnote">Прогрес зберігається у сховищі цього браузера на цьому пристрої.</p></section>;
}

export function LessonPage({grade,slug,lessonId}) {
  const {subject,error}=useSubject(grade,slug); const progress=readProgress();
  if(error)return <section className="loading-card" role="alert"><h2>Не вдалося відкрити матеріал</h2><button className="button" onClick={()=>location.reload()}>Спробувати ще раз</button> <a href={pageUrl('/',grade)+'#subjects'}>До предметів</a></section>;if(!subject)return <LoadingState/>;
  const lesson=subject.lessons&&subject.lessons[lessonId-1]; if(!lesson)return <section className="loading-card"><h1>Тему не знайдено</h1><a className="button" href={pageUrl("/subject/"+slug,grade)}>До всіх тем</a></section>;
  const model=physicsCourse(grade,slug)&&modelForLesson(grade,lesson);
  const previous=progress[topicKey(grade,slug,lessonId-1)];
  if(lessonId>1&&!lesson.collection_start&&!previous?.passed&&!progress[topicKey(grade,slug,lessonId)]?.passed)return <section className="locked-card"><p className="eyebrow">НАВЧАЛЬНИЙ МАРШРУТ</p><h1>Спершу пройди попередню тему</h1><p>Після контрольної наступна тема відкриється автоматично.</p><a className="button" href={pageUrl("/subject/"+slug,grade)}>Повернутися до маршруту</a></section>;
  return <section className="page-wrap lesson-page" style={courseTone(slug)}><Crumb grade={grade} label={subject.name} slug={slug}/><header className="lesson-heading"><CourseArt slug={slug}/><p className="eyebrow">{subject.name} · ТЕМА {String(lessonId).padStart(2,"0")} / {subject.lessons.length}</p><h1>{lesson.topic_heading || lesson.title}</h1>{!lesson.interactive&&!lesson.worked&&<p>{subject.description}</p>}{lesson.control_work?.length>0&&<a className="jump-quiz" href="#quiz">До тесту <span aria-hidden="true">↓</span></a>}</header><LessonTools {...{grade,slug,lessonId,lesson,subject}}/>{!lesson.interactive && !lesson.worked && !lesson.illustration && !lesson.diagram && <LearningVisual subject={subject}/>}{model?<React.Suspense fallback={<p role="status">Завантажуємо 3D-дослід…</p>}><Physics grade={grade} model={model}/></React.Suspense>:slug==='physics'&&<PhysicsLink grade={grade}/>}<div className="lesson-columns"><article className="lesson-theory"><section className="lesson-block">{lesson.interactive?<h2>{lesson.focus}</h2>:lesson.worked?<h2>Пояснення</h2>:<><p className="eyebrow">ПОЯСНЕННЯ</p><h2>Розберімося</h2></>}<p>{lesson.explain}</p></section>{lesson.interactive&&<React.Suspense fallback={<p>Завантажуємо схему…</p>}><LessonLab key={lesson.title} id={lesson.interactive}/></React.Suspense>}{lesson.worked&&<React.Suspense fallback={<p role="status">Завантажуємо розбір…</p>}><Workbook key={lesson.title} lesson={lesson}/></React.Suspense>}{lesson.illustration && <LessonDrawing lesson={lesson}/>}{lesson.curiosity&&<aside className="curiosity-card"><span>✦</span><div><small>ЦІКАВИЙ ФАКТ</small><p>{lesson.curiosity}</p></div></aside>}{lesson.study_guide&&lesson.study_guide.length>0&&(lesson.worked?<details className="wb-guide"><summary>Короткий конспект</summary><ul className="study-guide">{lesson.study_guide.map((item,index)=><li key={index}>{displayText(item)}</li>)}</ul></details>:<section className="lesson-block"><p className="eyebrow">ЗАПАМ’ЯТАЙ</p><h2>Короткий конспект</h2><ul className="study-guide">{lesson.study_guide.map((item,index)=><li key={index}>{displayText(item)}</li>)}</ul></section>)}{!lesson.worked&&<section className="example-card"><p className="eyebrow">ПРИКЛАД</p><h2>Подивись, як це працює</h2><p>{lesson.example}</p></section>}<section className="practice-card"><p className="eyebrow">СПРОБУЙ САМ / САМА</p><h2>Твоя вправа</h2><p>{lesson.task}</p>{lesson.solution&&<details><summary>Звірити відповідь</summary><p>{lesson.solution}</p></details>}</section><LessonNotes grade={grade} slug={slug} lessonId={lessonId}/><LessonTutor key={grade+":"+slug+":"+lessonId} grade={grade} slug={slug} lessonId={lessonId} lessonTitle={lesson.title}/></article><QuizCard key={topicKey(grade,slug,lessonId)} title={lesson.topic_heading||lesson.title} rule={lesson.rule||lesson.explain} version={subject.quiz_version||'review1'} grade={grade} slug={slug} lessonId={lessonId} questions={lesson.control_work||[]}/></div><div className="lesson-bottom-nav"><a className="button button-outline" href={pageUrl("/subject/"+slug,grade)}>← Усі теми</a>{lessonId<subject.lessons.length&&(progress[topicKey(grade,slug,lessonId)]?.passed||subject.lessons[lessonId].collection_start?<a className="button button-primary" href={pageUrl("/lesson/"+slug+"/"+(lessonId+1),grade)}>Наступна тема →</a>:<a href="#quiz" className="button button-primary">Пройти тест, щоб продовжити ↑</a>)}</div></section>;
}

function displayText(value){if(value==null)return "";if(typeof value==="string"||typeof value==="number")return String(value);if(Array.isArray(value))return value.map(displayText).join(" · ");if(typeof value==="object")return Object.values(value).map(displayText).join(" · ");return "";}

function LearningVisual({subject}) {
  const key=(subject.name+" "+subject.area).toLocaleLowerCase("uk");
  if(key.includes("алгеб")||key.includes("математ")||key.includes("функц"))return <div className="visual-card graph-visual"><div><p className="eyebrow">ВІЗУАЛЬНА ПІДКАЗКА</p><h2>Побач закономірність</h2><p>Графік показує, як змінюється одна величина, коли змінюється інша.</p></div><svg viewBox="0 0 420 210" role="img" aria-label="Координатна площина з графіком функції"><path className="grid-line" d="M36 20v165M91 20v165M146 20v165M201 20v165M256 20v165M311 20v165M366 20v165M26 40h370M26 75h370M26 110h370M26 145h370M26 180h370"/><path className="axis-line" d="M26 110h370M201 185V20"/><path className="graph-line" d="M42 171C90 156 122 140 160 122S221 91 254 71 318 40 380 27"/><circle className="graph-dot" cx="256" cy="71" r="6"/></svg></div>;
  if(key.includes("геометр"))return <div className="visual-card geometry-visual"><div><p className="eyebrow">ВІЗУАЛЬНА ПІДКАЗКА</p><h2>Форма розповідає</h2><p>Познач відомі сторони, кути або вершини — так правило легше застосувати.</p></div><svg viewBox="0 0 420 210" role="img" aria-label="Трикутник зі сторонами та висотою"><path className="geo-shape" d="M82 170L200 30l140 140z"/><path className="geo-height" d="M200 30v140"/><text x="128" y="115">a</text><text x="270" y="115">b</text><text x="206" y="185">c</text></svg></div>;
  if(key.includes("фізик")||key.includes("хім"))return <div className="visual-card science-visual"><div><p className="eyebrow">ВІЗУАЛЬНА ПІДКАЗКА</p><h2>Модель допомагає думати</h2><p>Спостерігай за умовами й шукай зв’язок між причиною та результатом.</p></div><div className="molecule" role="img" aria-label="Модель взаємодії частинок"><span className="mol-node mol-a">●</span><span className="mol-node mol-b">●</span><span className="mol-node mol-c">●</span><i className="mol-link mol-l1"/><i className="mol-link mol-l2"/><i className="mol-link mol-l3"/></div></div>;
  return <div className="visual-card idea-visual"><div><p className="eyebrow">ВІЗУАЛЬНА ПІДКАЗКА</p><h2>Знайди головне</h2><p>Виділи поняття, приклад і висновок — вони допоможуть пояснити тему своїми словами.</p></div><div className="idea-stack" aria-hidden="true"><span>ПОНЯТТЯ</span><i>↓</i><span>ПРИКЛАД</span><i>↓</i><span>ВИСНОВОК</span></div></div>;
}

function LoadingState(){return <section className="loading-card" role="status"><span className="loading-star">✦</span><h1>Відкриваємо навчальний матеріал</h1><p>Це може зайняти мить.</p></section>;}

export function ProgressPage({grade,catalog}) {
  const progress=readProgress();
  const subjects=catalog[String(grade)]||[];
  const total=subjects.reduce((n,s)=>n+s.lesson_count,0);
  const done=Object.entries(progress).filter(([key,value])=>key.startsWith(grade+":")&&value&&value.passed).length;
  const notes=Object.entries(readNotes()).map(([key,value])=>{const [savedGrade,slug,id]=key.split(":");return {key,value,grade:Number(savedGrade),slug,id:Number(id),subject:subjects.find(item=>item.slug===slug)};}).filter(item=>item.grade===grade&&typeof item.value==="string"&&item.value.trim());
  const mistakes=readMistakes().filter(item=>Number(item.grade)===grade);
  return <section className="page-wrap progress-page"><Crumb grade={grade} label="Мій поступ"/><header className="progress-hero"><p className="eyebrow">ТВОЯ НАВЧАЛЬНА МАНДРІВКА</p><h1>Мій поступ</h1><p>Ось теми, які ти вже пройшов або пройшла у цьому браузері.</p><div className="progress-total"><strong>{done}</strong><span>із {total.toLocaleString("uk")} тем</span></div><div className="route-progress"><span style={{width:(total?done/total*100:0)+"%"}}/></div><a className="button button-outline" href={pageUrl('/portfolio',grade)}>Моє портфоліо й сертифікати →</a></header><Dashboard grade={grade} catalog={catalog}/><div className="progress-subjects">{subjects.map(subject=>{const count=Object.entries(progress).filter(([key,value])=>key.startsWith(grade+":"+subject.slug+":")&&value&&value.passed).length;return <article key={subject.slug}><span>{subject.icon}</span><div><h2>{subject.name}</h2><div className="route-progress"><span style={{width:(subject.lesson_count?count/subject.lesson_count*100:0)+"%"}}/></div><small>{count} із {subject.lesson_count.toLocaleString("uk")} тем</small></div><a href={pageUrl("/subject/"+subject.slug,grade)}>Відкрити</a></article>;})}</div><section className="personal-notes-panel"><div className="section-heading"><div><p className="eyebrow">ЗАПИСИ З УРОКІВ</p><h2>Мої нотатки</h2></div><span>{notes.length}</span></div>{notes.length?<div className="personal-note-list">{notes.map(item=><article key={item.key}><a href={pageUrl("/lesson/"+item.slug+"/"+item.id,grade)}>{item.subject?.name||item.slug} · тема {item.id}</a><p>{item.value}</p></article>)}</div>:<p className="empty-note">Нотаток цього класу поки немає. Залиш короткий запис на сторінці будь-якої теми.</p>}</section><MistakeReview grade={grade} items={mistakes}/><p className="page-footnote">Прогрес і нотатки зберігаються лише у цьому браузері й не прив’язані до електронної пошти.</p></section>;
}

function MistakeReview({grade,items}) {
  const [remaining,setRemaining]=useState(items);
  const [selected,setSelected]=useState({});
  const [feedback,setFeedback]=useState({});
  function check(item,event){
    event.preventDefault();
    if(Number(selected[item.id])!==item.correctIndex){setFeedback(current=>({...current,[item.id]:"Поки не збіглося. Перечитай пояснення й спробуй ще раз."}));return;}
    const next=readMistakes().filter(entry=>entry.id!==item.id);
    try{localStorage.setItem(MISTAKES_KEY,JSON.stringify(next));}catch{}
    setRemaining(current=>current.filter(entry=>entry.id!==item.id));
    setFeedback(current=>({...current,[item.id]:"Правильно! Прибрали запитання з повторення."}));
  }
  return <section className="mistake-review-panel"><div className="section-heading"><div><p className="eyebrow">ПОВЕРНИСЯ ДО СКЛАДНОГО</p><h2>Добірка повторення</h2></div><span>{remaining.length}</span></div>{remaining.length?<div className="mistake-review-list">{remaining.map(item=><article key={item.id}><p className="mistake-subject">Питання з теми</p><h3>{item.question}</h3><form onSubmit={event=>check(item,event)}><fieldset><legend>Обери відповідь</legend>{item.options.map((option,optionIndex)=><label key={optionIndex}><input type="radio" name={item.id} value={optionIndex} checked={Number(selected[item.id])===optionIndex} onChange={()=>{setFeedback(current=>({...current,[item.id]:""}));setSelected(current=>({...current,[item.id]:optionIndex}))}}/><span>{option}</span></label>)}</fieldset><button className="button button-small" type="submit" disabled={selected[item.id]===undefined}>Перевірити</button><a className="review-topic-link" href={pageUrl("/lesson/"+item.subjectSlug+"/"+item.lessonId,grade)}>Відкрити пояснення теми</a></form>{feedback[item.id]&&<p className="review-feedback" role="status">{feedback[item.id]}</p>}{feedback[item.id]&&selected[item.id]!==undefined&&Number(selected[item.id])!==item.correctIndex&&<Explain grade={grade} question={item.question} choice={item.options[selected[item.id]]} correct={item.options[item.correctIndex]}/>} </article>)}</div>:<p className="empty-note">Поки немає помилок для повторення. Якщо у тесті щось буде складно, запитання з’явиться тут.</p>}</section>;
}

export function DiscoveryPage({grade,catalog,kind}) {
  const map={missions:["Навчальні місії","Застосуй знання, щоб розв’язувати задачі з життя."],laboratories:["Віртуальні лабораторії","Спостерігай, змінюй умови й пов’язуй результат із темою."],"daily-practice":["Завдання дня","Коротка практика допоможе пригадати матеріал і зробити ще один крок."]};
  const title=(map[kind]||map.missions)[0];const description=(map[kind]||map.missions)[1];const subjects=catalog[String(grade)]||[];
  return <section className="page-wrap discovery-page"><Crumb grade={grade} label={title}/>{kind!=='laboratories'&&<header className="discovery-hero"><p className="eyebrow">ВЧИСЯ ЧЕРЕЗ ДОСЛІДЖЕННЯ</p><h1>{title}</h1><p>{description}</p></header>}{kind==='laboratories'&&<PhysicsLink grade={grade}/>}<Practice grade={grade} kind={kind}/><StudyMenu grade={grade}/></section>;
}

export { CareersPage, NmtPage };
