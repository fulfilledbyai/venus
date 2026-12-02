// Material library. Fresco's models share one visual language: seamless white shells,
// teal glass, exposed structure, lots of green. Detail (window bands, ribs, panel joints,
// night lighting) is generated in the shaders so geometry stays light.
import * as THREE from 'three';

/** Uniforms shared by every procedural material. */
export const shared = {
  uNight: { value: 0 },   // 0 day .. 1 night (drives window lights)
  uTime: { value: 0 },
  uBuild: { value: 1e6 }, // construction reveal radius (m); geometry beyond it is hidden
};

export const COLORS = {
  shell: 0xf4f2ec, shellWarm: 0xefe9dc, shellCool: 0xe9eef2,
  glass: 0x3fa7b5, glassDeep: 0x1f6f86, glassPale: 0x9fd8dc,
  concrete: 0xcfcbc0, paving: 0xe6e0d2, path: 0xddd6c4,
  steel: 0xaab4bc, dark: 0x27323a, pv: 0x18304f,
  accent: 0xffb347, guideway: 0xf2f0ea,
};

const NOISE = /* glsl */ `
float mh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;

export function inject(mat, { vertHead = '', vertBody = '', fragHead = '', fragColor = '', fragEmissive = '', fragRough = '' }) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, mat.userData.uniforms || {});
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos; varying vec3 vOPos; varying vec2 vUv2;\n${vertHead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vOPos = position; vUv2 = uv;\n vec4 wp4 = vec4(position, 1.0);\n #ifdef USE_INSTANCING\n wp4 = instanceMatrix * wp4;\n #endif\n vWPos = (modelMatrix * wp4).xyz;\n${vertBody}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos; varying vec3 vOPos; varying vec2 vUv2;\nuniform float uNight; uniform float uTime; uniform float uBuild;\n${NOISE}\n${fragHead}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n float glassMask = 0.0; float lit = 0.0;\n if (length(vWPos.xz) > uBuild) discard;\n${fragColor}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.06, glassMask);\n${fragRough}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${fragEmissive}`);
  };
  // every variant needs its own program
  mat.customProgramCacheKey = () => mat.userData.key || mat.uuid;
  return mat;
}

/** Plain white ceramic-coated shell. */
export function shellMaterial(color = COLORS.shell, opts = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.0, ...opts });
  m.userData.key = 'shell';
  return inject(m, {});
}

/**
 * Facade with continuous ribbon windows, driven by world height.
 * floorH: storey height (m); band: fraction of each storey that is glass.
 */
export function facadeMaterial({ color = COLORS.shell, glass = COLORS.glassDeep, floorH = 3.6, band = 0.52, cell = 5.0, base = 0, warm = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.0 });
  m.userData.uniforms = {
    uGlass: { value: new THREE.Color(glass) }, uFloorH: { value: floorH }, uBand: { value: band },
    uCell: { value: cell }, uBase: { value: base }, uWarm: { value: warm },
  };
  m.userData.key = `facade:${floorH}:${band}:${cell}:${base}:${glass}:${color}:${warm}`;
  return inject(m, {
    fragHead: 'uniform vec3 uGlass; uniform float uFloorH, uBand, uCell, uBase, uWarm;',
    fragColor: /* glsl */ `
      {
        vec3 nW = normalize(cross(dFdx(vWPos), dFdy(vWPos)));
        float wall = 1.0 - smoothstep(0.55, 0.8, abs(nW.y));      // only on near-vertical faces
        float fy = (vWPos.y - uBase) / uFloorH;
        float f = fract(fy);
        float strip = smoothstep(0.5 - uBand * 0.5, 0.5 - uBand * 0.5 + 0.04, f) * (1.0 - smoothstep(0.5 + uBand * 0.5 - 0.04, 0.5 + uBand * 0.5, f));
        float along = atan(vWPos.z, vWPos.x) * length(vWPos.xz) / uCell + vOPos.x / uCell * 0.0;
        float mull = smoothstep(0.0, 0.06, abs(fract(along) - 0.5) * 2.0 - 0.0) ;
        glassMask = strip * wall * step(0.0, vWPos.y - uBase - 0.2) * mix(0.82, 1.0, mull);
        diffuseColor.rgb = mix(diffuseColor.rgb, uGlass, glassMask);
        float id = mh(vec2(floor(along), floor(fy)));
        lit = glassMask * step(0.42, id) * (0.55 + 0.45 * mh(vec2(floor(along) + 3.1, floor(fy) * 1.7)));
      }`,
    fragEmissive: /* glsl */ `
      totalEmissiveRadiance += mix(vec3(1.0, 0.72, 0.42), vec3(0.75, 0.9, 1.0), 1.0 - uWarm) * lit * uNight * 2.4;`,
  });
}

/**
 * Dome / shell of revolution: meridian ribs, latitude joints and glazed bands in UV space
 * (LatheGeometry: u goes around, v goes rim -> apex).
 */
