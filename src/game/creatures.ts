import * as THREE from 'three';

export function createWarBeast(): THREE.Group {
  const beast = new THREE.Group();
  const armorMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.35 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
  const hornMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 1.8, 6, 12), armorMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 1.45;
  body.castShadow = true;
  beast.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 10), skinMat);
  head.position.set(0, 1.55, 1.75);
  head.scale.set(0.9, 0.85, 1.25);
  beast.add(head);

  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.1, 8), hornMat);
  horn.position.set(0, 2.05, 2.45);
  horn.rotation.x = Math.PI / 4;
  beast.add(horn);

  const legGeo = new THREE.CylinderGeometry(0.24, 0.2, 1.1, 8);
  for (const lx of [-0.68, 0.68]) {
    for (const lz of [-0.95, 0.95]) {
      const leg = new THREE.Mesh(legGeo, skinMat);
      leg.position.set(lx, 0.55, lz);
      beast.add(leg);
    }
  }
  return beast;
}

export function createCelestialSteed(): THREE.Group {
  const steed = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    emissive: '#bae6fd',
    emissiveIntensity: 0.25,
    roughness: 0.4,
  });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.2, 6, 10), whiteMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 1.4;
  steed.add(body);

  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.6, 4, 8), whiteMat);
  neck.position.set(0, 1.9, 0.75);
  neck.rotation.x = 0.4;
  steed.add(neck);

  const wingGeo = new THREE.ConeGeometry(0.9, 2.4, 4);
  wingGeo.rotateZ(Math.PI / 2);
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(wingGeo, whiteMat);
    w.position.set(sx * 1.4, 1.7, 0);
    w.rotation.y = sx * 0.3;
    steed.add(w);
  }
  return steed;
}

export function createForestGiant(): THREE.Group {
  const giant = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: '#4d5d42', roughness: 0.92 });
  const mossMat = new THREE.MeshStandardMaterial({ color: '#365314', roughness: 0.95 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });

  const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 1), rockMat);
  torso.position.y = 2.6;
  torso.scale.set(1.1, 1.3, 0.9);
  torso.castShadow = true;
  giant.add(torso);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), mossMat);
  head.position.y = 4.5;
  giant.add(head);

  for (const ex of [-0.25, 0.25]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeMat);
    eye.position.set(ex, 4.55, 0.65);
    giant.add(eye);
  }

  for (const ax of [-1.7, 1.7]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.8, 4, 8), rockMat);
    arm.position.set(ax, 2.4, 0.3);
    arm.castShadow = true;
    giant.add(arm);
  }

  for (const lx of [-0.65, 0.65]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.1, 4, 8), mossMat);
    leg.position.set(lx, 0.85, 0);
    giant.add(leg);
  }

  return giant;
}

export function createJatayu(): { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh } {
  const group = new THREE.Group();
  const featherMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#d97706',
    emissive: '#78350f',
    emissiveIntensity: 0.3,
    roughness: 0.55,
  });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.4 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.4, 6, 10), featherMat);
  body.rotation.x = Math.PI / 2;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 10), goldMat);
  head.position.set(0, 0.45, 1.25);
  group.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.35, 1.75);
  group.add(beak);

  const wingGeo = new THREE.ConeGeometry(0.85, 3.4, 4);
  wingGeo.rotateZ(-Math.PI / 2);
  wingGeo.translate(1.7, 0, 0);
  const leftWing = new THREE.Mesh(wingGeo, goldMat);
  leftWing.position.set(0.4, 0.25, 0);
  group.add(leftWing);

  const wingGeoR = new THREE.ConeGeometry(0.85, 3.4, 4);
  wingGeoR.rotateZ(Math.PI / 2);
  wingGeoR.translate(-1.7, 0, 0);
  const rightWing = new THREE.Mesh(wingGeoR, goldMat);
  rightWing.position.set(-0.4, 0.25, 0);
  group.add(rightWing);

  return { group, leftWing, rightWing };
}
