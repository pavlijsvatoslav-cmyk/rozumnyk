import React, { useEffect, useRef } from "react";
import "./lesson-drawing.css";
import {useSky} from "./Atmosphere.jsx";
import {seedOf,watchCanvas} from "./visualMotion.js";
import { drawUpper, upperCaptions } from "./UpperDiagrams.js";
import { drawNine, nineCaptions } from "./NineDiagrams.js";

const ink="#243453", blue="#2166a5", green="#26765b", amber="#bc611d", pale="#d2e6ed";
function render(canvas, painter, width, height, motion) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  if(canvas.width!==Math.floor(width*ratio))canvas.width=width*ratio;
  if(canvas.height!==Math.floor(height*ratio))canvas.height=height*ratio;
  const c = canvas.getContext("2d");
  if (!c) return;
  c.setTransform(ratio,0,0,ratio,0,0);
  c.clearRect(0,0,width,height);
  c.lineCap="round"; c.lineJoin="round";
  const line=(pts,color=ink,w=2,closed=false)=>{
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=color;c.lineWidth=w;
    if(motion&&color!==pale&&!closed&&w>=1.5)motion.path(pts,color,w);
    if(closed){c.closePath();c.fillStyle=color;c.fill();}else c.stroke();
  };
  const oval=(x,y,rx,ry,color,fill=true)=>{
    motion?.oval(x,y,rx,ry,color,fill);
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){c.fillStyle=color;c.fill();}else{c.strokeStyle=color;c.lineWidth=2;c.stroke();}
  };
  const label=(s,x,y,size=14,color=ink)=>{
    c.fillStyle=color;c.font="600 "+size+"px system-ui";c.textAlign="center";c.fillText(s,x,y);
  };
  const rect=(x,y,w,h,color)=>{motion?.rect(x,y,w,h,color);
    c.fillStyle=color;c.fillRect(x,y,w,h);};
  const arrow=(x,y,X,Y,color=blue)=>{
    line([[x,y],[X,Y]],color,3);const a=Math.atan2(Y-y,X-x);
    for(const v of [-.52,.52])line([[X,Y],[X-9*Math.cos(a+v),Y-9*Math.sin(a+v)]],color,3);
  };
  painter({line,oval,label,rect,arrow});
}

function drawMark(p,mark) {
  const [kind,data]=mark.split(":");const [a,b]=data.split(/[,/]/).map(Number);
  const {line,oval,label,rect}=p;
  if(kind==="bar"){
    for(let i=0;i<b;i++)rect(6+i*126/b,18,126/b-1.8,27,i<a?blue:pale);
    label(a+"/"+b,70,65);
  }else if(kind==="grid"){
    const s=Math.min(18,104/b,60/a);
    for(let r=0;r<a;r++)for(let k=0;k<b;k++)rect((140-b*s)/2+k*s,6+r*s,s-1.5,s-1.5,green);
  }else if(kind==="point"){
    for(let i=-3;i<=3;i++){
      line([[70+i*10,6],[70+i*10,70]],pale,1);line([[38,38+i*10],[102,38+i*10]],pale,1);
    }
    line([[34,38],[108,38]]);line([[70,73],[70,3]]);oval(70+a*10,38-b*10,4,4,amber);label("x",118,43,11);label("y",78,10,11);
  }else if(kind==="angle"){
    const rad=a*Math.PI/180;const x=a>100?70:36,y=57;
    line([[x+45*Math.cos(rad),y-45*Math.sin(rad)],[x,y],[x+48,y]],blue,3);
    const arc=Array.from({length:17},(_,i)=>[x+13*Math.cos(rad*i/16),y-13*Math.sin(rad*i/16)]);
    line(arc,amber);label(a+"°",110,28);
  }else if(kind==="line"){
    line([[9,38],[131,38]]);
    for(let n=-5;n<=5;n++)line([[70+n*11,34],[70+n*11,42]],ink,1);
    label("0",70,60,11);oval(70+a*11,38,5,5,amber);label(String(a),70+a*11,22,14);
  }
}

