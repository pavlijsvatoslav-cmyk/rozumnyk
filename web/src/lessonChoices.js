// Case, visible spacing and punctuation are part of the answer in language and science tests.
export function optionKey(value){
 return value.normalize('NFC').replace(/[\u00ad\u200b\u2060\ufeff]/gu,'')
  .replace(/[’‘ʼ]/gu,"'").replace(/\s+/gu,' ').trim();
}

export function uniqueSets(rows){
 const seen=new Set();
 return rows.filter(row=>{
  const keys=row.options.map(optionKey);
  // Never guess which of two identical options the private answer key points to.
  if(keys.length<2||keys.includes('')||new Set(keys).size!==keys.length)return false;
  const set=JSON.stringify(keys.sort());
  if(seen.has(set))return false;
  seen.add(set);return true;
 });
}

export function lessonQuestions(raw){
 return uniqueSets(raw.map((q,sourceIndex)=>({...q,sourceIndex})));
}

// Compare each answer with its closest neighbour, even if a third option is unrelated.
export function differences(options){
 const rows=options.map(option=>option.match(/\s+|\S+/gu)||[]);
 return rows.map((row,i)=>{
  let best=0,parts=['',row.join(''),''];
  for(let j=0;j<rows.length;j++){
   if(i===j)continue;
   const other=rows[j],n=Math.min(row.length,other.length);
   let start=0,end=0;
   while(start<n&&row[start]===other[start])start++;
   while(end<n-start&&row.at(-1-end)===other.at(-1-end))end++;
   const shared=start+end;
   if(shared<6||shared<Math.max(row.length,other.length)*.35||shared<=best)continue;
   if(shared===n){start=Math.max(0,start-2);end=Math.max(0,end-2)}
   best=shared;
   parts=[row.slice(0,start).join(''),row.slice(start,row.length-end).join(''),row.slice(row.length-end).join('')];
  }
  return best?parts:null;
 });
}
