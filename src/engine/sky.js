// Sky dome, sun/moon light, stars, clouds and the image-based lighting derived from them.
// One shader drives day, golden hour and night so the whole city can be scrubbed through 24 h.
import * as THREE from 'three';
import { clamp, lerp, smooth } from './util.js';

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const skyFrag = /* glsl */ `
precision highp float;
varying vec3 vDir;
uniform vec3 uSun;
uniform float uTime;
uniform float uClouds;
uniform float uForEnv;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for(int i=0;i<5;i++){ s += a*noise(p); p = p*2.02 + 17.0; a *= 0.5; } return s; }
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }

void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  float sunE = uSun.y;                         // sine of sun elevation
  float day = smoothstep(-0.12, 0.25, sunE);   // 0 night .. 1 day
  float dusk = smoothstep(0.38, 0.0, abs(sunE - 0.03)); // peaks around sunrise / sunset

  // --- gradient ---
  vec3 zenDay = vec3(0.045, 0.24, 0.92) * 1.25, horDay = vec3(0.50, 0.82, 1.20) * 1.25;
  vec3 zenDusk = vec3(0.16, 0.20, 0.44), horDusk = vec3(1.00, 0.56, 0.30);
  vec3 zenNight = vec3(0.010, 0.018, 0.05), horNight = vec3(0.04, 0.065, 0.13);
  vec3 zen = mix(zenNight, mix(zenDay, zenDusk, dusk), day);
  vec3 hor = mix(horNight, mix(horDay, horDusk, dusk), day);
  float g = pow(1.0 - h, 3.2);
  vec3 col = mix(zen, hor, g);

  // warm glow that hugs the horizon on the sun side
  float cosT = dot(d, normalize(uSun));
  float az = max(dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5)), 0.0);
  col += vec3(1.0, 0.42, 0.14) * dusk * day * pow(az, 5.0) * pow(1.0 - h, 6.0) * 1.1;

  // Mie halo + sun disc
  float mie = pow(max(cosT, 0.0), 24.0) * 0.30 + pow(max(cosT, 0.0), 420.0) * 1.4;
  vec3 sunCol = mix(vec3(1.0, 0.50, 0.20), vec3(1.0, 0.96, 0.88), smoothstep(0.0, 0.35, sunE));
  col += sunCol * mie * smoothstep(-0.08, 0.02, sunE);
  float disc = smoothstep(0.99962, 0.99982, cosT);
  col += sunCol * disc * 28.0 * smoothstep(-0.03, 0.02, sunE) * (1.0 - uForEnv);

  // --- stars + moon ---
  float night = 1.0 - smoothstep(-0.10, 0.10, sunE);
  if (night > 0.001 && uForEnv < 0.5) {
    vec3 sd = d * 190.0;
    vec3 cell = floor(sd);
    float st = hash3(cell);
    float tw = 0.75 + 0.25 * sin(uTime * 2.0 + st * 80.0);
    float star = smoothstep(0.9955, 1.0, st) * smoothstep(0.42, 0.0, length(fract(sd) - 0.5));
    col += vec3(0.85, 0.92, 1.0) * star * tw * night * smoothstep(0.0, 0.18, d.y) * 2.2;
    // faint milky band
    float band = exp(-pow(dot(d, normalize(vec3(0.35, 0.5, -0.8))) * 3.2, 2.0));
    col += vec3(0.05, 0.06, 0.10) * band * fbm(d.xz * 6.0 + 3.0) * night * 0.55;
  }
  vec3 moonDir = normalize(vec3(-uSun.x, max(-uSun.y, 0.25), -uSun.z));
  float mc = dot(d, moonDir);
  col += vec3(0.80, 0.88, 1.0) * (smoothstep(0.99975, 0.99990, mc) * 3.5 * (1.0 - uForEnv) + pow(max(mc, 0.0), 180.0) * 0.10) * night;

  // --- clouds (projected onto a plane overhead) ---
  if (d.y > 0.012) {
    vec2 cp = d.xz / (d.y + 0.14) * 1.25 + vec2(uTime * 0.0035, uTime * 0.0012);
    float c = fbm(cp * 1.25) * 0.65 + fbm(cp * 3.7 + 8.0) * 0.35;
    float th = mix(0.74, 0.36, uClouds); float cov = smoothstep(th, th + 0.22, c);
    float fade = smoothstep(0.012, 0.16, d.y);
    vec3 lit = mix(vec3(0.045, 0.055, 0.085), mix(vec3(1.9), vec3(1.7, 1.05, 0.72), dusk), day);
    vec3 shade = mix(vec3(0.020, 0.025, 0.045), mix(vec3(0.66, 0.72, 0.82), vec3(0.42, 0.33, 0.42), dusk), day);
    float towardSun = pow(max(cosT, 0.0), 3.0);
    vec3 cc = mix(shade, lit, clamp(0.35 + 0.65 * (c - 0.45) * 2.2 + towardSun * 0.5, 0.0, 1.0));
    col = mix(col, cc, cov * fade * 0.86);
  }

  // below the horizon: soft ground bounce so reflections never go black
  if (d.y < 0.0) {
    vec3 ground = mix(vec3(0.012, 0.016, 0.024), vec3(0.30, 0.36, 0.30), day);
    col = mix(col, ground, smoothstep(0.0, -0.10, d.y));
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export class SkySystem {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.hour = 16.9; // local solar time, 0..24
    this.latitude = 27.16; // Venus, Florida
    this.sunDir = new THREE.Vector3();
    this.uniforms = {
      uSun: { value: this.sunDir },
      uTime: { value: 0 },
      uClouds: { value: 0.42 },
      uForEnv: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: skyVert, fragmentShader: skyFrag, uniforms: this.uniforms,
      side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: true,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1000;
    scene.add(this.mesh);

    // Image based lighting comes from a low-res render of the same sky.
    this.envScene = new THREE.Scene();
    this.envUniforms = { ...this.uniforms, uForEnv: { value: 1 } };
    this.envScene.add(new THREE.Mesh(this.mesh.geometry, new THREE.ShaderMaterial({
      vertexShader: skyVert, fragmentShader: skyFrag, uniforms: this.envUniforms, side: THREE.BackSide, depthWrite: false,
    })));
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envRT = null;
    this._envHour = -99;

    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.bias = -0.00025;
    this.sun.shadow.normalBias = 0.6;
    scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xbcd7ff, 0x4a5a3c, 0.5);
    scene.add(this.hemi);

    this.fog = new THREE.FogExp2(0xbfd6ee, 0.000022);
    scene.fog = this.fog;
    this.dayFactor = 1; this.nightFactor = 0; this.duskFactor = 0;
    this.setHour(this.hour, true);
  }

  /** Solar position for a mid-latitude equinox day; enough fidelity for lighting design. */
  setHour(hour, force = false) {
    this.hour = ((hour % 24) + 24) % 24;
    const lat = THREE.MathUtils.degToRad(this.latitude);
    const decl = THREE.MathUtils.degToRad(12);
    const ha = ((this.hour - 12) / 24) * Math.PI * 2;
    const sinEl = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha);
    const el = Math.asin(sinEl);
    const az = Math.atan2(-Math.sin(ha), Math.tan(decl) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha));
    // azimuth measured from north (-Z) clockwise towards east (+X)
    this.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();

    const e = this.sunDir.y;
    const day = smooth(-0.12, 0.25, e);
    const dusk = clamp(1 - Math.abs(e - 0.03) / 0.38) ** 1.0;
    this.dayFactor = day; this.duskFactor = dusk * day; this.nightFactor = 1 - smooth(-0.14, 0.06, e);

    // Sun colour/intensity; at night the same light becomes a dim blue moon.
    const warm = new THREE.Color(1.0, 0.56, 0.30), white = new THREE.Color(1.0, 0.95, 0.88);
    const sunUp = smooth(-0.04, 0.10, e);
    if (sunUp > 0.01) {
      this.sun.color.copy(warm).lerp(white, smooth(0.0, 0.42, e));
      this.sun.intensity = 3.1 * sunUp;
      this.lightDir = this.sunDir.clone();
    } else {
      this.sun.color.setRGB(0.55, 0.68, 1.0);
      this.sun.intensity = 0.55;
      this.lightDir = new THREE.Vector3(-this.sunDir.x, Math.max(-this.sunDir.y, 0.25), -this.sunDir.z).normalize();
    }
    this.hemi.intensity = lerp(0.2, 0.55, day);
    this.hemi.color.setRGB(lerp(0.20, 0.74, day), lerp(0.28, 0.84, day), lerp(0.55, 1.0, day));
    this.hemi.groundColor.setRGB(lerp(0.02, 0.30, day), lerp(0.03, 0.36, day), lerp(0.05, 0.24, day));

    const fogDay = new THREE.Color(0.70, 0.82, 0.95), fogDusk = new THREE.Color(0.92, 0.62, 0.44), fogNight = new THREE.Color(0.016, 0.024, 0.05);
    this.fog.color.copy(fogNight).lerp(fogDay.lerp(fogDusk, this.duskFactor * 0.8), day);
    this.scene.environmentIntensity = lerp(0.5, 1.0, day);

    if (force || Math.abs(this.hour - this._envHour) > 0.12) this.updateEnv();
  }

  updateEnv() {
    this._envHour = this.hour;
    const rt = this.pmrem.fromScene(this.envScene, 0, 1, 100);
    this.scene.environment = rt.texture;
    if (this.envRT) this.envRT.dispose();
    this.envRT = rt;
  }

  /** Keep the sky centred on the camera and fit the shadow frustum around what the camera looks at. */
  update(dt, camera, focus, viewRadius) {
    this.uniforms.uTime.value += dt;
    this.mesh.position.copy(camera.position);
    this.mesh.scale.setScalar(camera.far * 0.9);

    const r = clamp(viewRadius, 160, 2600);
    const cam = this.sun.shadow.camera;
    // snap to texel grid to avoid shimmering while the camera moves
    const texel = (2 * r) / this.sun.shadow.mapSize.x;
    const t = this.sun.target.position;
    t.set(Math.round(focus.x / texel) * texel, 0, Math.round(focus.z / texel) * texel);
    this.sun.position.copy(t).addScaledVector(this.lightDir, 5200);
    cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r;
    cam.near = 100; cam.far = 11000;
    cam.updateProjectionMatrix();
    this.sun.shadow.normalBias = 0.25 + r / 1400;
    this.sun.target.updateMatrixWorld();
  }
}
