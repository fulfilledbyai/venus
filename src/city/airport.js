// The airport. Fresco: "The central dome of this airport contains terminals, maintenance
// facilities, service centers, and hotels. The runways are arranged in a radial configuration,
// which allows airplanes to easily take off into the prevailing winds and to avoid dangerous
// crosswind landings." (Designing the Future, 2007). His model shows a scalloped, eight-pointed
// canopy on a round apron, with the runways leaving a ring taxiway at a slant. Sizes are ours.
import * as THREE from 'three';
import { TAU, latheShell, domeProfile, ringSectorGeometry, lerp, smooth, makeRng } from '../engine/util.js';
import { Batcher } from './batch.js';
import { COLORS, shellMaterial, domeMaterial, solid, glowMaterial, inject } from './materials.js';
import { AIRPORT, runway, SEED, SEA_LEVEL } from './plan.js';
import { heightAt } from './terrain.js';
import { Path, pathMatrix, ribbon, podMaterial } from './transit.js';

const A = AIRPORT;

/** Dome whose rim is drawn out into eight points that touch the ground, with an arch between each pair. */
function starCanopy(R, H, arch, steps = 30, segs = 192) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= steps; j++) {
    const t = j / steps, ang = (t * Math.PI) / 2;
    const cr = Math.pow(Math.cos(ang), 2 / 2.4), sr = Math.pow(Math.sin(ang), 2 / 2.4);
    const fade = Math.pow(1 - t, 1.5);
    for (let i = 0; i <= segs; i++) {
      const phi = (i / segs) * TAU;
      const s = Math.abs(Math.sin(4 * phi));            // 0 at the eight points, 1 mid-arch
      const rr = Math.max(R * (1 - 0.23 * Math.pow(s, 0.9) * fade) * cr, 0.001);
      const rim = arch * Math.pow(s, 0.8);
      pos.push(Math.cos(phi) * rr, rim * (1 - sr) + H * sr, -Math.sin(phi) * rr);
      uv.push(i / segs, t);
    }
  }
  const row = segs + 1;
  for (let j = 0; j < steps; j++) for (let i = 0; i < segs; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Runway surface: paint and lights are drawn in the shader from the slab's own UVs (u along, v across). */
function runwayMaterial(len, width) {
  const m = new THREE.MeshStandardMaterial({ color: 0x8d9296, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -12 });
  m.userData.uniforms = { uSize: { value: new THREE.Vector2(len, width) } };
  m.userData.key = `runway:${len}:${width}`;
  return inject(m, {
    fragHead: 'uniform vec2 uSize;',
    fragColor: /* glsl */ `
      vec3 rwLight = vec3(0.0);
      {
        float x = vUv2.x * uSize.x, z = (vUv2.y - 0.5) * uSize.y, az = abs(z), hw = uSize.y * 0.5;
        float aa = fwidth(z) * 1.2, far = 1.0 - smoothstep(2.5, 7.0, fwidth(x));
        float endz = min(x, uSize.x - x);
        float centre = (1.0 - smoothstep(0.9, 0.9 + aa, az)) * step(0.5, fract(x / 60.0)) * step(70.0, endz);
        float edge = smoothstep(hw - 3.4 - aa, hw - 3.4, az) * (1.0 - smoothstep(hw - 1.7, hw - 1.7 + aa, az));
        float keys = step(12.0, endz) * step(endz, 46.0) * step(0.5, fract(z / 3.6 + 0.25)) * step(az, hw - 4.5);
        float aim = step(300.0, endz) * step(endz, 348.0) * step(5.0, az) * step(az, 10.0);
        float paint = max(max(centre, edge), max(keys, aim)) * far;
        float slab = mh(floor(vec2(x / 7.5, z / 5.75)));
        diffuseColor.rgb = mix(diffuseColor.rgb * (0.93 + 0.07 * slab), vec3(0.94), paint * 0.88);
        // lights: white edges, warm centre line, green thresholds
        float de = length(vec2((fract(x / 30.0) - 0.5) * 30.0, az - (hw - 1.0)));
        float dc = length(vec2((fract(x / 15.0) - 0.5) * 15.0, z));
        float dt = length(vec2(endz - 4.0, (fract(z / 3.0) - 0.5) * 3.0));
        float rad = 0.55 + fwidth(x) * 0.9;
        rwLight = vec3(1.0, 0.97, 0.9) * (1.0 - smoothstep(rad * 0.5, rad, de))
          + vec3(1.0, 0.8, 0.5) * (1.0 - smoothstep(rad * 0.4, rad * 0.8, dc)) * step(40.0, endz) * 0.7
          + vec3(0.3, 1.0, 0.5) * (1.0 - smoothstep(rad * 0.5, rad, dt)) * step(az, hw - 2.0);
        vec3 nW = normalize(cross(dFdx(vWPos), dFdy(vWPos)));
        rwLight *= step(0.5, nW.y);
      }`,
    fragEmissive: 'totalEmissiveRadiance += rwLight * uNight * 7.0;',
  });
}

/** Apron paving: joints and stand markings laid out around the terminal, not around the city. */
function apronMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xdcd8cd, roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  m.userData.uniforms = { uC: { value: new THREE.Vector2(A.x, A.z) } };
  m.userData.key = 'apron';
  return inject(m, {
    fragHead: 'uniform vec2 uC;',
    fragColor: /* glsl */ `
      {
        vec2 d = vWPos.xz - uC; float rr = length(d), aa = atan(-d.y, d.x);
        float cr = rr / 12.0, ca = aa / 6.2831853 * 128.0;
        float wr = fwidth(cr) * 1.2, wa = fwidth(ca) * 1.2;
        float joint = max(smoothstep(0.93 - wr, 0.93 + wr, abs(fract(cr) - 0.5) * 2.0), smoothstep(0.95 - wa, 0.95 + wa, abs(fract(ca) - 0.5) * 2.0));
        float fade = 1.0 - smoothstep(0.25, 0.9, max(wr, wa));
        diffuseColor.rgb *= 1.0 - joint * 0.14 * fade - mod(floor(cr) + floor(ca), 2.0) * 0.035 * fade;
        // service road ring and one lead-in line per stand
        float w = fwidth(rr) * 1.2;
        float road = smoothstep(248.0 - w, 248.0, rr) * (1.0 - smoothstep(262.0, 262.0 + w, rr));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.64, 0.65), road * 0.8);
        float sa = aa / 6.2831853 * 8.0;
        float off = abs(abs(fract(sa) - 0.5) * 0.7853982 - 0.17) * rr;
        float lead = (1.0 - smoothstep(0.5, 0.5 + w, off)) * step(186.0, rr) * step(rr, 248.0);
        float stand = (1.0 - smoothstep(0.5, 0.5 + w, abs(rr - 232.0))) * step(off, 24.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.74, 0.22), max(lead, stand) * 0.85 * (1.0 - smoothstep(0.6, 1.6, w)));
      }`,
  });
}

