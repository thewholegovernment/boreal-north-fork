import * as T from "three";
import {
  world,
  bases,
  timber,
  V,
  P,
  C,
  cos,
  sin,
  tau,
  rnd,
  Batch,
  block,
  paint,
  clock,
  clamp,
} from "./art";
import { pos } from "./land";
export const focus = { value: new V() };
// Paint one bough along the V axis. Needles fork off sprays, leaves overlap in loose pairs.
function spray(leaf: boolean) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const g = cv.getContext("2d")!;
  g.lineCap = "round";
  function stroke(
    x: number,
    y: number,
    u: number,
    v: number,
    w: number,
    l: number,
  ) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.lineWidth = w;
    g.strokeStyle = "hsl(55 16% " + l + "%)";
    g.stroke();
  }
  function twig(
    x: number,
    y: number,
    angle: number,
    len: number,
    depth: number,
  ) {
    const u = x + len * sin(angle),
      v = y - len * cos(angle);
    stroke(x, y, u, v, depth * 3 + 1, 36);
    const count = depth ? (depth == 2 ? 17 : 8) : leaf ? 7 : 17;
    for (let i = 0; i < count; i++) {
      let t = (i + rnd(0.15, 0.95)) / count,
        xx = x + (u - x) * t,
        yy = y + (v - y) * t,
        a = angle + (i % 2 ? 1 : -1) * rnd(0.38, 1.23);
      if (depth)
        twig(
          xx,
          yy,
          a,
          (depth == 2 ? 156 : 64) * (1 - 0.57 * t) * rnd(0.55, 1.25),
          depth - 1,
        );
      else {
        let l = rnd(0.46, 1) * (leaf ? 22 : 25);
        stroke(
          xx,
          yy,
          xx + sin(a) * l,
          yy - cos(a) * l,
          leaf ? rnd(7, 16) : rnd(1.7, 4.2),
          rnd(51, 95) + t * 6,
        );
      }
    }
  }
  twig(255, 505, 0, 437, 2);
  const map = new T.CanvasTexture(cv);
  map.colorSpace = T.SRGBColorSpace;
  const m = paint(map);
  m.alphaTest = 0.4;
  return m;
}
export function motion(m: T.MeshLambertMaterial, sway: number, cut = true) {
  m.customProgramCacheKey = () => sway + ":" + cut;
  m.onBeforeCompile = (s) => {
    s.uniforms.t = clock;
    s.uniforms.hero = focus;
    s.vertexShader =
      "uniform float t; varying vec3 wp;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 vec4 local=vec4(position,1.);
 #ifdef USE_INSTANCING
 local=instanceMatrix*local;
 #endif
 wp=(modelMatrix*local).xyz;
 float gust=.13+.87*smoothstep(-.6,.84,sin(t*.51-wp.x*.24-wp.z*.063));
 float sway=${sway.toFixed(3)}*uv.y*gust*(.52+sin(t*1.43-wp.x*.59-wp.z*.38)+.35*sin(t*2.5+wp.z+wp.y));
 #ifdef USE_INSTANCING
 transformed.xz+=sway*normalize(vec2(instanceMatrix[0].x,instanceMatrix[2].x));
 #else
 transformed.x+=sway;
 #endif`,
      );
    if (cut)
      s.fragmentShader =
        "varying vec3 wp;uniform vec3 hero;\n" +
        s.fragmentShader.replace(
          "#include <alphatest_fragment>",
          `#include <alphatest_fragment>
 vec3 q=wp-hero;
 vec3 f=normalize(vec3(.51,1.05,1.));
 float radius=length(q-f*dot(f,q));
 if(dot(q,f)>1.1&&radius<2.28&&smoothstep(1.13,2.28,radius)<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;`,
        );
  };
  return m;
}
const needles = motion(spray(false), 0.085),
  leaves = motion(spray(true), 0.12);
