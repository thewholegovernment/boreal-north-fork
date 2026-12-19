# North Fork environmental refinement

The original public build is preserved at commit `1696e6f` on main. The original camera, collision layout, lighting presets, controls and character are unchanged. The art is generated in TypeScript. The PNGs are unedited browser screenshots.

## Performance

Chromium WebGL 2 via ANGLE on Mesa llvmpipe, LLVM 19.1.7, at 960 × 540 CSS pixels, device scale 1. Both builds used the same host and preset for each comparison. High uses the full viewport. Performance uses 0.74 pixel ratio and the existing reduced shadow map. The High sample covers all twelve poses. Performance covers the cabin, falls, forest at dusk and bridge. Each pose has three synchronized render times with a 1 × 1 pixel readback. Times include pose changes and GPU synchronization. Startup is one fresh local navigation through the first completed render for each run.

| Preset and build | Median ms | Mean calls | Mean submitted triangles | Startup s | Geometries | Textures |
|---|---:|---:|---:|---:|---:|---:|
| High original | 806 | 143.0 | 795,166 | 14.08 | 127 | 7 |
| High refined | 745.5 | 140.9 | 512,160 | 15.63 | 129 | 9 |
| Performance original | 452 | 127.5 | 321,826 | 14.82 | 105 | 7 |
| Performance refined | 437.5 | 124.8 | 295,522 | 14.73 | 107 | 9 |

Frame times here measure software rendering and fluctuate with host load. These short runs do not establish hardware FPS or battery use. An Intel MacBook and a physical phone remain untested. The smaller submission count comes mainly from omitting hidden branch caps and redundant river triangles. Frame time also includes shading, transparency and visible coverage.

Estimated resident art textures with RGBA8 mip chains rise from **6.75 to 12.42 MiB**. The original uses five 512² maps and a 128² puff. The additions are a 1024² litter layer and 256² packed noise. Renderer counts include the shadow target. Its RGBA8 color buffer alone is another 36 MiB on High or 4 MiB on Performance in both builds. Geometry bytes, depth, driver storage and framebuffer copies are excluded. Actual VRAM use was unavailable.

[High original](comparison/baseline/metrics.json) · [High refined](comparison/refined/metrics.json) · [Performance original](comparison/low-before/metrics.json) · [Performance refined](comparison/low-after/metrics.json)

## Matched views

Select a PNG to see its native size. Both columns use the same position, 18-unit vertical field, lighting and review clock.

| Position (x, z) | Original | Refined |
|---|---|---|
| Cabin clearing (-8, 4) | ![Original Cabin clearing](comparison/baseline/cabin.png) | ![Refined Cabin clearing](comparison/refined/cabin.png) |
| Bridge crossing (5, 5) | ![Original Bridge crossing](comparison/baseline/bridge.png) | ![Refined Bridge crossing](comparison/refined/bridge.png) |
| Waterfall (6.2, -10) | ![Original Waterfall](comparison/baseline/falls.png) | ![Refined Waterfall](comparison/refined/falls.png) |
| Riverbank (5.45, 11.5) | ![Original Riverbank](comparison/baseline/stream.png) | ![Refined Riverbank](comparison/refined/stream.png) |
| Conifers (-19.2, 17) | ![Original Conifers](comparison/baseline/forest.png) | ![Refined Conifers](comparison/refined/forest.png) |
| Deciduous forest (15, 1) | ![Original Deciduous forest](comparison/baseline/maples.png) | ![Refined Deciduous forest](comparison/refined/maples.png) |
| Rocky ridge (17, 14) | ![Original Rocky ridge](comparison/baseline/ridge.png) | ![Refined Rocky ridge](comparison/refined/ridge.png) |
| Mill ruins (20, -1.8) | ![Original Mill ruins](comparison/baseline/ruin.png) | ![Refined Mill ruins](comparison/refined/ruin.png) |
| Cabin at dusk (-8, 4) | ![Original Cabin at dusk](comparison/baseline/cabin-night.png) | ![Refined Cabin at dusk](comparison/refined/cabin-night.png) |
| Forest at dusk (-19.2, 17) | ![Original Forest at dusk](comparison/baseline/forest-night.png) | ![Refined Forest at dusk](comparison/refined/forest-night.png) |
| Falls at dusk (6.2, -10) | ![Original Falls at dusk](comparison/baseline/falls-night.png) | ![Refined Falls at dusk](comparison/refined/falls-night.png) |
| Bridge at dusk (5, 5) | ![Original Bridge at dusk](comparison/baseline/bridge-night.png) | ![Refined Bridge at dusk](comparison/refined/bridge-night.png) |

