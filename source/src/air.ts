import { surface, river, width, height } from "./land";
import { bases } from "./art";
import * as T from "three";
import { world, V, C, sin, cos, rnd, clock } from "./art";
import { fire, smoke } from "./home";
const flame = new T.PointLight(0xff8329, 8, 6, 1.6),
  door = new T.PointLight(0xffa351, 2, 5);
const windows = new T.Group();
const effects: ((t: number) => void)[] = [];
function puff() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d")!,
    grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "white");
  grad.addColorStop(0.54, "#ffffff62");
  grad.addColorStop(1, "#ffffff00");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(cv);
}
export function air() {
  flame.position.copy(fire).y += 0.75;
  door.position.set(-9.8, 2.82, 3.69);
  world.add(flame, door);
  const map = puff();
  const spill = new T.SpriteMaterial({
    map,
    color: 0xff993b,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.22,
  });
  for (const x of [-11.85, -8.07]) {
    const pane = new T.Sprite(spill);
    pane.position.set(x + 0.06, 2.8, 2.63);
    pane.scale.setScalar(2.28);
    windows.add(pane);
  }
  world.add(windows);

  for (let i = 0; i < 80; i++) {
    if (i > 22 && i % 4 === 0) continue;
    const flamelet = i < 22,
      mist = i >= 53;
    const m = new T.SpriteMaterial({
      map,
      color: flamelet
        ? i % 3
          ? 0xff650c
          : 0xffc328
        : mist
          ? 0xcceef5
          : 0xc8c1b0,
      depthWrite: false,
      blending: flamelet ? T.AdditiveBlending : T.NormalBlending,
    });
    const sp = new T.Sprite(m);
    world.add(sp);
    const phase = rnd(),
      dx = rnd(-1, 1),
      dz = rnd(-0.7, 0.7);
    effects.push((t) => {
      const u = (t * (flamelet ? 1.65 : mist ? 0.6 : 0.19) + phase) % 1;
      if (flamelet) {
        sp.position
          .copy(fire)
          .add(
            new V(
              dx * 0.29 * (1 - u) + 0.14 * u + 0.064 * sin(u * 9 + i),
              0.26 + u * (0.63 + dz * 0.31),
              dz * 0.32,
            ),
          );
        sp.scale.set(0.38 - u * 0.25, 0.74 - u * 0.4, 1);
        m.opacity = 0.82 * (1 - u);
      } else if (mist) {
        sp.position.set(
          3.1 + dx * 1.6 + 0.52 * u,
          0.24 + u * (1.1 + dz),
          -15.59 + u * 1.6 + dz,
        );
        sp.scale.setScalar(0.7 + u * 1.33);
        m.opacity = 0.29 * (1 - u);
      } else {
        sp.position
          .copy(smoke)
          .add(
            new V(
              2.2 * u * u + 0.18 * dx + 0.18 * sin(u * 9 + t),
              u * 5,
              dz * 0.33,
            ),
          );
        sp.scale.setScalar(0.73 + u * 2);
        m.opacity = 0.31 * (1 - u);
      }
    });
  }
  const deciduous = bases.filter((b) => b.broad);
  for (let i = 0; i < 5; i++) {
    let n = [26, 69, 31, 23, 58][i];
    const p = new T.BufferAttribute(new Float32Array(n * 3), 3),
      g = new T.BufferGeometry();
    g.setAttribute("position", p);
    const m = new T.PointsMaterial({
      // Orthographic points use screen pixels, independent of world scale.
      size: [1.38, 1, 1.85, 2.26, 1.19][i],
      color: [0xffac33, 0xffefb4, 0xda8731, 0xe29d38, 0xdcf6ed][i],
      transparent: true,
      opacity: i === 4 ? 0.64 : 0.88,
      depthWrite: false,
    });
    const colors = new T.BufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute("color", colors);
    m.vertexColors = true;
    const rate = [0.52, 0.048, 0.083, 0.012, 0.98][i];
    const dots = new T.Points(g, m);
    dots.frustumCulled = false;
    dots.renderOrder = i === 4 ? 3 : i === 3 ? 2 : 0;
    world.add(dots);
    effects.push((t) => {
      for (let j = 0; j < n; j++) {
        const speed = rate * (1 + 0.24 * sin(j * 9));
        const u = (t * speed + j * 0.718) % 1;
        const fade = Math.min(1, Math.min(u, 1 - u) * 9);
        colors.setXYZW(j, 1, 1, 1, fade);
        if (i === 0) {
          p.setXYZ(
            j,
            fire.x + sin(j * 34 + u * 4) * u * 0.48 + u * 0.44,
            fire.y + u * 1.97,
            fire.z + cos(j + u * 6) * 0.41,
          );
          colors.setXYZW(j, 1, 1 - u * 0.6, 1 - u, fade * (1 - u));
        } else if (i === 1)
          p.setXYZ(
            j,
            sin(j * 13.781) * 25 + sin(0.58 * t + j * 0.37) * 0.57 + u * 4,
            1.87 + 0.55 * sin(j + t * 0.73),
            cos(j * 32.82) * 19 + cos(t * 0.8 + j),
          );
        else if (i === 2) {
          const base = deciduous[(j * 7) % deciduous.length],
            x = base.x + 2.6 * u + 0.58 * sin(12 * u + j),
            z = base.z + cos(10 * u + j);
          p.setXYZ(j, x, height(base.x, base.z) + 5.9 * base.s * (1 - u), z);
        } else if (i === 3) {
          const z = -14.2 + u * 39;
          const x =
            river(z) +
            (0.67 * sin(j * 73) + 0.08 * cos(0.49 * t + j)) * width(z);
          p.setXYZ(j, x, surface(z) + 0.029, z);
        } else {
          p.setXYZ(
            j,
            3.11 + sin(j * 17) * 1.18 + u * 0.27,
            0.19 + u * (1 - u) * (1.47 + 0.73 * sin(j * 91)),
            -15.19 + 0.31 * cos(j) + 0.95 * u,
          );
        }
      }
      colors.needsUpdate = true;
      p.needsUpdate = true;
    });
  }
}
export function breeze(t: number, dusk: boolean) {
  flame.intensity =
    (dusk ? 26 : 6) * (1 + 0.082 * sin(13 * t) + 0.06 * cos(21 * t));
  windows.visible = dusk;
  door.intensity = dusk ? 7.4 + 0.38 * sin(t * 2.23) : 0.32;
  for (let f of effects) f(t);
}
