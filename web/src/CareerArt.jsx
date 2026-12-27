import React,{useId} from "react";
import "./careerArt.css";

const palette={
 digital:'#62ecff',engineering:'#ffa45e',science:'#6ff3be',health:'#ff7da7',education:'#ffc673',
 public:'#ffdb78',design:'#cc92ff',media:'#f797ef',business:'#4ce2c3',logistics:'#5ecfff',
 agriculture:'#c2ef65',hospitality:'#ffa474',crafts:'#f4c16d',sport:'#ffae56'
};
const sky='#81e8ff',white='#f6faff',gold='#ffcd6c',dark='#162444',mint='#69f5ce';
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const delay=i=>({animationDelay:-i*.3+'s'});

function Scene({slug,paint,alloy,glass,accent}){
 const path=(d,stroke=white,w=3,cls='')=><path d={d} fill="none" stroke={stroke} strokeWidth={w} className={cls}/>;
 const box=(x,y,w,h,r,fill)=><rect x={x} y={y} width={w} height={h} rx={r} fill={fill}/>;
 const dot=(x,y,r,fill)=><circle cx={x} cy={y} r={r} fill={fill}/>;
 const gear=(x,y,k,reverse)=><g transform={'translate('+x+' '+y+') scale('+k+')'}>
   <g transform={reverse?'rotate(22.5)':''}><g className={reverse?'ca-reverse':'ca-drive'}>
    {times(8,i=><rect key={i} x="-6" y="-38" width="12" height="17" fill={reverse?alloy:paint} rx="3" transform={'rotate('+i*45+')'}/>)}
    {dot(0,0,31,reverse?alloy:paint)}{dot(0,0,18,dark)}{dot(0,0,11,reverse?paint:alloy)}{dot(0,0,6,glass)}
   </g></g>
 </g>;
 switch(slug){
 case 'digital':return <>
  {box(56,26,128,87,9,alloy)}{box(60,30,120,79,6,glass)}
  {path('M64 45H176','#d2e7ff42',1)}
  {['#ff859a',gold,mint].map((c,i)=><circle key={c} cx={70+i*8} cy="38" r="2.2" fill={c}/>)}
  {path('M90 61L77 73L90 85M111 61L124 73L111 85',accent,5,'ca-code')}
  {path('M106 57L95 89',gold,4)}
  {times(4,i=><rect className="ca-type" style={delay(4-i)} key={i} x="137" y={57+i*10} width={i%2?20:29} height="4" rx="2" fill={i===1?gold:white}/>)}
  <path d="M56 111H184L204 125Q206 132 197 132H43Q34 132 36 125Z" fill={alloy}/>
  <path d="M64 114H176L184 120H56Z" fill={dark}/>{box(103,123,34,4,2,glass)}
 </>;
 case 'engineering':return <>
  {path('M58 105V37H113M140 125H190V67',sky,2,'ca-dash')}
  {gear(95,83,1.36,false)}{gear(160,57,.8,true)}
  {dot(58,37,4,white)}{dot(190,67,4,white)}
 </>;
 case 'science':return <>
  {path('M124 48C190 31 194 124 123 124',alloy,15)}
  {box(72,121,102,11,5,alloy)}{box(71,97,66,7,3,paint)}
  <g className="ca-lens">
   <path d="M110 47L94 94L120 94L119 50Z" fill={accent} opacity=".22"/>
   <g transform="rotate(26 122 50)">{box(114,13,16,58,4,alloy)}{box(106,28,32,42,6,paint)}{box(108,63,28,9,3,glass)}{box(110,12,24,7,3,dark)}</g>
  </g>{dot(146,61,14,glass)}{dot(146,61,8,paint)}{box(87,92,37,5,2,sky)}
 </>;
 case 'health':return <>
  <g className="ca-heart">
   <path d="M120 132C87 110 50 80 61 48Q81 12 120 44Q159 12 179 48C190 80 153 110 120 132Z" fill={paint}/>
   {path('M73 57Q77 40 94 41','#ffffff9c',6)}
  </g>
  {path('M39 78H90L103 63L116 100L133 50L144 78H201',dark,8)}
  {path('M39 78H90L103 63L116 100L133 50L144 78H201',white,4,'ca-pulse')}
 </>;
 case 'education':return <>
  <path fill={paint} d="M44 48Q80 34 120 60Q160 34 196 48V124Q150 113 120 135Q90 115 44 124Z"/>
  <path fill={alloy} d="M50 39Q90 34 120 55Q150 34 190 39V115Q147 106 120 128Q93 106 50 115Z"/>
  {times(4,i=><g key={i}>{path('M62 '+(57+12*i)+'q25 -1 43 9','#6975ad',3)}{path('M135 '+(66+12*i)+'q18 -10 43 -9','#6975ad',3)}</g>)}
  <path className="ca-page" fill={white} d="M120 55Q150 29 184 33V105Q150 99 120 128Z"/>
  {path('M120 55V127','#869bd1',2)}
  <path fill="#ff708d" d="M161 40V84L170 78L179 84V38Z"/>
 </>;
 case 'public':return <>
  {box(116,31,8,97,4,alloy)}{box(88,121,64,11,5,paint)}
  <g className="ca-scale">{path('M58 47H182',gold,7)}
   {[65,175].map(x=><g key={x} transform={'translate('+x+' 47)'}><g className="ca-pan">
    {path('M-25 42L0 0L25 42',white,2)}<path fill={paint} d="M-28 41H28Q24 61 0 61Q-24 61 -28 41"/>
   </g></g>)}
  </g>{dot(120,47,11,paint)}{dot(120,47,5,white)}
 </>;
 case 'design':return <>
  {path('M120 15L198 56V104L120 143L42 104V56ZM42 56L120 96L198 56M120 96V143',accent,1.6,'ca-dash')}
  <g className="ca-cube">
   <path fill={alloy} d="M120 24L173 52L120 80L67 52Z"/>
   <path fill={paint} d="M67 52L120 80V132L67 103Z"/>
   <path fill={glass} d="M173 52L120 80V132L173 103Z"/>
   {path('M67 52L120 80L173 52M120 80V132','#fff9',2)}
   {dot(120,80,4,white)}
  </g>
 </>;
 case 'media':return <>
  {times(12,i=><rect key={i} className="ca-sound" style={delay(i*3%7)} x={i<6?33+i*8:141+i*8} y={74-([9,18,31,13,22,8][i%6])} width="5" height={2*[9,18,31,13,22,8][i%6]} rx="2.5" fill={i%2?accent:sky}/>)}
  {path('M87 66V73A33 33 0 0 0 153 73V66M120 106V129M98 130H142',alloy,7)}
  {box(97,19,46,76,23,paint)}
  {times(4,i=><path key={i} d={'M98 '+(43+i*10)+'h13m18 0h13'} stroke={dark} strokeWidth="4"/>)}
 </>;
 case 'business':return <>
  {path('M48 39V127H193',alloy,3)}
  {times(4,i=><rect key={i} className="ca-bars" style={delay(4-i)} x={65+31*i} y={93-13*i} width="21" height={28+13*i} rx="4" fill={paint}/>)}
  {path('M60 78L98 45L128 54L181 20M157 20H181V43',gold,5,'ca-trend')}
 </>;
 case 'logistics':return <>
  <g className="ca-rail">{times(10,i=><path key={i} d={'M'+(30+i*20)+' 120l-8 9'} stroke={white} strokeWidth="4"/>)}</g>
  {path('M23 118H217',sky,4)}
  <g className="ca-train">
   {dot(85,104,13,alloy)}{dot(158,104,13,alloy)}
   <path d="M41 43H140Q155 43 167 56L199 88Q211 105 189 105H41Z" fill={alloy}/>
   <path fill={glass} d="M129 51H146Q154 52 161 60L179 78H129Z"/>
   {times(3,i=><rect key={i} x={49+i*26} y="52" width="20" height="25" fill={glass} rx="4"/>)}
   {path('M42 90H174',accent,6)}{dot(190,94,5,gold)}
  </g>
 </>;
 case 'agriculture':return <>
  <ellipse cx="120" cy="121" rx="62" ry="14" fill={glass}/>
  {path('M120 120Q115 83 127 48',mint,6)}
  <g className="ca-sprout">
   <path fill={paint} d="M121 75Q120 21 182 22Q176 75 121 75M120 94Q61 93 56 43Q115 44 120 94"/>
   {path('M78 61L118 93M122 74L164 38','#fffd',3)}
  </g>{path('M79 123Q120 103 161 123',gold,6)}
 </>;
 case 'hospitality':return <>
  {box(40,117,160,10,5,paint)}{box(52,127,136,5,2,glass)}
  {times(3,i=><path className="ca-steam" key={i} style={delay(i*2)} d={'M'+(91+i*29)+' 113q-9 -8 0 -15t0 -15'} stroke={white} strokeWidth="3" fill="none"/>)}
  <g className="ca-lid">{dot(120,48,10,paint)}
   <path fill={alloy} d="M52 108A68 58 0 0 1 188 108Z"/>
   {path('M71 94Q79 72 104 65',white,6)}{box(46,106,148,8,4,paint)}
  </g>
 </>;
 case 'crafts':return <>
  {box(63,108,126,23,4,paint)}{path('M83 119H142M150 119H170',dark,2)}
  {path('M93 81V108M86 81H100',alloy,5)}
  <g className="ca-hammer">
   {path('M99 55L166 101',paint,14)}
   <path fill={alloy} d="M74 69L107 18Q132 21 141 46L118 39L91 81Z"/>
  </g>
  <path className="ca-spark" d="M69 77L55 70M70 91L53 94M78 66L73 51" stroke={gold} strokeWidth="4"/>
 </>;
 case 'sport':return <>
  <path fill={alloy} d="M74 24H166V78Q120 115 74 78Z"/>
  {path('M88 39H53Q53 77 94 77M152 39H187Q187 77 146 77',gold,7)}
  <path fill={paint} d="M76 24H164Q163 89 126 92V110H146V123H94V110H114V92Q77 89 76 24"/>
  {box(84,120,72,12,4,glass)}{box(71,18,98,10,5,alloy)}
  <path className="ca-prize" fill={white} d="M120 35L126 48L140 50L130 61L132 75L120 68L108 75L110 61L100 50L114 48Z"/>
 </>;
 default:return null;
 }
}