const captions={
  ...upperCaptions,
  ...nineCaptions,
  equator:"Екватор ділить Землю на Північну й Південну півкулі.",
  meridian:"Меридіан проходить через обидва полюси.",
  coordinates:"Місце на глобусі визначає перетин паралелі й меридіана.",
  scale:"За масштабу 1 : 10 000 один сантиметр на плані відповідає ста метрам на місцевості.",
  contours:"Праворуч горизонталі ближчі одна до одної. Тут схил крутіший.",
  layers:"Зовні до центра розташовані кора, мантія і ядро.",
  frost:"Вода в тріщині замерзає й розширюється.",
  river:"Від витоку річка тече руслом до гирла.",
  root:"Тонкі кореневі волоски торкаються ґрунту й збільшують поверхню поглинання.",
  stem:"Шлях води прямує від коренів угору до листка.",
  leaf:"Світло, вода та вуглекислий газ потрібні для утворення цукрів у листку.",
  stoma:"Отвір продиху міститься між двома замикаючими клітинами.",
  food:"Стрілки ведуть від їжі до її споживача.",
  shadow:"Непрозора кулька перекриває частину променів. На екрані видно тінь.",
  circuit:"Батарейка й лампа з’єднані двома провідниками у замкнене коло.",
  solid:"У твердому тілі частинки коливаються біля своїх місць.",
  liquid:"У рідині частинки близькі, але можуть переміщуватися.",
  gas:"Частинки газу далеко одна від одної й розподіляються по посудині.",
  settle:"Пісок осідає, а над ним залишається шар води.",
  filter:"Паперовий фільтр затримує піщинки, а вода проходить крізь нього.",
  rails:"На перспективному зображенні рейки прямують до однієї точки сходження.",
  sphere:"Світлий бік кулі повернутий до лампи. Протилежний бік темніший.",
  cast:"Кулька затуляє світло. На поверхні за нею лежить падаюча тінь.",
  radius:"Радіус з’єднує центр кола з точкою на колі.",
  diameter:"Діаметр з’єднує дві точки кола й проходить через його центр."
};