/** Delta-wing airliner after the aircraft parked around the canopy in Fresco's model. Nose points to +Z. */
function deltaAircraft() {
  const B = new Batcher();
  const shell = shellMaterial(), dark = solid(0x12343c, 0.12, 0.2), grey = solid(COLORS.steel, 0.5, 0.4);
  const half = [[0, 21], [2.6, 15], [5.5, 6], [18.5, -15.5], [18.2, -18.5], [9, -16.2], [0, -17.5]];
  const sh = new THREE.Shape();
  sh.moveTo(half[0][0], half[0][1]);
  for (let i = 1; i < half.length; i++) sh.lineTo(half[i][0], half[i][1]);
  for (let i = half.length - 2; i > 0; i--) sh.lineTo(-half[i][0], half[i][1]);
  sh.closePath();
  const wing = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.9, bevelSegments: 2, curveSegments: 4 });
  B.add(wing.rotateX(Math.PI / 2).translate(0, 3.4, 0), shell);
  B.add(latheShell((t) => [3.0 * Math.pow(Math.sin(t * Math.PI), 0.62), (t - 0.5) * 49], 18, 20).rotateX(Math.PI / 2).scale(1, 0.82, 1).translate(0, 3.9, 2.5), shell);
  B.add(new THREE.SphereGeometry(2.5, 18, 10, 0, TAU, 0, Math.PI / 2).scale(0.82, 0.62, 2.6).translate(0, 5.05, 17.5), dark);
  for (const s of [-1, 1]) {
    const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(-7.5, 0); fin.lineTo(-9.2, 4.6); fin.lineTo(-7.4, 4.6); fin.closePath();
    B.add(new THREE.ExtrudeGeometry(fin, { depth: 0.35, bevelEnabled: false }).rotateY(-Math.PI / 2).rotateZ(s * -0.3).translate(s * 16.8, 3.6, -9.5), shell);
    B.add(new THREE.CylinderGeometry(0.28, 0.28, 3.2, 8).translate(s * 5.5, 1.6, -4), grey);
    B.add(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 12).rotateZ(Math.PI / 2).translate(s * 5.5, 0.75, -4), dark);
  }
  B.add(new THREE.CylinderGeometry(0.24, 0.24, 3.0, 8).translate(0, 1.5, 15), grey);
  B.add(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 12).rotateZ(Math.PI / 2).translate(0, 0.6, 15), dark);
  const g = new THREE.Group();
  B.build(g);
  return g;
}

