import React from 'react';
import {pageUrl} from './state.js';

export const forms=[
 {at:0,title:'Малюк',trick:'Стрибок',detail:'Перші кроки разом'},
 {at:100,title:'Мандрівник',trick:'Пірует',detail:'Шарф і блакитний кристал'},
 {at:500,title:'Охоронець',detail:'Золотий кристал'},
 {at:1000,title:'Зоряний друг',trick:'Політ',detail:'Крила й зоряний шлейф'}
];
const special={
 fox:['Вогняне коло','Вогняні хвости','#ffb369'],
 cat:['Місячний танець','Місячна діадема','#d3b4ff'],
 panda:['Листопад','Вінок із бамбука','#74eac9']
};
export const stageFor=xp=>forms.filter(f=>xp>=f.at).length;
export const trickFor=(id,n)=>forms[n-1].trick||special[id][0];

export function PetGrowth({pet,xp,stage,grade,onTrick}){
 const next=forms[stage],id=pet[0];
 return <div className="uv-growth" style={{'--pet-hue':special[id][2]}}>
  <div className="uv-growth-title"><h3>Етап росту {stage} з {forms.length}</h3><b>{xp} XP</b></div>
  <progress aria-label="Ріст улюбленця" max={next?.at||xp} value={xp}/>
  <p>{next?'Ще '+(next.at-xp)+' XP до етапу «'+next.title+'».':'Усі етапи відкрито! Спробуй особливі трюки інших улюбленців.'}</p>
  <ol>{forms.map((f,i)=>{
   const unlocked=i<stage;
   return <li key={f.at} data-state={i===stage-1?'current':unlocked?'open':'locked'}>
    <svg viewBox="0 0 40 40" aria-hidden="true">
    <path fill="currentColor" opacity=".15" d="M20 0 38 10V30L20 40 2 30V10Z"/>
    {unlocked?<path d={['M20 28C2 17 15 8 20 15 25 8 38 17 20 28Z','M11 16 17 10H23L29 16 20 30Z','M10 27 8 14 16 20 20 11 24 20 32 14 30 27Z','M19 30Q6 28 5 10L18 17ZM21 30Q34 28 35 10L22 17Z'][i]} fill="currentColor"/>:<path stroke="currentColor" strokeWidth="2.5" fill="none" d="M13 18H27V28H13ZM16 18V14A4 4 0 0 1 24 14V18"/>}
    </svg>
    <div><b>{f.title}</b><span>{i===2?special[id][1]+' і золотий кристал':f.detail}</span></div>
    {unlocked?<button onClick={()=>onTrick(i+1)}>{trickFor(id,i+1)}</button>:<span>{f.at} XP</span>}
   </li>
  })}</ol>
  <p>Усі троє ростуть разом за бали цього класу. <a href={pageUrl('/daily-practice',grade)}>Заробити XP →</a></p>
 </div>
}

export function FlatPet({id,color,stage,bow,Face,action}){
 const hue=special[id][2];
 return <div className="uv-poster uv-flat-pet" aria-hidden="true">
 <svg viewBox="0 0 400 330">
 <ellipse cx="200" cy="276" rx="123" ry="28" fill="#27326d" stroke={hue} strokeWidth="4"/>
 <g transform={'translate(200 274) scale('+(.75+.075*stage)+') translate(-200 -274)'}>
 <g key={action.count} className={action.count?'uv-act-'+action.trick:''}>
 {[-1,1].map(k=><g key={k} transform={'translate(200 220) scale('+k+' 1)'}>
 {stage===4&&<path d="M35 5Q115 5 123 -90Q99 -65 54 -66Q23 -59 35 5" fill={hue} stroke="white" strokeWidth="4"/>}
 {id==='fox'&&stage>=3&&<path d="M30 30 Q97 42 107 -44 Q36 -44 30 30" fill={color}/>}
 <ellipse cx="22" cy="43" rx="19" ry="12" fill={id==='panda'?'#1b2941':color}/>
 </g>)}
 <ellipse cx="200" cy="216" rx="49" ry="44" fill={color}/>
 <ellipse cx="200" cy="227" rx="29" ry="26" fill="#fff"/>
 <svg x="106" y="44" width="188" height="183"><Face pet={id} color={color}/></svg>
 {stage>1&&<><rect x="156" y="192" width="88" height="16" rx="8" fill={hue}/><path fill={stage===2?'#8df4ff':'#ffdf79'} d="M200 13 211 32 200 48 189 32Z"/></>}
 {stage>=3&&<path fill={id==='panda'?'#32bd92':'#ffda78'} d="M165 84L152 53 184 70 200 52 216 70 248 53 235 84Z"/>}
 {bow&&<path fill="#ff5488" d="M176 189L224 211V189L176 211Z"/>}
 </g></g></svg></div>
}
