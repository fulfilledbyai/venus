// The belts that feed and power the city: indoor agriculture, open fields, the circular
// waterway, the recreation perimeter and the clean-energy installations.
import * as THREE from 'three';
import { TAU, latheShell, domeProfile, arcSweepGeometry, ringSectorGeometry, lerp, makeRng } from '../engine/util.js';
import { Batcher, polarMatrix } from './batch.js';
import { COLORS, shellMaterial, domeMaterial, glassMaterial, solid, pavingMaterial, glowMaterial, shared } from './materials.js';
import { SECTORS, SECTOR, radialAngle, sectorMid, belt, waterDepthAt, SEED } from './plan.js';
import { heightAt } from './terrain.js';

const M = new THREE.Matrix4();

export function buildProduction(root, features, occupied, updaters) {
  const group = new THREE.Group(); group.name = 'production';
  const B = new Batcher();
  buildHydroponics(group, B, features, occupied);
  buildFields(group, B, features, occupied, updaters);
  buildWaterway(B, features);
  buildRecreation(B, features, occupied);
  buildEnergy(group, B, features, occupied, updaters);
  B.build(group);
  root.add(group);
  return group;
}

// ---------------------------------------------------------------- indoor agriculture
// "…the agricultural belt with its enclosed, transparent buildings" — rows of glass vaults,
// set radially, growing food hydroponically / aeroponically all year round.
function buildHydroponics(group, B, features, occupied) {
  const b = belt('hydroponics');
  const len = b.r1 - b.r0 - 24, rad = 8.5, pitch = 23;
  const rMid = (b.r0 + b.r1) / 2;
  const vault = new THREE.CylinderGeometry(rad, rad, len, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
  // remap UV so ribs run along the vault length
  const beds = new THREE.BoxGeometry(len - 4, 1.2, rad * 1.5).translate(0, 0.6, 0);
  const rib = new THREE.TorusGeometry(rad + 0.05, 0.28, 5, 16, Math.PI);
  const mats = [];
  for (let k = 0; k < SECTORS; k++) {
    const arc = SECTOR * rMid - 40;
    const n = Math.floor(arc / pitch);
    for (let i = 0; i < n; i++) {
      const a = radialAngle(k) + (20 + (i + 0.5) * (arc / n)) / rMid;
      mats.push(polarMatrix(rMid, a, 0, 0, 1, new THREE.Matrix4()));
    }
    const mid = sectorMid(k);
    features.push({ id: `hydro-${k}`, kind: 'hydroponics', name: 'Indoor Agriculture', pos: [Math.cos(mid) * rMid, 6, -Math.sin(mid) * rMid], radius: 90 });
  }
  const glass = glassMaterial({ color: 0xbfe9e4, opacity: 0.36, glow: 0.22, glowColor: 0xff5fd0 });
  const vm = new THREE.InstancedMesh(vault, glass, mats.length);
  const bm = new THREE.InstancedMesh(beds, solid(0x3f9a45, 0.9), mats.length);
  mats.forEach((m, i) => { vm.setMatrixAt(i, m); bm.setMatrixAt(i, m); });
  vm.renderOrder = 6; bm.receiveShadow = true;
  vm.computeBoundingSphere(); bm.computeBoundingSphere();
  group.add(bm, vm);
  // white ribs + end arches
  const ribs = [];
  const nr = 7;
  for (const m of mats) for (let j = 0; j <= nr; j++) ribs.push(m.clone().multiply(new THREE.Matrix4().makeTranslation(lerp(-len / 2, len / 2, j / nr), 0, 0)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)));
  const rm = new THREE.InstancedMesh(rib, shellMaterial(), ribs.length);
  ribs.forEach((m, i) => rm.setMatrixAt(i, m));
  rm.castShadow = true; rm.computeBoundingSphere();
  group.add(rm);
  // grow-light strip inside each vault, visible at night
  const strip = new THREE.InstancedMesh(new THREE.BoxGeometry(len - 6, 0.25, 0.5).translate(0, rad * 0.72, 0), glowMaterial(0xff62d6, 7), mats.length);
  mats.forEach((m, i) => strip.setMatrixAt(i, m));
  strip.computeBoundingSphere();
  group.add(strip);
  // service spine on both edges
  const shell = shellMaterial();
  for (let k = 0; k < SECTORS; k++) {
    const g = 16 / rMid;
    for (const r of [b.r0 + 7, b.r1 - 7]) B.add(arcSweepGeometry(r, radialAngle(k) + g, radialAngle(k + 1) - g, [[-3.2, 0], [-3.2, 4.4], [3.2, 4.4], [3.2, 0]]), shell);
  }
  occupied.push((r) => r > b.r0 - 4 && r < b.r1 + 4);
}

