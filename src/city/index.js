// Assembles the world from its generators.
import * as THREE from 'three';
import { buildTerrain } from './terrain.js';
import { waterMaterial } from './materials.js';
import { SEA_LEVEL } from './plan.js';
import { buildCore } from './core.js';
import { buildDistricts } from './districts.js';
import { buildProduction } from './production.js';
import { buildVegetation } from './vegetation.js';
import { buildTransit } from './transit.js';
import { buildSeaCity } from './world.js';
import { buildAirport } from './airport.js';

export function buildCity(scene) {
  const root = new THREE.Group();
  root.name = 'city';
  scene.add(root);
  const updaters = [];

  root.add(buildTerrain());
  const water = new THREE.Mesh(new THREE.CircleGeometry(30000, 96).rotateX(-Math.PI / 2), waterMaterial());
  water.position.y = SEA_LEVEL; water.receiveShadow = true; water.renderOrder = 2;
  root.add(water);

  const features = [];
  const occupied = []; // predicates (r, a) => true where something is already built
  buildCore(root, features);
  const districts = buildDistricts(root, features, occupied);
  buildProduction(root, features, occupied, updaters);
  const transit = buildTransit(root, features, occupied, updaters);
  const sea = buildSeaCity(root, features);
  buildAirport(root, features, updaters, transit);
  const veg = buildVegetation(root, occupied, sea.userData.trees);

  return { root, features, transit, veg, houseCount: districts.userData.houseCount, houses: districts.userData.houses, treeCount: veg.userData.count, update: (dt, ctx) => { for (const u of updaters) u(dt, ctx); } };
}
