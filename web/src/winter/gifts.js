import * as T from "three";
import {parts} from "./model.js";

function makeCandy() {
  const group=new T.Group();
  const path=new T.CatmullRomCurve3([[0,-.18,0],[0,.07,0],[.008,.15,0],[.058,.20,0],[.112,.18,0],[.13,.12,0]].map(p=>new T.Vector3(...p)));
  const segments=54, sides=10;
  const geom=new T.TubeGeometry(path,segments,.037,sides,false);
  const colors=[], tint=new T.Color();
  for(let i=0;i<=segments;i++) for(let j=0;j<=sides;j++) {
    tint.set((i/segments*5.4+j/sides)%1<.42?"#ae2437":"#fff3db");
    colors.push(tint.r,tint.g,tint.b);
  }
  geom.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.27}));
  mesh.castShadow=true;
  group.add(mesh);
  return group;
}

function makeBear() {
  const group=new T.Group(), kit=parts(group);
  const plush="#a9764e", honey="#e6bf8c";
  kit.add("ball",plush,[0,-.01,0],[.108,.133,.094]);
  kit.add("ball",plush,[0,.138,0],[.130,.115,.102]);
  kit.add("ball",honey,[0,.107,.087],[.068,.049,.037]);
  kit.add("ball","#412d31",[0,.128,.12],[.025,.017,.016]);
  for(const side of [-1,1]) {
    kit.add("ball",plush,[side*.094,.232,0],[.053,.054,.038]);
    kit.add("ball",honey,[side*.094,.232,.027],[.032,.034,.016]);
    kit.add("ball","#312527",[side*.048,.161,.09],[.015,.016,.010]);
    kit.add("ball",plush,[side*.101,.012,.014],[.044,.082,.049],[0,0,side*.35]);
    kit.add("ball",honey,[side*.07,-.112,.061],[.059,.058,.081]);
  }
  kit.add("tube","#af4142",[0,.069,0],[.079,.033,.081]);
  kit.add("box","#af4142",[.052,.025,.087],[.043,.094,.016],[0,0,-.33]);
  kit.finish();
  return group;
}

function makeTop() {
  const group=new T.Group();
  const profile=[[.003,-.14],[.024,-.10],[.135,.004],[.15,.048],[.13,.072],[.048,.103],[.026,.12],[.026,.185],[.01,.202]];
  const geometry=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36);
  const colors=[], tint=new T.Color();
  const positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){
    const y=positions.getY(i);
    const flute=Math.sin(5*Math.atan2(positions.getX(i),positions.getZ(i)));
    tint.set(y>.10?"#c79d61":y>.04?"#bd493e":y>-.015?(flute>0?"#eecf82":"#d8a761"):"#3c8781");
    colors.push(tint.r,tint.g,tint.b);
  }
  geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.42}));
  mesh.castShadow=true;
  group.add(mesh);
  return group;
}

export function stockingFillers(stage) {
  const models={candy:makeCandy,bear:makeBear,top:makeTop};
  const pool={};
  for(const [kind,build] of Object.entries(models)) {
    const first=build();
    pool[kind]=Array.from({length:3},(_,i)=> {
      const item=i===0?first:first.clone(true);
      item.visible=false;
      stage.add(item);
      return {item,placedAt:-Infinity};
    });
  }
  return pool;
}
