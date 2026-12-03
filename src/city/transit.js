// Movement. Inside the city nobody needs a car: transveyors run radially along the eight
// boulevards and circumferentially on three elevated loops. Between cities a maglev line dives
// under the perimeter to a station beneath the central dome. VTOL craft and boats fill the rest.
import * as THREE from 'three';
import { TAU, arcSweepGeometry, latheShell, domeProfile, lerp, smooth, clamp, makeRng } from '../engine/util.js';
import { Batcher, polarMatrix } from './batch.js';
import { COLORS, shellMaterial, domeMaterial, solid, glowMaterial, inject, shared, pavingMaterial } from './materials.js';
import { SECTORS, SECTOR, radialAngle, sectorMid, LOOPS, BOULEVARD, belt, SEED, SEA_LEVEL, WORLD, CORE } from './plan.js';
import { heightAt } from './terrain.js';

const M = new THREE.Matrix4(), M2 = new THREE.Matrix4();
const LOOP_Y = 9.2;

/** White cabin with a dark glazed band; interior glows at night. Long axis = local Z. */
export function podMaterial(band = [0.18, 0.72], halfH = 1.3) {
  const m = new THREE.MeshStandardMaterial({ color: COLORS.shell, roughness: 0.3, metalness: 0.05 });
  m.userData.uniforms = { uBand: { value: new THREE.Vector2(...band) }, uHalfH: { value: halfH } };
  m.userData.key = `pod:${band}:${halfH}`;
  return inject(m, {
    fragHead: 'uniform vec2 uBand; uniform float uHalfH;',
    fragColor: /* glsl */ `
      {
        float h = vOPos.y / uHalfH * 0.5 + 0.5;
        glassMask = smoothstep(uBand.x, uBand.x + 0.04, h) * (1.0 - smoothstep(uBand.y - 0.04, uBand.y, h));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.16, 0.20), glassMask);
        lit = glassMask;
      }`,
    fragEmissive: 'totalEmissiveRadiance += vec3(1.0, 0.86, 0.62) * lit * uNight * 1.8;',
  });
}

/** Polyline path with arc-length sampling. */
export class Path {
  constructor(points) {
    this.p = points; this.len = [0];
    for (let i = 1; i < points.length; i++) this.len.push(this.len[i - 1] + points[i].distanceTo(points[i - 1]));
    this.total = this.len[this.len.length - 1];
  }
  at(s, out = new THREE.Vector3(), tan = null) {
    s = clamp(s, 0, this.total - 1e-3);
    let lo = 0, hi = this.len.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (this.len[mid] <= s) lo = mid; else hi = mid; }
    const t = (s - this.len[lo]) / (this.len[hi] - this.len[lo] || 1);
    out.lerpVectors(this.p[lo], this.p[hi], t);
    if (tan) tan.subVectors(this.p[hi], this.p[lo]).normalize();
    return out;
  }
}
const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _mb = new THREE.Matrix4();
/** Orient local +Z along the path tangent, with optional lateral offset. */
export function pathMatrix(path, s, lateral = 0, lift = 0, out = M, reverse = false) {
  path.at(s, _p, _t);
  if (reverse) _t.negate();
  _x.crossVectors(_up, _t).normalize(); _y.crossVectors(_t, _x);
  _mb.makeBasis(_x, _y, _t);
  _q.setFromRotationMatrix(_mb);
  _p.addScaledVector(_x, reverse ? -lateral : lateral); _p.y += lift;
  return out.compose(_p, _q, _s);
}

export function ribbon(path, profile, s0 = 0, s1 = null, step = 12) {
  // sweep a closed (x, y) profile along the path
  s1 = s1 ?? path.total;
  const n = Math.max(2, Math.ceil((s1 - s0) / step)), m = profile.length;
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    path.at(lerp(s0, s1, i / n), _p, _t);
    _x.crossVectors(_up, _t).normalize(); _y.crossVectors(_t, _x);
    for (const [px, py] of profile) pos.push(_p.x + _x.x * px + _y.x * py, _p.y + _x.y * px + _y.y * py, _p.z + _x.z * px + _y.z * py);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
    const k2 = (k + 1) % m, a = i * m + k, b = i * m + k2, c = (i + 1) * m + k, d = (i + 1) * m + k2;
    idx.push(a, b, c, b, d, c);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g = g.toNonIndexed(); g.computeVertexNormals();
  return g;
}

