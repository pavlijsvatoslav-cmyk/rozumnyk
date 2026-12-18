// Only read slide text. No hyperlinks, media, scripts or speaker notes enter the draft.
const limit=80;
class ImportIssue extends Error {}
function check(ok,message='Не вдалося прочитати файл. Збережи його ще раз як PPTX або PDF.'){
 if(!ok)throw new ImportIssue(message);
}
function slide(number,lines){
 const text=lines.map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
 if(!text.length)return null;
 const title=text.length>1&&text[0].length<=120?text.shift():'Слайд '+number;
 const body=text.join('\n');
 // Leave a full Unicode code point at the end of a shortened paragraph.
 return {number,title,body:body.slice(0,2500).replace(/[\uD800-\uDBFF]$/,''),shortened:body.length>2500};
}
async function pdfPages(data){
 const [pdf,worker]=await Promise.all([import('pdfjs-dist/build/pdf.mjs'),import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
 pdf.GlobalWorkerOptions.workerSrc=worker.default;
 const task=pdf.getDocument({data,disableFontFace:true,useSystemFonts:true,enableXfa:false,isEvalSupported:false});
 try{
  const doc=await task.promise,pages=[];
  check(doc.numPages<=limit,'Вибери файл до 80 сторінок. Великий PDF можна розділити на частини.');
  for(let n=1;n<=doc.numPages;n++){
   const page=await doc.getPage(n);
   const lines=[];let line='',lastY;
   const stream=page.streamTextContent().getReader();
   try{
    let size=0;
    while(size<3000){
     const {done,value}=await stream.read();
     if(done)break;
     for(const part of value.items){
      if(typeof part.str!=='string')continue;
      const y=part.transform[5];
      if(line&&Math.abs(y-lastY)>Math.max(2,part.height*.6)){lines.push(line);line=''}
      lastY=y;line+=part.str;size+=part.str.length;
      if(part.hasEOL){lines.push(line);line=''}
     }
    }
   }finally{await stream.cancel();page.cleanup()}
   pages.push(slide(n,[...lines,line]));
  }
  return pages;
 }finally{await task.destroy()}
}
const tags=(node,name)=>Array.from(node.getElementsByTagNameNS('*',name));
async function pptPages(bytes){
 const {unzipSync}=await import('fflate');
 let total=0,count=0;
 const parts=unzipSync(bytes,{filter(entry){
  if(!/^ppt\/(slides\/slide\d+\.xml|presentation\.xml|_rels\/presentation\.xml\.rels)$/.test(entry.name))return false;
  total+=entry.originalSize;
  check(++count<=limit+2&&entry.originalSize<=2000000&&total<=12000000,'Презентація завелика. Вибери до 80 слайдів або збережи їх як PDF.');
  return true;
 }});
 function parse(path){
  check(parts[path]);
  const xml=new TextDecoder('utf-8',{fatal:true}).decode(parts[path]);
  check(!/<!DOCTYPE|<!ENTITY/i.test(xml));
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  check(!tags(doc,'parsererror').length);
  return doc;
 }
 const ids=tags(parse('ppt/presentation.xml'),'sldId');
 check(ids.length<=limit,'Вибери презентацію до 80 слайдів.');
 const links=new Map();
 for(const rel of tags(parse('ppt/_rels/presentation.xml.rels'),'Relationship')){
  if(rel.getAttribute('TargetMode')==='External')continue;
  const path=rel.getAttribute('Target')||'';
  if(/^(\/ppt\/|\.\/)?slides\/slide\d+\.xml$/.test(path))links.set(rel.getAttribute('Id'),'ppt/'+path.replace(/^(\/ppt\/|\.\/)/,''));
 }
 return ids.map((id,index)=>{
  const ref=Array.from(id.attributes).find(a=>a.localName==='id'&&a.namespaceURI)?.value;
  const doc=parse(links.get(ref));
  if(['0','false','off'].includes(doc.documentElement.getAttribute('show')))return null;
  const lines=tags(doc,'p').map(p=>tags(p,'t').map(t=>t.textContent).join(''));
  return slide(index+1,lines);
 });
}
export async function readSlides(file){
 check(/\.(pdf|pptx)$/i.test(file.name),'Вибери файл PowerPoint (.pptx) або PDF.');
 check(file.size&&file.size<=10*1024*1024,'Вибери непорожній файл до 10 МБ.');
 try{
  const data=new Uint8Array(await file.arrayBuffer());
  const pages=/\.pdf$/i.test(file.name)?await pdfPages(data):await pptPages(data);
  check(pages.some(Boolean),'Не знайдено тексту. Для сканів і фото додай зображення до слайдів вручну.');
  return pages;
 }catch(e){
  if(e instanceof ImportIssue)throw e;
  if(e.name==='PasswordException')throw new ImportIssue('Потрібен PDF без пароля.');
  throw new ImportIssue('Не вдалося прочитати файл. Перевір формат і спробуй ще раз.');
 }
}
