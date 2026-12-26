import {RoomView,RoomDecor} from './Room.jsx';
import {FlatPet,PetGrowth,stageFor,trickFor,forms} from './PetGrowth.jsx';
import IslandSync from './IslandSync.jsx';
import React,{useEffect,useState,useRef} from 'react';
import {useSky} from './Atmosphere.jsx';
import {heroes,pets,worlds,ranks,items,furnish,profile,profileKey,balance,buy,updateProfile,projects,weatherLabels,townKey,readTown} from './universe.js';
import {pageUrl} from './state.js';
import './universe.css';

function Crystal(){
 return <svg width="21" height="24" viewBox="0 0 24 28" aria-hidden="true"><path fill="#009498" d="M12 0 23 10 18 22 12 28 2 17 2 9Z"/><path fill="#7affed" d="M12 0 23 10 11 13 2 9Z"/><path fill="#e1fffb" d="M12 0 11 13 2 9Z"/><path fill="#28e7cc" d="M2 9 11 13 12 28 2 17Z"/></svg>
}
const get=(bank,id)=>bank.find(a=>a[0]===id);
function Face({color,pet}){
 return <svg className="uv-face" viewBox="0 0 60 60" aria-hidden="true">
 {pet?<>{[-1,1].map(k=>pet==='panda'?<circle key={k} cx={30+k*18} cy="17" r="9" fill="#263152"/>:<path key={k} transform={'translate('+(30+k*17)+' 17) rotate('+k*23+')'} fill={color} d="M0-14L10 10H-10Z"/>)}
 <ellipse fill={color} cx="30" cy="33" rx="25" ry="21"/>
 {[-1,1].map(k=><g key={k}><ellipse cx={30+k*10} cy="32" rx={pet==='panda'?7:3} ry={pet==='panda'?8:4} fill="#172040"/><circle cx={29+k*10} cy="30" r="1.5" fill="white"/><ellipse cx={30+k*4} cy="41" rx="6" ry="5" fill="#fff"/></g>)}
 <path d="M26 37q4-2 8 0l-4 5Z" fill="#152345"/></>:<>
 <path stroke="#f5f9ff" strokeWidth="2" d="M14 20V6"/><circle cx="14" cy="6" r="4" fill={color}/>
 <circle cx="30" cy="31" r="25" fill="#fff"/>
 <rect x="2" y="23" width="56" height="19" rx="7" fill={color}/>
 <rect x="7" y="16" width="46" height="34" rx="17" fill="#152345" stroke={color} strokeWidth="4"/>
 <path d="M22 30v6m16-6v6" stroke="#a6fffa" strokeWidth="4" strokeLinecap="round"/>
 </>}
 </svg>
}
function Poster({p}){
 const worn=k=>p.worn.includes(k);
 return <div className="uv-poster" aria-hidden="true">
  <svg viewBox="0 0 400 335">
   <path fill="#435c97" d="M32 202 77 277 200 330 334 279 368 200Z"/>
   <path fill="#27395d" d="M32 202 132 243 200 330 76 277ZM200 330 269 231 368 200 334 279Z"/>
   <ellipse cx="200" cy="200" rx="170" ry="51" fill="var(--biome)"/>
   {[71,115,292,330].map((x,i)=><path key={x} transform={'translate('+x+' '+(i%2?101:115)+')'} fill="#21868a" d="M0 0-24 54H-15L-33 88H33L15 54H24Z"/>)}
   <rect x="120" y="123" rx="23" width="80" height="92" fill="white"/>
   <rect x="116" y="164" rx="8" width="88" height="18" fill={get(heroes,p.hero)[2]}/>
   <svg x="91" y="17" width="138" height="140"><Face color={get(heroes,p.hero)[2]}/></svg>
   <svg x="209" y="132" width="97" height="97"><Face pet={p.pet} color={get(pets,p.pet)[3]}/></svg>
   {worn('crown')&&<path fill="#ffd664" d="M132 9l15 15L160 0l13 24 15-15-5 31h-46Z"/>}
   {worn('bow')&&<path fill="#ff5488" d="M239 207l37 15v-15l-37 15Z"/>}
   {worn('rocket')&&<path fill="#ff8666" d="M34 94l12-47 13 47-13-7Z"/>}
   {worn('halo')&&<text fill="#ffe4aa" x="237" y="56" fontSize="24">✧ ✦ ✧</text>}
  </svg></div>
}
function View({p,stage,action,play,portrait,grade}){
 const {calm}=useSky();
 const canvas=useRef(null),engine=useRef(null),drag=useRef(null);
 const [loaded,set]=useState('loading'),[pause,toggle]=useState(false);
 useEffect(()=>{
  let alive=true;
  const fail=()=>{if(!alive)return;engine.current?.dispose();engine.current=null;set('flat')};
  import('./islandScene.js').then(({buildIsland})=>{
   if(alive){engine.current=buildIsland(canvas.current,fail,()=>{if(alive)set('ready')});set('mounted')}
  }).catch(fail);
  return ()=>{alive=false;engine.current?.dispose();engine.current=null};
 },[]);
 useEffect(()=>{engine.current?.customize(p,stage,portrait)},[p,stage,portrait,loaded==='loading']);
 useEffect(()=>{engine.current?.play(!calm&&!pause)},[loaded,calm,pause]);
 useEffect(()=>{if(action.count&&!calm&&!pause)engine.current?.perform(action.trick)},[action]);
 const ready=loaded==='ready';
 const [unlocked,announce]=useState('');
 useEffect(()=>{
  if(!portrait||(!ready&&loaded!=='flat'))return;
  const key='rz:pet-seen:'+grade+':'+p.pet;
  if(stage<=1)return;
  try{
   if(Number(localStorage.getItem(key))>=stage)return;
   localStorage.setItem(key,String(stage));
  }catch{return}
  announce('Новий трюк · '+trickFor(p.pet,stage));
  if(!pause&&!calm)engine.current?.perform(stage);
 },[portrait,ready,loaded,p.pet,grade,stage]);
 useEffect(()=>{
  if(!unlocked)return;
  const timer=setTimeout(()=>announce(''),3600);
  return()=>clearTimeout(timer);
 },[unlocked]);
 useEffect(()=>{if(!portrait)announce('')},[portrait]);
 return <div className="uv-view" data-portrait={portrait} data-still={calm||pause} data-world={p.world} data-night={p.night?'on':'off'} style={{'--biome':get(worlds,p.world)[2]}}>
  <div className="uv-dust" aria-hidden="true">{Array.from({length:76},(_,i)=><i key={i} style={{left:(i*31.73%99)+'%',top:(i*i*43.34%96)+'%',opacity:.25+i%6*.13}}/>)}</div>
  <i className={'uv-planet'+(p.worn.includes('ring')?' rings':'')}/>{p.worn.includes('moon')&&<i className="uv-moon"/>}
  <span className="uv-location">{portrait?get(pets,p.pet)[1]+' · '+forms[stage-1].title:get(worlds,p.world)[1]} · {ready?'3D':loaded!=='flat'?'Завантаження…':'Ілюстрація'}</span>
  {!ready&&(portrait?<FlatPet id={p.pet} color={get(pets,p.pet)[3]} stage={stage} bow={p.worn.includes("bow")} Face={Face} action={action}/>:<Poster p={p}/>)}
  <canvas ref={canvas} role="img" aria-label={portrait?get(pets,p.pet)[1]+' · '+forms[stage-1].title:'Острів, '+get(heroes,p.hero)[1]+' та '+get(pets,p.pet)[1]} hidden={loaded==='flat'}
   onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
   onLostPointerCapture={()=>drag.current=null}
   onPointerMove={e=>{if(drag.current!==null){engine.current?.move((e.clientX-drag.current)*.013);drag.current=e.clientX}}}/>
  {p.weather>0&&<div className="uv-weather" data-still={pause||calm} data-rain={p.weather===1} aria-hidden="true">{Array.from({length:50},(_,i)=><i key={i} style={{left:(i*31%101)+'%',top:(i*17%98)+'%',animationDelay:-i*.31+'s'}}/>)}</div>}
  {!portrait&&!ready&&<div className="uv-mini">{projects.map(([name],i)=>p.built[i]&&<span key={name}>{name} ✓ </span>)}</div>}
  {action.count>0&&!calm&&!pause&&<span key={action.count} className="uv-hearts" aria-hidden="true">{['','♥','✦','✧','★'][action.trick]}</span>}
  {portrait&&unlocked&&<span className="uv-new-trick" role="status">{unlocked}</span>}
  <div className="uv-controls">
   {ready&&<button aria-label="Повернути ліворуч" onClick={()=>engine.current.move(-.48)}>↶</button>}
   <button onClick={()=>play()}>Погратися</button>
   {ready&&!calm&&<button onClick={()=>toggle(v=>!v)}>{pause?'Продовжити':'Пауза'}</button>}
   {ready&&<button aria-label="Повернути праворуч" onClick={()=>engine.current.move(.48)}>↷</button>}
  </div>
 </div>
}
const tabs=['Профіль','Улюбленці','Світи','Крамниця','Будівництво','Моя кімната'];
function Choice({list,value,choose}){
 return <div className="uv-options">{list.map(([id,label,color,tint])=>
  <button key={id} aria-pressed={id===value} onClick={()=>choose(id)}>
   {list===worlds?<i style={{background:'radial-gradient(circle at 28% 24%, white,'+color+' 28%,#252459 88%)'}}/>:<Face color={tint||color} pet={tint?id:null}/>}
   {label}
  </button>)}</div>
}
export default function Universe({grade,data,streak}){
 const [p,set]=useState(()=>profile(grade)),[draft,edit]=useState(p.name);
 const [town,build]=useState(()=>readTown(grade)||{});
 const [tab,show]=useState(location.hash==='#room'?5:location.hash==='#pets'?1:location.hash==='#shop'?3:location.hash==='#worlds'?2:location.hash==='#build'?4:0);
 const [preview,tryOn]=useState(null),[info,tell]=useState(''),[action,play]=useState({count:0,trick:1});
 const {xp,level}=data,crystals=balance(p,xp);
 const rank=ranks.filter(([n])=>n<=level).at(-1),next=ranks.find(([n])=>n>level);
 const pet=get(pets,p.pet),stage=stageFor(xp);
 useEffect(()=>{
  function sync(event){
   if(event.type!=='storage'||!event.key||event.key===townKey(grade))build(readTown(grade)||{});
   if(event.type==='storage'&&event.key&&event.key!==profileKey(grade))return;
   const latest=profile(grade);set(latest);edit(latest.name);tryOn(null);
  }
  window.addEventListener('storage',sync);window.addEventListener('pageshow',sync);
  return ()=>{window.removeEventListener('storage',sync);window.removeEventListener('pageshow',sync)};
 },[grade]);
 function change(action,message='Збережено на цьому пристрої.'){
  const result=updateProfile(grade,action);
  if(!result){tell('Не вдалося зберегти зміни. Перевір доступ до сховища браузера.');return}
  set(result);tryOn(null);tell(message);
 }
 function tabTo(i){
  show(i);tell('');tryOn(null);play({count:0,trick:1});
  const hash=['','#pets','#worlds','#shop','#build','#room'][i];
  history.replaceState(null,'',location.pathname+location.search+hash);
  if(i===1||i===5)seePet();
 }
 function previewRoom(id){
  tryOn(id);tell('');
  if(id)seePet();
 }
 function roomChange(id,mode){
  const current=profile(grade);
  if(mode==='buy'&&!current.owned.includes(id)&&buy(current,xp,id)===current){
   set(current);tell('Бракує кристалів для покупки.');return;
  }
  change(last=>{
   if(mode==='buy')return buy(last,xp,id);
   if(!last.owned.includes(id))return last;
   return {...last,worn:mode==='hide'?last.worn.filter(k=>k!==id):furnish(last.worn,id)}
  },mode==='buy'?'Придбано й розміщено в кімнаті.':mode==='hide'?'Річ повернуто до колекції.':'Річ розміщено в кімнаті.');
 }
 function select(key,v){change(last=>({...last,[key]:v}))}
 function seePet(){
  if(matchMedia('(max-width:920px)').matches)document.querySelector('.uv-view')?.scrollIntoView({block:'center'});
 }
 function greet(n){
  const trick=n||1+action.count%stage;
  play({count:action.count+1,trick});
  tell(pet[1]+' · '+trickFor(p.pet,trick)+'!');
  if(n)seePet();
 }
 function arrange(change){
  const next={...town,...change};build(next);
  try{localStorage.setItem(townKey(grade),JSON.stringify(next));tell('Збережено на пристрої.')}catch{tell('Зміни доступні до перезавантаження.')}
 }
 const built=projects.map(([, ,goal],i)=>!!town[i]&&xp>=goal);
 const display=React.useMemo(()=>({...p,worn:preview?furnish(p.worn,preview):p.worn,built,night:town.night,weather:town.weather}),[p,preview,town,xp]);
 return <section className="uv">
  <header className="uv-head">
   <div><small>{grade} КЛАС · ОСОБИСТИЙ ПРОСТІР</small><h1>Мій всесвіт</h1></div>
   <div className="uv-wallet"><a href={pageUrl('/achievements',grade)}>{xp} XP</a><button onClick={()=>tabTo(3)} aria-label={'Крамниця. Кристалів '+crystals}><Crystal/><strong>{crystals}</strong></button></div>
  </header>
  <div className="uv-layout">
   {tab===5?<RoomView key={p.pet+stage+p.worn.includes("bow")} {...{stage,preview,crystals}} p={display} cancel={()=>previewRoom(null)} confirm={roomChange} night={()=>arrange({night:!town.night})}/>:<View grade={grade} p={display} stage={stage} action={action} play={greet} portrait={tab===1}/>}
   <div className="uv-panel">
    <div className="uv-id"><Face color={get(heroes,p.hero)[2]}/><div><h2>{p.name}</h2><span>{rank[1]} · Рівень {level}</span></div></div>
    <progress max="100" value={xp%100} aria-label="До наступного рівня"/>
    <div className="uv-hint">Ще {100-xp%100} XP до рівня {level+1} · Відзнаки {data.earned.length}/{data.badges.length}</div>
    <div className="uv-tabs">{tabs.map((label,i)=><button key={label} aria-pressed={tab===i} onClick={()=>tabTo(i)}>{label}</button>)}</div>
    {tab===5&&<RoomDecor {...{p,crystals,preview,grade}} examine={previewRoom} change={roomChange}/>}
    {tab===0&&<>
     <form onSubmit={e=>{e.preventDefault();if(draft.trim()){select('name',draft.trim());edit(draft.trim())}}}>
      <label htmlFor="uv-name">Псевдонім</label>
      <div><input maxLength={20} id="uv-name" autoComplete="off" value={draft} onChange={e=>edit(e.target.value)}/><button className="uv-primary" disabled={!draft.trim()||draft.trim()===p.name}>Зберегти</button></div>
     </form>
     <h3>Твій персонаж</h3><Choice list={heroes} value={p.hero} choose={v=>select('hero',v)}/>
     <p>{next?'Наступний ранг «'+next[1]+'» відкриється на рівні '+next[0]+'.':'Ти відкрив усі ранги!'} Серія днів — {streak.current}.</p>
     <details className="uv-ranks"><summary>Усі ранги</summary>{ranks.map(([n,title])=><div key={n}><span>{level>=n?'✓ ':''}{title}</span><b>{(n-1)*100} XP</b></div>)}</details>
    </>}
    {tab===1&&<>
     <h3>{pet[2]} · {pet[1]}</h3>
     <Choice list={pets} value={p.pet} choose={v=>{select('pet',v);play({count:0,trick:1});seePet()}}/>
     <PetGrowth {...{pet,xp,stage,grade}} onTrick={greet}/>
    </>}
    {tab===2&&<>
     <h3>Обери краєвид</h3>
     <Choice list={worlds} value={p.world} choose={v=>select('world',v)}/>
     <p>У 3D перетягни острів убік або повертай його стрілками. У крамниці є прикраси для твого неба.</p>
     <a href={pageUrl('/space',grade)}>Вирушити в космос →</a>
    </>}
    {tab===3&&<>
     <p>На старті маєш 3 кристали. Кожні 10 XP дають ще 1. Перша перемога в кожному напрямі битви дає 3. Витрати в крамниці не зменшують XP.</p>
     <div className="uv-shop">{items.filter(row=>!row[4]).map(([id,label,price,color])=>{
      const owned=p.owned.includes(id),on=p.worn.includes(id),selected=preview===id;
      return <div key={id}>
       <button style={{'--paint':color}} disabled={owned} aria-label={owned?label:'Приміряти — '+label} aria-pressed={selected} onClick={()=>{tryOn(selected?null:id);tell(selected?'':'Примірка · '+label)}}>{label}</button>
       <button disabled={!owned&&crystals<price} aria-label={owned?(on?'Зняти ':'Одягнути ')+label:'Придбати '+label+' за '+price} onClick={()=>{
        if(owned)change(last=>({...last,worn:last.worn.includes(id)?last.worn.filter(k=>k!==id):[...last.worn,id]}));
        else if(!selected){tryOn(id);tell('Примірка · '+label+'. Підтвердь обмін кристалів.')}
        else change(last=>buy(last,xp,id),'Прикрасу додано до колекції.');
       }}>{owned?on?'Зняти':'Вдягти':<>{selected&&crystals>=price?'Взяти за ':''}{price}<Crystal/></>}</button>
      </div>
     })}</div>
     <button onClick={()=>tabTo(5)}>Облаштувати кімнату →</button>
     <p>Натисни назву для примірки, потім ціну для обміну. Кристали можна лише заробити.</p>
    </>}
    {tab===4&&<div className="uv-town">
    <h2>Розбудуй острів</h2><p>Заробляй XP, щоб відкривати нові землі. Будівництво не витрачає балів.</p>
    {projects.map(([name,land,goal,path],i)=><div key={name}>
    <strong>{land}</strong>
    <button disabled={xp<goal} onClick={()=>arrange({[i]:!built[i]})}>{built[i]?'Прибрати':'Збудувати'} · {name}{xp<goal?' · ще '+(goal-xp)+' XP':''}</button>
    {built[i]&&<a href={pageUrl(path,grade)}>Увійти →</a>}{i===0&&built[i]&&<button onClick={()=>tabTo(5)}>До кімнати →</button>}</div>)}
    <h3>Час і погода</h3>
    {['День','Ніч'].map((n,i)=><button key={n} aria-pressed={!!town.night===!!i} onClick={()=>arrange({night:!!i})}>{n}</button>)}
    <div>{weatherLabels.map((n,i)=><button key={n} aria-pressed={(town.weather||0)===i} onClick={()=>arrange({weather:i})}>{n}</button>)}</div>
    <p>Зміни зберігаються на пристрої. <a href="#island-sync">Перенести острів →</a></p></div>}
    <div role="status">{info}</div>
   </div>
  </div>
  <nav className="uv-links" aria-label="Активності">
   <a href={pageUrl('/battle',grade)}>Битва знань <span>{p.wins.length}/3 перемог за напрямами →</span></a>
   <a href={pageUrl('/daily-practice',grade)}>Завдання дня <span>Заробити XP →</span></a>
   <a href={pageUrl('/tutor',grade)}>ШІ-помічник <span>Картки й план навчання →</span></a>
   <a href={pageUrl('/mentor',grade)}>Наставник <span>Твій план тижня →</span></a>
   <a href={pageUrl('/league',grade)}>Ліга <span>Математичний тур →</span></a>
   <a href={pageUrl('/expeditions',grade)}>Експедиції <span>Від атома до міста →</span></a>
  </nav>
  <IslandSync grade={grade} onApplied={result=>{build(readTown(grade)||{});set(result);tryOn(null);tell('');edit(result.name)}}/>
  <p>До збереження в акаунті твій острів живе в цьому браузері. Псевдонім завжди залишається на пристрої. Використовуй вигадане ім’я.</p>
 </section>
}
