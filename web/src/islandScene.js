import * as T from 'three';
import {heroes,pets} from './universe.js';

const biomes={
 grove:['#77db93','#33a097','#40668e','#295979','#38b68e','#6df0bf'],
 ice:['#e1f8ff','#6de6ff','#4c7fbc','#334c8d','#4698ce','#bff7ff'],
 rose:['#ffb1d0','#da699c','#8d568e','#914a88','#fa81ae','#ffe2ce']
};
export function buildIsland(canvas,fail,ready){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio||1));
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,3,-3,.1,60);
 cam.position.set(0,3.8,12);cam.lookAt(0,0,0);
 const island=new T.Group();scene.add(island);
 scene.add(new T.HemisphereLight(0xe7f8ff,0x9782ec,1.7));
 for(const [x,y,z,color,intensity] of [[-5,7,5,0xffefce,2.25],[4,3,-4,0x9ddfff,3.1]]){
  const lamp=new T.DirectionalLight(color,intensity);lamp.position.set(x,y,z);scene.add(lamp);
 }
 const shapes=new Map(),paints=new Map();
 function part(parent,type,args,color,x,y,z){
  const key=type.name+':'+args.join(',');
  if(!shapes.has(key))shapes.set(key,new type(...args));
  if(!paints.has(color))paints.set(color,color.startsWith('!')?new T.MeshBasicMaterial({color:color.slice(1)}):new T.MeshStandardMaterial({color,roughness:.54,metalness:.085}));
  const m=new T.Mesh(shapes.get(key),paints.get(color));m.position.set(x,y,z);parent.add(m);return m;
 }
 function group(p,x,y,z){const o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
 function ball(p,c,x,y,z,w,h=w,d=w){
  const o=part(p,T.SphereGeometry,[1,24,16],c,x,y,z);o.scale.set(w,h,d);return o
 }
 function cone(p,c,x,y,z,a,b,h,n=12){return part(p,T.CylinderGeometry,[a,b,h,n],c,x,y,z)}
 function gem(p,c,x,y,z,w,h){
  const o=part(p,T.OctahedronGeometry,[1],c,x,y,z);o.scale.set(w,h,w);return o
 }
 const dark='#172449',white='#f5f9ff',gold='#ffba43',light='!#9dfdff';
 function band(p,x,y,z,r,width,color){
  const ring=part(p,T.TorusGeometry,[r,width,8,48],color,x,y,z);ring.rotation.x=Math.PI/2;return ring
 }
 function explorer(p,tone,crown,id){
  // Suit, backpack, boots, faceplate and two articulated arms.
  ball(p,dark,0,.03,0,.67,.05,.42);
  ball(p,tone,0,.92,-.39,.55,.67,.25);
  for(const k of [-1,1]){
   ball(p,white,k*.245,.38,0,.232,.32,.23);
   ball(p,dark,k*.25,.18,.07,.255,.16,.32);
   ball(p,tone,k*.25,.235,.12,.25,.14,.29);
  }
  ball(p,white,0,.91,0,.54,.6,.425);
  cone(p,tone,0,.68,0,.505,.465,.14,28).scale.z=.84;
  ball(p,dark,0,.97,.39,.27,.19,.055);
  ball(p,light,-.09,1,.436,.055);ball(p,gold,.07,1,.436,.05);
  band(p,0,1.34,0,.443,.105,tone);
  for(const k of [-1,1]){
   const arm=group(p,k*.5,1.16,0);
   arm.rotation.z=k===1?1.93:-.26;
   ball(arm,white,0,-.2,0,.18,.337,.19);
   cone(arm,dark,0,-.42,0,.187,.18,.12);
   ball(arm,tone,0,-.61,.01,.193,.193,.202);
   ball(arm,tone,-k*.147,-.55,.08,.105);
   if(k===1)wave=arm;
  }
  ball(p,white,0,1.97,0,.837,.758,.735);
  ball(p,tone,0,1.957,.268,.801,.668,.603);
  ball(p,'#101f43',0,1.941,.36,.745,.55,.59);
  for(const k of [-1,1]){
   ball(p,tone,k*.805,1.93,0,.13,.3,.287);
   ball(p,dark,k*.899,1.93,0,.065,.199,.185);
   ball(p,light,k*.244,1.97,.906,.057,.121,.033);
  }
  ball(p,'!#a4ccef',-.365,2.276,.73,.142,.032,.026).rotation.z=.43;
  ball(p,'!#d5ecff',-.19,2.36,.724,.041);
  if(id==='nova'){
   cone(p,dark,-.57,2.65,0,.022,.027,.44);
   ball(p,light,-.57,2.88,0,.09);
  }else if(id==='aqua'){
   for(const k of [-1,1]){
    const fin=group(p,k*.79,2.28,0);fin.rotation.z=-k*.48;
    cone(fin,tone,0,0,0,.032,.144,.58,6);
    ball(fin,white,0,.27,0,.049);
   }
   band(p,0,1.243,0,.59,.036,light);
  }else{
   for(const k of [-1,1]){
    ball(p,gold,k*.64,2.47,0,.206,.221,.143);
    ball(p,white,k*.64,2.47,.092,.127,.14,.081);
   }
   for(let i=-1;i<=1;i++)ball(p,gold,i*.099,1.749,.925,.036,.018,.03);
  }
  if(crown){
   cone(p,gold,0,2.72,0,.38,.34,.17,24);
   for(let i=0;i<7;i++)cone(p,gold,Math.sin(i*.898)*.31,2.89,Math.cos(i*.898)*.31,0,.135,.28,6);
   gem(p,light,0,2.74,.376,.07,.105);
  }
 }
 function companion(p,id,bow){
  const tone=pets.find(v=>v[0]===id)[3],panda=id==='panda',fox=id==='fox';
  ball(p,dark,0,.02,0,.55,.044,.35);
  ball(p,tone,0,.4,0,.39,.462,.352);
  ball(p,white,0,.4,.213,.31,.34,.166);
  if(!panda){
   const tail=group(p,.195,.23,-.15);tail.rotation.z=-1;
   ball(tail,tone,0,.39,0,fox?.195:.109,.448,.146);
   ball(tail,white,0,.74,0,fox?.146:.1,.19,.125);
  }
  ball(p,tone,0,.94,0,.588,.519,.49);
  for(const k of [-1,1]){
   ball(p,panda?dark:tone,k*.218,.113,.17,.151,.127,.185);
   if(panda)ball(p,dark,k*.41,1.324,0,.207);
   else{
    const ear=group(p,k*.38,1.38,0);ear.rotation.z=-k*.29;
    cone(ear,tone,0,0,0,.018,.21,.51,12);
    cone(ear,'#ffabb7',0,-.015,.087,.01,.131,.339,10);
   }
   if(panda)ball(p,dark,k*.223,.994,.432,.146,.182,.077).rotation.z=k*.4;
   ball(p,'#11172e',k*.223,.99,panda?.499:.443,.072,.09,.058);
   ball(p,'!#ffffff',k*.223-.021,1.025,panda?.55:.489,.025);
   ball(p,'#ff9b99',k*.355,.844,.378,.076,.045,.047);
   ball(p,white,k*.094,.814,.456,.14,.108,.077);
   if(bow)ball(p,'#ed385d',k*.128,.55,.37,.145,.098,.055).rotation.z=k*.33;
  }
  if(bow)ball(p,gold,0,.55,.42,.066);
  ball(p,dark,0,.857,.537,.067,.043,.039);
 }
 let buddy,wave,rocket,stars,wide;
 function building(parent,i,night){
  const roof=['#d96454','#8653d8','#3285bc'][i],wall=['#ffd49a','#f2e6c2','#c8eef9'][i],glass=night?'!#ffdc70':'#225071';
  const box=(c,x,y,z,a,b,d)=>part(parent,T.BoxGeometry,[a,b,d],c,x,y,z);
  box('#565675',0,.11,0,1.56,.22,1.26);
  box(wall,0,.75,0,1.36,1.16,1.06);
  box(roof,0,1.34,0,1.6,.14,1.35);
  if(i===2){
   ball(parent,'#53cfee',0,1.41,0,.69,.69,.69);
   band(parent,0,1.49,0,.7,.045,white);
   const scope=group(parent,0,1.77,.45);scope.rotation.x=1.13;scope.rotation.z=-.42;
   cone(scope,'#263863',0,.15,0,.17,.14,.8);cone(scope,glass,0,.56,0,.138,.138,.04);
  }else{
   cone(parent,roof,0,1.75,0,0,1.19,.75,4).rotation.y=Math.PI/4;
   if(!i)box('#8a4b50',.43,1.82,0,.23,.62,.29);
   else for(const x of [-.61,-.31,.31,.61])cone(parent,white,x,.76,.67,.055,.075,1.11);
  }
  box('#483357',0,.55,.55,.36,.8,.08);
  ball(parent,gold,.1,.54,.61,.044);
  for(const k of [-1,1]){
   box(glass,.44*k,.88,.55,.23,.33,.05);box(glass,k*.685,.88,0,.05,.35,.42);
   box(white,.44*k,.88,.59,.25,.025,.025);
  }
 }
 
 function draw(p,stage){
  island.clear();rocket=null;stars=null;
  wide=p.built?.[1]||p.built?.[2];
  scene.children[1].intensity=p.night?.34:1.7;
  scene.children[2].intensity=p.night?.49:2.25;
  const [grass,edge,rock,shade,leaf,tip]=biomes[p.world],wear=k=>p.worn.includes(k);
  cone(island,rock,0,-.79,0,2.83,2.21,1.08,15);
  cone(island,shade,0,-1.62,0,2.22,.4,.8,15);
  cone(island,edge,0,-.23,0,2.99,2.82,.34,15);
  cone(island,grass,0,-.058,0,2.99,2.99,.136,15);
  band(island,0,-.58,0,2.92,.022,light);
  for(let i=0;i<14;i++){
   const v=i*2*Math.PI/14;
   gem(island,i%3?rock:shade,Math.cos(v)*2.24,-1,Math.sin(v)*2.24,.44,.48+(i*7%5)*.16);
   if(i%3===0)gem(island,edge,Math.cos(v)*1.98,-1.48,Math.sin(v)*1.98,.119,.55);
  }
  for(const [x,z,n] of [[-2,-.57,1.12],[-1.36,-1.5,.89],[-2.41,.16,.59],[1.85,-1.12,1.19],[2.32,-.43,.86],[2.45,.34,.58],[.74,-2,.95]]){
   const tree=group(island,x,0,z);tree.scale.setScalar(n);
   cone(tree,shade,0,.29,0,.102,.14,.58,7);
   if(p.world==='rose'){
    for(let i=-1;i<=1;i++)ball(tree,i?leaf:tip,i*.271,1.36-.36*Math.abs(i),0,.449,.49,.44);
   }else{
    for(let j=0;j<3;j++)cone(tree,[shade,leaf,tip][j],0,.754+j*.384,0,0,.572-j*.104,1,8);
   }
  }
  for(let i=0;i<6;i++)ball(island,'#f8dec0',-.42+Math.sin(i*.93)*.265,.013,.84+i*.355,.312,.041,.138);
  for(let i=0;i<14;i++){
   const x=(i%2?1:-1)*(1.17+(i*31%13)*.084),z=.56+(i*17%11)*.131;
   if(p.built?.[0]&&x<0)continue;
   ball(island,i%3?leaf:tip,x,.108,z,.194,.181,.177);
   if(i%3===0)ball(island,i%2?gold:'#fa7ca6',x,.303,z,.09);
  }
  for(const [x,z] of [[-1.84,1.29],[1.71,1.67],[.63,-1.37]]){
   if(p.built?.[0]&&x<0)continue;
   for(let i=-1;i<=1;i++)gem(island,i===0?'#845bff':'#62dcff',x+.17*i,.26,z,.167,i===0?.57:.376).rotation.z=-.39*i;
  }
  if(p.built?.[0]){
   const house=group(island,-1.85,.04,1.04);house.rotation.y=.45;house.scale.setScalar(.83);building(house,0,p.night);
  }
  for(const i of [1,2]){
   if(!p.built?.[i])continue;
   const side=i===1?-1:1;
   const plot=group(island,side*4.55,0,.74);
   cone(plot,rock,0,-.64,0,1.25,.31,1.1,9);
   cone(plot,grass,0,-.08,0,1.29,1.29,.18,9);
   for(let j=0;j<5;j++)part(island,T.BoxGeometry,[.15,.085,.58],'#dba879',side*(2.74+j*.16),.04,.74);
   plot.rotation.y=-side*.4;building(plot,i,p.night);
  }
  const hero=group(island,-.449,.013,.16);hero.rotation.y=.12;
  explorer(hero,heroes.find(a=>a[0]===p.hero)[2],wear('crown'),p.hero);
  buddy=group(island,.853,.018,.684);buddy.rotation.y=-.22;
  buddy.scale.setScalar(.77+stage*.093);
  companion(buddy,p.pet,wear('bow'));
  if(stage>=2)gem(buddy,stage>=3?gold:light,0,1.92,0,.094,.158);
  if(wear('rocket')){
   rocket=group(island,-2.62,1.43,.31);rocket.rotation.z=.3;
   ball(rocket,white,0,0,0,.257,.535,.257);
   cone(rocket,'#ee4f59',0,.453,0,0,.236,.337,20);
   ball(rocket,dark,0,.122,.232,.11,.11,.052);
   for(const i of [-1,1])cone(rocket,'#fa5d4b',i*.22,-.281,0,.034,.137,.4);
   gem(rocket,gold,0,-.586,0,.144,.355);
  }
  if(wear('halo')){
   stars=group(island,0,2.62,0);
   for(let i=0;i<12;i++)gem(stars,i%2?light:'!#ffdd8d',Math.cos(i*.524)*2.21,.29*Math.sin(i*1.57),Math.sin(i*.524)*1.52,.069,.142);
  }
 }

 let frame=0,playing=false,visible=true,angle=0,t=0,last=0,jump=0;
 function paint(now){
  frame=0;
  if(!visible||document.hidden||!buddy)return;
  if(playing)t+=Math.min(50,now-last)*.001;
  last=now;
  island.rotation.y=angle+.083*Math.sin(t*.5);
  island.position.y=-.28+.074*Math.sin(t*1.3);
  const leap=jump?Math.max(0,1-(now-jump)/1100):0;
  buddy.position.y=.018+Math.abs(Math.sin(leap*Math.PI*2))*.63+Math.abs(Math.sin(t*1.7))*.05;
  buddy.rotation.z=.055*Math.sin(t*2)+leap*.19;
  wave.rotation.z=2.08+Math.sin(t*3)*.205;
  if(rocket)rocket.position.y=1.58+.23*Math.sin(t*2);
  if(stars)stars.rotation.y=t*.26;
  renderer.render(scene,cam);
  if(ready){ready();ready=null}
  if(playing||leap)request();
 }
 function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(paint)}
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas;
  if(!w||!h)return;
  renderer.setSize(w,h,false);
  const height=wide?Math.max(8.7,12.5*h/w):Math.max(6.51,7.9*h/w),width=height*w/h;
  Object.assign(cam,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
  cam.updateProjectionMatrix();request();
 }
 const size=new ResizeObserver(resize);size.observe(canvas);
 const view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()});view.observe(canvas);
 document.addEventListener('visibilitychange',request);
 canvas.addEventListener('webglcontextlost',fail);
 return {
  customize(p,stage){draw(p,stage);resize()},
  move(value){angle+=value;request()},
  play(value){playing=value;if(!playing)jump=0;request()},
  bounce(){jump=performance.now();request()},
  dispose(){
   size.disconnect();view.disconnect();cancelAnimationFrame(frame);
   document.removeEventListener('visibilitychange',request);
   canvas.removeEventListener('webglcontextlost',fail);
   for(const obj of [...shapes.values(),...paints.values()])obj.dispose();
   renderer.dispose();
  }
 }
}
