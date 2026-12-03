// The interface: intro, lens rail, live metabolism bar, entity panel, guided tour, clock, labels.
import * as THREE from 'three';
import { ENTITIES, BELT_TO_ENTITY, LENSES, TOUR, SOURCES, ABOUT } from './content.js';
import { BELTS, beltAt, SECTOR, SECTORS, CIVIC, sectorMid, CITY_R, WORLD, AIRPORT, airportPavedDistance } from '../city/plan.js';
import { LENS_COLORS } from '../city/flows.js';
import { TAU, clamp } from '../engine/util.js';
import { T, LANG, LOCALE, setLang } from './i18n.js';

const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n, d = 0) => n.toLocaleString(LOCALE, { maximumFractionDigits: d, minimumFractionDigits: d });
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const quoteHtml = (qu) => `<figure class="quote"><blockquote>“${esc(qu.text)}”</blockquote><figcaption>${qu.src === 'RM' ? '' : T('Jacque Fresco · ')}<a href="${SOURCES[qu.src].url}" target="_blank" rel="noopener">${esc(SOURCES[qu.src].label)}</a>${qu.translated ? T(' · our translation') : ''}</figcaption></figure>`;

const ICONS = {
  null: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  energy: '<path d="M13 2 5 13.5h6L10 22l9-12.5h-6.2z"/>',
  water: '<path d="M12 3c3.6 4.6 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.4-6.4 6-11z"/>',
  food: '<path d="M12 21V10"/><path d="M12 10c0-3.5 2.5-6 6.5-6 0 4-2.5 6.5-6.5 6z"/><path d="M12 14c0-3-2.2-5-5.8-5 0 3.4 2.2 5.5 5.8 5z"/>',
  movement: '<rect x="4" y="7" width="16" height="9" rx="4.5"/><path d="M2 19h20M8 11.5h8"/>',
  cybernation: '<circle cx="12" cy="12" r="2.4"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M19 5l-3.5 3.5M8.5 15.5 5 19"/>',
};
const icon = (id) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id]}</svg>`;

export function createHud(app) {
  const { camera, rig, sky, city, flows, sim, gfx, canvas } = app;
  const ui = document.getElementById('ui');
  ui.innerHTML = '';
  const state = { lens: null, entity: null, tour: -1, playing: true, hourTarget: null, started: false, hover: null };

  // ---------------------------------------------------------------- brand + metabolism bar
  const top = h('header', 'top');
  top.append(h('div', 'brand', `<span class="mark" aria-hidden="true"></span><div><h1>${T('Venus')}</h1><p>${T('A study of Jacque Fresco’s design')}</p></div>`));
  const yields = h('div', 'yields');
  const Y = {};
  const addYield = (key, label, tip) => { const el = h('div', 'yield', `<span class="yl">${T(label)}</span><span class="yv" data-k="${key}">–</span><span class="ys" data-s="${key}"></span>`); el.title = T(tip); yields.append(el); Y[key] = { v: el.querySelector('.yv'), s: el.querySelector('.ys') }; };
  addYield('pop', 'People', 'Residents housed by the modelled homes and towers. Our assumption: 3 per house, 2.3 per apartment.');
  addYield('power', 'Power', 'Modelled clean supply against demand right now, in megawatts.');
  addYield('store', 'Storage', 'State of the city’s energy store.');
  addYield('water', 'Water', 'Share of household water recovered through the circular waterway (model assumption).');
  addYield('food', 'Food', 'Food grown inside the city against what its residents eat in a year (model).');
  top.append(yields);
  const clock = h('div', 'clock', `<button class="play" aria-label="${T('Pause time')}"></button><span class="time">16:48</span><input type="range" min="0" max="24" step="0.05" value="16.8" aria-label="${T('Time of day')}">`);
  top.append(clock);
  ui.append(top);
  const timeEl = clock.querySelector('.time'), slider = clock.querySelector('input'), playBtn = clock.querySelector('.play');
  slider.addEventListener('input', () => { state.hourTarget = null; sky.setHour(parseFloat(slider.value)); stopTourHour(); });
  playBtn.addEventListener('click', () => setPlaying(!state.playing));
  function setPlaying(p) { state.playing = p; playBtn.classList.toggle('paused', !p); playBtn.setAttribute('aria-label', T(p ? 'Pause time' : 'Run time')); }
  function stopTourHour() {}

  // ---------------------------------------------------------------- lens rail
  const rail = h('nav', 'rail');
  rail.setAttribute('aria-label', T('Lenses'));
  const lensBtns = new Map();
  LENSES.forEach((L, i) => {
    const b = h('button', 'lens', `${icon(L.id)}<span><b>${L.name}</b><i>${L.hint}</i></span>`);
    if (L.id) b.style.setProperty('--c', hex(LENS_COLORS[L.id]));
    b.addEventListener('click', () => { endTour(); setLens(L.id); });
    b.title = `${L.name} (${i + 1})`;
    rail.append(b); lensBtns.set(L.id, b);
  });
  ui.append(rail);
  const lensCard = h('aside', 'card lenscard');
  ui.append(lensCard);
  function setLens(id) {
    state.lens = id; flows.set(id);
    for (const [k, b] of lensBtns) b.classList.toggle('on', k === id);
    const L = LENSES.find((l) => l.id === id);
    if (!id || state.tour >= 0) { lensCard.classList.remove('show'); return; }
    lensCard.style.setProperty('--c', hex(LENS_COLORS[id]));
    lensCard.innerHTML = `<h3>${L.name}</h3><p>${esc(L.text)}</p>${quoteHtml(L.quote)}<div class="readout" data-lens="${id}"></div>`;
    lensCard.classList.add('show');
  }

  // ---------------------------------------------------------------- entity panel
  const panel = h('aside', 'card panel');
  ui.append(panel);
  function showEntity(key, feature = null) {
    const E = ENTITIES[key]; if (!E) return;
    state.entity = key;
    panel.innerHTML = `<button class="close" aria-label="${T('Close')}">×</button><div class="tag">${esc(E.belt)}</div><h2>${esc(E.title)}</h2><p class="lead">${esc(E.lead)}</p>
      <h4>${T('In Fresco’s words')}</h4>${E.plan.map(quoteHtml).join('')}
      <h4>${T('Why it is here')}</h4><p>${esc(E.why)}</p>
      <h4>${T('In this model')}</h4><p class="model">${esc(E.model)}</p>`;
    panel.querySelector('.close').addEventListener('click', hideEntity);
    panel.classList.add('show'); panel.scrollTop = 0;
  }
  function hideEntity() { state.entity = null; panel.classList.remove('show'); app.highlight.clear('select'); }

  // ---------------------------------------------------------------- tour
  const tourBar = h('section', 'tourbar');
  tourBar.innerHTML = `<button class="start"><span>${T('Take the tour')}</span><i>${TOUR.length} ${T('stops · 5 min')}</i></button>
