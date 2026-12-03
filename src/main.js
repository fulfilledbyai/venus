import * as THREE from 'three';
import '@fontsource/michroma/400.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/unbounded/cyrillic-300.css';
import '@fontsource/unbounded/cyrillic-400.css';
import '@fontsource/cormorant-garamond/cyrillic-500.css';
import '@fontsource/cormorant-garamond/cyrillic-500-italic.css';
import './ui/styles.css';
import { T, LANG } from './ui/i18n.js';
import { createRenderer } from './engine/renderer.js';
import { SkySystem } from './engine/sky.js';
import { CameraRig } from './engine/camera.js';
import { Walker } from './engine/walk.js';
import { createGround } from './city/ground.js';
import { buildPeople } from './city/people.js';
import { createHighlight } from './engine/highlight.js';
import { shared } from './city/materials.js';
import { buildCity } from './city/index.js';
import { buildFlows } from './city/flows.js';
import { Metabolism } from './sim/metabolism.js';
import { createHud } from './ui/hud.js';
import { TOUR } from './ui/content.js';
import { lerp, easeInOut } from './engine/util.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('scene');
document.documentElement.lang = LANG;
document.title = T('Venus — an interactive model of Jacque Fresco’s design');
document.getElementById('boot').textContent = T('Generating the city…');

function boot() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 3, 60000);
  const gfx = createRenderer(canvas, scene, camera, { quality: params.get('q') || (matchMedia('(pointer: coarse)').matches ? 'medium' : 'high') });
  const sky = new SkySystem(gfx.renderer, scene);
  const rig = new CameraRig(camera, canvas);
  const city = buildCity(scene);
  const flows = buildFlows(scene, city.transit);
  const highlight = createHighlight(scene);
  const towers = city.features.filter((f) => f.kind === 'tower');
  const sim = new Metabolism({ houses: city.houseCount, towers: towers.length, towerHeights: towers.map((t) => t.pos[1] / 0.55) });

  const ground = createGround({ houses: city.houses, features: city.features, trunks: city.veg.userData.trunks });
  const walk = new Walker(camera, canvas, ground);
  const people = buildPeople(city.root, ground);
  let nightLift = 1;
  const app = { scene, camera, sky, rig, walk, city, flows, sim, gfx, canvas, highlight, shared };
  // construction reveal: structures appear ring by ring from the centre outward
  let build = null;
  shared.uBuild.value = 0;
  sky.sun.shadow.intensity = 0; // no shadows of buildings that are not there yet
  app.beginBuild = (skip) => {
    if (skip) { shared.uBuild.value = 1e6; sky.sun.shadow.intensity = 1; return; }
    build = { t: 0 };
    rig.flyTo(TOUR[0].view, 10.5, { drift: 0.012 });
  };
  const hud = createHud(app);
  app.hud = hud;

  rig.jump({ t: [0, 0, 0], dist: 2500, az: -48, el: 52 });
  rig.drift = 0.02;
  sky.setHour(TOUR[0].hour, true);
  if (params.has('hour')) sky.setHour(parseFloat(params.get('hour')), true);
  if (params.has('skip') || params.has('view')) { hud.start(true); hud.state.playing = !params.has('hour'); rig.drift = 0; }
  if (params.has('view')) { const [x, y, z, dist, az, el] = params.get('view').split(',').map(Number); rig.jump({ t: [x, y, z], dist, az, el }); }
  if (params.has('lens')) hud.setLens(params.get('lens'));
  if (params.has('tour')) hud.goTour(+params.get('tour'));
  if (params.has('walk')) { const [x, z, yaw = 0, pitch = 0] = params.get('walk').split(',').map(Number); hud.start(true); hud.state.playing = !params.has('hour'); hud.startWalk({ at: [x, z], yaw: THREE.MathUtils.degToRad(yaw), pitch: THREE.MathUtils.degToRad(pitch) }, true); }

  const timer = new THREE.Timer();
  let frame = 0, lastHour = sky.hour;
  // Power saving: after 20 s with no input and no camera move, draw 30 frames a second instead of 60:
  // half the work, still smooth. Sharpness is never touched. Any touch, key or pointer movement brings the full rate straight back.
  let lastInput = performance.now(), lastFrame = 0, saving = false;
  for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(ev, () => { lastInput = performance.now(); }, { passive: true, capture: true });
  app.power = { get saving() { return saving; } };
  function tick() {
    requestAnimationFrame(tick);
    const now = performance.now();
    const moving = build || rig.flight || hud.state.hourTarget != null || (walk.active && (walk.blend || walk.vel.lengthSq() > 0.01));
    saving = !params.has('fullrate') && !moving && now - lastInput > 20000;
    if (saving && now - lastFrame < 1000 / 30 - 2) return;
    lastFrame = now;
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.1);
    shared.uTime.value += dt;
    if (build) {
      build.t += dt;
      const k = build.t / 9;
      shared.uBuild.value = k < 1 ? 1760 * easeInOut(k) : lerp(1760, 12000, (k - 1) * 3);
      sky.sun.shadow.intensity = Math.min(1, Math.max(0, (k - 0.8) / 0.5));
      if (k > 1.34) { shared.uBuild.value = 1e6; sky.sun.shadow.intensity = 1; build = null; }
    }
    hud.update(dt);
    let dh = sky.hour - lastHour; if (dh < -12) dh += 24; if (dh > 12) dh -= 24; lastHour = sky.hour;
    sim.step(sky.hour, Math.min(Math.abs(dh), 0.5), Math.max(0, sky.sunDir.y));
    shared.uNight.value = sky.nightFactor;
    if (walk.active) walk.update(dt); else rig.update(dt);
    city.update(dt, { sky, camera });
    people.update(dt, shared.uTime.value);
    // on foot the night needs more fill light than it does from the air
    nightLift += ((walk.active ? 1 + 5 * sky.nightFactor : 1) - nightLift) * Math.min(1, dt * 2);
    sky.hemi.intensity = lerp(0.2, 0.55, sky.dayFactor) * nightLift;
    scene.environmentIntensity = lerp(0.5, 1.0, sky.dayFactor) * nightLift;
    const lens = flows.update(dt);
    highlight.update(dt);
    gfx.setMute(lens * 0.78);
    gfx.bloom.luminanceMaterial.threshold = lerp(3.2, 0.85, Math.max(sky.nightFactor, lens * 0.75));
    gfx.bloom.intensity = lerp(0.55, 1.25, Math.max(sky.nightFactor, lens * 0.6));
    sky.update(dt, camera, walk.active ? walk.pos : rig.target, walk.active ? 200 : rig.distance * 0.75);
    gfx.render(dt);
    if (!saving) gfx.adapt(dt); // the resolution governor must not mistake the saving rate for a slow machine
    if (++frame === 8) { window.__ready = true; document.body.classList.add('ready'); }
  }
  tick();
  window.__app = app;
}
// let the loading screen paint before the (synchronous) city generation starts
requestAnimationFrame(() => setTimeout(boot, 30));
