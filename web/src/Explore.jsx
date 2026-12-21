import DetailIcon from './DetailIcon.jsx';
import React,{useState} from 'react';
import {pageUrl} from './state.js';

export function TopicMap({lessons,grade,slug,passed}){
 const first=lessons.findIndex((x,i)=>!passed(i+1));
 const target=Number(location.hash.match(/^#topic-([1-9]\d*)$/)?.[1]);
 const [id,select]=useState(target<=lessons.length?target:first<0?1:first+1);
 const map=React.useRef(null);
 React.useEffect(()=>{
  if(!(target<=lessons.length))return;
  const chosen=map.current?.querySelector('button[aria-pressed=true]');
  chosen?.scrollIntoView({block:'nearest',behavior:'instant'});
  map.current?.scrollIntoView({block:'start',behavior:'instant'});
  map.current?.querySelector('h3')?.focus({preventScroll:true});
 },[target,lessons.length]);
 const [filter,setFilter]=useState('');
 // Keep the selection visible inside the grid without moving the reader's page.
 React.useLayoutEffect(()=>{
  const grid=map.current?.querySelector('.rz-path');
  const button=grid?.querySelector('[aria-pressed=true]');
  if(!button)return;
  const bounds=grid.getBoundingClientRect(),row=button.getBoundingClientRect();
  if(row.top<bounds.top+4)grid.scrollTop+=row.top-bounds.top-5;
  else if(row.bottom>bounds.bottom-4)grid.scrollTop+=row.bottom-bounds.bottom+5;
 },[id,filter]);
 const current=lessons[id-1];
 const open=n=>n===1||lessons[n-1].collection_start||passed(n)||passed(n-1);
 const hits=lessons.map((l,i)=>({title:l.title,n:i+1})).filter(l=>l.title.toLowerCase().includes(filter.trim().toLowerCase()));
 const start=lessons.findIndex((l,i)=>i<id&&!passed(i+1)&&open(i+1)&&!lessons.slice(i+1,id).some(x=>x.collection_start))+1;
 return <section className="rz rz-box topic-map" ref={map}><div className="rz-actions"><h2>Карта тем</h2><div className="map-key"><span><DetailIcon name="done"/>Пройдено</span><span><DetailIcon name="open"/>Доступно</span><span><DetailIcon name="lock"/>Закрито</span></div></div>
 <div className="rz-split"><div><label>Знайти тему в курсі<input type="search" placeholder="Назва теми" value={filter} onChange={e=>setFilter(e.target.value)}/></label>
 <div className="rz-path">{hits.map(({title,n})=><button key={n} className={passed(n)?'passed':open(n)?'next':''} aria-label={n+'. '+title+' · '+(passed(n)?'Пройдено':open(n)?'Доступно':'Закрито')} aria-pressed={id===n} title={title} onClick={()=>select(n)}><DetailIcon name={passed(n)?'done':open(n)?'open':'lock'}/>{n}</button>)}{!hits.length&&<p>Спробуй коротший запит.</p>}</div></div>
 <div className="topic-detail" aria-live="polite"><small>ТЕМА {id} / {lessons.length}</small><h3 tabIndex={-1}>{current.title}</h3>
 {open(id)?<><p>{passed(id)?'Тему пройдено. Можна повернутися до пояснення.':'Тема доступна для навчання.'}</p><a href={pageUrl('/lesson/'+slug+'/'+id,grade)}>{passed(id)?'Повторити':'Відкрити урок'} →</a></>:<><p>Спершу заверши тему {id-1} «{lessons[id-2].title}».</p>{start>0&&<a href={pageUrl('/lesson/'+slug+'/'+start,grade)}>Продовжити з теми {start} →</a>}</>}
 <div className="rz-actions"><button disabled={id<=1} onClick={()=>select(id-1)}>← Назад</button><button disabled={id>=lessons.length} onClick={()=>select(id+1)}>Далі →</button></div>
 </div></div></section>
}
