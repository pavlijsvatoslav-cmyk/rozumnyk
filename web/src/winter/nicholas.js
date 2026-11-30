import * as T from "three";
import {parts, cord, relief} from "./model.js";

const blue = "#2d4573", silk = "#8e263c", gold = "#d9ab62", fur = "#f4ead8", skin = "#d99e78";
const vec = (x,y,z) => new T.Vector3(x,y,z);

function coat() {
  const profile=[[.37,.02],[.40,.09],[.39,.16],[.31,.48],[.28,.70],[.33,.85],[.28,.91],[.13,.96]];
  const geom=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),64);
  const pos=geom.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const a=Math.atan2(pos.getX(i),pos.getZ(i)), h=pos.getY(i);
    const folds=1+(.025+.055*(1-h))*Math.cos(a*12+Math.sin(h*4));
    pos.setXYZ(i,pos.getX(i)*folds,h,pos.getZ(i)*folds*.80);
  }
  geom.computeVertexNormals();
  const cloth=new T.Mesh(geom,new T.MeshStandardMaterial({color:blue,roughness:.91,side:T.DoubleSide}));
  cloth.castShadow=cloth.receiveShadow=true;
  return cloth;
}

function makeArm(body, sign) {
  const shoulder=vec(sign*.26,.81,0);
  const lower=new T.Group(), upper=new T.Group(), hand=new T.Group();
  body.add(upper,lower,hand);
  const sleeve=parts(upper);
  sleeve.add("ball",blue,[0,.5,0],[.106,.57,.117]);
  sleeve.finish();
  const cuff=parts(lower);
  cuff.add("ball",blue,[0,.49,0],[.093,.57,.104]);
  cuff.add("tube",gold,[0,.81,0],[.092,.08,.104]);
  cuff.add("tube",fur,[0,.92,0],[.090,.17,.098]);
  cuff.finish();
  const glove=parts(hand);
  glove.add("ball","#925042",[0,-.008,0],[.076,.085,.067]);
  glove.add("ball","#b37055",[-sign*.055,.012,.018],[.039,.047,.032]);
  glove.finish();

  const axis=vec(0,1,0), delta=vec(), bend=vec(), elbow=vec(), reach=vec();
  function align(piece,from,to) {
    delta.subVectors(to,from);
    piece.position.copy(from);
    piece.scale.y=delta.length();
    piece.quaternion.setFromUnitVectors(axis,delta.normalize());
  }
  // Bend the elbow towards the outside of the coat while the hand follows the prop.
  function pose(target) {
    const direction=delta.subVectors(target,shoulder).clone();
    const span=Math.max(.02, Math.min(.76,direction.length()));
    direction.normalize();
    reach.copy(shoulder).addScaledVector(direction,span);
    bend.set(sign*.70,-.55,-.35);
    bend.addScaledVector(direction,-bend.dot(direction)).normalize();
    elbow.copy(shoulder).addScaledVector(direction,span*.5).addScaledVector(bend,Math.sqrt(Math.max(0,.38**2-(span*.5)**2)));
    align(upper,shoulder,elbow);
    align(lower,elbow,reach);
    hand.position.copy(reach);
  }
  return {pose,hand};
}

export function createNicholas() {
  const root=new T.Group(), body=new T.Group(), head=new T.Group();
  root.add(body);
  body.position.y=.15;
  body.add(coat(),head);
  head.position.set(0,1.07,.015);
  const boots=parts(root), garment=parts(body), face=parts(head);
  for (const side of [-1,1]) {
    boots.add("ball","#4d3731",[side*.16,.088,.055],[.117,.094,.192]);
    garment.add("box",gold,[side*.125,.45,.255],[.05,.72,.024],[.13,0,-side*.12]);
    for(let i=0;i<6;i++) {
      garment.add("ball","#edd095",[side*(.16-i*.008),.16+i*.11,.28-i*.006],[.027,.018,.019],[0,0,side*.5]);
    }
    face.add("ball",skin,[side*.187,.07,-.026],[.056,.076,.042]);
    face.add("ball","#fff2df",[side*.078,.087,.162],[.055,.028,.029]);
    face.add("ball","#514232",[side*.074,.087,.184],[.022,.023,.014]);
    face.add("ball","#fff9ea",[side*.072-.006,.094,.196],[.006,.006,.005]);
    face.add("ball","#c4b8a6",[side*.078,.153,.153],[.068,.018,.022],[0,0,side*.12]);
    face.add("ball","#c78272",[side*.112,.008,.145],[.06,.037,.022]);
  }
  garment.add("tube",gold,[0,.090,0],[.394,.027,.309]);
  garment.add("ball",silk,[0,.81,-.036],[.341,.181,.255]);
  garment.add("ball",gold,[0,.81,.229],[.037,.038,.018],undefined,"metal");
  garment.add("ball","#783448",[-.26,.34,-.22],[.223,.262,.181]);
  garment.add("ball",gold,[-.27,.61,-.22],[.062,.045,.052]);
  face.add("ball",skin,[0,.057,0],[.206,.243,.175]);
  face.add("ball",skin,[0,.039,.179],[.046,.066,.05]);
  face.add("ball","#e3d7c1",[0,-.15,.095],[.178,.191,.11]);
  for(let i=0;i<17;i++) {
    const t=i/16, x=(t-.5)*.322, h=Math.sin(t*Math.PI);
    const z=.138+.054*h;
    face.add("ball",i%3?"#efe5d1":"#d8c9af",[x,-.105-.077*h,z],[.028+.016*h,.096+.052*h,.034],[.18,0,(t-.5)*.56]);
  }
  for(const side of [-1,1]) face.add("ball",fur,[side*.055,-.033,.188],[.074,.034,.038],[0,0,side*.19]);
  relief(head,[[-.183,0],[-.204,.108],[-.14,.238],[0,.366],[.14,.238],[.204,.108],[.183,0]],silk,.155,[0,.237,-.101],.038);
  cord(head,[[-.179,.27,.096],[0,.25,.132],[.179,.27,.096]],.021,gold);
  cord(head,[[-.166,.338,.085],[0,.596,.077],[.166,.338,.085]],.010,gold);
  face.add("box",gold,[0,.424,.094],[.027,.16,.023]);
  face.add("box",gold,[0,.439,.097],[.097,.026,.023]);
  face.add("ball","#d63d4d",[0,.292,.133],[.026,.033,.012],undefined,"metal");
  boots.finish(); garment.finish(); face.finish();
  return {root,body,head,arms:{"-1":makeArm(body,-1),"1":makeArm(body,1)}};
}
