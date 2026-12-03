// Street level. A first-person camera that walks on the ground the city actually has:
// it follows the terrain, crosses water only on the bridges and is stopped by buildings.
// Keys or an on-screen stick move you; dragging looks around.
import * as THREE from 'three';
import { clamp, lerp, easeInOut } from './util.js';

const EYE = 1.72;         // metres
const WALK = 5.5, RUN = 22; // m/s. A real stroll is 1.4 m/s; the city is 3 km across, so we glide.
const FOV_WALK = 62;

export class Walker {
  constructor(camera, dom, ground) {
    this.camera = camera; this.dom = dom; this.ground = ground;
    this.active = false;
    this.pos = new THREE.Vector3();   // feet
    this.yaw = 0; this.pitch = 0;
    this.vel = new THREE.Vector2();   // x, z
    this.keys = new Set();
    this.stick = new THREE.Vector2(); // touch joystick, -1..1 (x right, y forward)
    this.blend = null;                // transition from the orbit camera
    this.bob = 0;
    this.saved = null;
    this.onMove = null;

    addEventListener('keydown', (e) => { if (this.active && !e.metaKey && !e.ctrlKey && e.target.tagName !== 'INPUT') this.keys.add(e.code); });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    let drag = null;
    dom.addEventListener('pointerdown', (e) => { if (this.active) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; dom.setPointerCapture(e.pointerId); } });
    dom.addEventListener('pointermove', (e) => {
      if (!this.active || !drag || drag.id !== e.pointerId) return;
      const k = (this.camera.fov / 62) * 0.0042;
      this.yaw -= (e.clientX - drag.x) * k; this.pitch = clamp(this.pitch - (e.clientY - drag.y) * k, -1.25, 1.35);
      drag.x = e.clientX; drag.y = e.clientY;
    });
    const end = (e) => { if (drag && drag.id === e.pointerId) drag = null; };
    dom.addEventListener('pointerup', end); dom.addEventListener('pointercancel', end);
    dom.addEventListener('wheel', (e) => { if (this.active) { e.preventDefault(); e.stopImmediatePropagation(); } }, { passive: false, capture: true });
  }

  /** Start walking at (x, z), facing `yaw` (radians; 0 looks towards -Z). `instant` skips the descent. */
  enter(x, z, yaw = 0, { instant = false, pitch = 0 } = {}) {
    const cam = this.camera;
    if (!this.active) this.saved = { fov: cam.fov, near: cam.near };
    const [px, pz] = this.ground.nearestWalkable(x, z);
    this.pos.set(px, this.ground.heightUnder(px, pz) ?? 0, pz);
    this.yaw = yaw; this.pitch = pitch; this.vel.set(0, 0); this.keys.clear();
    this.active = true;
    cam.near = 0.4;
    this.blend = instant ? null : { t: 0, dur: 2.2, p0: cam.position.clone(), q0: cam.quaternion.clone(), fov0: cam.fov };
    if (instant) { cam.fov = FOV_WALK; cam.updateProjectionMatrix(); }
    this.place();
  }

  /** Hand the camera back. Returns where the walker was standing and which way they faced. */
  exit() {
    if (!this.active) return null;
    this.active = false; this.blend = null; this.keys.clear(); this.stick.set(0, 0);
    const cam = this.camera;
    cam.fov = this.saved.fov; cam.near = this.saved.near; cam.updateProjectionMatrix();
    return { x: this.pos.x, y: this.pos.y, z: this.pos.z, yaw: this.yaw };
  }

  eye(out = new THREE.Vector3()) { return out.set(this.pos.x, this.pos.y + EYE + Math.sin(this.bob) * 0.035, this.pos.z); }

  place() {
    const cam = this.camera, b = this.blend;
    const target = this.eye(_e), q = _q.setFromEuler(_eu.set(this.pitch, this.yaw, 0, 'YXZ'));
    if (b) {
      const k = easeInOut(b.t);
      cam.position.lerpVectors(b.p0, target, k);
      cam.quaternion.slerpQuaternions(b.q0, q, k);
      cam.fov = lerp(b.fov0, FOV_WALK, k); cam.updateProjectionMatrix();
    } else { cam.position.copy(target); cam.quaternion.copy(q); }
  }

  update(dt) {
    if (!this.active) return;
    if (this.blend) { this.blend.t += dt / this.blend.dur; if (this.blend.t >= 1) { this.blend = null; this.camera.fov = FOV_WALK; this.camera.updateProjectionMatrix(); } }
    const K = this.keys;
    let f = (K.has('KeyW') || K.has('ArrowUp') ? 1 : 0) - (K.has('KeyS') || K.has('ArrowDown') ? 1 : 0) + this.stick.y;
    let s = (K.has('KeyD') ? 1 : 0) - (K.has('KeyA') ? 1 : 0) + this.stick.x;
    if (K.has('ArrowLeft')) this.yaw += dt * 1.7;
    if (K.has('ArrowRight')) this.yaw -= dt * 1.7;
    const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
    const speed = K.has('ShiftLeft') || K.has('ShiftRight') || Math.hypot(this.stick.x, this.stick.y) > 0.92 ? RUN : WALK;
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const tx = (-sin * f + cos * s) * speed, tz = (-cos * f - sin * s) * speed;
    const a = Math.min(1, dt * 9);
    this.vel.x += (tx - this.vel.x) * a; this.vel.y += (tz - this.vel.y) * a;
    const v = this.vel.length();
    if (v > 0.02 && !this.blend) {
      const G = this.ground;
      let nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.y * dt;
      [nx, nz] = G.resolve(nx, nz);
      // edges (water, the sea): slide along whichever axis is still open
      if (G.heightUnder(nx, nz) === null) {
        if (G.heightUnder(nx, this.pos.z) !== null) nz = this.pos.z;
        else if (G.heightUnder(this.pos.x, nz) !== null) nx = this.pos.x;
        else { nx = this.pos.x; nz = this.pos.z; this.vel.set(0, 0); }
      }
      this.pos.x = nx; this.pos.z = nz;
      this.bob += dt * (v > 10 ? 13 : 8.5) * Math.min(1, v / WALK);
    }
    const gy = this.ground.heightUnder(this.pos.x, this.pos.z);
    if (gy !== null) this.pos.y += (gy - this.pos.y) * Math.min(1, dt * 12);
    this.place();
  }
}
const _e = new THREE.Vector3(), _q = new THREE.Quaternion(), _eu = new THREE.Euler();
