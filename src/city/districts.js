// Where people work, meet and live: the three research rings, the culture & dining band,
// the eight residential districts and the ring of apartment towers.
import * as THREE from 'three';
import { TAU, latheShell, domeProfile, arcSweepGeometry, ringSectorGeometry, lerp, makeRng } from '../engine/util.js';
import { Batcher, polarMatrix } from './batch.js';
import { COLORS, shellMaterial, domeMaterial, facadeMaterial, houseMaterial, solid, pavingMaterial, glowMaterial, glassMaterial } from './materials.js';
import { SECTORS, SECTOR, radialAngle, sectorMid, belt, waterDepthAt, boulevardDistance, SEED, LOOPS } from './plan.js';

const M = new THREE.Matrix4();

export function buildDistricts(root, features, occupied) {
  const B = new Batcher();
  const group = new THREE.Group(); group.name = 'districts';
  buildResearch(B, features, occupied);
  buildCulture(B, features, occupied);
  buildTowers(B, features, occupied);
  B.build(group);
  buildHouses(group, features, occupied);
  root.add(group);
  return group;
}

// ---------------------------------------------------------------- research rings
// "The three rings of buildings adjacent to the access centers house the research facilities."
// Each is a curved bar with a leaning glass front, capped by taller pylons — the form of the
// arc buildings in Fresco's models.
function buildResearch(B, features, occupied) {
  const shell = shellMaterial();
  const rings = [{ r: 326, h: 13, w: 20 }, { r: 365, h: 17, w: 22 }, { r: 404, h: 21, w: 24 }];
  const glass = domeMaterial({ ribs: 26, rings: 5, bands: [[0, 1]], line: 0.05, glass: COLORS.glassDeep, glow: 0.45 });
  const roofGreen = solid(0x6aa650, 0.9);
  const back = facadeMaterial({ floorH: 4.1, band: 0.42, cell: 3.4, glass: COLORS.glassDeep, base: 0.6 });
  rings.forEach((ring, ri) => {
    for (let k = 0; k < SECTORS; k++) {
      const gap = 21 / ring.r;
      const a0 = radialAngle(k) + gap, a1 = radialAngle(k + 1) - gap;
      // alternate rings split into two shorter arcs, leaving a garden gate on the sector centre line
      const spans = ri === 1 ? [[a0, sectorMid(k) - 11 / ring.r], [sectorMid(k) + 11 / ring.r, a1]] : [[a0, a1]];
      for (const [s0, s1] of spans) {
        const { r, h, w } = ring;
        const body = [[w / 2, 0], [-w / 2 + 6, h], [-w / 2, h], [-w / 2, 0]];
        B.add(arcSweepGeometry(r, s0, s1, body), back);
        B.add(arcSweepGeometry(r, s0 + 3 / r, s1 - 3 / r, [[w / 2 + 0.25, 0.6], [-w / 2 + 6.4, h - 0.5]], { closed: false, uvNorm: true }), glass);
        B.add(arcSweepGeometry(r, s0 + 4 / r, s1 - 4 / r, [[-w / 2 + 0.8, h + 0.1], [-w / 2 + 5.2, h + 0.1], [-w / 2 + 5.2, h + 0.5], [-w / 2 + 0.8, h + 0.5]]), roofGreen);
        for (const a of [s0, s1]) {
          const py = new THREE.CylinderGeometry(0.72, 1, 1, 4, 1).rotateY(Math.PI / 4).scale(w * 0.62, h * 1.32, 9);
          B.add(py.translate(0, h * 0.66, 0), shell, polarMatrix(r, a, 0, 0, 1, M));
        }
      }
    }
  });
  for (let k = 0; k < SECTORS; k++) {
    const a = sectorMid(k);
    features.push({ id: `research-${k}`, kind: 'research', name: 'Research Rings', pos: [Math.cos(a) * 365, 12, -Math.sin(a) * 365], radius: 70 });
  }
  occupied.push((r) => r > 312 && r < 420);
}