const trunk = motion(paint(timber.map), 0);
type Species = "fir" | "pine" | "birch" | "maple" | "snag" | "young";
const pool = new Map<string, T.Group>();
function grow(type: Species) {
  const tree = new T.Group(),
    wood = new Batch(trunk),
    broad = type == "maple" || type == "birch",
    crown = new Batch(broad ? leaves : needles);
  const pine = type == "pine",
    white = type == "birch",
    dead = type == "snag",
    young = type == "young";
  const H = pine ? 11.6 : white ? 7.4 : dead ? 7 : young ? 4 : 8.6,
    R = H * (white ? 0.014 : 0.023);
  const bark = white ? 0xdad5b8 : dead ? 0x776459 : 0x473026;
  const lean = rnd(-0.65, 0.65),
    at = (t: number) =>
      new V(lean * t * t + sin(6 * t) * R, t * H, 0.23 * sin(4 * t));
  for (let i = 0; i < 10; i++) {
    let t = i / 10;
    wood.beam(
      at(t),
      at(t + 0.101),
      R * (i ? 1 - t : 1.44),
      R * (0.91 - t),
      bark,
      8,
    );
    let a = i * 2.4 + sin(i * 19 + lean) * 0.35;
    wood.beam(
      at(0.065),
      new V(cos(a) * R * (3 + cos(a)), -0.15, sin(a) * R * (3 + sin(a))),
      R * 0.61,
      0.018,
      bark,
      5,
    );
    if (white)
      for (let j = 0; j < 4; j++) {
        const u = t + rnd(0, 0.09);
        wood.beam(
          at(u),
          at(u + 0.006),
          R * (1.06 - u),
          R * (1.01 - u),
          0x544639,
          6,
        );
      }
  }
  const trunkVertices = wood.p.length / 3;
  const base = new C(
    white
      ? 0xdda745
      : broad
        ? 0xc26526
        : pine
          ? 0x43755a
          : young
            ? 0x709342
            : 0x34695a,
  );
  const N = dead ? 14 : broad ? 23 : pine ? 39 : young ? 29 : 55;
  for (let i = 0; i < N; i++) {
    let k = i / N,
      t = dead
        ? 0.25 + 0.7 * k
        : broad
          ? 0.27 + 0.69 * k
          : pine
            ? 0.42 + 0.565 * k
            : 0.11 + 0.88 * k;
    let a = i * 2.399 + rnd(-0.34, 0.34),
      drift = sin(i * 7.16 + lean * 17),
      angle = broad ? a + drift * 0.96 + sin(i * 4.2) * 0.53 : a,
      dir = new V(cos(angle), 0, sin(angle)),
      side = new V(-sin(angle), 0, cos(angle));
    let length =
      H *
      (broad ? 0.26 : pine ? 0.205 : 0.245) *
      Math.pow(1 - k, 0.54) *
      rnd(0.56, 1.24);
    if (broad) length *= 1 + 0.23 * drift + 0.14 * cos(angle + lean);
    const root = at(t),
      elbow = root.clone().addScaledVector(dir, length * 0.54);
    elbow.y += length * (broad ? 0.53 : pine ? 0.01 : -0.16);
    const tip = elbow.clone().addScaledVector(dir, length * 0.46);
    tip.y += length * rnd(broad ? 0.4 : 0, broad ? 1 : 0.32);
    if (broad) {
      tip.addScaledVector(side, length * 0.43 * sin(i + lean));
      tip.y += 0.37 * drift;
    }
    wood.beam(root, elbow, R * 0.28 * (1 - k * 0.8), 0.028, bark, 5);
    wood.beam(elbow, tip, 0.034, 0.008, bark, 4);
    if (dead) continue;
    for (let j = 0; j < (broad ? 14 : pine ? 8 : 5); j++) {
      let s = j % 2 ? 1 : -1,
        start = elbow.clone().lerp(tip, rnd(0, 1));
      if (!broad) start.lerp(root, rnd(0.04, 0.7));
      let reach = broad ? rnd(0.89, 1.9) : length * rnd(0.34, 0.72) + H * 0.038;
      let axis = dir
        .clone()
        .multiplyScalar(rnd(0.36, 1))
        .addScaledVector(side, s * rnd(0.12, 0.95));
      axis.y = broad ? rnd(-0.64, 1.5) : rnd(-0.6, 0.42);
      if (broad) {
        axis.addScaledVector(dir, -0.47 + 0.31 * drift);
        axis.y += 0.23;
        reach *= 0.94 + 0.14 * sin(i * 4.19 + lean);
      }
      axis.normalize();
      const across = axis
        .clone()
        .cross(new V(0, 1, 0))
        .normalize()
        .multiplyScalar(reach * rnd(0.31, 0.57));
      across.y = rnd(-0.3, 0.3) * reach;
      const end = start.clone().addScaledVector(axis, reach);
      if (broad && j % 3 == 0) wood.beam(start, end, 0.027, 0.008, bark, 4);
      const color = base
        .clone()
        .lerp(new C(broad ? 0xffda62 : 0xaac460), rnd(0, 0.23) * k)
        .multiplyScalar((0.61 + k * 0.78) * rnd(0.71, 1.38));
      if (broad) {
        color.multiplyScalar(1 + 0.086 * drift);
        if ((drift < -0.77 && j % 3 === 2) || (i === 2 && lean < 0)) continue;
      } else if ((pine || !young) && k < 0.22 && drift < -0.57) continue;
      crown.quad(
        start.clone().sub(across),
        start.clone().add(across),
        end.clone().add(across),
        end.clone().sub(across),
        color,
      );
    }
  }
  wood.mesh(tree).geometry.userData.stemLength = dead
    ? wood.p.length / 3
    : trunkVertices;
  if (!dead) crown.mesh(tree);
  return tree;
}
export function stand(type: Species, points: number[][]) {
  points.forEach(([x, z, s = 1], i) => {
    const key = type + (i % 3);
    if (!pool.has(key)) pool.set(key, grow(type));
    const tree = pool.get(key)!.clone();
    bases.push({ x, z, s, broad: type === "maple" || type === "birch" });
    tree.position.copy(pos(x, z, -0.08));
    tree.rotation.y = rnd(0, tau);
    tree.scale.setScalar(s);
    for (const item of tree.children) {
      const mesh = item as T.Mesh;
      if (!stands.has(mesh.geometry))
        stands.set(mesh.geometry, { mesh, trees: [] });
      stands.get(mesh.geometry)!.trees.push(tree);
    }
    block(x, z, (type == "young" ? 0.12 : 0.25) * s);
  });
}

