// Trees. Fresco's renderings are half architecture, half landscape: every house sits in its
// own garden and the city dissolves into parkland. Tens of thousands of instanced low-poly trees.
import * as THREE from 'three';
import { TAU, makeRng, fbm, noise2, clamp, smooth } from '../engine/util.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SECTORS, SECTOR, BELTS, beltAt, waterDepthAt, boulevardDistance, CITY_R, FLAT_R, SEED, SEA_LEVEL, CORE, CIVIC, sectorMid, LOOPS, AIRPORT, airportPavedDistance } from './plan.js';
import { heightAt } from './terrain.js';
import { shared } from './materials.js';

function colored(geo, hex, jitter = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const c = new THREE.Color(hex);
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    // darker underside gives each blob volume without extra lights
    const y = g.attributes.position.getY(i);
    const k = 1 + jitter * (Math.sin(i * 12.9898) * 0.5);
    col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.deleteAttribute('uv');
  return g;
}
function blob(r, x, y, z, sy = 1, detail = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 1 + 0.16 * Math.sin(p.getX(i) * 3.1 + p.getY(i) * 5.3 + p.getZ(i) * 4.7 + x);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * sy, p.getZ(i) * k);
  }
  const nrm = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i) / sy, p.getZ(i)) || 1; nrm.setXYZ(i, p.getX(i) / l, p.getY(i) / sy / l, p.getZ(i) / l); }
  g.translate(x, y, z);
  return g;
}
function shadeByHeight(g, lo, hi) {
  const p = g.attributes.position, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const k = 0.72 + 0.4 * clamp((p.getY(i) - lo) / (hi - lo));
    c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
  }
}

function treeGeometries() {
  const trunk = (h, r) => colored(new THREE.CylinderGeometry(r * 0.6, r, h, 5).translate(0, h / 2, 0), 0x6b5237);
  const out = {};
  { // broadleaf: three overlapping crowns
    const f = mergeGeometries([colored(blob(3.6, 0, 7.2, 0, 0.85), 0x5c9a48, 0.2), colored(blob(2.7, 2.2, 6.0, 0.8, 0.8, 0), 0x6aa650, 0.2), colored(blob(2.5, -1.6, 6.2, -1.6, 0.8, 0), 0x528f44, 0.2)]);
    shadeByHeight(f, 3.5, 10);
    out.broadleaf = mergeGeometries([trunk(5, 0.5), f]);
  }
  { // round ornamental
    const f = colored(blob(3.2, 0, 5.4, 0, 0.9), 0x74ad58, 0.2); shadeByHeight(f, 2.5, 8.5);
    out.round = mergeGeometries([trunk(3.2, 0.4), f]);
  }
  { // palm: Florida is where the real research centre stands
    const parts = [colored(new THREE.CylinderGeometry(0.22, 0.38, 9.5, 5).translate(0, 4.75, 0), 0x8a7354)];
    for (let i = 0; i < 7; i++) {
      const frond = new THREE.ConeGeometry(0.9, 5.6, 3).scale(1, 1, 0.16).rotateZ(-Math.PI / 2 - 0.42).translate(2.5, 8.9, 0).rotateY((i * TAU) / 7);
      parts.push(colored(frond, i % 2 ? 0x4e9a45 : 0x3f8a3d));
    }
    out.palm = mergeGeometries(parts);
  }
  { // cypress / conifer for accents and wild slopes
    const f = colored(new THREE.ConeGeometry(2.2, 10.5, 7).translate(0, 7.2, 0), 0x3d7446, 0.15); shadeByHeight(f, 2, 12);
    out.conifer = mergeGeometries([trunk(2.4, 0.35), f]);
  }
  { // distant woodland: one cheap crown, no trunk
    const f = colored(blob(4.2, 0, 5.2, 0, 1.15, 0), 0x528f44, 0.2); shadeByHeight(f, 1, 10);
    out.wild = f;
  }
  return out;
}