// ---------------------------------------------------------------- culture & dining band
function buildCulture(B, features, occupied) {
  const shell = shellMaterial(), warm = shellMaterial(COLORS.shellWarm);
  const paving = pavingMaterial(COLORS.paving, { ring: 4, spokes: 240 });
  const rng = makeRng(SEED + 5);
  const R = 465;
  const spots = [];
  for (let k = 0; k < SECTORS; k++) {
    const mid = sectorMid(k);
    // open-air theatre on the centre line, facing the core
    const m = polarMatrix(R, mid, 0, 0, 1, new THREE.Matrix4());
    for (let i = 0; i < 6; i++) B.add(arcSweepGeometry(13 + i * 4.6, -1.05, 1.05, [[-2.3, 0], [-2.3, 0.5 + i * 0.85], [2.3, 0.5 + i * 0.85], [2.3, 0]], { seg: 18 }), warm, m);
    B.add(latheShell(domeProfile(15, 13, 2.0), 12, 32, Math.PI * 0.62, Math.PI * 0.76).translate(-3, 0, 0), shell, m);
    B.add(new THREE.CylinderGeometry(9, 9, 0.7, 32).translate(-3, 0.35, 0), paving, m);
    spots.push([R, mid, 46]);
    // dining pavilions and exercise domes either side
    for (const s of [-1, 1]) for (let j = 1; j <= 2; j++) {
      const a = mid + s * j * 0.118 + rng.range(-0.008, 0.008), r = R + rng.range(-10, 10);
      const rad = j === 1 ? 17 : 12.5;
      const pm = polarMatrix(r, a, 0, rng.range(0, TAU), 1, new THREE.Matrix4());
      if ((k + j) % 2 === 0) {
        // saucer pavilion: glazed drum under a wide cantilevered roof
        B.add(new THREE.CylinderGeometry(rad * 0.72, rad * 0.72, 4.6, 40, 1, true).translate(0, 2.3, 0), domeMaterial({ ribs: 20, rings: 1, bands: [[0.06, 0.94]], glass: COLORS.glassDeep, line: 0.06, glow: 1.8 }), pm);
        B.add(latheShell(domeProfile(rad, 3.6, 2.6), 8, 40).translate(0, 4.6, 0), shell, pm);
        B.add(new THREE.CylinderGeometry(rad, rad * 0.72, 0.5, 40).translate(0, 4.5, 0), shell, pm);
      } else {
        B.add(latheShell(domeProfile(rad, rad * 0.62, 2.3), 12, 40), domeMaterial({ ribs: 18, rings: 5, bands: [[0.05, 0.3]], oculus: 0.12, glass: COLORS.glass }), pm);
      }
      B.add(new THREE.CylinderGeometry(rad + 6, rad + 6, 0.3, 40).translate(0, 0.17, 0), paving, pm);
      spots.push([r, a, rad + 8]);
    }
    features.push({ id: `culture-${k}`, kind: 'culture', name: 'Culture & Dining Band', pos: [Math.cos(mid) * R, 6, -Math.sin(mid) * R], radius: 60 });
  }
  occupied.push((r, a) => {
    for (const [sr, sa, rad] of spots) {
      const dx = Math.cos(a) * r - Math.cos(sa) * sr, dz = Math.sin(a) * r - Math.sin(sa) * sr;
      if (dx * dx + dz * dz < rad * rad) return true;
    }
    return false;
  });
}

