import WinterHorizon from './winter/WinterHorizon.jsx';
import React from 'react';
import {useSky,seasons,Panorama} from './Atmosphere.jsx';
import WinterScene,{WinterQuestion} from './winter/WinterScene.jsx';
import './personal.css';

const palettes={
 spring:['#4e71c6','#fcd0dc','#7576ac','#416c8e','#213e65','#ffabc6','#93ccc6'],
 summer:['#1a74b4','#ffda93','#5e99a7','#226e82','#123853','#77d6a7','#50c8c2'],
 autumn:['#774aa5','#ffbc86','#af667d','#783e63','#3c2d51','#ffad54','#ba7588']
};
const questions={
 spring:['Чому після дощу з’являється веселка?','Сонячне світло заломлюється, коли входить у краплю, відбивається всередині й знову заломлюється на виході. Різні кольори змінюють напрямок трохи по-різному. Шукати веселку краще спиною до Сонця.'],
 summer:['Чому сонячна доріжка на воді рухається за тобою?','Кожна хвилька працює як маленьке дзеркало. Коли ти змінюєш місце, світло потрапляє у твої очі вже від інших хвильок. Тому доріжка наче мандрує разом із тобою.'],
 autumn:['Чому восени листя жовтіє?','Коли дні коротшають, у листках багатьох дерев руйнується зелений хлорофіл. Стають помітними жовті й помаранчеві пігменти, які влітку ховалися за зеленим кольором.']
};
function Landscape({season}){
 const {phase,paused,pause,calm}=useSky();
 const night=phase==='night';
 const [sky,horizon,ridge,hills,shade,leaf,lake]=palettes[season];
 const height=night?123:phase==='day'?148:220;
 const summer=season==='summer';
 return <figure className={'landscape'+(paused||calm?' still':'')}>
 <svg viewBox="0 0 540 475" role="img" aria-label={seasons[season]+' · озеро серед гір'}>
  <defs>
   <linearGradient id="sky" x2="0" y2="1"><stop stopColor={phase==='day'?sky:'var(--zenith)'}/><stop offset=".63" stopColor={phase==='day'?horizon:'var(--horizon)'}/></linearGradient>
   <linearGradient id="water" x2=".15" y2="1"><stop stopColor={night?'#4684a8':phase==='day'?lake:'var(--horizon)'}/><stop offset="1" stopColor={shade}/></linearGradient>
   <linearGradient id="balloon"><stop stopColor="#ff8363"/><stop offset=".4" stopColor="#ffd680"/><stop offset="1" stopColor="#c04d77"/></linearGradient>
   <clipPath id="portal"><circle cx="270" cy="234" r="213"/></clipPath>
   <g id="fir"><path d="M-2 0V-80H2V0M0-108L-19-64H-11L-27-38H-15L-33-12H33L15-38H27L11-64H19Z" fill="currentColor"/></g>
   <g id="crown"><path d="M0 0L-3-76M0-35L18-62M0-25L-20-45" stroke="#452e51" strokeWidth="5"/><circle cx="-20" cy="-66" r="25" fill={leaf}/><circle cx="16" cy="-65" r="29" fill={leaf}/><circle cy="-92" r="30" fill={leaf}/><path d="M-43-66Q-25-49-14-72Q6-52 39-82Q53-51 19-37Q-4-29-8-45Q-39-34-43-66" fill={shade} opacity=".25"/><circle cx="-9" cy="-100" r="18" fill="#fff4ce" opacity=".3"/></g>
  </defs>
  <circle cx="270" cy="234" r="222" fill="none" stroke={leaf} strokeOpacity=".28"/>
  <g clipPath="url(#portal)">
   <rect width="540" height="470" fill="url(#sky)"/>
   {night&&Array.from({length:40},(_,i)=><circle key={i} cx={100+i*37%350} cy={35+i*i*23%165} r={i%3===0?1.7:1} fill="#fffbdc"/>)}
   <g className="sky-orb" transform={'translate(340 '+height+')'}>
    <circle r="106" fill="#ffe7b4" opacity=".13"/><circle r="76" fill="#ffe7b4" opacity=".2"/>
    {night?<path fill="#fff3c4" d="M7-39A40 40 0 1 0 39 15A36 36 0 0 1 7-39"/>:<circle r="57" fill="#fff1bd"/>}
   </g>
   <path className="breeze" fill="#fff8ed" opacity=".56" d="M60 132h130q-10-13-28-12q-25-44-53-7q-34-9-49 19M371 99h105q-10-15-34-12q-16-32-39-3q-17-3-32 15"/>
   <path fill={ridge} d="M0 272l114-116 33 23 67-76 71 86 20-13 76 77 64-73 95 80v66H0Z"/>
   <path fill="#ffeddc" d="M168 155l46-52 47 57-32-18-8 9-12-19-15 26-5-13Z"/>
   <path fill={shade} opacity=".37" d="M214 103l71 86 20-13 76 77H175l54-64Z"/>
   <path fill={hills} d="M0 172Q80 162 146 221T315 244Q413 196 540 177V297H0Z"/>
   {Array.from({length:34},(_,i)=><use key={i} href="#fir" color={hills} transform={'translate('+i*16+' '+(259-62*Math.abs(i/17-1))+') scale('+(i%5+3)/15+')'}/>)}
   <path fill="url(#water)" d="M0 262H540V470H0Z"/>
   {Array.from({length:21},(_,i)=><rect key={i} x={320+Math.sin(i*4)*21-i*.7} y={266+i*6} width={21+Math.cos(i)*15+i*1.5} height="2.5" rx="1" opacity={.86-i*.035} fill="#ffedbc"/>)}
   {Array.from({length:28},(_,i)=><rect key={i} x={85+(i*71)%327} y={275+(i*43)%124} width={8+i%6*6} height="2" rx="1" fill="#ebfbff" opacity=".38"/>)}
   {summer&&<g className="boat"><path d="M201 313H269L257 326H215Z" fill="#47324a"/><path d="M233 248V310H199Z" fill="#fff5d3"/><path d="M238 260V310H266Z" fill={horizon}/></g>}
   <path fill={shade} d="M0 249Q96 255 155 303L208 327L91 338Q240 348 274 436Q318 356 363 372Q386 337 540 312V480H0Z"/>
   {[67,107,153,400,452,482].map((x,i)=><use key={x} href={summer||i%3===0?'#fir':'#crown'} color={shade} transform={'translate('+x+' '+(x<200?300+i*11:350)+') scale('+(i%2?.98:.7)+')'}/>)}
   <g stroke={night?"#f0deba":"#273557"} strokeWidth="3" fill="none" strokeLinecap="round"><path transform={night?"translate(-66 -18)":undefined} d="M279 97q10-1 15 8q3-10 14-12M319 73q6 0 10 6q3-7 10-8M298 125q6 0 11 6q3-7 10-8"/></g>
  </g>
  {!summer&&<g className="float"><path d="M124 153l9 23h16l9-23" stroke="#583354" fill="none" strokeWidth="2"/><path d="M130 173H152L149 188H133Z" fill="#ffbd78"/>
  <path d="M125 157Q88 119 88 94a53 53 0 1 1 106 0Q194 121 157 157Z" fill="url(#balloon)"/><path d="M141 41C96 49 100 118 134 157H148C175 117 187 50 141 41" fill="#fff1bb"/><path d="M141 41Q122 80 139 157H144Q158 74 141 41" fill={sky}/></g>}
 </svg>
 {!calm&&<figcaption><button onClick={()=>pause(!paused)}>{paused?'Продовжити анімацію':'Пауза'}</button></figcaption>}
 </figure>
}
export default function Seasons({children}){
 const {setting,season,choose}=useSky();
 const winter=season==='winter';
 return <>
 <section className={'hero cosmic-hero '+season+'-hero'}>
 <Panorama/>
 {children}
 <div className="season-scene">
 {winter&&<WinterHorizon/>}<label>Пора року <select value={setting} onChange={e=>choose(e.target.value)}>{Object.entries(seasons).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label>
 {winter?<WinterScene/>:<Landscape key={season} season={season}/>}</div>
 </section>
 {winter?<WinterQuestion/>:<details className="winter-question" key={season}><summary>{questions[season][0]}</summary><p>{questions[season][1]}</p></details>}
 </>
}
