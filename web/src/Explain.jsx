import React,{useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import LessonTutor from "./LessonTutor.jsx";

const shorten=(s,n)=>String(s).length>n?String(s).slice(0,n-1)+'…':String(s);
function ReviewWindow({grade,question,choice,correct,onClose}){
 const dialog=useRef(null);
 const prompt=[
  'Допоможи розібрати завдання за '+grade+' клас. Поясни, як перевірити відповідь.'+(choice==null?'':' Чому мій варіант не підходить?')+' Якщо у ключі є неточність, вкажи її.',
  'Запитання — '+shorten(question,960),
  choice==null?'Я пропустив це запитання.':'Мій варіант — '+shorten(choice,400),
  'У ключі тесту — '+shorten(correct,400)
 ].join('\n');
 useEffect(()=>{
  const node=dialog.current;
  node.showModal();
  return ()=>{node.close();window.dispatchEvent(new Event('rz-review-closed'))};
 },[]);
 return createPortal(<dialog className="coach-window" ref={dialog} aria-label="Розбір помилки" onCancel={e=>{e.preventDefault();onClose()}}>
  <header><strong>Розбір помилки</strong><button type="button" className="button button-outline" onClick={onClose}>Закрити ×</button></header>
  <p>Переглянь запит перед надсиланням. За відповідь буде використано один запит із твого ліміту. Після закриття ця розмова зникне.</p>
  <LessonTutor initiallyOpen initialMessage={prompt} review/>
 </dialog>,document.body);
}
export default function Explain(props){
 const [open,toggle]=useState(false);
 if(!props.question||props.correct==null)return null;
 return <><button type="button" className="coach-launch" onClick={()=>toggle(true)}>✦ Розібрати з ШІ</button>
 {open&&<ReviewWindow {...props} onClose={()=>toggle(false)}/>}</>
}
