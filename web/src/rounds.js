// Two variants use the same operations and difficulty, with different inputs.
export function rounds(grade,seed,team=0){
 let state=(Number(seed)+grade*1009)>>>0;
 function draw(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)}
 const a=draw(5)+3+team,b=draw(4)+3,c=draw(6)+5+team,d=draw(4)+2;
 const k=grade-4,p=10*(draw(4)+1),items=[];
 function task(label,question,answer,why,wrong){
  const values=new Set([answer,...wrong]);
  for(let n=1;values.size<4;n++)values.add(answer+n);
  const options=[...values].slice(0,4);
  for(let i=3;i>0;i--){const j=draw(i+1);[options[i],options[j]]=[options[j],options[i]]}
  items.push({label,question,answer,why,options});
 }
 const start=a+k;
 if(grade<7){
  task('Усний рахунок','У бібліотеці '+start+' полиць по '+b+' книжок. Ще '+c+' лежать на столі. Скільки всього книжок?',start*b+c,'Спочатку множимо, потім додаємо. '+start+' × '+b+' + '+c+' = '+(start*b+c)+'.',[start*b,start+b+c,start*(b+c)]);
  task('Геометрія','Сторони прямокутника — '+c+' см і '+d+' см. Знайди периметр у сантиметрах.',2*(c+d),'Дві пари однакових сторін дають 2 × ('+c+' + '+d+') = '+2*(c+d)+' см.',[c*d,c+d,2*c+d]);
 }else{
  task('Рівняння','Знайди x, якщо '+b+'x + '+d+' = '+(b*start+d)+'.',start,'Від обох частин віднімаємо '+d+'. Тоді '+b+'x = '+b*start+', отже x = '+start+'.',[start+d,start-1,start*b]);
  if(grade>=9){
   task('Геометрія','Катети прямокутного трикутника — '+3*a+' і '+4*a+' см. Знайди довжину гіпотенузи у сантиметрах.',5*a,'За теоремою Піфагора маємо √('+3*a+'² + '+4*a+'²) = '+5*a+'.',[7*a,a,6*a]);
  }else task('Геометрія','Один із суміжних кутів дорівнює '+10*c+'°. Скільки градусів має другий?',180-10*c,'Сума суміжних кутів дорівнює 180°. Віднімаємо '+10*c+'° і отримуємо '+(180-10*c)+'°.',[10*c,360-10*c,180+10*c]);
 }
 const base=c*10;
 task('Відсотки','У колекції '+base+' світлин. Із них '+p+' % знято надворі. Скільки це світлин?',c*p/10,'Ділимо кількість на 100 і множимо на відсоток. '+base+' × '+p+' / 100 = '+c*p/10+'.',[base-p,base-c*p/10,c*p]);
 const speed=2*start;
 task('Рух','Велосипедист їхав рівномірно зі швидкістю '+speed+' км/год протягом '+30*d+' хвилин. Який шлях у кілометрах він подолав?',start*d,'Ділимо хвилини на 60. Маємо '+(d/2).toLocaleString('uk')+' год. Множимо на '+speed+' км/год і отримуємо '+start*d+' км.',[speed*d,speed+d,speed*30*d]);
 if(grade>=9){
  task('Функції','Обчисли f(−'+a+'), якщо f(x) = x² − '+b+'x + '+k+'.',a*a+b*a+k,'Квадрат від’ємного числа додатний. Добуток двох від’ємних чисел теж додатний. '+a*a+' + '+b*a+' + '+k+' = '+(a*a+b*a+k)+'.',[a*a-b*a+k,b*a+k,a*a+b*a]);
 }else{
  task('Дроби','У залі '+a*b+' місць. Зайнято 1/'+b+' усіх місць. Скільки залишилося вільних?',a*(b-1),'Зайнято '+a*b+' ÷ '+b+' = '+a+' місць. Віднімаємо від усіх, залишилося '+a*(b-1)+'.',[a,a*b-b,a*b]);
 }
 task('Закономірності','До кожного числа додають одне й те саме число. Яким буде наступне? '+[0,1,2,3].map(i=>start+i*c).join(', ')+', …',start+4*c,'Різниця сусідніх чисел дорівнює '+c+'. Додаємо її до '+(start+3*c)+' й отримуємо '+(start+4*c)+'.',[start+5*c,start+3*c+1,4*c]);
 return items;
}
