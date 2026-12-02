# 05 — The Karpathy reference, and how to make a three.js city look premium

Researched 2026-12-03. Verification legend used throughout:

- **[V-src]** verified by reading the actual source or page this session (live site files, installed `node_modules`, npm registry, a local test run).
- **[V-web]** taken from a web page or article fetched this session (secondary source).
- **[M]** from memory / general practice, not re-checked this session. Treat as a strong default, not a fact.

---

## Part 1 — The reference: "what Karpathy did with the country"

### 1.1 Verdict

The collaborator almost certainly means **usaciv** — "The United States as a strategy-game map", published by Andrej Karpathy on **2026-11-26**, one week before this research.

| | |
|---|---|
| Live URL | https://karpathy.ai/usaciv/ |
| Announcement | https://x.com/karpathy/status/2125779541952246039 (X blocks fetching; text below is from search snippets) |
| GitHub repo | **None found.** Karpathy's public repo list (GitHub API, sorted by creation) has nothing newer than `jobs` (March 2026). The source ships as `usaciv-source.zip`, MIT licensed, linked from the map's Help dialog [V-src: string in `js/app/help.js`]. |
| Page title | "usaciv — the United States as a strategy game" [V-src] |
| Meta description | "The real United States drawn like a 4X strategy map: hex terrain, cities with yields, lenses and resources, all from public data." [V-src] |

Why it matches the phrase "the country, the US, showing strategic things, the cities, the communities": it is a *strategy-game* map of the *US*, its primary objects are *cities* (524 metro/micro areas with city screens) and *counties* (a 3,100+ county Explorer). Every word in the collaborator's description maps onto it. Confidence: high.

Karpathy's post, as quoted in search results [V-web]: "I asked Claude to populate a Civilization-style game map with real data from the US. Opus 5.5 downloaded and parse a ton of public data and 7 hours and 45K lines of code later... it works :) - 31 real data sources including Census, BEA, BLS, EIA, NOAA, USGS, DoD, NPS, FAA, F…"

### 1.2 What it shows [V-web unless marked]

- 31 public data sources reconciled onto one **25 km hex grid** of the contiguous US (the hex grid is the join key across all layers).
- Real data re-expressed in 4X-game vocabulary: GDP becomes Gold; industry specialisations become districts (San Jose gets a Campus, Detroit is "Motor City", Los Angeles a Theater Square); workforce becomes citizens; national parks and top research universities become wonders, by published rules.
- **19 lenses** (recolour the whole map by one metric: income, degrees, faith, disasters, ...), **9 advisors**, a resources-on-tiles toggle, a national "yields" bar.
- **City screen** for 524 metro areas (population, GDP, employment mix, income, housing).
- **State panel**, an **Almanac** ("What every number means and where it comes from" [V-src: button title]), and a **county Explorer** where any column becomes a table and scatter plot.
- View-only: it is an information map dressed as a game, not a simulation.

### 1.3 Tech stack [V-src — read from the live files]

- **Canvas 2D, not WebGL.** `index.html` has a single `<canvas id="map">` and `main.js` calls `getContext("2d")`. No three.js, no map library, no framework, no bundler.
- Vanilla ES modules: `index.html` loads exactly one stylesheet (`css/style.css`, ~41 KB, 549 lines) and one module (`js/main.js`), which imports `camera.js`, `world.js`, `render/map.js`, `render/banners.js`, `render/overlays.js`, `ui/{topbar,tooltip,lenses,cityPanel,statePanel,infoPanel,pedia,yieldReport,minimap,icon}.js`, `app/{search,api,share,help}.js`, `ext/index.js`.
- No external requests: no web fonts, no CDN scripts. Favicon is an inline SVG data URI.
- Rendering strategy (from comments in `main.js`): the map is painted to an offscreen cache larger than the view; panning blits it, zooming blits it scaled and re-renders once the camera settles; idle time pre-paints the next zoom step in and out a strip at a time.
- Camera (`camera.js`): eased wheel zoom around the cursor anchor, and `flyTo()` that follows the **van Wijk & Nuij "smooth and efficient zooming and panning" path** (zoom out, travel, zoom in) with `RHO = 1.3` and a cubic ease-in-out.
- State lives in the URL hash (shareable views), plus a Share popover that copies a link or downloads an image.

### 1.4 Visual design language [V-src — from `style.css`]

Palette (CSS custom properties, verbatim):

```css
:root {
  --ink: #efe4c6;          /* parchment text */
  --ink-dim: #b9ab88;
  --gold: #c9a45c;         /* every rule, border and heading */
  --gold-bright: #ecd08e;
  --panel: rgba(16, 25, 35, 0.98);
  --panel-2: rgba(28, 41, 56, 0.98);
  --line: rgba(201, 164, 92, 0.55);
  --serif: "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
  --sans: -apple-system, "Segoe UI", system-ui, sans-serif;
  --topbar-h: 40px;
}
body { background: #0d2a47; }   /* ocean navy */
```

- **Typography:** system fonts only. Headings and labels are Palatino serif, *uppercase, letter-spaced 0.06–0.22em, normal weight, gold* (22 of 25 `font-family` declarations are the serif). Body and numbers are the system sans with `font-variant-numeric: tabular-nums`. Tiny "kind" eyebrows at 10px / 0.22em tracking sit above 24px city names.
- **Panels:** vertical navy gradient, 1px translucent gold border, layered shadow (`0 0 0 1px rgba(0,0,0,.6), 0 8px 24px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,235,190,.08)`), 6px radius, `backdrop-filter: blur(8px)`. One panel recipe reused everywhere.
- **Layout:** full-bleed canvas; 40px top bar (brand emblem, national yields, search, share/help/almanac buttons) with a 1px gold bottom rule; lens dock + legend bottom-left; minimap; right-hand detail panel that becomes a swipeable bottom sheet on mobile; modal Almanac and Help.
- **Interactions:** hover tooltips on cells and cities; click a city for its screen, a state for its panel; double-click to zoom; pinch/drag on touch; `/` or Ctrl/Cmd-K search combobox; keys to cycle lenses; `R` toggles resources; `?` help; Esc closes in a sensible order; "hover or drag the legend scale to show only that range".
- **Polish signals:** full ARIA roles and live regions, `:focus-visible` rings, `<kbd>` hints, a `theme-color`, OG/Twitter cards with a 1200x630 render, seven responsive breakpoints, a themed loading line ("Surveying the land…").

### 1.5 Why people praised it [V-web]

- The *metaphor*: a familiar game UI makes dry federal statistics legible and fun ("living textbook"; CivFanatics covered it; "Super fun to browse!").
- *Density with provenance*: 31 real sources, every number explained in the Almanac.
- *The build story*: about 7 hours, about 45K lines, one agentic session — widely cited as a milestone for long-horizon agentic coding. It spawned country clones within days (Spain, UK, Philippines, Australia, India with 3D mountains and trains).
- Criticisms: view-only; some drag lag; a few states/territories skipped; nobody independently audited the figures.