// ---------------------------------------------------------------- apartment towers
// Fresco's skyscraper: a glazed cylindrical core braced by three massive tapered columns.
// Source figures: core 150 ft (45.7 m) wide, columns 100 ft (30.5 m) wide at the base. No height is given.
function buildTowers(B, features, occupied) {
  const shell = shellMaterial();
  const core = facadeMaterial({ floorH: 3.9, band: 0.56, cell: 3.2, glass: COLORS.glassDeep, base: 14 });
  const podiumGlass = domeMaterial({ ribs: 48, rings: 3, bands: [[0.0, 1.0]], glass: COLORS.glass, line: 0.05 });
  const paving = pavingMaterial(COLORS.paving, { ring: 5, spokes: 200 });
  const ringGlow = glowMaterial(0x9fe0ff, 4.5);
  const rng = makeRng(SEED + 9);
  const R = 850, coreR = 22.9;
  const spots = [];
  const wingShape = (H) => {
    // tapering buttress: 30.5 m deep at the base, fading into the core near the top
    const s = new THREE.Shape();
    s.moveTo(coreR - 4, 0); s.lineTo(coreR + 30.5, 0);
    s.bezierCurveTo(coreR + 15, H * 0.2, coreR + 5, H * 0.62, coreR + 1.2, H * 0.9);
    s.lineTo(coreR - 4, H * 0.9); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 11, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 2, curveSegments: 14 });
    return g.translate(0, 0, -5.5);
  };
  for (let k = 0; k < SECTORS; k++) {
    for (const s of [-1, 1]) {
      const a = sectorMid(k) + s * SECTOR * 0.27;
      const H = (s > 0 ? 196 : 164) + rng.range(-8, 8);
      const m = polarMatrix(R, a, 0, rng.range(0, TAU), 1, new THREE.Matrix4());
      B.add(new THREE.CylinderGeometry(coreR, coreR, H, 64, 1, true).translate(0, H / 2, 0), core, m);
      const wing = wingShape(H);
      for (let i = 0; i < 3; i++) B.add(wing, shell, m.clone().multiply(new THREE.Matrix4().makeRotationY((i * TAU) / 3)));
      wing.dispose();
      // crown: observation ring, cap dome, mast
      B.add(new THREE.CylinderGeometry(coreR + 3.2, coreR + 1.2, 5, 64).translate(0, H * 0.9 + 2.5, 0), shell, m);
      B.add(new THREE.TorusGeometry(coreR + 3.3, 0.35, 6, 64).rotateX(Math.PI / 2).translate(0, H * 0.9 + 5.2, 0), ringGlow, m);
      B.add(latheShell(domeProfile(coreR, 9, 2.4), 8, 64).translate(0, H, 0), shell, m);
      B.add(new THREE.CylinderGeometry(0.3, 0.9, 26, 8).translate(0, H + 20, 0), shell, m);
      // podium with a faceted glass roof and three small domes between the buttresses
      B.add(new THREE.CylinderGeometry(coreR * 2.6, coreR * 2.7, 9, 72, 1, true).translate(0, 4.5, 0), podiumGlass, m);
      B.add(latheShell((t) => [lerp(coreR * 2.6 + 2.5, coreR, t), 9 + t * 5], 3, 72), shell, m);
      for (let i = 0; i < 3; i++) B.add(latheShell(domeProfile(11, 8, 2.2), 8, 28).translate(coreR * 2.0, 9.5, 0), domeMaterial({ ribs: 12, rings: 3, bands: [[0, 1]], glass: COLORS.glassPale, glow: 1.6 }), m.clone().multiply(new THREE.Matrix4().makeRotationY((i * TAU) / 3 + TAU / 6)));
      B.add(new THREE.CylinderGeometry(coreR * 3.3, coreR * 3.3, 0.3, 72).translate(0, 0.17, 0), paving, m);
      spots.push([R, a, coreR * 3.5]);
      const x = Math.cos(a) * R, z = -Math.sin(a) * R;
      features.push({ id: `tower-${k}-${s > 0 ? 'b' : 'a'}`, kind: 'tower', name: 'Apartment Tower', pos: [x, H * 0.55, z], radius: 60, view: { t: [x, H * 0.45, z], dist: 520, az: THREE.MathUtils.radToDeg(a) + 150, el: 9 } });
    }
    // pod tower on the centre line: slim trunk carrying lens-shaped apartments in a spiral
    const a = sectorMid(k), H = 92;
    const m = polarMatrix(R, a, 0, 0, 1, new THREE.Matrix4());
    B.add(new THREE.CylinderGeometry(4.2, 5.6, H, 24).translate(0, H / 2, 0), shell, m);
    const pod = latheShell((t) => { const x = Math.cos((t - 0.5) * Math.PI); return [9.5 * Math.pow(x, 0.7), (t - 0.5) * 6.4]; }, 12, 28);
    const podMat = domeMaterial({ ribs: 14, rings: 3, bands: [[0.36, 0.64]], glass: 0x16404a, line: 0.07, glow: 0 });
    for (let i = 0; i < 14; i++) {
      const ang = i * 2.39996, y = 16 + i * 5.3;
      B.add(pod, podMat, m.clone().multiply(new THREE.Matrix4().makeRotationY(ang)).multiply(new THREE.Matrix4().makeTranslation(12.5, y, 0)));
      B.add(new THREE.CylinderGeometry(1.1, 1.1, 9, 8).rotateZ(Math.PI / 2).translate(7, y - 0.6, 0), shell, m.clone().multiply(new THREE.Matrix4().makeRotationY(ang)));
    }
    pod.dispose();
    B.add(latheShell(domeProfile(7, 5, 2), 8, 24).translate(0, H, 0), shell, m);
    B.add(new THREE.CylinderGeometry(26, 26, 0.3, 48).translate(0, 0.17, 0), paving, m);
    spots.push([R, a, 30]);
  }
  occupied.push((r, a) => {
    if (r < 770 || r > 930) return false;
    for (const [sr, sa, rad] of spots) {
      const dx = Math.cos(a) * r - Math.cos(sa) * sr, dz = Math.sin(a) * r - Math.sin(sa) * sr;
      if (dx * dx + dz * dz < rad * rad) return true;
    }
    return false;
  });
}

