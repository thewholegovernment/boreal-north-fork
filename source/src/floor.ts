import * as T from "three";
import {
  world,
  bases,
  V,
  C,
  cos,
  sin,
  tau,
  rnd,
  Batch,
  paint,
  clamp,
} from "./art";
import { pos, bank, path } from "./land";
import { motion } from "./forest";
export const extras = new T.Group();
const patches: T.BufferGeometry[] = [];
export function grassDetail(low: boolean) {
  for (const patch of patches)
    patch.setIndex(low ? patch.userData.sparse : null);
}
export function floor() {
  world.add(extras);
  const grass = motion(paint(), 0.034, false);
  grass.emissive.set(0x130f06);
  for (let i = -4; i < 4; i++)
    for (let j = -4; j < 4; j++) {
      const g = new Batch(grass),
        l = new Batch();
      for (let n = 0; n < 820; n++) {
        let x = (i + rnd()) * 10,
          z = (j + rnd()) * 10,
          t = path(x, z),
          b = bank(x, z);
        if (b < -0.12) continue;
        let p = pos(x, z, 0.036);
        let patch =
          0.52 +
          0.23 * sin(2 * x + z) +
          0.22 * cos(3 * z - x) +
          0.18 * sin(4 * x - 2 * z);
        let a = rnd(0, tau),
          w = rnd(0.02, 0.098);
        if (rnd() < 0.52 + clamp(-t) * 0.18) {
          let u = new V(w * cos(a), 0.016, w * sin(a)),
            v = new V(-u.z * 0.64, 0.026, u.x * 0.64);
          l.quad(
            p.clone().sub(u),
            p.clone().add(v),
            p.clone().add(u),
            p.clone().sub(v),
            new C(
              [0x805131, 0x9f7144, 0xd89030, 0xe6b347, 0x604331, 0xcda47b][
                n % 6
              ],
            ),
          );
        }
        if (t < -0.12 || rnd() > patch * clamp(t + 0.33)) continue;
        // Bent ribbons share a dark foot. Pressed patches lean with the trail.
        if (Math.hypot(x + 6, z - 4.3) < 1.52) continue;
        const flattened = clamp(0.5 * cos(x * 1.3 + z * 0.72) + 0.4 - t * 0.19);
        const damp = b < 0.48,
          dry = clamp(
            0.42 +
              0.32 * sin(0.91 * x - z) +
              rnd(-0.19, 0.21) -
              (damp ? 0.38 : 0),
          );
        if (t > 2.4 && patch < 0.62) continue;
        const h = rnd(0.21, 0.48) * (0.57 + patch * 0.64) * (damp ? 1.54 : 1);
        const base = new C(0x798a43)
          .lerp(new C(0xc6a45b), dry)
          .multiplyScalar(rnd(0.61, 1.03));
        for (let k = 0; k < 4; k++) {
          a += rnd(1.6, 2.8);
          const u = cos(a),
            v = sin(a),
            r = rnd(0.012, 0.112),
            A = pos(x + u * r, z + v * r, -0.02);
          const rise = h * rnd(0.61, 1.23) * (1 - 0.78 * flattened),
            bend = h * rnd(0.35, 0.83);
          const mid = A.clone().add(
            new V(
              u * bend * 0.29 + flattened * h * 0.4,
              rise * 0.72,
              v * bend * 0.23,
            ),
          );
          const end = A.clone().add(
            new V(
              u * bend + 0.035 + flattened * h,
              rise * rnd(0.79, 1.15),
              v * bend,
            ),
          );
          const side = new V(-v, 0.04, u).multiplyScalar(
            rnd(0.019, 0.047) * (damp ? 1.3 : 1),
          );
          const L = A.clone().sub(side),
            R = A.clone().add(side);
          side.multiplyScalar(0.69);
          const M = mid.clone().sub(side),
            N = mid.clone().add(side);
          const col = base.clone().multiplyScalar(rnd(0.74, 1.18));
          g.tri(L, R, N, col, [0, 0, 1, 0, 1, 0.32]);
          g.tri(L, N, M, col, [0, 0, 1, 0.32, 0, 0.32]);
          g.tri(M, N, end, col, [0, 0.32, 1, 0.32, 0.5, 1]);
          for (let q = 1; q <= 9; q++) {
            const tint = 0.38 + 0.77 * Math.sqrt(g.uv[g.uv.length - 2 * q + 1]);
            for (let c = 0; c < 3; c++) g.c[g.c.length - 3 * q + c] *= tint;
          }
        }
      }
      if (g.p.length) {
        const geo = g.mesh(world, false).geometry;
        // Keep three of each clump's four curved blades on smaller devices.
        const sparse: number[] = [];
        for (let i = 0; i < g.p.length / 3; i += 36)
          for (let j = 0; j < 27; j++) sparse.push(i + j);
        geo.userData.sparse = new T.Uint16BufferAttribute(sparse, 1);
        patches.push(geo);
      }
      if (l.p.length) l.mesh(extras, false);
    }
}

