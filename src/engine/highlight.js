// Ground highlight for hover / selection: a belt sector or a circle, drawn as a soft glow over everything.
import * as THREE from 'three';
import { shared } from '../city/materials.js';

export function createHighlight(scene) {
  const U = {
    uTime: shared.uTime,
    uSecA: { value: new THREE.Vector4() }, uCirA: { value: new THREE.Vector3() }, uModeA: { value: 0 }, uAmtA: { value: 0 },
    uSecB: { value: new THREE.Vector4() }, uCirB: { value: new THREE.Vector3() }, uModeB: { value: 0 }, uAmtB: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, fog: false, uniforms: U,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
    fragmentShader: /* glsl */ `
      varying vec3 vW; uniform float uTime;
      uniform vec4 uSecA, uSecB; uniform vec3 uCirA, uCirB; uniform float uModeA, uModeB, uAmtA, uAmtB;
      float shape(vec4 sec, vec3 cir, float mode) {
        float w = fwidth(length(vW.xz)) * 1.5 + 0.5;
        if (mode < 0.5) return 0.0;
        if (mode < 1.5) {
          float r = length(vW.xz); float a = atan(-vW.z, vW.x); if (a < 0.0) a += 6.2831853;
          float da = a - sec.z; if (da < -0.5) da += 6.2831853; if (da > 6.2831853) da -= 6.2831853;
          float span = sec.w - sec.z;
          float inside = min(min(r - sec.x, sec.y - r), min(da, span - da) * r);
          float fill = smoothstep(0.0, w, inside);
          float edge = fill * (1.0 - smoothstep(4.0 + w, 9.0 + w * 2.0, inside));
          return fill * 0.10 + edge * 0.75;
        }
        float d = cir.z - length(vW.xz - cir.xy);
        float fill = smoothstep(0.0, w, d);
        float edge = fill * (1.0 - smoothstep(3.0 + w, 7.0 + w * 2.0, d));
        return fill * 0.08 + edge * 0.8;
      }
      void main() {
        float a = shape(uSecA, uCirA, uModeA) * uAmtA * 0.55;
        float b = shape(uSecB, uCirB, uModeB) * uAmtB * (0.85 + 0.15 * sin(uTime * 3.0));
        vec3 c = vec3(1.0, 0.86, 0.55) * a + vec3(1.0, 0.72, 0.30) * b * 1.6;
        gl_FragColor = vec4(c, max(a, b));
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000).rotateX(-Math.PI / 2), mat);
  mesh.position.y = 1.2; mesh.renderOrder = 40; mesh.frustumCulled = false;
  scene.add(mesh);
  const slots = { hover: ['uSecA', 'uCirA', 'uModeA', 'uAmtA'], select: ['uSecB', 'uCirB', 'uModeB', 'uAmtB'] };
  const target = { hover: 0, select: 0 };
  return {
    set(slot, shape) {
      const [s, c, m] = slots[slot];
      if (shape.sector) { U[s].value.set(...shape.sector); U[m].value = 1; } else { U[c].value.set(...shape.circle); U[m].value = 2; }
      target[slot] = 1;
    },
    clear(slot) { target[slot] = 0; },
    update(dt) { for (const k of ['hover', 'select']) { const u = U[slots[k][3]]; u.value += (target[k] - u.value) * Math.min(1, dt * 10); } },
  };
}
