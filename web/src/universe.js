export const heroes=[
 ['nova','Нова','#9f88ff'],['ray','Промінь','#ffad51'],['aqua','Хвиля','#49e4d4']
];
export const pets=[
 ['fox','Іскра','Лисеня','#ff9956'],['cat','Луна','Кошеня','#aa98ff'],['panda','Хмарка','Панда','#d9f3ff']
];
export const worlds=[
 ['grove','Зоряний гай','#61eac1'],['ice','Крижані піки','#80cdff'],['rose','Сад сакур','#ff99c6']
];
export const furniture=[
 ['orbitRug','Орбіти',2,'#9882ff','Килим'],
 ['flowerRug','Ромашка',3,'#ffab80','Килим'],
 ['mushroom','Грибний ліхтар',2,'#ff796c','Стіл'],
 ['prism','Кристал світла',4,'#76fcff','Стіл'],
 ['palm','Монстера',3,'#63eca4','Куточок'],
 ['scope','Телескоп',6,'#a6c5ff','Куточок'],
 ['sunset','Захід сонця',3,'#ffa568','Картина'],
 ['saturn','Сатурн',5,'#d2abff','Картина']
];
const slot=id=>furniture.find(row=>row[0]===id)?.[4];
// Replacing a decoration never removes it from the collection.
export function furnish(worn,id){
 const place=slot(id);
 return place?[...worn.filter(k=>slot(k)!==place),id]:[...worn,id];
}
export const items=[
 ['crown','Сонячна корона',3,'#ffd16a'],
 ['bow','Бант улюбленця',3,'#ff799f'],
 ['ring','Кільце планети',5,'#7de8ff'],
 ['rocket','Ракета',7,'#fb9252'],
 ['moon','Другий місяць',9,'#ceb1ff'],
 ['halo','Сузір’я над островом',12,'#75f3cc'],
 ...furniture
];
export const ranks=[[1,'Мандрівник'],[2,'Шукач зірок'],[4,'Навігатор'],[7,'Капітан'],[12,'Дослідник галактик'],[20,'Зоряний майстер']];
export const categories={math:'Математика',words:'Українська мова',earth:'Природознавство'};
export const profileKey=grade=>'rz:universe:1:'+grade;
const pick=(list,id)=>list.find(row=>row[0]===id)?.[0]||list[0][0];
export function normalize(p){
 const owned=items.map(i=>i[0]).filter(id=>Array.isArray(p?.owned)&&p.owned.includes(id));
 const worn=owned.filter(id=>Array.isArray(p?.worn)&&p.worn.includes(id)).reduce(furnish,[]);
 const wins=Object.keys(categories).filter(id=>Array.isArray(p?.wins)&&p.wins.includes(id));
 return {name:typeof p?.name==='string'&&p.name.trim()?p.name.trim().slice(0,20):'Комета',
  hero:pick(heroes,p?.hero),pet:pick(pets,p?.pet),world:pick(worlds,p?.world),owned,worn,wins};
}
export function profile(grade){
 try{return normalize(JSON.parse(localStorage.getItem(profileKey(grade))))}catch{return normalize(null)}
}
export function balance(p,xp){
 const spent=items.reduce((n,[key,,price])=>n+(p.owned.includes(key)?price:0),0);
 return Math.max(0,3+Math.floor(xp/10)+3*p.wins.length-spent);
}
// Commit each action as one local change. Read the latest inventory before spending.
export function updateProfile(grade,action){
 const current=profile(grade);
 const next=normalize(action(current));
 try{localStorage.setItem(profileKey(grade),JSON.stringify(next));return next}catch{return null}
}
export function buy(p,xp,id){
 const item=items.find(row=>row[0]===id);
 if(!item||p.owned.includes(id)||item[2]>balance(p,xp))return p;
 return {...p,owned:[...p.owned,id],worn:furnish(p.worn,id)};
}

export const projects=[['Дім','Лісова галявина',0,'/mentor'],['Бібліотека','Книжковий мис',30,'/offline'],['Лабораторія','Острів відкриттів',90,'/expeditions']];
export const weatherLabels=['Ясно','Дощ','Сніг'];
export const townKey=grade=>'rz:site:'+grade;
// An untouched device has no layout. An explicitly cleared layout is a valid save.
export function readTown(grade){
 try{
  const raw=JSON.parse(localStorage.getItem(townKey(grade)));
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  if(!['0','1','2','night','weather'].some(k=>Object.hasOwn(raw,k)))return null;
  return {0:raw[0]===true,1:raw[1]===true,2:raw[2]===true,night:raw.night===true,
   weather:[0,1,2].includes(raw.weather)?raw.weather:0};
 }catch{return null}
}
export function validTown(t){
 return !!t&&typeof t==='object'&&!Array.isArray(t)&&Object.keys(t).length===5&&
  ['0','1','2','night'].every(k=>Object.hasOwn(t,k)&&typeof t[k]==='boolean')&&
  Object.hasOwn(t,'weather')&&[0,1,2].includes(t.weather);
}
