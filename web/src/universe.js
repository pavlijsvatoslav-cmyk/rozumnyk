export const heroes=[
 ['nova','Нова','#9f88ff'],['ray','Промінь','#ffad51'],['aqua','Хвиля','#49e4d4']
];
export const pets=[
 ['fox','Іскра','Лисеня','#ff9956'],['cat','Луна','Кошеня','#aa98ff'],['panda','Хмарка','Панда','#d9f3ff']
];
export const worlds=[
 ['grove','Зоряний гай','#61eac1'],['ice','Крижані піки','#80cdff'],['rose','Сад сакур','#ff99c6']
];
export const items=[
 ['crown','Сонячна корона',3,'#ffd16a'],
 ['bow','Бант улюбленця',3,'#ff799f'],
 ['ring','Кільце планети',5,'#7de8ff'],
 ['rocket','Ракета',7,'#fb9252'],
 ['moon','Другий місяць',9,'#ceb1ff'],
 ['halo','Сузір’я над островом',12,'#75f3cc']
];
export const ranks=[[1,'Мандрівник'],[2,'Шукач зірок'],[4,'Навігатор'],[7,'Капітан'],[12,'Дослідник галактик'],[20,'Зоряний майстер']];
export const categories={math:'Математика',words:'Українська мова',earth:'Природознавство'};
export const profileKey=grade=>'rz:universe:1:'+grade;
const pick=(list,id)=>list.find(row=>row[0]===id)?.[0]||list[0][0];
export function normalize(p){
 const owned=items.map(i=>i[0]).filter(id=>Array.isArray(p?.owned)&&p.owned.includes(id));
 const worn=owned.filter(id=>Array.isArray(p?.worn)&&p.worn.includes(id));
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
 return {...p,owned:[...p.owned,id],worn:[...p.worn,id]};
}
