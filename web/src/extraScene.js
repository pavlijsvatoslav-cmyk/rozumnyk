import * as T from 'three';

export function extraScene({trip,step,object,cyl,box,ball,group,camera,controls,geom,paint}){
 const circle=Math.PI*2;
 const spin=t=>{group.rotation.y=.23*t};
 const band=(r,w,color,y=0)=>{
  const ring=object(T.RingGeometry,[r,r+w,120],color,0,y,0);
  ring.rotation.x=-Math.PI/2;return ring
 };
 function dust(vertices,color,size){
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  const mat=new T.PointsMaterial({size,color,transparent:true,opacity:.86,depthWrite:false});
  geom.set(shape,shape);paint.set(mat,mat);group.add(new T.Points(shape,mat));
 }
 if(trip===0){
  const lung=new T.Group();group.add(lung);
  const stem=cyl(0,1.85,0,.47,1.86,0xf6bfae);lung.add(stem);
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   const a=i*circle/6+.47*j,r=j===2?.63:1.02;
   const sac=ball(Math.cos(a)*r,.65-j*.91,Math.sin(a)*r,.78,0xf88994);
   lung.add(sac);
  }
  const path=new T.CatmullRomCurve3(Array.from({length:91},(_,i)=>{
   const a=i/90*circle*2.3,r=1.8-.42*Math.max(0,(i-62)/28);
   return new T.Vector3(r*Math.cos(a),1.1-i/32,r*Math.sin(a))
  }));
  const tube=object(T.TubeGeometry,[path,125,.15,14,false],0xee3b63);
  Object.assign(tube.material,{transparent:true,opacity:.48,depthWrite:false});
  const cells=Array.from({length:26},()=>ball(0,0,0,.119,0xc51743));
  const oxygen=Array.from({length:10},()=>ball(0,0,0,.078,0x79ecff));
  return t=>{
   lung.scale.setScalar(.99+.055*Math.sin(t*1.75));
   cells.forEach((m,i)=>m.position.copy(path.getPointAt((i/26+t*.075)%1)));
   oxygen.forEach((m,i)=>{const f=(i*.37+t*.44)%1;m.position.copy(path.getPointAt(.05+i*.09));m.position.x*=.76+.24*f;m.position.z*=.76+.24*f});
   group.rotation.y=.23*t
  }
 }
 if(trip===1){
  cyl(0,-1.42,0,3.05,.36,0x237fa2);
  const stone=0xffdea6,trim=0xd59858;
  cyl(-.55,-1.17,0,1.63,.36,trim);
  for(let i=0;i<3;i++){
   const base=[-1,.62,1.69][i],h=[1.62,1.07,.66][i],r=[1.1,.71,.41][i];
   const floor=object(T.CylinderGeometry,[r*.81,r,h,[4,8,16][i]],stone,-.55,base+h/2,0);
   floor.rotation.y=i===0?Math.PI/4:0;
   cyl(-.55,base+h,0,r*.96,.1,trim);
   for(let j=0;j<4;j++){
    const a=Math.PI*j/2;
    box(-.55+Math.sin(a)*r*.66,base+h*.57,Math.cos(a)*r*.66,.14,h*.31,.18,0x5b4560).rotation.y=a;
   }
  }
  const flame=ball(-.55,2.59,0,.25,0xffb537);flame.material.emissive.set(0xff9022);
  const ship=new T.Group();group.add(ship);
  ship.add(box(0,0,0,.46,.22,1.16,0x8f4e35),cyl(0,.52,0,.035,1.05,trim),box(0,.61,0,.06,.56,.81,0xfff5df));
  for(let i=0;i<3;i++)band(2.15+i*.29,.027,0x76dbe2,-1.23);
  camera.position.set(4,3.8,8.3);controls.maxPolarAngle=1.54;
  return t=>{const a=.36*t;ship.position.set(2.42*Math.cos(a),-1.1+.055*Math.sin(4*t),2.42*Math.sin(a));ship.rotation.y=-a;flame.scale.y=1.25+.23*Math.sin(7*t)}
 }
 if(trip===2){
  ball(0,0,0,.83,0x474866);
  for(const [x,y,z] of [[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]]){
   const v=new T.Vector3(x,y,z).normalize();
   const bond=cyl(x*.6,y*.6,z*.6,.105,1.2*Math.sqrt(3),0x84bbf3);
   bond.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v);
   ball(x*1.2,y*1.2,z*1.2,.5,0xf4fbff)
  }
  group.rotation.x=.28;group.rotation.z=.26;return spin
 }
 // Distances, sizes and orbital periods are compressed for the small viewport.
 if(step===0){
  const sun=ball(0,0,0,.52,0xffb728);sun.material.emissive.set(0xe66416);
  const planets=[0xaba4ac,0xecab56,0x369be5,0xf25c3e,0xe8b683,0xedcf9e,0x66e5e0,0x5571fc].map((color,i)=>{
   const r=.79+i*.31;
   band(r,.012,0x596996);
   return [ball(0,0,0,[.055,.09,.094,.066,.182,.154,.116,.109][i],color),r]
  });
  camera.position.set(0,6.5,6.3);
  return t=>planets.forEach(([m,r],i)=>{const a=i*2.41+t/Math.pow(r,1.5);m.position.set(r*Math.cos(a),0,r*Math.sin(a))})
 }
 if(step===1){
  ball(0,0,0,1.04,0x1765b8);
  for(let i=0;i<12;i++){
   const a=i*2.39,y=.74*Math.sin(i*1.17),r=Math.sqrt(.97-y*y);
   const land=ball(r*Math.cos(a),y,r*Math.sin(a),.32,i%3?0x399c7e:0xa5c56c);
   land.lookAt(0,0,0);land.scale.set(1.21,.84,.29);
  }
  band(2.49,.019,0x97acdf);
  const moon=ball(0,0,0,.31,0xc5bfb4);
  camera.position.set(0,4,7.5);
  return t=>{group.rotation.y=t*.24;moon.position.set(2.5*Math.cos(.79*t),0,2.5*Math.sin(.79*t))}
 }
 if(step===2){
  ball(0,0,0,1.37,0xe8af74).scale.y=.93;
  for(let i=-7;i<=7;i++){
   const y=i*.16;
   cyl(0,y,0,Math.sqrt(1-(y/1.275)**2)*1.366,i%2?.072:.112,i%2?0xffd59a:0xc48b64)
  }
  for(let i=0;i<45;i++)if(i<26||i>29)band(1.65+i*.032,.029,[0xe6c79a,0x947864,0xf8dda8,0xbd9d7e][i%4]);
  group.rotation.z=-.38;camera.position.set(0,3.3,8.4);
  const moon=ball(0,0,0,.15,0xb8ab97);
  return t=>moon.position.set(3.32*Math.cos(.47*t),0,3.32*Math.sin(.47*t))
 }
 const stars=[[],[],[]];
 let seed=915;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<5600;i++){
  const r=3.03*random()**.84,a=i%3*circle/3+r*1.84+(random()-.5)*.77;
  const scatter=()=>random()+random()-1;
  stars[r<.56?0:i%2+1].push(r*Math.cos(a)+scatter()*.16,scatter()*(.095+.33*Math.exp(-r*3)),r*Math.sin(a)+scatter()*.16)
 }
 stars.forEach((v,i)=>dust(v,[0xffde9b,0x8adfff,0xb190ff][i],i?.032:.045));
 camera.position.set(0,5.2,6.9);group.rotation.z=.28;return spin
}
