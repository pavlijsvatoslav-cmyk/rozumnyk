import {ReminderBanner} from './Reminders.jsx';
import {Appearance,Atmosphere} from './Atmosphere.jsx';
import {readStreak,streakKey} from './streak.js';
import Achievements,{RewardBar} from './Achievements.jsx';
import {rewards} from './rewards.js';
import DetailIcon from './DetailIcon.jsx';
import React, { useEffect, useMemo, useState } from "react";
import {Offline,OfflineBanner} from "./Offline.jsx";
import {Language,useEnglish} from './Language.jsx';
import Calculator from "./Calculator.jsx";
import Community from "./Community.jsx";
import { TutorPilotPage } from "./LessonTutor.jsx";
import { CareersPage, DiscoveryPage, HomePage, LessonPage, NmtPage, ProgressPage, SubjectPage } from "./pages.jsx";
import { gradeFromUrl, pageUrl } from "./state.js";

const Universe=React.lazy(()=>import('./Universe.jsx'));
const Portfolio=React.lazy(()=>import('./Portfolio.jsx'));
const Atlas=React.lazy(()=>import('./Atlas.jsx'));
const studios={
 '/mentor':React.lazy(()=>import('./Mentor.jsx')),
 '/league':React.lazy(()=>import('./League.jsx')),
 '/expeditions':React.lazy(()=>import('./Expeditions.jsx')),
 '/battle':React.lazy(()=>import('./Battle.jsx')),
 '/physics-lab':React.lazy(()=>import('./Physics.jsx')),
 '/simulators':React.lazy(()=>import('./Simulators.jsx')),
 '/arena':React.lazy(()=>import('./Arena.jsx')),
 '/graphs':React.lazy(()=>import('./Graph.jsx')),
 '/videos':React.lazy(()=>import('./Clips.jsx')),
 '/tours':React.lazy(()=>import('./Tours.jsx'))
};
function useStudyDays(){
 const [streak,set]=useState(readStreak);
 useEffect(()=>{
  let timer;
  function refresh(){
   clearTimeout(timer);
   const now=new Date(),tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
   timer=setTimeout(refresh,Math.max(100,tomorrow.getTime()-now.getTime()+50));
   const next=readStreak();
   set(old=>old.today===next.today&&old.active===next.active&&old.count===next.count&&old.history.size===next.history.size&&old.temporary===next.temporary?old:next);
  }
  function changed(e){if(!e.key||e.key===streakKey)refresh()}
  window.addEventListener('rz-study-day',refresh);
  window.addEventListener('storage',changed);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();
  return ()=>{
   clearTimeout(timer);
   window.removeEventListener('rz-study-day',refresh);
   window.removeEventListener('storage',changed);
   window.removeEventListener('pageshow',refresh);
   window.removeEventListener('focus',refresh);
   document.removeEventListener('visibilitychange',refresh);
  };
 },[]);
 return streak;
}
function App() {
  const streak=useStudyDays();
  const grade = gradeFromUrl();
  const [english,change]=useEnglish();
  const [catalog, setCatalog] = useState(null);
  const [catalogError, setCatalogError] = useState(false);
  const [progressTick, setProgressTick] = useState(0);
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const route = useMemo(() => {
    const subject = pathname.match(/^\/subject\/([a-z0-9-]+)$/);
    const lesson = pathname.match(/^\/lesson\/([a-z0-9-]+)\/(\d+)$/);
    return { subject: subject && subject[1], lesson: lesson && lesson[1], lessonId: lesson && Number(lesson[2]) };
  }, [pathname]);

  useEffect(() => {
    fetch("/data/catalog.json").then((r) => { if (!r.ok) throw new Error("catalog"); return r.json(); })
      .then(setCatalog).catch(() => setCatalogError(true));
  }, []);
  useEffect(() => {
    const refresh = () => setProgressTick((value) => value + 1);
    window.addEventListener("storage", refresh);
    window.addEventListener("rozumnyk-progress", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("rozumnyk-progress", refresh);
    };
  }, []);

  useEffect(()=>{try{localStorage.setItem('rz:grade',String(grade))}catch{}},[grade]);
  useEffect(()=>{
    const main=document.querySelector('main');
    function title(){const text=main?.querySelector('h1')?.textContent;if(pathname==='/')document.title=english?'Rozumnyk · Learn at your own pace':'Розумник — навчайся у своєму темпі';else if(text)document.title=text+(english?' · Grade '+grade+' · Rozumnyk':' · '+grade+' клас · Розумник')}
    const observer=new MutationObserver(title);title();
    if(main)observer.observe(main,{childList:true,subtree:true,characterData:true});
    return()=>observer.disconnect();
  },[grade,pathname,english]);
  const points=useMemo(()=>catalog?rewards(grade,catalog[grade]):null,[grade,catalog,progressTick]);
  let page;
  if (Object.hasOwn(studios,pathname)) {
    const Studio=studios[pathname];
    page=<React.Suspense fallback={<p role="status">Завантажуємо матеріали…</p>}>{pathname==='/graphs'?<div className="rz"><h1 className="sr-only">Графіки функцій</h1><Studio grade={grade}/></div>:<Studio grade={grade} subjects={catalog?.[grade]}/> }</React.Suspense>;
  } else if (['/museum','/space','/globe'].includes(pathname)) {
    page=<React.Suspense fallback={<p role="status">Відкриваємо 3D-дослідження…</p>}><Atlas grade={grade} kind={pathname.slice(1)}/></React.Suspense>;
  } else if (!catalog) {
    page = <section className="loading-card" role="status"><span className="loading-star">✦</span><h1>{catalogError ? "Не вдалося відкрити матеріали" : "Готуємо сторінку"}</h1><p>{catalogError ? "Онови сторінку трохи пізніше." : "Навчальні матеріали завантажуються."}</p>{catalogError && <button className="button button-primary" onClick={() => location.reload()}>Спробувати ще раз</button>}</section>;
  } else if (pathname === "/universe") {
    page=<React.Suspense fallback={<p role="status">Відкриваємо твій всесвіт…</p>}><Universe grade={grade} streak={streak} data={points}/></React.Suspense>;
  } else if (pathname === "/achievements") {
    page=<Achievements grade={grade} data={points}/>;
  } else if (pathname === "/portfolio" || pathname === "/exhibition") {
    page=<React.Suspense fallback={<p role="status">Завантажуємо матеріали…</p>}><Portfolio grade={grade} subjects={catalog[grade]} exhibition={pathname==='/exhibition'} /></React.Suspense>;
  } else if (pathname === "/offline") {
    page=<Offline grade={grade} catalog={catalog}/>;
  } else if (pathname === "/community") {
    page = <Community />;
  } else if (pathname === "/tutor") {
    page = <TutorPilotPage />;
  } else if (route.lesson) {
    page = <LessonPage grade={grade} slug={route.lesson} lessonId={route.lessonId} />;
  } else if (route.subject) {
    page = <SubjectPage grade={grade} slug={route.subject} progressTick={progressTick} />;
  } else if (pathname === "/career-guide") {
    page = <CareersPage grade={grade} />;
  } else if (pathname === "/nmt/simulation") {
    page = <NmtPage grade={grade} catalog={catalog} />;
  } else if (pathname === "/progress") {
    page = <ProgressPage grade={grade} catalog={catalog} progressTick={progressTick} />;
  } else if (pathname === "/missions" || pathname === "/laboratories" || pathname === "/daily-practice") {
    page = <DiscoveryPage key={pathname==='/daily-practice'?streak.today:pathname} grade={grade} catalog={catalog} kind={pathname.slice(1)} />;
  } else {
    page = pathname==='/'?<HomePage grade={grade} english={english} catalog={catalog} progressTick={progressTick} />:<section className="loading-card"><h1>Сторінку не знайдено</h1><p>Перевір посилання або знайди потрібну тему в каталозі.</p><a className="button" href={pageUrl("/",grade)+"#subjects"}>Знайти тему</a></section>;
  }

  return <Atmosphere><Header streak={streak} points={points} grade={grade} catalog={catalog} english={english} change={change} /><main><OfflineBanner grade={grade}/><ReminderBanner/>{page}</main><Footer grade={grade} /></Atmosphere>;
}

