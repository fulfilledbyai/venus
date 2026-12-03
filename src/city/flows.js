// LENSES — the city read as a system. Each lens draws one of the flows Fresco designed the
// plan around (energy, water, food, movement, information) as animated lines over a muted city.
import * as THREE from 'three';
import { TAU, lerp } from '../engine/util.js';
import { SECTORS, SECTOR, radialAngle, sectorMid, LOOPS, belt, CIVIC, WORLD } from './plan.js';
import { shared } from './materials.js';
import { heightAt } from './terrain.js';

const vert = /* glsl */ `
attribute float aDist; attribute float aSide; attribute float aLen;
varying float vDist; varying float vSide; varying float vLen;
void main() { vDist = aDist; vSide = aSide; vLen = aLen; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const frag = /* glsl */ `
uniform vec3 uColor; uniform float uTime, uSpeed, uDash, uOpacity, uBase;
varying float vDist; varying float vSide; varying float vLen;
void main() {
  float f = fract(vDist / uDash - uTime * uSpeed);
  float pulse = pow(f, 5.0);                       // comet: bright head, fading tail, moving forward
  float edge = smoothstep(1.0, 0.25, abs(vSide));
  float ends = smoothstep(0.0, 14.0, vDist) * smoothstep(0.0, 14.0, vLen - vDist);
  float a = (uBase * 1.5 + pulse * 1.8) * edge * uOpacity * ends;
  gl_FragColor = vec4(uColor * a * (1.6 + pulse * 4.0), a);
}`;

class Ribbons {
  constructor() { this.pos = []; this.dist = []; this.side = []; this.len = []; this.idx = []; }
  /** pts: array of [x, y, z]; w: width in metres. Flow runs from first point to last. */
  line(pts, w = 4) {
    const n = pts.length; if (n < 2) return this;
    const base = this.pos.length / 3;
    let d = 0; const ds = [0];
    for (let i = 1; i < n; i++) { d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); ds.push(d); }
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[2] - a[2]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      for (const s of [-1, 1]) {
        this.pos.push(pts[i][0] - tz * s * w * 0.5, pts[i][1], pts[i][2] + tx * s * w * 0.5);
        this.dist.push(ds[i]); this.side.push(s); this.len.push(d);
      }
      if (i < n - 1) { const k = base + i * 2; this.idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    return this;
  }
  arc(r, a0, a1, y = 3, w = 4, step = 14) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * r) / step)), pts = [];
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([Math.cos(a) * r, y, -Math.sin(a) * r]); }
    return this.line(pts, w);
  }
  radial(a, r0, r1, y = 3, w = 4, off = 0) {
    const n = Math.max(2, Math.ceil(Math.abs(r1 - r0) / 40)), pts = [];
    for (let i = 0; i <= n; i++) { const r = lerp(r0, r1, i / n); pts.push([Math.cos(a) * r + Math.sin(a) * off, y, -Math.sin(a) * r + Math.cos(a) * off]); }
    return this.line(pts, w);
  }
  mesh(color, { speed = 0.35, dash = 120, base = 0.22 } = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('aDist', new THREE.Float32BufferAttribute(this.dist, 1));
    g.setAttribute('aSide', new THREE.Float32BufferAttribute(this.side, 1));
    g.setAttribute('aLen', new THREE.Float32BufferAttribute(this.len, 1));
    g.setIndex(this.idx);
    const m = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      side: THREE.DoubleSide, fog: false,
      uniforms: { uColor: { value: new THREE.Color(color) }, uTime: shared.uTime, uSpeed: { value: speed }, uDash: { value: dash }, uOpacity: { value: 0 }, uBase: { value: base } },
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false; mesh.renderOrder = 50;
    return mesh;
  }
}

export const LENS_COLORS = { energy: 0xffb23a, water: 0x38c6ff, food: 0x7dea52, movement: 0xdff3ff, cybernation: 0xc67bff };

export function buildFlows(root, transit) {
  const group = new THREE.Group(); group.name = 'lenses';
  const lenses = {};
  const add = (id, ...meshes) => { const g = new THREE.Group(); g.visible = false; meshes.forEach((m) => g.add(m)); group.add(g); lenses[id] = { group: g, meshes, opacity: 0 }; };
  const E = belt('energy'), C = belt('canal'), H = belt('hydroponics'), F = belt('fields'), T = belt('towers');
  const eMid = (E.r0 + E.r1) / 2, cMid = (C.r0 + C.r1) / 2;

  { // ENERGY: harvested on the perimeter, carried inward along every boulevard, shared out on the rings
    const main = new Ribbons(), dist = new Ribbons();
    for (let k = 0; k < SECTORS; k++) {
      main.arc(eMid, sectorMid(k), radialAngle(k), 4, 7); main.arc(eMid, sectorMid(k), radialAngle(k + 1), 4, 7);
      main.radial(radialAngle(k), eMid, 110, 4, 6, 7);
      for (const r of [850, 506, 301]) { dist.arc(r, radialAngle(k), sectorMid(k), 4, 3.2); dist.arc(r, radialAngle(k + 1), sectorMid(k), 4, 3.2); }
    }
    add('energy', main.mesh(LENS_COLORS.energy, { speed: 0.5, dash: 150 }), dist.mesh(0xffd88a, { speed: 0.4, dash: 70, base: 0.16 }));
  }
  { // WATER: the waterway feeds irrigation inward; used water returns outward to be filtered by the planted canal
    const ring = new Ribbons(), irr = new Ribbons(), ret = new Ribbons();
    for (let i = 0; i < 16; i++) ring.arc(cMid, (i * TAU) / 16, ((i + 1) * TAU) / 16, 1.5, 16);
    for (let k = 0; k < SECTORS; k++) {
      for (let j = 1; j <= 5; j++) irr.radial(radialAngle(k) + (j * SECTOR) / 6, C.r0, H.r0 + 6, 3, 3.2);
      irr.arc(T.r1 - 6, sectorMid(k), radialAngle(k) + 0.03, 3, 3); irr.arc(T.r1 - 6, sectorMid(k), radialAngle(k + 1) - 0.03, 3, 3);
      irr.radial(sectorMid(k), H.r0, 560, 3, 3);
      ret.radial(radialAngle(k), 150, C.r0, 2.4, 3.4, -8);
    }
    add('water', ring.mesh(LENS_COLORS.water, { speed: 0.12, dash: 260, base: 0.3 }), irr.mesh(0x7fe0ff, { speed: 0.4, dash: 80 }), ret.mesh(0x4f8dff, { speed: 0.3, dash: 110, base: 0.14 }));
  }
  { // FOOD: grown in the two agricultural belts, gathered on the belt edge, sent in to dining and the access centres
    const grow = new Ribbons(), haul = new Ribbons();
    for (let k = 0; k < SECTORS; k++) {
      for (const r of [1042, 1125, 1208]) { grow.arc(r, sectorMid(k), radialAngle(k) + 0.02, 3, 4); grow.arc(r, sectorMid(k), radialAngle(k + 1) - 0.02, 3, 4); }
      grow.arc((H.r0 + H.r1) / 2, sectorMid(k), radialAngle(k) + 0.02, 12, 5); grow.arc((H.r0 + H.r1) / 2, sectorMid(k), radialAngle(k + 1) - 0.02, 12, 5);
      haul.radial(radialAngle(k), F.r1 - 10, 150, 4, 5, 8);
      haul.arc(465, radialAngle(k), sectorMid(k), 4, 3.4); haul.arc(465, radialAngle(k + 1), sectorMid(k), 4, 3.4);
      haul.arc(CIVIC.r, radialAngle(k), sectorMid(k) - 0.2, 4, 3.4); haul.arc(CIVIC.r, radialAngle(k + 1), sectorMid(k) + 0.2, 4, 3.4);
    }
    add('food', grow.mesh(LENS_COLORS.food, { speed: 0.25, dash: 90, base: 0.2 }), haul.mesh(0xc8ff7a, { speed: 0.45, dash: 130 }));
  }
  { // MOVEMENT: radial + circumferential transveyors, and the maglev beneath the city
    const tv = new Ribbons(), mg = new Ribbons();
    for (const L of LOOPS) for (let i = 0; i < 16; i++) tv.arc(L.r, (i * TAU) / 16, ((i + 1) * TAU) / 16, 12, 5);
    for (let k = 0; k < SECTORS; k++) { tv.radial(radialAngle(k), 132, 1525, 4, 4, 2.6); tv.radial(radialAngle(k), 1525, 132, 4, 4, -2.6); }
    const p = transit.routes.maglev, pts = [], v = new THREE.Vector3();
    for (let s = 0; s <= p.total; s += 30) { p.at(s, v); pts.push([v.x, Math.max(v.y, 2) + 3, v.z]); }
    mg.line(pts, 12); mg.line(pts.slice().reverse(), 5);
    const al = transit.routes.airportLink;
    if (al) { const ap = []; for (let s = 0; s <= al.total; s += 30) { al.at(s, v); ap.push([v.x, Math.max(v.y, 2) + 3, v.z]); } mg.line(ap, 9); mg.line(ap.slice().reverse(), 4); }
    add('movement', tv.mesh(LENS_COLORS.movement, { speed: 0.6, dash: 110, base: 0.2 }), mg.mesh(0x9fd0ff, { speed: 1.4, dash: 420, base: 0.2 }));
  }
  { // CYBERNATION: sensors everywhere report inward; the core balances production and distribution
    const inw = new Ribbons(), rings = new Ribbons();
    for (let i = 0; i < 48; i++) { const a = (i * TAU) / 48; inw.radial(a, i % 3 === 0 ? 1600 : i % 3 === 1 ? 1250 : 900, 90, 5, i % 6 === 0 ? 3.4 : 2.2); }
    for (const b of [301, 506, 902, 1250, 1570]) for (let i = 0; i < 8; i++) rings.arc(b, (i * TAU) / 8, ((i + 1) * TAU) / 8, 5, 2.2);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 9, 520, 24, 1, true).translate(0, 320, 0), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      uniforms: { uTime: shared.uTime, uOpacity: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uTime, uOpacity; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 2.0) * (0.55 + 0.45 * sin(vUv.y * 40.0 - uTime * 5.0)); gl_FragColor = vec4(vec3(0.78, 0.48, 1.0) * a * 2.2 * uOpacity, a * uOpacity); }',
    }));
    beam.renderOrder = 51;
    add('cybernation', inw.mesh(LENS_COLORS.cybernation, { speed: 0.55, dash: 160, base: 0.14 }), rings.mesh(0x8f9bff, { speed: 0.18, dash: 200, base: 0.2 }), beam);
  }

  let active = null;
  root.add(group);
  return {
    group, lenses,
    get active() { return active; },
    set(id) { active = id && lenses[id] ? id : null; },
    update(dt) {
      let any = 0;
      for (const [id, L] of Object.entries(lenses)) {
        const target = id === active ? 1 : 0;
        L.opacity += (target - L.opacity) * Math.min(1, dt * 4);
        L.group.visible = L.opacity > 0.01;
        for (const m of L.meshes) m.material.uniforms.uOpacity.value = L.opacity;
        any = Math.max(any, L.opacity);
      }
      return any; // 0..1 how strongly a lens is showing (drives the muted city grade)
    },
  };
}
