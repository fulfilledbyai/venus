// The heart of the city: the central dome (cybernated core), the eight civic domes
// around it, and the radial boulevards + bridges that tie every belt to the centre.
import * as THREE from 'three';
import { TAU, latheShell, domeProfile, ringSectorGeometry, arcSweepGeometry, lerp } from '../engine/util.js';
import { Batcher, polarMatrix, xyzMatrix } from './batch.js';
import { COLORS, shellMaterial, domeMaterial, glassMaterial, solid, pavingMaterial, glowMaterial, facadeMaterial } from './materials.js';
import { CORE, CIVIC, SECTORS, SECTOR, radialAngle, sectorMid, BOULEVARD, belt, BELTS, LOOPS } from './plan.js';

const M = new THREE.Matrix4();

export function buildCore(root, features) {
  const B = new Batcher();
  const shell = shellMaterial();
  const paving = pavingMaterial(COLORS.paving, { ring: 6, spokes: 96 });
  const steel = solid(COLORS.steel, 0.35, 0.8);
  const beacon = glowMaterial(0x9fe8ff, 5, true);

  // ---------- Central dome ----------
  const { domeR: R, domeH: H } = CORE;
  B.add(latheShell(domeProfile(R, H, 2.5), 40, 144), domeMaterial({
    ribs: 48, rings: 12, bands: [[0.085, 0.20], [0.50, 0.57], [0.74, 0.79]], oculus: 0.085, line: 0.03, glass: COLORS.glass,
  }));
  // glazed drum under the shell and a broad cantilevered brim
  B.add(new THREE.CylinderGeometry(R + 1, R + 1, 8, 144, 1, true).translate(0, 4, 0), domeMaterial({ ribs: 96, rings: 1, bands: [[0.12, 0.92]], line: 0.05, glass: COLORS.glassDeep }));
  B.add(latheShell((t) => [lerp(R - 2, R + 22, t), lerp(10.5, 7.2, t * t)], 6, 144), shell);
  B.add(latheShell((t) => [lerp(R + 22, R - 2, t), lerp(7.2, 8.6, t)], 3, 144), shell); // brim underside
  // podium steps
  for (let i = 0; i < 3; i++) B.add(new THREE.CylinderGeometry(R + 26 - i * 3.5, R + 27.5 - i * 3.5, 0.5, 144).translate(0, 0.25 + i * 0.5, 0), paving);
  B.add(new THREE.CylinderGeometry(CORE.plazaR, CORE.plazaR, 0.3, 160).translate(0, 0.15, 0), paving);
  // eight portals facing the boulevards
  const portal = latheShell(domeProfile(13, 12.5, 2.2), 12, 28).scale(1.5, 1, 1);
  const portalGlass = new THREE.SphereGeometry(11.2, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1.52, 1, 1);
  for (let k = 0; k < SECTORS; k++) {
    B.add(portal, shell, polarMatrix(R + 9, radialAngle(k), 0, 0, 1, M));
    B.add(portalGlass, domeMaterial({ ribs: 10, rings: 4, bands: [[0, 1]], glass: COLORS.glassDeep, line: 0.06 }), polarMatrix(R + 12.5, radialAngle(k), 0, 0, 1, M));
  }
  // crown: lantern ring, sensor mast, beacon
  B.add(new THREE.CylinderGeometry(9.5, 11.5, 4.5, 48, 1, true).translate(0, H + 1.6, 0), shell);
  B.add(latheShell(domeProfile(9.5, 4.2, 2), 8, 48).translate(0, H + 3.85, 0), domeMaterial({ ribs: 16, rings: 2, bands: [[0, 1]], glass: COLORS.glassPale, glow: 2.2 }));
  B.add(new THREE.CylinderGeometry(0.35, 1.5, 46, 12).translate(0, H + 30, 0), steel);
  for (const [y, r] of [[H + 16, 5.2], [H + 25, 3.6], [H + 33, 2.2]]) B.add(new THREE.TorusGeometry(r, 0.3, 8, 40).rotateX(Math.PI / 2).translate(0, y, 0), steel);
  for (let i = 0; i < 3; i++) B.add(new THREE.CylinderGeometry(0.12, 0.12, 12, 6).rotateZ(0.5).translate(3.0, H + 14, 0).rotateY((i * TAU) / 3), steel);
  B.add(new THREE.SphereGeometry(1.5, 16, 12).translate(0, H + 53.6, 0), beacon);
  features.push({ id: 'core', kind: 'core', name: 'Central Dome', pos: [0, H * 0.5, 0], radius: R + 30, view: { t: [0, 18, 0], dist: 400, az: -70, el: 17 } });

  // moat kerbs + lights
  for (const r of CORE.moat) B.add(arcSweepGeometry(r, 0, TAU, [[-1, 0], [-1, 0.75], [1, 0.75], [1, 0]], { caps: false, seg: 160 }), shell);
  B.add(new THREE.TorusGeometry(CORE.moat[0] + 0.2, 0.22, 6, 200).rotateX(Math.PI / 2).translate(0, 0.9, 0), glowMaterial(0xbfeaff, 4));

  // ---------- Boulevards (transveyor spines) + bridges ----------
  const canal = belt('canal');
  const w = BOULEVARD.width / 2;
  const laneGlow = glowMaterial(0xcfefff, 3.5);
  const walk = pavingMaterial(COLORS.path, { ring: 4, spokes: 720, tone: 0.04 });
  const lane = solid(0xcdd3d6, 0.55, 0.1);
  for (let k = 0; k < SECTORS; k++) {
    const a = radialAngle(k);
    const len = BOULEVARD.r1 - BOULEVARD.r0, mid = (BOULEVARD.r0 + BOULEVARD.r1) / 2;
    // two promenades flanking a central transveyor trench
    for (const s of [-1, 1]) {
      B.add(new THREE.BoxGeometry(len, 0.3, w - 5).translate(0, 0.16, s * (5 + (w - 5) / 2)), walk, polarMatrix(mid, a, 0, 0, 1, M));
      B.add(new THREE.BoxGeometry(len, 0.12, 0.35).translate(0, 0.38, s * 5.2), laneGlow, polarMatrix(mid, a, 0, 0, 1, M));
    }
    B.add(new THREE.BoxGeometry(len, 0.2, 9.6).translate(0, 0.1, 0), lane, polarMatrix(mid, a, 0, 0, 1, M));
    // bridges: moat and circular waterway
    for (const [r0, r1, rise] of [[CORE.moat[0] - 4, CORE.moat[1] + 4, 2.4], [canal.r0 - 8, canal.r1 + 8, 5.0]]) {
      const L = r1 - r0, n = 14;
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n, tm = (t0 + t1) / 2;
        const y = Math.sin(Math.PI * tm) * rise;
        const seg = new THREE.BoxGeometry(L / n + 0.6, 0.8 + (1 - Math.sin(Math.PI * tm)) * 1.2, BOULEVARD.width + 3);
        seg.rotateZ(Math.atan(Math.cos(Math.PI * tm) * Math.PI * rise / L));
        B.add(seg.translate(lerp(r0, r1, tm) - (r0 + r1) / 2, y - 0.1, 0), shell, polarMatrix((r0 + r1) / 2, a, 0, 0, 1, M));
      }
      for (const s of [-1, 1]) B.add(new THREE.BoxGeometry(L, 0.9, 0.5).translate(0, rise * 0.62 + 0.9, s * (BOULEVARD.width / 2 + 1.2)), shell, polarMatrix((r0 + r1) / 2, a, 0, 0, 1, M));
    }
    features.push({ id: `boulevard-${k}`, kind: 'boulevard', name: 'Radial Boulevard', pos: [Math.cos(a) * 600, 4, -Math.sin(a) * 600], radius: 0 });
  }

  // ---------- Civic domes ----------
  const civ = buildCivic(B, features);

  // ring promenades at belt edges
  for (const r of [300, 425, 505, 800, 900, 1000, 1246, 1309, 1530]) {
    for (let k = 0; k < SECTORS; k++) {
      const a0 = radialAngle(k) + (w + 1) / r, a1 = radialAngle(k + 1) - (w + 1) / r;
      B.add(ringSectorGeometry(r - 3.5, r + 3.5, a0, a1, 0.22), walk);
    }
  }
  const group = new THREE.Group(); group.name = 'core';
  B.build(group);
  root.add(group);
  return { group, ...civ };
}