function Header({ streak, points, grade, catalog, english,change }) {
  const [show,toggle]=useState(false);
  return <><header className="topbar">
    <a className="brand" href={pageUrl("/", grade)} aria-label="Розумник — на головну"><span className="brand-mark">R</span><span>РОЗУМНИК<small>ЗРОЗУМІЛЕ НАВЧАННЯ</small></span></a>
    <nav className="header-links" aria-label="Головна навігація"><a href={pageUrl("/", grade) + "#subjects"}>Предмети</a><a href={pageUrl("/community",grade)}>Майстерня</a><a href={pageUrl("/career-guide", grade)}>Професії</a>{grade === 11 && <a href={pageUrl("/nmt/simulation", grade)}>НМТ</a>}</nav>
    <div className="header-tools"><Calculator /><a className="tutor-launch" href={pageUrl("/tutor", grade)} aria-label="Відкрити ШІ-помічника" aria-current={location.pathname==="/tutor"?"page":undefined}><span aria-hidden="true">✦</span><b>ШІ</b></a></div>
    <label className="grade-picker"><span className="sr-only">Обрати клас</span><select value={grade} onChange={(event) => { location.href = [...Object.keys(studios),'/offline','/museum','/globe','/space','/laboratories','/portfolio','/achievements','/universe'].includes(location.pathname)?(()=>{const url=new URL(location.href);url.searchParams.set('grade',event.target.value);if(url.pathname==='/physics-lab')url.searchParams.delete('model');return url.href})():pageUrl("/", Number(event.target.value)); }}>{Object.keys(catalog || {}).map((value) => <option key={value} value={value}>{english?'Grade '+value:value+' клас'}</option>)}</select></label>
  </header><div className="rz rz-nav"><button aria-controls="extra-links" aria-expanded={show} onClick={()=>toggle(!show)}>{show?"× Закрити":"☰ Меню"}</button><RewardBar streak={streak} grade={grade} subjects={catalog?.[grade]} data={points}/><a href={pageUrl("/progress",grade)}><DetailIcon name="progress"/>Мій поступ</a><a href={pageUrl("/daily-practice",grade)}><DetailIcon name="day"/>Завдання дня</a><a href={pageUrl("/museum",grade)}><DetailIcon name="cube"/>3D-дослідження</a><a href={pageUrl("/arena",grade)}><DetailIcon name="cup"/>Змагання</a><Appearance english={english}/><Language english={english} change={change}/></div><nav id="extra-links" hidden={!show} className="rz rz-extra" aria-label="Усі розділи">{[["/mentor","ШІ-наставник"],["/league","Ліги"],["/expeditions","3D-експедиції"],["/universe","Мій всесвіт"],["/","Предмети"],["/","Пошук тем","#search"],["/portfolio","Моє портфоліо"],["/exhibition","Виставка робіт"],["/offline","Застосунок і офлайн"],["/community","Майстерня"],["/career-guide","Професії"],["/simulators","Симулятори професій"],["/arena","Змагання"],["/battle","Битва знань"],["/physics-lab","Фізика у 3D"],["/museum","Музей історії України"],["/globe","Глобус"],["/space","Віртуальний космос"],["/tours","Екскурсії"],["/graphs","Графіки функцій"],["/videos","Анімовані уроки"],["/missions","Місії"],["/laboratories","Лабораторії"],...(grade===11?[["/nmt/simulation","НМТ"]]:[])].map(([p,n,hash])=><a key={p+(hash||'')} href={pageUrl(p,grade)+(hash||(p==="/"?"#subjects":""))}>{n}</a>)}</nav></>;
}

function Footer({ grade }) {
  return <footer className="site-footer"><span>РОЗУМНИК · Навчайся у своєму темпі</span><nav aria-label="Додаткові сторінки"><a href={pageUrl("/offline",grade)}>Застосунок і офлайн</a><a href={pageUrl("/community",grade)}>Майстерня</a><a href={pageUrl("/progress", grade)}>Мій поступ</a><a href={pageUrl("/career-guide", grade)}>Професії</a><a href={pageUrl("/", grade) + "#subjects"}>Предмети</a></nav></footer>;
}

export default App;