// Draw each shared tree model in one call per material. Keep the full set
// for the cached sun shadow, then compact the visible list each frame.
const stands = new Map<T.BufferGeometry, { mesh: T.Mesh; trees: T.Group[] }>();
const groups: { mesh: T.InstancedMesh; trees: T.Group[]; sphere: T.Sphere }[] =
  [];
const switches: ((low: boolean) => void)[] = [];
export function treeDetail(low: boolean) {
  for (const update of switches) update(low);
}
export function batchTrees() {
  for (const { mesh, trees } of stands.values()) {
    const inst = new T.InstancedMesh(
      mesh.geometry,
      mesh.material,
      trees.length,
    );
    // The lower profile draws the same crowns. Drop small twigs and end caps
    // inside the boughs, retaining the roots, bole and bare snag branches.
    const stem = mesh.geometry.userData.stemLength;
    if (stem) {
      const index: number[] = [];
      for (let i = 0; i < stem; i += 12)
        index.push(i, i + 1, i + 2, i + 3, i + 4, i + 5);
      const lean = new T.BufferGeometry();
      for (const [k, attr] of Object.entries(mesh.geometry.attributes))
        lean.setAttribute(k, attr);
      lean.setIndex(index.slice());
      // Branch cylinder ends are buried in joints or thinner than a pixel.
      for (let i = stem; i < mesh.geometry.attributes.position.count; i += 12)
        index.push(i, i + 1, i + 2, i + 3, i + 4, i + 5);
      mesh.geometry.setIndex(index);
      switches.push((low) => {
        inst.geometry = low ? lean : mesh.geometry;
      });
    }
    inst.castShadow = inst.receiveShadow = true;
    inst.frustumCulled = false;
    trees.forEach((t, i) => {
      t.updateMatrix();
      inst.setMatrixAt(i, t.matrix);
    });
    mesh.geometry.computeBoundingSphere();
    groups.push({ mesh: inst, trees, sphere: mesh.geometry.boundingSphere! });
    world.add(inst);
  }
}
const frustum = new T.Frustum(),
  matrix = new T.Matrix4(),
  bounds = new T.Sphere();
export function cull(camera: T.Camera, all: boolean) {
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  for (const { mesh, trees, sphere } of groups) {
    let n = 0;
    for (const tree of trees) {
      if (
        all ||
        frustum.intersectsSphere(bounds.copy(sphere).applyMatrix4(tree.matrix))
      )
        mesh.setMatrixAt(n++, tree.matrix);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }
}
export function perimeter() {
  stand("pine", [
    [-34, 12],
    [-32, 17],
    [-36, 20],
    [-31, 24],
    [-26, 26],
    [-23, 31],
    [-19, 34],
    [-12, 34],
    [-4, 34],
    [9, 34],
    [20, 35],
    [32, 29],
    [34, 23],
    [34, 3],
    [36, -9],
    [27, -22],
    [17, -26],
    [-7, -27],
    [-21, -25],
    [-32, -20],
  ]);
  stand("fir", [
    [-36, 10],
    [-37, 14],
    [-34, 15],
    [-38, 19],
    [-34, 22],
    [-30, 27],
    [-28, 28],
    [-27, 30],
    [-23, 34],
    [-16, 33],
    [-10, 34],
    [-6, 33],
    [3, 34],
    [12, 36],
    [25, 32],
    [28, 29],
    [30, 27],
    [34, 24],
    [35, 20],
    [37, 17],
    [35, 9],
    [35, 7],
    [35, -4],
    [34, -14],
    [29, -21],
    [21, -25],
    [14, -24],
    [8, -26],
    [3, -27],
    [-5, -25],
    [-12, -24],
    [-17, -26],
    [-25, -24],
    [-30, -18],
    [-37, -5],
    [-35, 3],
  ]);
}
