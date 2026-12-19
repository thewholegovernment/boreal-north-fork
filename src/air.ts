import * as T from "three";
import { world, V, C, sin, cos, rnd, clock } from "./art";
import { fire, smoke } from "./home";
const flame = new T.PointLight(0xff8329, 8, 6, 1.6),
  door = new T.PointLight(0xffa351, 2, 5);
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
  door.position.set(-10, 2.7, 3.15);
  world.add(flame, door);
  const map = puff();
  for (let i = 0; i < 80; i++) {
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
          3.1 + dx * 1.74,
          0.24 + u * (1.1 + dz),
          -15.59 + u * 1.6 + dz,
        );
        sp.scale.setScalar(0.7 + u * 1.33);
        m.opacity = 0.26 * (1 - u);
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
        m.opacity = 0.24 * (1 - u);
      }
    });
  }
  for (let i = 0; i < 3; i++) {
    let n = i == 0 ? 36 : 95;
    const p = new T.BufferAttribute(new Float32Array(n * 3), 3),
      g = new T.BufferGeometry();
    g.setAttribute("position", p);
    const m = new T.PointsMaterial({
      size: i == 0 ? 0.087 : i == 1 ? 0.046 : 0.084,
      color: [0xffac33, 0xffefb4, 0xda8731][i],
      transparent: true,
      opacity: 0.88,
    });
    const dots = new T.Points(g, m);
    dots.frustumCulled = false;
    world.add(dots);
    effects.push((t) => {
      for (let j = 0; j < n; j++) {
        const u = (t * (i ? 0.078 : 0.57) + j * 0.718) % 1;
        if (!i)
          p.setXYZ(
            j,
            fire.x + sin(j * 34 + u * 4) * u * 0.52 + u * 0.33,
            fire.y + u * 1.97,
            fire.z + cos(j + u * 6) * 0.41,
          );
        else
          p.setXYZ(
            j,
            sin(j * 13.781) * 25 + sin(t + j * 0.37) + u * 4,
            i == 1 ? 1.87 + 0.55 * sin(j + t) : 9 - u * 8,
            cos(j * 32.82) * 19 + cos(t * 0.8 + j),
          );
      }
      p.needsUpdate = true;
    });
  }
}
export function breeze(t: number, dusk: boolean) {
  flame.intensity =
    (dusk ? 26 : 6) * (1 + 0.082 * sin(13 * t) + 0.06 * cos(21 * t));
  door.intensity = dusk ? 8 : 0;
  for (let f of effects) f(t);
}
