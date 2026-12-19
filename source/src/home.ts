import * as T from "three";
import {
  world,
  V,
  C,
  cos,
  sin,
  rnd,
  Batch,
  block,
  timber,
  tau,
  paint,
  paper,
  separate,
} from "./art";
import { pos, height } from "./land";
import { stone, rocks } from "./stone";
import { motion, stand } from "./forest";
export const glow = new T.MeshBasicMaterial({
  vertexColors: true,
  color: 0xffb957,
});
export const fire = pos(-6, 4.3, 0.1),
  smoke = new V(-12.12, 7.92, -0.32);
const iron = 0x332e2b,
  log = 0x865234,
  oak = 0xaf7642,
  cut = 0xd69658;
export function home() {
  const cabin = new T.Group();
  world.add(cabin);
  cabin.position.set(-10, 0.9, 0);
  const b = new Batch(motion(paint(timber.map), 0)),
    rock = new Batch(motion(paint(paper()), 0)),
    win = new Batch(glow);
  block(-10, 0, 3.15, 2.38);
  for (let i = 0; i < 15; i++)
    for (let s of [-1, 1]) {
      stone(rock, i * 0.42 - 2.94, 0.09, 2.23 * s, 0.62, rnd(0.64, 0.9), 0.49);
      if (i < 11) stone(rock, 3 * s, 0.1, i * 0.44 - 2.2, 0.52, 0.69, 0.66);
    }
  b.box(0, 1.65, 0, 6, 2.5, 4.44, 0x574335);
  for (let i = 0; i < 11; i++) {
    let y = 0.55 + i * 0.24;
    for (let s of [-1, 1]) {
      const e = rnd(0.27, 0.53);
      b.beam(
        new V(-3 - e, y, 2.22 * s),
        new V(3 + e, y + 0.023, 2.22 * s),
        rnd(0.136, 0.158),
        rnd(0.132, 0.149),
        i % 4 === 1 ? 0x785037 : log,
        10,
        cut,
      );
      b.beam(
        new V(3 * s, y + 0.12, -2.22 - e),
        new V(3 * s, y + 0.12, 2.22 + e),
        rnd(0.14, 0.156),
        rnd(0.136, 0.154),
        log,
        10,
        cut,
      );
      b.beam(
        new V(3 * s, y + 0.12, 2.225 + e),
        new V(3 * s, y + 0.12, 2.232 + e),
        0.085,
        0.082,
        oak,
        8,
      );
      if (i < 10) b.box(0, y + 0.123, s * 2.3, 5.97, 0.032, 0.054, 0xa38461);
      b.box(
        3 * s + 0.034,
        y + 0.162,
        2.235 + e,
        0.092,
        0.013,
        0.008,
        0x77472e,
        0,
        0,
        i * 2.4,
      );
      if (i < 9) {
        let w = 2.25 - i * 0.245;
        b.beam(
          new V(3 * s, 3.15 + i * 0.21, -w),
          new V(3 * s, 3.15 + i * 0.21, w),
          0.137,
          0.137,
          log,
          9,
          cut,
        );
      }
    }
  }
  const slope = 0.84,
    ang = Math.atan(slope);
  for (let s of [-1, 1]) {
    for (let i = -4; i <= 4; i++)
      b.beam(
        new V(i * 0.83, 5.02, 0),
        new V(i * 0.83, 2.73, s * 2.84),
        0.12,
        0.135,
        0x613a24,
        7,
        cut,
      );
    b.box(0, 3.99, s * 1.43, 7.18, 0.13, 3.75, 0x453529, s * ang);
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 26; j++) {
        let a = i * 0.24 + 0.14 + rnd(-0.04, 0.04);
        let x = (j - 12.5) * 0.278 + (i % 2) * 0.105;
        b.box(
          x,
          5.3 - a * slope,
          s * a,
          rnd(0.267, 0.286),
          rnd(0.052, 0.091),
          rnd(0.43, 0.55),
          [0x735044, 0x936444, 0x775544, 0x664939, 0x80573d][
            Math.floor(rnd(0, 5))
          ],
          s * (ang - 0.12),
          rnd(-0.046, 0.046),
          rnd(-0.024, 0.024),
        );
      }
    b.box(0, 2.85, s * 2.86, 7.39, 0.2, 0.18, 0x5c3825);
    for (let k of [-1, 1])
      b.box(k * 3.63, 4.04, s * 1.47, 0.18, 0.25, 3.9, oak, s * ang);
  }
  b.beam(
    new V(-3.87, 5.35, 0),
    new V(3.87, 5.35, 0),
    0.155,
    0.16,
    0x68452e,
    9,
    cut,
  );
  for (let i = 0; i < 16; i++) {
    let y = 2.72 + i * 0.259;
    for (let s of [-1, 1])
      for (let j of [-1, 1]) {
        stone(
          rock,
          -2.12 + j * 0.26,
          y,
          -0.32 + s * 0.37,
          0.73,
          0.39,
          0.5,
          i > 13 ? 0x5d554e : 0x8c8074,
        );
        stone(
          rock,
          -2.12 + s * 0.43,
          y,
          -0.32 + j * 0.11,
          0.42,
          0.36,
          0.37,
          i > 13 ? 0x403936 : 0x665a4d,
        );
      }
  }
  rock.box(-2.12, 6.73, -0.32, 1.35, 0.18, 1.25, 0x50463f);
  rock.box(-2.12, 6.84, -0.32, 0.8, 0.07, 0.7, 0x231e20);
  // Deep casings and working strap hinges
  for (let i = -2; i <= 2; i++)
    b.box(
      0.1 + i * 0.203,
      1.5,
      2.412,
      0.199,
      2.08,
      0.096,
      i % 2 ? oak : 0x99592e,
    );
  for (let s of [-1, 1]) {
    b.box(0.1 + s * 0.604, 1.53, 2.45, 0.15, 2.27, 0.2, 0x543927);
    for (let i = 0; i < 3; i++)
      b.box(
        -0.4 + i * 0.2,
        1.5 + s * 0.68,
        2.51,
        0.032,
        0.035,
        0.019,
        0x706255,
      );
    b.box(-0.18, 1.5 + s * 0.68, 2.483, 0.59, 0.067, 0.044, iron);
  }
  b.box(0.1, 2.57, 2.44, 1.44, 0.18, 0.24, oak);
  b.box(0.44, 1.44, 2.51, 0.067, 0.2, 0.081, iron);
  for (let x of [-1.85, 1.93]) {
    b.box(x, 1.76, 2.4, 1.04, 1.15, 0.12, iron);
    b.box(x, 1.246, 2.56, 1.16, 0.09, 0.235, 0x845637);
    win.box(x, 1.76, 2.47, 0.78, 0.84, 0.04, 0xffffff);
    for (let j of [-1, 0, 1]) {
      b.box(x + j * 0.424, 1.76, 2.51, j ? 0.085 : 0.044, 1, 0.07, 0x442918);
      b.box(x, 1.76 + j * 0.456, 2.53, 1.13, j ? 0.108 : 0.045, 0.11, 0x502c19);
    }
    for (let s of [-1, 1]) {
      b.box(x + s * 0.755, 1.78, 2.43, 0.39, 1.06, 0.11, 0x445047);
      for (let k of [-1, 1])
        b.box(
          x + s * 0.755 + 0.069 * k,
          1.78,
          2.49,
          0.017,
          1.02,
          0.013,
          0x283129,
        );
      for (let t of [-1, 1])
        b.box(x + s * 0.76, 1.78 + t * 0.34, 2.5, 0.43, 0.068, 0.09, 0x293733);
    }
  }
  for (let z of [-0.83, 0.83]) {
    b.box(3.2, 1.79, z, 0.11, 1.19, 1.1, iron);
    win.box(3.27, 1.8, z, 0.04, 0.93, 0.88, 0xffdaa1);
    b.box(3.32, 1.8, z, 0.05, 1, 0.064, iron);
    b.box(3.31, 1.79, z, 0.07, 0.06, 0.97, iron);
  }
  for (let i = 0; i < 6; i++)
    b.box(
      0.06,
      0.46,
      2.48 + i * 0.19,
      rnd(3.28, 3.4),
      rnd(0.12, 0.15),
      0.18,
      i % 2 ? oak : log,
    );
  for (let i = 0; i < 3; i++)
    b.box(
      0.1,
      0.35 - 0.14 * i,
      3.6 + 0.25 * i,
      rnd(1.65, 1.73),
      0.16,
      0.29,
      oak,
      0,
      0.015 * i,
    );
  for (let s of [-1, 1])
    b.beam(
      new V(s * 1.52, -0.1, 3.38),
      new V(s * 1.52, 0.54, 3.38),
      0.13,
      0.11,
      log,
    );
  b.mesh(cabin);
  rock.mesh(cabin);
  // The upper glass catches skylight. Keep the deeper amber near the sill.
  for (let i = 0; i < win.p.length; i += 3) {
    const y = win.p[i + 1] - 1.76;
    win.c[i] *= 0.92 - y * 0.21;
    win.c[i + 1] *= 0.83 - y * 0.43;
    win.c[i + 2] *= 0.72 + y * 0.58;
  }
  win.mesh(cabin, false);
  yard();
}
function yard() {
  const b = new Batch(timber),
    r = new Batch();
  const logpile = (x: number, z: number) => {
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 9 - j; i++) {
        let a = x + (i + j * 0.5) * 0.21,
          y = height(a, z) + 0.12 + 0.185 * j;
        b.beam(
          new V(a, y, z - 0.41),
          new V(a, y, z + rnd(0.36, 0.47)),
          rnd(0.096, 0.117),
          rnd(0.094, 0.112),
          log,
          i % 3 ? 7 : 5,
          i % 2 ? cut : 0xc3834d,
        );
      }
    block(x + 0.8, z, 0.99, 0.45);
  };
  logpile(-12.91, 2.93);
  const p = pos(-13.7, 4.55);
  b.beam(
    p.clone().add(new V(0, -0.19, 0)),
    p.clone().add(new V(0, 0.55, 0)),
    0.43,
    0.37,
    log,
    11,
    cut,
  );
  b.beam(
    p.clone().add(new V(0, 0.65, 0)),
    p.clone().add(new V(0.74, 1.19, 0.1)),
    0.046,
    0.035,
    oak,
  );
  b.box(p.x, p.y + 0.68, p.z, 0.11, 0.33, 0.36, iron, 0, 0.13, 0.51);
  b.box(
    p.x - 0.062,
    p.y + 0.61,
    p.z,
    0.034,
    0.13,
    0.355,
    0x858076,
    0,
    0.13,
    0.51,
  );
  separate(801, () => {
    for (let i = 0; i < 6; i++) {
      const x = p.x - 0.61 + 0.14 * (i % 3),
        z = p.z + 0.44 + 0.12 * Math.floor(i / 3);
      const a = pos(x, z, 0.059 + 0.12 * Math.floor(i / 3)),
        c = a.clone().add(new V(rnd(-0.19, 0.02), 0, rnd(0.42, 0.69)));
      b.beam(a, c, 0.087, 0.08, 0x623e26, 5, cut);
      b.beam(
        a.clone().add(new V(0, 0.047, 0)),
        c.clone().add(new V(0, 0.052, 0)),
        0.069,
        0.055,
        0xd79654,
        3,
        cut,
      );
    }
  });
  block(p.x, p.z, 0.4);
  for (let i = 0; i < 14; i++) {
    let a = (i * tau) / 14;
    stone(
      r,
      fire.x + 0.63 * cos(a),
      fire.y,
      fire.z + 0.63 * sin(a),
      0.34,
      0.31,
      0.34,
      0x62524a,
    );
    b.beam(
      fire.clone().add(new V(0.46 * cos(a), 0, 0.46 * sin(a))),
      fire.clone().add(new V(0.17 * cos(a + 2), 0.29, 0.17 * sin(a + 2))),
      0.08,
      0.066,
      0x38241b,
    );
  }
  block(fire.x, fire.z, 0.61);
  for (let x of [-18, -5]) {
    let z = x == -15 ? 1 : 7.6;
    for (let i = 0; i < 4; i++) {
      const a = pos(x + i * 1.37, z + i * 0.28);
      block(a.x, a.z, 0.12);
      if (i < 3) block(a.x + 0.69, a.z + 0.14, 0.65, 0.14);
      b.beam(
        a.clone().add(new V(0, -0.25, 0)),
        a
          .clone()
          .add(new V(rnd(-0.083, 0.08), rnd(0.93, 1.18), rnd(-0.056, 0.052))),
        0.103,
        0.078,
        log,
      );
      if (i < 3)
        for (let h of [0.37, 0.79])
          b.beam(
            pos(a.x - 0.12, a.z, h),
            pos(a.x + 1.53, a.z + 0.28, h + rnd(-0.073, 0.082)),
            0.063,
            0.072,
            oak,
          );
    }
  }
  b.mesh();
  r.mesh();
}
export function grove() {
  stand("pine", [
    [-17, -2],
    [-13, -6],
    [-9, -7, 1.17],
    [-5, -3, 0.8],
    [-18, 4],
    [-19, 13],
    [-6, 20],
    [-2, -4.5, 0.35],
  ]);
  stand("fir", [
    [-15, 0],
    [-18, -4],
    [-10, -4, 0.8],
    [-7, -4],
    [-2, -2, 0.9],
    [-17, 8],
    [-18, 10],
    [-12, 14, 0.76],
    [6, 15, 0.53],
  ]);
  stand("birch", [
    [-14, -3],
    [-17, 3, 0.86],
    [-2, 1, 0.77],
    [0.7, 0.4, 0.7],
    [-10.5, 12, 0.54],
  ]);
  stand("maple", [
    [-6.1, -2, 0.93],
    [-19, 2],
    [-15, 12, 0.71],
  ]);
  stand("young", [
    [-14, 1],
    [-15, 3, 0.86],
    [-14, 8],
    [0.2, 9, 0.83],
    [-1.1, 8, 0.54],
    [-4, -1],
  ]);
  rocks([
    [-14, 7, 2, 1.65, 2],
    [-13, 7.6, 1.3, 0.75, 1],
    [-2, 10, 2, 1.5, 2],
    [-2, 3, 1, 0.7, 0.95],
  ]);
}

