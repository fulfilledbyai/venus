// Beyond the perimeter: a city in the sea, linked to the circular city by maglev.
// "Cities in the sea" were Fresco's answer to land pressure: floating or pillar-supported
// platforms for mariculture, research and living, built as one system like the land city.
import * as THREE from 'three';
import { TAU, latheShell, domeProfile, arcSweepGeometry, ringSectorGeometry, lerp, makeRng } from '../engine/util.js';
import { Batcher, polarMatrix, xyzMatrix } from './batch.js';
import { COLORS, shellMaterial, domeMaterial, facadeMaterial, solid, pavingMaterial, glowMaterial } from './materials.js';
import { WORLD, SEA_LEVEL, SEED } from './plan.js';

export function buildSeaCity(root, features) {
  const B = new Batcher();
  const { x: CX, z: CZ } = WORLD.seaCity;
  const origin = new THREE.Matrix4().makeTranslation(CX, 0, CZ);
  const add = (g, mat, m = null) => B.add(g, mat, m ? origin.clone().multiply(m) : origin);
  const shell = shellMaterial(), deck = pavingMaterial(COLORS.paving, { ring: 6, spokes: 160 });
  const lawn = solid(0x6aa650, 0.92);
  const Y = 7; // deck height above the sea
  // ring platform with a sheltered lagoon; hull flares outward like a ship's bow
  add(arcSweepGeometry(205, 0, TAU, [[-95, SEA_LEVEL - 6], [-95, Y], [95, Y], [104, Y - 2.5], [88, SEA_LEVEL - 6]], { caps: false, seg: 160 }), shell);
  add(ringSectorGeometry(112, 298, 0, TAU, Y + 0.05, 160), deck);
  for (let k = 0; k < 8; k++) add(ringSectorGeometry(232, 286, k * TAU / 8 + 0.07, (k + 1) * TAU / 8 - 0.07, Y + 0.25), lawn);
  // central island + glass dome, four bridges
  add(new THREE.CylinderGeometry(72, 66, Y - SEA_LEVEL + 6, 96).translate(0, (Y + SEA_LEVEL - 6) / 2, 0), shell);
  add(latheShell(domeProfile(60, 38, 2.4), 28, 96).translate(0, Y, 0), domeMaterial({ ribs: 40, rings: 10, bands: [[0.04, 0.62]], oculus: 0.1, glass: COLORS.glass, line: 0.035, glow: 1.5 }));
  add(new THREE.CylinderGeometry(0.4, 1.2, 40, 10).translate(0, Y + 56, 0), shell);
  for (let k = 0; k < 4; k++) add(new THREE.BoxGeometry(48, 1.2, 12).translate(91, Y - 0.5, 0), deck, new THREE.Matrix4().makeRotationY(k * TAU / 4 + TAU / 8));
  // three-cylinder tower cluster
  const tm = polarMatrix(190, 2.2, Y, 0, 1, new THREE.Matrix4());
  [[0, 0, 15, 132], [24, 14, 12.5, 104], [-8, 27, 11, 82]].forEach(([tx, tz, r, h]) => {
    add(new THREE.CylinderGeometry(r, r, h, 48, 1, true).translate(tx, h / 2, tz), facadeMaterial({ floorH: 3.8, band: 0.55, cell: 3, glass: COLORS.glassDeep, base: Y }), tm);
    add(latheShell(domeProfile(r, r * 0.5, 2.3), 8, 48).translate(tx, h, tz), shell, tm);
    add(new THREE.CylinderGeometry(r + 1.6, r + 1.6, 1.2, 48).translate(tx, h * 0.86, tz), shell, tm);
  });
  add(new THREE.CylinderGeometry(46, 48, 5, 64).translate(6, 2.5, 14), domeMaterial({ ribs: 48, rings: 1, bands: [[0.1, 0.9]], glass: COLORS.glassDeep, line: 0.05 }), tm);
  // terraced apartment arcs facing the lagoon
  const back = facadeMaterial({ floorH: 3.6, band: 0.5, cell: 3.2, glass: COLORS.glassDeep, base: Y + 0.4 });
  for (let k = 0; k < 8; k++) {
    if (k === 2 || k === 3) continue; // tower quarter
    const a0 = k * TAU / 8 + 0.1, a1 = (k + 1) * TAU / 8 - 0.1;
    add(arcSweepGeometry(168, a0, a1, [[9, Y], [9, Y + 18], [3, Y + 18], [3, Y + 12], [-3, Y + 12], [-3, Y + 6.5], [-9, Y + 6.5], [-9, Y]]), back);
    add(arcSweepGeometry(210, a0, a1, [[7, Y], [7, Y + 9], [-7, Y + 9], [-7, Y]]), back);
  }
  // radial finger docks + helipads
  for (let k = 0; k < 12; k++) {
    const a = k * TAU / 12 + 0.13;
    add(new THREE.BoxGeometry(84, 1.4, 9).translate(338, 1.6, 0), deck, new THREE.Matrix4().makeRotationY(a));
    add(new THREE.CylinderGeometry(1.6, 1.6, 9, 10).translate(372, -2.5, 0), shell, new THREE.Matrix4().makeRotationY(a));
    if (k % 4 === 0) { add(new THREE.CylinderGeometry(17, 15, 1.4, 40).translate(392, 2.2, 0), shell, new THREE.Matrix4().makeRotationY(a)); add(new THREE.TorusGeometry(11, 0.3, 5, 40).rotateX(Math.PI / 2).translate(392, 3.0, 0), glowMaterial(0x8fffc0, 5), new THREE.Matrix4().makeRotationY(a)); }
  }
  // mariculture farms: hub domes with arms to huge radial-slat discs just under the surface
  const slat = solid(0x2e7d6e, 0.6);
  [[-560, 240], [-380, -520], [560, 420]].forEach(([fx, fz], i) => {
    const fm = new THREE.Matrix4().makeTranslation(fx, 0, fz);
    add(new THREE.CylinderGeometry(118, 118, 0.6, 96, 1, true).translate(0, SEA_LEVEL + 0.5, 0), shell, fm);
    for (let j = 0; j < 72; j++) add(new THREE.BoxGeometry(100, 0.4, 2.2).translate(64, SEA_LEVEL + 0.25, 0), slat, fm.clone().multiply(new THREE.Matrix4().makeRotationY(j * TAU / 72)));
    add(latheShell(domeProfile(16, 11, 2.3), 10, 36).translate(0, 1.5, 0), domeMaterial({ ribs: 16, rings: 4, bands: [[0.1, 0.4]], glass: COLORS.glassDeep }), fm);
    add(new THREE.CylinderGeometry(17, 18, 4, 36).translate(0, 0, 0), shell, fm);
    const len = Math.hypot(fx, fz) - 300 - 118, ang = Math.atan2(-fz, fx);
    add(new THREE.BoxGeometry(len, 1, 5).translate(300 + len / 2, 1.4, 0), deck, new THREE.Matrix4().makeRotationY(ang));
  });
  // a modular freighter at the east docks: bow unit, cargo sections, stern unit
  const fr = new THREE.Matrix4().makeTranslation(430, 0, -150).multiply(new THREE.Matrix4().makeRotationY(0.5));
  const hull = (len, w) => new THREE.CapsuleGeometry(w, len, 6, 14).rotateZ(Math.PI / 2).scale(1, 0.55, 1);
  add(hull(34, 11).translate(-62, 2, 0), shell, fr); add(hull(34, 11).translate(62, 2, 0), shell, fr);
  for (let i = -1; i <= 1; i++) add(new THREE.BoxGeometry(26, 9, 19).translate(i * 29, 3.5, 0), solid([0xd8dde0, 0xc9b98f, 0x9fc3c9][i + 1], 0.6), fr);
  add(new THREE.CylinderGeometry(5, 6, 7, 20).translate(66, 9, 0), domeMaterial({ ribs: 16, rings: 1, bands: [[0.3, 0.9]], glass: COLORS.glassDeep, line: 0.06 }), fr);

  // planting on the deck
  const trees = [];
  const rng = makeRng(SEED + 88);
  for (let i = 0; i < 420; i++) {
    const a = rng() * TAU, r = rng() < 0.75 ? rng.range(232, 286) : rng.range(120, 150);
    trees.push([CX + Math.cos(a) * r, Y + 0.2, CZ - Math.sin(a) * r, rng() < 0.6 ? 'palm' : 'round']);
  }
  const group = new THREE.Group(); group.name = 'seacity'; group.userData.trees = trees;
  B.build(group);
  root.add(group);
  features.push({ id: 'seacity', kind: 'seacity', name: 'City in the Sea', pos: [CX, 40, CZ], radius: 420, view: { t: [CX, 20, CZ], dist: 1150, az: 55, el: 17 } });
  return group;
}
