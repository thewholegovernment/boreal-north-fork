// All directions here are screen-relative. walk.ts applies the camera yaw once.
export const stick = { x: 0, z: 0, run: false };
export const touchMode =
  navigator.maxTouchPoints > 0 ||
  matchMedia("(pointer:coarse)").matches ||
  new URLSearchParams(location.search).has("touch");
export const stage = document.getElementById("stage")!;
const pad = document.getElementById("stick")!,
  knob = pad.firstElementChild as HTMLElement;
const run = document.getElementById("run")!,
  expand = document.getElementById("expand")!,
  light = document.getElementById("light")!;
let landscape = false,
  rotated = false;
let pointer = -1,
  runner = -1;
function recenter() {
  pointer = -1;
  runner = -1;
  stick.x = stick.z = 0;
  stick.run = false;
  knob.style.transform = "";
  run.classList.remove("pressed");
}
function steer(e: PointerEvent) {
  if (e.pointerId !== pointer) return;
  const rect = pad.getBoundingClientRect();
  const x = e.clientX - rect.x - rect.width / 2,
    y = e.clientY - rect.y - rect.height / 2;
  const r = rect.width * 0.35,
    d = Math.hypot(x, y),
    amount = Math.max(0, Math.min(1, (d / r - 0.12) / 0.88));
  const dx = rotated ? y : x,
    dy = rotated ? -x : y;
  stick.x = (dx / Math.max(d, 1)) * amount;
  stick.z = (dy / Math.max(d, 1)) * amount;
  const travel = Math.min(1, r / Math.max(1, d));
  knob.style.transform =
    "translate(" + dx * travel + "px," + dy * travel + "px)";
}
function release(e: PointerEvent) {
  if (pointer === e.pointerId) {
    pointer = -1;
    stick.x = stick.z = 0;
    knob.style.transform = "";
  }
  if (runner === e.pointerId) {
    runner = -1;
    stick.run = false;
    run.classList.remove("pressed");
  }
}
export function layout() {
  rotated = landscape && innerHeight > innerWidth;
  stage.classList.toggle("sideways", rotated);
  recenter();
}
export function touchControls(
  resize: () => void,
  toggleLight: () => void,
  zoom: (delta: number) => void,
) {
  if (!touchMode) return;
  document.getElementById("controls")!.hidden = false;
  pad.onpointerdown = (e) => {
    if (pointer !== -1) return;
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
    steer(e);
  };
  pad.onpointermove = steer;
  run.onpointerdown = (e) => {
    if (runner !== -1) return;
    runner = e.pointerId;
    run.setPointerCapture(runner);
    stick.run = true;
    run.classList.add("pressed");
  };
  for (const el of [pad, run]) {
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = release;
  }
  stage.oncontextmenu = (e) => e.preventDefault();
  window.addEventListener("blur", recenter);
  document.addEventListener("visibilitychange", recenter);
  light.onclick = toggleLight;
  document.getElementById("near")!.onclick = () => zoom(-2);
  document.getElementById("far")!.onclick = () => zoom(2);

  function setWide(on: boolean) {
    landscape = on;
    expand.lastElementChild!.textContent = on ? "Exit" : "Landscape";
    expand.setAttribute("aria-pressed", String(on));
    resize();
  }
  // A rotated viewport also works on phones without element fullscreen or orientation lock.
  expand.onclick = async () => {
    if (landscape) {
      setWide(false);
      try {
        screen.orientation?.unlock?.();
      } catch {}
      if (document.fullscreenElement)
        await document.exitFullscreen().catch(() => {});
      return;
    }
    setWide(true);
    try {
      await document.documentElement.requestFullscreen({
        navigationUI: "hide",
      });
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      if (landscape) await orientation.lock?.("landscape");
    } catch {
      /* Keep CSS landscape if browser policy disallows the native API. */
    }
    resize();
  };
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) setWide(false);
  });
}
