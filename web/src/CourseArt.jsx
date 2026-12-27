import React from 'react';

// Each symbol uses the same light source. The rim and stars pick up the course colour.
const tones={
 'ukr-mova':'#73e4d2','ukr-lit':'#bea3ff','world-lit':'#ffb478',english:'#87bdff',
 math:'#72d6ff',algebra:'#95bcff',geometry:'#ffcb77',biology:'#87e695',geography:'#61e2cd',
 physics:'#bca1ff',chemistry:'#55e1e1',science:'#b9ed77',history:'#fec489',
 'history-ukraine':'#ffcf6c','world-history':'#f4ac7b',civics:'#acacf9',law:'#eecb88',
 informatics:'#72defa',technology:'#ffad82',art:'#ff99c9',health:'#ff929c',pe:'#95e1a9',
 finance:'#8de4c3',ethics:'#d0afff',defense:'#90dcd2'
};
export const courseTone=slug=>({'--course':tones[slug]||'#98d6ff'});

function Emblem({slug,paint}){
 const ice='#effaff',gold='#ffd284',ink='#182b4b',sky='#62bcff',lilac='#b099ff',leaf='#57e2c6';
 const line=(d,c=ink,width=2)=><path d={d} fill="none" stroke={c} strokeWidth={width}/>;
 switch(slug){
 case 'ukr-mova':return <>
  <path fill={paint} d="M21 77Q24 48 39 34Q59 15 84 14Q83 26 71 37L61 40L71 41Q64 53 52 59L42 60L48 63Q39 70 21 77"/>
  <path fill="#2a999e" d="M21 77Q43 50 84 14Q58 42 48 57L54 57Q41 70 21 77"/>
  {line('M16 84Q40 51 73 25',ice,3)}{line('M32 82Q45 72 49 78T71 76T82 79',gold,3)}
 </>;
 case 'ukr-lit':case 'world-lit':return <g transform={slug==='ukr-lit'?'rotate(-9 50 50)':'rotate(8 50 50)'}>
  <path d="M11 28Q32 24 50 33Q68 24 89 28V76Q67 73 50 82Q33 74 11 76Z" fill={paint}/>
  <path fill="#dbceff" d="M16 24Q40 22 50 31Q62 22 84 24V69Q61 67 50 77Q38 67 16 69Z"/>
  <path fill={ice} d="M18 19Q39 18 50 29L50 73Q39 63 18 64Z"/>
  <path fill="#fff1d5" d="M82 19Q61 18 50 29V73Q61 64 82 64Z"/>
  {line('M50 30V71M25 33Q33 33 43 38M25 42Q34 42 43 47M25 51L38 54M57 39L76 33M57 48L76 42M57 57L71 53','#998cb0',2.5)}
  <path d="M64 22V51L69 46L74 48V19Z" fill={slug==='ukr-lit'?'#fc775e':'#319c9d'}/>
  {slug==='world-lit'&&<><circle cx="31" cy="33" r="16" fill="#347ec1"/><path fill={leaf} d="M17 27L26 19L32 24L29 30L23 31L26 36L32 35L35 40L27 48L22 39Z M36 19L46 26L42 36L35 33L39 26Z"/></>}
 </g>;
 case 'english':return <>
  <path fill="#7466c6" d="M44 40H78Q88 40 88 51V67Q88 77 78 77H75V87L61 77H44Q33 77 33 67V50Q33 40 44 40Z"/>
  <path fill={paint} d="M25 16H62Q73 16 73 29V48Q73 60 61 60H40L23 72V60Q12 59 12 48V28Q12 16 25 16Z"/>
  {line('M28 48L37 27L46 48M32 41H43M59 29V41M59 48V47',ink,4)}
  {line('M54 69H77',ice,3)}
 </>;
 case 'math':case 'algebra':return <g transform="rotate(-10 50 50)">
  <rect x="14" y="16" width="72" height="72" rx="15" fill="#4761ba"/>
  <rect x="14" y="11" width="72" height="72" rx="15" fill={paint}/>
  {slug==='math'?<>{line('M26 31H43M34.5 22V40M58 31H74M27 55L41 69M41 55L27 69M57 62H75M66 54V54.1M66 70V70.1',ink,5)}</>:<>
  {line('M22 49H78M50 18V76','#416697',1.8)}
  {line('M25 26Q50 112 75 26',ink,4)}
  <circle cx="50" cy="69" r="4.5" fill={gold}/><circle cx="67" cy="49" r="4" fill="#fff"/>
  </>}
 </g>;
 case 'geometry':return <g transform="rotate(-12 50 50)">
  <path d="M20 12L89 81V86H15V12Z" fill="#ce773e"/>
  <path fillRule="evenodd" d="M15 10L89 81H15ZM31 47V66H51Z" fill={paint}/>
  <path d="M31 47V66H51Z" fill={ink}/>{line('M24 81V74M35 81V76M46 81V74M57 81V76M68 81V74','#8c5135',2.5)}
  <g transform="rotate(49 63 42)"><rect x="59" y="8" width="9" height="58" rx="2" fill={sky}/><path fill={ice} d="M59 66L63 78L68 66Z"/><path fill="#f27e95" d="M59 15V8H68V15Z"/></g>
 </g>;
 case 'physics':return <>
  {[0,60,120].map((a,i)=><ellipse key={a} rx="40" ry="15" cx="50" cy="50" fill="none" stroke={[sky,lilac,leaf][i]} strokeWidth="3" transform={'rotate('+a+' 50 50)'}/>)}
  <circle cx="50" cy="50" r="10" fill={gold}/><circle cx="47" cy="47" r="3" fill={ice}/>
  {[sky,lilac,leaf].map((color,i)=><g key={color} transform={'rotate('+60*i+' 50 50)'}>
   <circle className="art-electron" cx="0" cy="0" r="5" fill={color} style={{offsetDistance:[56,2,48][i]+'%',animationDelay:-i*1.3+'s'}}/>
  </g>)}
 </>;
 case 'geography':return <>
  {line('M29 13C-20 61 41 115 80 73M50 85V90M34 91H66',gold,5)}
  <circle cx="51" cy="45" r="34" fill="#4784db"/><circle cx="47" cy="41" r="29" fill="#6bb6fa"/>
  <path fill={paint} d="M21 29L30 19L42 14L55 15L57 21L44 28L46 35L35 39L33 47L27 45ZM36 46L54 51L56 57L45 68L43 74L39 66L40 56L34 52ZM76 23L83 34L84 51L78 58L71 45L64 42L63 34Z"/>
  {line('M20 52Q50 42 82 37M32 17Q67 46 62 76','#efffff77',1.5)}
 </>;
 case 'biology':return <g transform="rotate(28 50 50)">
  {[17,26,38,50,62,74,83].map((y,i)=><path key={y} d={'M'+[30,34,44,32,32,44,35][i]+' '+y+'H'+[70,66,56,68,68,56,65][i]} stroke={i%2?gold:'#a7b9ff'} strokeWidth="4"/>)}
  {line('M28 11C28 42 72 38 72 56S28 73 28 89',leaf,6)}
  {line('M72 11C72 42 28 38 28 56S72 73 72 89','#b0f59f',6)}
 </g>;
 case 'chemistry':return <>
  <path d="M39 17V40L16 75Q12 84 25 84H75Q88 84 84 75L61 40V17" fill="#a9d5ff44" stroke={ice} strokeWidth="3"/>
  <path fill={paint} d="M32 58Q43 53 52 57Q62 61 68 58L81 78Q83 81 74 81H25Q16 81 20 77Z"/>
  {line('M35 16H65',sky,7)}{line('M44 23V40L38 49',ice,3)}
  <circle cx="43" cy="67" r="4" fill={ice}/><circle cx="58" cy="73" r="2.5" fill={ice}/><circle cx="53" cy="47" r="4" fill={leaf}/><circle cx="74" cy="32" r="5" fill={lilac}/>
 </>;
 case 'science':return <>
  <path d="M46 60Q20 68 13 31Q47 33 46 60" fill="#58c09f"/>
  <path d="M50 50Q45 16 87 13Q86 54 50 50" fill={paint}/>
  {line('M49 82V51L73 26M49 64L26 42',ice,3)}{line('M22 84Q50 70 78 84',gold,6)}
 </>;
 case 'world-history':return <>
  <circle cx="68" cy="33" r="20" fill={gold}/>
  <path fill="#bd725a" d="M51 74L74 43L93 74Z"/>
  <path fill={paint} d="M7 79L44 21L84 79Z"/>
  <path fill="#cb764e" d="M44 21L84 79H56Z"/>
  {line('M23 59H42M28 51H41M34 43H40M12 82H92','#ffdfa3',3)}
 </>;
 case 'history':return <g transform="rotate(10 50 50)">
  <path d="M26 18Q24 38 47 50Q24 62 26 82H74Q76 62 53 50Q76 38 74 18Z" fill="#a4bce34d" stroke={ice} strokeWidth="3"/>
  <path fill={paint} d="M31 30Q36 41 50 49Q64 40 69 30ZM31 79Q50 57 69 79Z"/>
  {line('M50 48V64',gold,2)}
  {line('M21 14H79M21 86H79',gold,8)}{line('M31 23L32 28M31 74L36 66',ice,3)}
 </g>;
 case 'history-ukraine':return <>
  <path d="M48 12V38" stroke={ice} strokeWidth="3"/>
  <path d="M49 11Q59 7 67 12T84 12V21H49Z" fill="#68beff"/>
  <path d="M49 19Q59 15 67 20T84 20V28Q76 33 67 28T49 27Z" fill={gold}/>
  <path fill={paint} d="M21 50H79V85H21Z"/>
  {[12,64].map(x=><g key={x} transform={'translate('+x+' 35)'}><path fill="#fcc26c" d="M0 0H6V7H10V0H15V7H19V0H24V15H22V50H2V15H0Z"/><path fill={ink} d="M10 22Q12 16 14 22V32H10Z"/></g>)}
  <path d="M41 85V71Q50 56 59 71V85Z" fill={ink}/>
  {line('M11 86H89',ice,3)}
 </>;
 case 'civics':return <>
  {[24,41,58,75].map(x=><g key={x}><rect x={x-5} y="39" width="10" height="34" fill={paint}/>{line('M'+(x-3)+' 41v28',ice,2)}</g>)}
  <path fill={paint} d="M9 34L50 11L91 34V39H9ZM16 72H84V78H16ZM10 80H90V86H10Z"/>
  <path fill={ink} d="M30 31L50 20L70 31Z"/><circle cx="50" cy="27" r="3" fill={sky}/>
 </>;
 case 'law':return <>
  {line('M50 17V78M29 82H71',gold,5)}<g className="balance">{line('M15 32L85 23',gold,5)}
  <circle cx="50" cy="27" r="6" fill={ice}/>
  {[[23,31],[77,24]].map(([x,y])=><g key={x} transform={'translate('+x+' '+y+')'}>{line('M-15 29L0 1L15 29',ice,2)}<path d="M-17 29Q0 57 17 29Z" fill={paint}/></g>)}</g>
 </>;
 case 'informatics':return <>
  <rect x="9" y="17" width="82" height="59" rx="9" fill={paint}/>
  <rect x="14" y="22" width="72" height="49" rx="6" fill={ink}/>
  {line('M36 37L25 47L36 56M64 37L75 47L64 56',leaf,4)}
  {line('M54 33L46 61',gold,4)}{line('M50 76V84M32 85H68',ice,5)}
 </>;
 case 'technology':return <g transform="rotate(16 50 50)">
  {[0,45,90,135].map(n=><rect key={n} x="42" y="9" width="16" height="82" rx="4" fill="#fdad76" transform={'rotate('+n+' 50 50)'}/>)}
  <circle cx="50" cy="50" r="32" fill={paint}/><circle cx="50" cy="50" r="18" fill={ink} stroke="#fbdfb4" strokeWidth="4"/>
  {line('M30 38Q38 25 54 27',ice,3)}
 </g>;
 case 'art':return <>
  <path fillRule="evenodd" fill={paint} d="M83 59C68 62 54 49 53 68C52 94 17 80 13 54C5 9 74 0 87 33Q95 54 83 59ZM67 37A7 7 0 1 0 67 51A7 7 0 1 0 67 37Z"/>
  {[[26,52,sky],[30,34,'#e55469'],[46,25,gold],[38,66,leaf]].map(([x,y,c])=><circle key={x} cx={x} cy={y} r="6" fill={c}/>)}
  {line('M57 81L83 47',gold,6)}<path d="M78 46Q81 31 89 27Q96 44 83 50Z" fill={ink}/>
 </>;
 case 'health':return <>
  <path fill={paint} d="M50 84C-22 35 29 -3 50 28C72 -3 122 35 50 84Z"/>
  {line('M17 51H34L40 40L51 63L60 35L67 51H84',ice,4)}
 </>;
 case 'pe':return <>
  <circle cx="50" cy="50" r="38" fill={paint}/>
  <path d="M50 30L70 44L62 66H38L30 44ZM40 14Q50 10 60 14L50 20ZM14 39L24 42L20 56L12 51ZM86 39L76 42L80 56L88 51ZM23 76L33 74L40 86ZM77 76L67 74L60 86Z" fill={ink}/>
  {line('M50 18V34M22 43L32 46M68 46L78 43M32 77L41 62M68 77L59 62',ink)}
 </>;
 case 'finance':return <>
  {[0,1,2].map(i=><rect x={17+24*i} key={i} y={60-14*i} width="16" height={23+14*i} rx="3" fill={paint}/>)}
  {line('M15 46L36 26L50 31L77 10M62 10H77V24',gold,5)}
 </>;
 case 'ethics':return <>
  <circle cx="36" cy="32" r="15" fill={paint}/><circle cx="68" cy="36" r="12" fill={leaf}/>
  <path d="M42 78Q41 50 68 50Q90 50 90 78Z" fill={leaf}/><path d="M9 81Q8 48 36 48Q64 48 64 81Z" fill={paint}/>
  {line('M27 64L34 71L48 58',ink,4)}
 </>;
 default:return <><path fill={paint} d="M14 23L50 10L86 23V45Q84 72 50 89Q16 72 14 45Z"/>{line('M31 48L45 61L70 33',ink,6)}</>;
 }
}
export default function CourseArt({slug}){
 const id=React.useId();
 const index=Object.keys(tones).indexOf(slug);
 const motion={...courseTone(slug),'--drift':(4.1+index%7*.41)+'s','--tilt':(index%2?-1:1)*(3+index%4)+'deg','--lag':-index*.91+'s'};
 return <svg className="course-art" data-course={slug} style={motion} viewBox="-8 -8 116 116" aria-hidden="true" focusable="false">
  <defs><linearGradient id={id} x1="20%" y1="0%" x2="80%" y2="100%">
   <stop stopColor="#f1faff"/><stop offset=".34" stopColor="var(--course)"/><stop offset="1" stopColor="var(--course)" stopOpacity=".69"/>
  </linearGradient></defs>
  <g className="course-motion"><g className="course-symbol" strokeLinejoin="round" strokeLinecap="round"><Emblem slug={slug} paint={'url(#'+id+')'}/></g></g>
  <path className="course-glints" fill="#fff4cb" d="M11 0L13 8L20 10L13 12L11 20L9 12L2 10L9 8ZM89 76L91 84L100 87L91 89L89 98L87 89L79 87L87 84Z"/>
 </svg>
}

export function CourseProgress({done,total}){
 const percent=total?Math.min(100,100*done/total):0;
 return <div className="course-progress"><div className="course-track" aria-hidden="true"><i style={{width:percent+'%'}}/></div>
  <div className="course-tally"><span>Пройдено</span> <b>{done} / {total.toLocaleString('uk')}</b></div></div>
}
