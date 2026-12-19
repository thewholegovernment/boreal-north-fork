"""Capture unedited gameplay PNGs and synchronized frame times on a production preview."""

import json
import os
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

VIEWS = [
    "cabin", "bridge", "falls", "stream", "forest", "maples", "ridge", "ruin",
    "cabin-night", "forest-night", "falls-night", "bridge-night",
]
SETUP = """() => {
    views.maples = [15, 1];
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return [ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), renderer.info.memory];
}"""
MEASURE = """([name, count]) => {
    const [pose, at] = name.split('@');
    let key = pose.split('-')[0];
    if (pose.endsWith('-night')) {
        views.dusk = views[key];
        key = 'dusk';
    }
    const gl = renderer.getContext(), times = [];
    let stats;
    for (let i = 0; i < count; i++) {
        const t = performance.now();
        stats = view(key, at === undefined ? undefined : Number(at));
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        times.push(Math.round(performance.now() - t));
    }
    return {stats, times, position: views[key]};
}"""


def capture(out, views):
    out.mkdir(parents=True, exist_ok=True)
    width = int(os.getenv("W", 960))
    count = int(os.getenv("N", 3))
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--use-angle=gl", "--ignore-gpu-blocklist",
                  "--enable-webgl", "--disable-dev-shm-usage"],
        )
        page = browser.new_page(viewport={"width": width, "height": width * 9 // 16})
        page.set_default_timeout(120000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        start = time.perf_counter()
        page.goto(os.getenv("URL", "http://localhost:4173/?review"))
        page.wait_for_function("window.view !== undefined")
        results = {"gpu": page.evaluate(SETUP)}
        results["start_s"] = round(time.perf_counter() - start, 3)
        print(results, flush=True)
        if os.getenv("CHECK"):
            check = page.evaluate(Path(__file__).with_name("test.js").read_text().rstrip(";\n"))
            print(check, flush=True)
            assert check["crossing"] and 1 < check["d"] < 2
            assert not check["blocked"] and not check["unreachable"]
            results["check"] = check
        for name in views:
            result = page.evaluate(MEASURE, [name, count])
            page.screenshot(path=str(out / (name + ".png")))
            print(name, result, errors, flush=True)
            results[name] = result
            (out / "metrics.json").write_text(json.dumps(results, indent=2) + "\n")
        browser.close()
        assert not errors, errors


if __name__ == "__main__":
    capture(Path(sys.argv[1]), sys.argv[2:] or VIEWS)