// Interrupted carpets of sword ferns. Pinnae attach to a parabolic central stem.
export function understory() {
  const f = new Batch(),
    flowers = new Batch();
  for (const [x, z, count] of [
    [-14, 5, 12],
    [-13, 8, 8],
    [-5.1, 2.35, 7],
    [-3, 7, 8],
    [-17, 16, 17],
    [-21, 16.5, 10],
    [-18, 20, 20],
    [-24, 12, 14],
    [-14, 16, 7],
    [0.2, 3, 15],
    [6.3, 10, 12],
    [5.6, 13, 13],
    [9.5, 3.3, 10],
    [7, -9, 12],
    [8, -13, 14],
    [-6, -6, 8],
    [16, 14, 13],
    [19, 12, 20],
    [23, -4, 9],
    [18, -3, 13],
    [17, -6, 11],
    [19, -8, 9],
    [23, -9, 9],
    [14, 1, 14],
  ]) {
    for (let i = 0; i < count; i++) {
      const xx = x + rnd(-1.3, 1.3),
        zz = z + rnd(-1.23, 1.23);
      if ((path(xx, zz) < -0.1 && i % 4) || bank(xx, zz) < 0.04) continue;
      const root = pos(xx, zz, -0.055),
        s = rnd(0.26, 0.74);
      for (let j = 0; j < 7; j++) {
        let a = j * 2.4 + i,
          d = new V(cos(a), 0, sin(a)),
          side = new V(-sin(a), 0, cos(a));
        const pt = (u: number) =>
          root
            .clone()
            .addScaledVector(d, s * u)
            .add(new V(0, s * (1.86 * u - 1.34 * u * u), 0));
        for (let k = 1; k < 8; k++) {
          let t = k / 8,
            mid = pt(t),
            end = pt(t + 0.2);
          for (let sign of [-1, 1]) {
            const edge = pt(t + 0.09).addScaledVector(
              side,
              sign * s * (1 - t * 0.84) * 0.29,
            );
            f.tri(
              mid,
              edge,
              end,
              new C(k % 2 ? 0x91a93f : 0x62923c).multiplyScalar(
                0.57 + t * 0.62,
              ),
            );
          }
        }
      }
      if (i % 4 === 0) {
        for (let j = 0; j < 5; j++) {
          let tip = root
            .clone()
            .add(new V(rnd(-0.24, 0.24), rnd(0.29, 0.62), rnd(-0.24, 0.24)));
          flowers.beam(root, tip, 0.009, 0.006, 0x646728, 3);
          flowers.beam(
            tip,
            tip.clone().add(new V(0, 0.051, 0)),
            0.057,
            0.027,
            i % 8 === 0 ? 0xf9db97 : 0xb75c34,
            5,
          );
        }
      }
    }
  }
  // Fruiting canes in sunny gaps, mushrooms in the shade of fallen wood.
  for (const [x, z] of [
    [-14.5, 6.1],
    [6.46, 10.37],
    [9.4, 3.6],
    [16, 13],
    [18, -3.6],
  ]) {
    for (let j = 0; j < 13; j++) {
      const a = j * 2.39,
        root = pos(x + cos(a) * 0.42, z + sin(a) * 0.47, -0.04);
      const tip = root
        .clone()
        .add(new V(cos(a) * 0.37, rnd(0.34, 0.87), sin(a) * 0.35));
      f.beam(root, tip, 0.018, 0.006, 0x6f4431, 3);
      for (let k = 0; k < 8; k++) {
        const t = a + k * 2.4,
          p = root.clone().lerp(tip, 0.37 + k * 0.09);
        const mid = p.clone().add(new V(0.115 * cos(t), 0.084, 0.115 * sin(t))),
          v = new V(-0.066 * sin(t), 0, 0.066 * cos(t));
        f.quad(
          p,
          mid.clone().add(v),
          mid.clone().add(new V(0.125 * cos(t), -0.031, 0.125 * sin(t))),
          mid.clone().sub(v),
          new C(k % 3 ? 0x72863d : 0x98833e),
        );
      }
      if (j % 3 === 0)
        f.beam(
          tip,
          tip.clone().add(new V(0, 0.068, 0)),
          0.047,
          0.033,
          0x992f20,
          5,
        );
    }
  }
  for (const [x, z] of [
    [-18.1, 16.2],
    [-16.8, 14.4],
    [18.7, 10.8],
    [-14.9, 6.1],
  ]) {
    for (let i = 0; i < 7; i++) {
      const p = pos(x + rnd(-0.44, 0.42), z + rnd(-0.28, 0.28)),
        r = rnd(0.045, 0.113);
      const cap = p.clone().add(new V(0.03, r * 1.52, 0));
      f.beam(p, cap, 0.026, 0.017, 0xccaf86, 4);
      f.beam(
        cap,
        cap.clone().add(new V(0.01, r * 0.56, 0)),
        r,
        r * 0.52,
        0xbb6933,
        6,
      );
    }
  }
  for (const [i, { x, z, s, broad }] of bases.entries()) {
    if (i % 2 || s < 0.64 || Math.abs(z) > 24 || Math.abs(x) > 28) continue;
    for (let k = 0; k < 3; k++) {
      const angle = x + k * 2.22,
        r = s * rnd(0.51, 0.94);
      const mid = pos(
        x + cos(angle) * r * 0.52,
        z + sin(angle) * r * 0.52,
        0.043,
      );
      const end = pos(
        x + cos(angle + 0.29) * r,
        z + sin(angle + 0.29) * r,
        -0.056,
      );
      f.beam(
        pos(x, z, 0.23),
        mid,
        0.118 * s,
        0.072 * s,
        k ? 0x53412b : 0x57572e,
        4,
      );
      f.beam(mid, end, 0.077 * s, 0.018, 0x544333, 4);
      if (!broad) {
        const q = pos(end.x + 0.14, end.z, 0.036);
        f.beam(
          q,
          q.clone().add(new V(0.12, 0.056, 0.04)),
          0.058,
          0.019,
          0x794320,
          5,
        );
      }
      if (k === 1)
        f.beam(
          end,
          mid.clone().add(new V(0.39, -0.018, 0.21)),
          0.023,
          0.012,
          0x513522,
          4,
        );
    }
  }
  f.mesh(extras, false);
  flowers.mesh(extras, false);
}
