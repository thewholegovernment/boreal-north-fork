import { Batch, V, C, cos, sin, tau, rnd, block } from "./art";
import { height } from "./land";
export function stone(
  batch: Batch,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color = 0x797976,
  moss = false,
) {
  const n = 8,
    a = rnd(0, tau),
    skew = rnd(-0.24, 0.25),
    tilt = rnd(-0.23, 0.18);
  const ring = Array.from({ length: n }, (_, i) => {
    let t = a + (i * tau) / n + rnd(-0.19, 0.19);
    return new V(
      cos(t) * rnd(0.74, 1.19),
      rnd(-0.09, 0.09),
      sin(t) * rnd(0.74, 1.19),
    );
  });
  const layers = [
    [-0.5, 0.68],
    [-0.27, 1],
    [0.29, 0.92],
    [0.48, 0.52],
  ].map(([v, r]) =>
    ring.map(
      (p) =>
        new V(
          x + (p.x * r + v * skew) * w * 0.5,
          y + (p.y + v + tilt * p.z) * h,
          z + p.z * r * d * 0.5,
        ),
    ),
  );
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        c = new C(
          moss && k > 1 && (k === 3 || rnd() < 0.39) ? 0x828643 : color,
        ).multiplyScalar(rnd(0.74, 1.16) * (0.58 + k * 0.16));
      const l = layers[k],
        m = layers[k + 1];
      if (k < 3) {
        batch.tri(l[i], m[i], l[j], c);
        batch.tri(m[i], m[j], l[j], c);
      } else batch.tri(l[i], new V(x, y + 0.51 * h, z), l[j], c);
    }
}
export function rocks(list: number[][]) {
  const b = new Batch();
  for (let [x, z, w, h, d] of list) {
    stone(b, x, height(x, z) + h * 0.15, z, w, h, d, 0x777674, true);
    block(x, z, w * 0.41, d * 0.41);
  }
  b.mesh();
}
