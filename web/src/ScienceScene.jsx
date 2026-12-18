import React from 'react';
import {fmt,species} from './science.js';

function Pendulum({x,v}){
 const len=37+x*.98,arc=12*Math.PI/180;
 const dx=len*Math.sin(arc),dy=35+len*Math.cos(arc);
 return <>
 <path d="M250 35V274" stroke="#97bade" strokeDasharray="5 6" opacity=".55"/>
 <path d={'M'+(250-dx)+' '+dy+' A'+len+' '+len+' 0 0 0 '+(250+dx)+' '+dy} fill="none" stroke="#f9ce7d" strokeWidth="2"/>
 <g stroke="#667ca8" strokeWidth="2">{[-1,1].map(s=><path key={s} d={'M250 35L'+(250+dx*s)+' '+dy} strokeDasharray="3 5"/>)}</g>
 <rect x="157" y="14" width="186" height="22" rx="8" fill="url(#lab-steel)"/>
 <g className="sc-bob" style={{animationDuration:v+'s'}}>
  <path d={'M250 35v'+len} stroke="#d6f7ff" strokeWidth="3"/>
  <circle cx="250" cy={35+len} r="20" fill="url(#lab-gold)" filter="url(#lab-shadow)"/>
 </g>
 <circle cx="250" cy="35" r="7" fill="#ffd182" stroke="#70534b" strokeWidth="3"/>
 <path d={'M360 35h18m-9 0v'+len+'m-9 0h18'} stroke="#8be1d1" fill="none" strokeWidth="2"/>
 <text x="415" y={42+len/2}>{x} см</text>
 <text x="84" y="240" className="sc-accent">{fmt(v)} с</text><text x="84" y="264">за цикл</text>
 </>
}
function Light({x,y,v}){
 const a=x*Math.PI/180,b=v*Math.PI/180;
 const height=Math.min(116/Math.cos(a),210/Math.sin(a));
 const ax=250-height*Math.sin(a),ay=150-height*Math.cos(a),bx=250+126*Math.tan(b);
 return <>
 <path d="M0 150H500V300H0Z" fill="url(#lab-water)"/>
 <path d="M0 150H500" stroke="#7adbea" strokeWidth="2"/>
 <path d="M250 8V292" stroke="#cfddff" strokeDasharray="5 6"/>
 <path d={'M'+ax+' '+ay+' L250 150 '+bx+' 276'} fill="none" stroke="#ffd46d" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
 <path className="sc-stream" d={'M'+ax+' '+ay+' L250 150 '+bx+' 276'} stroke="#fff" fill="none" strokeWidth="3"/>
 <circle cx={ax} cy={ay} r="9" fill="#fff4a7"/>
 <path d={'M250 88A62 62 0 0 0 '+(250-62*Math.sin(a))+' '+(150-62*Math.cos(a))+' M250 211A61 61 0 0 0 '+(250+61*Math.sin(b))+' '+(150+61*Math.cos(b))} stroke="#f8faff" strokeWidth="2" fill="none"/>
 <text x="393" y="43">Повітря</text><text x="306" y="104">α = {x}°</text>
 <text x="92" y="196">{['Вода','Скло','Алмаз'][y]}</text>
 <text x="172" y="250" className="sc-accent">β = {fmt(v)}°</text>
 </>
}
function Gas({x,y}){
 const h=x*7.1,top=268-h;
 return <>
 <rect x="100" y={top} width="300" height={h} fill="url(#lab-water)" opacity=".6"/>
 <rect x="236" y={top-220} width="28" height="210" fill="url(#lab-steel)"/>
 <rect x="103" y={top-19} width="294" height="19" rx="4" fill="url(#lab-steel)"/>
 <path d="M99 25V269H401V25" stroke="#9dbadb" strokeWidth="7" fill="none" strokeLinejoin="round"/>
 {Array.from({length:6},(_,i)=><g key={i}><path d={'M407 '+(268-35.5*(i+1))+'h13'} stroke="#c2d6ed" strokeWidth="2"/><text x="452" y={274-35.5*(i+1)}>{(i+1)*5} л</text></g>)}
 {Array.from({length:23},(_,i)=>{
 const speed=Math.sqrt(300/y)*(1+i%5*.08);
 return <g key={i} className="sc-gas-x" style={{animationDuration:2.1*speed+'s',animationDelay:-i*.347+'s'}}>
  <circle cx="114" cy={top+10} r="6" className="sc-gas-y" style={{'--travel':(h-20)+'px',animationDuration:(h-20)/130*speed+'s',animationDelay:-i*.761+'s'}} fill={i%3?'#92ebda':'#d4baff'}/>
 </g>})}
 <text x="51" y="158" className="sc-accent">{y} К</text>
 </>
}
function Atom({x,y}){
 const {n,label,levels}=species(x,y);
 return <>
 {levels.map((total,j)=><g key={j}>
  <circle cx="216" cy="150" r={54+28*j} stroke="#acc8ff" strokeOpacity=".5" fill="none" strokeWidth="1.6"/>
  <g className="sc-orbit" style={{animationDuration:14+j*6+'s',animationDirection:j%2?'reverse':'normal'}}>
  {Array.from({length:total},(_,i)=><circle key={i} cx={216+(54+28*j)*Math.cos(2*Math.PI*i/total+j)} cy={150+(54+28*j)*Math.sin(2*Math.PI*i/total+j)} r="6.6" fill="url(#lab-dot)"/>)}
  </g></g>)}
 <circle cx="216" cy="150" r="36" fill="url(#lab-core)" filter="url(#lab-shadow)"/>
 <text x="216" y="157" style={{fontSize:23}}>{label}</text>
 <text x="418" y="79" className="sc-accent">{n} p⁺</text>
 {levels.map((v,i)=><text key={i} x="418" y={120+i*31}>{'KLMN'[i]} · {v} e⁻</text>)}
 </>
}
function Leaf({x,y,v}){
 return <>
 <g opacity={.2+.8*x/100}><circle cx="68" cy="55" r="55" fill="#ffcb6418"/><circle cx="68" cy="55" r="33" fill="url(#lab-gold)"/>
 {[-1,0,1].map(i=><path key={i} d={'M'+(92+i*13)+' 91l78 65'} stroke="#ffe297" strokeWidth="3" fill="none" className={x?'sc-stream':''}/>)}</g>
 <path d="M255 266Q231 215 265 89" fill="none" stroke="#52ad75" strokeWidth="10"/>
 <path d="M248 206Q146 237 118 138Q216 116 248 206" fill="url(#lab-leaf)"/>
 <path d="M253 150Q204 28 362 29Q378 158 253 150" fill="url(#lab-leaf)"/>
 <path d="M248 235Q247 149 389 179Q342 263 248 235" fill="url(#lab-leaf)"/>
 <path d="M247 206Q194 169 125 140M252 151L356 36M247 234L380 181M284 114L285 72M284 114L337 108M308 90V55M308 90L343 80M199 177L161 185M199 177L186 144M302 213L319 232M302 213L311 184" stroke="#b8f9a6" opacity=".76" fill="none" strokeWidth="3"/>
 <path d="M174 246H322L312 298H184Z" fill="#b75a48"/><rect x="159" y="233" width="180" height="23" rx="8" fill="#eb9872"/>
 <text x="436" y="82">CO₂</text><path d="M455 103H365" className={y?'sc-stream':''} opacity={y/100} stroke="#9ee7ff" strokeWidth="5"/>
 <text x="120" y="248">O₂</text>
 {v>0&&[0,1,2,3].map(i=><circle key={i} cx={220-i*6} cy={211+i*6} r={4+i} fill="#abf8dc" className="sc-air" style={{animationDuration:1.5+3*(1-v/100)+'s',animationDelay:-1.1*i+'s'}}/>)}
 </>
}
function Chain({x,y,v}){
 return <>
 {[['Трава',x],['Коник',x*y/100],['Жаба',v]].map(([name,n],i)=><g key={i} transform={'translate('+(84+i*166)+' 0)'}>
  <circle cx="0" cy="118" r="56" fill="#16484b" stroke="#4aa892" strokeWidth="2"/>
  <text x="0" y="41">{name}</text>
  <text x="0" y="218" className="sc-accent">{fmt(n)}</text><text x="0" y="244">кДж</text>
  {i!==2&&<><path d="M60 118H105" stroke="#93e9c1" strokeWidth="4" className="sc-stream"/><path d="M100 110L109 118L100 126" fill="none" stroke="#b0ffe0" strokeWidth="3"/><text x="83" y="93">{y}%</text></>}
  {i===0?<path d="M-9 151Q-15 109-41 97Q-9 101 0 129Q-4 91 20 75Q7 110 8 132Q21 107 45 111Q19 129 17 151Z" fill="url(#lab-leaf)"/>:i===1?<g stroke="#bcf77d" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
  <path d="M-30 145L-5 141L-15 99L11 121L26 147M26 104L33 80M30 107L44 93" fill="none"/><path d="M-41 121Q0 109 27 118Q3 147-41 121" fill="#84b345"/><circle cx="24" cy="113" r="10" fill="#96de48"/><circle cx="28" cy="111" r="3" fill="#18383a" stroke="none"/></g>:
  <g><ellipse cx="0" cy="124" rx="42" ry="29" fill="#73c95a"/>{[-19,19].map(cx=><g key={cx}><circle cx={cx} cy="103" r="15" fill="#e7ffd7" stroke="#73c95a" strokeWidth="5"/><circle cx={cx} cy="102" r="6" fill="#1d3931"/></g>)}<path d="M-21 128Q0 147 21 128" strokeWidth="3" stroke="#23503e" fill="none"/></g>}
 </g>)}
 </>
}