// ---------------------------------------------------------------- outdoor agriculture
function buildFields(group, B, features, occupied, updaters) {
  const b = belt('fields');
  const shell = shellMaterial();
  const steel = solid(COLORS.steel, 0.4, 0.7);
  // automated irrigation / harvesting gantries: light trusses that sweep each plot along the arc
  const span = 76;
  const gantry = new THREE.Group();
  const beams = [];
  const rng = makeRng(SEED + 31);
  const geo = (() => {
    const bt = new Batcher();
    bt.add(new THREE.BoxGeometry(span, 1.1, 1.6).translate(0, 6.2, 0), shell);
    for (let i = -3; i <= 3; i++) bt.add(new THREE.BoxGeometry(0.5, 6.2, 0.5).translate((i * span) / 6.2, 3.1, 0), shell);
    for (const s of [-1, 1]) bt.add(new THREE.BoxGeometry(2.4, 2.2, 4.6).translate((s * span) / 2, 1.1, 0), shell);
    const tmp = new THREE.Group(); bt.build(tmp);
    return tmp.children[0].geometry;
  })();
  for (let k = 0; k < SECTORS; k++) for (let band = 0; band < 3; band++) for (let strip = 0; strip < 6; strip += 2) {
    const r = b.r0 + 42 + band * 83.4;
    const a0 = radialAngle(k) + (strip + ((k + band) % 2)) * (SECTOR / 6) + 16 / r, a1 = a0 + SECTOR / 6 - 32 / r;
    beams.push({ r, a0, a1, phase: rng(), speed: rng.range(0.012, 0.024) });
  }
  const im = new THREE.InstancedMesh(geo, shell, beams.length);
  im.castShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false;
  group.add(im);
  updaters.push((dt) => {
    const t = shared.uTime.value;
    beams.forEach((g, i) => {
      const u = 0.5 + 0.5 * Math.sin((t * g.speed + g.phase) * TAU);
      im.setMatrixAt(i, polarMatrix(g.r, lerp(g.a0, g.a1, u), 0, 0, 1, M));
    });
    im.instanceMatrix.needsUpdate = true;
  });
  // crop-handling domes where the boulevards cross the belt
  for (let k = 0; k < SECTORS; k++) {
    for (const s of [-1, 1]) {
      const r = b.r0 + 128, a = radialAngle(k) + (s * 34) / r;
      const m = polarMatrix(r, a, 0, 0, 1, new THREE.Matrix4());
      B.add(latheShell(domeProfile(13, 9, 2.4), 10, 32), domeMaterial({ ribs: 16, rings: 4, bands: [[0.1, 0.28]], glass: COLORS.glassDeep }), m);
      for (let j = 0; j < 2; j++) B.add(new THREE.CapsuleGeometry(4.2, 9, 6, 16).translate(18 + j * 10.5, 8.6, 0), shell, m);
    }
    const mid = sectorMid(k);
    features.push({ id: `fields-${k}`, kind: 'fields', name: 'Outdoor Agriculture', pos: [Math.cos(mid) * 1125, 4, -Math.sin(mid) * 1125], radius: 150 });
  }
  occupied.push((r) => r > b.r0 - 2 && r < b.r1 + 2);
}