export function buildVegetation(root, occupied, extra = []) {
  const rng = makeRng(SEED + 77);
  const lists = { broadleaf: [], round: [], palm: [], conifer: [], wild: [] };
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const tint = new THREE.Color();
  const trunks = []; // [x, z, radius] of every tree a walker could bump into
  const put = (type, x, z, scale, y = null) => {
    p.set(x, y === null ? heightAt(x, z) - 0.15 : y, z);
    q.setFromEuler(e.set(0, rng() * TAU, 0));
    scale *= 0.8;
    if (type !== 'wild') trunks.push([x, z, (type === 'palm' ? 0.38 : 0.5) * scale]);
    s.set(scale, scale * rng.range(0.85, 1.2), scale);
    lists[type].push({ m: m.compose(p, q, s).clone(), c: tint.setHSL(0.28 + rng.range(-0.035, 0.03), 0, rng.range(0.82, 1.08)).clone() });
  };
  const free = (r, a, margin = -0.85) => waterDepthAt(r, a) < margin && boulevardDistance(r, a) > 15 && !occupied.some((f) => f(r, a));

  // --- inside the city: density per belt ---
  const density = { core: 0, civic: 0.0016, research: 0.0, culture: 0.0042, residential: 0.0085, towers: 0.0042, hydroponics: 0, fields: 0, canal: 0.004, recreation: 0.0052, energy: 0.0004 };
  for (const b of BELTS) {
    const d = density[b.id];
    if (!d) continue;
    const area = Math.PI * (b.r1 * b.r1 - b.r0 * b.r0);
    const n = Math.floor(area * d);
    for (let i = 0; i < n; i++) {
      const r = Math.sqrt(rng.range(b.r0 * b.r0, b.r1 * b.r1)), a = rng() * TAU;
      const x = Math.cos(a) * r, z = -Math.sin(a) * r;
      if (b.id === 'recreation' && fbm(x * 0.004 + 9, z * 0.004, 3) < 0.44 && rng() < 0.82) continue; // groves, not carpet
      if (b.id === 'canal' && waterDepthAt(r, a) > -0.5) continue;
      if (!free(r, a)) continue;
      if (b.id === 'civic') { // keep the lawns between the domes open; plant rings around each building
        let near = false;
        for (let k = 0; k < SECTORS; k++) { const dd = Math.hypot(x - Math.cos(sectorMid(k)) * CIVIC.r, z + Math.sin(sectorMid(k)) * CIVIC.r); if (dd < CIVIC.domeR + 16) near = true; }
        if (near) continue;
      }
      const roll = rng();
      const type = b.id === 'recreation' ? (roll < 0.5 ? 'broadleaf' : roll < 0.72 ? 'conifer' : roll < 0.9 ? 'round' : 'palm')
        : roll < 0.42 ? 'broadleaf' : roll < 0.68 ? 'round' : roll < 0.9 ? 'palm' : 'conifer';
      put(type, x, z, rng.range(0.75, 1.5));
    }
  }
  // --- formal planting: palms lining every boulevard, rings of trees on the promenades ---
  for (let k = 0; k < SECTORS; k++) {
    const a = k * SECTOR;
    for (let r = 150; r < 1520; r += 17) {
      const bb = beltAt(r);
      if (!bb || ['canal', 'hydroponics'].includes(bb.id)) continue;
      if (LOOPS.some((L) => Math.abs(L.r - r) < 12)) continue;
      for (const side of [-1, 1]) {
        const off = side * 15.5;
        const x = Math.cos(a) * r + Math.sin(a) * off, z = -Math.sin(a) * r + Math.cos(a) * off;
        put(bb.id === 'fields' || bb.id === 'energy' ? 'round' : 'palm', x, z, rng.range(0.9, 1.25), 0.1);
      }
    }
  }
  for (const [r, step, type] of [[139, 9, 'round'], [296, 13, 'round'], [432, 12, 'broadleaf'], [498, 13, 'palm'], [1241, 15, 'broadleaf'], [1312, 15, 'broadleaf']]) {
    const n = Math.floor((TAU * r) / step);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      if (boulevardDistance(r, a) < 17) continue;
      put(type, Math.cos(a) * r, -Math.sin(a) * r, rng.range(0.85, 1.2));
    }
  }
  // --- the wild land around the city ---
  const wildN = 52000;
  for (let i = 0; i < wildN; i++) {
    const r = Math.sqrt(rng.range(CITY_R * CITY_R, 6200 * 6200)), a = rng() * TAU;
    const x = Math.cos(a) * r, z = -Math.sin(a) * r;
    const h = heightAt(x, z);
    if (h < SEA_LEVEL + 2.2 || h > 330) continue;
    if (airportPavedDistance(x, z) < 130) continue; // keep the runways and their approaches clear
    const f = fbm(x * 0.0011 + 5, z * 0.0011 + 1, 4);
    const edge = smooth(CITY_R + 20, CITY_R + 260, r);
    if (f < 0.46 - edge * 0.06 + (1 - edge) * 0.25) continue;
    const roll = rng();
    put(r < CITY_R + 500 ? (roll < 0.6 ? 'broadleaf' : roll < 0.85 ? 'conifer' : 'palm') : (h > 120 && roll < 0.5 ? 'conifer' : 'wild'), x, z, rng.range(1.0, 2.1), h - 0.3);
  }
  for (const [x, y, z, type] of extra) {
    put(type || 'palm', x, z, rng.range(0.9, 1.3), y);
  }

  const geos = treeGeometries();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; varying float vR;')
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        {
          // gentle wind: sway grows with height, phase from the tree's world position
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float ph = ip.x * 0.05 + ip.z * 0.07;
          float w = smoothstep(2.0, 9.0, position.y);
          transformed.x += sin(uTime * 1.3 + ph) * 0.16 * w;
          transformed.z += cos(uTime * 1.1 + ph * 1.3) * 0.12 * w;
          vR = length(ip.xz);
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uBuild; varying float vR;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n if (vR > uBuild) discard;');
  };
  const group = new THREE.Group(); group.name = 'vegetation';
  let total = 0;
  for (const [type, list] of Object.entries(lists)) {
    const mesh = new THREE.InstancedMesh(geos[type], mat, list.length);
    list.forEach((t, i) => { mesh.setMatrixAt(i, t.m); mesh.setColorAt(i, t.c); });
    mesh.castShadow = type !== 'wild'; mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
    total += list.length;
  }
  group.userData.count = total;
  group.userData.trunks = trunks;
  root.add(group);
  return group;
}
