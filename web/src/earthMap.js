import {gunzipSync,strFromU8} from 'fflate';
const regions=['Африка','Азія','Південна Америка','Європа','Океанія','Північна Америка','Світовий океан','Антарктида'];
const S=4096,H=S/2;
const rad=Math.PI/180;
export function distance(a,b){
 const p=a.lat*rad,q=b.lat*rad;
 return Math.round(6371*Math.acos(Math.max(-1,Math.min(1,Math.sin(p)*Math.sin(q)+Math.cos(p)*Math.cos(q)*Math.cos((b.lon-a.lon)*rad)))));
}
export async function loadPlaces(){
 const r=await fetch('/atlas/places.bin');
 if(!r.ok)throw Error();
 const data=JSON.parse(strFromU8(gunzipSync(new Uint8Array(await r.arrayBuffer()))));
 return data.map(([id,title,n,lon,lat,polys])=>{
  const path=new Path2D();
  for(const polygon of polys)for(const ring of polygon){
   let x=0,y=0;
   for(let i=0;i<ring.length;i+=2){
    x+=ring[i];y+=ring[i+1];
    path[i?'lineTo':'moveTo']((x+18000)*S/36000,(9000-y)*H/18000);
   }
   path.closePath();
  }
  return {id,title,category:regions[n],lon,lat,path}
 }).sort((a,b)=>a.title.localeCompare(b.title,'uk'));
}
export function earthMap(places){
 const canvas=document.createElement('canvas');canvas.width=S;canvas.height=H;
 const c=canvas.getContext('2d');
 function locate(lon,lat){
  const x=(lon+180)*S/360,y=(90-lat)*H/180;
  return places.find(p=>c.isPointInPath(p.path,x,y,'evenodd'));
 }
 function paint(item,mode,grid){
  c.clearRect(0,0,S,H);
  if(mode==='political'){c.fillStyle='#0c3256';c.fillRect(0,0,S,H)}
  if(mode!=='land'){
   const colors=['#438ba2','#aa92d6','#37a89d','#5676b4','#da9678','#7798cc','#9f95c4'];
   c.strokeStyle=mode==='political'?'#162946':'rgba(232,247,255,.72)';c.lineWidth=1.25;
   for(const [i,p] of places.entries()){
    if(mode==='political'){c.fillStyle=colors[i%7];c.fill(p.path,'evenodd')}
    c.stroke(p.path)
   }
   if(item){
    c.fillStyle=mode==='political'?'#ffce78':'rgba(255,199,88,.64)';c.fill(item.path,'evenodd');c.lineWidth=2.8;c.strokeStyle='#ffdb77';c.stroke(item.path);
   }
  }
  if(grid){
   for(let n=0;n<24;n++){
    c.beginPath();c.moveTo(n*S/24,0);c.lineTo(n*S/24,H);
    c.moveTo(0,n*H/12);c.lineTo(S,n*H/12);
    c.strokeStyle='#e8f3ff50';c.lineWidth=1;c.stroke();
   }
   c.fillStyle='#92ffe6';c.fillRect(0,H/2-1,S,2);
  }
 }
 return {canvas,paint,locate}
}
