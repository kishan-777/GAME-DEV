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
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.7 });
  const darkStone = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.25 });

  // Grand Lanka / Chitrakoot Palace Courtyard & Outer Ramparts
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 22), darkStone);
  courtyard.position.set(x, y + 0.17, z);
  courtyard.receiveShadow = true;
  scene.add(courtyard);

  // 4 Outer Palace Rampart Walls (with opening on +Z entrance)
  const wallSpecs = [
    { dx: 0, dz: -10.5, w: 22, d: 1.2 },
    { dx: -10.5, dz: 0, w: 1.2, d: 22 },
    { dx: 10.5, dz: 0, w: 1.2, d: 22 },
    { dx: -6.5, dz: 10.5, w: 9, d: 1.2 },
    { dx: 6.5, dz: 10.5, w: 9, d: 1.2 },
  ];
  for (const ws of wallSpecs) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ws.w, 4.2, ws.d), stoneMat);
    wall.position.set(x + ws.dx, y + 2.1, z + ws.dz);
    wall.castShadow = true;
    scene.add(wall);
  }

  // 4 Corner Watchtowers with Golden Domes
  for (const tx of [-10.5, 10.5]) {
    for (const tz of [-10.5, 10.5]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, 8.2, 10), stoneMat);
      tower.position.set(x + tx, y + 4.1, z + tz);
      tower.castShadow = true;
      scene.add(tower);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 10), goldMat);
      dome.position.set(x + tx, y + 8.4, z + tz);
      scene.add(dome);
    }
  }

  // Inner Raised Citadel Platform + Steps
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.82, 7.2), stoneMat);
  base.position.set(x, y + 0.41, z);
  base.receiveShadow = true;
  scene.add(base);

  const step = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.4, 1.4), stoneMat);
  step.position.set(x, y + 0.2, z + 4.1);
  scene.add(step);

  for (const px of [-2.8, 2.8]) {
    for (const pz of [-2.8, 2.8]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 4.6, 10), goldMat);
      pillar.position.set(x + px, y + 2.7, z + pz);
      pillar.castShadow = true;
      scene.add(pillar);
      colliders.cylinders.push({ x: x + px, z: z + pz, radius: 0.4 });
    }
  }

  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 3.0, 4), stoneMat);
  roof.position.set(x, y + 6.4, z);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  scene.add(roof);

  const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 8), goldMat);
  kalash.position.set(x, y + 8.5, z);
  scene.add(kalash);

  const diyaLight = new THREE.PointLight('#fde047', 18, 26, 1.5);
  diyaLight.position.set(x, y + 2.6, z);
  scene.add(diyaLight);
}

function buildForestArch(scene: THREE.Scene, colliders: WorldColliders, x: number, z: number) {
  const y = getTerrainHeight(x, z);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.7 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.8, roughness: 0.3 });

  // Enclosed Ayodhya Palace Fort Complex (walls + towers + courtyard)
  const fortSpecs = [
    { dx: 0, dz: -18, w: 34, d: 1.6, h: 6.0 },
    { dx: -17, dz: -9, w: 1.6, d: 18, h: 5.5 },
    { dx: 17, dz: -9, w: 1.6, d: 18, h: 5.5 },
    { dx: -11, dz: 0, w: 12, d: 1.6, h: 5.2 },
    { dx: 11, dz: 0, w: 12, d: 1.6, h: 5.2 },
  ];
  for (const fs of fortSpecs) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(fs.w, fs.h, fs.d), wallMat);
    w.position.set(x + fs.dx, y + fs.h * 0.5, z + fs.dz);
    w.castShadow = true;
    scene.add(w);
  }

  for (const [tx, tz] of [[-17, 0], [17, 0], [-17, -18], [17, -18]]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.2, 9.5, 10), stoneMat);
    tower.position.set(x + tx, y + 4.75, z + tz);
    tower.castShadow = true;
    scene.add(tower);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.0, 10), goldMat);
    spire.position.set(x + tx, y + 10.9, z + tz);
    scene.add(spire);
  }

  // Grand Palace Gate
  for (const sx of [-4, 4]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6.8, 1.6), stoneMat);
    col.position.set(x + sx, y + 3.4, z);
    col.castShadow = true;
    scene.add(col);
    colliders.boxes.push({
      minX: x + sx - 0.85,
      maxX: x + sx + 0.85,
      minZ: z - 0.85,
      maxZ: z + 0.85,
      maxY: y + 6.8,
    });
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.5, 1.8), stoneMat);
  lintel.position.set(x, y + 7.0, z);
  lintel.castShadow = true;
  scene.add(lintel);

  const gateCrown = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.2, 4), goldMat);
  gateCrown.position.set(x, y + 8.8, z);
  gateCrown.rotation.y = Math.PI / 4;
  scene.add(gateCrown);
}
