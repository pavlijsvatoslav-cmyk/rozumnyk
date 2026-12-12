// Deterministic screening shared by the editor and server. Human review remains
// required: a word list cannot understand every context or future evasion.
const phonetic={а:'a',б:'b',в:'v',г:'h',ґ:'g',д:'d',е:'e',є:'ye',ж:'zh',з:'z',и:'y',і:'i',ї:'yi',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ь:'',ю:'yu',я:'ya',ы:'y',э:'e',ё:'yo',ъ:''};
const visual={а:'a',е:'e',о:'o',р:'p',с:'c',у:'u',х:'x',і:'i',ј:'j',к:'k',м:'m',т:'t',в:'b',н:'h',ѕ:'s',y:'u',α:'a',ο:'o',ρ:'p',χ:'x',ι:'i',κ:'k',τ:'t',ν:'v',ϲ:'c'};
const english=/^(?:(?:mother|mutha)?f(?:uck|uk|uckk|ck)(?:s|ed|er|ers|ing|in|off|you|wit|wits|head|heads)?|(?:bull|holy|dip)?shit(?:s|ty|ting|ted|head|heads|hole|holes|show)?|bitch(?:es|y|ing|ed)?|cunt(?:s|y)?|asshole(?:s)?|arsehole(?:s)?|dick(?:s|head|heads)?|cock(?:s|sucker|suckers)?|pussy|pussies|bastard(?:s)?|nigg(?:er|ers|a|as)|fagg?ot(?:s)?)$/;
const slavic=/^(?:(?:na|po|ni|ne|za|do)?hui(?:a|u|am|ami|ah|v|em|ev|ov)?|(?:na|po|ni|ne|o)?hu(?:in|il|iev|iov|esos|el)[a-z]*|(?:o|a)?hu(?:en|iteln)[a-z]*|(?:bli|bl)ya|blia|bliad[a-z]*|bliat[a-z]*|(?:za|na|po|pro|roz|ras)?pizd[a-z]*|(?:vi|za|na|po|do|pere|raz|roz|ot|ob|s)?(?:e|ie|i|ii|io)b(?:at|an|al|av|ut|uch|nut|ni|nuv|alo|lo|i|u)[a-z]*|suk(?:a|i|u|o|oi|oyu|am|ami|ah|in|ina|ini|inim)|mudak[a-z]*|mudil[a-z]*|(?:h|g)andon[a-z]*|(?:h|g)ondon[a-z]*|zalup[a-z]*|(?:pi|pe)d(?:ar|or)[a-z]*|(?:dovbo|dolbo)[a-z]*|shliuh[a-z]*|shluh[a-z]*|srak[a-z]*)$/;
function decode(value){
 let s=value.normalize('NFKC').toLowerCase();
 for(let i=0;i<2;i++)s=s.replace(/&#(?:x([0-9a-f]{1,6})|([0-9]{1,7}));?/gi,(m,h,d)=>{const n=parseInt(h||d,h?16:10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;}).replace(/&(?:amp|commat|dollar);/g,m=>({'&amp;':'&','&commat;':'@','&dollar;':'$'}[m]));
 return s.normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu,'').replace(/[\u00ad\u034f\u115f\u1160\u3164\uffa0]/g,'');
}
function fold(value,lookalikes=false,alternate=false){
 return [...value].map(c=>(lookalikes?visual[c]:null)||phonetic[c]||({'0':'o','1':alternate?'l':'i','3':alternate?'z':'e','4':alternate?'ch':'a','5':'s','7':'t','8':'b','9':'g','@':'a','$':'s','!':'i','|':'i'}[c])||c).join('').replace(/(.)\1{2,}/g,'$1$1');
}
function bad(word){
 const forms=[word,word.replace(/(.)\1+/g,'$1')];
 for(const f of forms){if(english.test(f)||english.test(f.replace(/ph/g,'f')))return true;const s=f.replace(/kh|x/g,'h').replace(/j|y/g,'i').replace(/w/g,'v').replace(/oo/g,'u');if(slavic.test(s))return true;}
 return false;
}
export function hasForbiddenLanguage(value){
 if(typeof value!=='string'||!value)return false;
 const normalized=decode(value);
 for(const visualMode of [false,true])for(const alternate of [false,true]){
  const folded=fold(normalized,visualMode,alternate),tokens=folded.match(/[a-z0-9]+/g)||[];
  if(tokens.some(bad))return true;
  // Join only short chunks, not an entire paragraph: catches letter-by-letter
  // and split syllables while avoiding substring matches in ordinary words.
  for(let i=0;i<tokens.length;i++){
   if(tokens[i].length>3)continue;let joined=tokens[i];
   for(let j=i+1;j<Math.min(tokens.length,i+9)&&tokens[j].length<=3;j++){
    joined+=tokens[j];if(joined.length>24)break;if(bad(joined))return true;
   }
  }
 }
 return false;
}
export function materialLanguageIssue(material){
 if(!material||typeof material!=='object')return null;
 const fields=[['Назва матеріалу',material.title],['Короткий опис',material.summary],['Предмет',material.subject],['Псевдонім',material.author]];
 if(Array.isArray(material.items))material.items.slice(0,30).forEach((item,i)=>{
  if(!item||typeof item!=='object')return;
  for(const [key,label] of [['question','Запитання'],['explanation','Пояснення'],['title','Заголовок'],['body','Текст'],['imageAlt','Підпис фото']])fields.push([`${label} ${i+1}`,item[key]]);
  if(Array.isArray(item.options))item.options.slice(0,4).forEach((v,j)=>fields.push([`Запитання ${i+1}, варіант ${j+1}`,v]));
 });
 return fields.find(([,v])=>hasForbiddenLanguage(v))?.[0]||null;
}
export const languageMessage=field=>`Перевір поле «${field}»: схоже, воно містить лайку або її замасковане написання. Перефразуй текст без нецензурних слів.`;
