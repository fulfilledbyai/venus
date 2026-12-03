// WebGL renderer + post-processing chain (HDR buffer -> bloom -> grade -> tone map -> vignette).
import * as THREE from 'three';
import {
  EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode,
  VignetteEffect, Effect, BlendFunction, SMAAEffect, SMAAPreset,
} from 'postprocessing';

/** Final grade: lets the UI fade the city towards a cool monochrome "blueprint" when a systems layer is on. */
class GradeEffect extends Effect {
  constructor() {
    super('GradeEffect', /* glsl */ `
      uniform float uMute;
      uniform float uExposure;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        // runs after tone mapping (display-referred 0..1)
        vec3 c = inputColor.rgb * uExposure;
        c = mix(vec3(0.5), c, 1.10);                       // contrast
        c = c * c * (3.0 - 2.0 * c) * 0.35 + c * 0.65;     // gentle S-curve
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, 1.22);                         // AgX is deliberately flat; lift saturation back
        // systems view: fade the city to a cool monochrome, keep bright emitters vivid
        float keep = smoothstep(0.62, 0.92, max(c.r, max(c.g, c.b))) * smoothstep(0.08, 0.3, max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)));
        vec3 muted = mix(vec3(l) * vec3(0.52, 0.66, 0.86) * 0.62 + vec3(0.012, 0.02, 0.035), c, keep);
        outputColor = vec4(clamp(mix(c, muted, uMute), 0.0, 1.0), inputColor.a);
      }`, {
      blendFunction: BlendFunction.SET,
      uniforms: new Map([['uMute', new THREE.Uniform(0)], ['uExposure', new THREE.Uniform(1)]]),
    });
  }
}

export function createRenderer(canvas, scene, camera, { quality = 'high' } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: true,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // done in post
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = true;

  const maxDpr = quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1;
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);

  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: quality === 'low' ? 0 : Math.min(4, renderer.capabilities.maxSamples || 0),
  });
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new BloomEffect({
    mipmapBlur: true, intensity: 0.55, luminanceThreshold: 3.2, luminanceSmoothing: 0.4, radius: 0.72, levels: 7,
  });
  const grade = new GradeEffect();
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
  const vignette = new VignetteEffect({ offset: 0.28, darkness: 0.52 });
  const effects = [bloom, tone, grade, vignette];
  if (quality === 'low') effects.push(new SMAAEffect({ preset: SMAAPreset.MEDIUM }));
  composer.addPass(new EffectPass(camera, ...effects));

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // Adaptive resolution: if frames get slow, drop the pixel ratio a notch; recover when there is headroom.
  let acc = 0, frames = 0;
  function adapt(dt) {
    acc += dt; frames++;
    if (acc < 1.5) return;
    const fps = frames / acc; acc = 0; frames = 0;
    const before = dpr;
    // never go below one device pixel per CSS pixel on high quality: a slow frame beats a blurry one
    const floor = quality === 'high' ? 1 : 0.8;
    if (fps < 26 && dpr > floor) dpr = Math.max(floor, dpr - 0.2);
    else if (fps > 57 && dpr < Math.min(window.devicePixelRatio || 1, maxDpr)) dpr = Math.min(maxDpr, dpr + 0.1);
    if (dpr !== before) resize();
  }

  return {
    renderer, composer, bloom, grade, tone, vignette, resize, adapt,
    render: (dt) => composer.render(dt),
    setMute: (v) => { grade.uniforms.get('uMute').value = v; },
    setExposure: (v) => { grade.uniforms.get('uExposure').value = v; },
  };
}
