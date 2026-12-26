import {uniqueSets} from './lessonChoices.js';
import {useOptionText} from './OptionText.jsx';
import React,{useEffect,useState} from 'react';
import {pageUrl} from './state.js';
import {pendingTests,practiceItems,clearDraft} from './quizStorage.js';

function shuffled(list){
 const copy=list.slice();
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
function PracticeOptions({current,choice,answer}){
 const {group,render}=useOptionText(current.options);
 return <div ref={group} className="pocket-options">{current.order.map(i=><button key={i} disabled={choice!==null} onClick={()=>answer(i)}
  className={choice===null?'':i===current.correctIndex?'right':i===choice?'wrong':''}>
  {choice!==null&&(i===current.correctIndex?'✓ ':i===choice?'✕ ':'')}{render(i)}</button>)}</div>
}
function Practice({grade,items,name}){
 const [subject,select]=useState('');
 const [round,start]=useState([]),[step,go]=useState(0),[choice,pick]=useState(null),[again,miss]=useState([]);
 const pool=items.filter(q=>(!subject||q.subjectSlug===subject)&&uniqueSets([q]).length);
 const mistakes=pool.filter(q=>q.missed);
 const current=round[step];
 function begin(list){
  start(uniqueSets(shuffled(list)).slice(0,8).map(q=>({...q,order:shuffled(q.options.map((_,i)=>i))})));
  go(0);pick(null);miss([]);
 }
 function answer(index){
  if(choice!==null)return;
  pick(index);
  if(index!==current.correctIndex)miss([...again,current]);
 }
 return <section className="rz-box mobile-study pocket-review">
 <small>САМОПЕРЕВІРКА · {grade} КЛАС</small>
 <h2>Тренування без інтернету</h2>
 {!round.length?<>{!items.length?<p>Після першої перевірки тесту з інтернетом тут з’являться запитання для повторення.</p>:<>
 <p>До 8 запитань за раунд. Правильну відповідь побачиш одразу. Тренування не змінює оцінок і не відкриває наступних тем.</p>
 <label>Повторити<select value={subject} onChange={e=>select(e.target.value)}>
 <option value="">Усі предмети</option>
 {[...new Set(items.map(q=>q.subjectSlug))].map(slug=><option key={slug} value={slug}>{name(slug)}</option>)}
 </select></label>
 <div className="rz-actions"><button onClick={()=>begin(pool)}>Почати тренування</button>
 {!!mistakes.length&&<button onClick={()=>begin(mistakes)}>Лише помилки · {Math.min(8,uniqueSets(mistakes).length)}</button>}</div>
 </>}</>:current?<div key={step} aria-live="polite">
 <small>{name(current.subjectSlug)} · {step+1} з {round.length}</small>
 <progress value={step+Number(choice!==null)} max={round.length} aria-label="Поступ тренування"/>
 <h3>{current.question}</h3>
 <PracticeOptions {...{current,choice,answer}}/>
 {choice!==null&&<div className="pocket-check" role="status">
 <strong>{choice===current.correctIndex?'Правильно!':'Правильна відповідь — '+current.options[current.correctIndex]}</strong>
 {current.explanation&&<p>{current.explanation}</p>}
 <button onClick={()=>{pick(null);go(step+1)}}>{step+1===round.length?'Підсумок':'Далі →'}</button></div>}
 </div>:<div role="status"><h3>Правильно · {round.length-again.length} з {round.length}</h3>
 {again.length?<button onClick={()=>begin(again)}>Повторити помилки · {again.length}</button>:<p>Усі відповіді правильні.</p>}
 </div>}
 {!!round.length&&<button className="pocket-exit" onClick={()=>begin([])}>{current?'Вийти з тренування':'До вибору предмета'}</button>}
 </section>
}
export default function OfflinePractice({grade,catalog,files,online}){
 const [pending,update]=useState(pendingTests),[deleting,confirm]=useState(null),[error,warn]=useState('');
 useEffect(()=>{
  if(location.hash==='#practice')document.getElementById('practice')?.scrollIntoView();
  const sync=()=>update(pendingTests());
  window.addEventListener('storage',sync);
  return ()=>window.removeEventListener('storage',sync)
 },[]);
 function remove(t){
  if(!clearDraft(t.key,t.stamp))return warn('Не вдалося видалити чернетку.');
  update(pendingTests());confirm(null);warn('');
 }
 const [items]=useState(()=>practiceItems(grade));
 const name=(slug,g=grade)=>catalog[g]?.find(s=>s.slug===slug)?.name||slug;
 return <div id="practice">
 {!!pending.length&&<section className="rz-box pocket-drafts"><h2>Мої незавершені тести</h2>
 {error&&<p role="alert">{error}</p>}
 {pending.map(t=>{
  const finished=t.total===t.answers.length,ready=online||files?.includes('/data/subjects/'+t.grade+'/'+t.slug+'.json');
  return <div key={t.key}>
   <small>{t.grade} клас · {name(t.slug,t.grade)} · {t.answers.length} з {t.total}</small>
   <strong>{t.title}</strong>
   {ready?<a href={pageUrl('/lesson/'+t.slug+'/'+t.lessonId,t.grade)+'#quiz'}>{!finished?'Продовжити тест →':online?'Відкрити для перевірки →':'Очікує на інтернет →'}</a>:<span>Відкрий тему з інтернетом</span>}
   {deleting===t.stamp?<div className="rz-actions"><span>Видалити збережені відповіді?</span><button onClick={()=>remove(t)}>Так, видалити</button><button onClick={()=>confirm(null)}>Залишити</button></div>:<button className="draft-delete" onClick={()=>confirm(t.stamp)}>Видалити чернетку</button>}
  </div>
 })}</section>}
 <Practice {...{grade,items,name}}/>
 </div>
}
