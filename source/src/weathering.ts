import * as T from "three";
import { paint, separate, rnd } from "./art";

// Periodic value noise. Pack broad stains, broken edges, flecks and grit
// into one mipmapped sample, shared between soil and granite.
const size = 256,
  data = new Uint8Array(size * size * 4);
separate(216, () => {
  for (let channel = 0; channel < 4; channel++) {
    const n = [6, 19, 57, 217][channel],
      lattice = Array.from({ length: n * n }, () => rnd(0, 255));
    const at = (x: number, y: number) => lattice[(y % n) * n + (x % n)];
    const fade = (t: number) => t * t * (3 - 2 * t);
    for (let i = 0; i < size * size; i++) {
      const u = ((i % size) * n) / size,
        v = (Math.floor(i / size) * n) / size,
        x = Math.floor(u),
        y = Math.floor(v),
        a = fade(u - x),
        b = fade(v - y);
      data[i * 4 + channel] =
        (at(x, y) * (1 - a) + at(x + 1, y) * a) * (1 - b) +
        (at(x, y + 1) * (1 - a) + at(x + 1, y + 1) * a) * b;
    }
  }
});
export const grain = new T.DataTexture(data, size, size);
grain.wrapS = grain.wrapT = T.RepeatWrapping;
grain.magFilter = T.LinearFilter;
grain.minFilter = T.LinearMipMapLinearFilter;
grain.generateMipmaps = grain.needsUpdate = true;
export const granite = paint();
granite.onBeforeCompile = (s) => {
  s.uniforms.weather = { value: grain };
  s.vertexShader =
    "varying vec3 loc; varying float slope;\n" +
    s.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nloc=position;slope=normal.y;",
    );
  s.fragmentShader =
    "uniform sampler2D weather; varying vec3 loc; varying float slope;\n" +
    s.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
 vec4 a=texture2D(weather,(loc.xz+loc.y*vec2(.73,-.42))*.218);
 vec4 b=texture2D(weather,vec2(loc.z-.7*loc.x,loc.y+.17*loc.x)*vec2(.26,.36));
 float joint=abs(fract(loc.y*2.3+loc.x*.31+loc.z*.16+.2*b.r+.11*a.g)-.52);
 float wet=1.-smoothstep(.17,1.05,loc.y+.22*a.r+.009*loc.z);
 float moss=smoothstep(.61,.787,dot(a,vec4(.38,.29,.21,.12))+.16*slope+.08*b.g-.16*wet);
 float bloom=smoothstep(.74,.82,dot(b.rgb,vec3(.4,.2,.4))+.09*a.b);
 vec3 rock=diffuseColor.rgb*mix(vec3(.68,.76,.86),vec3(1.17,1.08,.94),b.r);
 rock=mix(rock,vec3(.139,.168,.063)*(.56+.66*a.g),moss);
 rock=mix(rock,vec3(.39,.4,.257),bloom*.53);
 rock*=.53+.45*a.b+.33*b.a+.32*(a.a-.5);
 rock*=1.-.42*wet-.36*(1.-smoothstep(.016,.091,joint))*smoothstep(.3,.64,a.r);
 diffuseColor.rgb=rock;`,
    );
};
