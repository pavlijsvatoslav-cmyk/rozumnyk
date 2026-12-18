import {deflateSync,crc32} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
function word(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,...parts){
 const data=Buffer.concat([Buffer.from(type),...parts]);
 return Buffer.concat([word(data.length-4),data,word(crc32(data))]);
}
// Opaque, mask-safe version of the site's R mark.
function icon(n){
 const data=Buffer.alloc((3*n+1)*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=64*(i+.5)/n,y=64*(j+.5)/n,t=(x+y)/128;
  const disk=Math.hypot(x-32,y-32)<24;
  const letter=(x>23&&x<28&&y>18&&y<46)||
   (Math.hypot(Math.max(x-35,0),y-27)<9&&x>=28&&Math.hypot(Math.max(x-35,0),y-27)>3.6)||
   (y>=34&&y<46&&Math.abs(x-34-(y-34)*.79)<3.75);
  const rgb=letter?[7,17,30]:disk?[94+51*t,247-132*t,188+71*t]:[15,25,45];
  data.set(rgb,j*(3*n+1)+3*i+1);
 }
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',word(n),word(n),Buffer.from([8,2,0,0,0])),chunk('IDAT',deflateSync(data)),chunk('IEND')]);
}
export default function appFiles(){
 return {name:'rozumnyk-app',apply:'build',enforce:'post',generateBundle(_,bundle){
  const assets=Object.keys(bundle).filter(k=>/^assets\/.*\.(js|css)$/.test(k)&&!/^assets\/(pdf|three|scene-|atlasScene-)/.test(k)).sort().map(k=>'/'+k);
  for(const size of [180,192,512])this.emitFile({type:'asset',fileName:'app-'+size+'.png',source:icon(size)});
  const worker=readFileSync(new URL('./offline-worker.js',import.meta.url),'utf8');
  const tag=createHash('sha256').update(assets.join('|')).update(worker).digest('hex').slice(0,14);
  this.emitFile({type:'asset',fileName:'sw.js',source:'const VERSION='+JSON.stringify(tag)+',ASSETS='+JSON.stringify(assets)+';\n'+worker});
 }};
}
