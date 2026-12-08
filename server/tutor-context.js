// Read public lesson text from our own deployment, never from a client-supplied URL.
// Quiz answers, notes, email addresses and arbitrary client context are not included.
export async function lessonContext(env,origin,{grade,subjectSlug,lessonId}) {
  if(!env.ASSETS)return null;
  if(!Number.isInteger(grade)||grade<5||grade>11||! /^[a-z0-9-]{1,60}$/.test(subjectSlug)||!Number.isInteger(lessonId)||lessonId<1||lessonId>10000)return null;
  const url=new URL('/data/subjects/'+grade+'/'+subjectSlug+'.json',origin);
  const response=await env.ASSETS.fetch(new Request(url));
  if(!response.ok)return null;
  if(!response.headers.get('content-type')?.includes('application/json'))return null;
  const subject=await response.json(),lesson=subject?.lessons?.[lessonId-1];
  if(!lesson||subject.slug!==subjectSlug)return null;
  const text=(value,max)=>typeof value==='string'?value.slice(0,max):'';
  return {grade,subject:text(subject.name,120),title:text(lesson.title,200),explain:text(lesson.explain,5000),example:text(lesson.example,2500)};
}
