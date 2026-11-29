import * as T from "three";

const TAU = Math.PI * 2;
const v = (x, y, z) => new T.Vector3(x, y, z);
function randomSeed(seed) {
  return () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
}

// Parts with the same geometry and finish share a single draw call.
function parts(parent) {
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

function cord(parent, points, width, color, metalness = .28) {
  const curve = new T.CatmullRomCurve3(points.map(p => v(...p)));
  const geom = new T.TubeGeometry(curve, Math.max(12, points.length * 3), width, 6, false);
  const mesh = new T.Mesh(geom, new T.MeshStandardMaterial({color, metalness, roughness: .4}));
  parent.add(mesh);
}

function relief(parent, outline, color, depth, at, bevel = .025) {
  const shape = new T.Shape();
  outline.forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
  shape.closePath();
  const geom = new T.ExtrudeGeometry(shape, {depth, steps: 1, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2});
  const mesh = new T.Mesh(geom, new T.MeshStandardMaterial({color, metalness: .28, roughness: .35}));
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

function evergreen(parent) {
  const rand = randomSeed(1206);
  const positions = [], colors = [];
  const greens = ["#134d44", "#176655", "#28755f", "#317b66", "#2c8a71", "#47957c"].map(c => new T.Color(c));
  const frost = new T.Color("#c2e4dd");
  function triangle(a, b, c, tint) {
    positions.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
  }
  for (let tier = 0; tier < 15; tier++) {
    const t = tier / 15;
    const y = .86 + 3.76 * t;
    const radius = 1.61 * (1 - t) ** .86;
    const count = Math.round(21 - 12 * t);
    for (let branch = 0; branch < count; branch++) {
      const angle = TAU * branch / count + tier * 2.4 + (rand() - .5) * .15;
      const length = radius * (.88 + rand() * .16);
      const cosine = Math.cos(angle), sine = Math.sin(angle);
      const point = (reach, up, side) => [cosine * reach - sine * side, y + up, sine * reach + cosine * side];
      const tip = point(length, -.12 + t * .06, 0);
      const width = length * .19;
      const root = point(.02, .38 * (1 - t) + .09, 0);
      const mid = point(length * .60, .025, 0);
      for (const sign of [-1, 1]) {
        const flank = point(length * .55, -.09, sign * width);
        triangle(root, mid, flank, greens[(branch + tier) % 4]);
        triangle(mid, tip, flank, greens[1 + (branch % 4)]);
        // Each side spray splits into a fan of tapered needle clusters.
        for (let j = 0; j < 10; j++) {
          const u = .18 + j * .075;
          const spread = width * (1.35 - u) * sign;
          const stem = point(length * u, (1 - u) ** 2 * .32, 0);
          const end = point(length * Math.min(1.08, u + .19), -.075 + rand() * .04, spread);
          const shoulder = point(length * (u + .095), -.005, spread * .65);
          triangle(stem, shoulder, end, greens[1 + Math.floor(rand() * 5)]);
          for (let n = 1; n <= 6; n++) {
            const k = n / 7;
            const base = stem.map((p, i) => p + k * (end[i] - p));
            const needle = point(length * (u + .19 * k + .085), base[1] - y + .025, spread * (k + .31));
            const edge = [base[0] + .013 * cosine, base[1] + .022, base[2] + .013 * sine];
            triangle(base, edge, needle, n > 4 && rand() < .17 ? frost : greens[2 + Math.floor(rand() * 4)]);
          }
        }
      }
    }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  parent.add(new T.Mesh(geom, new T.MeshStandardMaterial({vertexColors: true, side: T.DoubleSide, roughness: .97})));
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
  kit.add("ball", "#d3e4ed", [0,-.07,0], [2.35,.20,1.86]);
  kit.add("tube", "#74523f", [0,.59,0], [.21,1.06,.21]);
  evergreen(tree);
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
  kit.add("tip", "#388573", [0,4.40,0], [.24,.63,.24]);
  const starOutline = Array.from({length:10}, (_,i) => {
    const a = Math.PI/2 + i*Math.PI/5, r = i%2===0 ? .31 : .14;
    return [Math.cos(a)*r,Math.sin(a)*r];
  });
  relief(tree, starOutline, "#ffcf68", .08, [0,4.80,0], .035);
  kit.finish();
  parcel(tree, -.87,1.02,.78,.51,.64,-.24,"#a8344e","#ffd07c");
  parcel(tree, .04,1.28,.50,.32,.48,.19,"#c39adc","#683e84");
  parcel(tree, .89,.81,.69,.63,.58,.31,"#338e89","#f5cf83");
  parcel(tree, 1.39,.19,.45,.34,.42,-.18,"#e7c28a","#ab3d59");
  parcel(tree, -1.25,.30,.46,.69,.45,.18,"#577bab","#dce4fa");
  return {tree, lights};
}

export function buildNicholas() {
  const figure = new T.Group(), kit = parts(figure);
  const blue = "#325c9a", gold = "#f4c270", cream = "#ede8d7", skin = "#e6b592";
  kit.add("robe", blue, [0,.58,0], [.37,.78,.30]);
  kit.add("tube", gold, [0,.22,0], [.37,.053,.30]);
  kit.add("ball", "#b74757", [0,.91,-.10], [.39,.29,.31]);
  kit.add("box", gold, [0,.58,.237], [.08,.62,.11]);
  for (const s of [-1,1]) {
    kit.add("ball", "#423239", [s*.17,.13,.06], [.13,.12,.20]);
    kit.add("ball", blue, [s*.32,.84,.045], [.13,.26,.13], [0,0,s*.52]);
    kit.add("ball", cream, [s*.39,.73,.07], [.127,.092,.125]);
    kit.add("ball", skin, [s*.40,.70,.13], [.083,.10,.085]);
  }
  kit.add("ball", skin, [0,1.22,.055], [.235,.265,.21]);
  kit.add("ball", cream, [0,1.04,.15], [.215,.225,.14]);
  for (let i = 0; i < 11; i++) {
    const a = i * Math.PI / 10;
    kit.add("ball", i%3 ? "#f3efe2" : "#ddd9cc", [.19*Math.cos(a),1.09-.18*Math.sin(a),.245], [.057,.093,.055]);
  }
  for (const s of [-1,1]) {
    kit.add("ball", "#2b3442", [s*.087,1.26,.246], [.024,.023,.019]);
    kit.add("ball", cream, [s*.089,1.30,.245], [.052,.014,.017], [0,0,s*.12]);
    kit.add("ball", cream, [s*.05,1.14,.266], [.073,.035,.046], [0,0,s*.23]);
  }
  kit.add("ball", skin, [0,1.19,.27], [.045,.051,.042]);
  relief(figure, [[-.205,0],[-.23,.13],[0,.43],[.23,.13],[.205,0]], "#aa344b", .18, [0,1.41,-.07], .03);
  kit.add("box", gold, [0,1.47,.13], [.42,.055,.043]);
  kit.add("box", gold, [0,1.62,.137], [.035,.22,.028]);
  kit.add("box", gold, [0,1.65,.14], [.13,.032,.03]);
  kit.add("tube", gold, [.42,.75,.15], [.023,1.19,.023]);
  cord(figure, [[.42,1.32,.15],[.43,1.46,.15],[.53,1.51,.15],[.60,1.43,.15],[.55,1.36,.15],[.51,1.39,.15]], .025, gold);
  kit.add("ball", "#99455b", [-.28,.54,-.22], [.26,.32,.23]);
  kit.add("ball", gold, [-.30,.84,-.22], [.09,.05,.09]);
  for (let i=0;i<6;i++) {
    kit.add("ball", i%2 ? "#d9e7ff" : "#b8cae9", [(i-2.5)*.16,.005+Math.sin(i)*.033,0], [.20,.105,.17]);
  }
  kit.finish();
  return figure;
}
