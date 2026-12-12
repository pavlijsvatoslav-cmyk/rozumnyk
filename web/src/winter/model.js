import * as T from "three";
import {firBoughs} from "./fir.js";

const TAU = Math.PI * 2;
const v = (x, y, z) => new T.Vector3(x, y, z);
function randomSeed(seed) {
  return () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
}

// Parts with the same geometry and finish share a single draw call.
export function parts(parent) {
  const batches = new Map();
  const shapes = {
    ball: new T.SphereGeometry(1, 16, 12),
    box: new T.BoxGeometry(1, 1, 1),
    tube: new T.CylinderGeometry(1, 1, 1, 24),
    robe: new T.CylinderGeometry(.59, 1, 1, 28),
    tip: new T.ConeGeometry(1, 1, 16),
  };
  const dummy = new T.Object3D();
  return {
    add(shape, color, at, scale, rotation = [0, 0, 0], finish = "matte") {
      const key = shape + finish;
      if (!batches.has(key)) batches.set(key, {shape, finish, items: []});
      dummy.position.set(...at);
      dummy.rotation.set(...rotation);
      dummy.scale.set(...scale);
      dummy.updateMatrix();
      batches.get(key).items.push([dummy.matrix.clone(), color]);
    },
    finish() {
      for (const {shape, finish, items} of batches.values()) {
        const shiny = finish === "metal";
        const material = new T.MeshStandardMaterial({roughness: shiny ? .24 : .79, metalness: shiny ? .29 : .02});
        const mesh = new T.InstancedMesh(shapes[shape], material, items.length);
        mesh.castShadow = mesh.receiveShadow = true;
        items.forEach(([matrix, color], index) => {
          mesh.setMatrixAt(index, matrix);
          mesh.setColorAt(index, new T.Color(color));
        });
        parent.add(mesh);
      }
      for (const [key, geom] of Object.entries(shapes)) {
        if (![...batches.values()].some(batch => batch.shape === key)) geom.dispose();
      }
    },
  };
}

export function cord(parent, points, width, color, metalness = .28) {
  const curve = new T.CatmullRomCurve3(points.map(p => v(...p)));
  const geom = new T.TubeGeometry(curve, Math.max(12, points.length * 3), width, 6, false);
  const mesh = new T.Mesh(geom, new T.MeshStandardMaterial({color, metalness, roughness: .4}));
  parent.add(mesh);
}

export function relief(parent, outline, color, depth, at, bevel = .025) {
  const shape = new T.Shape();
  outline.forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
  shape.closePath();
  const geom = new T.ExtrudeGeometry(shape, {depth, steps: 1, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2});
  const mesh = new T.Mesh(geom, new T.MeshStandardMaterial({color, metalness: .28, roughness: .35}));
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

function parcel(parent, x, z, w, h, d, turn, paper, silk) {
  const box = new T.Group();
  box.position.set(x, .10, z);
  box.rotation.y = turn;
  parent.add(box);
  const kit = parts(box);
  kit.add("box", paper, [0, h / 2, 0], [w, h, d]);
  kit.add("box", paper, [0, h, 0], [w * 1.04, .075, d * 1.04]);
  kit.add("box", silk, [0, h / 2 + .015, 0], [w * .17, h + .065, d * 1.055]);
  kit.add("box", silk, [0, h / 2 + .015, 0], [w * 1.055, h + .07, d * .15]);
  for (const sign of [-1, 1]) {
    cord(box, [[0,h+.05,0],[sign*w*.19,h+.21,.025],[sign*w*.27,h+.14,.05],[0,h+.055,0]], .027, silk);
  }
  kit.add("ball", silk, [0,h+.09,0], [.063,.052,.055], undefined, "metal");
  kit.finish();
}

export function buildTree() {
  const tree = new T.Group();
  const kit = parts(tree);
  const mound = new T.Mesh(new T.SphereGeometry(1, 72, 28), new T.MeshStandardMaterial({color: "#e0e9ea", roughness: .96}));
  mound.position.set(0,-.12,.30);
  mound.scale.set(2.64,.23,2.28);
  mound.receiveShadow = true;
  tree.add(mound);
  kit.add("tube", "#74523f", [0,.59,0], [.21,1.06,.21]);
  firBoughs(tree, randomSeed(1206));
  const lights = [], wire = [];
  for (let i = 0; i <= 136; i++) {
    const t = i / 136, a = t * TAU * 4.4, r = 1.64 * (1 - t) ** .92 + .075;
    const p = [Math.cos(a)*r, .92 + t*3.60 + .045*Math.cos(a*2), Math.sin(a)*r];
    wire.push(p);
    if (i % 2 === 0) {
      kit.add("ball", i % 6 ? "#fff3af" : "#ffd2ad", p, [.038,.045,.038]);
      lights.push(p);
    }
  }
  cord(tree, wire, .014, "#dbb36b");
  const paint = ["#c53454", "#ffc65c", "#669ac5", "#a988d9", "#db4154"];
  for (let i = 0; i < 45; i++) {
    const t = (i + .7) / 48, a = i * 2.39996, r = 1.54 * (1 - t) ** .9 + .07;
    const x = r*Math.cos(a), z = r*Math.sin(a), y = .84 + t * 3.55;
    const size = .11 - t*.038 + (i%3)*.008;
    kit.add("ball", paint[i%5], [x,y,z], [size,size*1.05,size], undefined, "metal");
    kit.add("tube", "#d4ac63", [x,y+size*1.06,z], [size*.28,.04,size*.28]);
  }
  kit.add("tube", "#695642", [0,4.44,0], [.028,.71,.028]);
  const starOutline = Array.from({length:10}, (_,i) => {
    const a = Math.PI/2 + i*Math.PI/5, r = i%2===0 ? .31 : .14;
    return [Math.cos(a)*r,Math.sin(a)*r];
  });
  relief(tree, starOutline, "#ffcf68", .08, [0,4.80,0], .035);
  kit.finish();
  openBasket(tree, -1);
  openBasket(tree, 1);
  parcel(tree, -.72,.74,.64,.51,.46,-.24,"#a8344e","#ffd07c");
  parcel(tree, .04,1.28,.50,.32,.48,.19,"#c39adc","#683e84");
  parcel(tree, .75,.65,.69,.63,.58,.31,"#338e89","#f5cf83");
  parcel(tree, 1.39,.19,.45,.34,.42,-.18,"#e7c28a","#ab3d59");
  parcel(tree, -1.25,.30,.46,.69,.45,.18,"#577bab","#dce4fa");
  return {tree, lights};
}


function openBasket(parent, side) {
  const box = new T.Group();
  box.position.set(side*1.04,.10,1.61);
  box.rotation.y = side*.09;
  parent.add(box);
  const kit = parts(box);
  const paper = side < 0 ? "#752f45" : "#216860";
  kit.add("box", "#9f7047", [0,.03,0], [.60,.06,.47]);
  for (const sign of [-1,1]) {
    kit.add("box", paper, [0,.134,sign*.23], [.62,.265,.028]);
    kit.add("box", paper, [sign*.30,.134,0], [.028,.265,.48]);
    kit.add("box", "#e3bb73", [0,.265,sign*.23], [.64,.021,.036]);
    kit.add("box", "#e3bb73", [sign*.30,.265,0], [.037,.021,.49]);
    for (let i=-1;i<=1;i++) {
      kit.add("ball","#dfba80",[i*.17,.14,sign*.247],[.016,.024,.008]);
    }
  }
  kit.finish();
}