export function tools() {
  const b = new Batch(timber);
  function tub(x: number, z: number) {
    const y = height(x, z);
    for (let i = 0; i < 13; i++) {
      let a = (i * tau) / 13;
      b.box(
        x + 0.23 * cos(a),
        y + 0.25,
        z + 0.23 * sin(a),
        0.05,
        rnd(0.47, 0.53),
        0.115,
        oak,
        0,
        -a,
      );
      for (let h of [0.09, 0.39])
        b.box(
          x + 0.26 * cos(a),
          y + h,
          z + 0.26 * sin(a),
          0.03,
          0.047,
          0.13,
          iron,
          0,
          -a,
        );
    }
    b.beam(pos(x, z, 0.21), pos(x, z, 0.23), 0.21, 0.21, iron, 12);
    const handle = (t: number) =>
      new V(x + 0.246 * cos(t), y + 0.435 + 0.26 * sin(t), z + 0.083 * sin(t));
    for (let i = 0; i < 9; i++)
      b.beam(
        handle((i * tau) / 18),
        handle(((i + 1) * tau) / 18),
        0.014,
        0.014,
        iron,
        4,
      );
    block(x, z, 0.26);
  }
  tub(-7.58, 2.92);
  tub(-7.12, 2.59);
  for (let x of [-5.33, -3.53]) {
    b.beam(pos(x, 1, -0.22), pos(x, 1, 2.1), 0.079, 0.058, log);
    for (let z of [0.74, 1.29])
      b.beam(pos(x, z, -0.24), pos(x, z, 0.86), 0.08, 0.072, log);
  }
  block(-4.43, 1, 0.99, 0.39);
  const y = height(-4.43, 1);
  b.box(-4.43, y + 0.87, 1, 2.16, 0.13, 0.8, oak);
  b.beam(
    new V(-5.52, y + 2.02, 1),
    new V(-3.35, y + 2.02, 1),
    0.067,
    0.081,
    oak,
  );
  for (let i = 0; i < 6; i++) {
    const x = -5.07 + i * 0.235;
    b.beam(new V(x, y + 2.04, 1), new V(x, y + 1.77, 1), 0.023, 0.016, cut);
    b.beam(
      new V(x, y + 1.79, 1),
      new V(x + 0.07, y + rnd(1.15, 1.37), 1.12),
      0.082,
      0.023,
      0xa14528,
    );
  }
  const coil = (t: number) =>
    new V(-3.9 + cos(t) * 0.188, y + 0.963 + t * 0.002, 1 + sin(t) * 0.156);
  for (let i = 0; i < 45; i++)
    b.beam(coil(i * 0.44), coil((i + 1) * 0.44), 0.021, 0.02, 0xd2a262, 4);
  const a = pos(-8, 6.38, 0.35),
    c = pos(-6.1, 6.83, 0.35);
  block(-7.05, 6.6, 1, 0.25);
  b.beam(a, c, 0.18, 0.17, log, 9, cut);
  b.box(
    -7.05,
    (a.y + c.y) * 0.5 + 0.145,
    6.61,
    1.87,
    0.062,
    0.264,
    0xab7243,
    0,
    -0.232,
  );
  for (let t of [0.14, 0.85]) {
    let p = a.clone().lerp(c, t);
    b.beam(
      p.clone().add(new V(0, -0.31, -0.34)),
      p.clone().add(new V(0, -0.31, 0.34)),
      0.166,
      0.16,
      log,
    );
  }
  b.mesh();
}
