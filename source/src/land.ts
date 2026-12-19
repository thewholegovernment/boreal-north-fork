import { soil } from "./litter";
import * as T from "three";
import {
  obstacles,
  world,
  V,
  C,
  sin,
  cos,
  exp,
  abs,
  hypot,
  clamp,
  rnd,
} from "./art";
export const river = (z: number) =>
  3 + 2.6 * sin(z * 0.221 + 0.8) + 1.4 * cos(z * 0.39);
export const width = (z: number) =>
  1.7 + 3.85 * exp(-(((z + 10) / 4.8) ** 2)) + 0.32 * sin(z * 0.68);
export const bank = (x: number, z: number) =>
  abs(x - river(z)) - width(z) + 0.15 * sin(3 * x + z) + 0.09 * cos(z * 5 - x);
export const surface = (z: number) => -0.009 * z + 3 * clamp((-z - 15.8) * 2);
export const trails = [
  [
    [-28, 21],
    [-21, 18],
    [-15, 16],
    [-11, 10],
    [-9, 5],
    [-10, 2],
  ],
  [
    [-9, 5],
    [-5, 6],
    [-1, 5],
    [8, 5],
    [13, 3],
    [15, 0],
    [20, -3],
    [27, -3],
  ],
  [
    [-6, 6],
    [-4, 2],
    [-3.5, -3],
    [-7, -8],
    [-7, -13],
    [-9, -17],
    [-15, -14],
    [-19, -9],
    [-20, 0],
    [-15, 5],
    [-9, 5],
  ],
  [
    [14, 2],
    [12, -4],
    [10, -8],
    [11, -13],
    [14, -16],
    [20, -13],
    [21, -7],
    [20, -3],
  ],
  [
    [9, 5],
    [12, 9],
    [15, 14],
    [21, 15],
    [26, 11],
    [26, 5],
    [23, 0],
    [20, -3],
  ],
];
const segments = trails.flatMap((t) =>
  t.slice(1).map(([u, v], i) => [...t[i], u - t[i][0], v - t[i][1]]),
);
export function path(x: number, z: number) {
  let min = 99;
  for (const [a, b, u, v] of segments) {
    let dx = x - a,
      dz = z - b,
      t = clamp((dx * u + dz * v) / (u * u + v * v));
    min = Math.min(min, (dx - u * t) ** 2 + (dz - v * t) ** 2);
  }
  return (
    Math.min(
      Math.sqrt(min) - 0.72 - 0.12 * sin(1.8 * x + z),
      hypot(x + 8, z - 4) - 3.3,
      hypot(x - 19, z + 5) - 3,
    ) +
    0.09 * sin(x * 3 + z * 4) +
    0.08 * sin(x * 6 - z * 8)
  );
}
export function height(x: number, z: number) {
  let b = bank(x, z),
    ridge = 3 * clamp((-z - 15.8) / (0.52 + Math.max(0, b) * 1.8));
  let hill =
    0.43 * sin(0.36 * x + 0.19 * z) +
    0.35 * cos(z * 0.48 - x * 0.21) +
    0.12 * sin(1.19 * x + 0.52 * z) +
    0.06 * cos(1.65 * z - x * 0.8);
  let pad =
    clamp((hypot(x - 5, z - 5) - 5) * 0.5) *
    clamp((hypot(x + 10, z) - 3.6) * 0.33) *
    clamp((hypot(x - 20, z + 6) - 3) * 0.4);
  return (
    -0.009 * z +
    ridge +
    0.055 +
    clamp(b * 0.53) * (0.84 + hill * pad * 0.78) -
    clamp(-b * 0.8) * 1.22 +
    0.04 * sin(4 * x + z) * pad
  );
}
export const pos = (x: number, z: number, h = 0) =>
  new V(x, height(x, z) + h, z);
export function land() {
  const shade = new Float32Array(353 * 353);
  for (const [x, z, w, d] of obstacles) {
    const u = ((x + 47) * 352) / 94,
      v = ((z + 47) * 352) / 94;
    for (let j = Math.floor(v - d * 5 - 6); j < v + d * 5 + 6; j++)
      for (let i = Math.floor(u - w * 5 - 6); i < u + w * 5 + 6; i++) {
        let a = 353 * j + i;
        shade[a] = Math.max(
          shade[a],
          0.73 *
            exp(
              -(
                (Math.max(0, abs(i - u) - w * 3) ** 2 +
                  Math.max(0, abs(j - v) - d * 3) ** 2) /
                11
              ),
            ),
        );
      }
  }
  const g = new T.PlaneGeometry(94, 94, 352, 352).rotateX(-Math.PI / 2),
    p = g.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      z = p.getZ(i),
      b = bank(x, z),
      t = path(x, z),
      a = clamp(
        (sin(x * 0.8 + z) + cos(z * 2 - x * 0.65)) * 0.22 +
          0.5 +
          rnd(-0.17, 0.17),
      );
    const c = new C(0x606139)
      .lerp(new C(0xabb051), a)
      .lerp(new C(0x493929), clamp((t - 1.3) * 0.17))
      .lerp(new C(0xc99961), clamp(0.55 - t * 1.32))
      .lerp(new C(0x635042), clamp(1 - b));
    c.multiplyScalar(rnd(0.83, 1.15) * (1 - shade[i] * 0.86));
    colors.push(c.r, c.g, c.b);
    p.setY(i, height(x, z));
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  // Reuse the continuous surface's normals across culling tile boundaries.
  const index = g.index!,
    material = soil(river, width, path);
  for (let j = 0; j < 352; j += 44)
    for (let i = 0; i < 352; i += 44) {
      const tile = new T.BufferGeometry();
      for (const [key, attr] of Object.entries(g.attributes))
        tile.setAttribute(key, attr);
      const faces: number[] = [];
      for (let row = j; row < j + 44; row++) {
        const first = (row * 352 + i) * 6;
        for (let k = first; k < first + 44 * 6; k++) faces.push(index.getX(k));
      }
      tile.setIndex(faces);
      tile.boundingSphere = new T.Sphere(
        new V(((i + 22) * 94) / 352 - 47, 2, ((j + 22) * 94) / 352 - 47),
        9.5,
      );
      const m = new T.Mesh(tile, material);
      m.receiveShadow = true;
      world.add(m);
    }
}
