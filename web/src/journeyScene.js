import {extraScene} from './extraScene.js';
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
export function scene(canvas,trip,step,paused){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.08,80),group=new T.Group();
 scene.add(group,new T.HemisphereLight(0xfff5ff,0x9499fd,1.65));
 for(const [x,y,z,color,n] of [[4,6,5,0xffe5c8,2.25],[-3,2,-4,0x8cdcff,3]]){
  const light=new T.DirectionalLight(color,n);light.position.set(x,y,z);scene.add(light)
 }
 const controls=new OrbitControls(camera,canvas);
 controls.enablePan=false;controls.enableZoom=false;
 const geom=new Map(),paint=new Map();
 function object(type,args,c,x=0,y=0,z=0){
  const key=type.name+args.join(',');
  if(!geom.has(key))geom.set(key,new type(...args));
  if(!paint.has(c))paint.set(c,new T.MeshStandardMaterial({color:c,roughness:.44,side:T.DoubleSide}));
  const mesh=new T.Mesh(geom.get(key),paint.get(c));mesh.position.set(x,y,z);group.add(mesh);return mesh
 }
 const ball=(x,y,z,r,c)=>object(T.SphereGeometry,[r,44,32],c,x,y,z);
 const box=(x,y,z,a,b,d,c)=>object(T.BoxGeometry,[a,b,d],c,x,y,z);
 const cyl=(x,y,z,r,h,c)=>object(T.CylinderGeometry,[r,r*1.04,h,24],c,x,y,z);
 let move=()=>{};
 camera.position.set(0,2,8.6);
 if(trip===3||step===3){
  move=extraScene({trip,step,object,cyl,box,ball,group,camera,controls,geom,paint});
 }else if(trip===0){
  const curve=new T.CatmullRomCurve3([-1,-.5,0,.5,1].map(x=>new T.Vector3(x*2.97,step===1?Math.cos(x*3)*.76:0,.38*Math.sin(x*3))));
  const radius=step===2?.54:1.23;
  const tube=object(T.TubeGeometry,[curve,60,radius,32,false],0xff567a);
  Object.assign(tube.material,{transparent:true,opacity:.26,depthWrite:false});
  for(const i of [0,1]){
   const ring=object(T.TorusGeometry,[radius,.059,10,48],0xf87f8c);
   ring.position.copy(curve.getPoint(i));ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),curve.getTangent(i));
  }
  const profile=[];
  for(let j=0;j<=24;j++){
   const a=Math.PI*j/24,r=.455*Math.sin(a);
   profile.push(new T.Vector2(r,.21*Math.cos(a)*(.39+1.28*Math.sin(a)**2)));
  }
  const cells=Array.from({length:step===2?7:13},(_,i)=>object(T.LatheGeometry,[profile,32],i%2?0xe91840:0xd21c32));
  move=t=>cells.forEach((m,i)=>{
   const f=(t*.085+i/cells.length)%1;
   m.position.copy(curve.getPointAt(f));
   if(step<2){m.position.y+=.51*Math.sin(i*2.4+t);m.position.z+=.57*Math.cos(i*2.4+t)}
   m.rotation.set(step===2?0:t*.6+i,i,step===2?Math.PI/2:.75*i);
  });
  camera.position.set(2.3,2,8.6);
 }else if(trip===1){
  const sand='#edbb81',marble='#fff0c6',red='#be5344';
  cyl(0,-.25,0,3.07,.47,sand);
  cyl(0,-.03,0,3.1,.09,'#f5d394');
  for(let i=0;i<8;i++){
   const x=Math.cos(i*.785)*2.61,z=Math.sin(i*.785)*2.61;
   if(i>4||step===2)continue;
   cyl(x,.46,z,.068,.9,'#663934');object(T.ConeGeometry,[.27,1.03,8],0x309475,x,1.13,z)
  }
  if(step===2){
   for(let j=0;j<6;j++){
    const radius=.98+j*.305;
    const row=object(T.TorusGeometry,[radius,.21,4,64],j%2?sand:marble,0,.13+j*.19,0);
    row.rotation.x=Math.PI/2;row.scale.y=.78;
   }
   for(let j=0;j<40;j++){
    const a=j*Math.PI/20;
    box(2.54*Math.cos(a),.49,1.99*Math.sin(a),.16,.98,.18,marble).rotation.y=-a;
   }
  }else{
   for(let i=0;i<3;i++)box(0,.08+i*.12,-1,4.55-i*.19,.16,1.9-i*.16,marble);
   for(let x=-1.8;x<2;x+=.6)for(let z of [-1.57,-.42]){
    cyl(x,1.05,z,.115,1.39,marble);
    for(let y of [.46,1.71])box(x,y,z,.323,.14,.323,sand);
   }
   box(0,1.9,-1,4.46,.25,1.68,marble);
   for(let k of [-1,1])box(0,2.18,-1+k*.45,4.66,.14,1.03,red).rotation.x=k*.32;
   for(let k of [-1,1]){
    box(1.48*k,.22,1.07,1,.44,.57,'#b97244');
    for(const dx of [-.44,.44])cyl(1.48*k+dx,.65,1.07,.032,1.3,'#784132');
    for(let i=0;i<7;i++)box(1.48*k+(i-3)*.158,1.19,1.07,.158,.09,.9,i%2?marble:k===1?red:'#268597').rotation.x=.24;
   }
  }
  camera.position.set(step===1?-.63:4,step===1?1.1:5.3,step===1?4:7.3);
  controls.target.y=step===1?1:.56;controls.maxPolarAngle=Math.PI*.495;
  move=t=>{group.rotation.y=.17*Math.sin(.32*t)};
 }else{
  if(step===0){
   ball(0,0,0,.48,'#ff835f');
   const vertices=[];
   for(let i=1;i<=2300;i++){
    const a=i*2.4,b=Math.acos(1-2*((i*37%2311)/2311)),r=.51-1.03*Math.log((i%293+15)/308);
    vertices.push(r*Math.sin(b)*Math.cos(a),r*Math.sin(b)*Math.sin(a),r*Math.cos(b));
   }
   const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   const mat=new T.PointsMaterial({color:0x7cecff,size:.041,transparent:true,opacity:.74});
   geom.set('cloud',shape);paint.set('cloud',mat);group.add(new T.Points(shape,mat));
  }else{
   ball(0,step===1?-.52:0,0,.89,step===1?'#fa4450':'#424864');
   for(const k of [-1,1]){
    const x=(step===1?1.46:1.93)*k,y=step===1?1.13:0;
    ball(x,step===1?y-.52:0,0,step===1?.57:.78,step===1?'#f1faff':'#f14351');
    for(const shift of step===1?[0]:[-.14,.14])cyl(x/2,step===1?y/2-.52:shift,0,.091,Math.hypot(x,y),'#94caee').rotation.z=-Math.atan2(x,y);
   }
  }
  move=t=>{group.rotation.y=.41*t};
 }
 let t=0,id=0,last=0,visible=true;
 function render(){renderer.render(scene,camera)}
 function frame(now){
  id=0;
  if(paused||!visible||document.hidden)return;
  t+=Math.min(60,now-last)*.001;last=now;move(t);render();id=requestAnimationFrame(frame)
 }
 function sync(){if(!id&&!paused&&visible&&!document.hidden)id=requestAnimationFrame(frame)}
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  camera.aspect=w/h;camera.fov=2*Math.atan(.39/Math.min(1,w/h))*180/Math.PI;
  camera.updateProjectionMatrix();renderer.setSize(w,h,false);render()
 }
 controls.update();move(0);resize();controls.addEventListener('change',render);
 const size=new ResizeObserver(resize),watch=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});
 size.observe(canvas);watch.observe(canvas);document.addEventListener('visibilitychange',sync);sync();
 return {pause(v){paused=v;sync()},turn(n){
  camera.position.sub(controls.target).applyAxisAngle(new T.Vector3(0,1,0),n).add(controls.target);controls.update();render()
 },zoom(f){camera.zoom=T.MathUtils.clamp(camera.zoom*f,.72,2.4);camera.updateProjectionMatrix();render()},
 dispose(){cancelAnimationFrame(id);size.disconnect();watch.disconnect();document.removeEventListener('visibilitychange',sync);controls.dispose();
 for(const obj of [...geom.values(),...paint.values()])obj.dispose();renderer.dispose();renderer.forceContextLoss()}}
}