### 1.6 Ranked candidates

1. **usaciv** (Nov 2026) — https://karpathy.ai/usaciv/ — matches "country / US / strategic / cities / communities". Very likely.
2. **US Job Market Visualizer** (Mar 2026) — https://karpathy.ai/jobs/ , repo https://github.com/karpathy/jobs (about 2.1k stars; created 2026-03-14). A static single-file HTML treemap of 342 BLS occupations (143M jobs), area = employment, four colour layers (BLS Outlook, Median Pay, Education, Digital AI Exposure), click-through to BLS pages. Python pipeline (Playwright scrape, BeautifulSoup, LLM scoring via OpenRouter). It is about occupations, not places, so it fits "the US" but not "cities, communities". Unlikely to be the one meant, but it is the other viral Karpathy US-data visualisation of 2026.
3. Nothing else found (no Karpathy data-centre/power-grid map turned up). [searched, not exhaustive]

### 1.7 What to steal for the Venus Project city

usaciv's lesson is not rendering tech; it is **information architecture on top of a beautiful map**:

- **Lenses**: one keypress recolours the whole city by a system — energy, transit, water, food, housing, research, recreation. Each lens has a legend with a draggable range filter.
- **A yields bar**: city-wide totals in the top bar (population, MW generated, hectares of green, trains in service) with tabular numerals.
- **Entity screens**: click a dome/ring/district and get a panel with an eyebrow kind, a big letter-spaced name, chips, and 4–8 stat tiles.
- **Almanac**: a modal explaining what each structure is and where the idea comes from in Fresco's writing. Provenance is what made usaciv feel serious.
- **Camera manners**: eased zoom to cursor, van Wijk-style fly-to, URL-hash state, a share button that exports an image.
- **One panel recipe, one accent colour, system-or-two fonts, no clutter.** For a Fresco aesthetic swap navy+gold for off-white+teal/cyan on deep blue, but keep the discipline.
- Keyboard shortcuts, search (`/`), a minimap, and a themed loader.

---

## Part 2 — three.js in late 2026: versions, renderer choice, techniques

### 2.1 Versions (npm registry, checked 2026-12-03) [V-src]

| Package | Version | Notes |
|---|---|---|
| `three` | **0.187.0** (r187, published 2026-10-30) | already in this project's `package.json` |
| `postprocessing` (pmndrs) | **6.39.6** (2026-11-01) | peer `three >= 0.168.0 < 0.188.0` — compatible with r187, will need a bump when r188 lands |
| `n8ao` | **2.1.0** | peer `three >= 0.137`, `postprocessing >= 6.30.0` |
| `camera-controls` | **3.1.2** | peer `three >= 0.126.1` |
| `three-mesh-bvh` | 0.10.0 | fast raycasts on merged geometry |
| `gsap` | 3.15.1 | timeline for tours |
| `@theatre/core` | 0.7.2 | optional keyframe studio |
| `lil-gui` | 0.21.0 | dev tweak panel |
| `stats-gl` | 4.2.3 | GPU/CPU frame timing |
| `detect-gpu` | 5.0.70 | optional tiering |
| `vite` | 8.4.1 | |
| `playwright` / `playwright-core` | 1.65.2 | screenshots |
| `puppeteer` | 26.0.0 | alternative |
| `@takram/three-atmosphere` | 0.19.1 | physically based sky, but peers on React (`@react-three/fiber >= 9`, `react >= 19`) — not for a vanilla build |

Pin `three` exactly (`"three": "0.187.0"`), because addons and `postprocessing` are sensitive to minor releases.

Import paths [V-src: `exports` map in `three/package.json`]:

```js
import * as THREE from 'three';                               // WebGLRenderer build
import { Sky } from 'three/addons/objects/Sky.js';            // 'three/addons/*' -> examples/jsm/*
import { Water } from 'three/addons/objects/Water.js';
import { CSM } from 'three/addons/csm/CSM.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
// WebGPU track (do not mix with the above renderer):
// import * as THREE from 'three/webgpu';  import { ... } from 'three/tsl';
```

### 2.2 r181–r187 changes that will bite [V-web: three.js Migration Guide; cross-checked in source where marked]

- **`PCFSoftShadowMap` is gone.** Deprecated r182, and in r187 `WebGLShadowMap` logs "PCFSoftShadowMap has been removed. Using PCFShadowMap instead." [V-src]. Use `THREE.PCFShadowMap` (now soft, Vogel-disk sampled, honours `light.shadow.radius` [V-src: `shadowRadius` in the shader chunk]) or `VSMShadowMap`.
- **`THREE.Clock` is deprecated (r183)** and warns; use `THREE.Timer` (`timer.update(timestamp)`, `timer.getDelta()`, `timer.getElapsed()`, `timer.connect(document)` to pause on tab hide) [V-src].
- **Sky** lost a legacy gamma step in r183 (looks different from old tutorials; needs re-tuning) and lost its `up` uniform in r186 (always +Y). In r187 it has **built-in procedural clouds** and a sun-disc switch. Uniforms [V-src]: `turbidity, rayleigh, mieCoefficient, mieDirectionalG, sunPosition, cloudScale, cloudSpeed, cloudCoverage, cloudDensity, cloudElevation, showSunDisc, time`.
- **PMREM** was rewritten on cube render targets in r187 (`CubeUVReflectionMapping` removed); reflections look slightly different. r181 made rough PBR surfaces slightly brighter.
- r184: background/environment rotation now follows object rotation convention.
- **`WebGLRenderer` now has a built-in effects chain**: constructor option `outputBufferType: THREE.HalfFloatType` plus `renderer.setEffects([...passes])`, with tone mapping and colour-space conversion applied automatically (no `OutputPass`) [V-src: WebGLRenderer.js]. It is new; I did not test it. The pmndrs library is still the richer option.
- `WebGLRenderer` also takes `reversedDepthBuffer: true` (needs `EXT_clip_control`), which is a cleaner fix for z-fighting at city scale than `logarithmicDepthBuffer` [V-src option exists; behaviour M].

### 2.3 WebGLRenderer or WebGPURenderer?

**Recommendation: stay on `WebGLRenderer` for this project.**