const scenes={pendulum:Pendulum,light:Light,gas:Gas,atom:Atom,leaf:Leaf,chain:Chain};
export default function Scene({id,title,x,y,v}){
 const Model=scenes[id];
 return <svg className="sc-svg" role="img" viewBox="0 0 500 300" aria-label={title} textAnchor="middle">
 <defs>
  <pattern id="lab-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#89bdfa" opacity=".12"/></pattern>
  <filter id="lab-shadow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="1" dy="6" stdDeviation="5" floodColor="#02091c" floodOpacity=".55"/></filter>
  <linearGradient id="lab-steel"><stop stopColor="#48618a"/><stop offset=".35" stopColor="#d4eaff"/><stop offset=".85" stopColor="#718cbc"/><stop offset="1" stopColor="#42577e"/></linearGradient>
  <linearGradient id="lab-water" x2="0" y2="1"><stop stopColor="#296b99"/><stop offset="1" stopColor="#14355f"/></linearGradient>
  <linearGradient id="lab-leaf" x2=".75" y2="1"><stop stopColor="#b5f663"/><stop offset=".6" stopColor="#56c573"/><stop offset="1" stopColor="#147960"/></linearGradient>
  {[['gold','#fffbd9','#ffc05d','#bc5724'],['dot','#ffffff','#81ffea','#329baf'],['core','#b6adff','#6a5bc5','#33276b']].map(([name,a,b,c])=><radialGradient key={name} id={'lab-'+name} cx=".32" cy=".26" r=".78"><stop stopColor={a}/><stop offset=".55" stopColor={b}/><stop offset="1" stopColor={c}/></radialGradient>)}
 </defs>
 <rect width="500" height="300" fill="url(#lab-grid)"/>
 <Model x={x} y={y} v={v}/>
 </svg>
}
