// Collects geometry by material and merges it into a handful of draw calls.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

/** Matrix that places a local frame at polar (r, a): local +X points outward, +Z along the tangent. */
export function polarMatrix(r, a, y = 0, yaw = 0, scale = 1, out = new THREE.Matrix4()) {
  _p.set(Math.cos(a) * r, y, -Math.sin(a) * r);
  _q.setFromEuler(_e.set(0, a + yaw, 0));
  if (typeof scale === 'number') _s.setScalar(scale); else _s.set(scale[0], scale[1], scale[2]);
  return out.compose(_p, _q, _s);
}
export function xyzMatrix(x, y, z, yaw = 0, scale = 1, out = new THREE.Matrix4()) {
  _p.set(x, y, z);
  _q.setFromEuler(_e.set(0, yaw, 0));
  if (typeof scale === 'number') _s.setScalar(scale); else _s.set(scale[0], scale[1], scale[2]);
  return out.compose(_p, _q, _s);
}

export class Batcher {
  constructor() { this.groups = new Map(); }
  /** Adds a copy of `geo` (transformed by `matrix` if given). The source geometry is left untouched. */
  add(geo, mat, matrix = null) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    if (matrix) g.applyMatrix4(matrix);
    if (!this.groups.has(mat)) this.groups.set(mat, []);
    this.groups.get(mat).push(g);
    return this;
  }
  build(parent, { cast = true, receive = true, name = '' } = {}) {
    const out = [];
    for (const [mat, list] of this.groups) {
      const merged = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = cast && !mat.transparent; mesh.receiveShadow = receive; mesh.name = name;
      if (mat.transparent) mesh.renderOrder = 5;
      parent.add(mesh); out.push(mesh);
    }
    this.groups.clear();
    return out;
  }
}
