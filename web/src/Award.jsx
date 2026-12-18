import React,{useRef,useState} from 'react';

export function Trophy(){
 return <svg viewBox="0 0 430 295" aria-hidden="true" className="pf-art">
  <defs>
   <linearGradient id="pf-t"><stop stopColor="#db6715"/><stop offset=".16" stopColor="#ffbd3b"/><stop offset=".29" stopColor="#fff3a4"/><stop offset=".58" stopColor="#ffce4e"/><stop offset=".87" stopColor="#ec8222"/><stop offset="1" stopColor="#ffd779"/></linearGradient>
   <linearGradient id="pf-base" x2="0" y2="1"><stop stopColor="#ab93ff"/><stop offset="1" stopColor="#5131ae"/></linearGradient>
   <path id="pf-star" d="M0-23 7-8 24-6 12 6 15 23 0 14-15 23-12 6-24-6-7-8Z"/>
   <g id="pf-side">
    <path d="M131 66H98Q103 139 168 145" stroke="#ad4d20" strokeWidth="14" fill="none" strokeLinejoin="round"/>
    <path d="M131 62H98Q103 135 168 141" stroke="url(#pf-t)" strokeWidth="13" fill="none" strokeLinejoin="round"/>
    <path d="M158 251Q54 224 47 129" fill="none" stroke="#84d6cd" strokeWidth="3"/>
    {Array.from({length:6},(_,i)=><g key={i} transform={'translate(47 129) rotate('+(-i*13)+' 124 0)'}>
      <path d="M0 0Q-31-5-31-33Q-4-27 0 0" fill="#50b7ad"/><path d="M1 0Q-3-23 19-32Q23-11 1 0" fill="#93edce"/>
    </g>)}
   </g>
  </defs>
  <ellipse cx="215" cy="267" rx="108" ry="12" fill="#050824" opacity=".45"/>
  {[133,159,183].map(r=><circle key={r} cx="215" cy="143" r={r} stroke="#b6abff" fill="none" opacity=".11"/>)}
  <use href="#pf-side"/><use href="#pf-side" transform="translate(430 0) scale(-1 1)"/>
  <g className="pf-spark">{[[42,62,0.38],[384,32,.56],[335,196,.24],[156,16,.23],[112,195,.36],[292,26,.22]].map(([x,y,s],i)=><use key={i} href="#pf-star" fill={['#ffdf79','#b697ff','#96eed6'][i%3]} transform={'translate('+x+' '+y+') scale('+s+') rotate('+(i%2?18:-19)+')'}/>)}</g>
  <path d="M199 160Q209 210 163 217V229H267V217Q221 210 231 160" fill="url(#pf-t)"/>
  <ellipse cx="215" cy="173" rx="28" ry="16" fill="#c45711"/>
  <path d="M126 48Q128 170 215 181Q302 170 304 48" fill="url(#pf-t)"/>
  <path d="M142 53Q149 129 188 152Q156 111 163 52" fill="#fff" opacity=".36"/>
  <rect x="117" y="37" width="196" height="21" rx="10" fill="url(#pf-t)"/>
  <rect x="124" y="39" width="176" height="4" rx="2" fill="#fff6be"/>
  <circle cx="215" cy="109" r="35" fill="#d87314"/><circle cx="215" cy="107" r="33" fill="#ffb02e" stroke="#fff19e" strokeWidth="3"/>
  <use href="#pf-star" x="215" y="109" fill="#bb570d"/><use href="#pf-star" x="215" y="105" fill="#fff4b3"/>
  <rect x="148" y="223" width="134" height="38" rx="8" fill="url(#pf-base)"/>
  <rect x="139" y="254" width="152" height="13" rx="6" fill="#432575"/>
  <rect x="177" y="231" width="76" height="17" rx="4" fill="url(#pf-t)"/>
 </svg>
}

export function Medal({i,earned}){
 const marks=['M12 24l8 8 16-17','M23 11l-7 14h8l-2 12 11-16h-9l4-10','M11 31l13-20 13 20ZM15 26h18','M10 32l8-15 6 8 4-7 10 14Z','M13 13h22v7q0 10-11 10T13 20ZM24 30v6m-6 0h12','M24 10l5 9 10 2-8 7 2 10-9-5-9 5 2-10-8-7 10-2Z'];
 return <svg viewBox="0 0 48 55" aria-hidden="true" width="48" height="55" className={'pf-medal'+(earned?'':' pf-muted')}>
 <path fill="#8460f6" d="M12 32 8 55l9-4 6 4 2-21M36 32l4 23-9-4-6 4-2-21"/>
 <circle cx="24" cy="25" r="22" fill="#b65e18"/><circle cx="24" cy="23" r="22" fill="#ffdf8e"/>
 <circle cx="24" cy="23" r="18" fill="#faaf44"/>
 <path d={marks[i]} fill="none" stroke="#703812" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>
}

