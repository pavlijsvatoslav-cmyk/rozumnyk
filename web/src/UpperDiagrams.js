export const upperCaptions = {
  linear7: "На графіку y = 2x + 1 точка (1; 3) лежить на прямій.",
  distance7: "Шлях s = 2t. За кожну секунду тіло проходить два метри.",
  inverse8: "Графік y = 12/x для додатних x. Точки (3; 4) і (6; 2) мають однаковий добуток координат.",
  triangle7: "Три внутрішні кути трикутника в сумі дають 180°.",
  tangent7: "Дотична перпендикулярна до радіуса в точці дотику.",
  plantcell7: "Спрощена схема рослинної клітини. Стінка зовні, ядро та вакуоля всередині.",
  bacterium7: "У бактерії ДНК міститься всередині клітини без ядерної оболонки.",
  division7: "Перед поділом бактерії її спадкова інформація копіюється.",
  work7: "Сила 5 Н уздовж переміщення 3 м виконує роботу 15 Дж.",
  pythagoras8: "Прямокутний трикутник. Квадрат гіпотенузи 10² дорівнює 6² + 8².",
  pythagoras13: "Прямокутний трикутник. Невідомий катет дорівнює кореню з 13² − 5², тобто 12.",
  conduction8: "Метал передає енергію від теплого кінця ложки до холоднішого.",
  convection8: "Тепліша вода піднімається, холодніша опускається. Потоки переносять енергію.",
  series8: "Резистори 3 Ом і 5 Ом утворюють один послідовний шлях. Загальний опір 8 Ом.",
  parallel8: "Дві паралельні гілки з'єднані з тими самими точками. Загальний струм 1 А + 2 А = 3 А."
};

export function drawUpper(p, key) {
  const {line,oval,label,rect,arrow}=p;
  const ink="#243453",blue="#2166a5",green="#26765b",orange="#bc611d";
  if (["linear7","distance7","inverse8"].includes(key)) {
    const inverse=key==="inverse8", distance=key==="distance7";
    const maxX=inverse?8:4, maxY=distance?8:inverse?8:9;
    const x=v=>40+v*240/maxX, y=v=>112-v*94/maxY;
    for(let i=0;i<=maxX;i++){line([[x(i),18],[x(i),112]],"#d2e6ed",1);label(String(i),x(i),128,10);}
    for(let i=2;i<=maxY;i+=2){line([[40,y(i)],[280,y(i)]],"#d2e6ed",1);label(String(i),25,y(i)+4,10);}
    arrow(40,112,292,112,ink);arrow(40,112,40,9,ink);
    label(distance?"t, c":"x",303,127,11);label(distance?"s, м":"y",18,13,11);
    const start=inverse?1.5:0;
    const points=Array.from({length:100},(_,i)=>{
      const X=start+(maxX-start)*i/99;
      return [x(X),y(inverse?12/X:2*X+(distance?0:1))];
    });
    line(points,blue,3);
    for(const [X,Y] of inverse?[[3,4],[6,2]]:distance?[[1,2],[2,4]]:[[1,3]]) {
      oval(x(X),y(Y),4,4,orange);
      label("("+X+"; "+Y+")",x(X)+22,y(Y)-8,11);
    }
  } else if (["triangle7","pythagoras8","pythagoras13"].includes(key)) {
    if(key==="triangle7"){
      line([[95,112],[171.76,20.52],[205,112],[95,112]],blue,3);
      label("50°",121,103);label("60°",168,51);label("70°",185,103);
    }else{
      const top = key==="pythagoras13" ? 43.67 : 26;
      const right = key==="pythagoras13" ? 250 : 200.67;
      line([[86,112],[86,top],[right,112],[86,112]],blue,3);
      line([[86,100],[98,100],[98,112]],ink);
      const longer=key==="pythagoras13";
      label(longer?"5":"6",65,72);
      label(longer?"12":"8",164,132);
      label(longer?"13":"10",180,57);
    }
  }else if(key==="tangent7"){
    oval(160,58,43,43,green,false);oval(160,58,3,3,ink);
    line([[160,58],[160,101]],blue);line([[41,101],[279,101]],ink,3);
    line([[160,91],[170,91],[170,101]],ink);label("О",145,56);label("Т",160,125);
  }else if(key==="plantcell7"){
    rect(80,15,157,108,green);rect(86,21,145,96,"#dcebdd");
    oval(169,71,47,32,"#b3ddec");oval(108,50,12,12,"#997db6");
    label("вакуоля",169,76,12);label("ядро",37,49,12);line([[58,46],[96,49]]);
    label("стінка",271,30,12);line([[239,26],[247,26]]);
  }else if(key==="bacterium7"){
    oval(157,67,87,42,"#dcebdd");oval(157,67,87,42,green,false);
    line(Array.from({length:40},(_,i)=>[108+i*2.5,66+Math.sin(i/2)*12]),orange,3);
    label("ДНК",157,124);line([[157,103],[157,84]]);
  }else if(key==="division7"){
    oval(44,65,28,21,green,false);line([[34,65],[54,65]],orange,4);
    arrow(79,65,109,65);
    oval(152,65,30,23,green,false);line([[138,58],[166,58]],orange,3);line([[138,72],[166,72]],orange,3);
    arrow(194,65,223,65);
    oval(259,43,27,19,green,false);oval(259,91,27,19,green,false);
    line([[249,43],[269,43]],orange,3);line([[249,91],[269,91]],orange,3);
  }else if(key==="work7"){
    line([[24,99],[295,99]],ink);rect(61,56,46,42,blue);
    arrow(109,76,212,76,orange);label("F = 5 Н",167,54);
    arrow(61,120,244,120,ink);label("s = 3 м",156,139,12);
  }else if(key==="conduction8"){
    oval(65,73,34,21,orange);line([[96,73],[261,73]],"#8698a8",12);
    arrow(114,45,166,45,orange);arrow(184,45,236,45,orange);
    label("тепліше",65,123);label("холодніше",250,123);
  }else if(key==="convection8"){
    line([[83,20],[83,119],[239,119],[239,20]],ink,3);
    rect(86,40,150,76,"#d5e9f5");
    arrow(122,100,122,53,orange);arrow(199,53,199,100,blue);
    arrow(137,49,188,49,orange);arrow(186,106,136,106,blue);
    label("нагрівання",160,139,12);
  }else if(key==="series8"){
    line([[25,66],[73,66]],ink);rect(73,50,59,32,"#d2e6ed");label("3 Ом",102,72);
    line([[132,66],[187,66]],ink);rect(187,50,59,32,"#d2e6ed");label("5 Ом",216,72);
    line([[246,66],[297,66]],ink);label("один шлях струму",160,119);
  }else if(key==="parallel8"){
    line([[17,72],[63,72],[63,35],[259,35],[259,72],[302,72]],ink);
    line([[63,72],[63,110],[259,110],[259,72]],ink);
    rect(130,23,64,24,"#d2e6ed");rect(130,98,64,24,"#d2e6ed");
    label("1 А",162,17);label("2 А",162,140);label("3 А",34,53,12);
    oval(63,72,3,3,blue);oval(259,72,3,3,blue);
  }
}