/** Eight different shells, one per function. All are surfaces of revolution or simple sweeps, as in Fresco's models. */
function buildCivic(B, features) {
  const shell = shellMaterial();
  const shellWarm = shellMaterial(COLORS.shellWarm);
  const paving = pavingMaterial(COLORS.paving, { ring: 5, spokes: 64 });
  const R = CIVIC.domeR;
  const m = new THREE.Matrix4();
  const builders = {
    // Access centre: broad low dome with a continuous glazed gallery and a ring canopy
    access(add) {
      add(latheShell(domeProfile(R, 30, 2.6), 24, 96), domeMaterial({ ribs: 36, rings: 8, bands: [[0.06, 0.24]], oculus: 0.10, glass: COLORS.glass }));
      add(latheShell((t) => [lerp(R - 1, R + 15, t), lerp(9, 6.4, t)], 4, 96), shell);
      add(new THREE.CylinderGeometry(R + 12, R + 12, 0.5, 96).translate(0, 0.3, 0), paving);
      for (let i = 0; i < 12; i++) add(new THREE.CylinderGeometry(0.6, 0.9, 6.6, 10).translate(R + 12, 3.3, 0).rotateY((i * TAU) / 12), shell);
    },
    // Science centre: main dome with a satellite observatory and a dish
    science(add) {
      add(latheShell(domeProfile(R * 0.86, 36, 2.2), 24, 96), domeMaterial({ ribs: 24, rings: 9, bands: [[0.34, 0.44]], oculus: 0.0, glass: COLORS.glassDeep }));
      add(latheShell(domeProfile(19, 19, 2), 16, 48).translate(R * 0.86, 5, 14), domeMaterial({ ribs: 16, rings: 6, bands: [[0.5, 0.56]], glass: COLORS.glass }));
      add(new THREE.CylinderGeometry(19, 20, 5, 48).translate(R * 0.86, 2.5, 14), shell);
      add(latheShell((t) => [lerp(0.4, 12, t), 2.6 * t * t], 8, 40).rotateZ(-0.7).translate(-R * 0.55, 30, -30), shell);
      add(new THREE.CylinderGeometry(0.6, 1.4, 30, 10).translate(-R * 0.55, 15, -30), shell);
      add(new THREE.CylinderGeometry(R * 1.05, R * 1.05, 0.5, 96).translate(0, 0.3, 0), paving);
    },
    // Art & music centre: an open acoustic shell over an amphitheatre, with a gallery dome behind
    music(add) {
      add(latheShell(domeProfile(R * 0.92, 40, 2.0), 22, 72, Math.PI * 0.5, Math.PI * 1.02), domeMaterial({ ribs: 26, rings: 7, bands: [[0, 0]], line: 0.06 }));
      for (let i = 0; i < 6; i++) add(arcSweepGeometry(10 + i * 6.2, -Math.PI * 0.42, Math.PI * 0.42, [[-2.6, 0], [-2.6, 0.5 + i * 1.0], [2.6, 0.5 + i * 1.0], [2.6, 0]], { seg: 24 }), shellWarm);
      add(new THREE.CylinderGeometry(9, 9, 0.8, 40).translate(0, 0.4, 0), shell);
      add(latheShell(domeProfile(24, 15, 2.4), 14, 56).translate(-R * 0.72, 0, 0), domeMaterial({ ribs: 20, rings: 5, bands: [[0.08, 0.3]], glass: COLORS.glass }));
      add(new THREE.CylinderGeometry(R * 1.05, R * 1.05, 0.5, 96).translate(0, 0.3, 0), paving);
    },
    // Conference centre: a lens-shaped hall raised on a glazed stem
    conference(add) {
      add(latheShell((t) => [R * Math.sin(t * Math.PI * 0.5 + 0.0001), 20 + 11 * (1 - Math.cos(t * Math.PI * 0.5)) * -1 + 11], 16, 96).translate(0, 0, 0), shell); // underside bowl
      add(latheShell(domeProfile(R, 13, 2.2), 14, 96).translate(0, 20, 0), domeMaterial({ ribs: 40, rings: 5, bands: [[0.0, 0.12]], oculus: 0.14, glass: COLORS.glass }));
      add(new THREE.CylinderGeometry(R + 0.6, R + 0.6, 2.2, 96, 1, true).translate(0, 19.6, 0), domeMaterial({ ribs: 80, rings: 1, bands: [[0.1, 0.9]], glass: COLORS.glassDeep, line: 0.05 }));
      add(new THREE.CylinderGeometry(15, 19, 12, 48, 1, true).translate(0, 6, 0), domeMaterial({ ribs: 24, rings: 3, bands: [[0.0, 1.0]], glass: COLORS.glassDeep, line: 0.06 }));
      add(new THREE.CylinderGeometry(R * 1.1, R * 1.1, 0.5, 96).translate(0, 0.3, 0), paving);
    },
    // Exhibition centre: a ring gallery around an open court with a central pavilion
    exhibition(add) {
      add(new THREE.TorusGeometry(R * 0.74, 12.5, 20, 96).rotateX(Math.PI / 2).scale(1, 0.82, 1).translate(0, 7, 0), domeMaterial({ ribs: 48, rings: 10, bands: [[0.12, 0.22]], glass: COLORS.glass, line: 0.04 }));
      add(latheShell(domeProfile(17, 13, 2.2), 12, 48), domeMaterial({ ribs: 16, rings: 4, bands: [[0.0, 1.0]], glass: COLORS.glassPale, glow: 1.6 }));
      add(new THREE.CylinderGeometry(R * 1.05, R * 1.05, 0.5, 96).translate(0, 0.3, 0), paving);
    },
    // Health care centre: a domed core with three radiating wards
    researchdome(add) {
      add(latheShell(domeProfile(R * 0.6, 26, 2.4), 18, 72), domeMaterial({ ribs: 24, rings: 7, bands: [[0.1, 0.26]], oculus: 0.12, glass: COLORS.glass }));
      const ward = new THREE.CapsuleGeometry(10, 34, 8, 20).rotateZ(Math.PI / 2).scale(1, 0.86, 1.25).translate(R * 0.68, 4.5, 0);
      for (let i = 0; i < 3; i++) add(ward, facadeMaterial({ floorH: 4.2, band: 0.5, cell: 4, base: -0.4 }), new THREE.Matrix4().makeRotationY((i * TAU) / 3 + 0.5));
      add(new THREE.CylinderGeometry(R * 1.08, R * 1.08, 0.5, 96).translate(0, 0.3, 0), paving);
    },
    // Education centre: tiered terraces under a glass lantern
    library(add) {
      const tiers = [[R, 7], [R * 0.78, 7], [R * 0.56, 7], [R * 0.34, 6]];
      let y = 0;
      for (const [r, h] of tiers) {
        add(new THREE.CylinderGeometry(r, r + 1.5, h, 96, 1, true).translate(0, y + h / 2, 0), domeMaterial({ ribs: Math.round(r * 1.1), rings: 1, bands: [[0.2, 0.86]], glass: COLORS.glassDeep, line: 0.05 }));
        add(latheShell((t) => [lerp(r + 3.5, r * 0.75, t), y + h + 0.5 + t * 0.2], 2, 96), shell);
        add(new THREE.CylinderGeometry(r + 3.5, r + 3.5, 0.9, 96, 1, true).translate(0, y + h + 0.05, 0), shell);
        y += h;
      }
      add(latheShell(domeProfile(R * 0.3, 12, 2), 10, 48).translate(0, y, 0), domeMaterial({ ribs: 16, rings: 4, bands: [[0, 1]], glass: COLORS.glassPale, glow: 1.8 }));
      add(new THREE.CylinderGeometry(R * 1.1, R * 1.1, 0.5, 96).translate(0, 0.3, 0), paving);
    },
    // Athletics & entertainment: an open bowl with a floating ring roof
    entertainment(add) {
      add(latheShell((t) => [lerp(R * 0.52, R, t), 1 + 19 * t * t], 10, 96), shellWarm);
      add(latheShell((t) => [lerp(R, R + 2, t), lerp(20, 0, t)], 4, 96), domeMaterial({ ribs: 48, rings: 4, bands: [[0.25, 0.75]], glass: COLORS.glassDeep, line: 0.06 }));
      add(latheShell((t) => [lerp(R * 0.62, R + 9, t), 27 - 5 * (t - 0.4) * (t - 0.4) * 2], 6, 96), domeMaterial({ ribs: 48, rings: 3, bands: [[0.0, 0.42]], glass: COLORS.glassPale, line: 0.05 }));
      for (let i = 0; i < 16; i++) add(new THREE.CylinderGeometry(0.5, 0.8, 26, 8).translate(R + 4, 13, 0).rotateY((i * TAU) / 16), shell);
      add(new THREE.CylinderGeometry(R * 0.5, R * 0.5, 0.6, 64).translate(0, 0.9, 0), solid(0x4f9a4a, 0.9));
      add(new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.5, 96).translate(0, 0.3, 0), paving);
    },
  };
  CIVIC.kinds.forEach((kind, k) => {
    const a = sectorMid(k);
    polarMatrix(CIVIC.r, a, 0, 0, 1, m);
    const add = (geo, mat, local) => B.add(geo, mat, local ? m.clone().multiply(local) : m);
    builders[kind.id](add);
    const x = Math.cos(a) * CIVIC.r, z = -Math.sin(a) * CIVIC.r;
    features.push({ id: kind.id, kind: 'civic', name: kind.name, pos: [x, 16, z], radius: R + 14, view: { t: [x, 10, z], dist: 250, az: THREE.MathUtils.radToDeg(a) + 28, el: 20 } });
  });
  return {};
}
