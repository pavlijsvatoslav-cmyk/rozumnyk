// The island and the close-up share the same rig and cached geometry.
export function makePet(p,id,stage,bow,tools){
 const {group,ball,cone,band,gem,dark,white,gold,light,tone}=tools;
 const panda=id==='panda',fox=id==='fox',accent=panda?'#23ba9b':fox?'#1ebcc9':'#7949c5';
 const glow=panda?'!#85ffd1':fox?'!#ffbc63':'!#d6a8ff';
 const arms=[],ears=[],eyes=[],tails=[],wings=[],trail=[];
 const shadow=ball(p,dark,0,.016,0,.54,.025,.32);
 const body=group(p,0,0,0),head=group(body,0,.94,0);
 head.scale.setScalar(1.07-.025*stage);
 ball(body,tone,0,.38,0,.39,.39+.018*stage,.35);
 ball(body,white,0,.36,.195,.31,.318,.177);
 ball(head,tone,0,0,0,.588,.519,.49);
 for(const k of [-1,1]){
  const paw=panda?dark:tone;
  ball(body,paw,k*.215,.117,.17,.151,.127,.185);
  const arm=group(body,k*.318,.49,0);arms.push(arm);
  ball(arm,paw,0,-.117,.07,.126,.171,.14);
  ball(arm,panda?dark:white,0,-.23,.12,.118,.106,.115);
  const ear=group(head,k*.38,.408,0);ears.push(ear);
  if(panda){
   ball(ear,dark,0,0,0,.21);
   ball(ear,'#4a5277',0,.01,.089,.139,.136,.106);
   ball(head,dark,k*.223,.054,.432,.153,.188,.079).rotation.z=k*.43;
  }else{
   cone(ear,tone,0,.055,0,.027,.226,.515,20);
   cone(ear,'#ffabb7',0,.067,.083,.012,.133,.35,16);
   ball(head,white,k*.27,-.152,.337,.209,.143,.101).rotation.z=k*.34;
  }
  const eye=group(head,k*.217,.056,panda?.501:.448);eyes.push(eye);
  ball(eye,'#101633',0,0,0,.084,.111,.057);
  ball(eye,'!#ffffff',-.019,.039,.051,.026);
  ball(eye,light,.023,-.036,.053,.012);
  ball(head,'#ff929e',k*.34,-.105,.418,.061,.032,.03);
  ball(head,white,k*.084,-.128,.451,.124,.102,.075);
  ball(head,dark,k*.039,-.149,.524,.041,.009,.01).rotation.z=k*.3;
  if(!fox&&!panda){
   for(let j=0;j<2;j++)ball(head,'#6956a8',k*.382,-.128-j*.043,.434,.156,.009,.008).rotation.z=k*(.1-j*.26);
  }
  if(bow)ball(body,'#ec376b',k*.125,.498,.416,.147,.101,.063).rotation.z=k*.33;
  if(stage>=4){
   const wing=group(body,k*.257,.478,-.21);wings.push(wing);
   for(let i=0;i<4;i++){
    const feather=group(wing,k*.047*i,.037*i,0);
    feather.rotation.z=-k*(1.76-i*.31);
    ball(feather,i%2?white:glow,0,.303+i*.046,0,.128,.375+i*.053,.068);
    gem(feather,gold,0,.48+i*.089,.064,.041,.082);
   }
  }
 }
 ball(head,dark,0,-.073,.532,.065,.046,.037);
 if(bow)ball(body,gold,0,.498,.475,.064);
 if(!panda){
  for(const dir of fox&&stage>=3?[-1,0,1]:[1]){
   const pivot=group(body,dir*.165,.275,-.196);tails.push({pivot,dir});
   ball(pivot,tone,0,.37,0,fox?.183:.093,.454,.142);
   ball(pivot,white,0,.776,0,fox?.14:.088,.218,.12);
   if(fox&&stage>=3)gem(pivot,glow,0,.945,0,.068,.165);
  }
 }else ball(body,dark,0,.264,-.344,.116);
 if(stage>=2){
  band(body,0,.527,0,.355,.073,accent);
  const scarf=group(body,-.272,.51,.218);
  scarf.rotation.z=-.33;
  ball(scarf,accent,0,-.115,.08,.113,.208,.055);
  if(!bow)gem(body,gold,0,.497,.424,.068,.085);
 }
 const jewel=group(body,0,1.96,0);
 if(stage>=2){
  gem(jewel,stage>=3?gold:light,0,0,0,.096,.152);
  if(stage>=3)for(const k of [-1,1])gem(jewel,glow,k*.154,0,0,.026,.053);
 }
 if(stage>=3){
  if(fox){
   for(const k of [-1,0,1])gem(head,k?gold:glow,k*.097,.306,.406,.048,k?.064:.116).rotation.z=-k*.41;
  }else if(panda){
   for(let i=-3;i<=3;i++){
    const leaf=group(head,i*.117,.445-i*i*.017,.257);
    leaf.rotation.z=i*-.32;
    ball(leaf,i%2?'#27c491':'#7ddc79',0,.068,0,.064,.146,.035);
   }
   for(let i=0;i<5;i++)ball(head,white,.077*Math.cos(i*1.257),.473+.077*Math.sin(i*1.257),.35,.061);
   ball(head,gold,0,.473,.406,.043);
  }else{
   const banding=band(head,0,.354,0,.414,.027,gold);banding.rotation.x=1.76;
   for(let i=0;i<11;i++){
    const a=1.02+i*.427,r=.117;
    ball(head,gold,.036+r*Math.cos(a),.376+r*Math.sin(a),.438,.011+.026*Math.sin(i*.314));
   }
   gem(head,light,.073,.379,.464,.035,.066);
  }
 }
 for(let i=0;i<18;i++){
  const mark=panda?ball(p,i%2?'#61fca7':'#2ac892',0,0,0,.038,.117,.022):gem(p,i%3?glow:white,0,0,0,.047,.094);
  mark.visible=false;trail.push(mark);
 }
 return function pose(t,action,phase){
  const a=Math.sin(Math.PI*phase),lift=4*phase*(1-phase);
  const flight=action===4?a:0,magic=action===3?a:0;
  const leap=action===1?lift*.5:action===2?lift*.27:flight*.49+magic*(fox?.42:.17);
  const spin=action===2||(action===3&&fox);
  body.position.set(magic*(panda?.085:.24)*Math.sin(phase*6.283),leap,0);
  body.rotation.y=spin?Math.PI*2*(phase*phase*(3-2*phase)):magic*(panda?.1:.68)*Math.sin(phase*Math.PI*4);
  body.rotation.z=magic*(panda?.23:.13)*Math.sin(phase*12.566)+flight*.12*Math.sin(phase*6.283);
  body.scale.y=1+.015*Math.sin(t*2.3)+.044*lift;
  shadow.scale.x=.54-leap*.26;shadow.scale.z=.32-leap*.14;
  head.rotation.z=.072*Math.sin(1.43*t)+magic*.17;
  head.rotation.x=.042*Math.sin(2.3*t)-.13*lift;
  jewel.position.y=1.92+.048*Math.sin(2.5*t);
  jewel.rotation.y=t*1.65;
  const blink=Math.min(1,Math.abs((t+1.1)%4.07-2.04)*13);
  for(let j=0;j<2;j++){
   const k=j?1:-1;
   eyes[j].scale.y=.075+.925*blink;
   ears[j].rotation.z=-k*(.28+.04*Math.sin(t*2+k)+.12*magic);
   arms[j].rotation.z=k*(.21+.1*Math.sin(t*2.3+k)+lift*1.15+(panda?magic:.14*flight));
   if(wings[j])wings[j].rotation.y=k*(.28+.19*Math.sin(t*3)+flight*.79*Math.sin(phase*31.416));
  }
  for(const {pivot,dir} of tails){
   pivot.rotation.x=-.52+.16*Math.cos(t*2+dir);
   pivot.rotation.z=-dir*.99+.17*Math.sin(t*2.7+dir);
  }
  trail.forEach((mark,i)=>{
   mark.visible=phase>0&&phase<1&&action>=2;
   if(!mark.visible)return;
   const theta=i*2.4+phase*7,r=.78+.34*(i%3)/3;
   if(action===4){
    const f=(i/18+phase*1.5)%1;
    mark.position.set((i%2?1:-1)*(.68+.47*f),1.51-f*1.55,.42*Math.sin(theta));
   }else if(fox&&action===3){
    mark.position.set(1.05*Math.cos(theta),.98+.95*Math.sin(theta),.34*Math.cos(theta));
   }else{
    mark.position.set(r*Math.sin(theta),magic&&panda?2.14-(i/18+phase)%1*2.1:.87+.69*Math.cos(theta*.5),r*Math.cos(theta));
   }
   mark.rotation.z=theta;if(panda)mark.scale.set(.038*a,.117*a,.022*a);
   else mark.scale.set(.047*a,.094*a,.047*a);
  });
 };
}