// ---------------------------------------------------------------- circular waterway
function buildWaterway(B, features) {
  const b = belt('canal');
  const shell = shellMaterial();
  for (const r of [b.r0 + 3, b.r1 - 3]) B.add(arcSweepGeometry(r, 0, TAU, [[-1.2, -0.4], [-1.2, 0.5], [1.2, 0.5], [1.2, -0.4]], { caps: false, seg: 240 }), shell);
  // small docks
  const paving = pavingMaterial(COLORS.path, { ring: 3, spokes: 900, tone: 0.03 });
  for (let k = 0; k < SECTORS; k++) {
    const a = sectorMid(k);
    B.add(arcSweepGeometry(b.r0 + 9, a - 0.02, a + 0.02, [[-6, -0.6], [-6, 0.45], [6, 0.45], [6, -0.6]]), paving);
    features.push({ id: `canal-${k}`, kind: 'canal', name: 'Circular Waterway', pos: [Math.cos(a) * 1277, 2, -Math.sin(a) * 1277], radius: 80 });
  }
}

// ---------------------------------------------------------------- recreation belt
function buildRecreation(B, features, occupied) {
  const b = belt('recreation');
  const rng = makeRng(SEED + 41);
  const green = solid(0x8fcf6a, 0.85), sandM = solid(0xe6d9a8, 0.95);
  const shell = shellMaterial(), court = solid(0x2f8f9a, 0.8), courtB = solid(0xc9683e, 0.8), path = pavingMaterial(COLORS.path, { ring: 3, spokes: 1200, tone: 0.03 });
  const spots = [];
  for (let k = 0; k < SECTORS; k++) {
    // winding trail: a sine-wave path through the belt
    const segs = 28;
    for (let i = 0; i < segs; i++) {
      const u0 = i / segs, u1 = (i + 1) / segs;
      const a0 = radialAngle(k) + 0.03 + u0 * (SECTOR - 0.06), a1 = radialAngle(k) + 0.03 + u1 * (SECTOR - 0.06);
      const r0 = 1418 + Math.sin(u0 * TAU * 2 + k) * 62, r1 = 1418 + Math.sin(u1 * TAU * 2 + k) * 62;
      const p0 = new THREE.Vector3(Math.cos(a0) * r0, 0, -Math.sin(a0) * r0), p1 = new THREE.Vector3(Math.cos(a1) * r1, 0, -Math.sin(a1) * r1);
      const len = p0.distanceTo(p1);
      const g = new THREE.BoxGeometry(len + 0.6, 0.2, 3.2);
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      mid.y = heightAt(mid.x, mid.z) + 0.3;
      g.rotateZ(Math.atan2(heightAt(p1.x, p1.z) - heightAt(p0.x, p0.z), len));
      g.rotateY(Math.atan2(-(p1.z - p0.z), p1.x - p0.x)).translate(mid.x, mid.y, mid.z);
      B.add(g, path);
    }
    // golf greens
    for (let i = 0; i < 5; i++) {
      const a = radialAngle(k) + rng.range(0.07, SECTOR - 0.07), r = rng.range(b.r0 + 40, b.r1 - 40);
      if (waterDepthAt(r, a) > -0.9) continue;
      const x = Math.cos(a) * r, z = -Math.sin(a) * r, y = heightAt(x, z);
      const s = rng.range(12, 20);
      B.add(new THREE.CylinderGeometry(s, s, 0.25, 28).scale(1.5, 1, 1).rotateY(rng.range(0, TAU)).translate(x, y + 0.2, z), green);
      B.add(new THREE.CylinderGeometry(s * 0.4, s * 0.4, 0.25, 16).translate(x + s * 1.3, y + 0.16, z + s * 0.6), sandM);
      B.add(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 5).translate(x, y + 1.7, z), shell);
      spots.push([x, z, s * 1.8]);
    }
    // courts + a sports pavilion by each boulevard
    for (const s of [-1, 1]) {
      const r = b.r0 + 62, a = radialAngle(k) + (s * 46) / r;
      const m = polarMatrix(r, a, 0, 0, 1, new THREE.Matrix4());
      for (let j = 0; j < 3; j++) B.add(new THREE.BoxGeometry(24, 0.2, 11).translate(j * 0 , 0.25, (j - 1) * 14), j % 2 ? courtB : court, m);
      B.add(latheShell(domeProfile(10, 5.5, 2.5), 8, 28).translate(22, 0, 0), domeMaterial({ ribs: 14, rings: 3, bands: [[0.06, 0.3]], glass: COLORS.glassDeep }), m);
      spots.push([Math.cos(a) * r, -Math.sin(a) * r, 34]);
    }
    const mid = sectorMid(k);
    features.push({ id: `recreation-${k}`, kind: 'recreation', name: 'Recreation Belt', pos: [Math.cos(mid) * 1418, 6, -Math.sin(mid) * 1418], radius: 130 });
  }
  occupied.push((r, a) => {
    if (r < b.r0 || r > b.r1) return false;
    const x = Math.cos(a) * r, z = -Math.sin(a) * r;
    for (const [sx, sz, rad] of spots) if ((x - sx) ** 2 + (z - sz) ** 2 < rad * rad) return true;
    return false;
  });
}

