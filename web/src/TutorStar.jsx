import React,{useEffect,useRef} from 'react';
import {useSky} from './Atmosphere.jsx';
import {watchCanvas} from './visualMotion.js';

const {sin,cos,PI}=Math,tau=2*PI;
const colors=['#65ffec','#7abfff','#b690ff','#ffbdfa','#ffdb97'];

function createStar(canvas,large,pointer){
 const c=canvas.getContext('2d');
 if(!c)return ()=>{};
 const size=large?760:192;
 canvas.width=canvas.height=size;
 c.setTransform(size/400,0,0,size/400,size/2,size/2);
 c.globalCompositeOperation='lighter';
 let time=.7,speed=.4,burst=0,previous,lookX=0,lookY=0,charge=0,cycle=.34;
 // A wave follows a touch or the moment the three light trails meet.
 function wave(progress,strength){
  if(progress<=0||progress>=1)return;
  const r=25+158*(1-(1-progress)**2);
  c.beginPath();c.arc(0,0,r,0,tau);
  c.strokeStyle='#7ddaff';c.globalAlpha=strength*(1-progress)**2;
  c.lineWidth=1.3+4*(1-progress);c.stroke();
  c.globalAlpha*=.22;c.lineWidth=14;c.stroke();
 }
 function gather(phase){
  const fade=Math.min(1,phase*6,(1-phase)*7);
  // Sample the same spiral at earlier times to draw each comet's tapered tail.
  for(let j=0;j<3;j++){
   const color=colors[[0,2,4][j]],angle=tau*j/3+time*.39;
   let x,y;
   for(let k=32;k>=0;k--){
    const u=phase-k*.008;
    if(u<0)continue;
    const a=angle+u*3.9,r=173-151*u*u;
    const nx=r*cos(a),ny=r*sin(a)*(.79+.14*cos(time+j));
    if(x!==undefined){
     const power=(1-k/33)**2;
     c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);
     c.strokeStyle=color;c.globalAlpha=power*fade*.22;c.lineWidth=12*power+1;c.stroke();
     c.globalAlpha=power*fade*.96;c.lineWidth=4*power+.5;c.stroke();
    }
    x=nx;y=ny;
   }
   light(x,y,23,color,fade*.85);star(x,y,9,fade);
  }
 }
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
  const ease=Math.min(1,dt*6);
  lookX+=(pointer.x-lookX)*ease;lookY+=(pointer.y-lookY)*ease;
  charge+=((mode==='thinking'?1:0)-charge)*ease;
  if(mode==='thinking')cycle=(cycle+dt/2.45)%1;
  pointer.wave=Math.min(1,pointer.wave+dt*.8);
  const beat=charge*(.5+.5*cos(tau*cycle))**4;
  const t=time,breathe=sin(t*2.6),core=99+6*breathe-speed*4+14*beat;
  const dx=lookX*15+4*sin(.9*t),dy=lookY*15+5*cos(1.15*t);
  c.clearRect(-200,-200,400,400);
  light(-24,12,180,'#6730ec',.42);light(54,-27,145,'#00adca',.28);
  light(dx,dy,112,'#170d42',.72);
  if(large){
   wave(pointer.wave,.8);
   wave(cycle*2.15,charge*.85);
   wave(1-burst,.78);
  }
  if(large)for(let i=1;i<=133;i++){
   const a=i*2.4+t*.08,r=72+(i*71%125),x=cos(a)*r-dx*.25,y=sin(a)*r-dy*.25;
   const alpha=(.53+.43*sin(i*43+t*3))*Math.min(1,(200-r)/20);
   if(i%13===0)star(x,y,3+i%6,alpha);
   else{c.globalAlpha=alpha;c.fillStyle=colors[i%5];c.fillRect(x,y,1.6,1.6);}
  }
  // Woven aurora. Each filament has a different latitude, depth and phase.
  c.save();c.translate(dx*.44,dy*.44);
  const bands=large?42:15,steps=large?132:76;
  for(let j=0;j<bands;j++){
   const q=j/(bands-1),a=t*.43+q*1.9+lookX*.4;
   const ca=cos(a),sa=sin(a),stretch=.86+.13*cos(q*6+t)+.08*lookY;
   c.beginPath();
   for(let k=0;k<=steps;k++){
    const v=k*tau/steps;
    const wave=12*sin(3*v+2*q+t)+8*cos(5*v-4*q-t*.9);
    const z=sin(v*2+q*4+t)*.26;
    const radius=(core+wave-35*q)/(1-z*.54);
    const x=radius*cos(v),y=radius*sin(v)*stretch;
    c.lineTo(x*ca-y*sa,x*sa+y*ca);
   }
   c.strokeStyle=colors[Math.floor(q*3.99)];c.globalAlpha=.15+.24*Math.pow(cos(q*7+t),4);
   c.lineWidth=large?.9:2.7;c.stroke();
  }
  for(let j=0;j<3;j++){
   const color=colors[[0,2,4][j]],radius=146+j*7,tilt=.29+.14*sin(t*.55+j)+lookY*.13,angle=[-.39,.58,-1.12][j]+.24*sin(t*.48+j)+lookX*.31;
   const end=t*(1.1+j*.17)+2.5*j;
   let p=ring(end-tau,radius,tilt,angle);
   for(let k=1;k<=90;k++){
    const u=end+(k/90-1)*tau,next=ring(u,radius,tilt,angle),trail=Math.pow(k/90,10);
    c.strokeStyle=color;c.globalAlpha=.15+.1*sin(u)+.74*trail;c.lineWidth=(large?1:2.1)*(1+1.4*trail);
    c.beginPath();c.moveTo(...p);c.lineTo(...next);c.stroke();p=next;
   }
   light(...p,20,color,.86);star(...p,8,1);
  }
  c.translate(dx*.56,dy*.56);
  if(mode==='thinking'&&large)gather(cycle);
  for(let i=0;i<(large?124:32);i++){
   const v=i*2.399+t*.55,f=(i*.618+t*.43)%1;
   const radius=burst?37+(1-burst)*(81+i%69):mode==='thinking'?124-96*f:40+i%69+4*cos(i+t);
   c.globalAlpha=.24+.7*sin(PI*f);c.fillStyle=colors[i%5];
   c.beginPath();c.arc(cos(v)*radius,sin(v)*radius,large?1+(i%6)*.12:2.6,0,tau);c.fill();
  }
  light(0,0,79+15*beat,'#967aff',.72);
  light(0,0,45+16*beat,'#57fff0',.5+burst*.3+beat*.22);
  // Animate the star itself: alternating tips, slow axial rotation and two satellites.
  c.rotate(t*.24+charge*.34*sin(t)+burst*PI/2);
  const size=34+5*breathe+10*(burst+beat);
  c.save();c.rotate(PI/4);star(0,0,size*.72,.18+.14*charge);c.restore();
  c.save();c.scale(1+.14*breathe,1-.1*breathe);star(0,0,size,1);c.restore();
  const a=t*.68-.78;
  star(39*cos(a),39*sin(a),7+2*sin(t*3),.96);
  star(-44*cos(a),-44*sin(a),5,.85);
  c.restore();
 };
}

