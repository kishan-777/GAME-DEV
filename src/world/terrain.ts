import * as THREE from 'three';

export const WORLD_RADIUS = 122;

/**
 * River centerline Z coordinate as a function of X.
 */
export function getRiverCenterZ(x: number): number {
  return 10 + Math.sin(x * 0.025) * 18;
}

/**
 * Continuous analytical terrain height shared by mesh, physics, and NPCs.
 * Ensures zero seams or chunk borders anywhere in the valley.
 */
export function getTerrainHeight(x: number, z: number): number {
  // Gentle rolling hills
  let h =
    Math.sin(x * 0.035) * Math.cos(z * 0.035) * 1.4 +
    Math.sin(x * 0.08 + z * 0.06) * 0.45;

  // Flatten Panchavati Hermitage plateau around (42, 48)
  const dPanch = Math.hypot(x - 42, z - 48);
  if (dPanch < 22) {
    const blend = Math.max(0, 1 - dPanch / 22);
    h = h * (1 - blend) + 1.2 * blend;
  }

  // Flatten Chitrakoot Shrine plateau around (-48, -28)
  const dChitra = Math.hypot(x + 48, z + 28);
  if (dChitra < 18) {
    const blend = Math.max(0, 1 - dChitra / 18);
    h = h * (1 - blend) + 2.4 * blend;
  }

  // Carve Godavari riverbed
  const riverZ = getRiverCenterZ(x);
  const dRiver = Math.abs(z - riverZ);
  if (dRiver < 11) {
    const riverBlend = Math.cos((dRiver / 11) * (Math.PI * 0.5));
    h -= riverBlend * 2.6;
  }

  // Natural mountain rim around outer valley boundary (r > 105)
  const r = Math.hypot(x, z);
  if (r > 105) {
    const rim = (r - 105) / 25;
    h += rim * rim * 16;
  }

  return h;
}

export function buildTerrain(scene: THREE.Scene): { waterMesh: THREE.Mesh } {
  const size = 280;
  const segs = 128;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cGrass = new THREE.Color('#3f6212');
  const cSand = new THREE.Color('#b48a5a');
  const cRock = new THREE.Color('#57534e');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const dRiver = Math.abs(z - getRiverCenterZ(x));
    if (dRiver < 9.5) {
      tmp.copy(cSand);
    } else if (y > 5.5) {
      tmp.copy(cRock);
    } else {
      tmp.copy(cGrass).lerp(cSand, Math.min(0.4, Math.max(0, (1.0 - y) * 0.18)));
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.05,
  });

  const terrainMesh = new THREE.Mesh(geo, mat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Godavari River Water Plane
  const waterGeo = new THREE.PlaneGeometry(260, 260, 48, 48);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#0e7490',
    emissive: '#155e75',
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.65,
    transparent: true,
    opacity: 0.84,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = -0.55;
  scene.add(waterMesh);

  return { waterMesh };
}
