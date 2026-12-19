import * as T from "three";
export const V = T.Vector3,
  C = T.Color,
  world = new T.Scene(),
  clock = { value: 0 };
export type P = T.Vector3;
let seed = 51731;
export function rnd(a = 0, b = 1) {
  seed = (Math.imul(1664525, seed) + 1013904223) | 0;
  return a + ((b - a) * (seed >>> 0)) / 4294967296;
}
export const { sin, cos, PI, exp, abs, hypot } = Math,
  tau = 2 * PI;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export function paper(wood = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ededed";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 43000; i++) {
    let x = rnd(0, 512),
      y = rnd(0, 512),
      s = i < 400 ? 24 : i < 3000 ? 7 : 1.5;
    ctx.fillStyle = i % 2 ? "#342523" : "white";
    ctx.globalAlpha = rnd(0.025, 0.18);
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      s * rnd(0.6, wood ? 12 : 2),
      s * rnd(0.2, wood ? 0.32 : 0.8),
      wood ? rnd(-0.032, 0.032) : rnd(0, PI),
      0,
      tau,
    );
    ctx.fill();
  }
  if (wood)
    separate(413, () => {
      // Drag the grain around knots. Broken dark lines suggest hewn fibres.
      for (let i = 0; i < 315; i++) {
        const y = rnd(0, 512),
          x = rnd(-90, 474);
        ctx.strokeStyle = i % 5 ? "#351e10" : "#fffbe6";
        ctx.globalAlpha = rnd(0.12, 0.49);
        ctx.lineWidth = rnd(0.61, 2.9);
        ctx.beginPath();
        for (let j = 0; j < 32; j++) {
          const u = x + j * 5;
          ctx.lineTo(
            u,
            y +
              Math.sin(0.058 * u + y * 0.06) * 2 +
              18 * Math.exp(-(((u - 273) / 67) ** 2 + ((y - 198) / 38) ** 2)),
          );
        }
        ctx.stroke();
      }
      for (let i = 1; i <= 5; i++) {
        ctx.beginPath();
        ctx.ellipse(267, 193, i * 6, i * 2.34, 0.08, 0, tau);
        ctx.strokeStyle = "#503220";
        ctx.globalAlpha = 0.6;
        ctx.stroke();
      }
    });
  let map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 1;
  return map;
}
export function paint(map: T.Texture | null = null) {
  return new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map,
  });
}
export const rough = paint(paper()),
  timber = paint(paper(true)),
  plain = paint();
export class Batch {
  finish: ((geo: T.BufferGeometry) => void)[] = [];
  p: number[] = [];
  c: number[] = [];
  uv: number[] = [];
  constructor(public material: T.Material = rough) {}
  tri(a: P, b: P, c: P, color: T.Color, uv?: number[]) {
    for (const v of [a, b, c]) {
      this.p.push(v.x, v.y, v.z);
      this.c.push(color.r, color.g, color.b);
      if (!uv)
        this.uv.push((v.x + v.z * 0.83) * 0.39, (v.y + v.z * 0.24) * 0.69);
    }
    if (uv) this.uv.push(...uv);
  }
  quad(a: P, b: P, c: P, d: P, color: T.Color) {
    this.tri(a, b, c, color, [0, 0, 1, 0, 1, 1]);
    this.tri(a, c, d, color, [0, 0, 1, 1, 0, 1]);
  }
  mesh(parent: T.Object3D = world, shadow = true) {
    const geo = new T.BufferGeometry();
    for (const [k, arr, n] of [
      ["position", this.p, 3],
      ["color", this.c, 3],
      ["uv", this.uv, 2],
    ] as const)
      geo.setAttribute(k, new T.Float32BufferAttribute(arr, n));
    geo.computeVertexNormals();
    for (const refine of this.finish) refine(geo);
    const mesh = new T.Mesh(geo, this.material);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  beam(a: P, b: P, r: number, end: number, col: number, n = 7, cap = col) {
    let axis = b.clone().sub(a).normalize(),
      u = axis
        .clone()
        .cross(abs(axis.y) < 0.95 ? new V(0, 1, 0) : new V(1, 0, 0))
        .normalize(),
      v = axis.clone().cross(u);
    const ring = (p: P, i: number, w: number) =>
      p
        .clone()
        .addScaledVector(u, w * cos((i * tau) / n))
        .addScaledVector(v, w * sin((i * tau) / n));
    for (let i = 0; i < n; i++) {
      let j = i + 1,
        A = ring(a, i, r),
        B = ring(a, j, r),
        D = ring(b, i, end),
        E = ring(b, j, end);
      let color = new C(col).multiplyScalar(rnd(0.83, 1.12));
      this.tri(A, B, E, color, [0, 0, 0, 0.2, 1, 0.2]);
      this.tri(A, E, D, color, [0, 0, 1, 0.2, 1, 0]);
      this.tri(b, D, E, new C(cap));
      this.tri(a, B, A, new C(cap));
    }
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const rot = new T.Euler(rx, ry, rz, "YXZ");
    const p = Array.from({ length: 8 }, (_, i) =>
      new V((i & 1 ? w : -w) / 2, (i & 2 ? h : -h) / 2, (i & 4 ? d : -d) / 2)
        .applyEuler(rot)
        .add(new V(x, y, z)),
    );
    for (const [a, b, c, e] of [
      [4, 5, 7, 6],
      [1, 0, 2, 3],
      [0, 4, 6, 2],
      [5, 1, 3, 7],
      [2, 6, 7, 3],
      [0, 1, 5, 4],
    ])
      this.quad(
        p[a],
        p[b],
        p[c],
        p[e],
        new C(col).multiplyScalar(rnd(0.89, 1.05)),
      );
  }
}
export const bases: { x: number; z: number; s: number; broad: boolean }[] = [];
export const obstacles: number[][] = [];
export function block(x: number, z: number, r: number, d = r) {
  obstacles.push([x, z, r, d]);
}

export function reseed(value: number) {
  seed = value;
}
export function separate(value: number, build: () => void) {
  const previous = seed;
  seed = value;
  try {
    build();
  } finally {
    seed = previous;
  }
}
