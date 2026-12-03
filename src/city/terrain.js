// Ground: one polar-grid mesh whose rings line up exactly with the city's belts,
// so canals, lakes and belt edges stay crisp. Outside the city it becomes hills and a coast.
import * as THREE from 'three';
import { TAU, clamp, lerp, smooth, fbm, noise2 } from '../engine/util.js';
import {
  BELTS, CITY_R, FLAT_R, SEA_LEVEL, SECTOR, WORLD, waterDepthAt, beltAt, boulevardDistance, BOULEVARD, CORE, AIRPORT,
} from './plan.js';

/** Height of the natural landscape (before the city is graded flat). */
function wildHeight(x, z) {
  const d = Math.hypot(x, z);
  // rolling hills, higher to the north; a ridge far out to frame the horizon
  const n = fbm(x * 0.00042 + 11.3, z * 0.00042 + 4.1, 5);
  const ridge = Math.pow(fbm(x * 0.00016 + 40, z * 0.00016 + 9, 4), 2.2);
  let h = (n - 0.42) * 240 + ridge * 900 * smooth(3200, 8500, d) * smooth(1500, -3500, z);
  h = Math.max(h, 2 + n * 6);
  // coast: land falls into the sea to the south, with an irregular shoreline
  const shore = WORLD.coastZ + (fbm(x * 0.0007 + 3, 7.7, 4) - 0.5) * 1300 + Math.sin(x * 0.0011) * 240;
  const sea = smooth(-260, 420, z - shore);
  h = lerp(h, -38, sea);
  // river mouth: the circular waterway drains to the sea along the south boulevard
  return h;
}

export function heightAt(x, z) {
  const d = Math.hypot(x, z);
  const wild = wildHeight(x, z);
  const k = smooth(FLAT_R, FLAT_R + 900, d);
  let h = lerp(0, wild, k);
  // the airfield is graded level too
  const da = Math.hypot(x - AIRPORT.x, z - AIRPORT.z);
  if (da < AIRPORT.flatR + AIRPORT.blend) h = lerp(AIRPORT.y, h, smooth(AIRPORT.flatR, AIRPORT.flatR + AIRPORT.blend, da));
  if (d < FLAT_R) {
    const a = (Math.atan2(-z, x) + TAU) % TAU;
    const w = waterDepthAt(d, a);
    if (w > 0) h = lerp(0.0, -5.5, clamp(w));
    else if (d > 1305 && d < 1530) h += Math.max(0, fbm(x * 0.006, z * 0.006, 3) - 0.4) * 22 * smooth(-0.9, -1, w) * smooth(1305, 1360, d) * smooth(1530, 1480, d) * smooth(14, 40, boulevardDistance(d, a)); // gentle recreation hills
  }
  return h;
}

const C = (hex) => new THREE.Color(hex);
const PAL = {
  lawn: C('#5f9a48'), lawn2: C('#77ad52'), meadow: C('#86a850'), forest: C('#3f7a3c'),
  plaza: C('#e9e4d8'), sand: C('#dccfa2'), shoreDeep: C('#2c6a66'), soil: C('#8a6b47'),
  crop: [C('#7fb24a'), C('#b6c558'), C('#d9c56a'), C('#5f9e52'), C('#9fbf4f'), C('#c9b458')],
  rock: C('#8d8a80'), dry: C('#a7a56b'), seabed: C('#1d5560'),
};

function groundColor(x, z, h, out) {
  const d = Math.hypot(x, z);
  const a = (Math.atan2(-z, x) + TAU) % TAU;
  const n = fbm(x * 0.012, z * 0.012, 3);
  const n2 = noise2(x * 0.05, z * 0.05);
  if (d < FLAT_R) {
    const w = waterDepthAt(d, a);
    const b = beltAt(d + 0.01);
    let crop = 0;
    if (w > -0.35 && w <= 0.02 && d > 520) { out.copy(PAL.sand).lerp(PAL.lawn, clamp(-w * 3)); return 0; }
    if (w > 0.02) { out.copy(PAL.sand).lerp(PAL.shoreDeep, clamp(w * 1.6)); return 0; }
    const id = b ? b.id : 'edge';
    switch (id) {
      case 'core': out.copy(PAL.plaza); break;
      case 'civic': out.copy(PAL.lawn2).lerp(PAL.lawn, n); break;
      case 'research': out.copy(PAL.lawn).lerp(PAL.lawn2, n * 0.8); break;
      case 'culture': out.copy(PAL.lawn2).lerp(PAL.meadow, n2 * 0.5); break;
      case 'towers': out.copy(PAL.lawn2).lerp(PAL.lawn, n); break;
      case 'residential': out.copy(PAL.lawn).lerp(PAL.lawn2, n); break;
      case 'hydroponics': out.copy(PAL.plaza).lerp(PAL.lawn2, 0.45); break;
      case 'canal': out.copy(PAL.sand); break;
      case 'fields': out.copy(PAL.crop[0]); crop = 1; break;
      case 'recreation': out.copy(PAL.lawn2).lerp(PAL.forest, smooth(0.45, 0.62, fbm(x * 0.004 + 9, z * 0.004, 3))); break;
      case 'energy': out.copy(PAL.lawn2).lerp(PAL.meadow, 0.3 + n * 0.5); break;
      default: out.copy(PAL.meadow).lerp(PAL.forest, n * 0.6);
    }
    return crop;
  }
  // wild land
  const slopeRock = smooth(160, 420, h);
  out.copy(PAL.meadow).lerp(PAL.forest, smooth(0.38, 0.6, n)).lerp(PAL.dry, smooth(60, 200, h) * 0.5).lerp(PAL.rock, slopeRock * 0.8);
  const wh = d < FLAT_R + 900 ? wildHeight(x, z) : h;
  if (wh < 3.5) out.lerp(PAL.sand, smooth(3.5, 0.8, wh));
  if (h < SEA_LEVEL) out.copy(PAL.sand).lerp(PAL.seabed, smooth(SEA_LEVEL, SEA_LEVEL - 14, h));
  // mown grass on the airfield
  const da = Math.hypot(x - AIRPORT.x, z - AIRPORT.z);
  if (da < AIRPORT.flatR + AIRPORT.blend) out.lerp(new THREE.Color().copy(PAL.lawn2).lerp(PAL.meadow, 0.35 + n2 * 0.2), smooth(AIRPORT.flatR + AIRPORT.blend, AIRPORT.flatR - 100, da));
  const blend = smooth(FLAT_R, FLAT_R + 260, d);
  if (blend < 1) { const t = new THREE.Color().copy(PAL.meadow).lerp(PAL.forest, n * 0.6); out.lerpColors(t, out.clone(), blend); }
  return 0;
}

