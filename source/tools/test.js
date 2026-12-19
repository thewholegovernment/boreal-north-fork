() => {
  const { views, ground, pass, keys, hero, walk, renderer } = window;
  const q = [[-80, 40]],
    visited = new Set(["-80,40"]);
  for (let i = 0; i < q.length; i++) {
    let [x, z] = q[i];
    for (let [u, v] of [
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
      [x, z - 1],
    ]) {
      let k = u + "," + v;
      if (
        !visited.has(k) &&
        pass(u / 10, v / 10) &&
        Math.abs(ground(x / 10, z / 10) - ground(u / 10, v / 10)) < 0.36
      ) {
        visited.add(k);
        q.push([u, v]);
      }
    }
  }
  let start = hero.position.clone();
  keys.add("KeyS");
  for (let i = 0; i < 60; i++) walk(1 / 60, i / 60);
  let d = hero.position.distanceTo(start);
  keys.clear();
  for (let i = 0; i < 120; i++) walk(1 / 60, 1 + i / 60);
  let gl = renderer.getContext(),
    ext = gl.getExtension("WEBGL_debug_renderer_info");
  return {
    backend: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown",
    d,
    unreachable: Object.keys(views).filter(
      (k) => !visited.has(views[k].map((x) => Math.round(x * 10)).join(",")),
    ),
    blocked: [
      [-10, 0],
      [5, 2],
      [-6, 4.3],
      [3, -16],
      [17, -6],
      [0, -10],
    ].filter(([x, z]) => pass(x, z)),
    crossing: visited.has("200,-60"),
  };
};