<button class="start walk"><span>${T('Walk the city')}</span><i>${T('street level')}</i></button>
    <div class="stage"><div class="step"></div><h2></h2><p class="t"></p><div class="q"></div>
    <div class="nav"><button class="prev" aria-label="${T('Previous stop')}">←</button><div class="dots"></div><button class="next">${T('Next →')}</button><button class="exit">${T('Explore freely')}</button></div></div>`;
  ui.append(tourBar);
  const dots = tourBar.querySelector('.dots');
  TOUR.forEach((_, i) => { const d = h('button', 'dot'); d.setAttribute('aria-label', `${T('Stop')} ${i + 1}`); d.addEventListener('click', () => goTour(i)); dots.append(d); });
  tourBar.querySelector('.start').addEventListener('click', () => goTour(0));
  tourBar.querySelector('.walk').addEventListener('click', () => startWalk());
  tourBar.querySelector('.prev').addEventListener('click', () => goTour(Math.max(0, state.tour - 1)));
  tourBar.querySelector('.next').addEventListener('click', () => (state.tour >= TOUR.length - 1 ? endTour() : goTour(state.tour + 1)));
  tourBar.querySelector('.exit').addEventListener('click', endTour);
  function goTour(i) {
    endWalk(true);
    const c = TOUR[i]; state.tour = i;
    hideEntity();
    document.body.classList.add('touring');
    tourBar.querySelector('.step').textContent = `${String(i + 1).padStart(2, '0')} / ${TOUR.length}`;
    tourBar.querySelector('h2').textContent = c.title;
    tourBar.querySelector('.t').textContent = c.text;
    tourBar.querySelector('.q').innerHTML = quoteHtml(c.quote);
    tourBar.querySelector('.next').textContent = T(i === TOUR.length - 1 ? 'Finish' : 'Next →');
    [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i));
    const stage = tourBar.querySelector('.stage'); stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in');
    setLens(c.lens || null);
    state.hourTarget = c.hour; setPlaying(false);
    rig.flyTo(c.view, i === 0 && !state.flew ? 3.2 : 3.6, { drift: c.drift || 0 });
    state.flew = true;
  }
  function endTour() {
    if (state.tour < 0) return;
    state.tour = -1; document.body.classList.remove('touring'); rig.drift = 0; setPlaying(true);
    if (state.lens) setLens(state.lens);
  }

  // ---------------------------------------------------------------- walking
  const walk = app.walk;
  const S = WORLD.seaCity, pol = (r, deg) => [Math.cos(deg * Math.PI / 180) * r, -Math.sin(deg * Math.PI / 180) * r];
  const PLACES = [
    { name: 'Central dome', at: [176, 0], look: [0, 0] },
    { name: 'Homes', at: pol(602, 20), look: pol(668, 23) },
    { name: 'Towers', at: pol(772, 27), look: pol(850, 34.65) },
    { name: 'Waterway', at: pol(1246, 45), look: pol(1277, 58) },
    { name: 'Airport', at: [AIRPORT.x - 262, AIRPORT.z + 70], look: [AIRPORT.x, AIRPORT.z] },
    { name: 'Sea city', at: [S.x - 102, S.z - 100], look: [S.x, S.z] },
  ];
  const walkBar = h('section', 'walkbar');
  walkBar.innerHTML = `<div class="where"><b></b><i></i></div>
    <div class="places">${PLACES.map((p, i) => `<button data-i="${i}">${T(p.name)}</button>`).join('')}</div>
    <p class="hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> ${T('move · drag to look ·')} <kbd>Shift</kbd> ${T('run · click a building to read about it')}</p>
    <button class="leave">${T('Back to the air')}</button>`;
  ui.append(walkBar);
  const stick = h('div', 'stick', '<i></i>');
  ui.append(stick);
  const whereB = walkBar.querySelector('.where b'), whereI = walkBar.querySelector('.where i');
  walkBar.querySelectorAll('.places button').forEach((b) => b.addEventListener('click', () => startWalk(PLACES[+b.dataset.i])));
  walkBar.querySelector('.leave').addEventListener('click', () => endWalk());
  { // touch joystick
    let id = null; const knob = stick.firstChild;
    const set = (e) => { const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } walk.stick.set(x, -y); knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`; };
    stick.addEventListener('pointerdown', (e) => { id = e.pointerId; stick.setPointerCapture(id); set(e); });
    stick.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); });
    const up = (e) => { if (e.pointerId === id) { id = null; walk.stick.set(0, 0); knob.style.transform = ''; } };
    stick.addEventListener('pointerup', up); stick.addEventListener('pointercancel', up);
  }
  /** Drop to street level: at a named place, or below wherever the camera is looking. */
  function startWalk(place = null, instant = false) {
    endTour(); hideEntity(); setLens(null);
    let x, z, yaw, pitch = 0;
    if (place) {
      [x, z] = place.at;
      yaw = place.look ? Math.atan2(-(place.look[0] - x), -(place.look[1] - z)) : place.yaw || 0;
      pitch = place.pitch || 0;
    } else if (rig.distance < 1500) {
      const d = camera.getWorldDirection(v); x = rig.target.x; z = rig.target.z; yaw = Math.atan2(-d.x, -d.z);
    } else { [x, z] = PLACES[0].at; yaw = Math.PI / 2; }
    rig.flight = null; rig.drift = 0; rig.controls.enabled = false;
    walk.enter(x, z, yaw, { instant: instant || walk.active, pitch });
    document.body.classList.add('walking');
  }
  function endWalk(quiet = false) {
    const p = walk.exit(); if (!p) return;
    document.body.classList.remove('walking');
    rig.controls.enabled = true;
    const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
    rig.controls.target.set(p.x + fx * 30, p.y, p.z + fz * 30);
    if (!quiet) rig.flyTo({ t: [p.x, 0, p.z], dist: 520, az: THREE.MathUtils.radToDeg(Math.atan2(-Math.cos(p.yaw), Math.sin(p.yaw))), el: 24 }, 2.4);
  }
  function whereAmI() {
    const p = walk.pos, r = Math.hypot(p.x, p.z);
    if (Math.hypot(p.x - S.x, p.z - S.z) < 320) return [T('City in the Sea'), T('on the ring deck')];
    if (Math.hypot(p.x - AIRPORT.x, p.z - AIRPORT.z) < AIRPORT.flatR) return [T('Airport'), T(airportPavedDistance(p.x, p.z) < 0 ? 'on the apron and runways' : 'on the airfield')];
    const b = beltAt(r); if (!b) return [T('Open land'), `${fmt(r / 1000, 1)} ${T('km from the dome')}`];
    const a = (Math.atan2(-p.z, p.x) + TAU) % TAU;
    return [T(b.name), `${T('sector')} ${Math.floor(a / SECTOR) + 1} ${T('of')} ${SECTORS} · ${fmt(r)} ${T('m from the centre')}`];
  }

  // ---------------------------------------------------------------- about
  const foot = h('footer', 'foot', `<button class="about">${T('About &amp; sources')}</button><button class="lang" aria-label="${LANG === 'ru' ? 'Switch to English' : 'Переключить на русский'}">${LANG === 'ru' ? 'English' : 'Русский'}</button><a class="gh" href="https://github.com/fulfilledbyai/venus" target="_blank" rel="noopener" title="${T('Source code on GitHub')}"><svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg><span>GitHub</span><b class="stars" hidden></b></a><span>${T('Unofficial tribute · not affiliated with The Venus Project')}</span>`);
  ui.append(foot);
  const modal = h('div', 'modal');
  modal.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${T('About')}"><button class="close" aria-label="${T('Close')}">×</button><h2>${ABOUT.title}</h2>${ABOUT.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
    <h4>${T('Sources quoted')}</h4><ul>${Object.values(SOURCES).map((s) => `<li>${esc(s.label)}</li>`).join('')}</ul>
    <h4>${T('Controls')}</h4><p class="keys">${T('Drag to orbit · scroll to zoom · right-drag to pan · click anything to read about it ·')} <kbd>1</kbd>–<kbd>6</kbd> ${T('lenses ·')} <kbd>Space</kbd> ${T('pause time ·')} <kbd>T</kbd> ${T('tour ·')} <kbd>G</kbd> ${T('walk at street level')}</p>
    <p class="disc">${esc(ABOUT.disclaimer)}</p></div>`;
  ui.append(modal);
  foot.querySelector('.about').addEventListener('click', () => modal.classList.add('show'));
  // star count, if GitHub answers; the link works either way
  fetch('https://api.github.com/repos/fulfilledbyai/venus').then((r) => (r.ok ? r.json() : null)).then((d) => {
    if (!d || !(d.stargazers_count > 0)) return; // no badge until there is something to show
    const el = foot.querySelector('.gh .stars'); el.textContent = `★ ${fmt(d.stargazers_count)}`; el.hidden = false;
    foot.querySelector('.gh').setAttribute('aria-label', `GitHub, ${d.stargazers_count} ${T('stars')}`);
  }).catch(() => {});
  foot.querySelector('.lang').addEventListener('click', () => setLang(LANG === 'ru' ? 'en' : 'ru'));
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.classList.contains('close')) modal.classList.remove('show'); });

  // ---------------------------------------------------------------- labels
  const labelLayer = h('div', 'labels');
  ui.append(labelLayer);
  const labels = [];
  const addLabel = (text, pos, min, max, cls = '') => { const el = h('div', `label ${cls}`, esc(T(text))); labelLayer.append(el); labels.push({ el, pos: new THREE.Vector3(...pos), min, max, shown: false }); };
  const la = sectorMid(2) - 0.12;
  for (const b of BELTS) { if (b.id === 'core') continue; const r = (b.r0 + b.r1) / 2; addLabel(b.name, [Math.cos(la) * r, 8, -Math.sin(la) * r], 1500, 6500, 'belt'); }
  for (const f of city.features) {
    if (f.kind === 'core') addLabel(f.name, [0, 118, 0], 250, 6500, 'major');
    else if (f.kind === 'civic') addLabel(f.name, [f.pos[0], 52, f.pos[2]], 120, 1300);
    else if (f.kind === 'seacity') addLabel(f.name, [f.pos[0], 170, f.pos[2]], 300, 9000, 'major');
    else if (f.kind === 'airport') addLabel(f.name, [f.pos[0], 110, f.pos[2]], 300, 9000, 'major');
    else if (f.kind === 'maglev') addLabel('Maglev', [f.pos[0], 40, f.pos[2]], 300, 3200);
    else if (f.kind.startsWith('energy-')) addLabel(f.name, [f.pos[0], f.kind === 'energy-wind' ? 110 : 40, f.pos[2]], 300, 2600);
  }
  const v = new THREE.Vector3();
  const placed = [];
  labels.forEach((L) => { L.w = L.el.textContent.length * (L.el.classList.contains('major') ? 10.5 : 8.6) + 16; L.pri = L.el.classList.contains('major') ? 0 : L.el.classList.contains('belt') ? 2 : 1; });
  labels.sort((a, b) => a.pri - b.pri);
  function updateLabels() {
    const walking = walk.active, dist = walking ? 500 : rig.distance, w = innerWidth, hh = innerHeight;
    placed.length = 0;
    for (const L of labels) {
      let show = dist > L.min && dist < L.max && state.started && !(walking && camera.position.distanceTo(L.pos) > (L.pri === 0 ? 3000 : 280));
      if (show) {
        v.copy(L.pos).project(camera);
        const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * hh;
        show = v.z < 1 && x > L.w / 2 + 8 && x < w - L.w / 2 - 8 && y > 96 && y < hh - 70;
        // greedy de-clutter: a label yields to any higher-priority label it would touch
        if (show) for (const p of placed) if (Math.abs(p.x - x) < (p.w + L.w) / 2 && Math.abs(p.y - y) < 17) { show = false; break; }
        if (show) { placed.push({ x, y, w: L.w }); L.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
      }
      if (show !== L.shown) { L.shown = show; L.el.classList.toggle('show', show); }
    }
  }

  // ---------------------------------------------------------------- picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), sph = new THREE.Sphere();
  const solids = city.features.filter((f) => ['core', 'civic', 'tower', 'seacity', 'maglev', 'airport'].includes(f.kind));
  function pick(ev) {
    ndc.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    let best = null, bt = Infinity;
    for (const f of solids) {
      sph.center.set(...f.pos); sph.radius = f.kind === 'tower' ? 42 : f.radius * 0.8;
      const p = ray.ray.intersectSphere(sph, hit);
      if (p) { const t = p.distanceTo(ray.ray.origin); if (t < bt) { bt = t; best = f; } }
    }
    if (best) return { key: best.kind === 'civic' ? best.id : best.kind, feature: best, shape: { circle: [best.pos[0], best.pos[2], best.kind === 'tower' ? 76 : best.radius] } };
    if (!ray.ray.intersectPlane(ground, hit)) return null;
    const r = Math.hypot(hit.x, hit.z), a = (Math.atan2(-hit.z, hit.x) + TAU) % TAU;
    const dxs = hit.x - WORLD.seaCity.x, dzs = hit.z - WORLD.seaCity.z;
    if (dxs * dxs + dzs * dzs < 430 * 430) { const f = city.features.find((x) => x.kind === 'seacity'); return { key: 'seacity', feature: f, shape: { circle: [f.pos[0], f.pos[2], 420] } }; }
    if (airportPavedDistance(hit.x, hit.z) < 60) { const f = city.features.find((x) => x.kind === 'airport'); return { key: 'airport', feature: f, shape: { circle: [AIRPORT.x, AIRPORT.z, AIRPORT.ring[1] + 20] } }; }
    const b = beltAt(r); if (!b) return null;
    const k = Math.floor(a / SECTOR);
    const kb = Math.round(a / SECTOR), dB = Math.abs(a - kb * SECTOR) * r;
    if (dB < 13 && r > 130 && r < 1530) return { key: 'boulevard', shape: { sector: [130, 1530, kb * SECTOR - 13 / 800, kb * SECTOR + 13 / 800] } };
    let key = BELT_TO_ENTITY[b.id], feature = null;
    if (b.id === 'civic') key = CIVIC.kinds[k].id;
    if (b.id === 'energy') key = `energy-${['wind', 'photovoltaic', 'concentrator', 'geothermal'][k % 4]}`;
    feature = city.features.find((f) => (b.id === 'civic' ? f.id === key : f.id.endsWith(`-${k}`) && (ENTITIES[f.kind] === ENTITIES[key])));
    if (b.id === 'core') return { key, feature: city.features[0], shape: { circle: [0, 0, 130] } };
    return { key, feature, shape: { sector: [b.r0, b.r1, k * SECTOR, (k + 1) * SECTOR] } };
  }
  let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || !state.started) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if (moved > 6) return;
    const p = pick(e);
    if (!p) { hideEntity(); return; }
    endTour();
    showEntity(p.key, p.feature);
    app.highlight.set('select', p.shape);
    if (walk.active) return;
    const f = p.feature;
    if (f && f.view) rig.flyTo(f.view, 2.2, { drift: 0.02 });
    else if (f) rig.flyTo({ t: [f.pos[0], 0, f.pos[2]], dist: clamp(f.radius * 4.2, 420, 1500), az: THREE.MathUtils.radToDeg(Math.atan2(-f.pos[2], f.pos[0])) + 205, el: 26 }, 2.2, { drift: 0.015 });
  });
  let hoverT = 0;
  canvas.addEventListener('pointermove', (e) => {
    if (!state.started || e.buttons || performance.now() - hoverT < 40) return;
    hoverT = performance.now();
    const p = pick(e);
    canvas.style.cursor = p ? 'pointer' : 'grab';
    if (p) app.highlight.set('hover', p.shape); else app.highlight.clear('hover');
  });
  canvas.addEventListener('pointerleave', () => app.highlight.clear('hover'));
  rig.onUserInput = () => { if (state.tour >= 0) rig.drift = 0; };

  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' && e.key !== 'Escape') return;
    if (e.key === 'Escape') { if (modal.classList.contains('show') || state.entity) { modal.classList.remove('show'); hideEntity(); } else if (walk.active) endWalk(); endTour(); }
    else if (e.key === 'g' || e.key === 'G') { if (walk.active) endWalk(); else if (state.started) startWalk(); }
    else if (walk.active && e.key !== ' ') return;
    else if (e.key === ' ') { e.preventDefault(); setPlaying(!state.playing); }
    else if (e.key === 't' || e.key === 'T') goTour(state.tour < 0 ? 0 : state.tour);
    else if (e.key === 'ArrowRight' && state.tour >= 0) tourBar.querySelector('.next').click();
    else if (e.key === 'ArrowLeft' && state.tour >= 0) tourBar.querySelector('.prev').click();
    else if (/^[1-6]$/.test(e.key)) { endTour(); setLens(LENSES[+e.key - 1].id); }
  });

  // ---------------------------------------------------------------- intro
  const intro = h('div', 'intro');
  intro.innerHTML = `<div class="inner"><p class="eyebrow">${T('An interactive model')}</p><h1>${T('Venus')}</h1>
    <p class="sub">${T('Jacque Fresco designed a city the way an engineer designs a machine: one sector, worked out completely, repeated eight times. Build it and look inside.')}</p>
    <button class="go">${T('Build the city')}</button><p class="fine">${T('Unofficial tribute. Not affiliated with The Venus Project.')}</p></div>`;
  ui.append(intro);
  function start(skip = false) {
    if (state.started) return;
    state.started = true;
    intro.classList.add('gone'); document.body.classList.add('live'); if (skip) document.body.classList.add('skip');
    app.beginBuild(skip);
  }
  intro.querySelector('.go').addEventListener('click', () => start(false));

  // ---------------------------------------------------------------- per-frame
  let acc = 0;
  function update(dt) {
    // time of day
    if (state.hourTarget != null) {
      let d = state.hourTarget - sky.hour; if (d > 12) d -= 24; if (d < -12) d += 24;
      if (Math.abs(d) < 0.02) state.hourTarget = null; else sky.setHour(sky.hour + d * Math.min(1, dt * 1.6));
    } else if (state.playing && state.started) sky.setHour(sky.hour + dt / 60); // one simulated minute per second
    updateLabels();
    acc += dt; if (acc < 0.25) return; acc = 0;
    if (walk.active) { const [a, b] = whereAmI(); whereB.textContent = a; whereI.textContent = b; }
    const hr = sky.hour, hh = Math.floor(hr), mm = Math.floor((hr - hh) * 60);
    timeEl.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    if (document.activeElement !== slider) slider.value = hr;
    const s = sim.state;
    Y.pop.v.textContent = fmt(s.population);
    Y.power.v.innerHTML = `${fmt(s.supply, 0)}<small> / ${fmt(s.demand, 0)} ${T('MW')}</small>`;
    Y.power.s.style.setProperty('--f', clamp(s.supply / (s.demand * 2), 0, 1)); Y.power.s.classList.toggle('low', s.net < 0);
    Y.store.v.innerHTML = `${fmt(s.storageFrac * 100)}<small> %</small>`; Y.store.s.style.setProperty('--f', s.storageFrac);
    Y.water.v.innerHTML = `${fmt((s.waterRecycled / s.waterUse) * 100)}<small> ${T('% reused')}</small>`; Y.water.s.style.setProperty('--f', s.waterRecycled / s.waterUse);
    Y.food.v.innerHTML = `${fmt(s.foodSelf * 100)}<small> ${T('% of need')}</small>`; Y.food.s.style.setProperty('--f', clamp(s.foodSelf / 2, 0, 1));
    const ro = lensCard.querySelector('.readout');
    if (ro) {
      const rows = {
        energy: [['Sun (fields + buildings)', s.pv, 'MW'], ['Wind', s.wind, 'MW'], ['Heat concentrators', s.conc, 'MW'], ['Geothermal', s.geo, 'MW'], ['City demand', s.demand, 'MW']],
        water: [['Household use', s.waterUse, 'm³/day'], ['Recovered by the waterway', s.waterRecycled, 'm³/day'], ['Irrigation', s.irrigation, 'm³/day']],
        food: [['Glass vaults', s.hydroHa, 'ha'], ['Open fields', s.fieldHa, 'ha'], ['Harvest', s.foodTonnesDay, 't/day']],
        movement: [['Transveyor cabins', city.transit.pods.length, ''], ['Loops', 3, ''], ['Farthest ride to the dome', 1.5, 'km'], ['Runways at the airport', AIRPORT.runways, '']],
        cybernation: [['Belts monitored', BELTS.length, ''], ['Supply minus demand', s.net, 'MW'], ['Energy store', s.storageFrac * 100, '%']],
      }[ro.dataset.lens] || [];
      ro.innerHTML = rows.map(([k, val, u]) => `<div><span>${T(k)}</span><b>${fmt(val, val < 10 && val % 1 ? 1 : 0)} <small>${T(u)}</small></b></div>`).join('') + `<p class="note">${T('Model estimates. Fresco published no figures for the city.')}</p>`;
    }
  }
  setLens(null);
  return { update, start, state, goTour, setLens, showEntity, startWalk, endWalk };
}
