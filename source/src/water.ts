import * as T from "three";
import {
  world,
  V,
  C,
  cos,
  sin,
  tau,
  rnd,
  Batch,
  block,
  timber,
  clock,
  paint,
  clamp,
} from "./art";
import { height, river, width, surface, bank, pos } from "./land";
import { stone, rocks } from "./stone";
export const deck = (x: number) =>
  0.925 + 0.18 * Math.sin(((x - 0.8) * Math.PI) / 8.4);
export let riverDetail: (low: boolean) => void;
export function water() {
  const g = new T.PlaneGeometry(1, 1, 64, 900),
    p = g.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    let z = p.getY(i) * 90,
      a = p.getX(i) * 2,
      x = river(z) + a * (width(z) + 0.55);
    let y = surface(z);
    const c = new C(0x1b5862)
      .lerp(new C(0x8ac4a4), clamp(1 + bank(x, z) * 0.87))
      .lerp(new C(0x93bbb9), clamp(1.45 - Math.abs(z + 15.85) * 2));
    p.setXYZ(i, x, y, z);
    colors.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  const mat = paint();
  mat.transparent = true;
  mat.opacity = 0.87;
  mat.depthWrite = false;
  mat.onBeforeCompile = (s) => {
    s.uniforms.t = clock;
    s.vertexShader =
      "varying vec3 coord;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ncoord=position;",
      );
    s.fragmentShader =
      "varying vec3 coord;uniform float t;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 float x=coord.x,z=coord.z;
 float swift=1.-smoothstep(.3,1.1,abs(z+16.));
 float u=z-t*.65-coord.y-t*swift*1.9;
 float w=sin(4.*x+u*9.)*.3+sin(x*1.35-u*7.+sin(u*6.))*.55+sin(x*12.+u*23.)*.15;
 float ripple=sin(x*3.+u*27.+w*4.)*.3+sin(u*13.+w*3.)*.5+w*.3;
 float glint=smoothstep(.69,.95,ripple);
 diffuseColor.rgb*=.85+.12*w+.06*ripple+.12*sin(x+z*.72+w);
 diffuseColor.rgb+=vec3(.64,.83,.88)*(.36*glint+swift*(.17+.09*sin(24.*x+sin(x*5.+t)+u)) +.09*smoothstep(.5,1.,sin(x*1.8+.4*z+w)));
 `,
      );
  };
  const mesh = new T.Mesh<T.BufferGeometry>(g, mat);
  // Reuse the full grid around the lip. Elsewhere, sample alternate
  // rows and every fourth cross-section point at reduced resolution.
  const lean = new T.BufferGeometry();
  for (const [name, attr] of Object.entries(g.attributes))
    lean.setAttribute(name, attr);
  const faces: number[] = [];
  for (let row = 0; row < 900;) {
    const next = row + (row >= 604 && row < 620 ? 1 : 2);
    for (let i = 0; i < 64; i += 4) {
      const a = row * 65 + i,
        b = next * 65 + i;
      faces.push(a, b, a + 4, b, b + 4, a + 4);
    }
    row = next;
  }
  lean.setIndex(faces);
  riverDetail = (low) => {
    mesh.geometry = low ? lean : g;
  };
  mesh.receiveShadow = true;
  world.add(mesh);
  const b = new Batch(),
    reed = new Batch();
  for (let [z, sign, count] of [
    [-18, -1, 14],
    [-16, 1, 14],
    [-12, -1, 17],
    [-8, 1, 19],
    [-5, -1, 8],
    [1, 1, 8],
    [7, -1, 10],
    [12, 1, 14],
    [21, -1, 21],
    [25, 1, 12],
  ]) {
    for (let i = 0; i < count; i++) {
      let t = z + rnd(-2.35, 2.35),
        x = river(t) + (width(t) + rnd(-0.63, 0.51)) * sign;
      let w = rnd(0.18, 1.18);
      stone(
        b,
        x,
        surface(t) + rnd(-0.23, 0.1),
        t,
        w,
        w * rnd(0.45, 0.89),
        w * 0.85,
        0x626960,
        i % 4 == 0,
      );
      for (let j = 0; j < 6; j++) {
        let v = new V(
          x + rnd(-0.45, 0.45),
          surface(t) - 0.07,
          t + rnd(-0.36, 0.36),
        );
        reed.tri(
          v,
          v.clone().add(new V(0.071, 0, 0.02)),
          v.clone().add(new V(rnd(-0.22, 0.26), rnd(0.31, 0.94), 0.13)),
          new C(i % 2 ? 0x87933c : 0xd0aa5b),
        );
      }
    }
  }
  for (let i = 0; i < 105; i++) {
    const z = rnd(-15.77, -14.95),
      x = river(-16) + rnd(-1.78, 1.78);
    stone(b, x, 0.18, z, 0.43, 0.18, 0.46, 0xd0ecdf);
  }
  b.mesh();
  reed.mesh();
  rocks([
    [0.1, -16.1, 3.7, 4.7, 3],
    [-2, -16, 4, 3, 3],
    [-5, -17.3, 3.6, 2, 3],
    [6.32, -16, 3.7, 4.9, 3],
    [8, -16.2, 4.2, 3.8, 3.6],
    [7.1, -14.4, 2.9, 2.8, 3],
    [5.7, -13, 2, 1.46, 2],
    [-2, -13, 2.7, 2.1, 2],
    [0.5, -14.78, 2, 2, 2],
  ]);
  bridge();
}
function bridge() {
  const b = new Batch(timber);
  for (let s of [-1, 1]) {
    const z = 5 + s * 0.88;
    b.beam(new V(0.63, 0.74, z), new V(9.32, 0.74, z), 0.18, 0.2, 0x614127, 9);
    for (let i = 0; i < 5; i++) {
      let x = 1 + i * 1.98,
        y = deck(x);
      b.beam(
        new V(x, -1, z),
        new V(x, y + 0.98, z),
        0.113,
        0.096,
        0x644028,
        8,
        0xb9854b,
      );
      block(x, z, 0.11);
      if (i < 4)
        b.beam(
          new V(x - 0.15, y + 0.8, z),
          new V(x + 2.15, deck(x + 2) + 0.8, z),
          0.066,
          0.074,
          0x916139,
        );
      for (let j = 0; j < 4; j++)
        b.beam(
          new V(x, y + 0.69 + 0.042 * j, z),
          new V(x, y + 0.74 + 0.042 * j, z),
          0.129,
          0.129,
          0xb4905b,
          8,
        );
    }
  }
  for (let i = 0; i < 30; i++) {
    let x = 0.79 + i * 0.286,
      y = deck(x);
    b.box(
      x,
      y - 0.067,
      5 + rnd(-0.06, 0.06),
      0.271,
      0.132,
      rnd(1.98, 2.24),
      [0x976841, 0x74513b, 0x988064, 0xb78250][i % 4],
      rnd(-0.025, 0.025),
      rnd(-0.018, 0.018),
    );
    for (let s of [-1, 1])
      b.box(x, y + 0.01, 5 + s * 0.69, 0.044, 0.026, 0.045, 0x352921);
  }
  b.mesh();
}

// Narrow parabolic sheets overlap the main drop. Streaks follow the fall,
// with each sheet travelling at a different rate.
export function cascade() {
  const sheets = paint();
  sheets.transparent = true;
  sheets.depthWrite = false;
  sheets.onBeforeCompile = (s) => {
    s.uniforms.time = clock;
    s.vertexShader =
      "varying vec3 waterPos;uniform float time;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 waterPos=position;
 transformed.z+=.036*sin(8.*position.x+time*5.-position.y*3.);
 `,
      );
    s.fragmentShader =
      "varying vec3 waterPos;uniform float time;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 float x=waterPos.x,y=waterPos.y;
 float l=sin(47.*x+sin(7.*x+time+y))*.17+.12*cos(12.*x);
 float line=sin(y*5.+time*10.+7.*x+sin(x*20.));
 diffuseColor.a=clamp(.45+l+.23*line,.1,.89);
 diffuseColor.rgb+=.16*line+.23;
 `,
      );
  };
  const b = new Batch(sheets),
    spray = new Batch(),
    ledge = new Batch();
  for (let i = 0; i < 24; i++) {
    let x = 1.45 + i * 0.15,
      w = rnd(0.13, 0.32),
      speed = rnd(0.93, 1.54);
    const p = (u: number, t: number) =>
      new V(
        x + u * w + (0.095 * sin(x * 11) + 0.18 * (u - 0.5)) * t,
        3.18 - 3.04 * t * t,
        -16.29 + t * speed,
      );
    const color = new C(i % 4 === 0 ? 0x82bcb4 : 0xc8e1d9);
    for (let j = 0; j < 10; j++)
      b.quad(
        p(0, j / 10),
        p(1, j / 10),
        p(1, (j + 1) / 10),
        p(0, (j + 1) / 10),
        color,
      );
    for (let j = 0; j < 5; j++) {
      const z = rnd(-15.44, -14.29);
      stone(
        spray,
        x,
        0.171,
        z,
        rnd(0.14, 0.52),
        0.09,
        rnd(0.29, 0.85),
        0xc6e7df,
      );
    }
  }
  b.mesh(world, false).renderOrder = 2;
  spray.mesh(world, false);
  const ripple = paint();
  ripple.transparent = true;
  ripple.depthWrite = false;
  ripple.onBeforeCompile = (s) => {
    s.uniforms.time = clock;
    s.vertexShader =
      "varying vec3 coord;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ncoord=position;",
      );
    s.fragmentShader =
      "varying vec3 coord;uniform float time;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 diffuseColor.a=.28+.25*sin(coord.z*9.+coord.x*5.-time*3.);diffuseColor.rgb+=.12;`,
      );
  };
  const rings = new Batch(ripple);
  for (const [x, z, w] of [
    [2, -12, 0.38],
    [4.2, -14.3, 0.68],
    [0.7, -13.7, 0.54],
    [-2.8, -8, 0.48],
    [4.9, -6, 0.51],
    [4.7, -2, 0.52],
    [6.9, 1, 0.37],
    [5.2, 2, 0.46],
    [3.2, 6.8, 0.57],
    [2.7, 7.6, 0.31],
    [3.4, 9.6, 0.48],
    [1.9, 11, 0.65],
    [2.9, 13, 0.44],
    [2.5, 16, 0.54],
    [0.6, 18, 0.48],
  ]) {
    const y = surface(z);
    stone(ledge, x, y - 0.06, z, 1.55 * w, w * 0.85, w * 1.4, 0x4a5551, true);
    for (let j = 0; j < 2; j++) {
      const radius = w * (0.83 + j * 0.37);
      const p = (i: number, d: number) =>
        new V(
          x + cos(i * 0.27 + j * 2 + x) * (radius + d),
          y + 0.032,
          z + 1.32 * sin(i * 0.27 + j * 2 + x) * (radius + d),
        );
      for (let i = 0; i < (j ? 6 : 10); i++)
        rings.quad(
          p(i, 0),
          p(i + 1, 0),
          p(i + 1, 0.026),
          p(i, 0.026),
          new C(0xb8dad2),
        );
    }
  }
  rings.mesh(world, false).renderOrder = 1;
  for (const [x, z, h, w] of [
    [0.04, -15.8, 4.15, 3.21],
    [-1.5, -16, 3.2, 2.7],
    [6.67, -15.8, 4.36, 3.44],
    [7.7, -14.2, 2.26, 2.95],
    [21, 10, 2.6, 3.65],
    [18.6, 9.6, 1.8, 2.73],
    [-17.9, 13.7, 1.19, 2.36],
  ]) {
    for (let j = 0; j < 6; j++)
      stone(
        ledge,
        x + 0.21 * sin(j * 9),
        surface(z) + (h * (j + 0.35)) / 6,
        z + 0.11 * cos(5 * j),
        w * rnd(0.89, 1.31),
        h * rnd(0.21, 0.38),
        w * 0.91,
        j % 2 ? 0x535965 : 0x697074,
        j === 5,
      );
  }
  for (const [z, side] of [
    [-12, -1],
    [-9, 1],
    [-5, -1],
    [2, -1],
    [6, 1],
    [9, 1],
    [10, -1],
    [13, -1],
    [17, 1],
  ]) {
    for (let j = 0; j < 29; j++) {
      let t = z + rnd(-1.86, 1.8),
        x = river(t) + (width(t) + rnd(-0.28, 0.46)) * side,
        w = rnd(0.06, 0.44);
      stone(
        ledge,
        x,
        height(x, t),
        t,
        w * 1.22,
        w * 0.75,
        w,
        0x777062,
        j % 7 === 0,
      );
    }
  }
  ledge.mesh();
}