- `WebGPURenderer` (`three/webgpu`) uses WebGPU with an automatic WebGL 2 fallback, and TSL compiles to both WGSL and GLSL [V-web: threejs.org manual]. Community sources disagree on whether it is "production ready" in 2026; a maintainer-linked forum post still calls it experimental (undated) [V-web, conflicting].
- The deciding factor is the ecosystem, not the renderer: `postprocessing` 6.x, `n8ao`, the classic `Sky`, `Water`, `CSM` and `EffectComposer` addons, and every `onBeforeCompile` GLSL patch are **WebGL-only**. The WebGPU track has its own parallel set (`SkyMesh`, `WaterMesh`, `CSMShadowNode`, and TSL nodes in `three/addons/tsl/display/`: `BloomNode, GTAONode, SMAANode, TRAANode, DepthOfFieldNode, OutlineNode, Lut3DNode, SSRNode, SSGINode, GodraysNode` ... [V-src: directory listing]). You pick one world.
- WebGPU buys compute shaders and cheaper draw submission. A static 4 km city with instancing does not need either; WebGL 2 handles it and runs everywhere, including headless screenshot rigs.
- If a v2 wants WebGPU: it is a rewrite of materials/effects to TSL, not a flag.

### 2.4 Renderer, colour management, tone mapping

```js
import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({
  canvas,
  powerPreference: 'high-performance',
  antialias: false,   // AA is done in post (SMAA); MSAA on the default framebuffer is wasted
  stencil: false,
  depth: false,       // the composer owns the depth buffer
});
renderer.outputColorSpace = THREE.SRGBColorSpace;   // default; postprocessing follows it
renderer.toneMapping = THREE.NoToneMapping;         // tone-map once, at the end of the composer
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;       // PCFSoft no longer exists
```

The four constructor flags and "leave renderer tone mapping off, add a `ToneMappingEffect` last" are the `postprocessing` README's own recommendations [V-web].

Colour management rules [M]: `THREE.ColorManagement.enabled` is on by default; hex/CSS colours passed to `THREE.Color` are treated as sRGB and converted to linear working space; colour textures need `texture.colorSpace = THREE.SRGBColorSpace`, data textures (normal/roughness/noise) must stay `NoColorSpace`. Light the scene in linear HDR (`HalfFloatType` buffers), tone-map last.

Tone-mapping choice for **white architecture under a bright sky** (available: `Linear, Reinhard, Cineon, ACESFilmic, AgX, Neutral` [V-src]):

- **AgX** — best highlight roll-off; saturated lights desaturate to white gracefully instead of clipping to neon. Flat out of the box: add a little contrast and saturation afterwards. Default of `ToneMappingEffect` in postprocessing 6.39 [V-src]. **Start here.**
- **Neutral** (Khronos PBR Neutral) — keeps base colours and whites exactly as authored, only compresses above roughly 0.8. Good if the brand look is "clean white model"; harsher on a HDR sky/sun. [M]
- **ACES Filmic** — the 2018–2022 "cinematic" default; shifts hues, crushes shadows, turns whites creamy-grey. Avoid for a white city. [M]

### 2.5 Sky, sun, environment, fog

```js
import { Sky } from 'three/addons/objects/Sky.js';

const sky = new Sky();
sky.scale.setScalar(450000);
scene.add(sky);
const U = sky.material.uniforms;
U.turbidity.value = 2.5;  U.rayleigh.value = 1.2;
U.mieCoefficient.value = 0.004;  U.mieDirectionalG.value = 0.8;
U.cloudCoverage.value = 0.35;                 // r187 built-in clouds; 0 disables

const sunDir = new THREE.Vector3();
const sunLight = new THREE.DirectionalLight(0xffffff, 3);
const hemi = new THREE.HemisphereLight(0xbfd9ff, 0x6b7a5a, 0.6);
scene.add(sunLight, sunLight.target, hemi);

// --- environment from the sky (image-based lighting that matches the time of day)
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
const envSky = new Sky();  envSky.scale.setScalar(450000);  envScene.add(envSky);
let envRT = null;

function setTimeOfDay(hours /* 0..24 */) {
  const elevation = Math.sin(((hours - 6) / 12) * Math.PI) * 62;        // deg, simple arc
  const azimuth = 180 + (hours - 12) * 15;
  sunDir.setFromSphericalCoords(1,
    THREE.MathUtils.degToRad(90 - elevation), THREE.MathUtils.degToRad(azimuth));
  U.sunPosition.value.copy(sunDir);
  const day = THREE.MathUtils.smoothstep(elevation, -4, 12);            // 0 night .. 1 day
  sunLight.position.copy(sunDir).multiplyScalar(3000);
  sunLight.intensity = 3.2 * day;
  sunLight.color.setHSL(0.09, 0.55 * (1 - day) + 0.05, 0.5 + 0.45 * day); // warm at low sun
  hemi.intensity = 0.15 + 0.5 * day;
  uniforms.uNight.value = 1 - day;                                      // windows, lamps

  // re-bake IBL only when the sun moved enough (about 2 deg), never per frame
  envSky.material.uniforms.sunPosition.value.copy(sunDir);
  envSky.material.uniforms.showSunDisc.value = 0;    // a sun disc in a PMREM causes fireflies
  envRT?.dispose();
  envRT = pmrem.fromScene(envScene, 0, 1, 500000);   // (scene, sigma, near, far)
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.9;
}
```

Notes:

- The `Sky` shader ends with `#include <tonemapping_fragment>` [V-src], but three only applies renderer tone mapping when drawing to the canvas, not into a render target [M] — so inside the composer the sky is linear HDR like everything else. Sky radiance is high; expect `renderer.toneMappingExposure` around 0.3–0.6. (Unverified: I believe postprocessing's three-based operators read the same `toneMappingExposure` uniform; confirm by changing it and watching the image.)
- Night: the Preetham model behind `Sky` has no night sky. Below the horizon, cross-fade to a dark gradient dome + star points + a dim blue "moon" directional light.
- **Aerial perspective** is the single biggest "scale" cue. Cheap version: `scene.fog = new THREE.FogExp2(horizonColor, 0.00012)` with the fog colour re-sampled from the sky's horizon colour at each time-of-day step (never a fixed grey). Better version [M]: patch `fog_fragment` via `onBeforeCompile` for height-attenuated fog plus sun in-scatter: `fogColor = mix(skyHorizon, sunColor, pow(max(dot(viewDir, sunDir), 0.), 8.))`, density falling off with `exp(-worldY * k)`.
- Fully physical sky/aerial perspective (Bruneton): `@takram/three-atmosphere` exists but is React-bound at 0.19.1 [V-src: peer deps]. Not worth it here.

### 2.6 Shadows for a ~4 km city

The arithmetic: one 4096 map stretched over 4 km is ~1 m per texel — fine from orbit, mush at street level. Two workable designs:

**A. One shadow frustum that follows the camera target and scales with zoom (recommended first).** Cheap, one extra scene pass, sharp where the viewer looks.

```js
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(4096, 4096);          // 2048 on mobile
sunLight.shadow.bias = -0.0002;
sunLight.shadow.normalBias = 0.6;                 // world units; tune for metre scale
sunLight.shadow.radius = 2;

const _c = new THREE.Vector3(), _ls = new THREE.Vector3();
function fitShadow(target /* controls target */, camDistance) {
  const half = THREE.MathUtils.clamp(camDistance * 0.9, 150, 2300);   // m covered each side
  const cam = sunLight.shadow.camera;
  cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half;
  cam.near = 1; cam.far = 8000;
  // snap the centre to the shadow-texel grid in light space => no shimmering while panning
  const texel = (2 * half) / sunLight.shadow.mapSize.x;
  sunLight.target.position.copy(target);
  sunLight.position.copy(target).addScaledVector(sunDir, 4000);
  sunLight.updateMatrixWorld(); sunLight.target.updateMatrixWorld();
  cam.updateProjectionMatrix();
  _ls.copy(target).applyMatrix4(cam.matrixWorldInverse);
  _ls.x = Math.round(_ls.x / texel) * texel; _ls.y = Math.round(_ls.y / texel) * texel;
  _c.copy(_ls).applyMatrix4(cam.matrixWorld);
  sunLight.target.position.copy(_c);
  sunLight.position.copy(_c).addScaledVector(sunDir, 4000);
}
// The city is static: only re-render the shadow map when sun or fit changed.
renderer.shadowMap.autoUpdate = false;
// when fitShadow()/setTimeOfDay() changed something:  renderer.shadowMap.needsUpdate = true;
```

Quantise `half` to steps (e.g. powers of 1.25) so zooming does not re-fit every frame. Moving trains then have stale shadows unless you update while they are in view; simplest is `castShadow = false` on vehicles plus a fake blob quad beneath them.

**B. Cascaded shadow maps (`three/addons/csm/CSM.js`).** Sharp near and far at once, at the price of one full scene pass per cascade.

```js
import { CSM } from 'three/addons/csm/CSM.js';
const csm = new CSM({
  parent: scene, camera,
  cascades: 3, mode: 'practical',       // 'uniform' | 'logarithmic' | 'practical' | 'custom'
  maxFar: 5000, shadowMapSize: 2048,
  lightDirection: sunDir.clone().negate(), lightIntensity: 3,
  lightNear: 1, lightFar: 8000, lightMargin: 400, shadowBias: -0.0001,
});
csm.fade = true;
materials.forEach((m) => csm.setupMaterial(m));     // every lit material must be patched
// per frame: csm.update();   on resize / fov change: csm.updateFrustums();
```

Defaults and method names above are from the r187 source [V-src]. CSM creates its own `DirectionalLight`s (drop your own sun light, keep the hemisphere + IBL), and patches materials through `onBeforeCompile`, so it conflicts with other `onBeforeCompile` patches unless you chain them. Use B only if A's quality is not enough at mid-zoom.

Either way: trees should cast but be cheap in the shadow pass (low-poly, no alpha test); `receiveShadow` on ground and buildings; contact detail comes from AO, not shadow resolution.

### 2.7 Water (lakes, canals, the surrounding sea)

Options, cheapest first:

1. **Custom cheap water (recommended for canals and lakes).** A `MeshPhysicalMaterial` (`roughness 0.08, metalness 0, color deep teal, envMapIntensity 1.2`) reflecting the PMREM sky, with two scrolling normal maps (or procedural noise) and a fresnel-driven tint injected via `onBeforeCompile`. No extra scene pass. Looks right because the sky is what water mostly reflects from above.
2. **`Water` addon** (`three/addons/objects/Water.js`) — planar reflection: renders the scene a second time into a mirror target. Options [V-src]: `textureWidth, textureHeight, clipBias, alpha, time, waterNormals, sunDirection, sunColor, waterColor, eye, distortionScale, side, fog`. Good for one big body of water; keep the mirror at 512 and hide trees/labels from it with layers. Its shader does its own lighting and includes its own tone-mapping chunk, so it needs colour-matching against PBR neighbours.
3. **`Water2`** (`Water2.js`) — reflection *and* refraction passes with a flow map (`color, flowDirection, flowSpeed, reflectivity, scale, flowMap, normalMap0/1`). Prettiest for small ponds seen up close; two extra scene passes per water object — never use one per canal.

One water mesh per reflective plane height; merge all canals at the same elevation into one geometry.

Add a shoreline: a depth-based foam/lightening band needs the depth texture; a zero-cost alternative is baking a "distance to shore" vertex attribute at generation time and using it for colour and foam.

### 2.8 Many objects: instancing, batching, merging, LOD, culling

Target: **under ~150 draw calls and under ~1.5 M triangles on screen** for the whole city on a laptop iGPU; under ~80 calls / 500k triangles on phones [M, rule of thumb].

- **`InstancedMesh`** for identical things in the tens of thousands (trees, lamps, windows-as-quads, train cars, small housing units). One draw call per geometry+material.
  - Frustum culling is all-or-nothing per `InstancedMesh` (one bounding sphere). **Chunk instances spatially** — for a circular city, by *ring x sector* (e.g. 8 sectors x 6 rings) so off-screen wedges are culled. Call `mesh.computeBoundingSphere()` after filling matrices.
  - Static instances: fill once; `instanceMatrix.setUsage(THREE.StaticDrawUsage)` (default). Moving ones: `DynamicDrawUsage` and `instanceMatrix.needsUpdate = true`.
  - Per-instance variation: `setColorAt`, plus a custom `InstancedBufferAttribute` (seed, height, lit-window phase) read in a shader patch.
- **`BatchedMesh`** for many *different* geometries sharing one material (the 30 building archetypes): `addGeometry()`, `addInstance(geometryId)`, `setMatrixAt`, `setColorAt`, `setVisibleAt`, `optimize()`; it does **per-object frustum culling and sorting** itself (`perObjectFrustumCulled`, `sortObjects` — set `sortObjects = false` for opaque geometry to save CPU) [V-src]. Uses multi-draw; fine on WebGL 2 with `WEBGL_multi_draw`, with a slower fallback elsewhere [M].
- **Merging** (`mergeGeometries` from `BufferGeometryUtils`) for unique static geometry (ground rings, roads, canal banks, guideways): one mesh per material per sector. Bake colours into vertex colours to share one material.
- **LOD**: `THREE.LOD` does not work per instance. Do it by hand: two or three `InstancedMesh` sets per sector (full / low / impostor) and switch the *sector* by camera distance with hysteresis; trees beyond ~1.5 km become a single cross-quad or just a tinted ground-cover texture. A third-party `@three.ez/instanced-mesh` (0.3.16) adds per-instance culling/LOD/BVH if needed [version V-src; features M].
- **Materials**: every distinct material is a shader program and a batch break. Aim for about 8 materials total: white shell, glass, ground/grass, water, tree, road/guideway, emissive, vehicle.
- Share one geometry for all domes scaled per instance; non-uniform scale is fine for lathe shells.
- Set `matrixAutoUpdate = false` on static meshes; `renderer.info.render.calls/triangles` in the dev HUD at all times.

### 2.9 Post-processing: pmndrs `postprocessing` vs three's `EffectComposer`

| | `postprocessing` 6.39.6 | `three/addons/postprocessing/*` |
|---|---|---|
| Model | effects are merged into **one fullscreen shader** per `EffectPass` | one fullscreen pass per effect |
| Cost of bloom + tone map + vignette + LUT + SMAA | ~2 passes + bloom's mip chain | 5+ passes |
| Has | Bloom (mipmap blur), SelectiveBloom, SMAA, FXAA, DepthOfField, **TiltShift**, Outline, Vignette, LUT3D/LUT1D, ToneMapping (AgX, ACES, Neutral, Reinhard, Cineon, Uncharted2 ...), SSAO (dated), GodRays, Noise, ChromaticAberration, LensDistortion [V-src] | UnrealBloomPass, GTAOPass, SSAOPass, SAOPass, SMAAPass, FXAAPass, TAARenderPass, SSAARenderPass, BokehPass, OutlinePass, LUTPass, SSRPass, OutputPass [V-src] |
| AO | use **N8AO** (`N8AOPostPass`) | `GTAOPass` is good; N8AO also ships an `N8AOPass` |
| Temporal AA | none | `TAARenderPass` (accumulates only when still) |
| Compatibility | peer range caps at `< 0.188.0`; a new three minor can lag by days/weeks | always matches the three version |

**Recommendation: `postprocessing` + `n8ao`.** Fewer passes, better bloom, tilt-shift and LUT built in. Fallback if the peer range ever blocks an upgrade: three's own composer with `GTAOPass` + `UnrealBloomPass` + `SMAAPass` + `OutputPass`.

```js
import { HalfFloatType } from 'three';
import {
  EffectComposer, RenderPass, EffectPass, BloomEffect, SMAAEffect, SMAAPreset,
  ToneMappingEffect, ToneMappingMode, VignetteEffect, TiltShiftEffect,
  BrightnessContrastEffect, HueSaturationEffect, OutlineEffect, BlendFunction, KernelSize,
} from 'postprocessing';
import { N8AOPostPass } from 'n8ao';

const composer = new EffectComposer(renderer, { frameBufferType: HalfFloatType }); // HDR chain
composer.addPass(new RenderPass(scene, camera));

const ao = new N8AOPostPass(scene, camera, innerWidth, innerHeight);
ao.configuration.aoRadius = 12;            // world units (metres): 1–2 orders below scene scale
ao.configuration.distanceFalloff = 1;
ao.configuration.intensity = 2.5;          // 2 = soft, 5 = default/strong
ao.configuration.color.set(0x1a2433);      // tinted, not black: reads as sky occlusion
ao.configuration.halfRes = true;           // 2–4x faster
ao.setQualityMode('Low');                  // Performance | Low | Medium | High | Ultra
composer.addPass(ao);

const bloom = new BloomEffect({
  mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: 0.2,
  intensity: 0.6, radius: 0.75, levels: 7,
});
const outline = new OutlineEffect(scene, camera, {
  edgeStrength: 3, visibleEdgeColor: 0x7fe7ff, hiddenEdgeColor: 0x2a6f8a,
  blur: true, kernelSize: KernelSize.SMALL, xRay: true, resolutionScale: 0.75,
});
const tilt = new TiltShiftEffect({ focusArea: 0.45, feather: 0.35, kernelSize: KernelSize.MEDIUM });

composer.addPass(new EffectPass(camera, bloom, outline));       // HDR-space effects
composer.addPass(new EffectPass(camera, tilt));                  // convolution: own pass
composer.addPass(new EffectPass(camera,
  new ToneMappingEffect({ mode: ToneMappingMode.AGX }),          // HDR -> display, once
  new BrightnessContrastEffect({ contrast: 0.08 }),              // AgX is flat: add punch
  new HueSaturationEffect({ saturation: 0.12 }),
  new VignetteEffect({ offset: 0.35, darkness: 0.45 }),
));
composer.addPass(new EffectPass(camera, new SMAAEffect({ preset: SMAAPreset.HIGH }))); // last
```

Constructor option names and defaults are from the installed 6.39.6 build; N8AO usage and parameters from its README [V-src / V-web]. Details:

- **Bloom with threshold 1.0 on an HDR buffer** means only genuinely over-bright pixels glow: sun glints, emissive windows (`emissiveIntensity` 2–6), train headlights. That is the difference between premium and "everything glows". White buildings in sunlight must stay below 1.0 pre-tone-map or raise the threshold.
- **AO vs MSAA**: N8AO's README says hardware AA does not work with AO; use SMAA after it. `EffectComposer({ multisampling: 4 })` exists [V-src] but skip it when AO is on.
- **Tilt-shift** gives the miniature-model look that suits an architectural maquette; enable in overview, fade `focusArea` to 1 (off) when zoomed in. True `DepthOfFieldEffect` (`worldFocusDistance`, `worldFocusRange`, `bokehScale`) is heavier; reserve for cinematic tour shots.
- **LUT**: `LUT3DEffect(lutTexture)` after tone mapping for a final grade (load a `.cube` with postprocessing's `LUTCubeLoader` [M]). Optional; the two colour effects above cover most of it.
- N8AO accumulates samples while the camera rests and stops recomputing — a free quality win for a mostly-static scene [V-web].
- Convolution effects (tilt-shift, DoF, SMAA) cannot be merged with each other; everything else in one `EffectPass` is free to combine.
- Resize: `composer.setSize(w, h)` and `ao.setSize(w, h)`.

### 2.10 Camera: controls, tours, focus, picking, labels

**Controls: `camera-controls` 3.1.2** [API from memory of v3 — https://github.com/yomotsu/camera-controls; not re-fetched, the README URL 404'd]. It beats `OrbitControls` because every move is a damped, awaitable transition.

```js
import CameraControls from 'camera-controls';
import * as THREE from 'three';
CameraControls.install({ THREE });            // or pass only the needed subset for tree-shaking

const controls = new CameraControls(camera, renderer.domElement);
controls.smoothTime = 0.35;  controls.draggingSmoothTime = 0.12;
controls.minDistance = 60;   controls.maxDistance = 6500;
controls.maxPolarAngle = THREE.MathUtils.degToRad(84);   // never below the ground
controls.dollyToCursor = true;                           // zoom to what the mouse points at
controls.setBoundary(new THREE.Box3(new THREE.Vector3(-2600, 0, -2600), new THREE.Vector3(2600, 600, 2600)));

// focus a building: returns a promise
async function focusOn(object3d) {
  const sphere = new THREE.Box3().setFromObject(object3d).getBoundingSphere(new THREE.Sphere());
  controls.smoothTime = 0.9;
  await controls.fitToSphere(sphere, true);              // or setLookAt(px,py,pz, tx,ty,tz, true)
  controls.smoothTime = 0.35;
}
// loop:  const moved = controls.update(timer.getDelta());
```

`controls.update()` returns whether the camera moved; with the `rest`/`sleep` events this enables **render-on-demand** (stop rendering when nothing moves and nothing animates — huge for laptop battery; keep a low-rate tick for trains or freeze them when idle).

**Cinematic tour:** author 5–8 keyframe poses `{position, target, hours, lens}`; build two `THREE.CatmullRomCurve3` (camera and target, `'centripetal'`), and drive a single `u` with GSAP:

```js
import gsap from 'gsap';
const tour = { u: 0 };
const tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
tl.to(tour, { u: 1, duration: 48, onUpdate() {
  camPath.getPointAt(tour.u, _p);  lookPath.getPointAt(tour.u, _t);
  controls.setLookAt(_p.x, _p.y, _p.z, _t.x, _t.y, _t.z, false);   // false = no extra smoothing
}});
tl.to(sky, { hours: 19.5, duration: 48, onUpdate: () => setTimeOfDay(sky.hours) }, 0);
```

Use `getPointAt` (arc-length) not `getPoint`, or speed will surge between uneven keyframes. Disable `controls.enabled` during the tour and hand back on any pointer/keyboard input. `@theatre/core` 0.7.2 is the alternative when you want a visual keyframe editor; overkill for one tour. Also port usaciv's idea: for point-to-point jumps, zoom out, travel, zoom in (van Wijk & Nuij) rather than a straight lerp.

**Picking and hover outline:**

- `Raycaster` against `InstancedMesh` returns `intersection.instanceId`; against `BatchedMesh` returns `batchId` [M]. Keep a `Map` from (mesh, id) to the city entity record.
- Raycast once per animation frame at most (store the last pointer position, test in the loop), never inside `pointermove`. Use `raycaster.firstHitOnly = true` with `three-mesh-bvh` (`computeBoundsTree`) on merged geometry; set `raycaster.layers` so trees/water are skipped.
- The outline effect needs a real `Mesh` in its `selection`. For an instanced building create **one reusable proxy mesh** (same geometry, the instance's matrix, `colorWrite: false` material or simply invisible to the main pass via layers) and put that in `outline.selection.set([proxy])`.
- For thousands of pickable items a GPU ID pass (render instance IDs to a 1x1 target under the cursor) is O(1), but BVH raycasts are plenty here.

**HTML labels (`CSS2DRenderer`):**

```js
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
const labels = new CSS2DRenderer();
labels.setSize(innerWidth, innerHeight);
labels.domElement.className = 'labels';        // position:absolute; inset:0; pointer-events:none
document.body.appendChild(labels.domElement);
const el = Object.assign(document.createElement('div'), { className: 'label', textContent: 'CYBERNATED CENTER' });
const label = new CSS2DObject(el);  label.position.set(0, 140, 0);  label.center.set(0.5, 1);
dome.add(label);
// loop: labels.render(scene, camera);
```

Performance: each label is a DOM node re-transformed every frame. Keep **under ~40 visible**; set `label.visible` by camera-distance band (districts far, buildings near); skip `labels.render` when the camera did not move; give labels `will-change: transform`, no box-shadow/backdrop-filter on the moving element; fade with opacity classes not layout changes. Occlusion: a throttled raycast (10 Hz) toward each visible label anchor. For hundreds of labels use SDF text in-scene (`troika-three-text` 0.54.0) or sprites instead.

### 2.11 Procedural generation recipes

```js
// --- seeded RNG (mulberry32): same seed => same city, shareable in the URL
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry32(1975);   // derive sub-streams per sector: mulberry32(seed ^ hash(ring, sector))

// --- dome / shell: revolve a profile
function domeGeometry(radius, height, { oculus = 0.12, segments = 64, rings = 24 } = {}) {
  const pts = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, a = t * Math.PI / 2;               // 0 = rim, 1 = top
    const r = Math.max(Math.cos(a) * radius, oculus * radius);
    pts.push(new THREE.Vector2(r, Math.pow(Math.sin(a), 0.85) * height)); // exponent flattens/peaks
  }
  return new THREE.LatheGeometry(pts, segments);            // thetaLength < 2PI for cut-away shells
}

// --- ring sector (annular wedge), extruded: districts, terraces, canal banks, plazas
function ringSector(r0, r1, a0, a1, depth, curveSegments = 24) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, a0, a1, false);
  s.absarc(0, 0, r0, a1, a0, true);                          // inner arc back, closes the wedge
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.6,
    bevelThickness: 0.6, bevelSegments: 2, curveSegments });
  return g.rotateX(-Math.PI / 2);                            // XY shape -> XZ ground plane
}
// A curved apartment crescent = ringSector(r, r + 18, a, a + 0.5, 30) with stepped terraces:
// stack 3–5 sectors with decreasing r1 and merge them.

// --- guideway / maglev track
const ringCurve = new THREE.EllipseCurve(0, 0, R, R);        // 2D; or CatmullRomCurve3(points, true)
const track = new THREE.TubeGeometry(curve3, 400, 1.2, 6, true);
```

- Shells look premium when they have **thickness and seams**: offset a second lathe inward, add thin rib instances (a `TorusGeometry` slice or thin boxes) along meridians, and a darker glass band. Slight bevels everywhere so edges catch highlights — pure hard edges read as "programmer art".
- Vegetation: 3–4 low-poly tree archetypes (icosphere canopy cluster + trunk, 40–120 triangles), scattered by rejection sampling inside green sectors using blue-noise/Poisson-disc spacing (or `MeshSurfaceSampler` on the green mesh, with `setRandomGenerator(rnd)` [M]). Vary scale 0.7–1.4, hue ±6%, random yaw. Vertex-colour gradient (dark base, light top) fakes AO for free. Wind = a tiny vertex-shader sway keyed on instance seed.
- **Vehicles along curves** (instanced):

```js
const N = 60, cars = new THREE.InstancedMesh(carGeo, carMat, N);
cars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
const m = new THREE.Matrix4(), p = new THREE.Vector3(), tan = new THREE.Vector3(),
      q = new THREE.Quaternion(), fwd = new THREE.Vector3(0, 0, 1), one = new THREE.Vector3(1, 1, 1);
function updateTrains(elapsed) {
  for (let i = 0; i < N; i++) {
    const u = (offsets[i] + elapsed * speed[i] / curveLength) % 1;
    curve.getPointAt(u, p);  curve.getTangentAt(u, tan);
    q.setFromUnitVectors(fwd, tan);                 // for banked track use a Frenet frame instead
    cars.setMatrixAt(i, m.compose(p, q, one));
  }
  cars.instanceMatrix.needsUpdate = true;
}
```

  `getPointAt` on a spline does an arc-length lookup per call; for circular rings compute position analytically from the angle (free), and for splines pre-sample ~2,000 points into a `Float32Array` and lerp. For thousands of vehicles move the animation into the vertex shader (per-instance `aOffset`, curve as a data texture). Multi-car trains: space the cars `carLength / curveLength` apart in `u`.

### 2.12 Day/night and emissive windows

Do not use a light per window. Three options, best first:

1. **Procedural windows in the building shader**: patch the shell material's fragment shader so a UV/world-space grid defines window cells; a per-cell hash decides lit/unlit; `uNight` fades them in with a per-cell threshold so the city lights up gradually at dusk:
   ```glsl
   // inside onBeforeCompile, after <emissivemap_fragment>
   vec2 cell = floor(vWinUv * vec2(uCols, uRows));
   float h = fract(sin(dot(cell + vSeed, vec2(127.1, 311.7))) * 43758.5453);
   vec2 f = fract(vWinUv * vec2(uCols, uRows));
   float mask = step(0.18, f.x) * step(f.x, 0.82) * step(0.25, f.y) * step(f.y, 0.8);
   float lit = smoothstep(h * 0.6, h * 0.6 + 0.25, uNight) * step(h, 0.72);   // 72% ever lit
   totalEmissiveRadiance += mask * lit * mix(vec3(1.0, 0.78, 0.5), vec3(0.75, 0.9, 1.0), fract(h * 7.0)) * 4.0;
   ```
   The `* 4.0` puts lit windows above the bloom threshold. Set `material.customProgramCacheKey` when patching.
2. An emissive map shared by all buildings with `emissiveIntensity` driven by `uNight` (uniform per material; all windows switch together — less alive).
3. Instanced emissive quads for hero buildings.

Add at night: emissive guideway strips, train headlights (emissive + bloom, no real lights), a faint `PointLight`-free "city glow" via slightly raised hemisphere ground colour, and reflections of lit windows in water come free from IBL only if you re-bake PMREM — do not; fake with a few emissive streak quads if wanted.

### 2.13 Performance budget and adaptive resolution

| | Laptop iGPU / M-series | Phone |
|---|---|---|
| Target | 60 fps at DPR ≤ 1.5–2 | 30–60 fps at DPR ≤ 1.25–1.5 |
| Draw calls | < 150 | < 80 |
| Triangles in view | < 1.5 M | < 500 k |
| Shadow map | 4096 x1 (or 3x2048 CSM) | 2048 x1, updated on change only |
| AO | N8AO halfRes, Low | off, or Performance + halfRes |
| Bloom | mip levels 7 | levels 5 |
| Water | PBR + normals (no extra pass) | same |
| Tilt-shift / DoF | on | off |
| Labels | ≤ 40 | ≤ 15 |

(Budget numbers are rules of thumb [M]; measure.)

Fill-rate, not geometry, is what kills retina laptops: a 16" MacBook at DPR 2 is ~7 M pixels through 6 fullscreen passes. Clamp and adapt:

```js
const MAX_DPR = Math.min(devicePixelRatio, 2), MIN_DPR = 0.7;
let dpr = Math.min(devicePixelRatio, 1.5), ema = 16.7, cool = 0;
function adapt(dtMs) {
  ema += (dtMs - ema) * 0.05;                       // smoothed frame time
  if (--cool > 0) return;
  let next = dpr;
  if (ema > 22) next = Math.max(MIN_DPR, dpr - 0.15);        // under ~45 fps: drop
  else if (ema < 14) next = Math.min(MAX_DPR, dpr + 0.1);    // comfortable headroom: raise
  if (next !== dpr) { dpr = next; renderer.setPixelRatio(dpr);
    composer.setSize(innerWidth, innerHeight); cool = 45; }  // wait 45 frames before next change
}
```

Then escalate by tier if DPR alone is not enough: disable tilt-shift, AO quality down, shadow map 2048, tree LOD distance in. When the camera rests, do the opposite for one "beauty frame": DPR up to max and let N8AO accumulate. Also: `renderer.compileAsync(scene, camera)` behind the loader to avoid first-frame shader hitching [M]; pause the loop on `visibilitychange`; handle `webglcontextlost`.

### 2.14 What award-level WebGL worlds do right

- **Infinitown** (Little Workshop; FWA Site of the Day, three.js featured) — https://littleworkshop.fr/projects/infinitown/ [V-web]. A tiny set of city blocks tiled infinitely; restrained pastel palette, soft baked-looking light, fog that hides the edge, slow drifting camera, toy-scale traffic. Lesson: *art direction and a few moving things beat geometric detail.* (Internal techniques not verified; a community TypeScript rewrite is discussed at https://discourse.threejs.org/t/open-source-ts-version-of-the-3d-cartoon-infinitown/84601.)
- **Bruno Simon's portfolio** — https://bruno-simon.com [M: the 2019 version used baked matcap-style lighting; the 2025 rebuild is three.js WebGPU/TSL and open source — not verified this session]. Lesson: one consistent stylised material language, playful motion, zero loading friction.
- **Slow Roads** — https://web.dev/case-studies/slow-roads [V-web, title only]. Procedural infinite landscape in the browser. Lesson: distance fog + sky colour harmony sells scale.
- **Mapbox Standard / deck.gl style** [M]: desaturated base, one or two saturated data colours, soft AO, light-preset switching (dawn/day/dusk/night), labels with halo and strict collision rules. Lesson for the "strategic map" lens mode: when a data lens is on, *desaturate the city to clay-white and let only the data colour speak*.
- **usaciv** (Part 1): UI discipline — one panel recipe, one accent, tabular numerals, provenance.

Common denominators: a limited palette (3 neutrals + 1–2 accents); soft, directional light with visible long shadows (sun elevation 25–40 deg, not noon); aerial perspective; bloom only on true emitters; subtle constant motion (trains, water, clouds, tree sway); eased cameras that never snap; UI that looks typeset rather than "debug panel"; a first frame that is already a composed shot.

### 2.15 Typography: free pairings for a retro-futurist / scientific HUD

All on Google Fonts under the SIL Open Font License [M — licences not re-verified per family; check each font's page]. Self-host with `@fontsource/*` or `@fontsource-variable/*` so the static deploy makes no third-party requests.

| Role | Option A — "Fresco drafting table" | Option B — "mission control" | Option C — "scientific atlas" |
|---|---|---|---|
| Display / labels (caps, tracked) | **Michroma** (Eurostile-like, the 1960s–70s futurism Fresco's models evoke) | **Space Grotesk** | **Instrument Serif** or **Fraunces** (usaciv-style serif caps) |
| UI / body | **Inter** or **IBM Plex Sans** | **IBM Plex Sans** | **Jost** (Futura-like geometric) |
| Data / numerals | **IBM Plex Mono** | **JetBrains Mono** or **Space Mono** | **DM Mono** |

Recommended: **Michroma (display, caps, 0.12–0.2em tracking, used sparingly) + IBM Plex Sans (UI) + IBM Plex Mono (numbers, coordinates, tabular)**. Others worth a look: Unbounded, Chakra Petch, Syncopate, Exo 2, Geist / Geist Mono. Avoid Orbitron (reads as generic "sci-fi template").

HUD rules borrowed from usaciv: `font-variant-numeric: tabular-nums` on every number; 10–11px uppercase eyebrows at 0.18–0.22em tracking; hairline (1px, 50% alpha) accent rules; panels as translucent dark glass with `backdrop-filter: blur(8px)`; one accent hue.

### 2.16 Headless screenshots of a WebGL page on macOS

**Tested on this machine (Apple M1 Pro, Google Chrome 158, `playwright-core` 1.65.2, `channel: 'chrome'`, `headless: true`)** [V-src: local run]:

| Launch args | `UNMASKED_RENDERER_WEBGL` | WebGL2 |
|---|---|---|
| none | `ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Pro ...)` | yes, float render targets yes |
| `--use-angle=metal` | same (Metal) | yes |
| `--enable-gpu --use-angle=metal --ignore-gpu-blocklist` | same (Metal) | yes |
| `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` | `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device ...))` | yes (software, max texture 8192) |

So on this Mac **no flags are needed**: headless system Chrome already renders WebGL on the real GPU through ANGLE/Metal. Pass `--use-angle=metal` anyway to make the intent explicit. Keep the SwiftShader triple as the CI/Linux fallback (slow: expect seconds per frame for this scene, and lower limits). Never pass `--disable-gpu`.

Not tested: Playwright's own bundled Chromium. By default Playwright's headless mode uses the separate `chromium-headless-shell` binary; to get the full browser's new headless mode use `channel: 'chromium'` or system Chrome via `channel: 'chrome'` [M]. Puppeteer equivalent: `headless: true` (new headless) rather than `headless: 'shell'` [M].

```js
// tools/shots.mjs  —  npm i -D playwright-core   (uses the installed Google Chrome)
import { chromium } from 'playwright-core';

const shots = [
  { name: 'overview-noon',  q: 'view=overview&t=13&seed=1975' },
  { name: 'dome-dusk',      q: 'view=center&t=18.7&seed=1975' },
  { name: 'lens-transit',   q: 'view=overview&t=13&lens=transit&seed=1975' },
];
const browser = await chromium.launch({
  channel: 'chrome', headless: true,
  args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--hide-scrollbars'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
page.on('console', (m) => m.type() === 'error' && console.error('[page]', m.text()));
page.on('pageerror', (e) => console.error('[pageerror]', e.message));

for (const s of shots) {
  await page.goto(`http://localhost:4173/?shot=1&${s.q}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60_000 });
  const info = await page.evaluate(() => window.__renderInfo);   // { calls, triangles, renderer }
  await page.screenshot({ path: `shots/${s.name}.png` });
  console.log(s.name, info);
}
await browser.close();
```

App-side contract that makes this reliable:

- `?shot=1` mode: fixed seed, fixed time of day, camera preset from the URL, **animation clock frozen**, adaptive DPR off, intro/loader skipped.
- Set `window.__ready = true` only after assets are loaded, shaders compiled (`await renderer.compileAsync(scene, camera)`), and a few frames rendered (N8AO accumulation, shadow map). Expose `window.__renderInfo = { ...renderer.info.render, renderer: <UNMASKED_RENDERER string> }` so the script logs draw calls and proves it was not SwiftShader.
- `page.screenshot` captures the composited page, so `preserveDrawingBuffer` is **not** needed (it is only needed for in-page `canvas.toDataURL()` / a "download image" button, where the alternative is calling `composer.render()` immediately before `toBlob`).
- Run against `vite preview` (the built bundle), not the dev server, so you test what ships.
- WebGPU showed `navigator.gpu` undefined in my test, but the test page was a non-secure `about:blank` document, so that says nothing about WebGPU availability on a real origin.

---

## Part 3 — Recommended stack

```jsonc
{
  "dependencies": {
    "three": "0.187.0",            // WebGLRenderer; pin exactly
    "postprocessing": "6.39.6",    // peer: three >=0.168 <0.188
    "n8ao": "2.1.0",
    "camera-controls": "3.1.2",
    "three-mesh-bvh": "0.10.0",
    "gsap": "3.15.1"
  },
  "devDependencies": {
    "vite": "8.4.1",
    "playwright-core": "1.65.2",
    "lil-gui": "0.21.0",
    "stats-gl": "4.2.3"
  }
}
```

Fonts: `@fontsource/michroma`, `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono` (package names from memory; confirm on npm).

Build order that de-risks the look early: (1) renderer + composer + AgX + sky + sun + fog on a grey-box city, tuned until a screenshot looks good with *no* detail; (2) screenshot rig; (3) procedural layout with instancing and sector chunking; (4) water, trees, trains; (5) HUD, lenses, entity panels, labels; (6) day/night, tour; (7) adaptive quality and mobile pass.

---

## Sources

Karpathy reference
- https://karpathy.ai/usaciv/ (HTML, `css/style.css`, `js/main.js`, `js/camera.js`, `js/app/help.js` read directly)
- https://x.com/karpathy/status/2125779541952246039 (not fetchable; quoted via search snippet)
- https://civfanatics.com/2026/11/26/karpathy-turns-the-real-usa-into-a-civilization-map/
- https://eu.36kr.com/en/p/4088895210158473
- https://usaciv.org/how-usaciv-works (unofficial fan site)
- https://karpathy.ai/jobs/ , https://github.com/karpathy/jobs , https://raw.githubusercontent.com/karpathy/jobs/master/README.md
- https://fortune.com/2026/03/15/andrej-karpathy-openai-cofounder-us-labor-market-exposure-ai-white-collar-jobs-professionals/ (search result, not read)

three.js and libraries
- npm registry (`npm view`) for every version and peer range above, 2026-12-03
- Installed source: `node_modules/three` 0.187.0 (`package.json` exports, `examples/jsm/objects/Sky.js`, `csm/CSM.js`, `objects/Water.js`, `Water2.js`, `src/objects/BatchedMesh.js`, `src/renderers/WebGLRenderer.js`, `src/renderers/webgl/WebGLShadowMap.js`, `src/core/Timer.js`, `src/constants.js`) and `node_modules/postprocessing` 6.39.6 (`build/index.js`)
- https://github.com/mrdoob/three.js/wiki/Migration-Guide (r181–r187 notes; the last ~16k characters of the page were not read)
- https://threejs.org/manual/en/webgpurenderer.html (via search summary)
- https://github.com/pmndrs/postprocessing (README)
- https://github.com/N8python/n8ao (README)
- https://github.com/yomotsu/camera-controls (README fetch failed; API from memory)
- https://littleworkshop.fr/projects/infinitown/ , https://web.dev/case-studies/slow-roads
- https://chromium.googlesource.com/chromium/src/+/798e59c5275d4131797e8ea2e96e6c6000256b58/docs/gpu/swiftshader.md (SwiftShader flags, via search summary)
- Local headless-Chrome WebGL test run for section 2.16
