import { granite } from "./weathering";
import { separate } from "./art";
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
  const n = w < 0.44 ? 5 : 8,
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
  // Broad shoulders, a sheared crown and a recessed joint along the grain.
  const big = batch.material === granite && w > 1;
  const layers = (
    big
      ? [
          [-0.69, 0.84],
          [-0.22, 1.04],
          [0.02, 1],
          [0.052, 0.89],
          [0.083, 0.98],
          [0.29, 0.89],
          [0.436, 0.72],
          [0.51, 0.37],
        ]
      : [
          [-0.5, 0.68],
          [-0.27, 1],
          [0.29, 0.92],
          [0.48, 0.52],
        ]
  ).map(([v, r]) =>
    ring.map((p, i) => {
      const wear = big ? sin(i * 25.84 + x + v * 9) : 0;
      const radius = r * (1 + 0.069 * wear);
      return new V(
        x + (p.x * radius + v * skew * (big ? 1.55 : 1)) * w * 0.5,
        y + (p.y * 0.67 + v + wear * 0.048 + tilt * p.z) * h,
        z + p.z * radius * d * 0.5,
      );
    }),
  );
  // Keep the joint sharp. Blend the normal on the exposed shoulders
  // toward the local ellipsoid so the moss crosses adjoining facets.
  const first = batch.p.length / 3;
  for (let k = 0; k < layers.length; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        c = new C(moss && !big ? 0x777768 : color).multiplyScalar(
          rnd(0.88, 1.09) * (0.58 + (k * 0.51) / (layers.length - 1)),
        );
      const l = layers[k],
        m = layers[k + 1];
      if (k < layers.length - 1) {
        batch.tri(l[i], m[i], l[j], c);
        batch.tri(m[i], m[j], l[j], c);
      } else batch.tri(l[i], new V(x, y + 0.51 * h, z), l[j], c);
    }
  if (big) {
    const center = new V(x, y, z);
    const axis = new V(1 / (w * w), 1 / (h * h), 1 / (d * d));
    const last = batch.p.length / 3;
    const normal = new V(),
      radial = new V();
    batch.finish.push((geo) => {
      const { normal: n, position: p } = geo.attributes;
      for (let i = first; i < last; i++) {
        radial.fromBufferAttribute(p, i).sub(center).multiply(axis);
        if (Math.abs(radial.y * h - 0.054) < 0.065) continue;
        normal
          .fromBufferAttribute(n, i)
          .lerp(radial.normalize(), 0.41)
          .normalize();
        n.setXYZ(i, normal.x, normal.y, normal.z);
      }
    });
  }
}
export function rocks(list: number[][]) {
  const b = new Batch(granite);
  for (let [x, z, w, h, d] of list) {
    stone(b, x, height(x, z) + h * 0.15, z, w, h, d, 0x777674, true);
    separate(Math.floor(x * 1839 + z * 87), () => {
      for (let i = 0; i < 12; i++) {
        const t = rnd(0, tau),
          u = x + cos(t) * w * rnd(0.34, 0.61),
          v = z + sin(t) * d * rnd(0.34, 0.61),
          size = w * rnd(0.036, 0.19);
        stone(
          b,
          u,
          height(u, v) + size * 0.04,
          v,
          size * 1.2,
          size * 0.71,
          size,
          0x807b70,
        );
      }
    });
    block(x, z, w * 0.41, d * 0.41);
  }
  b.mesh();
}
