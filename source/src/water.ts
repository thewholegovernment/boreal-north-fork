import { granite } from "./weathering";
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
  const g = new T.PlaneGeometry(1, 1, 32, 900),
    p = g.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    let z = p.getY(i) * 90,
      a = p.getX(i) * 2,
      x = river(z) + a * (width(z) + 0.55);
    let y = surface(z);
    const c = new C(0x1b5862)
      .lerp(new C(0x8ac4a4), clamp(0.94 + bank(x, z) * 0.68))
      .lerp(new C(0x528e86), clamp(1.45 - Math.abs(z + 15.85) * 2));
    p.setXYZ(i, x, y, z);
    colors.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  const mat = paint();
  mat.transparent = true;
  // The water grid is one skin. Drawing both windings separately duplicates every submission.
  mat.forceSinglePass = true;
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
 if(z > -16.31 && z < -15.81)discard;
 float shallow=smoothstep(.12,.52,diffuseColor.g);
 float swift=1.-smoothstep(.3,1.1,abs(z+16.));
 float u=z-t*.61-coord.y+.145*sin(x+z*.87-t*.83)+.074*sin(2.*x-t*1.42);
 float impact=length((coord.xz-vec2(3.14,-14.96))*vec2(.58,1.));
 float surf=1.-smoothstep(.31,1.65,impact);
 diffuseColor.a-=.28*shallow;
 diffuseColor.rgb+=shallow*vec3(.11,.042,.003)*(.5+.5*sin(2.*x+z));
 diffuseColor.rgb+=vec3(.42,.51,.43)*surf*(.62+.24*sin(impact*19.-t*4.+sin(x*7.)));

 float w=sin(4.*x+u*9.)*.3+sin(x*1.35-u*7.+sin(u*6.))*.55+sin(x*12.+u*23.)*.15;
 float ripple=sin(x*3.+u*27.+w*4.)*.3+sin(u*13.+w*3.)*.5+w*.3;
 float glint=smoothstep(.69,.95,ripple);
 diffuseColor.rgb*=.85+.12*w+.06*ripple+.12*sin(x+z*.72+w);
 diffuseColor.rgb+=vec3(.64,.83,.88)*(.33*glint*(1.-.54*swift)+swift*(.17+.09*sin(24.*x+sin(x*5.+t)+u)) +.09*smoothstep(.5,1.,sin(x*1.8+.4*z+w)));
 `,
      );
  };
  const mesh = new T.Mesh<T.BufferGeometry>(g, mat);
  // Reuse the full grid around the lip. Elsewhere, sample alternate
  // rows and every other cross-section point at reduced resolution.
  const lean = new T.BufferGeometry();
  for (const [name, attr] of Object.entries(g.attributes))
    lean.setAttribute(name, attr);
  const faces: number[] = [];
  for (let row = 0; row < 900;) {
    const next = row + (row >= 604 && row < 620 ? 1 : 2);
    for (let i = 0; i < 32; i += 2) {
      const a = row * 33 + i,
        b = next * 33 + i;
      faces.push(a, b, a + 2, b, b + 2, a + 2);
    }
    row = next;
  }
  lean.setIndex(faces);
  riverDetail = (low) => {
    mesh.geometry = low ? lean : g;
  };
  mesh.receiveShadow = true;
  world.add(mesh);
  const b = new Batch(granite),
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
      rnd(0.254, 0.276),
      0.132,
      rnd(1.98, 2.24),
      [0x976841, 0x74513b, 0x988064, 0xb78250][Math.floor(rnd(0, 4))],
      rnd(-0.025, 0.025),
      rnd(-0.018, 0.018),
    );
    for (let s of [-1, 1])
      b.box(
        x + rnd(-0.049, 0.049),
        y + 0.01,
        5 + s * rnd(0.658, 0.743),
        0.044,
        0.026,
        0.045,
        0x352921,
      );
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
      "varying vec2 flowUV;varying vec3 waterPos;uniform float time;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 waterPos=position;flowUV=uv;
 transformed.z+=.036*sin(8.*position.x+time*5.-position.y*3.);
 `,
      );
    s.fragmentShader =
      "varying vec2 flowUV;varying vec3 waterPos;uniform float time;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 float x=waterPos.x,y=waterPos.y;
 float fall=sqrt(max(.0,(3.21-y)*.31));
 float phase=fall*18.-time*(8.+.65*sin(6.*x));
 float strand=sin(x*41.+.7*sin(x*18.+phase))*.14+.12*cos(16.*x);
 float line=sin(phase+7.*x+sin(x*21.));
 float edge=smoothstep(.0,.16,min(flowUV.x,1.-flowUV.x));
 diffuseColor.a=clamp(.57+strand+.18*line,.12,.92)*(.53+.47*edge);
 diffuseColor.rgb+=.087*line+.13+.07*fall;
 `,
      );
  };
  const b = new Batch(sheets),
    ledge = new Batch(granite);
  // A wet sill behind the streams, split by two teeth at the lip.
  for (const [x, y, z, w, h, d] of [
    [3.2, 1.37, -16.42, 4.65, 3.29, 1.06],
    [2.08, 2.54, -16.23, 1.03, 1.79, 1.31],
    [3.94, 2.35, -16.26, 1.12, 2.08, 1.48],
    [4.05, 0.81, -15.69, 1.23, 1.97, 1.42],
    [1.84, 0.39, -15.16, 1.25, 1.26, 1.24],
    [4.78, 0.17, -14.98, 1.36, 0.97, 1.55],
  ])
    stone(ledge, x, y, z, w, h, d, 0x465854);
  for (const [start, span, count, throwZ] of [
    [1.51, 0.48, 3, 1.04],
    [2.34, 1.4, 8, 1.63],
    [4.16, 0.68, 4, 1.19],
    [4.98, 0.18, 2, 0.98],
  ]) {
    for (let i = 0; i < count; i++) {
      const x = start + (i * span) / count,
        w = (span / count) * rnd(1.02, 1.51),
        speed = throwZ + rnd(-0.21, 0.24),
        lip = -16.42 + 0.117 * sin(4 * x),
        deflect = rnd(-0.12, 0.13);
      const p = (u: number, t: number) =>
        new V(
          x + u * w + (deflect + 0.097 * (u - 0.5)) * t,
          3.172 + 0.018 * sin(x * 9) - 3.09 * t * t,
          lip + speed * t + 0.045 * sin(t * 7 + x),
        );
      const color = new C(i % 3 ? 0xc0dbd3 : 0x639e9b);
      for (let j = 0; j < 12; j++)
        b.quad(
          p(0, j / 12),
          p(1, j / 12),
          p(1, (j + 1) / 12),
          p(0, (j + 1) / 12),
          color,
        );
    }
  }
  for (let i = 0; i < 4; i++) {
    const p = (u: number, t: number) =>
      new V(
        4.06 + i * 0.11 + u * 0.135 - 0.36 * t,
        1.28 - 1.17 * t * t,
        -15.43 + t * (0.95 + i * 0.046),
      );
    for (let j = 0; j < 6; j++)
      b.quad(
        p(0, j / 6),
        p(1, j / 6),
        p(1, (j + 1) / 6),
        p(0, (j + 1) / 6),
        new C(0xa3d8cc),
      );
  }
  b.mesh(world, false).renderOrder = 2;
  const ripple = paint();
  ripple.transparent = true;
  ripple.forceSinglePass = true;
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
 diffuseColor.a=.24+.21*sin(coord.z*8.+coord.x*3.-time*2.46);diffuseColor.rgb+=.12;`,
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
          z + j * 0.31 + 1.32 * sin(i * 0.27 + j * 2 + x) * (radius + d),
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
  for (let j = 0; j < 86; j++) {
    const x = rnd(1.44, 4.92),
      z = -15.18 + rnd(-0.35, 0.67) + 0.22 * sin(4 * x);
    const p = new V(x, surface(z) + rnd(0.02, 0.07), z),
      a = new V(rnd(0.05, 0.23), 0, 0.024),
      d = new V(0.02, 0, rnd(0.06, 0.26));
    rings.quad(
      p.clone().sub(a),
      p.clone().add(d),
      p.clone().add(a),
      p.clone().sub(d),
      new C(0xdeede0),
    );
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
    const base = z < -14 ? 0.04 : height(x, z) - 0.24;
    stone(ledge, x, base + h * 0.39, z, w, h * 1.09, w * 0.86, 0x676968);
    stone(
      ledge,
      x - w * 0.26,
      base + h * 0.18,
      z + w * 0.24,
      w * 0.63,
      h * 0.68,
      w * 0.54,
      0x767571,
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
  // Exposed toes of the two cliff faces bridge the gap to the gravel.
  for (const [x, y, z, w, h, d] of [
    [0.17, 0.29, -14.04, 2.29, 1.28, 1.96],
    [1.16, 0.21, -14.42, 1.16, 0.89, 1.44],
    [5.38, 0.26, -13.75, 1.63, 1.08, 1.57],
    [6.17, 0.82, -13.96, 1.58, 1.34, 1.43],
  ])
    stone(ledge, x, y, z, w, h, d, 0x67685d);
  ledge.mesh();
}
