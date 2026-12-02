// Camera rig: free orbit (drag / wheel / pinch), smooth fly-to transitions and slow cinematic drift.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { clamp, easeInOut, lerp } from './util.js';

export class CameraRig {
  constructor(camera, dom) {
    this.camera = camera;
    this.controls = new OrbitControls(camera, dom);
    const c = this.controls;
    c.enableDamping = true; c.dampingFactor = 0.07;
    c.minDistance = 30; c.maxDistance = 9000;
    c.maxPolarAngle = Math.PI * 0.492;
    c.zoomSpeed = 0.9; c.rotateSpeed = 0.55; c.panSpeed = 0.9;
    c.screenSpacePanning = false;
    c.zoomToCursor = true;
    this.flight = null;
    this.drift = 0;         // radians / second of idle auto-orbit
    this.userActive = false;
    this.onUserInput = null;
    c.addEventListener('start', () => { this.userActive = true; this.flight = null; this.onUserInput && this.onUserInput(); });
    c.addEventListener('end', () => { this.userActive = false; });
  }

  get target() { return this.controls.target; }
  get distance() { return this.camera.position.distanceTo(this.controls.target); }

  /** View described as target + spherical offset: { t:[x,y,z], dist, az (deg), el (deg above horizon) } */
  static viewToVectors(v) {
    const t = new THREE.Vector3(...v.t);
    const az = THREE.MathUtils.degToRad(v.az), el = THREE.MathUtils.degToRad(v.el);
    const p = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), -Math.sin(az) * Math.cos(el)).multiplyScalar(v.dist).add(t);
    return { p, t };
  }

  jump(view) {
    const { p, t } = CameraRig.viewToVectors(view);
    this.camera.position.copy(p); this.controls.target.copy(t); this.controls.update();
  }

  /** Fly along an arc from the current pose to `view` over `dur` seconds. */
  flyTo(view, dur = 2.6, { drift = 0 } = {}) {
    const { p, t } = CameraRig.viewToVectors(view);
    const t0 = this.controls.target.clone();
    const off0 = this.camera.position.clone().sub(t0);
    const off1 = p.clone().sub(t);
    const s0 = new THREE.Spherical().setFromVector3(off0), s1 = new THREE.Spherical().setFromVector3(off1);
    let dth = s1.theta - s0.theta;
    while (dth > Math.PI) dth -= Math.PI * 2;
    while (dth < -Math.PI) dth += Math.PI * 2;
    // rise a little mid-flight on long hops so we never plough through buildings
    const hop = clamp(t0.distanceTo(t) / 2200, 0, 1);
    return new Promise((resolve) => {
      this.flight = { t: 0, dur, t0, t1: t, s0, s1, dth, hop, resolve, driftAfter: drift };
      this.drift = 0;
    });
  }

  update(dt) {
    const f = this.flight;
    if (f) {
      f.t = Math.min(1, f.t + dt / f.dur);
      const k = easeInOut(f.t);
      const tgt = f.t0.clone().lerp(f.t1, k);
      const bump = Math.sin(Math.PI * k) * f.hop;
      const radius = Math.exp(lerp(Math.log(f.s0.radius), Math.log(f.s1.radius), k)) * (1 + bump * 0.55);
      const phi = lerp(f.s0.phi, f.s1.phi, k) * (1 - bump * 0.22);
      const theta = f.s0.theta + f.dth * k;
      const off = new THREE.Vector3().setFromSpherical(new THREE.Spherical(radius, phi, theta));
      this.controls.target.copy(tgt);
      this.camera.position.copy(tgt).add(off);
      this.camera.lookAt(tgt);
      if (f.t >= 1) { this.flight = null; this.drift = f.driftAfter; f.resolve(); }
      return;
    }
    if (this.drift && !this.userActive) {
      const off = this.camera.position.clone().sub(this.controls.target);
      off.applyAxisAngle(THREE.Object3D.DEFAULT_UP, this.drift * dt);
      this.camera.position.copy(this.controls.target).add(off);
    }
    this.controls.update(dt);
    // never let the pan target wander off the map or underground
    const t = this.controls.target;
    const r = Math.hypot(t.x, t.z);
    if (r > 5200) { t.x *= 5200 / r; t.z *= 5200 / r; }
    t.y = clamp(t.y, 0, 400);
    if (this.camera.position.y < 6) this.camera.position.y = 6;
  }
}
