import * as T from "three";
import {buildTree, buildNicholas} from "./model.js";

function pointTexture() {
  const image = document.createElement("canvas");
  image.width = image.height = 32;
  const ctx = image.getContext("2d");
  const gradient = ctx.createRadialGradient(16,16,0,16,16,16);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(.18, "rgba(255,255,255,.97)");
  gradient.addColorStop(.42, "rgba(255,255,255,.38)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,32,32);
  return new T.CanvasTexture(image);
}

export function mountWinterScene(canvas, onFailure) {
  const renderer = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: "low-power"});
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4,4,3,-3,.1,40);
  const {tree, lights} = buildTree();
  const figure = buildNicholas();
  figure.scale.setScalar(.79);
  scene.add(tree, figure, new T.HemisphereLight(0xe2f5ff,0xa4acc0,1.72));
  const moon = new T.DirectionalLight(0xc6e9ff,2.25);
  moon.position.set(-4,7,5);
  const rim = new T.DirectionalLight(0xffdd9f,2.0);
  rim.position.set(4,4,-2);
  scene.add(moon,rim);

  const sprite = pointTexture();
  function points(coords, color, size, opacity) {
    const geom = new T.BufferGeometry();
    geom.setAttribute("position",new T.Float32BufferAttribute(coords,3));
    const cloud = new T.Points(geom,new T.PointsMaterial({color,size,map:sprite,opacity,transparent:true,depthWrite:false}));
    scene.add(cloud);
    return cloud;
  }
  points(lights.flat(),0xffdc86,.15,.85);
  const flakes = [];
  for (let i=0;i<86;i++) flakes.push(Math.sin(i*19.63)*3.5, (i*.473)%5.6, Math.cos(i*28.92)*2.4);
  const snow = points(flakes,0xe5f7ff,.038,.8);
  let running = false, visible = true, elapsed = 0, yaw = .05, frame = 0, previous = 0;

  function paint() {
    const angle = -.96 + elapsed*.35;
    figure.position.set(2.32*Math.sin(angle), 2.04+.27*Math.sin(angle*2+.1), 1.95*Math.cos(angle));
    figure.rotation.set(.03*Math.sin(angle), .35 + .69*Math.cos(angle), -.12*Math.cos(angle));
    const coords = snow.geometry.attributes.position;
    for (let i=0;i<coords.count;i++) {
      coords.setXY(i, flakes[3*i] + .10*Math.sin(i+elapsed*.45), (flakes[3*i+1] + 56 - (elapsed*.22)%5.6)%5.6-.1);
    }
    coords.needsUpdate = true;
    camera.position.set(10*Math.sin(yaw),4.15,10*Math.cos(yaw));
    camera.lookAt(0,2.44,0);
    renderer.render(scene,camera);
  }
  function resize() {
    const {width,height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width,height,false);
    const aspect = width/height;
    const halfHeight = Math.max(2.90, 2.96/aspect);
    camera.left = -halfHeight*aspect;
    camera.right = halfHeight*aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    paint();
  }
  function tick(time) {
    frame=0;
    if (!running || !visible || document.hidden) return;
    if (!previous || time-previous >= 32) {
      if (previous) elapsed += Math.min(.09,(time-previous)/1000);
      previous = time;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    previous = 0;
    frame = running && visible && !document.hidden ? requestAnimationFrame(tick) : 0;
  }
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  visibilityObserver.observe(canvas);
  document.addEventListener("visibilitychange",schedule);
  canvas.addEventListener("webglcontextlost",onFailure);
  resize();
  return {
    play(value) { running=value; schedule(); },
    turn(direction) { yaw += direction*Math.PI/8; paint(); },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange",schedule);
      canvas.removeEventListener("webglcontextlost",onFailure);
      const geometries = new Set(), materials = new Set();
      scene.traverse(obj => {
        if (obj.geometry) geometries.add(obj.geometry);
        if (obj.material) materials.add(obj.material);
        if (obj.isInstancedMesh) obj.dispose();
      });
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      sprite.dispose();
      renderer.dispose();
    },
  };
}