export function domeMaterial({ color = COLORS.shell, glass = COLORS.glass, ribs = 32, rings = 8, bands = [[0.0, 0.0]], line = 0.035, oculus = 0.0, glow = 1.0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.36, metalness: 0.0, side: THREE.DoubleSide });
  const b = bands.concat([[0, 0], [0, 0], [0, 0]]).slice(0, 3);
  m.userData.uniforms = {
    uGlass: { value: new THREE.Color(glass) }, uRibs: { value: ribs }, uRings: { value: rings },
    uB0: { value: new THREE.Vector2(...b[0]) }, uB1: { value: new THREE.Vector2(...b[1]) }, uB2: { value: new THREE.Vector2(...b[2]) },
    uLine: { value: line }, uOculus: { value: oculus }, uGlow: { value: glow },
  };
  m.userData.key = `dome:${ribs}:${rings}:${JSON.stringify(b)}:${line}:${oculus}:${color}:${glass}:${glow}`;
  return inject(m, {
    fragHead: 'uniform vec3 uGlass; uniform float uRibs, uRings, uLine, uOculus, uGlow; uniform vec2 uB0, uB1, uB2;',
    fragColor: /* glsl */ `
      {
        float u = vUv2.x, v = vUv2.y;
        float inBand = max(max(step(uB0.x, v) * step(v, uB0.y), step(uB1.x, v) * step(v, uB1.y)), step(uB2.x, v) * step(v, uB2.y));
        inBand = max(inBand, step(1.0 - uOculus, v) * step(0.0001, uOculus));
        float rib = abs(fract(u * uRibs) - 0.5) * 2.0;        // 1 at rib centre line
        float ring = abs(fract(v * uRings) - 0.5) * 2.0;
        float wRib = fwidth(u * uRibs) * 1.5, wRing = fwidth(v * uRings) * 1.5;
        float mullion = max(smoothstep(1.0 - uLine * 3.0 - wRib, 1.0 - uLine * 3.0 + wRib, rib), smoothstep(1.0 - uLine * 2.0 - wRing, 1.0 - uLine * 2.0 + wRing, ring));
        glassMask = inBand * (1.0 - mullion);
        // faint panel joints on the solid shell
        float joint = max(smoothstep(1.0 - uLine - wRib, 1.0 - uLine + wRib, rib), smoothstep(1.0 - uLine - wRing, 1.0 - uLine + wRing, ring)) * (1.0 - inBand);
        diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - joint * 0.10), uGlass, glassMask);
        lit = glassMask * (0.55 + 0.45 * mh(vec2(floor(u * uRibs), floor(v * uRings))));
      }`,
    fragEmissive: /* glsl */ `
      totalEmissiveRadiance += vec3(0.80, 0.93, 1.0) * lit * uNight * 1.6 * uGlow;`,
  });
}

/** Clear glazing (greenhouses, canopies). Slightly transparent, strongly reflective. */
export function glassMaterial({ color = COLORS.glassPale, opacity = 0.42, ribs = 0, glow = 0.6, glowColor = 0xc8ff9a } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.08, metalness: 0.0, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false });
  m.userData.uniforms = { uRibs: { value: ribs }, uGlowC: { value: new THREE.Color(glowColor) }, uGlow: { value: glow } };
  m.userData.key = `glass:${color}:${opacity}:${ribs}:${glow}:${glowColor}`;
  return inject(m, {
    fragHead: 'uniform float uRibs, uGlow; uniform vec3 uGlowC;',
    fragColor: /* glsl */ `
      if (uRibs > 0.0) {
        float rib = abs(fract(vUv2.x / uRibs) - 0.5) * 2.0;
        float w = fwidth(vUv2.x / uRibs) * 1.5;
        float mul = smoothstep(0.90 - w, 0.90 + w, rib);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95), mul);
        diffuseColor.a = mix(diffuseColor.a, 0.95, mul);
      }`,
    fragEmissive: 'totalEmissiveRadiance += uGlowC * uNight * uGlow;',
  });
}

export const solid = (color, roughness = 0.7, metalness = 0, extra = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  m.userData.key = 'solid';
  return inject(m, {});
};

