// Use the same rules in the editor, when saving and when displaying older posts.
const email=/[\p{L}\p{N}_.+-]{1,100}\s*@\s*[\p{L}\p{N}-]{1,63}(?:\s*\.\s*[\p{L}\p{N}-]{1,63}){0,8}\s*\.\s*\p{L}{2,63}/u;
const phone=/(?:^|[^\d])(?:\+?38[\s().–—-]*)?0(?:[\s().–—-]*\d){9}(?!\d)/u;
const messenger=/(?:^|[^\p{L}\d])(?:(?:https?:\/\/)?(?:t\.me|telegram\.me)\/|(?:telegram|телеграм|instagram|інстаграм)\s*[:–-]?\s*@)[\w.+-]{3,}/iu;
const signature=/(?:[Пп]ідготува(?:в|ла)|[Вв]икона(?:в|ла))\s*(?:роботу)?\s*[:–—-]?\s*[А-ЯІЇЄҐ][а-яіїєґ'’]+\s+[А-ЯІЇЄҐ][а-яіїєґ'’]+/u;
const patterns=[email,phone,messenger,signature];
const normalize=s=>s.normalize("NFKC").replace(/[\p{Cf}\u034f\ufe00-\ufe0f]/gu,'').replace(/[。｡]/gu,'.');
function containsContact(s){
 if(typeof s!=='string')return false;
 const normalized=normalize(s);
 return patterns.some(pattern=>pattern.test(normalized));
}
export function hasContact(value){
 const fields=[value.author,value.title,value.summary,value.subject,...(value.items||[]).flatMap(x=>[x.title,x.body,x.question,x.explanation,x.imageAlt,...(x.options||[])])];
 return fields.some(containsContact);
}
export function screenPublic(data){
 return JSON.parse(JSON.stringify(data,(field,value)=>{
  if(field==='id'||field==='imageId'||!containsContact(value))return value;
  return patterns.reduce((out,re)=>out.replace(new RegExp(re.source,re.flags+'g'),' [приватні дані приховано]'),normalize(value)).trim();
 }));
}
