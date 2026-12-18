// Parse GIF blocks without inflating pixels. Keep palettes, bounded frames and
// graphics controls. Drop private extensions, comments and trailing data.
export function cleanGif(bytes,poster=false){
 const fail=()=>{throw Error('Invalid GIF')};
 const word=i=>bytes[i]|bytes[i+1]<<8;
 const table=flags=>flags&128?6<<(flags&7):0;
 if(bytes.length<14||bytes.length>250000||!['GIF87a','GIF89a'].includes(String.fromCharCode(...bytes.subarray(0,6))))fail();
 const width=word(6),height=word(8);
 if(!width||!height||width>960||height>960)fail();
 let p=13+table(bytes[10]),frames=0,control=null,blocks=0;
 const parts=[bytes.slice(0,p)];
 parts[0].set([56,57,97],3);
 if(!poster)parts.push(Uint8Array.of(33,255,11,...new TextEncoder().encode('NETSCAPE2.0'),3,1,0,0,0));
 function skipBlocks(){
  while(p<bytes.length){const n=bytes[p++];if(!n)return;p+=n;}
  fail();
 }
 while(p<bytes.length){
  if(++blocks>1024)fail();
  const start=p,tag=bytes[p++];
  if(tag===59){
   if(frames<2)fail();
   parts.push(Uint8Array.of(59));
   const out=new Uint8Array(parts.reduce((n,a)=>n+a.length,0));let offset=0;
   for(const a of parts){out.set(a,offset);offset+=a.length;}
   if(out.length>250000)fail();
   return out;
  }
  if(tag===33){
   const type=bytes[p++];
   if(type===249){
    if(bytes[p]!==4||bytes[p+5]!==0)fail();
    control=bytes.slice(start,p+6);p+=6;
   }else if([1,254,255].includes(type))skipBlocks();
   else fail();
   continue;
  }
  if(tag!==44||p+9>bytes.length)fail();
  const w=word(p+4),h=word(p+6);
  if(!w||!h||word(p)+w>width||word(p+2)+h>height||!((bytes[10]|bytes[p+8])&128))fail();
  if(++frames>100||frames*width*height>24000000)fail();
  p+=9+table(bytes[p+8]);
  const bits=bytes[p++];if(!(bits>=2&&bits<=8)||!bytes[p])fail();
  skipBlocks();
  if(!poster||frames===1){
   const gce=control||Uint8Array.of(33,249,4,0,10,0,0,0);
   // Ignore requests to wait for input. Avoid very fast playback.
   gce[3]&=29;
   const delay=Math.max(10,Math.min(500,gce[4]+256*gce[5]));
   gce[4]=delay&255;gce[5]=delay>>8;
   parts.push(gce,bytes.subarray(start,p));
  }
  control=null;
 }
 fail();
}
