import * as T from "three";
import { world, V, C, cos, sin, tau, rnd, Batch, paint, clamp } from "./art";
import { pos, bank, path } from "./land";
import { motion } from "./forest";
export const extras = new T.Group();
export function floor() {
  world.add(extras);
  const grass = motion(paint(), 0.047, false);
  grass.emissive.set(0x28260f);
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
        let h = rnd(0.19, 0.51) * (0.55 + patch * 0.65) * (b < 0.28 ? 1.7 : 1);
        let base = new C(0x7c8b3e)
          .lerp(new C(0xd5b95e), rnd(0.1, 0.85))
          .multiplyScalar(rnd(0.58, 1.13));
        for (let k = 0; k < 8; k++) {
          // Split tussocks into bent blades, with wind only at the tips.
          a += 2.4;
          const u = cos(a),
            v = sin(a),
            r = rnd(0.01, 0.16);
          const A = pos(x + u * r, z + v * r, -0.035);
          let tip = A.clone().add(
            new V(u * h * 0.47 + 0.06, h * rnd(0.42, 1.18), v * h * 0.46),
          );
          let side = new V(-v * 0.033, 0, u * 0.033);
          g.tri(
            A.clone().sub(side),
            A.clone().add(side),
            tip,
            base.clone().multiplyScalar(rnd(0.73, 1.4)),
            [0, 0, 1, 0, 0.5, 1],
          );
        }
      }
      if (g.p.length) g.mesh(world, false);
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
  f.mesh(extras, false);
  flowers.mesh(extras, false);
}
