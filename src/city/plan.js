// THE MASTER PLAN — one data file that every generator reads.
// Units are metres. Angles are radians, 0 = east (+X), counter-clockwise seen from above.
// Change a number here and the whole city regenerates around it. See docs/DESIGN.md for
// where each figure comes from (Fresco's own description vs. our engineering assumption).
import { TAU } from '../engine/util.js';

export const SEED = 1916; // Jacque Fresco's birth year
export const SECTORS = 8;
export const SECTOR = TAU / SECTORS;
export const radialAngle = (k) => k * SECTOR;                 // boulevards / transveyor spokes
export const sectorMid = (k) => (k + 0.5) * SECTOR;           // centre line of each district

export const SEA_LEVEL = -1.6; // one water table for sea, canal and lakes
export const CANAL_LEVEL = SEA_LEVEL;

// Belts, centre outward — the order follows the current official description of the circular
// city (thevenusproject.com, "Circular City"). Radii are our assumption: Fresco never published
// dimensions; a 2 mile (3.2 km) diameter sits at the top of the only range on record.
export const BELTS = [
  { id: 'core',        name: 'Central Dome',               r0: 0,    r1: 130 },
  { id: 'civic',       name: 'Access Centers',             r0: 130,  r1: 300 },
  { id: 'research',    name: 'Research Rings',             r0: 300,  r1: 425 },
  { id: 'culture',     name: 'Culture & Dining Band',      r0: 425,  r1: 505 },
  { id: 'residential', name: 'Residential Districts',      r0: 505,  r1: 800 },
  { id: 'towers',      name: 'Apartment Towers',           r0: 800,  r1: 900 },
  { id: 'hydroponics', name: 'Indoor Agriculture',         r0: 900,  r1: 1000 },
  { id: 'fields',      name: 'Outdoor Agriculture',        r0: 1000, r1: 1250 },
  { id: 'canal',       name: 'Circular Waterway',          r0: 1250, r1: 1305 },
  { id: 'recreation',  name: 'Recreation Belt',            r0: 1305, r1: 1530 },
  { id: 'energy',      name: 'Clean Energy Perimeter',     r0: 1530, r1: 1610 },
];
export const belt = (id) => BELTS.find((b) => b.id === id);
export const CITY_R = 1610;
export const FLAT_R = 1740; // ground is graded flat out to here, wild terrain beyond

export function beltAt(r) {
  for (const b of BELTS) if (r >= b.r0 && r < b.r1) return b;
  return null;
}

export const CORE = {
  domeR: 82, domeH: 50,
  plazaR: 108,
  moat: [108, 130],          // reflecting pool around the dome
};

// Eight buildings around the core, one per sector. The current site calls them access centers;
// the 1995 text lists library, science, art, music, research, exhibition, entertainment and
// conference centers. We give each sector one of those roles and its own shell.
export const CIVIC = {
  r: 214, domeR: 44,
  kinds: [
    { id: 'access',        name: 'Access Center' },
    { id: 'science',       name: 'Science Center' },
    { id: 'music',         name: 'Art & Music Center' },
    { id: 'conference',    name: 'Conference Center' },
    { id: 'exhibition',    name: 'Exhibition Center' },
    { id: 'researchdome',  name: 'Research Center' },
    { id: 'library',       name: 'Library' },
    { id: 'entertainment', name: 'Entertainment Center' },
  ],
};

export const BOULEVARD = { width: 24, r0: CORE.moat[1], r1: 1530 };

// Circumferential transveyor loops (elevated)
export const LOOPS = [
  { id: 'inner', r: 301 },
  { id: 'mid',   r: 506 },
  { id: 'outer', r: 902 },
];

// Lakes of the residential belt: ellipses in polar space, mirrored into every sector.
// a = angle offset from sector mid (as a fraction of the half-sector), r = centre radius,
// ra = angular half-size in metres, rr = radial half-size in metres.
export const LAKES = [
  { a: 0.02,  r: 662, ra: 92, rr: 44 },
  { a: -0.58, r: 735, ra: 52, rr: 30 },
  { a: 0.60,  r: 728, ra: 56, rr: 28 },
  { a: 0.46,  r: 585, ra: 34, rr: 20 },
  { a: -0.48, r: 590, ra: 38, rr: 19 },
];
// Recreation belt ponds
export const PONDS = [
  { a: -0.35, r: 1400, ra: 80, rr: 40 },
  { a: 0.52,  r: 1462, ra: 56, rr: 30 },
];

/** Signed "wetness" of a point: > 0 inside water. Used by terrain, vegetation and house placement. */
export function waterDepthAt(r, a) {
  let d = -1;
  // moat + canal
  const band = (r0, r1, soft) => Math.min((r - r0) / soft, (r1 - r) / soft);
  d = Math.max(d, Math.min(1, band(CORE.moat[0] + 3, CORE.moat[1] - 3, 4)));
  const c = belt('canal');
  d = Math.max(d, Math.min(1, band(c.r0 + 6, c.r1 - 6, 9)));
  // lakes
  const k = Math.floor(a / SECTOR);
  const local = (a - (k + 0.5) * SECTOR) / (SECTOR / 2); // -1..1 across the sector
  const test = (L) => {
    const da = (local - L.a) * (SECTOR / 2) * r; // metres along the arc
    const dr = r - L.r;
    const q = 1 - Math.hypot(da / L.ra, dr / L.rr);
    return Math.min(1, q * 3.0);
  };
  if (r > 530 && r < 790) for (const L of LAKES) d = Math.max(d, test(L));
  if (r > 1320 && r < 1520) for (const L of PONDS) d = Math.max(d, test(L));
  return Math.max(d, -1); // <0 dry (distance-like falloff), 1 fully inside
}

/** Distance (m) from the nearest boulevard centre line, for a point in polar coords. */
export function boulevardDistance(r, a) {
  const k = Math.round(a / SECTOR);
  return Math.abs(a - k * SECTOR) * r;
}

// Neighbours of the circular city (world positions, metres)
export const WORLD = {
  coastZ: 2700,                       // shoreline lies to the south (+Z)
  seaCity: { x: 1750, z: 4550 },
  airport: { x: -3900, z: -500 },
  towers:  { x: 3350, z: -2150 },
  maglevStation: { angle: 0 },        // east end of boulevard 0, on the energy perimeter
};