function drawDiagram(p,key,t=0){
  if (nineCaptions[key]) {
    drawNine(p,key);
    return;
  }
  if (upperCaptions[key]) {
    drawUpper(p,key);
    return;
  }
  const {line,oval,label,rect,arrow}=p;
  if(["equator","meridian","coordinates"].includes(key)){
    oval(155,65,57,57,"#aedbd3");oval(155,65,57,57,ink,false);
    oval(155,65,25,57,key==="equator"?pale:amber,false);
    line([[98,65],[212,65]],key==="meridian"?pale:blue,3);
    if(key==="coordinates"){
      line([[104,43],[206,43]],blue);oval(178,43,5,5,ink);
      label("перетин",237,37,13);line([[182,41],[209,35]]);
    }else{label("Пн.",155,10,11);label("Пд.",155,136,11);}
  }else if(key==="scale"){
    line([[42,56],[276,56]],ink,3);
    for(let i=0;i<4;i++){line([[42+78*i,49],[42+78*i,65]]);label(i+" см",42+78*i,39);label(i*100+" м",42+i*78,90);}
  }else if(key==="contours"){
    for(let i=0;i<5;i++)oval(151+i*11,65,100-i*17,52-i*9,green,false);
    label("пологіше",59,132);label("крутіше",240,132);
  }else if(key==="layers"){
    oval(108,69,56,56,"#6c6850");oval(108,69,51,51,"#eaa15a");oval(108,69,26,26,"#ffe074");
    for(const [s,x,y,Y] of [["кора",146,28,20],["мантія",144,61,61],["ядро",119,76,102]]){
      line([[x,y],[191,Y],[205,Y]]);label(s,240,Y+5);
    }
  }else if(key==="river"){
    line([[21,75],[60,29],[79,48],[97,29],[121,67]],green,4);
    line([[65,50],[95,68],[129,62],[158,77],[146,92],[188,103],[244,90]],blue,5);
    oval(263,96,37,20,"#9fdaee");label("витік",69,101);label("русло",159,47);label("гирло",246,130);
  }else if(key==="frost"){
    for(const x of [26,180]){rect(x,36,108,67,"#b6a590");line([[x+50,36],[x+56,51],[x+48,68],[x+54,91]],x===26?blue:"#e6faff",x===26?3:10);}
    arrow(139,66,170,66);label("вода",80,126);label("лід",233,126);
  }else if(["root","stem","leaf"].includes(key)){
    rect(0,95,320,43,"#ead6b9");line([[150,115],[156,92],[156,48]],green,6);
    for(let i=0;i<6;i++){const x=149+(i-2.5)*9;line([[153,99],[x,109],[x+(i-2)*5,124]],amber);if(key==="root")line([[x,109],[x-7,108]],amber,1);}
    oval(134,52,23,10,green);oval(179,43,23,10,green);
    if(key==="leaf"){oval(54,30,14,14,"#eab13d");arrow(73,33,109,46,amber);label("CO₂",254,39);arrow(229,40,201,42);label("цукри",180,82);}
    else{arrow(205,101,201,60);label("вода",234,86);}
  }else if(key==="stoma"){
    oval(129,63,24,47,green);oval(182,63,24,47,green);arrow(155,104,155,30,blue);label("водяна пара",247,25);label("замикаючі клітини",156,134);
  }else if(key==="food"){
    label("🌿",49,83,41);label("🦗",157,83,41);label("🐦",268,83,41);arrow(80,67,118,67);arrow(191,67,229,67);
  }else if(key==="shadow"){
    oval(30,65,9,9,"#f4bf42");line([[30,65],[260,17]],amber);line([[30,65],[260,113]],amber);
    oval(132,65,20,20,ink);rect(260,7,6,115,pale);rect(260,17,6,96,ink);label("джерело",40,136);label("кулька",129,136);label("екран",263,136);
  }else if(key==="circuit"){
    line([[141,102],[58,102],[58,37],[140,37]]);line([[180,37],[258,37],[258,102],[161,102]]);
    oval(160,37,20,20,"#fadc79");oval(160,37,20,20,ink,false);line([[151,28],[169,46]]);line([[151,46],[169,28]]);
    line([[141,85],[141,119]],ink,3);line([[161,93],[161,111]],ink,4);label("+",127,99);label("−",174,125);
  }else if(["solid","liquid","gas","settle"].includes(key)){
    const left=107;line([[left,17],[left,116],[213,116],[213,17]],ink,3);
    if(key==="settle"){rect(109,45,102,68,"#a6d7e8");rect(109,94,102,20,"#bf985c");label("вода",160,70);label("пісок",160,110,12);}
    else{
      for(let i=0;i<(key==="gas"?9:28);i++){
        const x=key==="gas"?117+(i*41%86):120+i%7*13+(key==="liquid"?Math.sin(i)*3:0);
        const y=key==="gas"?25+(i*29%83):104-Math.floor(i/7)*13+(key==="liquid"?Math.cos(i)*3:0);
        const d=key==="gas"?9:key==="liquid"?2.6:.8;
        const rate=key==="solid"?9:2.3;
        oval(x+d*Math.sin(t*rate)*Math.cos(i*7+t),y+d*Math.sin(t*rate)*Math.sin(i*7+t),4.5,4.5,blue);
      }
    }
  }else if(key==="filter"){
    line([[96,22],[152,75],[152,86],[168,86],[168,75],[222,22]],ink);
    for(let i=0;i<12;i++)oval(135+i%5*9+(i%2)*3,36+Math.floor(i/5)*9,3,3,amber);
    line([[114,87],[114,128],[204,128],[204,87]],ink);rect(116,114,86,12,"#a6d7e8");oval(160,t?90+19*((t*1.1)%1)**2:99,3,5,blue);
  }else if(key==="rails"){
    line([[0,43],[320,43]],blue);line([[26,133],[158,43],[289,133]],ink,3);
    for(const y of [50,59,75,98,125])line([[158-(y-43)*1.44,y],[158+(y-43)*1.44,y]],amber,3);oval(158,43,3,3,ink);
  }else if(key==="sphere"||key==="cast"){
    line([[16,108],[306,108]],ink);oval(40,23,12,12,"#efb848");arrow(56,31,102,53,amber);
    oval(187,107,60,8,"#8499a8");oval(133,73,34,34,"#466578");oval(126,66,27,27,"#82aabd");oval(118,58,15,15,"#c0e2eb");
    label(key==="cast"?"падаюча тінь":"освітлений бік",key==="cast"?219:85,132);
  }else if(key==="radius"||key==="diameter"){
    oval(153,68,51,51,green,false);line([[key==="radius"?153:102,68],[204,68]],blue,3);oval(153,68,4,4,ink);
    label("O",153,92);label(key==="radius"?"r":"d",180,57);
  }
}