export function Certificate({badge,grade}){
 const svg=useRef(null),[name,setName]=useState(''),[error,fail]=useState(false);
 async function download(){
  fail(false);
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg.current)],{type:'image/svg+xml;charset=utf-8'}));
  try{
   const image=new Image();image.src=url;await image.decode();
   const paper=document.createElement('canvas');paper.width=2400;paper.height=1680;
   paper.getContext('2d').drawImage(image,0,0,2400,1680);
   const a=document.createElement('a');a.download='Rozumnyk-'+grade+'-'+(badge.index+1)+'.png';a.href=paper.toDataURL('image/png');a.click();
  }catch{fail(true)}finally{URL.revokeObjectURL(url)}
 }
 const date=new Date().toLocaleDateString('uk-UA');
 return <section className="pf-cert" id="award">
 <div className="pf-head"><div><h2>Мій сертифікат</h2><p>Пам’ятна відзнака за поступ у цьому браузері. Вона не є офіційним документом.</p></div>
 <label>Ім’я або псевдонім (необов’язково)<input placeholder="Тільки для цієї копії" maxLength={30} value={name} onChange={e=>setName(e.target.value)}/></label></div>
 <svg translate="no" className="pf-paper" xmlns="http://www.w3.org/2000/svg" ref={svg} viewBox="0 0 1000 700" width="1000" height="700" role="img" aria-label={'Сертифікат за досягнення «'+badge.title+'»'} fontFamily="Arial, sans-serif" textAnchor="middle" fill="#172849">
  <rect width="1000" height="700" fill="#172849"/><rect x="22" y="22" width="956" height="656" rx="8" fill="#fffaf0" stroke="#e4ba68" strokeWidth="6"/>
  <rect x="40" y="40" width="920" height="620" rx="4" fill="none" stroke="#b88d44" strokeWidth="1.5"/>
  {[[40,40,1,1],[960,40,-1,1],[960,660,-1,-1],[40,660,1,-1]].map(([x,y,a,b])=><g key={x+'-'+y} transform={'translate('+x+' '+y+') scale('+a+' '+b+')'}>
   <path d="M0 0H149L0 82Z" fill="#6c50ac"/><path d="M0 0V137L55 0Z" fill="#308a83"/><path d="M0 0V66L83 0Z" fill="#172849"/>
  </g>)}
  <text x="500" y="100" fontSize="25" letterSpacing="6" fontWeight="700" fill="#25675f">РОЗУМНИК</text>
  <text x="500" y="195" fontFamily="Georgia, serif" fontSize="69" fontWeight="700">Сертифікат</text>
  <path d="M292 230H708" stroke="#b88d44" strokeWidth="2"/><path d="M490 230 500 220 510 230 500 240Z" fill="#b88d44"/>
  <text x="500" y="314" fontWeight="700" fontSize={Math.min(48,790/Math.max(1,name.trim().length))}>{name.trim()||'За успіхи в навчанні'}</text>
  <text x="500" y="369" fontSize="25">Відзнака «{badge.title}» · {grade} клас</text>
  <text x="500" y="428" fontSize="31" fontWeight="700" fill="#266a66">{badge.description}</text>
  <svg x="441" y="466" width="118" height="130" viewBox="0 0 48 55"><Medal i={badge.index} earned/></svg>
  <text x="255" y="560" fontSize="21">{date}</text><text x="745" y="560" fontSize="21">rozumnyk.pages.dev</text>
  <text x="500" y="627" fontSize="17" fill="#435675">Пам’ятна відзнака за даними на пристрої учня</text>
 </svg>
 <div className="pf-actions"><button className="pf-main" onClick={download}>Завантажити PNG</button><button onClick={()=>window.print()}>Друк або PDF</button></div>
 {error&&<p role="alert">Не вдалося завантажити зображення. Спробуй зберегти PDF через друк.</p>}
 </section>
}