## What changed

* A wet granite sill splits the falls into separate streams. Narrow side streams skip across a lower ledge. Rim wear, recessed joints, sediment, wet footings, lichen and broken moss soften the rock silhouette. A packed noise texture supplies small-scale material changes across faces.
* The ground carries a baked layer of litter determined by tree type, gravel at bends, ash and axe chips. Clumps of curved blades vary in height and color. Short roots, mushrooms and fruiting canes use the existing detail group.
* The broadleaf generator bends branches off their main axes and opens gaps between crowns. The conifer models keep their old proportions. Lower growth thins irregularly. Passing gusts use the same world direction across rotated instances.
* Shingle edges, sill wear, seams, fittings, split wood, bucket handles and a rope coil give the homestead signs of use. Evening light extends beyond the front panes. The bridge uses individual plank widths, fasteners and timber colors.
* Generator seeds are fixed at subsystem boundaries. This keeps an extra stone or board from rearranging distant trees. The game still uses the existing movement, camera, cutaway, mobile interface, sun, fog and two graphics profiles.

## Review notes and rejected changes

During development the ridge, falls, bridge, cabin and forest were rendered again as individual systems changed. The first cliff material produced parallel streaks along steep faces. The revised projection samples across two directions. A brighter soil mix washed out the cabin path, so its base gain was lowered. The first side flow disappeared against a shelf. A short second cascade now continues into the pool.

Three further reviews followed the initial assembly.

1. **Contact and shadows.** The cliff looked cut off at the water. Low shelves, selectively blended shoulder normals and a small soil-only lift preserve shape in the dark bank. Hard seams remain at fractures.
2. **Movement.** Eight successive samples each at the falls, dusk clearing and bridge exposed almost invisible drifting leaves and spray, plus distracting glints near the lip. Point sizes now use pixels, the lip highlights are quieter and the area immediately around the fire has fewer stray blades.
3. **Whole scene and reduced graphics.** Checked the trail, stream, rock faces, ruins, tree cover and dusk lighting at gameplay scale. The water kept its silhouette at half the original cross-stream tessellation. The final pass removed redundant transparency submissions from the river and ripples, reduced tuft density on Performance and added restrained dusk-only light around the front panes.

## Remaining limitations

The canopy still uses painted cards. At maximum zoom some sprays read as planes, and the foreground cutaway can show stippling near the traveler. The sun shadow is baked at startup or when switching presets, so fine wind motion does not move the ground shadow. Rock joints still repeat on a few large faces. Shallows use tinted transparency, local ripples and painted highlights. Leaves follow the channel with approximate lateral drift and can cross small rocks. The flow and reflections are illustrative. Subpixel props are hard to read on a small screen.

## Reproduce

Start the production preview from the source directory. Python Playwright and WebGL 2 Chromium are required for the optional capture tool. Set CHROMIUM to the executable if it differs from /usr/bin/chromium. Run the same tool against both builds, changing the URL when necessary. Omit CHECK during benchmarking. It exercises the walk and collision grid before taking pictures.

```sh
npm ci
npm run build
npm run preview
# From another terminal in the same source directory
python tools/compare.py /tmp/high
URL='http://localhost:4173/?review&performance' python tools/compare.py /tmp/low cabin falls forest-night bridge
CHECK=1 W=1920 N=2 python tools/compare.py /tmp/gallery cabin bridge falls dusk
N=2 python tools/compare.py /tmp/movement falls@2.32 falls@2.435 falls@2.55
```