/** Emissive strip material (guideway lights, landing markers); only glows at night unless `always`. */
export function glowMaterial(color, strength = 3, always = false) {
  const m = new THREE.MeshBasicMaterial({ color });
  m.userData.uniforms = { uStrength: { value: strength }, uAlways: { value: always ? 1 : 0 } };
  m.userData.key = `glow:${always}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, m.userData.uniforms);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight, uStrength, uAlways;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.55, uStrength, max(uNight, uAlways));');
  };
  m.customProgramCacheKey = () => m.userData.key;
  return m;
}

/** Water for sea, canal and lakes. */
export function waterMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0x1c6f7c, roughness: 0.09, metalness: 0.0, transparent: true, opacity: 0.86 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying vec3 vWPos; uniform float uTime;
        float wh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(wh(i), wh(i+vec2(1,0)), f.x), mix(wh(i+vec2(0,1)), wh(i+vec2(1,1)), f.x), f.y); }
        float waves(vec2 p){ float t = uTime; return wn(p * 0.11 + vec2(t * 0.22, t * 0.11)) * 0.6 + wn(p * 0.31 - vec2(t * 0.19, -t * 0.27)) * 0.3 + wn(p * 0.9 + vec2(-t * 0.5, t * 0.4)) * 0.1; }`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        {
          float dist = length(vWPos - cameraPosition);
          float e = 0.6;
          float h0 = waves(vWPos.xz), hx = waves(vWPos.xz + vec2(e, 0.0)), hz = waves(vWPos.xz + vec2(0.0, e));
          float amp = mix(0.55, 0.10, smoothstep(300.0, 5000.0, dist));
          vec3 nW = normalize(vec3(-(hx - h0) / e * amp, 1.0, -(hz - h0) / e * amp));
          normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
        }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        {
          // open sea is deeper blue than the city's lakes
          float sea = smoothstep(2300.0, 3400.0, length(vWPos.xz));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.035, 0.22, 0.36), sea);
          diffuseColor.a = mix(diffuseColor.a, 0.95, sea);
        }`);
  };
  return m;
}

/** Paving with concentric + radial joints that follow the circular plan (computed from world position). */
export function pavingMaterial(color = COLORS.paving, { ring = 6, spokes = 96, tone = 0.07 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0 });
  m.userData.uniforms = { uRing: { value: ring }, uSpokes: { value: spokes }, uTone: { value: tone } };
  m.userData.key = `paving:${color}:${ring}:${spokes}:${tone}`;
  return inject(m, {
    fragHead: 'uniform float uRing, uSpokes, uTone;',
    fragColor: /* glsl */ `
      {
        float rr = length(vWPos.xz); float aa = atan(vWPos.z, vWPos.x);
        float cr = rr / uRing, ca = aa / 6.2831853 * uSpokes;
        float jr = abs(fract(cr) - 0.5) * 2.0, ja = abs(fract(ca) - 0.5) * 2.0;
        float wr = fwidth(cr) * 1.2, wa = fwidth(ca) * 1.2;
        float joint = max(smoothstep(0.94 - wr, 0.94 + wr, jr), smoothstep(0.96 - wa, 0.96 + wa, ja));
        float fade = 1.0 - smoothstep(0.25, 0.9, max(wr, wa));
        float checker = mod(floor(cr) + floor(ca), 2.0);
        diffuseColor.rgb *= 1.0 - joint * 0.16 * fade - checker * uTone * fade;
      }`,
  });
}

/**
 * Free-form house shell: seamless white form with "eyelid" glazed openings and a low ribbon of glass,
 * painted in UV space so one instanced mesh carries shell + windows.
 */
export function houseMaterial({ color = COLORS.shell, glass = 0x16404a, eyelids = 2, lidW = 0.16, lidV = [0.10, 0.52], ribbon = 0.0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.0 });
  m.userData.uniforms = {
    uGlass: { value: new THREE.Color(glass) }, uLids: { value: eyelids }, uLidW: { value: lidW },
    uLidV: { value: new THREE.Vector2(...lidV) }, uRibbon: { value: ribbon },
  };
  m.userData.key = `house:${color}:${glass}:${eyelids}:${lidW}:${lidV}:${ribbon}`;
  return inject(m, {
    vertHead: 'varying float vSeed;',
    vertBody: `#ifdef USE_INSTANCING
 vSeed = fract(instanceMatrix[3][0] * 0.137 + instanceMatrix[3][2] * 0.291);
 #else
 vSeed = 0.3;
 #endif`,
    fragHead: 'uniform vec3 uGlass; uniform float uLids, uLidW, uRibbon; uniform vec2 uLidV; varying float vSeed;',
    fragColor: /* glsl */ `
      {
        float u = fract(vUv2.x * uLids) - 0.5, v = vUv2.y;
        float vc = (v - (uLidV.x + uLidV.y) * 0.5) / ((uLidV.y - uLidV.x) * 0.5);
        float e = length(vec2(u / uLidW, vc));
        float aa = fwidth(e) * 1.2;
        float lid = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, e);
        float frame = lid * smoothstep(0.86 - aa, 0.86 + aa, e);                 // thin white reveal
        float mull = smoothstep(0.80, 0.95, abs(fract(u / uLidW * 2.5) - 0.5) * 2.0) * 0.6;
        float rib = step(v, uRibbon) * step(0.012, v);
        glassMask = max(lid * (1.0 - frame) * (1.0 - mull), rib * (1.0 - smoothstep(0.86, 0.95, abs(fract(vUv2.x * 28.0) - 0.5) * 2.0)));
        diffuseColor.rgb = mix(diffuseColor.rgb, uGlass, glassMask);
        lit = glassMask * step(0.35, fract(vSeed * 7.31 + floor(vUv2.x * uLids) * 0.37));
      }`,
    fragEmissive: 'totalEmissiveRadiance += vec3(1.0, 0.70, 0.40) * lit * uNight * 2.6;',
  });
}
