import React, {useReducer, useRef} from "react";
import "./calculator.css";

const symbols = ["AC", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ",", "="];
const operators = ["÷", "×", "−", "+"];
const labels = {AC:"Очистити", "±":"Змінити знак", "%":"Відсотки", "÷":"Поділити", "×":"Помножити", "−":"Відняти", "+":"Додати", ",":"Десяткова кома", "=":"Дорівнює"};
const initial = {entry:"0", accumulator:null, op:null, fresh:true, repeat:null};
const format = value => Number.isFinite(value) ? String(Number(value.toPrecision(12))) : "Помилка";

export function calculate(state, key) {
  if (key === "AC") return initial;
  const {entry, accumulator, op, fresh, repeat} = state;
  if (entry === "Помилка") return /^[0-9,]$/.test(key) ? calculate(initial, key) : state;
  if (/^[0-9,]$/.test(key)) {
    const old = fresh ? "0" : entry;
    if (key === "," && old.includes(".") || key !== "," && old.replace(/\D/g,"").length >= 12) return state;
    const value = key === "," ? old+"." : old === "0" ? key : old === "-0" ? "-"+key : old+key;
    return {...state,entry:value,fresh:false,repeat:null};
  }
  if (key === "Backspace") return fresh ? state : {...state,entry:entry.slice(0,-1).replace(/^-$|^$/,"0")};
  const n = Number(entry);
  if (key === "±" || key === "%") {
    const value = key === "±" ? -n : op === "+" || op === "−" ? accumulator*n/100 : n/100;
    return {...state,entry:format(value),fresh:false,repeat:null};
  }
  function apply(a, sign, b) {
    return sign === "+" ? a+b : sign === "−" ? a-b : sign === "×" ? a*b : a/b;
  }
  if (operators.includes(key)) {
    const value = op && !fresh ? format(apply(accumulator,op,n)) : entry;
    return {...initial,entry:value,accumulator:Number(value),op:key};
  }
  if (key === "=" && (op || repeat)) {
    const [sign,b] = op ? [op,n] : repeat;
    return {...initial,entry:format(apply(op ? accumulator : n,sign,b)),repeat:[sign,b]};
  }
  return state;
}

export default function Calculator() {
  const dialog = useRef(null);
  const [state,press] = useReducer(calculate, initial);
  function keyboard(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Enter" && event.target.tagName === "BUTTON" && event.target !== dialog.current) return;
    const key = ({"/":"÷","*":"×","-":"−",".":",","Enter":"=","Delete":"AC"})[event.key] || event.key;
    if (symbols.includes(key) || key === "Backspace") {
      event.preventDefault();
      press(key);
    }
  }
  return <>
    <button className="calc-open" type="button" aria-label="Калькулятор" title="Калькулятор" onClick={()=>{dialog.current.showModal();dialog.current.focus();}}>
      <span aria-hidden="true">±</span><b>Калькулятор</b>
    </button>
    <dialog ref={dialog} className="calc-panel" aria-labelledby="calc-caption" tabIndex="-1" onKeyDown={keyboard} onClick={e=>{if(e.target===dialog.current){const r=dialog.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.current.close();}}}>
      <div className="calc-caption"><strong id="calc-caption">Калькулятор</strong><button type="button" aria-label="Закрити калькулятор" onClick={()=>dialog.current.close()}>×</button></div>
      <small className="calc-history">{state.op ? String(state.accumulator).replace(".",",")+" "+state.op : " "}</small>
      <output aria-live="polite" className={state.entry.length>9?"compact":""}>{state.entry.replace(".",",")}</output>
      <div className="calc-grid">{symbols.map((key,i)=><button type="button" key={key} aria-label={labels[key] || key} className={i<3?"utility":operators.includes(key)||key==="="?"operator":key==="0"?"zero":""} data-selected={state.op===key&&state.fresh} onClick={e=>{press(key);if(e.detail>0)dialog.current.focus();}}>{key}</button>)}</div>
    </dialog>
  </>;
}