// ---------------------------------------------------------------- clean energy perimeter
// "Areas are set aside for renewable clean sources of energy such as wind generators, solar,
// heat concentrating systems, geothermal, photovoltaic and others."
function buildEnergy(group, B, features, occupied, updaters) {
  const b = belt('energy');
  const rMid = (b.r0 + b.r1) / 2;
  const shell = shellMaterial();
  const pv = solid(COLORS.pv, 0.22, 0.55);
  const mirror = solid(0xcfe3ee, 0.08, 1.0);
  const kinds = ['wind', 'photovoltaic', 'concentrator', 'geothermal'];
  const rotors = [];
  for (let k = 0; k < SECTORS; k++) {
    const kind = kinds[k % 4];
    const a0 = radialAngle(k) + 30 / rMid, a1 = radialAngle(k + 1) - 30 / rMid;
    const mid = sectorMid(k);
    if (kind === 'wind') {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = lerp(a0, a1, (i + 0.5) / n), r = rMid + (i % 2 ? 18 : -18);
        const H = 78;
        const m = polarMatrix(r, a, 0, 0, 1, new THREE.Matrix4());
        B.add(new THREE.CylinderGeometry(1.1, 2.6, H, 14).translate(0, H / 2, 0), shell, m);
        B.add(new THREE.CapsuleGeometry(2.2, 6, 6, 12).rotateZ(Math.PI / 2).translate(1.0, H, 0), shell, m);
        const hub = new THREE.Group();
        const blade = new THREE.CylinderGeometry(0.25, 1.5, 36, 6).scale(1, 1, 0.28).translate(0, 19, 0);
        const bt = new Batcher();
        for (let j = 0; j < 3; j++) bt.add(blade, shell, new THREE.Matrix4().makeRotationX((j * TAU) / 3));
        bt.add(new THREE.SphereGeometry(2.1, 12, 8).scale(1.4, 1, 1), shell);
        bt.build(hub);
        hub.position.set(Math.cos(a) * (r + 5.5), H, -Math.sin(a) * (r + 5.5));
        hub.rotation.y = a;
        hub.children[0].userData.spin = 0.6 + (i % 3) * 0.12;
        group.add(hub);
        rotors.push(hub.children[0]);
      }
    } else if (kind === 'photovoltaic') {
      // concentric rows of tracking panels
      for (let row = 0; row < 5; row++) {
        const r = b.r0 + 10 + row * 14;
        B.add(arcSweepGeometry(r, a0, a1, [[4.4, 1.2], [-4.4, 5.0], [-4.4, 4.7], [4.4, 0.9]], { seg: 48 }), pv);
        const n = 26;
        for (let i = 0; i <= n; i++) B.add(new THREE.CylinderGeometry(0.22, 0.3, 3, 6).translate(0, 1.5, 0), shell, polarMatrix(r, lerp(a0, a1, i / n), 0, 0, 1, M));
      }
    } else if (kind === 'concentrator') {
      // heat concentrating system: a receiver tower ringed by heliostats
      const tm = polarMatrix(rMid, mid, 0, 0, 1, new THREE.Matrix4());
      B.add(new THREE.CylinderGeometry(2.2, 5, 62, 16).translate(0, 31, 0), shell, tm);
      B.add(new THREE.CylinderGeometry(4.6, 4.6, 7, 20).translate(0, 65, 0), glowMaterial(0xfff0c0, 9, true), tm);
      for (let ring = 1; ring <= 3; ring++) for (let i = 0; i < 46; i++) {
        const a = lerp(a0, a1, (i + 0.5) / 46), r = rMid + (ring - 2) * 22;
        const dx = Math.cos(mid) * rMid - Math.cos(a) * r, dz = -Math.sin(mid) * rMid + Math.sin(a) * r;
        if (dx * dx + dz * dz < 20 * 20) continue;
        const yaw = Math.atan2(-dz, dx);
        const g = new THREE.BoxGeometry(0.3, 5.2, 6.2).rotateZ(-0.62).translate(0, 4, 0).rotateY(yaw).translate(Math.cos(a) * r, 0, -Math.sin(a) * r);
        B.add(g, mirror);
        B.add(new THREE.CylinderGeometry(0.2, 0.3, 3.6, 5).translate(Math.cos(a) * r, 1.8, -Math.sin(a) * r), shell);
      }
    } else {
      // geothermal station: grey domes, flared stacks and storage spheres
      const grey = solid(0xc4c9cc, 0.5, 0.1);
      for (let i = -2; i <= 2; i++) {
        const a = mid + (i * 62) / rMid;
        const m = polarMatrix(rMid, a, 0, 0, 1, new THREE.Matrix4());
        B.add(latheShell(domeProfile(17, 12, 2.3), 10, 36), grey, m);
        B.add(latheShell((t) => [3.2 + 2.8 * Math.pow(Math.abs(t - 0.3), 1.6), t * 26], 12, 20).translate(0, 9, 0), shell, m);
        B.add(new THREE.SphereGeometry(6.5, 20, 14).translate(22, 8, 16), shell, m);
        B.add(new THREE.CylinderGeometry(0.5, 0.5, 5, 6).translate(22, 2.5, 16), shell, m);
      }
      for (let row = 0; row < 2; row++) for (const [s0, s1] of [[a0, mid - 200 / rMid], [mid + 200 / rMid, a1]])
        B.add(arcSweepGeometry(b.r0 + 20 + row * 16, s0, s1, [[4.4, 1.2], [-4.4, 5.0], [-4.4, 4.7], [4.4, 0.9]], { seg: 24 }), pv);
    }
    const names = { wind: 'Wind Generators', photovoltaic: 'Photovoltaic Field', concentrator: 'Heat Concentrator', geothermal: 'Geothermal Station' };
    features.push({ id: `energy-${kind}-${k}`, kind: `energy-${kind}`, name: names[kind], pos: [Math.cos(mid) * rMid, 20, -Math.sin(mid) * rMid], radius: 150 });
  }
  updaters.push((dt, ctx) => { for (const r of rotors) r.rotation.x += dt * r.userData.spin; });
  occupied.push((r) => r > b.r0 - 4 && r < b.r1 + 6);
}
