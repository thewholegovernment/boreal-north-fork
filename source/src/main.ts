import * as T from "three";
import { world, V, C, clock, Batch, reseed } from "./art";
import { land, pos, height } from "./land";
import { touchMode, layout, touchControls, stage } from "./touch";
const r = new T.WebGLRenderer({ antialias: !touchMode });
stage.appendChild(r.domElement);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
r.shadowMap.autoUpdate = false;
r.shadowMap.needsUpdate = true;
const camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 145);
let size = 18;
function resize() {
  layout();
  const w = stage.clientWidth,
    h = stage.clientHeight;
  let a = w / h;
  r.setSize(w, h);
  camera.left = -(camera.right = (size * a) / 2);
  camera.bottom = -(camera.top = size / 2);
  camera.updateProjectionMatrix();
}
onresize = () => {
  resize();
  resolution(fast);
};
resize();
const sky = new T.HemisphereLight(0xc2dbff, 0xb1b0d2, 1.59),
  sun = new T.DirectionalLight(0xffe0ad, 3.75);
sun.position.set(-17, 37, 34);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -45,
  right: 45,
  top: 45,
  bottom: -45,
  near: 1,
  far: 108,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.035;
sun.shadow.bias = -0.00017;
world.add(sky, sun);
world.background = new C(0xc5c9b0);
world.fog = new T.Fog(0xd4dacb, 47, 88);

import { home, grove, tools } from "./home";
import { water, cascade, riverDetail } from "./water";
import { valley, mill } from "./valley";
// Isolate generator streams at the original scene’s checkpoints.
reseed(1086165681);
home();
reseed(1837837836);
grove();
reseed(1843069068);
tools();
reseed(-1806314566);
water();
reseed(-1831106312);
valley();
reseed(1741795132);
mill();
reseed(-1157941638);
land();
import { floor, understory } from "./floor";
reseed(-404483268);
floor();
reseed(2003896280);
cascade();
reseed(-101148373);
understory();
import { hero, keys, walk, traveler, ground, pass } from "./walk";
import { air, breeze } from "./air";
import { extras, grassDetail } from "./floor";
import { glow } from "./home";
import { batchTrees, cull, perimeter, treeDetail } from "./forest";
reseed(-927481377);
traveler();
reseed(-537213606);
air();
reseed(1162777482);
perimeter();
batchTrees();
const target = pos(-8, 4, 1.25);
const review = new URLSearchParams(location.search).has("review"),
  stats = document.querySelector("pre")!;
let last = 0,
  elapsed = 0,
  night = false,
  fast = false,
  count = 0,
  since = 0;
function evening(dusk: boolean) {
  night = dusk;
  sky.color.set(dusk ? 0x799bcf : 0xc2dbff);
  sky.groundColor.set(dusk ? 0x6d73a4 : 0xb1b0d2);
  sky.intensity = dusk ? 1.36 : 1.59;
  sun.color.set(dusk ? 0xff9961 : 0xffe0ad);
  sun.intensity = dusk ? 0.64 : 3.75;
  world.fog!.color.set(dusk ? 0x53749a : 0xcbd1c0);
  glow.color.set(dusk ? 0xffbe50 : 0xe2b87c);
}
function tick(time: number) {
  const dt = Math.min(0.055, (time - last) * 0.001);
  last = time;
  elapsed += dt;
  clock.value = elapsed;
  walk(dt, elapsed);
  breeze(elapsed, night);
  target.lerp(
    hero.position.clone().add(new V(0, 1.25, 0)),
    review ? 1 : 1 - Math.exp(-dt * 6.6),
  );
  camera.position
    .copy(target)
    .add(new V(0.51, 1.05, 1).normalize().multiplyScalar(51));
  camera.lookAt(target);
  cull(camera, r.shadowMap.needsUpdate);
  r.render(world, camera);
  count++;
  if (time - since > 650) {
    stats.textContent =
      (fast ? "Performance" : "High") +
      "   " +
      ((count * 1000) / (time - since)).toFixed(1) +
      " FPS  ·  " +
      r.info.render.calls +
      " calls  ·  " +
      r.info.render.triangles.toLocaleString() +
      " triangles";
    since = time;
    count = 0;
  }
  if (!review) requestAnimationFrame(tick);
}
function quality(low: boolean) {
  fast = low;
  treeDetail(low);
  riverDetail(low);
  grassDetail(low);
  extras.visible = !low;
  resolution(low);
  const n = low ? 1024 : 3072;
  sun.shadow.mapSize.set(n, n);
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  r.shadowMap.needsUpdate = true;
}
function zoom(d: number) {
  size = Math.max(12, Math.min(24, size + d));
  resize();
}
onwheel = (e) => zoom(Math.sign(e.deltaY));
onkeydown = (e) => {
  if (e.repeat) return;
  if (e.code === "KeyT") evening(!night);
  if (e.code === "KeyP") quality(!fast);
  if (e.code === "KeyF") stats.hidden = !stats.hidden;
  if (e.code === "Equal") zoom(-1);
  if (e.code === "Minus") zoom(1);
};
touchControls(
  () => {
    resize();
    resolution(fast);
  },
  () => evening(!night),
  zoom,
);
quality(touchMode || new URLSearchParams(location.search).has("performance"));
evening(false);
tick(0);
const views: Record<string, number[]> = {
  cabin: [-8, 4],
  forest: [-19.2, 17],
  stream: [5.45, 11.5],
  falls: [6.2, -10],
  bridge: [5, 5],
  ruin: [20, -1.8],
  dusk: [-7.6, 5.67],
  trail: [-10.5, 5.6],
  ridge: [17, 14],
  pond: [-4.6, -6],
};
if (review)
  Object.assign(window, {
    renderer: r,
    pass,
    views,
    hero,
    walk,
    ground,
    keys,
    view(key: string, at = 2.32) {
      const [x, z] = views[key];
      if (!pass(x, z)) console.error("blocked", key);
      hero.position.set(x, ground(x, z), z);
      evening(key == "dusk");
      elapsed = at;
      tick(last + 17);
      return [r.info.render.calls, r.info.render.triangles];
    },
  });

function resolution(low: boolean) {
  r.setPixelRatio(
    Math.min(
      devicePixelRatio,
      low ? (touchMode ? 1.16 : 0.74) : 1.5,
      Math.sqrt((low ? 840000 : 2500000) / (innerWidth * innerHeight)),
    ),
  );
}
