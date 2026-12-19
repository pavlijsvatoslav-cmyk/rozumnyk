export const missions=[
 {id:'garden',name:'Зелений двір',subject:'Природничі науки',lab:1,summary:'План зеленої ділянки, розрахунок площі та вибір рослин.',steps:[
  ['Площа клумби','Обчисли площу клумби в лабораторії.','Запиши довжину, ширину й отриману площу.'],
  ['План двору','Намалюй план із доріжками та познач розміри.','Опиши, де будуть доріжки та клумби.'],
  ['Вибір рослин','Поясни, які рослини підійдуть для освітлення ділянки.','Які рослини ти обираєш і чому?']]},
 {id:'ride',name:'Маршрут велосипедом',subject:'Фізика',lab:0,summary:'Порівняння відстаней за різних швидкостей руху велосипеда.',steps:[
  ['Умови поїздки','У лабораторії вибери час і швидкість.','Скільки часу тривала поїздка і який шлях подолано?'],
  ['Два варіанти маршруту','Порівняй два варіанти поїздки за той самий час.','Запиши обидві відстані та різницю між ними.'],
  ['Графік руху','Намалюй графік і поясни, як нахил залежить від швидкості.','Яка пряма крутіша? Поясни чому.']]},
 {id:'words',name:'Словник омонімів',subject:'Українська мова',summary:'Мінісловник слів, які однаково звучать, але мають різні значення.',steps:[
  ['Мій словничок','Добери три слова з різними значеннями, наприклад «коса».','Запиши слова й коротко поясни їхні значення.'],
  ['Слова в реченнях','Для кожного значення склади речення.','Які слова в реченні допоможуть зрозуміти значення?'],
  ['Загадка для читача','Додай малюнки і склади запитання для читачів.','Запиши запитання. Малюнки можна додати в Майстерні.']]}
];

export function missionAnswers(grade,id){
 try{
  const answers=JSON.parse(sessionStorage.getItem('rz:answers:'+grade+':'+id));
  if(Array.isArray(answers)&&answers.length===3&&answers.every(x=>typeof x==='string'&&x.length<=2000))return answers;
 }catch{}
 return ['','','']
}

// Only the originating tab can supply the draft. Never put a student's text in the URL.
export function stageMission(grade,id){
 try{
  const key=crypto.randomUUID();
  sessionStorage.setItem('rz:transfer',JSON.stringify({grade,id,key}));
  return key;
 }catch{return null}
}
export function missionProject(grade){
 try{
  const token=location.hash.slice(1);
  const transfer=JSON.parse(sessionStorage.getItem('rz:transfer'));
  if(!transfer||!token||transfer.key!==token||grade!==transfer.grade)return null;
  const mission=missions.find(m=>m.id===transfer.id);
  if(!mission)return null;
  const answers=missionAnswers(grade,mission.id);
  return {title:mission.name,subject:mission.subject,summary:mission.summary,items:mission.steps.map(([title],i)=>({title,body:answers[i].trim()}))};
 }catch{return null}
}
