import * as THREE from 'three';
import { getTerrainHeight, getRiverCenterZ } from './terrain';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

export interface ColliderCylinder {
  x: number;
  z: number;
  radius: number;
}

export interface WorldColliders {
  boxes: ColliderBox[];
  cylinders: ColliderCylinder[];
}

export function buildSacredEnvironment(scene: THREE.Scene): {
  colliders: WorldColliders;
  particles: THREE.Points;
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
} {
  const colliders: WorldColliders = { boxes: [], cylinders: [] };

  // Surreal golden-hour sky & exponential haze
  scene.background = new THREE.Color('#2d1b12');
  scene.fog = new THREE.FogExp2('#3d2214', 0.0072);

  const hemi = new THREE.HemisphereLight('#fde68a', '#29180d', 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#ffedd5', 1.85);
  sun.position.set(80, 68, -60);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 280;
  const d = 120;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  // 1. Wooden Footbridge over Godavari River at x = 0
  const bridgeZ = getRiverCenterZ(0);
  const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 });
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.35, 22), woodMat);
  bridgeDeck.position.set(0, 0.35, bridgeZ);
  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  scene.add(bridgeDeck);

  // Bridge posts
  for (const sx of [-2.4, 2.4]) {
    for (let sz = -9; sz <= 9; sz += 6) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.5, 8), woodMat);
      post.position.set(sx, 0.85, bridgeZ + sz);
      scene.add(post);
    }
  }

  // 2. Panchavati Kutia (Hermitage) at (42, 48)
  buildPanchavatiKutia(scene, colliders, 42, 48);

  // 3. Chitrakoot Sandstone Shrine at (-48, -28)
  buildSandstoneShrine(scene, colliders, -48, -28);

  // 4. Ayodhya Forest Gate / Arch at (0, -78)
  buildForestArch(scene, colliders, 0, -78);

  // 5. Sacred Banyan & Sal Trees scattered naturally (avoiding river & landmarks)
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.9 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: '#3f6212', roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: '#854d0e', roughness: 0.8 }),
  ];

  for (let i = 0; i < 95; i++) {
    const angle = i * 2.39996; // Golden angle distribution
    const radius = 16 + Math.sqrt(i / 95) * 90;
    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius;

    // Keep clear of river, bridge, and landmark plateaus
    if (Math.abs(tz - getRiverCenterZ(tx)) < 12) continue;
    if (Math.hypot(tx - 42, tz - 48) < 16) continue;
    if (Math.hypot(tx + 48, tz + 28) < 14) continue;
    if (Math.hypot(tx, tz + 78) < 12) continue;

    const ty = getTerrainHeight(tx, tz);
    const scale = 0.85 + (i % 5) * 0.18;

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.45 * scale, 3.8 * scale, 8), trunkMat);
    trunk.position.set(tx, ty + 1.8 * scale, tz);
    trunk.castShadow = true;
    scene.add(trunk);

    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3 * scale, 1), leafMats[i % leafMats.length]);
    canopy.position.set(tx, ty + 4.3 * scale, tz);
    canopy.castShadow = true;
    scene.add(canopy);

    colliders.cylinders.push({ x: tx, z: tz, radius: 0.5 * scale });
  }

  // 6. Floating Golden Embers / Sacred Pollen Particles
  const pCount = 320;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 180;
    pPos[i * 3 + 1] = 1 + Math.random() * 14;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 180;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: '#fbbf24',
    size: 0.28,
    transparent: true,
    opacity: 0.72,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  return { colliders, particles, hemi, sun };
}

function buildPanchavatiKutia(scene: THREE.Scene, colliders: WorldColliders, x: number, z: number) {
  const y = getTerrainHeight(x, z);
  const mudMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.9 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: '#ca8a04', roughness: 0.95 });

  // Hut body (open doorway on -Z side)
  const walls = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.0, 5.4), mudMat);
  walls.position.set(x, y + 1.5, z);
  walls.castShadow = true;
  walls.receiveShadow = true;
  scene.add(walls);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.8, 4), thatchMat);
  roof.position.set(x, y + 4.3, z);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  scene.add(roof);

  // Sacred Diya / Firepit outside kutia
  const fireLight = new THREE.PointLight('#fb923c', 18, 22, 1.6);
  fireLight.position.set(x - 4.5, y + 1.2, z - 4.5);
  scene.add(fireLight);

  const ember = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 10),
    new THREE.MeshBasicMaterial({ color: '#fb923c' })
  );
  ember.position.set(x - 4.5, y + 0.35, z - 4.5);
  scene.add(ember);

  colliders.boxes.push({
    minX: x - 3.3,
    maxX: x + 3.3,
    minZ: z - 2.8,
    maxZ: z + 2.8,
    maxY: y + 4.0,
  });
}

function buildSandstoneShrine(scene: THREE.Scene, colliders: WorldColliders, x: number, z: number) {
  const y = getTerrainHeight(x, z);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.25 });

  // Citadel Base Platform + Entrance Steps (+Z side)
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.82, 7.2), stoneMat);
  base.position.set(x, y + 0.41, z);
  base.receiveShadow = true;
  scene.add(base);

  const step = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.4, 1.2), stoneMat);
  step.position.set(x, y + 0.2, z + 4.0);
  scene.add(step);

  for (const px of [-2.8, 2.8]) {
    for (const pz of [-2.8, 2.8]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 4.4, 10), stoneMat);
      pillar.position.set(x + px, y + 2.6, z + pz);
      pillar.castShadow = true;
      scene.add(pillar);
      colliders.cylinders.push({ x: x + px, z: z + pz, radius: 0.4 });
    }
  }

  // Tiered Shikhara Roof + Golden Kalash Spire
  const dome = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.8, 4), stoneMat);
  dome.position.set(x, y + 6.2, z);
  dome.rotation.y = Math.PI / 4;
  dome.castShadow = true;
  scene.add(dome);

  const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.4, 8), goldMat);
  kalash.position.set(x, y + 8.1, z);
  scene.add(kalash);

  const diyaLight = new THREE.PointLight('#fde047', 16, 22, 1.5);
  diyaLight.position.set(x, y + 2.4, z);
  scene.add(diyaLight);
}

function buildForestArch(scene: THREE.Scene, colliders: WorldColliders, x: number, z: number) {
  const y = getTerrainHeight(x, z);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.72 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.8 });

  // Gate Pillars + Flanking Ayodhya Fort Towers & Walls
  for (const sx of [-4, 4]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.4, 1.5), stoneMat);
    col.position.set(x + sx, y + 3.2, z);
    col.castShadow = true;
    scene.add(col);
    colliders.boxes.push({
      minX: x + sx - 0.8,
      maxX: x + sx + 0.8,
      minZ: z - 0.8,
      maxZ: z + 0.8,
      maxY: y + 6.5,
    });
  }

  for (const wx of [-12, 12]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 4.6, 1.4), wallMat);
    wall.position.set(x + wx, y + 2.3, z);
    wall.castShadow = true;
    scene.add(wall);

    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 8.0, 10), stoneMat);
    tower.position.set(x + wx * 1.45, y + 4.0, z);
    tower.castShadow = true;
    scene.add(tower);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.4, 10), wallMat);
    roof.position.set(x + wx * 1.45, y + 9.2, z);
    scene.add(roof);
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.4, 1.7), stoneMat);
  lintel.position.set(x, y + 6.6, z);
  lintel.castShadow = true;
  scene.add(lintel);
}
