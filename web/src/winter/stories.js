import * as T from "three";
import {createNicholas} from "./nicholas.js";
import {stockingFillers} from "./gifts.js";

const gestures = ["wave", "listen", "candy", "bear", "top"];
const seconds = {wave:5.7, listen:5.4, candy:8.7, bear:9.5, top:8.9};
const v = (x,y,z) => new T.Vector3(x,y,z);
const mix=T.MathUtils.lerp;
function easing(start,end,t) { return T.MathUtils.smootherstep(t,start,end); }

function shuffle(list) {
  const result=[...list];
  for(let i=result.length-1;i>0;i--) {
    const k=Math.floor(Math.random()*(i+1));
    [result[i],result[k]]=[result[k],result[i]];
  }
  return result;
}

export function winterStories(stage) {
  const actor=createNicholas();
  stage.add(actor.root);
  const gifts=stockingFillers(stage);
  const wrist=v(0,0,0), destination=v(0,0,0), resting=v(0,0,0), support=v(0,0,0);
  const handPosition=v(0,0,0), releasePoint=v(0,0,0);
  let sequence=[], last="", side=Math.random()<.5?-1:1, previousSide=side;
  let kind, start, active, released, variety, slot=0;
  function begin(now,first=false) {
    if (!sequence.length) {
      sequence=shuffle(gestures);
      if (sequence[0]===last) [sequence[0],sequence[1]]=[sequence[1],sequence[0]];
      if (first) {
        const pos=sequence.indexOf("candy");
        [sequence[0],sequence[pos]]=[sequence[pos],sequence[0]];
      }
    }
    kind=sequence.shift();
    last=kind;
    start=now;
    side=-previousSide;
    previousSide=side;
    variety=.8+Math.random()*.40;
    active=null;
    released=false;
    if (gifts[kind]) {
      // Refill the least recent spot; keep the other gifts visible between visits.
      active=gifts[kind].reduce((a,b)=>a.placedAt<=b.placedAt?a:b);
      active.item.visible=false;
      slot=(slot+1)%3;
      const offset=(slot-1)*.095;
      if(kind==="candy") destination.set(side*1.04+offset,.43,1.62+offset*.5);
      if(kind==="bear") destination.set(side*(1.26+offset),.257,1.99);
      if(kind==="top") destination.set(side*(1.59+offset),.235,1.64);
      active.item.scale.setScalar(kind==="bear"?1.18:1.06);
    }
  }
  // Start with Nicholas already visible, also providing a composed still when paused.
  begin(-2.65,true);
  function update(now) {
    if(now-start>seconds[kind]) begin(now);
    const t=(now-start)/seconds[kind];
    const walkIn=easing(0,.30,t), back=easing(.77,1,t);
    const reveal=walkIn*(1-back);
    const delivery=!!active;
    const walk=delivery?Math.sin(reveal*Math.PI):0;
    const kneel=delivery?easing(.33,.57,t)*(1-easing(.67,.77,t)):0;
    const lower=kind==="bear"?.31:kind==="top"?.27:.19;
    const bob=walk*Math.sin(t*38)*.028;
    const pivot=kind==="listen"?.24:0;
    actor.root.visible=t<.995;
    actor.root.scale.setScalar(1.12*(.94+.06*reveal));
    actor.root.position.set(side*(delivery?mix(.42,1.60,reveal):mix(.53,1.61+pivot,reveal)),
      .086+bob,delivery?mix(-.68,1.23,reveal):mix(-.77,-.06,reveal));
    actor.root.rotation.y=-side*(delivery?.44:.30)*reveal+side*.045*Math.sin(t*11)*reveal;
    actor.body.position.y=.15-lower*kneel;
    actor.body.rotation.set(.29*kneel,0,delivery?-.08*side*kneel:-side*.25*reveal);
    actor.head.rotation.set(.32*kneel+(kind==="listen"?-.14*reveal:0),
      -side*(kind==="listen"?.43:.16)*reveal+.05*Math.sin(t*14),kind==="listen"?side*.18*reveal:0);

    const armSide=-side, arm=actor.arms[armSide], free=actor.arms[side];
    const breathe=Math.sin(now*2)*.013;
    wrist.set(armSide*.36,.52+breathe,.24);
    support.set(side*.37,.43-breathe,.12);
    if(!delivery) {
      const gesture=easing(.19,.42,t)*(1-easing(.67,.84,t));
      if(kind==="wave") {
        wrist.lerp(v(armSide*(.52+.105*Math.sin(t*34*variety)),1.26+.053*Math.cos(t*34*variety),.22),gesture);
      } else {
        support.lerp(v(side*.217,1.12,.087),gesture);
        wrist.lerp(v(armSide*.08,.76,.27),gesture);
      }
    } else {
      const show=easing(.19,.34,t)*(1-easing(.46,.53,t));
      const reach=easing(.40,.61,t)*(1-easing(.68,.78,t));
      wrist.set(armSide*(.22+.05*show),.76+.20*show+breathe,.32+.10*show);
      actor.root.updateMatrixWorld(true);
      resting.copy(destination);
      resting.y+=kind==="bear"?.09:.035;
      actor.body.worldToLocal(resting);
      wrist.lerp(resting,reach);
      if (kind==="bear") {
        support.lerp(v(side*.075,.79,.42),easing(.23,.38,t)*(1-easing(.61,.74,t)));
        support.lerp(resting.clone().add(v(side*.18,.02,.02)),reach*.82);
      }
      if (kind==="top") wrist.z+=.044*Math.sin(t*80)*kneel*(1-easing(.59,.64,t));
    }
    free.pose(support);
    arm.pose(wrist);
    if(active) {
      arm.hand.getWorldPosition(handPosition);
      const item=active.item;
      if (!released) {
        item.visible=true;
        item.position.copy(handPosition);
        item.position.y-=kind==="bear"?.05:.025;
        item.position.z+=.07;
        item.rotation.set(.06,-side*.30,side*.12);
        if(t>=.615) {
          releasePoint.copy(item.position);
          active.placedAt=now;
          released=true;
        }
      }
      if(released) {
        const settle=easing(.615,.685,t);
        item.position.lerpVectors(releasePoint,destination,settle);
        item.position.y+=Math.sin(Math.PI*settle)*.03;
        item.rotation.z=side*(kind==="candy"?.25:.045)*settle;
      }
    }
    for (const entry of gifts.top) if (entry.item.visible && entry.placedAt!==-Infinity && (active!==entry || released)) {
      const age=now-entry.placedAt;
      const damping=Math.exp(-age*.85);
      entry.item.rotation.y=11*(1-damping);
      entry.item.rotation.z=.09*damping*Math.sin(age*12);
    }
  }
  return update;
}