// Reuse the actual paths of the diagram, including the upper-grade drawings.
// Highlight geometry in reading order without changing the labels or values.
function highlights(value){
 const strokes=[],points=[],cells=[];
 return {
  path(pts,color,w){
   let length=0;
   const path=new Path2D();
   pts.forEach(([x,y],i)=>{
    if(!i)return path.moveTo(x,y);
    path.lineTo(x,y);
    length+=Math.hypot(x-pts[i-1][0],y-pts[i-1][1]);
   });
   if(length>13)strokes.push({path,length,color,w});
  },
  oval(x,y,rx,ry,color,fill){
   if(fill&&['gas','liquid','solid','filter'].includes(value))return;
   const path=new Path2D();
   path.ellipse(x,y,rx,ry,0,0,Math.PI*2);
   const length=2*Math.PI*Math.sqrt((rx*rx+ry*ry)/2);
   points.push({path,length,color,w:2});
  },
  rect(x,y,w,h,color){
   if(color===pale||w<2||h<2)return;
   const path=new Path2D();
   path.rect(x,y,w,h);
   cells.push({path,length:2*(w+h),color,w:2});
  },
  sequence(){
   if(value==='river')return strokes.slice(1);
   if(value==='circuit')return strokes.slice(0,2);
   if(value.startsWith('angle:'))return strokes.slice(-1);
   if(value.startsWith('point:')||value.startsWith('line:'))return points;
   if(['gas','liquid','solid','filter'].includes(value))return [];
   const traces=strokes.filter(s=>s.color!==ink);
   return [...(traces.length?traces:strokes),...points,...cells].slice(0,64);
  }
 };
}

function illuminate(c,items,u){
 const phase=u*items.length,item=items[Math.floor(phase)];
 if(!item)return;
 const {path,length,color,w}=item;
 const progress=phase%1;
 c.save();
 c.globalAlpha=.88*Math.sin(progress*Math.PI);
 c.lineWidth=w+2;c.strokeStyle=color;c.stroke(path);
 c.setLineDash([Math.min(28,length*.35),length+8]);
 c.lineDashOffset=-length*progress;
 c.strokeStyle='#fff3a1';c.lineWidth=Math.max(1.6,w-1);c.stroke(path);
 c.restore();
}

function CanvasPicture({kind, value, alt}){
  const ref=useRef(null);
  const full=kind==="diagram";
  const sky=useSky(),still=sky?.calm||sky?.paused;
  useEffect(()=>{
    const canvas=ref.current,track=still?null:highlights(value);
    const draw=(t,motion)=>render(canvas,p=>(full?drawDiagram:drawMark)(p,value,t),full?320:140,full?140:76,motion);
    draw(0,track);
    if(still)return;
    const c=canvas.getContext('2d');
    if(!c)return;
    const dynamic=['gas','liquid','solid','filter'].includes(value);
    const items=track.sequence();
    if(!items.length&&!dynamic)return;
    const base=document.createElement('canvas');
    base.width=canvas.width;base.height=canvas.height;
    base.getContext('2d').drawImage(canvas,0,0);
    const duration=Math.min(8,2.1+items.length*.46)+(seedOf(value)%87)/100;
    let elapsed=0,resting=false;
    return watchCanvas(canvas,dt=>{
      elapsed+=dt;
      if(dynamic){draw(elapsed);return;}
      const u=(elapsed%(duration+2))/duration;
      if(u>=1&&resting)return;
      resting=u>=1;
      c.save();c.resetTransform();c.clearRect(0,0,base.width,base.height);c.drawImage(base,0,0);c.restore();
      illuminate(c,items,u);
      if(value==='circuit'){
        c.save();c.globalAlpha=.2+.24*Math.sin(Math.PI*Math.min(u,1));
        c.fillStyle='#ffba23';c.shadowColor='#ffc330';c.shadowBlur=20;
        c.beginPath();c.arc(160,37,19,0,2*Math.PI);c.fill();c.restore();
      }
    });
  },[full,value,still]);
  return <canvas ref={ref} data-picture={value} role="img" aria-label={alt} className={full?"lesson-diagram":"lesson-mark"}>{alt}</canvas>;
}

export default function LessonDrawing({lesson}){
  return <figure className="lesson-drawing"><figcaption>Розгляньмо на прикладі</figcaption>
    {lesson.diagram && <div className="diagram-main"><CanvasPicture kind="diagram" value={lesson.diagram} alt={captions[lesson.diagram]}/><p>{captions[lesson.diagram]}</p></div>}
    <ol>{lesson.illustration.map(({mark,caption},index)=><li key={index}>{mark.includes(":")?<CanvasPicture kind="mark" value={mark} alt={caption}/>:<span className="lesson-symbol" aria-hidden="true">{mark}</span>}<span>{caption}</span></li>)}</ol>
  </figure>;
}
