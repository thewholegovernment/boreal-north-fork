# Boreal · North Fork

[Play in a browser](https://thewholegovernment.github.io/boreal-north-fork/) · [Start in Performance mode](https://thewholegovernment.github.io/boreal-north-fork/?performance)

![Cabin clearing in autumn](shots/cabin.png)

An autumn afternoon in a small 18th-century North American river valley. Follow the path across the bridge, bear left along the eastern bank to find the falls, or stay on the worn trail to the abandoned mill. Return to the clearing and switch to dusk. This is a visual exploration study. There are no survival systems or interiors.

## Touch controls

![Touch controls](shots/mobile.png)

Phones and tablets automatically start in Performance mode. Drag the thumbstick to walk and hold **Run** with your other thumb to sprint. Use **−** and **+** to zoom. Tap the moon to switch between daylight and dusk.

Tap **Landscape** to request fullscreen and landscape orientation. **Exit** returns to the normal view. If a mobile browser refuses orientation lock, the game rotates its canvas and touch input together. Browser bars may remain visible when native fullscreen is unavailable. On iPhone, use Safari → Share → Add to Home Screen and open the icon for more screen space. You can also [force touch controls](https://thewholegovernment.github.io/boreal-north-fork/?touch).

## Keyboard and mouse

| Control | Action |
|---|---|
| WASD | Walk relative to the screen |
| Shift | Run |
| Wheel or − / + | Adjust framing |
| T | Afternoon or dusk |
| P | High or Performance graphics |
| F | Frame rate, draw calls and triangle count |

## Run locally

Use Node 22 or 24 and a WebGL 2 browser. From the source directory run the following.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For production run `npm run build`, then `npm run preview`. Vite emits a self-contained **dist/** with relative paths. Serve it over HTTP. Opening index.html from the filesystem can block ES modules.

## Publish on GitHub Pages

Copy the contents of dist into docs on the publishing branch. In Settings → Pages select **Deploy from a branch**, the publishing branch and **/docs**, then save. The North Fork public mirror also supports **main / (root)**. Its source is in **source/**. For a root deployment update the root index with the same build's asset names by running the following from the mirror root.

```sh
cd source
npm ci
npm run build
cd ..
cp -R source/dist/. docs/
sed 's|\./assets/|./docs/assets/|g' docs/index.html > index.html
```

Commit docs and index.html together. Keep the Three.js license notice and .nojekyll. No external art, fonts or runtime CDN requests are needed.

## Art and engineering

- **Composition.** A fixed orthographic view looks down about 43°. Steam from the chimney and a second plume over the falls give the two ends of the valley a common rhythm. The cabin sits on a leveled bench. A bend in the stream separates the orange maple canopy from the birches on the water. The playable span is 56 world units east to west, about 30 seconds at walking speed before detours.
- **Terrain.** The authored stream profile, ridge, foundation shelves, path segments and tree coordinates live in land.ts, home.ts and valley.ts. The same height and bank functions drive geometry and movement. The continuous terrain shares normals across culling tiles. Ground color blends bank soil, earth, moss, foot traffic and contact shading around obstacles.
- **Trees and undergrowth.** forest.ts grows curved tapering trunks, flared roots, branching elbows and angled sprays. Canvas strokes paint the forked sprays from scratch. Six growth habits share instanced geometry. Wind varies in world space. A small dithered cutaway only affects branches and walls in front of the traveler. floor.ts builds blade clusters, divided fern leaves, flowers and fallen leaves.
- **Buildings and water.** Individual logs, end grain, shakes, chimney courses, hinges, woodpile and tools are assembled in TypeScript. The ruin retains its lintel, wheel and patchy paving. Irregular rock rings form ledges. A transparent ribbon with bank-dependent color and moving highlights follows the stream. Additional curved sheets, spray and foam model the drop.
- **Light and life.** A cached sun shadow, hemisphere light, distance fog and local lamps establish afternoon and dusk. The player uses jointed limbs with a stride driven by velocity. The camera follows with exponential damping. Animated fire, sparks, leaves, insects and smoke continue when idle.
- **Scope.** All artwork is generated locally at startup. Three.js is MIT licensed, with its notice in public. The project uses no game asset packs.

## Visual review

The first playable review exposed hidden entrances and two camera marks in the bank collision margin. The first pass opened corridors, reduced the cutaway and moved those marks. The second rebuilt the waterfall in overlapping sheets, added bedrock shelves and completed the ruined mill. The third replaced crossed grass cards with individual blades, added fern patches and adjusted the traveler's readability and dusk lighting.

The PNGs below are unedited 1920×1080 WebGL captures. Each uses the same camera, terrain and assets as the default game.

[Cabin](shots/cabin.png) · [Deep forest](shots/forest.png) · [Stream](shots/stream.png) · [Falls](shots/falls.png) · [Bridge](shots/bridge.png) · [Mill](shots/ruin.png) · [Fire at dusk](shots/dusk.png) · [Return trail](shots/trail.png) · [Rocky ridge](shots/ridge.png) · [Pond and homestead](shots/pond.png)

For repeatable checks, enter the source directory and start the production preview on port 4173. With Python Playwright and Chromium installed, run `python tools/review.py`. Set CHROMIUM to the browser executable if needed. The optional review mode freezes time between captures. It checks a 0.1-unit reachability grid from spawn, six blocked samples and a one-second walk, then writes the PNGs in shots. All ten marks were reachable.

## Measurements and limitations

A short 10-frame sample at the cabin in headless Chromium at 960×540 CSS pixels, after four warm-up frames per preset, gave these results on **Mesa llvmpipe software rendering**. The counters vary slightly with smoke visibility.

| Preset | FPS | Calls | Triangles |
|---|---:|---:|---:|
| High | 1.16 | 167 | 824,226 |
| Performance | 2.06 | 150 | 324,982 |

Performance mode reduces pixel density, shadows, tree branch geometry, ground detail and river tessellation. The CPU rasterizer was too slow for real-time play here. The 30 FPS target on integrated graphics remains unverified. Press F on the intended machine to measure it.

Tree cards can reveal their planes at close zoom. Dense thickets occasionally show the cutaway pattern. Shadows stay fixed as the leaves move. Water uses stylized sky color rather than scene reflections. Rock facets, simple boots on steep slopes, sparse map edges and approximate object footprints are the main remaining visual limitations. On very wide screens, zoom in to avoid seeing beyond the authored perimeter.
