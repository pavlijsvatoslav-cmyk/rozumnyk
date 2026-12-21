// Orthographic 3D projection. Sort faces and short beam segments in camera space.
// No GPU context is required on older classroom computers.
const pi=Math.PI,tau=2*pi,{cos,sin,sqrt}=Math;
const mint='#56f3ce',blue='#5fbcff',gold='#ffbd65',red='#ff716d',violet='#b595ff',steel='#7c94bd',white='#f1faff',ink='#203350';
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function tint(hex,n){
 const c=parseInt(hex.slice(1),16);
 return '#'+[16,8,0].map(i=>Math.min(255,Math.round(((c>>i)&255)*n)).toString(16).padStart(2,'0')).join('');
}
export function draw(canvas,id,x,t,yaw,pitch){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const scale=Math.min(w/8.25,h/5.4),cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
 const queue=[];
 function project([a,b,c]){
  const z=a*sy+c*cy;
  return [a*cy-c*sy,z*sp-b*cp,z*cp+b*sp];
 }
 function paint(){
  queue.sort((a,b)=>a[0]-b[0]);
  for(const [,fn] of queue)fn();
  queue.length=0;
 }
 function line(a,b,color=steel,r=.025,alpha=1){
  const [u,v,z]=project(a),[p,q,d]=project(b);
  queue.push([(d+z)/2,()=>{
   ctx.globalAlpha=alpha;ctx.lineWidth=r*2;ctx.strokeStyle=color;
   ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(p,q);ctx.stroke();ctx.globalAlpha=1;
  }]);
 }
 function beam(a,b,color=steel,r=.025,alpha=1){
  let p=a;
  const count=Math.ceil(Math.hypot(...a.map((v,i)=>v-b[i]))*3)||1;
  for(let i=1;i<=count;i++){const q=mix(a,b,i/count);line(p,q,color,r,alpha);p=q}
 }
 function ball(at,r,color=gold,glow=0){
  const [u,v,z]=project(at);
  queue.push([z+r*.35,()=>{
   if(glow){
    const halo=ctx.createRadialGradient(u,v,0,u,v,r*glow);
    halo.addColorStop(0,color+'a0');halo.addColorStop(1,color+'00');
    ctx.fillStyle=halo;ctx.fillRect(u-r*glow,v-r*glow,2*r*glow,2*r*glow);
   }
   const g=ctx.createRadialGradient(u-r*.33,v-r*.45,0,u,v,r);
   g.addColorStop(0,white);g.addColorStop(.26,tint(color,1.18));g.addColorStop(.61,color);g.addColorStop(.92,tint(color,.51));g.addColorStop(1,tint(color,.84));
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(u,v,r,0,tau);ctx.fill();
  }]);
 }
 function face(points,color,alpha=1){
  const projected=points.map(project);
  queue.push([projected.reduce((s,p)=>s+p[2],0)/points.length,()=>{
   ctx.globalAlpha=alpha;ctx.beginPath();for(const [u,v] of projected)ctx.lineTo(u,v);ctx.closePath();
   ctx.fillStyle=color;ctx.fill();ctx.lineWidth=.012;ctx.strokeStyle='#c9eaff66';ctx.stroke();ctx.globalAlpha=1;
  }]);
 }
 function box([a,b,c],dx,dy,dz,color,alpha=1){
  const pts=Array.from({length:8},(_,i)=>[a+((i&1) ? .5:-.5)*dx,b+((i&2) ? .5:-.5)*dy,c+((i&4) ? .5:-.5)*dz]);
  const faces=[[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]];
  const facing=[-cy,cy,-sy,sy,-sp,sp],shade=[.84,.95,.8,.61,.55,1.22];
  faces.forEach((f,i)=>{if(facing[i]>0||alpha<1)face(f.map(j=>pts[j]),tint(color,shade[i]),alpha)});
 }
 function path(points,c,r=.025,alpha=1){for(let i=1;i<points.length;i++)line(points[i-1],points[i],c,r,alpha)}
 function loop(fn,c,r=.025,alpha=1,n=48){
  path(Array.from({length:n+1},(_,i)=>fn(tau*i/n)),c,r,alpha);
 }
 function ring(a,b,c,r,color,thick=.025){
  loop(k=>[a+r*cos(k),b,c+r*sin(k)],color,thick);
 }
 function arrow(a,b,c,r=.035){
  beam(a,b,c,r);
  const d=mix(b,a,.22),axis=Math.abs(a[0]-b[0])>.1?1:0;
  for(const s of [-1,1]){const q=[...d];q[axis]+=s*.12;line(q,b,c,r)}
 }
 function ray(a,b,col=gold,phase=0){
  beam(a,b,col,.016,.95);beam(a,b,col,.07,.11);
  ball(mix(a,b,(t*.65+phase)%1),.055,white,3.4);
 }
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,scale);
 ctx.lineJoin='round';ctx.lineCap='round';
 for(let i=-4;i<=4;i++){
  line([i*.86,-1.82,-2.4],[i*.86,-1.82,2.4],blue,.008,.16);
  line([-3.44,-1.82,i*.6],[3.44,-1.82,i*.6],blue,.008,.16);
 }
 ring(0,-1.81,0,2.24,'#285479',.012);
 paint();
 const y0=-1.68;
 function tank(level,base=y0){
  box([0,base-.065,0],3.14,.13,2.25,steel);
  box([0,base+level/2,0],3,level,2.1,blue,.23);
  for(const a of [-1.5,1.5])for(const b of [-1.05,1.05]){
   line([a,base,b],[a,1.73,b],blue,.018,.6);
   line([a,1.73,b],[-a,1.73,b],blue,.016,.45);
   line([a,1.73,b],[a,1.73,-b],blue,.016,.45);
  }
 }
 if(id==='forces'){
  box([0,0,0],.85,1.12,.9,violet);
  function vector(b,f,col){
   const origin=[0,b,.54],end=[.31*f,b,.54];
   if(!f)return ball(origin,.11,col,2);
   arrow(origin,end,col,.046);ball(mix(origin,end,t%1),.071,white,2);
  }
  vector(.36,4,blue);vector(-.28,x,mint);vector(-1.1,x+4,gold);
 }else if(id==='humidity'){
  box([0,0,0],2.7,2.7,2.7,blue,.12);
  for(let i=0;i<6*x;i++)ball([1.23*sin(t+i*49),1.23*cos(.84*t+i*81),1.23*sin(1.43*t+i*76)],.058,blue,1.7);
 }else if(id==='transformer'){
  for(const s of [-1,1]){
   box([0,s*1.43,0],3.93,.43,.44,steel);
   box([s*1.75,0,0],.43,2.44,.44,steel);
   const n=s===-1?8:x;
   loop(k=>[s*1.75+.44*cos(k*n),k/tau*2.22-1.11,.44*sin(k*n)],s===-1?gold:mint,.042,1,n*18);
  }
  const corners=[[-1.75,-1.43,.28],[-1.75,1.43,.28],[1.75,1.43,.28],[1.75,-1.43,.28],[-1.75,-1.43,.28]];
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)ball(mix(corners[i],corners[i+1],(j+.5+.45*sin(t*4))/6),.059,blue,2);
 }else if(id==='critical'){
  box([0,-1,0],5.6,2,2,blue,.15);
  const a=x*pi/180,p=sin(a)*1.33;
  for(let j=-9;j<=9;j++)line([0,j*.22,0],[0,j*.22+.11,0],white,.014);
  ray([-2*sin(a),-2*cos(a),0],[0,0,0]);
  ray([0,0,0],[2*sin(a),-2*cos(a),0],gold,.5);
  if(p<=1)ray([0,0,0],[2*p,2*sqrt(1-p*p),0],mint,.5);
 }else if(id==='spectrum'){
  const r=2.5*Math.tan(x*pi/360),half=r*.5;
  const tri=z=>[[0,1.25,z],[-r,-1.25,z],[r,-1.25,z]];
  for(const z of [-.83,.83])face(tri(z),blue,.18);
  for(let i=0;i<3;i++){const j=(i+1)%3;face([tri(-.83)[i],tri(-.83)[j],tri(.83)[j],tri(.83)[i]],blue,.23)}
  ray([-3.27,.97,0],[-half,0,0],white);
  [red,gold,mint,blue,violet].forEach((col,i)=>{
   ray([-half,0,0],[half,0,0],col,.31);
   ray([half,0,0],[3.25,-.43-i*x/165,0],col,.62);
  });
 }else if(id==='conduction'){
  for(let i=-9;i<=9;i++){
   const q=(9-i)/18;
   const col=tint(gold,.6+.7*q*x/80);
   box([i*.29,0,0],.29,.81,.8,col);
  }
  if(x)for(let i=0;i<7;i++)ball([((i+t*x*.045)%7-3.5)*.73,.6,0],.073,gold,3);
  if(x)arrow([-2,1,0],[2,1,0],gold);
 }else if(id==='orbit'){
  ball([0,0,0],.5,gold,3.4);
  for(let i=0;i<64;i++)ball([1.6*cos(i*tau/64),0,1.6*sin(i*tau/64)],.023,steel);
  ring(0,0,0,1.6*x,blue,.019);
  ball([1.6*cos(t),0,-1.6*sin(t)],.163,mint);
  const a=.38+t/(x**1.5);
  ball([1.6*x*cos(a),.1,-1.6*x*sin(a)],.154,blue,2);
 }else if(['motion','acceleration','newton','friction','momentum'].includes(id)){
  for(const z of [-.41,.41])beam([-3.53,-.64,z],[3.53,-.64,z],steel,.09);
  for(let j=-6;j<=6;j++)box([j*.46,-.79,0],.075,.16,1.45,j%3?ink:mint);
  function cart(a,color,tall=.52){
   for(const d of [-.3,.3])for(const z of [-.44,.44]){
    ball([a+d,-.39,z],.23,ink);
    ball([a+d,-.39,z*1.4],.109,white);
   }
   box([a,-.19+tall/2,0],.98,tall,1,color);
   box([a,-.17,0],1.05,.08,1.05,steel);
   box([a,.08+tall,0],.13,.52,.13,steel);
   box([a+.15,tall+.23,0],.3,.22,.055,color);
  }
  if(id==='momentum'){
   const d=t*x%18;
   cart(-2.8+Math.min(6,d)*.46+Math.max(0,d-6)*.46/3,mint);
   cart(1.01+Math.max(0,d-6)*.46/3,violet,.94);
   // Restart as soon as the coupled carts reach the end.
  }else if(id==='friction'){
   const time=Math.min(t%5,4/(x*9.81)),a=-2.8+.66*(4*time-.5*x*9.81*time*time);
   box([0,-.52,0],6.9,.18,1.4,steel);box([a,-.03,0],.86,.8,1,gold);
   if(time<4/(x*9.81))arrow([a,.64,0],[a-.5-x,.64,0],red);
  }else{
   const acc=id==='newton'?x/2:x;
   const d=id==='motion'?t*x%12:.5*acc*(t%sqrt(24/acc))**2;
   const a=(d-6)*.46;cart(a,mint);
   if(id==='newton')arrow([a-.6,1.17,0],[a-.25+x*.12,1.17,0],gold);
  }
 }else if(id==='spin'){
  const k=t*tau*x/60;
  ring(0,0,0,2.45,steel,.045);ring(0,0,0,2.38,mint,.012);
  beam([0,-1.8,0],[0,0,0],steel,.15);ball([0,0,0],.24,violet);
  beam([0,0,0],[2.45*cos(k),0,-2.45*sin(k)],blue,.032);
  ball([2.45*cos(k),0,-2.45*sin(k)],.29,gold,2);
  line([2.45,0,0],[2.45,1,0],white);box([2.7,.87,0],.5,.27,.08,red);
 }else if(['pendulum','spring','fall','lift'].includes(id)){
  box([-1.97,0,-.45],.15,3.6,.16,steel);box([-.66,1.81,-.45],2.8,.16,.24,steel);
  box([-1.97,-1.72,-.45],.85,.17,1,steel);
  if(id==='fall'){
   const r=t/2.5%sqrt(2*x/9.81),y=-1.29+.28*(x-4.905*r*r);
   for(let j=0;j<=10;j++)line([-1.95,-1.29+j*.28,-.45],[-1.62,-1.29+j*.28,-.45],mint);
   box([0,-1.68,0],1.9,.18,1.5,violet);ball([0,y,0],.3,gold,1.85);
  }else if(id==='lift'){
   const y=-1.08+(t%4)*.56;
   for(const a of [-.49,.49])beam([0,1.79,-.45],[a,y+.4,-.45],gold,.035);
   box([0,y,-.45],1.15,.86,.95,violet);
   for(const a of [-.4,.4])box([a,y,-.45],.085,.9,1,gold);
  }else if(id==='spring'){
   const dy=x*.0036,len=.91+dy*(1-Math.exp(-t*1.2)*cos(t*5));
   loop(a=>[.25*cos(a*10),1.78-len*a/tau,-.45+.25*sin(a*10)],mint,.034,1,220);
   box([0,1.48-len,-.45],.65,.59,.65,gold);
   line([.4,.87,-.45],[1.6,.87,-.45],white);
   arrow([1.1,.87,-.45],[1.1,.87-dy,-.45],gold,.023);
  }else{
   const angle=.21*cos(t*sqrt(981/x)),l=x*.02;
   const end=[l*sin(angle),1.76-l*cos(angle),-.45];
   beam([0,1.76,-.45],end,mint,.029);ball(end,.29,gold,1.65);
   for(let j=-7;j<=7;j++)ball([l*sin(j*.03),1.76-l*cos(j*.03),-.45],.026,steel);
  }
 }else if(id==='day'){
  ball([-2.7,0,0],.59,gold,2.8);
  for(const b of [-.9,0,.9])ray([-2.1,b,0],[-.5,b,0],gold);
  const k=t*.43+x*tau/24;
  const globe=(a,b,r)=>[1.04+r*cos(b)*cos(a),r*sin(b),r*cos(b)*sin(a)];
  for(let i=0;i<36;i++)for(let j=-8;j<8;j++){
   const a=i*tau/36+k,b=j*pi/16;
   const land=sin(3*i*tau/36+2*b)+.7*cos(6*b-i*tau/36)+.45*sin(i+b)>.48;
   const c=Math.abs(j+.5)>6.5?white:land?mint:blue;
   face([[a,b],[a+tau/36,b],[a+tau/36,b+pi/16],[a,b+pi/16]].map(([p,q])=>globe(p,q,1.44)),tint(c,.23+.76*Math.max(0,-cos(a)*cos(b))));
  }
  line([1.04,-1.92,0],[1.04,1.92,0],white);
  ball(globe(k,0,1.56),.13,gold,2.5);
 }else if(id==='shadow'){
  const a=-2.9+x*.116,r=.232*50/x;
  ball([-2.9,0,0],.19,gold,3);
  box([2.92,0,0],.05,4,4,blue,.19);
  for(let i=0;i<20;i++){
   const b=tau*i/20,c=b+tau/20;
   face([[2.87,0,0],[2.87,r*cos(b),r*sin(b)],[2.87,r*cos(c),r*sin(c)]],ink);
   face([[a,0,0],[a,.232*cos(b),.232*sin(b)],[a,.232*cos(c),.232*sin(c)]],violet);
   if(i%5===0)ray([-2.9,0,0],[2.86,r*cos(b),r*sin(b)],gold);
  }
 }else if(id==='mirror'||id==='refraction'){
  const a=x*pi/180,mirror=id==='mirror',b=mirror?a:Math.asin(sin(a)/1.33);
  const start=[-2.12*sin(a),2.12*cos(a),0],end=[2.12*sin(b),2.12*cos(b)*(mirror?1:-1),0];
  box([0,mirror?-.08:-1,0],5.65,mirror?.15:2,2.3,blue,mirror?.85:.16);
  for(let i=-9;i<10;i++)line([0,i*.23,0],[0,i*.23+.12,0],white,.012);
  ball(start,.137,gold,3);ray(start,[0,0,0]);ray([0,0,0],end,mint,.5);ball(end,.085,mint);
  for(let j=0;j<14;j++){
   ball([-.72*sin(a*j/14),.72*cos(a*j/14),0],.019,gold);
   ball([.72*sin(b*j/14),(mirror?1:-1)*.72*cos(b*j/14),0],.019,mint);
  }
 }else if(id==='lens'){
  const a=-x/10,b=x/(x-10),u=.88;
  beam([-3.45,0,0],[3.45,0,0],steel,.015);
  for(const d of [-1,1])ball([d,0,0],.08,white);
  for(let i=-6;i<=6;i++)loop(k=>[.17*i/6,1.53*cos(k)*sqrt(1-(i/7)**2),1.53*sin(k)*sqrt(1-(i/7)**2)],blue,.016,.5);
  const start=[a,u,0],end=[b,u*b/a,0];
  arrow([a,0,0],start,gold);arrow([b,0,0],end,mint);
  ray(start,[0,u,0]);ray([0,u,0],end,gold,.5);ray(start,end,mint);
 }else if(id==='ruler'){
  const top=y0+.32*x;
  for(const y of [y0,top,1.64])ring(0,y,0,1,y===top?mint:steel,.045);
  for(let i=0;i<32;i++){
   const a=i*tau/32,b=(i+1)*tau/32;
   face([[cos(a),y0,sin(a)],[cos(b),y0,sin(b)],[cos(b),top,sin(b)],[cos(a),top,sin(a)]],blue,.33);
   if(i%8===0)line([cos(a),y0,sin(a)],[cos(a),1.64,sin(a)],steel,.024);
  }
  for(let i=0;i<=10;i++)line([0,y0+.32*i,1],[i%5?.3:.55,y0+.32*i,1],i===x?gold:white,.024);
  ring(0,top,0,.29+.65*(t%2)/2,mint,.013);
  arrow([1.97,top,0],[1.1,top,0],gold);
 }else if(id==='pressure'||id==='float'){
  const height=id==='float'?2:x*.64;tank(height);
  if(id==='float'){
   const y=y0+height+1.15*(.5-x/1000);
   box([0,y,0],1.15,1.15,1.15,gold);
   ring(0,y0+height,0,.88+.16*(t%2),mint,.014);
   arrow([0,y-.97,.7],[0,y-.48,.7],mint);
   arrow([0,y+.97,.7],[0,y+.48,.7],red);
  }else for(const a of [-.92,0,.92])arrow([a,y0+height*(.63+.03*sin(4*t)),0],[a,y0+.08,0],gold);
 }else if(['gas','heat','melt','balance','vapor'].includes(id)){
  const gas=id==='gas',melt=id==='melt',vapor=id==='vapor';
  const f=melt||vapor?(t/(2+x/(melt?80:16)))%1:1;
  const height=gas?.74*x:vapor?(1-f)*x*.028:2.5;
  tank(height);
  if(gas){
   box([0,y0+height,0],3,.17,2.1,violet);
   box([0,(y0+height+2.05)/2,0],.38,2.05-y0-height,.38,steel);
  }
  if(melt){
   const l=Math.cbrt(x/500*(1-f))*1.33;
   box([0,y0+height-.4*l,0],l,l,l,white,.83);
  }
  if(!gas&&!melt)for(let i=0;i<4;i++)ring(0,-1.78,0,.28+i*.22,id==='balance'?steel:gold,.05);
  for(let i=0;i<49;i++){
   const speed=gas?1.8:id==='heat'?.55+x/65:1;
   const k=i*4.71+t*speed,phase=(i*.477+t*.31)%1;
   let a=1.34*cos(k*.73),b=y0+.07+(height-.14)*(.5+.47*sin(k*1.21)),z=.93*sin(k*.39);
   let col=gas?mint:blue;
   if(id==='balance'){
    const p=Math.min(1,t%6/3);
    a=1.32*(i%2?1:-1)*(1-p)*Math.abs(cos(k)) + a*p;
    col=i%2?red:blue;
   }
   if(id==='heat')col=i<x*.59?gold:blue;
   if(vapor){b=y0+phase*3.73;col=b>height+y0?white:blue}
   ball([a,b,z],vapor?.071:.062,col);
  }
 }else if(id==='charge'){
  for(const s of [-1,1]){
   const a=s*x*.058;ball([a,0,0],.41,red,2);
   line([a-.17,0,.425],[a+.17,0,.425],white,.033);
   line([a,-.17,.425],[a,.17,.425],white,.033);
   arrow([a+s*.51,0,0],[a+s*(.89+110/(x*x)),0,0],gold);
   ring(a,0,0,.51+.54*(t%1),red,.014);
  }
 }else if(['ohm','series','parallel','power'].includes(id)){
  const parallel=id==='parallel',series=id==='series';
  const current=series?12/(6+x):parallel?2+12/x:x/6;
  function wire(a,b,amps){
   beam(a,b,steel,.054);
   const n=Math.ceil(Math.hypot(...a.map((v,i)=>v-b[i]))*1.6);
   if(amps>0)for(let j=0;j<n;j++)ball(mix(a,b,((t*amps*.8+j)%n)/n),.07,mint,2);
  }
  function resistor(a,b,c){
   box([a,b,0],1.16,.52,.52,c);
   for(const d of [-.4,-.25,.29])box([a+d,b,0],.056,.54,.54,ink);
  }
  const top=1.13,base=-1.27;
  wire([-.63,base,0],[-2.52,base,0],current);
  for(const s of [-1,1]){const side=z=>[s*2.52,z,0];const order=(a,b)=>s<0?[side(a),side(b)]:[side(b),side(a)];wire(...order(base,0),current);wire(...order(0,top),parallel?2:current)}
  wire([-2.52,top,0],[2.52,top,0],parallel?2:current);
  wire([2.52,base,0],[.63,base,0],current);
  box([0,base,0],1.32,.63,.65,ink);box([-.55,base,0],.26,.66,.67,red);
  line([-.48,base,.36],[-.24,base,.36],white);line([-.36,base-.12,.36],[-.36,base+.12,.36],white);
  line([.24,base,.36],[.48,base,.36],white);
  resistor(series?-1:0,top,id==='power'?tint(red,.39+x/15):violet);
  if(series)resistor(1,top,gold);
  if(parallel){wire([-2.52,0,0],[2.52,0,0],12/x);resistor(0,0,gold)}
  if(id==='power'&&x)for(let i=-2;i<=2;i++)ball([i*.19,1.65+(t+i+2)%1*.36,0],x*.006,gold,4);
 }else if(id==='generator'||id==='motor'){
  const k=t*tau*x;
  for(const s of [-1,1]){
   box([s*2.51,.3,0],1.1,2.23,2.6,s>0?blue:red);
   const a=s*2.51;
   if(s<0)path([[a-.24,0,1.54],[a-.24,.63,1.54],[a+.24,0,1.54],[a+.24,.63,1.54]],white,.043);
   else path([[a+.2,.63,1.54],[a-.2,.63,1.54],[a-.2,.33,1.54],[a+.2,.33,1.54],[a+.2,0,1.54],[a-.2,0,1.54]],white,.043);
  }
  for(const z of [-.8,.8])for(const b of [-.43,.3,1.03])beam([-1.97,b,z],[1.97,b,z],mint,.014,.45);
  if(id==='motor'){
   beam([0,0,-1.92],[0,0,1.92],steel,.105);
   if(x){
    for(let i=0;i<8;i++)ball([0,0,((i+t*x+10000)%8-4)*.48],.096,mint,2);
    arrow([0,0,0],[0,x*.43,0],gold,.047);
   }
  }else{
  for(let j=0;j<4;j++){
   const a=(j-1.5)*.068;
   const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>[u*sin(k)+a*cos(k),.3+.94*v,u*cos(k)-a*sin(k)]);
   for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],gold,.029);
  }
  beam([0,-1.2,0],[0,1.87,0],steel,.072);
  line([-1.29,-1.49,0],[1.29,-1.49,0],steel);
  ball([1.29*sin(k)*x/1.5,-1.49,0],.111,mint,3.2);
  }
 }else if(id==='magnet'){
  loop(a=>[3.3*(a/tau-.5),.66*cos(a*14),.66*sin(a*14)],gold,.05,1,350);
  if(x>0)for(let i=0;i<6;i++){
   const phi=i*tau/6,field=a=>[2.48*cos(a),(.87+.96*sin(a))*cos(phi),(.87+.96*sin(a))*sin(phi)];
   loop(field,blue,.016,.2+.16*x);
   ball(field(t*.68),.045,mint,3);
  }
 }else if(id==='sound'){
  for(let i=0;i<61;i++){
   const a=i*.05,k=tau*(x*a/340-.76*t);
   for(let j=0;j<8;j++)ball([-3.18+2.12*a+.14*sin(k),.59*cos(j*tau/8),.59*sin(j*tau/8)],.039,i%10?blue:gold);
  }
 }else if(id==='em'){
  beam([-3.12,0,0],[3.12,0,0],steel);
  for(let i=0;i<120;i++){
   function coord(j,field){
    const n=1.15*sin(tau*(j/120*3*x/300-t*.7));
    return [-3.12+6.24*j/120,field?0:n,field?n:0];
   }
   for(const field of [0,1]){
    const p=coord(i,field),col=field?blue:gold;
    line(p,coord(i+1,field),col,.033);
    if(i%4===0)line([p[0],0,0],p,col,.012,.56);
   }
  }
 }else if(id==='photon'){
  box([0,-1,0],5.33,.34,2.25,steel);
  for(let i=0;i<7;i++)for(let j=0;j<3;j++)ball([i*.72-2.16,-.69,j*.71-.71],.22,blue);
  const col=x<450?violet:x<495?blue:x<570?mint:x<620?gold:red;
  for(let i=-2;i<=2;i++){
   const phase=(t*.58+(i+2)*.24)%1,a=i*.92;
   if(phase<.5)ball([a-.84+phase*1.68,1.95-4.86*phase,0],.102,col,4);
   else if(1240/x>2.3)ball([a+phase-.5,-.48+5*(phase-.5)*sqrt(1240/x-2.3),0],.1,white,2.4);
  }
 }
 paint();ctx.restore();
}