const gestures={
 digital:['type','grow','shield'],engineering:['scan','spin','lift'],science:['sprout','mix','fold'],
 health:['beat','dash','scan'],education:['fold','idea','dial'],public:['balance','meet','build'],
 design:['fit','spin','build'],media:['voice','clap','mix'],business:['grow','idea','fold'],
 logistics:['dash','build','signal'],agriculture:['sprout','step','mix'],hospitality:['mix','lift','dial'],
 crafts:['idea','spin','saw'],sport:['swing','grow','dash']
};
export function JobIcon({slug,index,icon}){
 const id=Object.keys(gestures).indexOf(slug)*3+index;
 const gesture=gestures[slug]?.[index]||'lift';
 return <span aria-hidden="true" className="profession-icon ca-job" style={{'--hue':palette[slug],'--tempo':(2.75+id*17%43*.046)+'s'}}>
  <span className={'job-'+gesture}>{icon}</span>
  <i/><i/><i/>
 </span>;
}

export default function CareerArt({direction}){
 const {slug}=direction,id=useId().replace(/:/g,'');
 const accent=palette[slug]||sky;
 const ref=name=>'url(#'+id+name+')';
 return <svg className="ca-scene" viewBox="0 0 240 154" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" style={{'--hue':accent}}>
  <defs>
   {[['paint',white,accent,'#6260bf'],['alloy',white,'#dce8ff','#828adf'],['glass','#464e93','#27305c','#101933']].map(([key,a,b,c])=>
    <linearGradient id={id+key} key={key} x1="12%" y1="0%" x2="75%" y2="100%"><stop stopColor={a}/><stop offset=".44" stopColor={b}/><stop offset="1" stopColor={c}/></linearGradient>)}
   <radialGradient id={id+'light'}><stop stopColor={accent} stopOpacity=".36"/><stop offset="1" stopColor={accent} stopOpacity="0"/></radialGradient>
  </defs>
  <ellipse cx="120" cy="77" rx="119" ry="77" fill={ref('light')}/>
  <ellipse cx="120" cy="135" rx="57" ry="6" fill="#050925" opacity=".6"/>
  {times(10,i=><circle key={i} cx={i%2?207+i*3:29-3*i} cy={24+i*31%102} r={1+i%3*.4} fill={accent} opacity=".7"/>)}
  <g className="ca-object"><Scene slug={slug} accent={accent} paint={ref('paint')} alloy={ref('alloy')} glass={ref('glass')}/></g>
  <path className="ca-star" fill={white} d="M40 16L42 23L49 25L42 27L40 34L38 27L31 25L38 23ZM203 76L205 81L210 83L205 85L203 90L201 85L196 83L201 81Z"/>
 </svg>;
}
