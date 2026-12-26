import React,{useEffect,useRef,useState} from 'react';
import {differences,optionKey} from './lessonChoices.js';

// If translation merges different answers, show the whole group in the original language.
export function useOptionText(options){
 const group=useRef(null);
 const [language,setLanguage]=useState(()=>document.documentElement.lang);
 const [original,restore]=useState(false);
 useEffect(()=>{
  const detect=()=>setLanguage(document.documentElement.lang);
  const observer=new MutationObserver(detect);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  detect();return ()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  const root=group.current;
  if(!root||language!=='en'){restore(false);return}
  function inspect(){
   const visible=[...root.querySelectorAll('[data-choice]')].map(el=>optionKey(el.textContent));
   if(visible.length>1&&new Set(visible).size!==visible.length)restore(true);
  }
  const observer=new MutationObserver(inspect);
  observer.observe(root,{subtree:true,childList:true,characterData:true});
  inspect();return ()=>observer.disconnect();
 },[language,options]);
 const parts=language==='en'&&!original?null:differences(options);
 function render(i){
  const section=parts?.[i];
  return <span data-choice="" key={language+String(original)} translate={original?'no':undefined}>
   {section?<>{section[0]}<b style={{color:'inherit',fontWeight:850,textDecoration:'underline',textUnderlineOffset:'3px'}}>{section[1]}</b>{section[2]}</>:options[i]}
  </span>
 }
 return {group,render};
}
