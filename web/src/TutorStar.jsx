import React,{useEffect,useRef} from 'react';
import {useSky} from './Atmosphere.jsx';
import {watchCanvas} from './visualMotion.js';

const {sin,cos,PI}=Math,tau=2*PI;
const colors=['#65ffec','#7abfff','#b690ff','#ffbdfa','#ffdb97'];

function createStar(canvas,large){
 const c=canvas.getContext('2d');
 if(!c)return ()=>{};
 const size=large?760:192;
 canvas.width=canvas.height=size;
 c.setTransform(size/400,0,0,size/400,size/2,size/2);
 c.globalCompositeOperation='lighter';
 let time=.7,speed=.4,burst=0,previous;
 function light(x,y,r,color,opacity){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(.32,color+'66');g.addColorStop(1,color+'00');
  c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function star(x,y,r,alpha){
  c.globalAlpha=alpha;c.fillStyle='#faffff';c.beginPath();
  c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.08,y-r*.08,x+r*.84,y);
  c.quadraticCurveTo(x+r*.08,y+r*.08,x,y+r);
  c.quadraticCurveTo(x-r*.08,y+r*.08,x-r*.84,y);
  c.quadraticCurveTo(x-r*.08,y-r*.08,x,y-r);c.fill();
 }
 // Inclined rings projected onto the screen, with the near arc brighter.
 function ring(t,r,tilt,angle){
  const u=cos(t)*r,v=sin(t)*r*tilt,z=sin(t)*r/680;
  return [(u*cos(angle)-v*sin(angle))/(1-z),(v*cos(angle)+u*sin(angle))/(1-z)];
 }
 return (dt,mode)=>{
  if(previous&&mode==='answer'&&previous!==mode)burst=1;
  previous=mode;
  const target={idle:.56,writing:.95,thinking:1.55,answer:.58}[mode];
  speed+=(target-speed)*Math.min(1,dt*4);time+=dt*speed;
  burst=Math.max(0,burst-dt*.72);
  const t=time,breathe=sin(t*2.6),core=99+4*breathe-speed*4;
  c.clearRect(-200,-200,400,400);
  light(-24,12,180,'#6730ec',.42);light(54,-27,145,'#00adca',.28);
  light(0,0,112,'#170d42',.72);
  if(large)for(let i=1;i<=133;i++){
   const a=i*2.4+t*.08,r=72+(i*71%125),x=cos(a)*r,y=sin(a)*r;
   const alpha=(.53+.43*sin(i*43+t*3))*Math.min(1,(200-r)/20);
   if(i%13===0)star(x,y,3+i%6,alpha);
   else{c.globalAlpha=alpha;c.fillStyle=colors[i%5];c.fillRect(x,y,1.6,1.6);}
  }
  // Woven aurora. Each filament has a different latitude, depth and phase.
  const bands=large?42:15,steps=large?132:76;
  for(let j=0;j<bands;j++){
   const q=j/(bands-1),a=t*.43+q*1.9;
   c.beginPath();
   for(let k=0;k<=steps;k++){
    const v=k*tau/steps;
    const wave=12*sin(3*v+2*q+t)+8*cos(5*v-4*q-t*.9);
    const z=sin(v*2+q*4+t)*.26;
    const radius=(core+wave-35*q)/(1-z*.54);
    const x=radius*cos(v),y=radius*sin(v)*(.86+.13*cos(q*6+t));
    c.lineTo(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a));
   }
   c.strokeStyle=colors[Math.floor(q*3.99)];c.globalAlpha=.15+.24*Math.pow(cos(q*7+t),4);
   c.lineWidth=large?.9:2.7;c.stroke();
  }
  for(let j=0;j<3;j++){
   const color=colors[[0,2,4][j]],radius=146+j*7,tilt=.29+.12*sin(t*.55+j),angle=[-.39,.58,-1.12][j]+.19*sin(t*.48+j);
   const end=t*(1.1+j*.17)+2.5*j;
   let p=ring(end-tau,radius,tilt,angle);
   for(let k=1;k<=90;k++){
    const u=end+(k/90-1)*tau,next=ring(u,radius,tilt,angle),trail=Math.pow(k/90,10);
    c.strokeStyle=color;c.globalAlpha=.15+.1*sin(u)+.74*trail;c.lineWidth=(large?1:2.1)*(1+1.4*trail);
    c.beginPath();c.moveTo(...p);c.lineTo(...next);c.stroke();p=next;
   }
   light(...p,20,color,.86);star(...p,8,1);
  }
  // Luminous spiral arms converge on the central star while the request is pending.
  if(mode==='thinking'){
   for(let arm=0;arm<4;arm++){
    const phase=(t*.34+arm*.25)%1;
    for(let i=0;i<23;i++){
     const u=phase-i*.007;
     if(u<0)break;
     const r=178-146*u,a=t*.6+arm*PI/2+3*u;
     c.globalAlpha=sin(PI*u)*(1-i/23);
     c.fillStyle=colors[arm===3?4:arm];
     c.beginPath();c.arc(r*cos(a),r*sin(a),3.5-i*.13,0,tau);c.fill();
    }
   }
  }
  for(let i=0;i<(large?124:32);i++){
   const v=i*2.399+t*.55,f=(i*.618+t*.43)%1;
   const radius=burst?37+(1-burst)*(81+i%69):mode==='thinking'?124-96*f:40+i%69+4*cos(i+t);
   c.globalAlpha=.24+.7*sin(PI*f);c.fillStyle=colors[i%5];
   c.beginPath();c.arc(cos(v)*radius,sin(v)*radius,large?1+(i%6)*.12:2.6,0,tau);c.fill();
  }
  light(0,0,73,'#967aff',.75);light(0,0,45,'#57fff0',.6+burst*.3);
  c.save();c.rotate((mode==="thinking"?t*.52:.28*sin(t))+burst*PI/2);
  star(0,0,35+4*breathe+9*burst,1);star(25,-25,8+2*sin(t*3),.96);star(-26,21,5,.85);c.restore();
 };
}

export default function TutorStar({mode='idle',className=''}){
 const ref=useRef(),state=useRef(mode);
 const sky=useSky(),still=sky?.calm||sky?.paused;
 useEffect(()=>{state.current=mode;},[mode]);
 useEffect(()=>{
  const paint=createStar(ref.current,className==='tutor-hero-star'||className==='tutor-thinking-orb');
  paint(0,state.current);
  if(!still)return watchCanvas(ref.current,dt=>paint(dt,state.current));
 },[still,className]);
 return <canvas className={className} data-phase={mode} ref={ref} aria-hidden="true"/>;
}