export function buildTransit(root, features, occupied, updaters) {
  const group = new THREE.Group(); group.name = 'transit';
  const B = new Batcher();
  const shell = shellMaterial(), guide = solid(COLORS.guideway, 0.45, 0.1), dark = solid(COLORS.dark, 0.5, 0.3);
  const rng = makeRng(SEED + 55);
  const routes = { radials: [], loops: [], maglev: null };

  // ------------------------------------------------ elevated loops
  const pyl = [];
  for (const L of LOOPS) {
    B.add(arcSweepGeometry(L.r, 0, TAU, [[-1.5, LOOP_Y - 1.5], [-1.9, LOOP_Y - 0.5], [1.9, LOOP_Y - 0.5], [1.5, LOOP_Y - 1.5]], { caps: false, seg: Math.ceil(L.r / 3) }), guide);
    B.add(new THREE.TorusGeometry(L.r, 0.16, 5, Math.ceil(L.r / 2)).rotateX(Math.PI / 2).translate(0, LOOP_Y - 0.42, 0), glowMaterial(0x8fe3ff, 5));
    const n = Math.round((TAU * L.r) / 42);
    for (let i = 0; i < n; i++) pyl.push(polarMatrix(L.r, ((i + 0.5) / n) * TAU, 0, 0, 1, new THREE.Matrix4()));
    // a stop wherever a loop crosses a boulevard: a disc canopy on a stem, with stairs implied by the stem
    for (let k = 0; k < SECTORS; k++) {
      const m = polarMatrix(L.r, radialAngle(k), 0, 0, 1, new THREE.Matrix4());
      B.add(new THREE.CylinderGeometry(9.5, 8.5, 0.8, 32).translate(0, LOOP_Y - 0.9, 0), shell, m);
      B.add(latheShell(domeProfile(11.5, 2.4, 2.6), 6, 32).translate(0, LOOP_Y + 3.6, 0), shell, m);
      for (const s of [-1, 1]) B.add(new THREE.CylinderGeometry(0.9, 1.3, LOOP_Y + 3.6, 12).translate(0, (LOOP_Y + 3.6) / 2, s * 15.5), shell, m);
      B.add(new THREE.BoxGeometry(2.4, 0.5, 31).translate(0, LOOP_Y + 3.5, 0), shell, m);
    }
    routes.loops.push(L);
  }
  const pylMesh = new THREE.InstancedMesh(latheShell((t) => [0.75 + 1.3 * Math.pow(t, 3) + 0.5 * Math.pow(1 - t, 4), t * (LOOP_Y - 1.4)], 10, 10), shell, pyl.length);
  pyl.forEach((m, i) => pylMesh.setMatrixAt(i, m));
  pylMesh.castShadow = true; pylMesh.computeBoundingSphere();
  group.add(pylMesh);
  occupied.push((r) => LOOPS.some((L) => Math.abs(L.r - r) < 6.5));

  // ------------------------------------------------ transveyor cabins
  const podGeo = new THREE.CapsuleGeometry(1.3, 5.4, 8, 16).rotateX(Math.PI / 2).scale(1, 1, 1);
  const pods = [];
  for (const L of LOOPS) {
    const n = Math.round((TAU * L.r) / 170);
    for (let i = 0; i < n; i++) for (const dir of [-1, 1]) pods.push({ type: 'loop', r: L.r + dir * 0.0, a: (i / n) * TAU + (dir > 0 ? 0.3 : 0), w: (dir * 15) / L.r, y: LOOP_Y + 0.95, side: dir });
  }
  for (let k = 0; k < SECTORS; k++) for (const dir of [-1, 1]) for (let i = 0; i < 7; i++) pods.push({ type: 'radial', k, dir, u: (i + rng()) / 7, v: 13 + rng() * 2 });
  const podMesh = new THREE.InstancedMesh(podGeo, podMaterial(), pods.length);
  podMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); podMesh.castShadow = true; podMesh.frustumCulled = false;
  group.add(podMesh);
  const R0 = BOULEVARD.r0 + 6, R1 = BOULEVARD.r1 - 6;
  updaters.push((dt) => {
    for (let i = 0; i < pods.length; i++) {
      const p = pods[i];
      if (p.type === 'loop') {
        p.a += p.w * dt;
        polarMatrix(p.r + p.side * 0.95, p.a, p.y, 0, [0.78, 0.9, 1], M);
      } else {
        p.u = (p.u + (p.v * dt) / (R1 - R0)) % 1;
        const u = p.dir > 0 ? p.u : 1 - p.u;
        const r = lerp(R0, R1, u), a = radialAngle(p.k);
        // ride up and over the two bridges
        const c = belt('canal');
        const hump = (r0, r1, rise) => (r > r0 && r < r1 ? Math.sin(((r - r0) / (r1 - r0)) * Math.PI) * rise : 0);
        const y = 1.6 + hump(CORE.moat[0] - 4, CORE.moat[1] + 4, 2.4) + hump(c.r0 - 8, c.r1 + 8, 5.0);
        const off = p.dir * 2.4, ends = smooth(0, 0.02, p.u) * smooth(1, 0.98, p.u);
        M.makeRotationY(a + Math.PI / 2).setPosition(Math.cos(a) * r + Math.sin(a) * off, y, -Math.sin(a) * r + Math.cos(a) * off);
        M.scale(_s.set(ends, ends, ends)); _s.set(1, 1, 1);
      }
      podMesh.setMatrixAt(i, M);
    }
    podMesh.instanceMatrix.needsUpdate = true;
  });

  // ------------------------------------------------ intercity maglev
  const th = THREE.MathUtils.degToRad(112.5), dx = Math.cos(th), dz = -Math.sin(th);
  const ctl = [[-3500, -8200], [-2700, -6100], [-1900, -4300], [dx * 3000, dz * 3000], [dx * 2000, dz * 2000], [dx * 800, dz * 800], [0, 0],
    [-dx * 800, -dz * 800], [-dx * 2000, -dz * 2000], [1150, 3050], [WORLD.seaCity.x - 250, WORLD.seaCity.z - 330], [WORLD.seaCity.x + 80, WORLD.seaCity.z + 420], [2500, 6800], [3600, 9200]];
  const c2 = new THREE.CatmullRomCurve3(ctl.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', 0.5);
  const raw = c2.getSpacedPoints(1400);
  const ys = raw.map((p) => Math.max(heightAt(p.x, p.z), SEA_LEVEL) + 16);
  const pts = raw.map((p, i) => {
    let acc = 0, n = 0;
    for (let j = -14; j <= 14; j++) { const v = ys[i + j]; if (v !== undefined) { acc += v; n++; } }
    const r = Math.hypot(p.x, p.z);
    const y = lerp(-13, acc / n, smooth(1650, 1900, r));
    return new THREE.Vector3(p.x, y, p.z);
  });
  const mag = new Path(pts);
  routes.maglev = mag;
  // deck (only where it is above ground) + pylons
  const deck = [[-5.2, -1.6], [-6.2, -0.2], [6.2, -0.2], [5.2, -1.6]];
  let runStart = null;
  const above = (s) => { mag.at(s, _p); return _p.y > Math.max(heightAt(_p.x, _p.z), SEA_LEVEL) + 1.5; };
  const pylons = [];
  for (let s = 0; s <= mag.total; s += 20) {
    const up = above(s);
    if (up && runStart === null) runStart = s;
    if ((!up || s + 20 > mag.total) && runStart !== null) { B.add(ribbon(mag, deck, runStart, s, 14), guide); for (const lx of [-2.6, 2.6]) B.add(ribbon(mag, [[lx - 0.35, -0.2], [lx - 0.35, 0.25], [lx + 0.35, 0.25], [lx + 0.35, -0.2]], runStart, s, 14), dark); runStart = null; }
    if (up && Math.round(s / 20) % 3 === 0) {
      mag.at(s, _p);
      const ground = Math.max(heightAt(_p.x, _p.z), SEA_LEVEL - 14);
      const h = _p.y - 1.5 - ground;
      if (h > 3) pylons.push(new THREE.Matrix4().compose(new THREE.Vector3(_p.x, ground, _p.z), new THREE.Quaternion(), new THREE.Vector3(1, h, 1)));
    }
  }
  const mp = new THREE.InstancedMesh(latheShell((t) => [1.3 + 2.2 * Math.pow(t, 5) + 0.9 * Math.pow(1 - t, 3), t], 12, 12), shell, pylons.length);
  pylons.forEach((m, i) => mp.setMatrixAt(i, m));
  mp.castShadow = true; mp.computeBoundingSphere();
  group.add(mp);
  // tunnel portals where the line goes under the perimeter
  for (const sgn of [1, -1]) {
    let sPortal = 0;
    for (let s = 0; s < mag.total; s += 10) { mag.at(s, _p); const r = Math.hypot(_p.x, _p.z); if (r < 1900 && Math.sign(_p.x * dx + _p.z * dz) === sgn && !above(s)) { sPortal = s; if (sgn === 1) break; } }
    if (sgn === -1) { for (let s = mag.total; s > 0; s -= 10) { mag.at(s, _p); if (Math.hypot(_p.x, _p.z) < 1900 && !above(s)) { sPortal = s; break; } } }
    pathMatrix(mag, sPortal + (sgn === 1 ? -18 : 18), 0, -2, M2);
    B.add(latheShell(domeProfile(13, 12, 2.2), 12, 32).scale(1, 1, 2.6), shell, M2);
    mag.at(sPortal, _p);
    features.push({ id: `portal-${sgn}`, kind: 'maglev', name: 'Maglev Portal', pos: [_p.x, 10, _p.z], radius: 60 });
  }
  // trains
  const carLen = 26, nCars = 7;
  const carGeo = new THREE.CapsuleGeometry(1.95, carLen - 5.2, 8, 18).rotateX(Math.PI / 2).scale(1, 0.92, 1);
  const noseGeo = latheShell((t) => [1.95 * Math.sqrt(1 - t * t * 0.985), t * 15], 14, 18).rotateX(Math.PI / 2).scale(1, 0.92, 1);
  const trains = [{ s: 2000, dir: 1, v: 150 }, { s: mag.total - 900, dir: -1, v: 150 }, { s: mag.total * 0.5, dir: 1, v: 150 }];
  const carMesh = new THREE.InstancedMesh(carGeo, podMaterial([0.5, 0.74], 1.8), trains.length * nCars);
  const noseMesh = new THREE.InstancedMesh(noseGeo, podMaterial([0.5, 0.7], 1.8), trains.length * 2);
  for (const mm of [carMesh, noseMesh]) { mm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mm.castShadow = true; mm.frustumCulled = false; group.add(mm); }
  // the station under the dome: trains slow to a stop at the centre
  let sCentre = 0, best = 1e9;
  for (let s = 0; s < mag.total; s += 10) { mag.at(s, _p); const r = Math.hypot(_p.x, _p.z); if (r < best) { best = r; sCentre = s; } }
  updaters.push((dt) => {
    trains.forEach((t, ti) => {
      const d = Math.abs(t.s - sCentre);
      const speed = t.v * lerp(0.07, 1, smooth(40, 1500, d));
      t.s += t.dir * speed * dt;
      if (t.s > mag.total - 200) t.s = 200; if (t.s < 200) t.s = mag.total - 200;
      const lat = t.dir * 2.6;
      for (let c = 0; c < nCars; c++) carMesh.setMatrixAt(ti * nCars + c, pathMatrix(mag, t.s - t.dir * c * carLen, lat, 2.1, M, t.dir < 0));
      pathMatrix(mag, t.s + t.dir * (carLen / 2 - 2.6), lat, 2.1, M, t.dir < 0); noseMesh.setMatrixAt(ti * 2, M);
      pathMatrix(mag, t.s - t.dir * ((nCars - 0.5) * carLen - 2.6), lat, 2.1, M, t.dir > 0); noseMesh.setMatrixAt(ti * 2 + 1, M);
    });
    carMesh.instanceMatrix.needsUpdate = true; noseMesh.instanceMatrix.needsUpdate = true;
  });
  routes.trains = trains;

  // ------------------------------------------------ boats on the circular waterway
  const cr = (belt('canal').r0 + belt('canal').r1) / 2;
  const boatGeo = latheShell((t) => [1.9 * Math.sin(t * Math.PI) ** 0.6, (t - 0.5) * 11], 12, 12).rotateX(Math.PI / 2).scale(1, 0.55, 1);
  const boats = Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * TAU + rng() * 0.2, r: cr + rng.range(-12, 12), w: (rng.sign() * rng.range(3, 5)) / cr }));
  const boatMesh = new THREE.InstancedMesh(boatGeo, podMaterial([0.62, 0.9], 1.05), boats.length);
  boatMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); boatMesh.castShadow = true; boatMesh.frustumCulled = false;
  group.add(boatMesh);
  updaters.push((dt) => {
    boats.forEach((b, i) => { b.a += b.w * dt; boatMesh.setMatrixAt(i, polarMatrix(b.r, b.a, SEA_LEVEL + 0.35 + Math.sin(shared.uTime.value * 1.3 + i) * 0.06, b.w > 0 ? 0 : Math.PI, 1, M)); });
    boatMesh.instanceMatrix.needsUpdate = true;
  });

  // ------------------------------------------------ VTOL aircraft
  // Fresco's VTOL: a flat, wingless lifting body carried on ring-vortex air columns from three turbines in line.
  const vt = new Batcher();
  vt.add(latheShell((t) => [5.2 * Math.sin(t * Math.PI) ** 0.75, (t - 0.5) * 21], 16, 20).rotateX(Math.PI / 2).scale(1.25, 0.2, 1), shell);
  for (let i = -1; i <= 1; i++) vt.add(new THREE.TorusGeometry(2.3, 0.42, 8, 24).rotateX(Math.PI / 2).translate(0, 0.25, i * 5.6), dark);
  vt.add(new THREE.SphereGeometry(2.2, 16, 10, 0, TAU, 0, Math.PI / 2).scale(0.9, 0.55, 1.9).translate(0, 0.5, 5.2), solid(0x12343c, 0.1, 0.2));
  const vtTmp = new THREE.Group(); vt.build(vtTmp);
  const craft = [];
  const loopsAir = [
    [[0, 260, -2600], [1900, 320, -1500], [2600, 260, 600], [1900, 200, 3600], [WORLD.seaCity.x + 300, 130, WORLD.seaCity.z - 200], [200, 240, 3000], [-2300, 300, 1500], [-2700, 340, -900]],
    [[1500, 180, 0], [900, 210, 1400], [-700, 240, 1600], [-1700, 200, 200], [-900, 230, -1500], [800, 200, -1500]],
    [[-4200, 420, -3200], [-1200, 380, -2300], [1900, 300, -2600], [4800, 420, -3400], [5200, 520, -6000], [0, 600, -7500]],
  ];
  loopsAir.forEach((cps, li) => {
    const curve = new THREE.CatmullRomCurve3(cps.map((c) => new THREE.Vector3(...c)), true, 'catmullrom', 0.5);
    const path = new Path(curve.getSpacedPoints(400));
    for (let i = 0; i < (li === 1 ? 3 : 2); i++) {
      const g = new THREE.Group();
      for (const ch of vtTmp.children) { const mesh = new THREE.Mesh(ch.geometry, ch.material); mesh.castShadow = true; g.add(mesh); }
      const nav = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), glowMaterial(li % 2 ? 0xff5a4a : 0x6dff9a, 14, true)); nav.position.set(0, -0.9, -9); g.add(nav);
      g.matrixAutoUpdate = false; group.add(g);
      craft.push({ g, path, s: (i / 3) * path.total + li * 500, v: 62 + li * 14 });
    }
  });
  updaters.push((dt) => {
    for (const c of craft) {
      c.s = (c.s + c.v * dt) % c.path.total;
      pathMatrix(c.path, c.s, 0, 0, c.g.matrix);
      c.g.matrixWorldNeedsUpdate = true;
    }
  });
  routes.craft = craft;

  B.build(group);
  root.add(group);
  return { group, routes, pods, LOOP_Y };
}
