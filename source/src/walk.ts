import { stick } from "./touch";
import * as T from "three";
import {
  world,
  V,
  C,
  cos,
  sin,
  tau,
  Batch,
  block,
  obstacles,
  plain,
  clamp,
} from "./art";
import { height, bank, pos } from "./land";
import { deck } from "./water";
import { focus } from "./forest";
export const hero = new T.Group(),
  body = new T.Group(),
  keys = new Set<string>(),
  speed = new V();
const arms: T.Group[] = [],
  legs: T.Group[] = [],
  shins: T.Group[] = [];
let stride = 0;
export function traveler() {
  world.add(hero);
  hero.add(body);
  const b = new Batch(plain),
    linen = 0xffe3b4,
    leather = 0x452622,
    brass = 0xf3bf63,
    coat = 0xe44017;
  const at = (y: number) => new V(0, y, 0);
  b.beam(at(0.78), at(1.07), 0.238, 0.19, coat, 10);
  b.beam(at(1.06), at(1.43), 0.18, 0.254, coat, 10);
  b.beam(at(1), at(1.086), 0.21, 0.219, leather, 10);
  b.box(0, 1.04, 0.215, 0.104, 0.071, 0.02, brass);
  b.beam(at(1.395), at(1.52), 0.218, 0.126, linen, 10);
  b.beam(at(1.48), at(1.79), 0.136, 0.179, 0xbb744c, 9);
  b.beam(new V(0, 1.51, -0.077), new V(0, 1.76, -0.057), 0.152, 0.178, leather);
  b.beam(at(1.754), at(1.797), 0.36, 0.364, 0x422426, 15, 0x77523c);
  b.beam(at(1.796), at(1.951), 0.21, 0.154, 0x4a3029, 10);
  b.beam(at(1.794), at(1.83), 0.215, 0.2, brass, 10);
  b.beam(
    new V(-0.2, 1.44, 0.16),
    new V(0.2, 0.98, 0.18),
    0.041,
    0.04,
    0xc89960,
  );
  b.box(0.21, 0.966, 0.083, 0.23, 0.231, 0.176, 0x744129, 0, 0.5);
  b.beam(
    new V(-0.31, 1.26, -0.23),
    new V(0.31, 1.26, -0.23),
    0.111,
    0.114,
    0x819292,
    9,
    linen,
  );
  for (let s of [-1, 1]) {
    const arm = new T.Group(),
      leg = new T.Group(),
      shin = new T.Group();
    arm.position.set(s * 0.248, 1.39, 0);
    leg.position.set(0.115 * s, 0.86, 0);
    shin.position.y = -0.417;
    body.add(arm, leg);
    leg.add(shin);
    arms.push(arm);
    legs.push(leg);
    shins.push(shin);
    let a = new Batch(plain);
    a.beam(at(0), at(-0.336), 0.108, 0.092, linen);
    a.beam(at(-0.32), new V(0, -0.582, 0.134), 0.087, 0.066, 0xefcf9a);
    a.beam(
      new V(0, -0.56, 0.117),
      new V(0, -0.673, 0.158),
      0.069,
      0.044,
      0x955938,
    );
    a.mesh(arm, false);
    let l = new Batch(plain);
    l.beam(at(0), at(-0.45), 0.121, 0.093, 0x71513c);
    l.mesh(leg, false);
    let h = new Batch(plain);
    h.beam(at(0.03), at(-0.39), 0.094, 0.071, leather);
    h.box(0, -0.385, 0.055, 0.168, 0.121, 0.275, 0x2d1d1b);
    h.mesh(shin, false);
  }
  const m = b.mesh(body, false);
  m.scale.z = 0.9;
  const fill = new T.PointLight(0xffe8ca, 0.88, 2.05);
  fill.position.set(0.26, 2.35, 0.42);
  hero.add(fill);
  const shade = new T.Mesh(
    new T.CircleGeometry(0.31, 20),
    new T.MeshBasicMaterial({
      color: 0x191022,
      transparent: true,
      opacity: 0.55,
    }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.04;
  hero.add(shade);
  hero.position.copy(pos(-8, 4));
  hero.rotation.y = 0.87;
  window.addEventListener("keydown", (e) => keys.add(e.code));
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => keys.clear());
}
export function ground(x: number, z: number) {
  if (x > 0.6 && x < 9.4 && Math.abs(z - 5) < 1) return deck(x);
  if (Math.abs(x + 10) < 1.7 && z < 4.26 && z > 2.35)
    return 1 + clamp((4.26 - z) * 1.31) * 0.44;
  if (Math.abs(x - 20) < 2.7 && z < -3.4 && z > -8.55)
    return Math.max(height(x, z), 1.04);
  return height(x, z);
}
export function pass(x: number, z: number) {
  if (Math.abs(x) > 28 || z > 25 || z < -20) return false;
  if (x > 0.6 && x < 9.4 && Math.abs(z - 5) < 0.67) return true;
  if (bank(x, z) < 0.77 || (x > 1 && x < 9 && Math.abs(z - 5) < 1.11))
    return false;
  return !obstacles.some(
    ([u, v, w, d]) => Math.abs(x - u) < w + 0.19 && Math.abs(z - v) < d + 0.19,
  );
}
export function walk(dt: number, t: number) {
  const k = (code: string) => Number(keys.has(code));
  const goal = new V(
    k("KeyD") - k("KeyA") + stick.x,
    0,
    k("KeyS") - k("KeyW") + stick.z,
  )
    .clampLength(0, 1)
    .applyAxisAngle(new V(0, 1, 0), Math.atan(0.51))
    .multiplyScalar(
      stick.run || keys.has("ShiftLeft") || keys.has("ShiftRight")
        ? 4.42
        : 1.87,
    );
  speed.lerp(goal, 1 - Math.exp(-dt * 14));
  const p = hero.position;
  for (let axis of ["x", "z"] as const) {
    const n = p.clone();
    n[axis] += speed[axis] * dt;
    if (pass(n.x, n.z) && Math.abs(ground(n.x, n.z) - ground(p.x, p.z)) < 0.36)
      p.copy(n);
  }
  p.y = ground(p.x, p.z);
  const v = speed.length(),
    amp = Math.min(1, v * 0.53);
  if (v > 0.1) {
    const a = Math.atan2(speed.x, speed.z) - hero.rotation.y;
    hero.rotation.y += Math.atan2(sin(a), cos(a)) * (1 - Math.exp(-dt * 16));
  }
  stride += dt * (6 + v * 1.7);
  body.position.y =
    0.012 * sin(t * 2.6) + amp * (0.028 - 0.033 * cos(2 * stride));
  body.rotation.x = 0.054 * v;
  for (let i = 0; i < 2; i++) {
    let s = i ? 1 : -1;
    arms[i].rotation.x = sin(stride) * amp * s * 0.62 + 0.07;
    legs[i].rotation.x = -sin(stride) * amp * s * 0.65 - 0.08;
    shins[i].rotation.x = amp * Math.max(0, -cos(stride) * s) * 0.86;
  }
  focus.value.copy(p);
  focus.value.y += 1;
}
