import {seedOf} from './visualMotion.js';
import './pictureMotion.css';

const illustrations='.course-art,.ca-scene,.ca-job,.career-compass';
const selector='img:not([alt="Попередній перегляд GIF"]),.lesson-symbol,.ca-scene,.ca-job,.career-compass,.course-art,svg[role="img"]:not([viewBox="0 0 540 475"]),.duel-art,.pf-art,.wk-medal,svg.cup,svg.uv-face';
const motions=[
 [{scale:'.93',rotate:'-3deg'},{scale:'1.015',rotate:'1deg'},{scale:'1',rotate:'0deg'}],
 [{translate:'0 7px',scale:'.96'},{translate:'0 -2px'},{translate:'0',scale:'1'}],
 [{rotate:'4deg',scale:'.98'},{rotate:'-2deg'},{rotate:'0deg',scale:'1'}],
 [{scale:'.95',filter:'brightness(.82)'},{filter:'brightness(1.15)'},{scale:'1',filter:'brightness(1)'}]
];

// Each small lesson motif gets its own rhythm and travel distance.
function symbolMotion(symbol,seed){
 const d=4+seed%5,angle=6+seed%10,side=seed%2?1:-1;
 const still={translate:'0 0',scale:'1',rotate:'0deg',filter:'brightness(1)'};
 const lift=y=>({translate:'0 '+y+'px'});
 const turn=a=>({rotate:a+'deg'});
 if(/[🌱🌿🌲🌳🌷🌻🍀🌾🌵]/u.test(symbol))
  return [{scale:'.8 .57',transformOrigin:'50% 90%'},{scale:'1.04 1.1',...turn(side*5)},still];
 if(/[🔔⚖🎭🎤🎸🎻🧭⏱⏰🕛]/u.test(symbol))
  return [still,turn(angle),turn(-angle),turn(angle/2),turn(-angle/2),still];
 if(/[🚶🏃🚗🚴🚆🛤⛵🚀✈🐢🐝👣➡↔]/u.test(symbol))
  return [{translate:-d+'px 2px'},lift(-d*.6),{translate:d+'px 0'},still];
 if(/[💡⚡☀🔥🕯⭐🌟🔆]/u.test(symbol))
  return [still,{filter:'brightness(1.4) drop-shadow(0 0 7px #fac944)',scale:'1.12'},still];
 if(/[🎵🎶🎼🎹🥁🔊🔉👏💃]/u.test(symbol))
  return [still,lift(-d),still,{...lift(-d*.75),...turn(-angle)},still];
 if(/[🌧💧❄🍎🍐🍂📍]/u.test(symbol))
  return [lift(-d*1.6),{...lift(1),scale:'1.08 .9'},lift(-d*.5),still];
 if(/[💨🫧🎈🌬🌫☁]/u.test(symbol))
  return [lift(d),{translate:side*d+'px -4px'},lift(-d),still];
 if(/[✏🖌🖍🖊📝✒]/u.test(symbol))
  return [{translate:'-6px 0'},lift(-d),{translate:'4px 0'},turn(-angle),still];
 if(/\p{Extended_Pictographic}/u.test(symbol))
  return [still,{...turn(side*angle*.64),...lift(-d*.6),scale:String(1.02+(seed%9)/100)},turn(-side*3),still];
 // Mathematical notation remains fixed.
 return [still,{filter:'brightness(1.25) drop-shadow(0 0 4px #74cbe4)'},still];
}

function reveal(el,running){
 if(!el.animate||el.getAnimations({subtree:true}).some(a=>running.has(a)))return;
 const photo=el.tagName==='IMG';
 if(photo&&(!el.complete||!el.naturalWidth))return;
 const key=photo?el.getAttribute('src'):el.getAttribute('aria-label')||el.textContent||el.getAttribute('class');
 const seed=seedOf(key+'|'+(el.parentElement?.textContent||'').slice(0,80));
 function play(part,frames,delay=0){
  const anim=part.animate(frames,{duration:950+seed%620,delay,easing:'cubic-bezier(.22,.72,.24,1)'});
  running.add(anim);
  anim.onfinish=anim.oncancel=()=>running.delete(anim);
 }
 if(el instanceof SVGElement){
  // Light up individual outlines. Never shift axes, interactive controls or text.
  const parts=[...el.querySelectorAll('path,circle,ellipse,polygon,polyline,rect')].filter(p=>!p.closest('defs,clipPath,mask'));
  if(!parts.length)return;
  const step=Math.ceil(parts.length/14);
  parts.forEach((p,i)=>{
   if(i%step)return;
   play(p,[{filter:'brightness(1)'},{filter:'brightness(1.45) saturate(1.4)'},{filter:'brightness(1)'}],i/step*75);
  });
 }else{
  if(photo)play(el,motions[seed%motions.length]);
  else play(el,symbolMotion(key,seed),80*(seed%5));
 }
}

// Observe new illustrations from lazy routes and replaced photographs, including
// images already in the browser cache. GIFs retain their own playback controls.
export function watchPictures(root){
 const running=new Set(),active=new Set();
 function enter(el){
  if(el.matches(illustrations))el.setAttribute('data-visible','');
  else reveal(el,running);
 }
 const io=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&root.contains(target)){
    active.add(target);enter(target);
   }else{
    active.delete(target);target.removeAttribute('data-visible');
   }
  }
 });
 function visit(node,fn){
  if(node.nodeType!==1)return;
  if(node.matches(selector))fn(node);
  node.querySelectorAll(selector).forEach(fn);
 }
 function forget(el){
  io.unobserve(el);active.delete(el);el.removeAttribute('data-visible');
 }
 const observe=el=>io.observe(el);
 const changes=new MutationObserver(records=>{
  for(const record of records){
   record.removedNodes.forEach(n=>visit(n,forget));
   record.addedNodes.forEach(n=>visit(n,observe));
  }
 });
 visit(root,observe);
 changes.observe(root,{subtree:true,childList:true});
 function loaded(e){if(active.has(e.target))enter(e.target);}
 function replay(e){
  const el=e.target.closest?.(selector);
  if(!el||!active.has(el)||(e.relatedTarget instanceof Node&&el.contains(e.relatedTarget))||el.matches(illustrations))return;
  reveal(el,running);
 }
 root.addEventListener('load',loaded,true);
 root.addEventListener('pointerover',replay);
 return ()=>{
  root.removeEventListener('load',loaded,true);root.removeEventListener('pointerover',replay);
  changes.disconnect();io.disconnect();
  for(const a of running)a.cancel();
  for(const el of active)el.removeAttribute('data-visible');
 };
}
