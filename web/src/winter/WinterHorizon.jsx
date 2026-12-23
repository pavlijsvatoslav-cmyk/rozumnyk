import {useSky} from '../Atmosphere.jsx';
import React from 'react';

// Illustration behind the WebGL figure. A fixed sky keeps the pause control meaningful.
export default function WinterHorizon(){
 const {phase}=useSky();
 return <div className="winter-horizon" aria-hidden="true"><svg width="100%" height="100%" viewBox="0 0 900 660" preserveAspectRatio="none" aria-hidden="true" focusable="false">
 <defs>
  <linearGradient id="dusk" x2="0" y2="1"><stop stopColor="var(--zenith)"/><stop offset=".45" stopColor="var(--middle)"/><stop offset=".7" stopColor="var(--horizon)"/><stop offset=".86" stopColor="#fab496"/><stop offset="1" stopColor="#828cc7"/></linearGradient>
  <linearGradient id="curtain" x1=".2" y1="1" x2=".68" y2=".2"><stop stopColor="#38d6cb" stopOpacity=".06"/><stop offset=".43" stopColor="#51edd1" stopOpacity=".45"/><stop offset=".7" stopColor="#af78ff" stopOpacity=".45"/><stop offset="1" stopColor="#807aff" stopOpacity="0"/></linearGradient>
  <radialGradient id="luna"><stop stopColor="#fff5cf" stopOpacity=".47"/><stop offset="1" stopColor="#ffe6aa" stopOpacity="0"/></radialGradient>
  <linearGradient id="snowlight" x1="0" y1="0" x2=".2" y2="1"><stop stopColor="#9bb8dd"/><stop offset=".4" stopColor="#50689e"/><stop offset="1" stopColor="#13253f"/></linearGradient>
  <g id="wood"><path fill="currentColor" d="M0 0L-10 33L-5 30L-16 58L-7 54L-22 81L-10 77L-26 104L-3 100V113H3V100L26 104L10 77L22 81L7 54L16 58L5 30L10 33Z"/>
  <path fill="#cdeaff" opacity=".38" d="M0 0L-10 33L-3 25L0 27L4 22L9 30ZM-6 33L-17 59L-7 50L-3 53L0 43L12 52L6 32L5 40L0 35L-6 46ZM-10 60L-22 81L-13 75L-10 77L-5 65L-1 74L8 66L17 73L10 56L2 62L-7 57Z"/></g>
  <path id="spark-ice" fill="#d5f8ff" d="M0 -10L1 -2L8 0L1 2L0 10L-1 2L-8 0L-1 -2Z"/>
 </defs>
 <rect width="900" height="660" fill="url(#dusk)"/>
 <g className="sky-ribbons"><path fill="url(#curtain)" d="M-10 311C286 59 326 261 494 205S618 29 911 60V-5H-10Z"/>
 <path fill="url(#curtain)" opacity=".67" d="M-10 330C273 100 379 258 498 210S663 48 912 104V-6H-10Z"/>
 <path d="M17 372C283 85 304 295 524 200S711 43 908 91" fill="none" stroke="#a8ffea" strokeOpacity=".18"/>
 </g><circle cx="769" cy="156" r="116" fill="url(#luna)"/>
 
 {phase!=='day'&&Array.from({length:118},(_,i)=><circle key={i} cx={17+(i*271%879)} cy={i*i*31%421} r={i%11===0?2.1:i%4===0?1.4:.9} opacity={.3+(i%5)/7} fill="#edf8ff"/>)}
 {[[263,85,1],[283,256,.7],[682,228,.75],[862,78,.74],[125,159,1],[358,130,.55],[725,50,.6],[815,279,1]].map(([x,y,n])=><use key={x} href="#spark-ice" transform={'translate('+x+' '+y+') scale('+n+')'}/>)}
 <path fill="#53639c" d="M0 415L141 349L201 386L322 302L408 388L615 410L829 296L900 350V660H0Z"/>
 <path fill="#a1add5" d="M203 386L322 302L374 355L331 334L323 348L309 342L302 356L275 353ZM717 356L829 296L895 347L841 325L825 337L822 327L793 347L788 337Z"/>
 <path fill="#354b7a" d="M0 405L103 361L144 379L226 313L404 459L608 490L754 361L804 404L874 348L910 365V658H0Z"/>
 <path fill="#8095c0" d="M154 371L226 313L315 386L265 362L250 366L228 344L208 369L197 360ZM683 426L754 361L802 402L761 386L746 401L750 382ZM804 405L874 348L908 364L874 366L856 388L850 381Z"/>
 <path fill="#253d62" d="M0 381Q192 404 380 515L570 544Q779 455 900 400V660H0Z"/>
 {Array.from({length:36},(_,i)=><use key={i} href="#wood" color="#253e63" transform={'translate('+i*26+' '+(352+Math.sin(i*.1)*102-i*19%46)+') scale('+(0.38+i%5*.125)+')'}/>)}
 <path fill="#879ed0" d="M0 440Q388 569 586 539Q724 475 900 459V660H0Z"/>
 <g transform="translate(766 419)">
  <path fill="#3c3252" d="M0 47L28 12L88 17V58L0 69Z"/><path fill="#674055" d="M0 47L27 12L51 45V63L0 69Z"/>
  <path fill="#242944" d="M28 12H74L102 42H50Z"/><path fill="#d2e0fd" d="M-8 47L24 7L76 6L102 38H51L26 17L0 48Z"/>
  <path fill="#35344b" d="M62 -4H73V20H62Z"/><path fill="#ffdb8c" d="M17 41H35V57H17ZM62 46H78V56H62Z"/>
  <path stroke="#975048" strokeWidth="2" d="M26 41V57M17 49H35M70 46V56"/>
  <circle cx="25" cy="49" r="30" fill="url(#luna)"/>
 </g>
 <path fill="url(#snowlight)" d="M0 492Q281 491 484 567Q689 540 900 465V660H0Z"/>
 {[[37,299,2.25],[97,383,1.3],[172,387,1.55],[211,443,.89],[246,466,.8],[738,420,.86],[711,456,.67],[868,329,1.7],[903,292,2.35],[830,476,1.2],[119,486,1.22],[52,434,2.1]].map(([x,y,n],i)=><use key={x} href="#wood" color={i>8?'#122846':'#18345a'} transform={'translate('+x+' '+y+') scale('+n+')'}/>)}
 <path fill="#122342" d="M0 539Q180 537 355 602Q537 636 900 530V660H0Z"/>
 <path fill="#0c1a32" d="M0 575Q215 614 500 620Q703 631 900 570V660H0Z"/>
 </svg>
 <svg className="winter-crescent" viewBox="713 102 112 112">{phase!=='night'?<circle cx="769" cy="158" r="39" fill="#fff3c7"/>:<path fill="#fff1c6" d="M777 114A42 42 0 1 0 810 180A39 39 0 0 1 777 114"/>}</svg>
 </div>
}
