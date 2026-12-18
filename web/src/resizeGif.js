import {cleanGif} from '../../server/community-gif.js';

function result(bytes,original){
 const animation=cleanGif(bytes);
 const width=animation[6]+256*animation[7],height=animation[8]+256*animation[9];
 return {original,width,height,blob:new Blob([animation],{type:'image/gif'}),poster:new Blob([cleanGif(animation,true)],{type:'image/gif'})};
}
export async function resizeGif(file,edge,signal){
 if(file.size>5000000||!file.size)throw Error('Вибери GIF розміром до 5 МБ.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(!edge&&bytes.length<=250000){
  try{return result(bytes,true)}catch{/* try a smaller version */}
 }
 if(!window.ImageDecoder)throw Error('Тут доступне лише додавання готових GIF до 250 КБ. Щоб стиснути GIF, спробуй Chrome або Edge.');
 const width=bytes[6]+256*bytes[7],height=bytes[8]+256*bytes[9];
 if(!width||!height||width>1920||height>1920)throw Error('Вибери GIF до 1920 × 1920 пікселів.');
 const {GIFEncoder,quantize,applyPalette}=await import('gifenc');
 const decoder=new ImageDecoder({data:bytes,type:'image/gif',preferAnimation:true});
 try{
  await decoder.tracks.ready;
  const count=decoder.tracks.selectedTrack.frameCount;
  if(count<2||count>180||width*height*count>60000000)throw Error('Вибери коротшу анімацію з 2–180 кадрів, до 60 млн пікселів сумарно.');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  for(const side of edge?[edge]:[480,320,200,128,80]){
   const scale=Math.min(1,side/Math.max(width,height));
   const w=canvas.width=Math.max(1,Math.round(width*scale)),h=canvas.height=Math.max(1,Math.round(height*scale));
   const encoder=GIFEncoder(),step=Math.ceil(count/80);
   let frame=null,ms=0,oversize=false;
   for(let n=0;n<count;n++){
    signal.throwIfAborted();
    const {image}=await decoder.decode({frameIndex:n});
    try{
     ms+=Math.max(20,(image.duration||100000)/1000);
     if(n%step===0){
      ctx.fillStyle='#10172a';ctx.fillRect(0,0,w,h);ctx.drawImage(image,0,0,w,h);
      const rgba=ctx.getImageData(0,0,w,h).data;
      const palette=quantize(rgba,64);
      frame={palette,pixels:applyPalette(rgba,palette)};
     }
    }finally{image.close()}
    if((n+1)%step===0||n===count-1){
     encoder.writeFrame(frame.pixels,w,h,{palette:frame.palette,delay:Math.max(100,ms)});
     ms=0;
     if(encoder.bytesView().length>249000){oversize=true;break}
    }
   }
   if(!oversize){encoder.finish();return result(encoder.bytesView(),false)}
  }
  throw Error('Версія перевищує 250 КБ. Вибери менший розмір або коротшу анімацію.');
 }finally{decoder.close()}
}