export function buildTerrain() {
  // radial sample positions: dense through the city, geometric growth beyond
  const radii = [0];
  let r = 0;
  while (r < FLAT_R + 60) { r += r < 120 ? 8 : r < 160 ? 2 : 5; radii.push(r); }
  let step = 8;
  while (r < 15000) { step *= 1.07; r += step; radii.push(r); }
  // make sure belt edges are exact sample rings
  for (const b of BELTS) for (const e of [b.r0, b.r1]) {
    let best = 0;
    for (let i = 1; i < radii.length; i++) if (Math.abs(radii[i] - e) < Math.abs(radii[best] - e)) best = i;
    if (best > 0) radii[best] = e;
  }
  const NA = 960; // angular resolution (2.2 m at r=345, 13 m at the perimeter)
  const NR = radii.length;
  const pos = new Float32Array(NR * NA * 3), col = new Float32Array(NR * NA * 3), crop = new Float32Array(NR * NA);
  const c = new THREE.Color();
  for (let j = 0; j < NR; j++) {
    for (let i = 0; i < NA; i++) {
      const a = (i / NA) * TAU;
      const x = Math.cos(a) * radii[j], z = -Math.sin(a) * radii[j];
      const h = heightAt(x, z);
      const o = (j * NA + i) * 3;
      pos[o] = x; pos[o + 1] = h; pos[o + 2] = z;
      crop[j * NA + i] = groundColor(x, z, h, c);
      col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
    }
  }
  const idx = new Uint32Array((NR - 1) * NA * 6);
  let p = 0;
  for (let j = 0; j < NR - 1; j++)
    for (let i = 0; i < NA; i++) {
      const i2 = (i + 1) % NA;
      const a = j * NA + i, b = j * NA + i2, cc = (j + 1) * NA + i, d = (j + 1) * NA + i2;
      idx[p++] = a; idx[p++] = cc; idx[p++] = b; idx[p++] = b; idx[p++] = cc; idx[p++] = d;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aCrop', new THREE.BufferAttribute(crop, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aCrop;\nvarying float vCrop;\nvarying vec3 vWPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrop = aCrop;\nvWPos = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying float vCrop; varying vec3 vWPos;
        float gh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(gh(i), gh(i+vec2(1,0)), f.x), mix(gh(i+vec2(0,1)), gh(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        {
          // fine breakup so lawns never look like flat paint
          float dist = length(vWPos - cameraPosition);
          float fine = gn(vWPos.xz * 0.9) * 0.5 + gn(vWPos.xz * 0.17) * 0.5;
          float amt = mix(0.16, 0.05, smoothstep(200.0, 2500.0, dist));
          diffuseColor.rgb *= 1.0 - amt + fine * amt * 2.0;
          // outdoor agriculture: plots, service lanes and furrows computed per pixel so they stay crisp
          if (vCrop > 0.5) {
            float rr = length(vWPos.xz);
            float aa = atan(-vWPos.z, vWPos.x); if (aa < 0.0) aa += 6.2831853;
            float sa = aa / (0.7853982 / 6.0), sr = (rr - 1000.0) / 83.34;
            float ks = floor(sa), kr = floor(sr);
            float pick = mod(ks * 7.0 + kr * 13.0 + ks * kr, 6.0);
            vec3 crop = pick < 0.5 ? vec3(0.42, 0.63, 0.25) : pick < 1.5 ? vec3(0.66, 0.72, 0.30) : pick < 2.5 ? vec3(0.80, 0.70, 0.36)
              : pick < 3.5 ? vec3(0.30, 0.55, 0.27) : pick < 4.5 ? vec3(0.55, 0.69, 0.27) : vec3(0.74, 0.62, 0.30);
            float period = 2.6 + pick * 0.5;
            float fw = fwidth(rr / period);
            float row = smoothstep(0.3, 0.7, abs(fract(rr / period) - 0.5) * 2.0);
            crop *= mix(1.0, mix(0.80, 1.08, row), 1.0 - smoothstep(0.3, 0.9, fw));
            // service lanes between plots (3 m wide)
            float da = abs(fract(sa) - 0.5) * 2.0, dr = abs(fract(sr) - 0.5) * 2.0;
            float laneA = smoothstep(1.0 - 4.0 / (0.1309 * rr) - fwidth(sa) * 2.0, 1.0 - 4.0 / (0.1309 * rr), da);
            float laneR = smoothstep(1.0 - 4.0 / 83.34 - fwidth(sr) * 2.0, 1.0 - 4.0 / 83.34, dr);
            crop = mix(crop, vec3(0.78, 0.75, 0.66), max(laneA, laneR));
            diffuseColor.rgb = crop * (0.94 + fine * 0.12);
          }
        }`);
  };
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  return mesh;
}
