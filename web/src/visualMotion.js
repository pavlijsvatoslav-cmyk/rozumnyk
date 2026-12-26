// One clock for the visible canvases. Hidden tabs and offscreen pictures cost no frames.
const visible=new Map();
let observer,frame=0,last=0;
function tick(now){
 frame=0;
 if(document.hidden||!visible.size)return;
 if(now-last>=32){
  const dt=Math.min(.05,(now-last)/1000);
  last=now;
  for(const paint of visible.values())paint(dt);
 }
 wake();
}
function wake(){
 if(!frame&&visible.size&&!document.hidden)frame=requestAnimationFrame(tick);
}
const painters=new Map();
export function watchCanvas(canvas,paint){
 if(!observer){
  observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(isIntersecting&&painters.has(target))visible.set(target,painters.get(target));
    else visible.delete(target);
   }
   wake();
  });
  document.addEventListener('visibilitychange',wake);
 }
 painters.set(canvas,paint);
 observer.observe(canvas);
 return ()=>{
  observer.unobserve(canvas);
  visible.delete(canvas);
  painters.delete(canvas);
  if(!painters.size){
   observer.disconnect();
   observer=null;
   document.removeEventListener('visibilitychange',wake);
   cancelAnimationFrame(frame);
   frame=0;
  }
 };
}
export function seedOf(text){
 let n=0;
 for(const c of String(text))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
 return n;
}
