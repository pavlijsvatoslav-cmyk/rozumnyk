export const nineCaptions = {
  interval9: "Спільна частина умов x > 1 і x ≤ 4 — проміжок (1; 4]. Порожня точка виключає 1, зафарбована включає 4.",
  parabola9: "Графік y = (x − 2)² + 1. Найнижча точка — вершина (2; 1), вісь симетрії x = 2.",
  inequality9: "Графік y = (x − 1)(x − 3) нижче осі x лише між коренями 1 і 3.",
  area9: "Площа S = x(10 − x) додатна при 0 < x < 10. Найбільша площа 25 м² — у квадрата зі стороною 5 м.",
  arithmetic9: "Члени 4, 7, 10, 13 зростають щоразу на 3. Висота стовпчика показує значення члена.",
  median9: "Після впорядкування 2, 3, 5, 6, 8 середнім за місцем є число 5.",
  distance9: "Від A(1; 2) до B(4; 6): три одиниці вправо та чотири вгору. Довжина відрізка AB — п’ять одиниць.",
  circle9: "Коло (x − 2)² + (y + 1)² = 9 має центр (2; −1) і радіус 3. Масштаби обох осей однакові.",
  vector9: "Від A(1; 2) до B(4; 1) переміщуємося на 3 вправо і на 1 вниз: AB = (3; −1).",
  cosine9: "Дві сторони 5 і 8 утворюють кут 60°. Протилежна сторона дорівнює 7 за теоремою косинусів.",
  sector9: "Сектор 90° займає чверть круга. За радіуса 4 см його площа дорівнює 4π см².",
  mirror9: "Точки (2; 1) і (−2; 1) симетричні відносно вертикальної осі Oy.",
  similar9: "Прямокутник 2 × 3 має площу 6. Після збільшення всіх сторін утричі отримуємо 6 × 9 і площу 54.",
  water9: "У молекулі води біля O частковий заряд δ−, біля H — δ+. Це часткові заряди, а не окремі йони.",
  hydrate9: "Схематичне оточення Na⁺ водою: атоми O, які мають частковий від’ємний заряд, повернуті до катіона.",
  solubility9: "Навчальний графік умовної речовини: 20 г на 100 г води за 20 °C і 40 г за 40 °C. Це не вимірювання конкретної солі.",
  fraction9: "Із 100 г розчину 10 г припадає на сіль, 90 г — на воду. Масова частка солі 10%.",
  dilution9: "Після додавання 100 г води маса солі не змінилась: 20 г. Загальна маса зросла зі 100 до 200 г, частка впала з 20% до 10%.",
  ions9: "Одна формульна одиниця CaCl₂ дає один Ca²⁺ та два Cl⁻. Кольорові кружечки — умовні позначення йонів.",
  soap9: "Схематична міцела: хвости частинок мила спрямовані до жиру, полярні головки — до води.",
  methane9: "Плоска схема показує чотири зв’язки C–H метану. Просторова форма молекули — тетраедрична.",
  protein9: "Спрощена схема: послідовність амінокислот утворює ланцюг, який згортається. Просторова форма важлива для роботи білка."
};

