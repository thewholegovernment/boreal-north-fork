import * as T from "three";
import { bases, paint, rnd, separate, sin, cos, tau } from "./art";
import { grain } from "./weathering";

// Bake localized litter directly into one transparent ground layer. The
// outer margin stays clear, so clamping is safe outside the walkable area.
export function soil(
  river: (z: number) => number,
  width: (z: number) => number,
  path: (x: number, z: number) => number,
) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 1024;
  const pen = sheet.getContext("2d")!;
  pen.setTransform(16, 0, 0, 16, 512, 512);
  function scatter(
    x: number,
    z: number,
    r: number,
    count: number,
    palette: string[],
    size: number,
    stretch: number,
    opacity: number,
  ) {
    for (let i = 0; i < count; i++) {
      const a = rnd(0, tau),
        d = r * rnd(0.14, 1),
        u = x + d * cos(a),
        v = z + d * sin(a);
      if (Math.abs(u) > 31 || Math.abs(v) > 31) continue;
      pen.fillStyle = palette[i % palette.length];
      pen.globalAlpha = opacity * rnd(0.47, 1);
      const w = size * rnd(0.44, 1.59);
      pen.beginPath();
      pen.ellipse(u, v, w * stretch, w, a + sin(x * 3 + i) * 1.2, 0, tau);
      pen.fill();
    }
  }
  separate(448, () => {
    for (const { x, z, s, broad } of bases) {
      if (Math.abs(x) > 32 || Math.abs(z) > 32) continue;
      scatter(
        x,
        z,
        s * 1.75,
        40,
        broad
          ? ["#995127", "#965626", "#583218"]
          : ["#4b3525", "#31211a", "#728137"],
        0.26,
        1.19,
        0.2,
      );
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4 + x,
          d = s * rnd(0.31, 2.37),
          u = x + d * sin(a),
          v = z + d * cos(a);
        scatter(
          u,
          v,
          0.89,
          37,
          broad
            ? ["#c87a25", "#83532d", "#cf9837", "#744829"]
            : ["#956136", "#453327", "#ac8340"],
          broad ? 0.056 : 0.023,
          broad ? 1.4 : 3.6,
          broad ? 0.79 : 0.59,
        );
      }
    }
    for (let i = 0; i < 340; i++) {
      const z = rnd(-29, 29),
        x = river(z) + (i % 2 ? 1 : -1) * (width(z) + rnd(-0.15, 0.46));
      scatter(
        x,
        z,
        0.53,
        24,
        ["#58463a", "#a58d65", "#645a49", "#958674"],
        0.042,
        1.51,
        0.69,
      );
    }
    for (let i = 0; i < 2400; i++) {
      const x = rnd(-29, 29),
        z = rnd(-28, 28),
        t = path(x, z);
      if (t < 1.1)
        scatter(
          x,
          z,
          0.68,
          t < -0.26 ? 6 : 21,
          ["#80613d", "#795135", "#ecd79c", "#ca9042"],
          0.047,
          1.71,
          0.5,
        );
    }
    scatter(
      -13.7,
      4.56,
      1.29,
      82,
      ["#e3b876", "#9d6035", "#dda260"],
      0.041,
      2.5,
      0.88,
    );
    scatter(-12.3, 3.34, 1.34, 66, ["#552d17", "#ad7740"], 0.037, 2.3, 0.78);
    scatter(
      -6,
      4.3,
      0.97,
      106,
      ["#33291f", "#4d413a", "#9c8970"],
      0.087,
      1.6,
      0.8,
    );
  });
  const layer = new T.CanvasTexture(sheet);
  layer.flipY = false;
  layer.colorSpace = T.SRGBColorSpace;
  const mat = paint();
  mat.onBeforeCompile = (s) => {
    s.uniforms.weather = { value: grain };
    s.uniforms.litter = { value: layer };
    s.vertexShader =
      "varying vec2 groundXZ;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ngroundXZ=position.xz;",
      );
    s.fragmentShader =
      "varying vec2 groundXZ;uniform sampler2D weather,litter;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 vec4 n=texture2D(weather,groundXZ*.107);
 vec4 l=texture2D(litter,groundXZ/64.+.5);
 diffuseColor.rgb=mix(diffuseColor.rgb,l.rgb,l.a*.84);
 diffuseColor.rgb*=.657+dot(n-.5,vec4(.15,.22,.34,.31));
 diffuseColor.rgb+=vec3(.008,.008,.006);`,
      );
  };
  mat.emissive.set(0x0c0c09);
  return mat;
}
