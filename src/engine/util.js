// Small math + random helpers shared across the project.
import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Deterministic PRNG (mulberry32). The whole city is generated from one seed. */
export function makeRng(seed = 1) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.int = (lo, hi) => Math.floor(r.range(lo, hi + 1));
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.sign = () => (r() < 0.5 ? -1 : 1);
  return r;
}

/** Cheap 2D value noise + fbm, used for terrain and vegetation scatter. */
function hash2(x, y) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
export function fbm(x, y, oct = 5) {
  let s = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += amp * noise2(x * f, y * f); f *= 2.03; amp *= 0.5; }
  return s;
}

/** Polar helpers. Angle 0 points to +X, increasing counter-clockwise seen from above (towards -Z). */
export const polar = (r, a, y = 0, out = new THREE.Vector3()) => out.set(Math.cos(a) * r, y, -Math.sin(a) * r);
export const toPolar = (x, z) => ({ r: Math.hypot(x, z), a: (Math.atan2(-z, x) + TAU) % TAU });

/**
 * Flat annular sector (ring slice) in the XZ plane, facing up.
 * UV: u = angle fraction, v = radial fraction.
 */
export function ringSectorGeometry(r0, r1, a0, a1, y = 0, segA = 0, segR = 1) {
  const span = a1 - a0;
  const na = segA || Math.max(2, Math.ceil((span / TAU) * 160));
  const pos = [], uv = [], idx = [], nor = [];
  for (let j = 0; j <= segR; j++) {
    const r = lerp(r0, r1, j / segR);
    for (let i = 0; i <= na; i++) {
      const a = a0 + (span * i) / na;
      pos.push(Math.cos(a) * r, y, -Math.sin(a) * r);
      nor.push(0, 1, 0);
      uv.push(i / na, j / segR);
    }
  }
  const row = na + 1;
  for (let j = 0; j < segR; j++)
    for (let i = 0; i < na; i++) {
      const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/**
 * Extrude a 2D profile (array of [radialOffset, height]) along a circular arc.
 * Produces curved bars: terraced apartment crescents, greenhouse vaults, guideway beams.
 * profile is a closed or open polyline in (dr, y); it is swept from a0 to a1 at radius R.
 */
export function arcSweepGeometry(R, a0, a1, profile, { closed = true, caps = true, seg = 0, uvNorm = false } = {}) {
  if (closed) {
    // outward-facing normals need a counter-clockwise profile in the (dr, y) plane
    let area = 0;
    for (let k = 0; k < profile.length; k++) { const p = profile[k], q = profile[(k + 1) % profile.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) profile = profile.slice().reverse();
  }
  const span = a1 - a0;
  const n = seg || Math.max(2, Math.ceil((Math.abs(span) * R) / 14));
  const m = profile.length;
  const pos = [], idx = [], uv = [];
  let plen = [0];
  for (let k = 1; k < m; k++) plen.push(plen[k - 1] + Math.hypot(profile[k][0] - profile[k - 1][0], profile[k][1] - profile[k - 1][1]));
  for (let i = 0; i <= n; i++) {
    const a = a0 + (span * i) / n;
    const c = Math.cos(a), s = -Math.sin(a);
    for (let k = 0; k < m; k++) {
      const r = R + profile[k][0];
      pos.push(c * r, profile[k][1], s * r);
      if (uvNorm) uv.push(i / n, plen[k] / (plen[m - 1] || 1)); else uv.push((Math.abs(span) * R * i) / n, plen[k]);
    }
  }
  const kmax = closed ? m : m - 1;
  for (let i = 0; i < n; i++)
    for (let k = 0; k < kmax; k++) {
      const k2 = (k + 1) % m;
      const a = i * m + k, b = i * m + k2, c = (i + 1) * m + k, d = (i + 1) * m + k2;
      idx.push(a, c, b, b, c, d);
    }
  if (caps && closed) {
    // fan caps (profile assumed roughly convex / star-shaped around its centroid)
    for (const end of [0, n]) {
      let cx = 0, cy = 0;
      for (const p of profile) { cx += p[0]; cy += p[1]; }
      cx /= m; cy /= m;
      const a = a0 + (span * end) / n;
      const base = pos.length / 3;
      pos.push(Math.cos(a) * (R + cx), cy, -Math.sin(a) * (R + cx));
      uv.push(0, 0);
      for (let k = 0; k < m; k++) {
        const k2 = (k + 1) % m;
        if (end === 0) idx.push(base, end * m + k, end * m + k2);
        else idx.push(base, end * m + k2, end * m + k);
      }
    }
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g = g.toNonIndexed(); // flat shading across profile edges reads as crisp architectural creases
  g.computeVertexNormals();
  return g;
}

/** Dome / shell of revolution from a profile function. f(t) -> [radius, height], t in 0..1 (rim to apex). */
export function latheShell(f, steps = 28, segments = 64, phiStart = 0, phiLength = TAU) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const [r, y] = f(i / steps);
    pts.push(new THREE.Vector2(Math.max(r, 0.0001), y));
  }
  return new THREE.LatheGeometry(pts, segments, phiStart, phiLength);
}

/** Superellipse-ish dome profile: flat = 1 hemisphere; < 1 shallower saucer. */
export const domeProfile = (R, H, power = 2) => (t) => {
  const ang = (t * Math.PI) / 2;
  return [R * Math.pow(Math.cos(ang), 2 / power), H * Math.pow(Math.sin(ang), 2 / power)];
};

export function disposeObject(o) {
  o.traverse((c) => {
    if (c.geometry) c.geometry.dispose();
  });
}