export function drawNine(p, key) {
  const {line,oval,label,rect,arrow}=p;
  const ink="#243453", blue="#2166a5", green="#26765b", amber="#bc611d", light="#d2e6ed";
  function axes(xmin,xmax,ymin,ymax) {
    // One common scale preserves lengths and angles on coordinate diagrams.
    const scale=Math.min(240/(xmax-xmin),94/(ymax-ymin));
    const x=v=>40+(v-xmin)*scale, y=v=>112-(v-ymin)*scale;
    for(let n=Math.ceil(xmin);n<=xmax;n++){line([[x(n),y(ymin)],[x(n),y(ymax)]],light,1);label(String(n),x(n),128,9);}
    for(let n=Math.ceil(ymin);n<=ymax;n++){line([[x(xmin),y(n)],[x(xmax),y(n)]],light,1);if(n!==0)label(String(n),29,y(n)+3,9);}
    if(ymin<=0&&ymax>=0)arrow(x(xmin),y(0),x(xmax)+9,y(0),ink);
    if(xmin<=0&&xmax>=0)arrow(x(0),y(ymin),x(0),y(ymax)-9,ink);
    label("x",x(xmax)+17,y(Math.max(ymin,0))+4,10);
    label("y",x(Math.max(xmin,0))-11,y(ymax)-3,10);
    return {x,y};
  }
  if(["parabola9","inequality9","area9"].includes(key)){
    const area=key==="area9", negative=key==="inequality9";
    const maxX=area?10:4, minY=negative?-2:0, maxY=area?25:negative?4:6;
    const x=v=>40+v*235/maxX, y=v=>112-(v-minY)*94/(maxY-minY);
    for(let n=0;n<=maxX;n+=area?2:1){line([[x(n),18],[x(n),112]],light,1);label(String(n),x(n),128,10);}
    for(let n=minY;n<=maxY;n+=area?5:1){line([[40,y(n)],[275,y(n)]],light,1);label(String(n),25,y(n)+4,10);}
    arrow(40,y(0),290,y(0),ink);arrow(40,112,40,8,ink);
    label("x",302,y(0)+4,11);label(area?"S":"y",24,12,11);
    const f=t=>area?t*(10-t):negative?(t-1)*(t-3):(t-2)**2+1;
    line(Array.from({length:121},(_,i)=>{const t=maxX*i/120;return[x(t),y(f(t))]}),blue,3);
    if(negative){
      line([[x(1),y(0)],[x(3),y(0)]],amber,5);
      for(const t of [1,3]){oval(x(t),y(0),4,4,"#fff");oval(x(t),y(0),4,4,amber,false);}
      label("y < 0",x(2),y(-1)-5,12,amber);
    }else{
      const vx=area?5:2,vy=area?25:1;
      oval(x(vx),y(vy),4,4,amber);
      label(area?"(5; 25)":"(2; 1)",x(vx)+35,y(vy)+(area?16:-8),12);
    }
  }else if(key==="interval9"){
    const x=n=>45+n*40;
    [35,75,115].forEach(y=>arrow(25,y,287,y,ink));
    for(let n=0;n<=5;n++){[35,75,115].forEach(y=>line([[x(n),y-3],[x(n),y+3]],ink,1));label(String(n),x(n),132,10);}
    line([[x(1),35],[280,35]],blue,4);oval(x(1),35,4,4,"#fff");oval(x(1),35,4,4,blue,false);label("x > 1",170,24,12);
    line([[30,75],[x(4),75]],green,4);oval(x(4),75,4,4,green);label("x ≤ 4",170,64,12);
    line([[x(1),115],[x(4),115]],amber,5);oval(x(1),115,4,4,"#fff");oval(x(1),115,4,4,amber,false);oval(x(4),115,4,4,amber);label("перетин",170,103,12);
  }else if(key==="arithmetic9"){
    [4,7,10,13].forEach((v,i)=>{rect(40+i*65,112-v*6,32,v*6,blue);label(String(v),56+i*65,105-v*6,12);label("a"+(i+1),56+i*65,130,11);});
  }else if(key==="median9"){
    [2,3,5,6,8].forEach((v,i)=>{oval(40+i*60,70,22,22,i===2?green:light);label(String(v),40+i*60,76,18,i===2?"#fff":ink);});
    label("медіана",160,119,14);
  }else if(key==="distance9"||key==="vector9"){
    const {x,y}=axes(0,7,0,7),A=[1,2],B=key==="distance9"?[4,6]:[4,1];
    line([[x(A[0]),y(A[1])],[x(B[0]),y(A[1])],[x(B[0]),y(B[1])]],amber,2);
    arrow(x(A[0]),y(A[1]),x(B[0]),y(B[1]),blue);
    label("A",x(1)-10,y(2)-5,12);label("B",x(4)+11,y(B[1])-4,12);
    label(key==="distance9"?"Δx = 3, Δy = 4":"Δx = 3, Δy = −1",233,48,12);
    label(key==="distance9"?"AB = 5":"AB = (3; −1)",233,78,15);
  }else if(key==="circle9"){
    const {x,y}=axes(-2,7,-5,3),r=x(3)-x(0);
    oval(x(2),y(-1),r,r,blue,false);oval(x(2),y(-1),3,3,amber);
    line([[x(2),y(-1)],[x(5),y(-1)]],amber,3);
    label("r = 3",232,47,14);label("O(2; −1)",232,79,14);
  }else if(key==="cosine9"){
    line([[45,112],[205,112],[95,25.4],[45,112]],blue,3);
    label("8",125,132);label("5",52,65);label("7",167,65);label("60°",79,102,12);
  }else if(key==="sector9"){
    const cx=135,cy=72,r=51;
    oval(cx,cy,r,r,blue,false);
    const pts=Array.from({length:30},(_,i)=>[cx+r*Math.cos(-Math.PI/2*i/29),cy+r*Math.sin(-Math.PI/2*i/29)]);
    line([[cx,cy],...pts,[cx,cy]],"#bfe0df",1,true);
    line([[cx,cy-r],[cx,cy],[cx+r,cy]],green,2);
    line([[cx,cy-10],[cx+10,cy-10],[cx+10,cy]],ink,1);
    label("r = 4 см",245,53,13);label("90°",245,82,16);label("¼ круга",245,110,13);
  }else if(key==="mirror9"){
    const {x,y}=axes(-4,4,-2,3);
    line([[x(-2),y(1)],[x(2),y(1)]],amber,2);
    for(const a of [-2,2]){oval(x(a),y(1),4,4,blue);label("("+a+"; 1)",x(a),y(1)-10,11);}
  }else if(key==="similar9"){
    rect(35,78,36,24,light);rect(158,30,108,72,"#bfe0df");
    label("3",53,121);label("2",23,94);label("9",212,121);label("6",146,71);
    arrow(85,78,132,78);label("×3",109,62);label("S = 6",53,54,12);label("S = 54",212,72,14);
  }else if(key==="water9"){
    line([[160,45],[111,90]],ink,5);line([[160,45],[209,90]],ink,5);
    oval(160,45,23,23,"#bbdfde");label("O",160,51,20);
    [111,209].forEach(x=>{oval(x,90,17,17,light);label("H",x,95,17);label("δ+",x,126,14);});
    label("δ−",160,15,14);
  }else if(key==="hydrate9"){
    oval(160,70,23,23,"#d8ccec");label("Na⁺",160,76,16);
    for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
      const X=160+45*Math.cos(a),Y=70+45*Math.sin(a);
      oval(X,Y,9,9,"#bbdfde");label("O",X,Y+4,11);
      for(const d of [-.26,.26]){const hx=160+62*Math.cos(a+d),hy=70+62*Math.sin(a+d);line([[X,Y],[hx,hy]],ink,1);oval(hx,hy,5,5,light);}
    }
    label("O: δ−",44,50,12);label("H: δ+",274,94,12);
  }else if(key==="solubility9"){
    const x=t=>48+t*4.8,y=s=>112-s*1.8;
    [0,10,20,30,40].forEach(t=>{line([[x(t),30],[x(t),112]],light,1);label(String(t),x(t),128,10);line([[48,y(t)],[240,y(t)]],light,1);label(String(t),32,y(t)+3,10);});
    arrow(48,112,264,112,ink);arrow(48,112,48,20,ink);
    line([[x(10),y(10)],[x(40),y(40)]],blue,3);
    [20,40].forEach(t=>oval(x(t),y(t),4,4,amber));
    label("г / 100 г води",113,14,11);label("°C",283,117,11);
  }else if(key==="fraction9"){
    for(let i=0;i<10;i++)rect(30+i*26,49,24,38,i===0?amber:blue);
    label("10 г солі",65,29,12,amber);label("90 г води",215,29,12,blue);
    label("10 / 100 = 0,10 = 10%",160,119,16);
  }else if(key==="dilution9"){
    rect(47,61,59,40,blue);rect(47,101,59,10,amber);
    rect(207,21,59,80,blue);rect(207,101,59,10,amber);
    arrow(124,70,188,70);label("+100 г",156,48,12);
    label("100 г · 20%",77,131,12);label("200 г · 10%",237,131,12);
    label("20 г солі",160,108,12,amber);
  }else if(key==="ions9"){
    label("CaCl₂",45,76,19);arrow(85,70,124,70);
    oval(158,70,24,24,"#d8ccec");label("Ca²⁺",158,75,14);
    [215,271].forEach(x=>{oval(x,70,21,21,"#bfe0df");label("Cl⁻",x,75,14);});
    label("+2 − 1 − 1 = 0",215,122,15);
  }else if(key==="soap9"){
    oval(155,72,27,27,"#f0c889");label("жир",155,77,13);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;line([[155+29*Math.cos(a),72+29*Math.sin(a)],[155+43*Math.cos(a),72+43*Math.sin(a)]],amber,3);oval(155+47*Math.cos(a),72+47*Math.sin(a),5,5,blue);}
    label("вода",261,43,14,blue);label("головки",265,76,11);label("хвости",50,103,11);
    line([[228,72],[205,72]],blue,1);line([[78,99],[120,91]],amber,1);
  }else if(key==="methane9"){
    for(const [x,y] of [[160,21],[160,119],[102,70],[218,70]]){line([[160,70],[x,y]],ink,3);oval(x,y,13,13,light);label("H",x,y+5,16);}
    oval(160,70,19,19,blue);label("C",160,76,19,"#fff");label("CH₄",274,75,18);
  }else if(key==="protein9"){
    for(let i=0;i<5;i++){if(i)line([[20+(i-1)*21,67],[20+i*21,67]],ink,2);oval(20+i*21,67,8,8,i%2?blue:green);}
    arrow(125,67,163,67);
    const pts=Array.from({length:40},(_,i)=>[222+Math.cos(i*.45)*(14+i*.55),69+Math.sin(i*.45)*(10+i*.5)]);
    line(pts,green,4);label("ланцюг",62,114,13);label("згортання",235,124,13);
  }
}
