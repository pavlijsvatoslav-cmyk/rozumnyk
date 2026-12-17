import * as T from 'three';
const tau=Math.PI*2;
const mesh=(group,geo,material,x=0,y=0,z=0)=>{
 const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);group.add(obj);return obj;
};
function paint(w,h,fn,grain=0){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const c=cv.getContext('2d');fn(c);
 if(grain){
  const img=c.getImageData(0,0,w,h),a=img.data;
  for(let i=0;i<a.length;i+=4){const n=(Math.random()-.5)*grain;for(let j=0;j<3;j++)a[i+j]+=n}
  c.putImageData(img,0,0);
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function studio(){
 const map=paint(512,256,c=>{
  const g=c.createLinearGradient(0,0,0,256);
  for(const [p,v] of [[0,'#9995a2'],[.36,'#535467'],[.52,'#111422'],[.75,'#282431'],[1,'#faf2d9']])g.addColorStop(p,v);
  c.fillStyle=g;c.fillRect(0,0,512,256);
  for(const [x,y,w,h] of [[10,4,90,145],[290,32,28,94],[392,0,46,112],[198,0,45,55]]){
   c.fillStyle='#fff9ee';c.fillRect(x,y,w,h)
  }
 });map.mapping=T.EquirectangularReflectionMapping;return map;
}
function metal(color,roughness=.27){return new T.MeshStandardMaterial({metalness:.82,color,roughness,envMapIntensity:1.35})}
function ball(g,m,r,x,y,z,s=1){
 const a=mesh(g,new T.SphereGeometry(r,32,18),m,x,y,z);a.scale.y=s;return a
}
function ring(g,m,r,t,y){
 const a=mesh(g,new T.TorusGeometry(r,t,10,80),m,0,y);a.rotation.x=Math.PI/2;return a;
}
function pot(root){
 const texture=paint(2048,1024,c=>{
  const g=c.createLinearGradient(0,0,0,1024);
  [[0,'#34190e'],[.19,'#743d24'],[.22,'#df9859'],[.38,'#d28750'],[.62,'#e4ac72'],[.9,'#a55b34'],[1,'#522915']].forEach(([p,k])=>g.addColorStop(p,k));
  c.fillStyle=g;c.fillRect(0,0,2048,1024);
  const black='#391b17',cream='#ffd69d',red='#963f23';
  function line(y,width,col){c.fillStyle=col;c.fillRect(0,y,2048,width)}
  for(const y of [220,307,411,700,805,865]){
   line(y,16,black);line(y+4,4,cream);line(y-10,7,red);
  }
  for(const y of [236,335,726,825])for(let x=0;x<2048;x+=64){
   const h=y===825?30:58;
   c.fillStyle=black;c.beginPath();c.moveTo(x,y);c.lineTo(x+32,y+h);c.lineTo(x+64,y);c.fill();
   c.fillStyle=cream;c.beginPath();c.arc(x+32,y+h*.32,5,0,tau);c.fill();
   c.fillStyle=red;c.beginPath();c.moveTo(x-24,y+h);c.lineTo(x,y+10);c.lineTo(x+24,y+h);c.fill();
  }
  for(let n=-1;n<9;n++){
   const x=n*256+128,y=561;
   for(let t=0;t<2;t++){
    c.beginPath();
    for(let j=0;j<170;j++){
     const f=j/169,ang=f*7.2+t*Math.PI,r=14+f*117;
     c.lineTo(x+Math.cos(ang)*r,y+Math.sin(ang)*r);
    }
    for(const [width,col] of [[38,black],[20,t?red:cream],[7,black]]){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
   }
   c.fillStyle=black;c.beginPath();c.arc(x,y,19,0,tau);c.fill();
   c.fillStyle=cream;c.beginPath();c.arc(x,y,8,0,tau);c.fill();
  }
 },30);
 const profile=[[0,-.95],[.45,-.95],[.46,-.91],[.49,-.85],[.54,-.77],[.59,-.69],[.64,-.61],[.69,-.53],[.74,-.45],[.79,-.36],[.85,-.25],[.91,-.13],[.95,0],[.958,.12],[.93,.24],[.87,.35],[.76,.45],[.64,.54],[.56,.62],[.53,.72],[.54,.8],[.57,.88],[.6,.94],[.585,.97],[.545,.97],[.51,.91],[.48,.8],[.47,.67],[.52,.53],[.84,.28],[.89,.06],[.8,-.22],[.38,-.86],[0,-.86]];
 const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),160);
 const uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++){
  const j=i%profile.length;
  uv.setY(i,j<24?.4+profile[j][1]*.395:.79+(j-23)*.02)
 }
 const clay=new T.MeshStandardMaterial({map:texture,roughness:.86,bumpMap:texture,bumpScale:.004});
 mesh(root,geo,clay);root.scale.setScalar(1.07);
}
function torque(root,gold,bronze){
 const a=.45,b=tau-a;
 const pos=(theta,phase,spread)=>new T.Vector3(Math.sin(theta)*.98+Math.sin(theta)*Math.cos(phase)*spread,-Math.cos(theta)*.98-Math.cos(theta)*Math.cos(phase)*spread,Math.sin(phase)*spread);
 for(let k=0;k<4;k++){
  const points=Array.from({length:440},(_,i)=>pos(a+(b-a)*i/439,16*i/439*tau+k*tau/4,.047));
  mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(points),600,.037,10,false),k===0?bronze:gold);
 }
 for(const side of [1,-1]){
  const t=side*a,g=new T.Group();g.position.copy(pos(t,0,0));g.rotation.z=t+Math.PI/2*side;root.add(g);
  mesh(g,new T.CylinderGeometry(.108,.082,.31,40),gold);
  for(const y of [-.15,-.1,.035,.076,.132])ring(g,bronze,.102,.014,y);
  ball(g,gold,.137,0,.21,0,1.25);ball(g,bronze,.081,0,.34,0,.7);
  for(const s of [-1,1]){ball(g,gold,.053,.115*s,.156,0,.9);ball(g,bronze,.023,.065*s,.245,.112)}
 }
 root.rotation.z=.1;
}
function mace(g,gold,bronze){
 const ruby=metal(0xbf1835,.13),blue=metal(0x008d87,.16);
 const handle=new T.MeshStandardMaterial({color:0x4a1917,roughness:.43});
 mesh(g,new T.CylinderGeometry(.095,.082,1.52,64),handle,0,-.32);
 for(let i=0;i<14;i++)ring(g,i%2?bronze:gold,.092,.009,-.97+i*.097);
 for(let y of [-1,-.45,.12,.28]){
  mesh(g,new T.CylinderGeometry(.112,.11,.105,48),gold,0,y);
  for(let j of [-1,1])ring(g,bronze,.113,.01,y+j*.044);
 }
 ball(g,bronze,.104,0,-1.09,0,.7);
 ball(g,bronze,.433,0,.661,0,.87);
 for(let i=0;i<16;i++){
  let phi=i*tau/16;
  const arc=Array.from({length:30},(_,n)=>{
   const t=.12+n/29*2.92,a=phi+.225*Math.sin(t);
   return new T.Vector3(.43*Math.sin(t)*Math.cos(a),.66+.36*Math.cos(t),.43*Math.sin(t)*Math.sin(a));
  });
  mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(arc),32,.038,10,false),gold);
  for(const [r,y] of [[.46,.66],[.344,.91],[.344,.41]]){
   const x=Math.cos(phi)*r,z=Math.sin(phi)*r;
   ball(g,gold,.068,x,y,z);ball(g,i%2?ruby:blue,.049,x*1.07,y,z*1.07);
  }
 }
 for(let y of [.6,.72])ring(g,gold,.457,.018,y);
 ring(g,bronze,.158,.04,1.014);ball(g,gold,.091,0,1.081,0);ball(g,ruby,.056,0,1.155,0,.68);
 g.rotation.z=-.38;g.scale.setScalar(.95);
}
function coin(g){
 const base=metal(0x90806b,.53),silver=metal(0xe1d3ba,.39);
 const patina=paint(512,512,c=>{
  c.fillStyle='#e1d6b7';c.fillRect(0,0,512,512);
  for(let i=0;i<5000;i++){
   c.fillStyle=i%2?'#3c180a10':'#1446370f';c.beginPath();c.arc(Math.random()*512,Math.random()*512,Math.random()*12,0,tau);c.fill()
  }
 },50);
 base.map=patina;base.bumpMap=patina;base.bumpScale=.005;
 const rim=mesh(g,new T.CylinderGeometry(1,1,.095,120),base);rim.rotation.x=Math.PI/2;
 for(let side of [1,-1]){
  const face=new T.Group();g.add(face);face.rotation.y=side<0?Math.PI:0;face.position.z=side*.047;
  for(let r of [.94,.785])mesh(face,new T.TorusGeometry(r,.016,8,120),silver);
  for(let k=0;k<54;k++)ball(face,silver,.035,Math.cos(tau*k/54)*.867,Math.sin(tau*k/54)*.867,0);
  function relief(points,r=.03){
   const path=new T.CurvePath();
   for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(new T.Vector3(...points[i-1],.009),new T.Vector3(...points[i],.009)));
   mesh(face,new T.TubeGeometry(path,120,r,10,false),silver);
  }
  for(const d of [-1,1]){
   if(side===1){
    relief([[0,-.64],[.13*d,-.49],[.16*d,-.32],[.48*d,-.32],[.48*d,.43],[.32*d,.2],[.3*d,.01],[.39*d,-.07],[.19*d,-.19],[0,.59]],.041);
    relief([[0,-.64],[0,-.33],[.16*d,-.32],[.19*d,-.19],[0,.11]],.032);
   }else{
    relief([[.46*d,-.45],[.46*d,.04],[.28*d,.24],[.19*d,.22],[.12*d,.08],[.3*d,-.12],[.28*d,-.51],[.42*d,-.54]]);
    relief([[.27*d,-.2],[0,-.1],[.12*d,.06],[.19*d,.21]],.048);
    relief([[.14*d,.48],[.16*d,.61],[.08*d,.54],[0,.64]],.033);
    ball(face,silver,.021,.062*d,.367,.055);
   }
  }
  if(side<0){mesh(face,new T.TorusGeometry(.15,.033,9,55),silver,0,.35);relief([[0,.38],[0,.32],[.04,.32]],.018);relief([[-.53,-.28],[.53,-.28]]);relief([[.48,.16],[.48,.49]]);relief([[.386,.39],[.58,.39]])}
 }
 g.scale.set(1.025,1.06,1);g.rotation.z=-.08;
}
function flag(g,gold){
 const pole=-1.01;
 mesh(g,new T.CylinderGeometry(.025,.03,1.95,24),gold,pole,0);ball(g,gold,.063,pole,1,0,1.2);
 const geometry=new T.PlaneGeometry(1.99,1.32, 80,48);
 const pos=geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const u=geometry.attributes.uv.getX(i),v=geometry.attributes.uv.getY(i);
  pos.setXYZ(i,pos.getX(i)-.013-.055*u*(1-v),pos.getY(i)+.195-.25*u+.052*u*Math.sin(10*u+v),u*(.22*Math.sin(11*u-1.5*v)+.072*Math.cos(18*u+v)))
 }
 geometry.computeVertexNormals();
 const texture=paint(1024,680,c=>{
  c.fillStyle='#0057b7';c.fillRect(0,0,1024,340);c.fillStyle='#ffda00';c.fillRect(0,340,1024,340);
  c.strokeStyle='#ffffff60';c.setLineDash([4,4]);c.strokeRect(6,6,1012,668);
 },18);
 mesh(g,geometry,new T.MeshStandardMaterial({map:texture,side:T.DoubleSide,roughness:.7,bumpMap:texture,bumpScale:.001}));
}
export function artifact(id){
 const root=new T.Group(),gold=metal(0xffbd54),bronze=metal(0xbe7229,.34);
 ({pot,coin,torque,mace,flag})[id](root,gold,bronze);return root;
}
