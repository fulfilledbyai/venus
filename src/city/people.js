// People. From the air the city reads as a diagram; on foot it needs residents. A few hundred
// simple figures stroll the boulevard promenades, the ring paths, the airport apron and the
// deck of the sea city. They are scenery: counted nowhere in the model, and Fresco specified none.
import * as THREE from 'three';
import { TAU, makeRng } from '../engine/util.js';
import { solid } from './materials.js';
import { SEED, SECTORS, radialAngle, WORLD, AIRPORT } from './plan.js';

const CLOTHES = [0xf2efe8, 0xe8e2d2, 0x62b8ad, 0x2f6f86, 0xffb347, 0xe9806e, 0x34495e, 0x9cc7d9, 0xc9d8a2, 0xffffff];
const SKIN = [0xf1c9a5, 0xe0ac7e, 0xc68642, 0x8d5524, 0x6b4226, 0xffdbc0];

export function buildPeople(root, ground) {
  const rng = makeRng(SEED + 2017);
  const list = [];
  const speed = () => rng.range(1.05, 1.6) * rng.sign();
  for (let k = 0; k < SECTORS; k++) for (let i = 0; i < 24; i++) list.push({ kind: 'radial', a: radialAngle(k), off: rng.sign() * rng.range(6.4, 11.2), r: rng.range(140, 1515), v: speed() });
  for (const r of [300, 425, 505, 800, 900, 1246, 1309]) {
    const n = Math.round((TAU * r) / 75);
    for (let i = 0; i < n; i++) list.push({ kind: 'ring', cx: 0, cz: 0, y: 0.26, r: r + rng.range(-2.6, 2.6), a: rng() * TAU, v: speed() });
  }
  for (let i = 0; i < 26; i++) list.push({ kind: 'ring', cx: AIRPORT.x, cz: AIRPORT.z, y: AIRPORT.y + 0.36, r: rng.range(128, 180), a: rng() * TAU, v: speed() });
  for (let i = 0; i < 40; i++) list.push({ kind: 'ring', cx: WORLD.seaCity.x, cz: WORLD.seaCity.z, y: 7.08, r: rng() < 0.5 ? rng.range(122, 152) : rng.range(226, 290), a: rng() * TAU, v: speed() });
  for (const p of list) { p.s = rng.range(0.9, 1.08); p.ph = rng() * TAU; }

  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.2, 0.98, 4, 8).translate(0, 0.78, 0), solid(0xffffff, 0.8), list.length);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.125, 10, 8).translate(0, 1.6, 0), solid(0xffffff, 0.7), list.length);
  const c = new THREE.Color();
  list.forEach((p, i) => { body.setColorAt(i, c.set(rng.pick(CLOTHES))); head.setColorAt(i, c.set(rng.pick(SKIN))); });
  for (const m of [body, head]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = true; m.frustumCulled = false; root.add(m); }

  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler();
  function update(dt, time) {
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      let x, y, z, yaw;
      if (p.kind === 'radial') {
        p.r += p.v * dt;
        if (p.r > 1518 || p.r < 138) { p.v = -p.v; p.r += p.v * dt * 2; }
        const ca = Math.cos(p.a), sa = Math.sin(p.a);
        x = ca * p.r + sa * p.off; z = -sa * p.r + ca * p.off;
        y = ground.boulevardY(p.r);
        yaw = p.a + (p.v > 0 ? Math.PI / 2 : -Math.PI / 2);
      } else {
        p.a += (p.v / p.r) * dt;
        x = p.cx + Math.cos(p.a) * p.r; z = p.cz - Math.sin(p.a) * p.r; y = p.y;
        yaw = p.a + (p.v > 0 ? Math.PI : 0);
      }
      P.set(x, y + Math.abs(Math.sin(time * 5.2 + p.ph)) * 0.035, z);
      Q.setFromEuler(E.set(0, yaw, 0));
      M.compose(P, Q, S.setScalar(p.s));
      body.setMatrixAt(i, M); head.setMatrixAt(i, M);
    }
    body.instanceMatrix.needsUpdate = true; head.instanceMatrix.needsUpdate = true;
  }
  update(0, 0);
  return { count: list.length, update };
}
