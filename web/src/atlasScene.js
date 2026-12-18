import * as T from 'three';
const rad=Math.PI/180;
const clamp=T.MathUtils.clamp;
const tau=2*Math.PI;
function rings(root){
 const geo=new T.RingGeometry(.659,1.22,220,1);
 const uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,i<uv.count/2?0:1,.5);
 const c=document.createElement('canvas');c.width=1024;c.height=2;
 const ctx=c.getContext('2d');
 for(let i=0;i<1024;i++){
  const x=i/1024,light=Math.floor(163+58*Math.random()+17*Math.sin(x*80)+9*Math.sin(x*194));
  const a=x<.19?.19:x<.59?.93:x<.645?.045:x<.82?.76:x<.832?.04:x<.938?.65:x<.956?.06:x<.961?.8:0;
  ctx.fillStyle='rgba('+light+','+light*.91+','+light*.74+','+a+')';ctx.fillRect(i,0,1,2)
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const disk=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false}));
 disk.rotation.x=Math.PI/2;root.add(disk);
}
function atmosphere(root,r,color){
 const halo=new T.Mesh(new T.SphereGeometry(r*1.006,80,48),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{hue:{value:new T.Color(color)}},
  vertexShader:'varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);a=pow(1.-clamp(dot(normalize(normalMatrix*normal),normalize(-p.xyz)),0.,1.),3.4);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 hue;varying float a;void main(){gl_FragColor=vec4(hue,a*.9);}'
 }));root.add(halo)
}
function cleanup(root){
 root.traverse(node=>{
  node.geometry?.dispose();
  for(const m of [node.material].flat().filter(Boolean)){
   m.map?.dispose();m.alphaMap?.dispose();m.dispose();
  }
 });
 root.removeFromParent()
}
export async function createViewer(canvas,kind,places,events){
 const museum=kind==='museum',globe=kind==='globe';
 const lib=museum?await import('./museum.js'):globe?await import('./earthMap.js'):null;
 const atlas=globe?lib.earthMap(places):null;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,30);
 const holder=new T.Group();scene.add(holder);
 const hemi=new T.HemisphereLight(0xfff6f2,0x968fb4,museum?1.25:globe?1.35:.32);
 scene.add(hemi);
 function light(color,power,x,y,z){
  const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
 }
 light(museum?0xffe8c7:0xfff9f2,museum?2:2.65,-3,3,4);
 light(museum?0xffd596:0x9ccaff,museum?2.1:1.15,2,1,-3);
 if(museum)scene.environment=lib.studio();
 let current,root,ball,overlay,marker,clouds,spin,raf,disposed=false;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let zoom=1,targetZoom=1,visible=true,pitch=0,yaw=0,tx=0,ty=0,last=0,initial=true,mode='borders',grid=false;
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w<2||h<2)return;
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio,1450/Math.max(w,h)));renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.position.z=current?.id==='saturn'?Math.max(4.12,4.95/camera.aspect):(museum?5.12:4.96)/Math.min(1,camera.aspect);
  holder.position.y=museum?.075:0;
  camera.updateProjectionMatrix();draw()
 }
 function draw(){
  if(!disposed&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)
 }
 function frame(time){
  raf=0;if(disposed||document.hidden||!visible)return;
  const dt=Math.min(.06,(time-last)/1000);last=time;
  const ease=motion.matches?1:1-Math.exp(-dt*10);
  if(spin&&!pointer){ty+=dt*.125;if(clouds)clouds.rotation.y+=dt*.025}
  yaw+=(ty-yaw)*ease;pitch+=(tx-pitch)*ease;zoom+=(targetZoom-zoom)*ease;
  holder.rotation.set(pitch,yaw,current?.id==='saturn'?.32:0,'ZXY');
  camera.zoom=zoom;camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  if(spin||Math.abs(ty-yaw)+Math.abs(tx-pitch)+Math.abs(zoom-targetZoom)>.0002)draw();
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 const watcher=new IntersectionObserver(([e])=>{visible=e.isIntersecting;draw()});watcher.observe(canvas);
 document.addEventListener('visibilitychange',draw);
 function home(keepZoom=false){
  if(!current)return;
  if(!keepZoom)targetZoom=1;
  const angle=globe?-Math.PI/2-current.lon*rad:museum?current.id==='coin'?-.28:-.16:-1.42;
  ty=yaw+Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw));
  tx=globe?current.lat*rad:current.id==='saturn'?.32:current.id==='pot'?.24:.08;
  if(initial||!globe){yaw=ty;pitch=tx;zoom=targetZoom}
  initial=false;draw()
 }
 function texture(id,material,prop='map'){
  const match=root;
  const tex=new T.TextureLoader().load('/atlas/'+id+'.webp',()=>{
   if(match!==root||disposed){tex.dispose();return}
   if(prop==='map')events.loaded();draw()
  },undefined,()=>{if(prop==='map'&&!disposed&&match===root)events.fail()});
  if(prop==='map')tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;material[prop]=tex;material.needsUpdate=true
 }
 function show(item,layer,lines){
  const change=current?.id!==item.id;
  current=item;
  if(change&&(!root||!globe)){
   if(root)cleanup(root);
   ball=clouds=null;
   root=new T.Group();holder.add(root);
   if(museum){
    root.add(lib.artifact(current.id));events.loaded()
   }else{
    const id=globe?'earth_daymap':current.id;
    const sat=id==='saturn',r=sat?.545:1.065;
    const mat=id==='sun'?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.8});
    ball=new T.Mesh(new T.SphereGeometry(r,112,72),mat);root.add(ball);
    texture(id,mat);
    if(sat){rings(root);ball.scale.y=.91}
    if(id==='jupiter')ball.scale.y=.94;
    if(id==='earth_daymap'&&!globe){
     const m=new T.MeshBasicMaterial({transparent:true,opacity:.64,depthWrite:false});
     texture('earth_clouds',m,'alphaMap');clouds=new T.Mesh(new T.SphereGeometry(r*1.006,80,54),m);root.add(clouds);
    }
    if(globe){
     const map=new T.CanvasTexture(atlas.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
     overlay=new T.Mesh(new T.SphereGeometry(r*1.001,112,72),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));root.add(overlay);
     marker=new T.Mesh(new T.SphereGeometry(.014,18,10),new T.MeshBasicMaterial({color:0xffffff}));root.add(marker);
     const rim=new T.Mesh(new T.RingGeometry(.018,.024,32),new T.MeshBasicMaterial({color:0xffffaf,side:T.DoubleSide}));marker.add(rim)
    }
    if(!['mercury','moon','saturn'].includes(id))atmosphere(root,r,id==='earth_daymap'?0x67b4ff:id==='sun'?0xffad32:0xaaaaff);
   }
  }
  mode=layer;grid=lines;
  if(globe){
   atlas.paint(item,mode,grid);overlay.material.map.needsUpdate=true;
   const lon=item.lon*rad,lat=item.lat*rad;
   marker.position.set(Math.cos(lon)*Math.cos(lat),Math.sin(lat),-Math.sin(lon)*Math.cos(lat)).multiplyScalar(1.073);
   marker.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),marker.position.clone().normalize());marker.visible=mode!=='land'
  }
  if(change){home(globe);resize()}draw()
 }
 let pointer=null;
 function down(e){
  if(pointer||e.button!==0)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,ty,tx,moved:false};
  canvas.setPointerCapture(e.pointerId)
 }
 function move(e){
  if(pointer?.id!==e.pointerId)return;
  const x=e.clientX-pointer.x,y=e.clientY-pointer.y;
  if(!pointer.moved&&Math.hypot(x,y)<5)return;
  pointer.moved=true;
  if(spin){spin=false;events.stop()}
  const speed=3.8/Math.min(canvas.clientWidth,canvas.clientHeight)/zoom;
  ty=pointer.ty+x*speed;tx=clamp(pointer.tx+y*speed,-1.57,1.57);draw()
 }
 function up(e){
  if(pointer?.id!==e.pointerId)return;
  const tap=!pointer.moved;pointer=null;
  if(!tap||!globe||!ball||e.type!=='pointerup')return;
  const rect=canvas.getBoundingClientRect();
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
  const uv=ray.intersectObject(ball)[0]?.uv;
  if(uv){const place=atlas.locate(uv.x*360-180,uv.y*180-90);events.pick(place?.id)}
 }
 function control(op){
  if(op==='reset')return home();
  if(op==='in'||op==='out')targetZoom=clamp(targetZoom*(op==='in'?1.3:1/1.3),.7,globe?9:2.8);
  else{if(spin){spin=false;events.stop()}
    if(op==='ArrowLeft'||op==='ArrowRight')ty+=(op==='ArrowLeft'?-1:1)*.32/zoom;
    if(op==='ArrowUp'||op==='ArrowDown')tx=clamp(tx+(op==='ArrowUp'?-.24:.24)/zoom,-1.57,1.57)
  }
  draw()
 }
 const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,
  keydown:e=>{if(e.key.startsWith('Arrow')||['+','=','-','0'].includes(e.key)){e.preventDefault();control(({'+':'in','=':'in','-':'out','0':'reset'})[e.key]||e.key)}},
  wheel:e=>{if(document.activeElement===canvas||document.fullscreenElement){e.preventDefault();control(e.deltaY<0?'in':'out')}},
  webglcontextlost:()=>{events.fail()}
 };
 for(const [key,fn] of Object.entries(handlers))canvas.addEventListener(key,fn,{passive:false});
 resize();
 return {show,control,play(value){spin=value;draw()},dispose(){
  disposed=true;cancelAnimationFrame(raf);observer.disconnect();watcher.disconnect();
  for(const [key,fn] of Object.entries(handlers))canvas.removeEventListener(key,fn);
  document.removeEventListener('visibilitychange',draw);
  if(root)cleanup(root);scene.environment?.dispose();renderer.dispose()
 }}
}