export default function TutorStar({mode='idle',className=''}){
 const ref=useRef(),state=useRef(mode);
 const sky=useSky(),still=sky?.calm||sky?.paused;
 useEffect(()=>{state.current=mode;},[mode]);
 useEffect(()=>{
  const canvas=ref.current,large=className==='tutor-hero-star'||className==='tutor-thinking-orb';
  const pointer={x:0,y:0,wave:1};
  const paint=createStar(canvas,large,pointer);
  paint(0,state.current);
  if(still)return;
  const stop=watchCanvas(canvas,dt=>paint(dt,state.current));
  if(!large)return stop;
  function follow(e){
   const rect=canvas.getBoundingClientRect();
   pointer.x=(e.clientX-rect.left)/rect.width*2-1;
   pointer.y=(e.clientY-rect.top)/rect.height*2-1;
  }
  function reset(){pointer.x=pointer.y=0;}
  function ripple(e){follow(e);pointer.wave=0;}
  canvas.addEventListener('pointermove',follow);
  canvas.addEventListener('pointerdown',ripple);
  canvas.addEventListener('pointerleave',reset);
  canvas.addEventListener('pointercancel',reset);
  return ()=>{
   stop();
   canvas.removeEventListener('pointermove',follow);
   canvas.removeEventListener('pointerdown',ripple);
   canvas.removeEventListener('pointerleave',reset);
   canvas.removeEventListener('pointercancel',reset);
  };
 },[still,className]);
 return <canvas className={className} data-phase={mode} ref={ref} aria-hidden="true"/>;
}
