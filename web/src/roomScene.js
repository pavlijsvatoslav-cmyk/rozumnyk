import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {makePet} from './petModel.js';
import {pets} from './universe.js';

export function createRoom(canvas,pet,stage,bow,fail){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.1,60);
 const shapes=new Map(),paints=new Map(),pieces={};
 function part(p,kind,args,color,x,y,z){
  const key=kind.name+':'+args.join(',');
  if(!shapes.has(key))shapes.set(key,new kind(...args));
  if(!paints.has(color))paints.set(color,color.startsWith('!')?new T.MeshBasicMaterial({color:color.slice(1)}):new T.MeshStandardMaterial({color,roughness:.74}));
  const m=new T.Mesh(shapes.get(key),paints.get(color));
  m.position.set(x,y,z);m.castShadow=!color.startsWith('!');m.receiveShadow=true;p.add(m);return m;
 }
 function group(p,x=0,y=0,z=0){const o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
 function prop(id,x=0,y=0,z=0){const g=group(scene,x,y,z);pieces[id]=g;return g}
 function ball(p,c,x,y,z,w,h=w,d=w){
  const o=part(p,T.SphereGeometry,[1,20,14],c,x,y,z);o.scale.set(w,h,d);return o
 }
 function box(p,c,x,y,z,w,h,d,r=.04){
  return r?part(p,RoundedBoxGeometry,[w,h,d,2,r],c,x,y,z):part(p,T.BoxGeometry,[w,h,d],c,x,y,z)
 }
 function cone(p,c,x,y,z,a,b,h,n=20){return part(p,T.CylinderGeometry,[a,b,h,n],c,x,y,z)}
 function band(p,x,y,z,r,width,c){
  const ring=part(p,T.TorusGeometry,[r,width,8,56],c,x,y,z);ring.rotation.x=Math.PI/2;return ring
 }
 function gem(p,c,x,y,z,w,h){const m=part(p,T.OctahedronGeometry,[1],c,x,y,z);m.scale.set(w,h,w);return m}
 const dark='#272451',white='#fff5e1',gold='#ffba43',light='!#9dfdff',oak='#b36648',pine='#ffbc7e',sea='#36bfad',iris='#865cdc',pink='#ff8490',cream='#ffe0af';
 const ambient=new T.HemisphereLight(0xfff2eb,0xbdaaff,1.8);
 const sun=new T.DirectionalLight(0xffefd7,2.35);
 sun.position.set(3,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-5,right:5,top:6,bottom:-5,near:.1,far:20});
 sun.shadow.bias=-.00045;sun.shadow.normalBias=.019;sun.shadow.radius=3;
 const warm=new T.PointLight(0xffa452,3,6);warm.position.set(-1.2,2.8,1);
 const cool=new T.PointLight(0xa38bff,2,7);cool.position.set(2.1,2.7,-.2);
 scene.add(ambient,sun,warm,cool);
 // Floating plinth, floorboards and the two cutaway walls.
 box(scene,dark,0,-.35,0,6.38,.56,5.45,.16);
 box(scene,'!#92e2f0',0,-.28,0,6.4,.055,5.47,.026);
 box(scene,oak,0,-.12,0,6.38,.22,5.45,.075);
 for(let i=0;i<13;i++)box(scene,['#e49966','#eeb27d','#e9a571'][i%3],0,-.02,-2.4+i*.4,6.18,.085,.395,.02);
 box(scene,'#6896be',-3.04,1.94,0,.21,3.98,5.42);
 box(scene,'#8983cb',0,1.94,-2.59,6.25,3.98,.21);
 for(const y of [.13,3.94]){
  box(scene,cream,-2.97,y,0,.32,.16,5.46);
  box(scene,cream,0,y,-2.54,6.29,.16,.32)
 }
 for(const [x,z] of [[-2.99,-2.49],[-3.04,2.59],[3,-2.59]])box(scene,pine,x,2,z,.24,4,.24);
 // Recessed window, layered hills and a sky that follows island time.
 const windowGroup=group(scene,-2.91,2.59,.48);windowGroup.rotation.y=Math.PI/2;
 box(windowGroup,oak,0,0,0,2.43,1.88,.1);
 const sky=box(windowGroup,'!#73c5f5',0,0,.07,2.26,1.7,.08);
 const disk=ball(windowGroup,'!#fff3ac',.55,.35,.137,.257,.257,.02);
 const stars=group(windowGroup);
 for(let i=0;i<19;i++)ball(stars,'!#fff7dc',i*1.37%2.04-1.03,.68-i*.27%.89,.13,.021);
 for(let i=0;i<5;i++){
  const h=[.38,.68,.46,.82,.43][i];
  cone(windowGroup,i%2?'#5f73bb':'#4998ac',-.86+i*.43,-.79+h/2,.17,0,.33,h,4).scale.z=.08
 }
 for(const x of [-1.14,0,1.14])box(windowGroup,white,x,0,.2,.092,1.77,.1);
 for(const y of [-.85,.85])box(windowGroup,white,0,y,.2,2.36,.1,.11);
 box(windowGroup,pine,0,-.95,.17,2.61,.13,.46);
 // Study desk and chair.
 const desk=group(scene,-2.19,0,.4);desk.rotation.y=Math.PI/2;
 for(const x of [-1.27,1.27])for(const z of [-.47,.47])box(desk,oak,x,.56,z,.14,1.12,.14);
 box(desk,pine,0,1.13,0,2.99,.17,1.28,.075);
 for(let i=0;i<3;i++){
  box(desk,cream,1,.27+i*.32,0,.76,.305,1,.055);
  ball(desk,oak,1,.27+i*.32,.53,.059)
 }
 const laptop=group(desk,0,1.245,0);
 box(laptop,dark,0,0,0,.96,.064,.65);
 box(laptop,dark,0,.33,-.3,.98,.65,.08);
 box(laptop,'!#33326d',0,.33,-.254,.88,.54,.018);
 for(let i=0;i<5;i++)box(laptop,i%2?light:'!#ffb986',-.14+(i%3)*.054,.52-i*.085,-.239,.32+(i%3)*.11,.028,.01,0);
 for(let i=0;i<4;i++)box(laptop,'#657797',0,.038,-.13+i*.078,.8,.015,.042,0);
 cone(desk,white,.99,1.36,.19,.13,.105,.28);
 cone(desk,oak,.99,1.503,.19,.103,.103,.005);
 band(desk,1.117,1.37,.19,.075,.025,white).rotation.x=0;
 const chair=group(scene,-1.08,0,.47);chair.rotation.y=1.3;
 for(const k of [-1,1])for(const j of [-1,1])box(chair,oak,k*.27,.34,j*.27,.09,.68,.09);
 box(chair,sea,0,.68,0,.86,.16,.79,.079);
 box(chair,sea,0,1.08,.34,.85,.78,.14,.07);
 box(chair,'#87e8d6',0,1.14,.42,.61,.36,.055);
 // Bed, folded blanket, cushions, bedside cabinet.
 box(scene,oak,1.84,.35,-.81,1.9,.52,3.14,.13);
 box(scene,pine,1.84,.89,-2.27,1.97,1.61,.21,.1);
 box(scene,white,1.84,.72,-.77,1.87,.35,3.04,.16);
 box(scene,iris,1.84,.9,-.25,1.91,.32,2.15,.15);
 box(scene,'#c4a5ff',1.84,1.03,-1.09,1.94,.18,.39,.09);
 for(let i=0;i<3;i++)box(scene,'#b499ef',1.84,1.063,.21+i*.15,1.71,.017,.063,0);
 box(scene,white,1.84,1.06,-1.77,1.51,.41,.63,.19).rotation.x=.23;
 for(const k of [-1,1])box(scene,k>0?pink:gold,1.84+k*.36,1.3,-1.8,.64,.64,.3,.14).rotation.z=k*.12;
 box(scene,pine,.32,.53,-1.95,.94,1,.88,.07);
 for(let i=0;i<2;i++){
  box(scene,cream,.32,.37+i*.42,-1.5,.81,.35,.086);
  ball(scene,oak,.32,.37+i*.42,-1.429,.055)
 }
 function plant(p,x,y,z,size){
  const g=group(p,x,y,z);g.scale.setScalar(size);
  cone(g,'#e67c5f',0,.22,0,.3,.225,.44);
  cone(g,cream,0,.43,0,.33,.33,.1);cone(g,oak,0,.49,0,.282,.282,.04);
  for(let i=0;i<9;i++){
   const branch=group(g,0,.48,0);branch.rotation.y=i*2.4;
   const h=.28+(i%3)*.18;
   cone(branch,'#207971',.12,h*.6,0,.016,.02,h*1.36).rotation.z=-.4;
   ball(branch,['#58d996','#11a088','#20886f'][i%3],.3,h+.074,0,.16,.36,.078).rotation.z=-.7
  }
 }
 plant(scene,.32,1.03,-1.96,.68);
 // Shelves, reading collection and hanging lights.
 for(let j=0;j<2;j++){
  const y=1.65+1.03*j;
  box(scene,pine,-1.53,y,-2.19,2.24,.105,.56);
  for(let i=0;i<7;i++){
   const h=.39+((i*7+j)%4)*.08,x=-2.36+.16*i;
   box(scene,[iris,pink,sea,gold,cream][(i+j)%5],x,y+.06+h/2,-2.15,.147,h,.35,.013);
   box(scene,white,x,y+.14,-1.966,.12,.032,.016,0)
  }
  if(j)plant(scene,-.83,y+.06,-2.18,.55);
  else for(let k=0;k<3;k++)box(scene,[gold,pink,sea][k],-.84,y+.12+k*.135,-2.13,.62,.115,.38)
 }
 const string=[];
 for(let j=0;j<=24;j++){
  const x=-2.64+j*.222,y=3.8-.31*Math.abs(Math.sin(j/24*Math.PI*2));
  string.push(new T.Vector3(x,y,-2.3));
  if(j%2===0)ball(scene,j%4?'!#ffdc7d':'!#fffcdc',x,y-.06,-2.3,.064,.083,.064)
 }
 part(scene,T.TubeGeometry,[new T.CatmullRomCurve3(string),48,.013,6,false],oak,0,0,0);

 const art=group(scene,1.68,2.65,-2.38);
 box(art,cream,0,0,0,1.81,1.37,.13);
 box(art,'#393e73',0,0,.07,1.61,1.18,.055);
 const basic=prop('baseArt',1.68,2.65,-2.245);
 for(let i=0;i<3;i++)box(basic,[sea,pink,gold][i],-.4+i*.42,0,.01,.28,.61+i*.1,.04,.02).rotation.z=-.46;
 const sunset=prop('sunset',1.68,2.65,-2.245);
 box(sunset,'!#fb7c85',0,0,0,1.58,1.15,.06);
 ball(sunset,'!#ffdf88',0,.07,.06,.39,.39,.045);
 for(let i=0;i<4;i++)box(sunset,['#684998','#8058b4','#ae67ba','#e085b0'][i],0,-.51+i*.127,.12,1.58,.109,.04,0);
 const saturn=prop('saturn',1.68,2.65,-2.245);
 ball(saturn,'#ffd180',0,0,.13,.355);
 const orbit=band(saturn,0,0,.14,.56,.05,'!#b1eaff');orbit.rotation.set(.22,.2,.42);orbit.scale.y=.29;
 for(let i=0;i<7;i++)ball(saturn,'!#fff4bb',Math.cos(i*3)*.65,Math.sin(i*3)*.46,.1,.03);
 const bulb=prop('mushroom',-2.27,1.21,1.5);
 cone(bulb,'!#fff1ba',0,.22,0,.112,.17,.43);
 ball(bulb,'#fa574b',0,.46,0,.34,.218,.34);
 for(let i=0;i<7;i++)ball(bulb,white,Math.sin(i*.9)*.282,.566,Math.cos(i*.9)*.282,.05);
 const prism=prop('prism',-2.27,1.21,1.5);
 cone(prism,dark,0,.084,0,.284,.31,.15);
 band(prism,0,.16,0,.239,.027,light);
 const crystal=gem(prism,'#3feeee',0,.65,0,.231,.398);
 plant(prop('palm'),2.15,.025,1.71,1.22);
 const scope=prop('scope',2.15,0,1.71);
 for(let i=0;i<3;i++){
  const leg=group(scope);leg.rotation.y=i*2.094;
  cone(leg,pine,.21,.606,0,.033,.05,1.25).rotation.z=.33
 }
 const lens=group(scope,0,1.25,0);lens.rotation.z=-1.02; lens.rotation.x=-.35;
 cone(lens,white,0,0,0,.192,.118,1.36);
 cone(lens,dark,0,.64,0,.222,.222,.19);
 cone(lens,light,0,.743,0,.163,.163,.025);
 cone(lens,dark,0,-.74,0,.091,.08,.21);
 cone(lens,iris,0,.13,0,.182,.182,.14);
 const rug=group(scene,.07,0,1.19);
 cone(rug,cream,0,.044,0,1.21,1.21,.052,64);
 band(rug,0,.078,0,1.08,.031,'#e6956d');
 const galaxy=prop('orbitRug',.07,.073,1.19);
 cone(galaxy,'#574598',0,.008,0,1.212,1.215,.024,64);
 for(const r of [.46,.82,1.12]){
  band(galaxy,0,.029,0,r,.017,'#c6b4ff');
  ball(galaxy,r>.9?pink:gold,r*Math.cos(r*9),.043,r*Math.sin(r*9),.11,.025,.11);
 }
 const flower=prop('flowerRug',.07,.073,1.19);
 for(let i=0;i<10;i++){
  const a=.6283*i;
  ball(flower,i%2?'#ff967c':'#ffae9b',.764*Math.sin(a),.03,.764*Math.cos(a),.306,.04,.538).rotation.y=a
 }
 cone(flower,gold,0,.049,0,.52,.52,.055,40);
 const buddy=group(scene,.09,.15,1.18);buddy.scale.setScalar(.74);buddy.rotation.y=.62;
 const pose=makePet(buddy,pet,stage,bow,{group,ball,cone,band,gem,dark,white,gold,light,tone:pets.find(row=>row[0]===pet)[3]});
 let angle=.72,factor=1,t=0,frame=0,last=0,visible=false,active=false,disposed=false;
 function draw(){
  if(disposed)return;
  cam.position.set(11*Math.sin(angle),8.88,11*Math.cos(angle));
  cam.lookAt(0,1.71,0);renderer.render(scene,cam)
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const size=Math.max(9.12/w,8.94/h)/factor;
  Object.assign(cam,{left:-w*size/2,right:w*size/2,top:h*size/2,bottom:-h*size/2});
  cam.updateProjectionMatrix();renderer.setSize(w,h,false);draw()
 }
 function animate(now){
  frame=0;if(!active||disposed||!visible||document.hidden)return;
  if(now-last>=40){t+=Math.min(.08,(now-last)/1000);last=now;
   pose(t,0,0);crystal.rotation.y=t;crystal.position.y=.64+.057*Math.sin(t*2.7);draw()}
  sync()
 }
 function sync(){if(active&&visible&&!document.hidden&&!frame&&!disposed)frame=requestAnimationFrame(animate)}
 const resizeObserver=new ResizeObserver(resize),observer=new IntersectionObserver(([item])=>{visible=item.isIntersecting;sync()});
 canvas.addEventListener('webglcontextlost',fail);
 document.addEventListener('visibilitychange',sync);resizeObserver.observe(canvas);observer.observe(canvas);
 pose(0,0,0);resize();
 return {
  rotate(by){angle=T.MathUtils.clamp(angle+by,.045,1.51);draw()},
  zoom(n){factor=T.MathUtils.clamp(factor*n,.84,1.65);resize()},
  decorate(worn,night,motion){
   for(const [id,g] of Object.entries(pieces))g.visible=worn.includes(id);
   basic.visible=!saturn.visible&&!sunset.visible;
   ambient.intensity=night?.83:1.85;sun.intensity=night?.76:2.26;
   sun.color.set(night?0xaaaaff:0xffecd3);
   warm.intensity=night?12:2;cool.intensity=night?9:2;
   stars.visible=night;sky.material.color.set(night?'#242058':'#81d5ff');
   disk.material.color.set(night?'#e0f3ff':'#fff3ac');
   renderer.shadowMap.needsUpdate=true;active=motion;draw();sync()
  },
  dispose(){
   disposed=true;cancelAnimationFrame(frame);observer.disconnect();resizeObserver.disconnect();
   document.removeEventListener('visibilitychange',sync);canvas.removeEventListener('webglcontextlost',fail);
   for(const obj of [...shapes.values(),...paints.values()])obj.dispose();
   sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
  }
 }
}