// ---------------------------------------------------------------- houses in gardens
// "Each home is immersed in lovely gardens isolating one from another with lush landscaping."
// Six free-form archetypes, instanced; no two neighbours share orientation, none has a flat wall.
function buildHouses(group, features, occupied) {
  const rng = makeRng(SEED + 21);
  const b = belt('residential');
  const dark = 0x15393f;
  const types = [
    { // A: low dome with two eyelid windows
      geo: latheShell(domeProfile(8.2, 4.9, 2.5), 14, 40), mat: houseMaterial({ eyelids: 2, lidW: 0.17, lidV: [0.06, 0.5], glass: dark }) },
    { // B: saucer on a recessed glass base
      geo: mergeLathe([
        latheShell((t) => [lerp(5.6, 9.6, t), lerp(0, 3.2, t * t)], 6, 40),
        latheShell(domeProfile(9.6, 3.4, 2.4), 8, 40).translate(0, 3.2, 0)]),
      mat: houseMaterial({ eyelids: 0.0001, lidW: 0.0001, ribbon: 0.0, glass: dark }), band: true },
    { // C: two fused domes with a cupola (after the buildings at Venus, Florida)
      geo: mergeLathe([
        latheShell(domeProfile(7.2, 4.6, 2.3), 12, 36),
        latheShell(domeProfile(5.4, 3.6, 2.3), 10, 30).translate(8.4, 0, 2.2),
        latheShell(domeProfile(1.7, 1.5, 2), 6, 16).translate(0, 4.4, 0)]),
      mat: houseMaterial({ eyelids: 3, lidW: 0.11, lidV: [0.04, 0.46], glass: dark }) },
    { // D: elongated pod with one long panoramic eyelid
      geo: latheShell(domeProfile(6.6, 4.4, 2.8), 12, 40).scale(1.75, 1, 1), mat: houseMaterial({ eyelids: 1, lidW: 0.22, lidV: [0.08, 0.5], glass: dark }) },
    { // E: tall egg with a ribbon of glass at ground level
      geo: latheShell(domeProfile(6.4, 7.2, 2.2), 14, 36), mat: houseMaterial({ eyelids: 4, lidW: 0.09, lidV: [0.34, 0.62], ribbon: 0.15, glass: dark }) },
    { // F: ellipsoid pod raised on a stem
      geo: mergeLathe([
        new THREE.CylinderGeometry(1.6, 2.6, 4.2, 16, 1, true).translate(0, 2.1, 0),
        latheShell((t) => { const x = Math.cos((t - 0.5) * Math.PI); return [8.6 * Math.pow(x, 0.75), 6.4 + (t - 0.5) * 5.2]; }, 14, 40)]),
      mat: houseMaterial({ eyelids: 0.0001, lidW: 0.0001, glass: dark }), band2: true },
  ];
  // saucer and pod get a continuous wrap-around window via the dome material instead of eyelids
  types[1].mat = domeMaterial({ ribs: 20, rings: 1, bands: [[0.0, 0.3]], glass: dark, line: 0.07, glow: 0 });
  types[5].mat = domeMaterial({ ribs: 18, rings: 1, bands: [[0.5, 0.63]], glass: dark, line: 0.07, glow: 0 });

  const lists = types.map(() => []);
  const patios = [];
  const step = 37;
  for (let k = 0; k < SECTORS; k++) {
    for (let r = b.r0 + 22; r < b.r1 - 18; r += step) {
      const n = Math.floor((SECTOR * r - 40) / (step + 2));
      for (let i = 0; i < n; i++) {
        const a = radialAngle(k) + (22 + (i + 0.5) * ((SECTOR * r - 44) / n)) / r + rng.range(-6, 6) / r;
        const rr = r + rng.range(-7, 7);
        if (boulevardDistance(rr, a) < 30) continue;
        if (waterDepthAt(rr, a) > -0.72) continue;
        if (occupied.some((f) => f(rr, a))) continue;
        if (rng() < 0.1) continue; // leave clearings
        const t = Math.floor(rng() * types.length);
        const s = rng.range(0.82, 1.22);
        lists[t].push(polarMatrix(rr, a, 0, rng.range(0, TAU), s, new THREE.Matrix4()));
        patios.push([rr, a, 11.5 * s]);
      }
    }
    const mid = sectorMid(k);
    features.push({ id: `homes-${k}`, kind: 'homes', name: 'Residential District', pos: [Math.cos(mid) * 650, 5, -Math.sin(mid) * 650], radius: 150 });
  }
  types.forEach((t, i) => {
    const mesh = new THREE.InstancedMesh(t.geo, t.mat, lists[i].length);
    lists[i].forEach((m, j) => mesh.setMatrixAt(j, m));
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.name = 'houses';
    mesh.computeBoundingSphere();
    group.add(mesh);
  });
  // patio discs
  const patio = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.22, 24).translate(0, 0.11, 0), pavingMaterial(COLORS.path, { ring: 3, spokes: 400, tone: 0.03 }), patios.length);
  patios.forEach(([r, a, s], j) => patio.setMatrixAt(j, polarMatrix(r, a, 0, 0, [s, 1, s], M)));
  patio.receiveShadow = true; patio.computeBoundingSphere();
  group.add(patio);
  occupied.push((r, a) => {
    if (r < b.r0 || r > b.r1) return false;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    for (const [pr, pa, ps] of patios) {
      if (Math.abs(pr - r) > 20) continue;
      const dx = x - Math.cos(pa) * pr, dz = z - Math.sin(pa) * pr;
      if (dx * dx + dz * dz < ps * ps) return true;
    }
    return false;
  });
  group.userData.houseCount = patios.length;
  group.userData.houses = patios; // [r, a, patio radius] for the walking camera's collisions
}

function mergeLathe(list) {
  // merge a few indexed geometries with identical attributes into one (position/normal/uv)
  const pos = [], nor = [], uv = [], idx = [];
  let base = 0;
  for (const g of list) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u.getX(i), u.getY(i)); }
    const ix = g.index;
    for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + base);
    base += p.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex(idx);
  return out;
}
