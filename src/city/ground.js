// What a person on foot can stand on. The walking camera asks two questions of this file:
// "how high is the ground here?" (null where there is none: water, lagoon, sea) and
// "is something solid in the way?". Buildings are approximated by circles and ring segments,
// which is exact enough for shells of revolution.
import { TAU } from '../engine/util.js';
import {
  FLAT_R, SEA_LEVEL, SECTOR, SECTORS, CORE, CIVIC, BOULEVARD, WORLD, AIRPORT, belt, sectorMid,
  waterDepthAt, boulevardDistance, airportPavedDistance,
} from './plan.js';
import { heightAt } from './terrain.js';

const RESEARCH = [{ r: 326, w: 20 }, { r: 365, w: 22 }, { r: 404, w: 24 }]; // as built in districts.js
const SEA_DECK = 7.05;

export function createGround({ houses = [], features = [], trunks = [] }) {
  const canal = belt('canal');
  const hump = (r, r0, r1, rise) => (r > r0 && r < r1 ? Math.sin(((r - r0) / (r1 - r0)) * Math.PI) * rise : 0);

  /** Height of a boulevard's deck at radius r, including the two bridges. */
  const boulevardY = (r) => 0.32 + hump(r, CORE.moat[0] - 4, CORE.moat[1] + 4, 2.4) + hump(r, canal.r0 - 8, canal.r1 + 8, 5.0);

  /** Walkable height at (x, z), or null where a walker cannot go. */
  function heightUnder(x, z) {
    // the city in the sea: ring deck, four bridges, central island
    const sx = x - WORLD.seaCity.x, sz = z - WORLD.seaCity.z, sd = Math.hypot(sx, sz);
    if (sd < 300) {
      if (sd >= 113 || sd <= 71) return SEA_DECK;
      const a = (Math.atan2(-sz, sx) + TAU) % TAU;
      const off = (a - TAU / 8 + TAU) % (TAU / 4);
      const near = Math.min(off, TAU / 4 - off) * sd;
      return near < 5.5 ? SEA_DECK - 0.4 : null;
    }
    const d = Math.hypot(x, z);
    if (d < FLAT_R) {
      const a = (Math.atan2(-z, x) + TAU) % TAU;
      const R = CORE.domeR;
      if (d < CORE.plazaR) return d < R + 19 ? 1.5 : d < R + 22.5 ? 1.0 : d < R + 26 ? 0.5 : 0.3;
      // boulevards carry you over the moat and the waterway
      if (d < BOULEVARD.r1 && boulevardDistance(d, a) < BOULEVARD.width / 2 + 0.8) {
        return boulevardY(d);
      }
      if (waterDepthAt(d, a) > -0.12) return null;
      return heightAt(x, z) + 0.05;
    }
    const h = heightAt(x, z);
    if (h < SEA_LEVEL + 0.5) return null;
    const ad = Math.hypot(x - AIRPORT.x, z - AIRPORT.z);
    if (ad < AIRPORT.apronR) return AIRPORT.y + 0.36;
    if (ad < AIRPORT.flatR && airportPavedDistance(x, z) < 0) return AIRPORT.y + 0.6;
    return h + 0.05;
  }

  // solid things, as circles [x, z, radius]
  const circles = [[0, 0, CORE.domeR + 2.5]];
  for (let k = 0; k < SECTORS; k++) {
    const a = sectorMid(k);
    circles.push([Math.cos(a) * CIVIC.r, -Math.sin(a) * CIVIC.r, CIVIC.domeR * 0.9]);
    circles.push([Math.cos(a) * 850, -Math.sin(a) * 850, 6.5]); // pod tower trunk
  }
  for (const f of features) if (f.kind === 'tower') circles.push([f.pos[0], f.pos[2], 60.5]);
  for (const [r, a, s] of houses) circles.push([Math.cos(a) * r, -Math.sin(a) * r, 0.74 * s]); // s is the patio radius; the shell is ~3/4 of it
  circles.push([AIRPORT.x, AIRPORT.z, AIRPORT.canopyR * 0.7 + 1]);
  circles.push([WORLD.seaCity.x, WORLD.seaCity.z, 61]);

  // tree trunks, bucketed on an 8 m grid
  const CELL = 8, grid = new Map();
  for (const t of trunks) {
    const key = `${Math.floor(t[0] / CELL)},${Math.floor(t[1] / CELL)}`;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(t);
  }

  /** Pushes (x, z) out of any building or tree it has entered. Returns the corrected point. */
  function resolve(x, z, pad = 0.8) {
    for (let pass = 0; pass < 2; pass++) {
      const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL);
      for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
        const cell = grid.get(`${i},${j}`); if (!cell) continue;
        for (const t of cell) {
          const dx = x - t[0], dz = z - t[1], rr = t[2] + 0.35, d = Math.hypot(dx, dz);
          if (d < rr) { const k = rr / (d || 1); x = t[0] + (dx || 1) * k; z = t[1] + dz * k; }
        }
      }
      for (const c of circles) {
        const dx = x - c[0], dz = z - c[1], rr = c[2] + pad;
        if (Math.abs(dx) > rr || Math.abs(dz) > rr) continue;
        const d = Math.hypot(dx, dz);
        if (d < rr) { const k = rr / (d || 1); x = c[0] + (dx || 1) * k; z = c[1] + dz * k; }
      }
      // research rings: curved bars with a gap at every boulevard (and a garden gate in the middle ring)
      const d = Math.hypot(x, z);
      if (d > 310 && d < 420) {
        const a = (Math.atan2(-z, x) + TAU) % TAU;
        RESEARCH.forEach((ring, i) => {
          const half = ring.w / 2 + pad;
          if (Math.abs(d - ring.r) >= half || boulevardDistance(d, a) < 21) return;
          if (i === 1 && Math.abs(a - (Math.floor(a / SECTOR) + 0.5) * SECTOR) * d < 11) return;
          const to = d < ring.r ? ring.r - half : ring.r + half;
          x *= to / d; z *= to / d;
        });
      }
    }
    return [x, z];
  }

  /** Nearest point to (x, z) where a walker can stand, searching outward in rings. */
  function nearestWalkable(x, z) {
    for (let r = 0; r < 600; r += 6) {
      const n = r === 0 ? 1 : Math.ceil((TAU * r) / 8);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        if (heightUnder(px, pz) === null) continue;
        const [qx, qz] = resolve(px, pz, 1.5);
        if (Math.hypot(qx - px, qz - pz) < 0.01 && heightUnder(px + 3, pz) !== null && heightUnder(px - 3, pz) !== null) return [px, pz];
      }
    }
    return [175, 0];
  }

  return { heightUnder, boulevardY, resolve, nearestWalkable };
}