export function buildAirport(root, features, updaters, transit) {
  const group = new THREE.Group(); group.name = 'airport';
  const B = new Batcher();
  const Y = A.y;
  const origin = new THREE.Matrix4().makeTranslation(A.x, Y, A.z);
  const add = (g, mat, m = null) => B.add(g, mat, m ? origin.clone().multiply(m) : origin);
  const rotY = (a) => new THREE.Matrix4().makeRotationY(a);
  const shell = shellMaterial();
  const off = (units) => ({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: units });
  const apron = apronMaterial(), taxi = solid(0xa4a8aa, 0.9, 0, off(-8));
  const rng = makeRng(SEED + 404);

  // ---------- terminal canopy ----------
  const R = A.canopyR, H = A.canopyH;
  add(starCanopy(R, H, 17), domeMaterial({ ribs: 64, rings: 10, bands: [[0, 0]], oculus: 0.085, glass: COLORS.glassDeep, line: 0.03 }));
  add(new THREE.CylinderGeometry(R * 0.7, R * 0.7, 15, 128, 1, true).translate(0, 7.5, 0), domeMaterial({ ribs: 96, rings: 2, bands: [[0.06, 0.94]], glass: COLORS.glassDeep, line: 0.045, glow: 1.3 }));
  add(new THREE.CylinderGeometry(R * 0.7 + 4, R * 0.7 + 4, 0.9, 128).translate(0, 15.4, 0), shell);
  for (let i = 0; i < 16; i++) add(new THREE.SphereGeometry(3.1, 14, 8, 0, TAU, 0, Math.PI / 2).translate(R * 0.34, H * 0.955, 0), domeMaterial({ ribs: 8, rings: 1, bands: [[0, 1]], glass: COLORS.glassDeep, glow: 2 }), rotY((i * TAU) / 16));
  add(new THREE.CylinderGeometry(0.3, 1.3, 30, 10).translate(0, H + 14, 0), solid(COLORS.steel, 0.35, 0.8));
  add(new THREE.SphereGeometry(1.3, 14, 10).translate(0, H + 29.6, 0), glowMaterial(0xff6a55, 6, true));

  // ---------- apron, ring taxiway, connectors ----------
  add(new THREE.CylinderGeometry(A.apronR, A.apronR + 1.5, 0.7, 160).translate(0, 0, 0), apron);
  add(ringSectorGeometry(A.ring[0], A.ring[1], 0, TAU, 0.5, 200), taxi);
  add(new THREE.TorusGeometry((A.ring[0] + A.ring[1]) / 2, 0.22, 5, 240).rotateX(Math.PI / 2).translate(0, 0.62, 0), glowMaterial(0x7fe8a0, 5));
  add(new THREE.TorusGeometry(A.apronR - 3, 0.25, 5, 200).rotateX(Math.PI / 2).translate(0, 0.55, 0), glowMaterial(0x8fc8ff, 5));
  for (let k = 0; k < A.runways; k++) {
    const a = ((k + 0.5) * TAU) / A.runways;
    add(new THREE.BoxGeometry(A.ring[0] - A.apronR + 14, 0.9, 30).translate((A.apronR + A.ring[0]) / 2, 0.02, 0), taxi, rotY(a));
  }

  // ---------- runways ----------
  const rw = runwayMaterial(A.runwayLen, A.runwayW);
  const station = domeMaterial({ ribs: 12, rings: 3, bands: [[0.12, 0.34]], glass: COLORS.glassDeep });
  for (let k = 0; k < A.runways; k++) {
    const r = runway(k);
    const m = new THREE.Matrix4().makeTranslation((r.sx + r.ex) / 2, Y, (r.sz + r.ez) / 2).multiply(rotY(r.heading));
    B.add(new THREE.BoxGeometry(A.runwayLen, 1.2, A.runwayW), rw, m);
    B.add(new THREE.BoxGeometry(A.runwayLen + 50, 0.7, A.runwayW + 22), taxi, m); // shoulders
    // emergency station at the far end of each runway
    const e = new THREE.Matrix4().makeTranslation(r.ex - r.dz * 58, Y, r.ez + r.dx * 58);
    B.add(latheShell(domeProfile(10, 6.5, 2.4), 10, 28), station, e);
    B.add(new THREE.CylinderGeometry(13, 13, 0.5, 28), apron, e);
    B.add(new THREE.SphereGeometry(0.7, 8, 6).translate(0, 7.4, 0), glowMaterial(0xff5a4a, 8, true), e);
  }

  // ---------- aircraft at the gates ----------
  const plane = deltaAircraft();
  for (let k = 0; k < A.runways; k++) for (const s of [-1, 1]) {
    if (rng() < 0.3) continue;
    const a = ((k + 0.5) * TAU) / A.runways + s * 0.17, r = 208;
    // nose in: local +Z points at the canopy
    const m = new THREE.Matrix4().makeTranslation(A.x + Math.cos(a) * r, Y + 0.35, A.z - Math.sin(a) * r).multiply(rotY(a - Math.PI / 2));
    for (const part of plane.children) B.add(part.geometry, part.material, m);
  }

  // ---------- aircraft in the air ----------
  // Everything flies into the wind: departures roll outward on the runway that best faces it,
  // arrivals land on the opposite runway, rolling in towards the terminal.
  const ix = Math.cos(A.windFrom), iz = -Math.sin(A.windFrom);
  let dep = 0, arr = 0, bd = -2, ba = 2;
  for (let k = 0; k < A.runways; k++) { const r = runway(k), d = r.dx * ix + r.dz * iz; if (d > bd) { bd = d; dep = k; } if (d < ba) { ba = d; arr = k; } }
  const mk = () => { const g = new THREE.Group(); for (const p of plane.children) { const mesh = new THREE.Mesh(p.geometry, p.material); mesh.castShadow = true; g.add(mesh); } const nav = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), glowMaterial(0xffffff, 14, true)); nav.position.set(0, 2.2, -16); g.add(nav); g.matrixAutoUpdate = false; g.frustumCulled = false; group.add(g); return g; };
  const flights = [{ g: mk(), kind: 'dep', t: 6, T: 84 }, { g: mk(), kind: 'arr', t: 30, T: 112 }];
  const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _f = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _b = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
  const pose = (g, x, y, z, dx, dz, pitch, scale) => {
    _f.set(dx * Math.cos(pitch), Math.sin(pitch), dz * Math.cos(pitch));
    _x.crossVectors(UP, _f).normalize(); _y.crossVectors(_f, _x);
    _q.setFromRotationMatrix(_b.makeBasis(_x, _y, _f));
    g.matrix.compose(_p.set(x, y, z), _q, _s.setScalar(Math.max(scale, 0.001)));
    g.matrixWorldNeedsUpdate = true;
  };
  updaters.push((dt) => {
    for (const f of flights) {
      f.t = (f.t + dt) % f.T;
      const t = f.t;
      if (f.kind === 'dep') {
        const r = runway(dep);
        let s, y = 0, pitch = 0;
        if (t < 4) s = 45;
        else if (t < 34) s = 45 + 1.1 * (t - 4) ** 2;
        else { const u = t - 34; s = 1035 + 66 * u + 0.35 * u * u; y = 11 * (u - 2.4 * (1 - Math.exp(-u / 2.4))); pitch = Math.atan2(11 * (1 - Math.exp(-u / 2.4)), 66 + 0.7 * u) + 0.05 * smooth(0, 3, u); }
        if (t > 31 && t < 34) pitch = 0.05 * smooth(31, 34, t);
        pose(f.g, r.sx + r.dx * s, A.y + 0.6 + y, r.sz + r.dz * s, r.dx, r.dz, pitch, smooth(0, 2, t) * smooth(f.T, f.T - 4, t));
      } else {
        // u runs from the far end of the runway (0) in towards the ring (runwayLen)
        const r = runway(arr), L = A.runwayLen, td = 52;
        let u, y = 0, pitch = 0.03;
        if (t < td) { u = 210 - 70 * (td - t); const hgt = (210 - u) * 0.056; y = hgt * smooth(0, 60, hgt) + 0; pitch = lerp(0.07, -0.03, smooth(40, 0, hgt)) + 0.05; }
        else { const v = t - td, tb = 24; u = v < tb ? 210 + 70 * v - 1.3 * v * v : 210 + 70 * tb - 1.3 * tb * tb + 7.6 * (v - tb); pitch = 0.05 * smooth(3, 0, v); }
        u = Math.min(u, L - 20);
        pose(f.g, r.ex - r.dx * u, A.y + 0.6 + y, r.ez - r.dz * u, -r.dx, -r.dz, pitch, smooth(0, 4, t) * smooth(f.T, f.T - 3, t));
      }
    }
  });

  // ---------- link to the city ----------
  // Fresco has passengers reach the airport "by underground conveyors". Ours is a maglev shuttle that
  // leaves the city under the east boulevard, crosses the open land on a viaduct and dives under the airfield.
  const cd = Math.hypot(A.x, A.z), ux = A.x / cd, uz = A.z / cd;
  const raw = [];
  for (let s = 1440; s <= cd - 1240; s += 10) raw.push([ux * s, uz * s, s]);
  const ys = raw.map(([x, z]) => Math.max(heightAt(x, z), SEA_LEVEL) + 14);
  const pts = raw.map(([x, z, s], i) => {
    let acc = 0, n = 0;
    for (let j = -12; j <= 12; j++) { const v = ys[i + j]; if (v !== undefined) { acc += v; n++; } }
    return new THREE.Vector3(x, lerp(-13, acc / n, smooth(1660, 1860, s) * smooth(1690, 1890, cd - s)), z);
  });
  const link = new Path(pts);
  const guide = solid(COLORS.guideway, 0.45, 0.1), dark = solid(COLORS.dark, 0.5, 0.3);
  const above = (s) => { link.at(s, _p); return _p.y > heightAt(_p.x, _p.z) + 1.5; };
  let s0 = null, s1 = null;
  for (let s = 0; s <= link.total; s += 5) if (above(s)) { if (s0 === null) s0 = s; s1 = s; }
  if (s0 !== null) {
    B.add(ribbon(link, [[-5.2, -1.6], [-6.2, -0.2], [6.2, -0.2], [5.2, -1.6]], s0, s1, 14), guide);
    for (const lx of [-2.6, 2.6]) B.add(ribbon(link, [[lx - 0.35, -0.2], [lx - 0.35, 0.25], [lx + 0.35, 0.25], [lx + 0.35, -0.2]], s0, s1, 14), dark);
    const pylon = latheShell((t) => [1.3 + 2.2 * Math.pow(t, 5) + 0.9 * Math.pow(1 - t, 3), t], 12, 12);
    for (let s = s0 + 30; s < s1; s += 60) {
      link.at(s, _p);
      const ground = heightAt(_p.x, _p.z), h = _p.y - 1.5 - ground;
      if (h > 3) B.add(pylon, shell, new THREE.Matrix4().compose(new THREE.Vector3(_p.x, ground, _p.z), new THREE.Quaternion(), new THREE.Vector3(1, h, 1)));
    }
    const M2 = new THREE.Matrix4();
    for (const [s, d] of [[s0, 18], [s1, -18]]) B.add(latheShell(domeProfile(13, 12, 2.2), 12, 32).scale(1, 1, 2.6), shell, pathMatrix(link, s - d, 0, -2, M2));
  }
  const carLen = 26, nCars = 4;
  const carGeo = new THREE.CapsuleGeometry(1.95, carLen - 5.2, 8, 18).rotateX(Math.PI / 2).scale(1, 0.92, 1);
  const cars = new THREE.InstancedMesh(carGeo, podMaterial([0.5, 0.74], 1.8), nCars);
  cars.instanceMatrix.setUsage(THREE.DynamicDrawUsage); cars.castShadow = true; cars.frustumCulled = false;
  group.add(cars);
  const M = new THREE.Matrix4();
  let clock = 0;
  updaters.push((dt) => {
    clock += dt;
    const ph = (clock / 46) * TAU, lo = nCars * carLen + 10, hi = link.total - 10;
    const s = lerp(lo, hi, 0.5 - 0.5 * Math.cos(ph)), fwd = Math.sin(ph) >= 0;
    for (let c = 0; c < nCars; c++) cars.setMatrixAt(c, pathMatrix(link, s - c * carLen, 0, 2.1, M, !fwd));
    cars.instanceMatrix.needsUpdate = true;
  });
  if (transit) transit.routes.airportLink = link;

  B.build(group);
  root.add(group);
  features.push({ id: 'airport', kind: 'airport', name: 'Airport', pos: [A.x, Y + 24, A.z], radius: A.apronR, view: { t: [A.x, 20, A.z], dist: 1500, az: 168, el: 20 } });
  return group;
}
