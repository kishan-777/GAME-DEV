import * as THREE from 'three';
import { getWalkableGroundY, resolvePlayerCollisions } from './physics';
import type { WorldColliders } from '../world/environment';

export interface CharacterLimbs {
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();
function getMat(color: string, roughness = 0.65, metalness = 0.08, emissive?: string): THREE.MeshStandardMaterial {
  const key = `${color}_${roughness}_${metalness}_${emissive ?? ''}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive: emissive ? new THREE.Color(emissive) : new THREE.Color('#000000'),
      emissiveIntensity: emissive ? 0.35 : 0,
    });
    matCache.set(key, m);
  }
  return m;
}

// Shared geometries for lag-free instanced-like performance
const torsoGeo = new THREE.CapsuleGeometry(0.24, 0.42, 6, 12);
const headGeo = new THREE.SphereGeometry(0.18, 12, 12);
const armGeo = new THREE.CapsuleGeometry(0.075, 0.42, 4, 8);
armGeo.translate(0, -0.22, 0);
const legGeo = new THREE.CapsuleGeometry(0.095, 0.52, 4, 8);
legGeo.translate(0, -0.32, 0);
const skirtGeo = new THREE.CylinderGeometry(0.18, 0.34, 0.78, 12);
skirtGeo.translate(0, -0.35, 0);

export function createMythicCharacter(options: {
  skin: string;
  upper: string;
  lower: string;
  crown?: boolean;
  turban?: string;
  beard?: boolean;
  bow?: boolean;
  sword?: boolean;
  axe?: boolean;
  saree?: boolean;
  staff?: boolean;
}): { group: THREE.Group; limbs: CharacterLimbs } {
  const group = new THREE.Group();
  const skinMat = getMat(options.skin, 0.55);
  const upperMat = getMat(options.upper, 0.65);
  const lowerMat = getMat(options.lower, 0.72);
  const goldMat = getMat('#fbbf24', 0.25, 0.85);
  const hairMat = getMat('#1c1917', 0.85);

  // Sculpted Torso
  const torso = new THREE.Mesh(torsoGeo, upperMat);
  torso.position.y = 1.15;
  torso.scale.set(1.15, 1, 0.78);
  torso.castShadow = true;
  group.add(torso);

  // Angavastram / Royal Sash
  const sash = new THREE.Mesh(
    new THREE.TorusGeometry(0.25, 0.045, 6, 14),
    options.saree ? goldMat : lowerMat
  );
  sash.position.set(0, 1.25, 0);
  sash.rotation.set(0.4, 0.2, 0.55);
  group.add(sash);

  // Sculpted Head + Facial Details (Eyes, Tilak)
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.y = 1.72;
  head.castShadow = true;
  group.add(head);

  const eyeMat = getMat('#0f172a', 0.3);
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    eye.position.set(ex, 1.74, 0.16);
    group.add(eye);
  }
  const tilak = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.02), getMat('#dc2626', 0.4));
  tilak.position.set(0, 1.78, 0.17);
  group.add(tilak);

  // Hair / Jata
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), options.beard ? getMat('#d6d3d1', 0.8) : hairMat);
  hair.position.set(0, 1.78, -0.02);
  hair.scale.set(1, 0.85, 1.05);
  group.add(hair);

  if (options.beard) {
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), getMat('#e7e5e4', 0.85));
    beard.position.set(0, 1.52, 0.12);
    beard.rotation.x = Math.PI;
    group.add(beard);
  }

  if (options.crown) {
    const mukut = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.32, 10), goldMat);
    mukut.position.y = 2.02;
    group.add(mukut);
  }

  if (options.turban) {
    const turb = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.075, 8, 14), getMat(options.turban, 0.6));
    turb.position.y = 1.86;
    turb.rotation.x = Math.PI / 2;
    group.add(turb);
  }

  // Weapons & Props
  if (options.bow) {
    const bowArc = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.03, 8, 18, Math.PI), goldMat);
    bowArc.position.set(0, 1.25, -0.22);
    bowArc.rotation.z = -Math.PI / 2;
    group.add(bowArc);
  }

  if (options.sword) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.03), getMat('#e2e8f0', 0.2, 0.9));
    blade.position.set(0.42, 1.1, 0.38);
    blade.rotation.x = Math.PI / 3;
    group.add(blade);
  }

  if (options.axe) {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), getMat('#78350f', 0.8));
    handle.position.set(0.42, 1.3, 0.1);
    group.add(handle);
    const headAxe = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 6, 10, Math.PI), goldMat);
    headAxe.position.set(0.42, 1.95, 0.2);
    group.add(headAxe);
  }

  if (options.staff) {
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.75, 6), getMat('#78350f', 0.8));
    staff.position.set(0.42, 0.9, 0.2);
    group.add(staff);
  }

  // Limbs
  const leftArm = new THREE.Mesh(armGeo, skinMat);
  leftArm.position.set(-0.34, 1.42, 0);
  leftArm.castShadow = true;
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, skinMat);
  rightArm.position.set(0.34, 1.42, 0);
  rightArm.castShadow = true;
  group.add(rightArm);

  let leftLeg: THREE.Mesh;
  let rightLeg: THREE.Mesh;

  if (options.saree) {
    const sareeSkirt = new THREE.Mesh(skirtGeo, lowerMat);
    sareeSkirt.position.set(0, 0.76, 0);
    sareeSkirt.castShadow = true;
    group.add(sareeSkirt);
    leftLeg = sareeSkirt;
    rightLeg = sareeSkirt;
  } else {
    leftLeg = new THREE.Mesh(legGeo, lowerMat);
    leftLeg.position.set(-0.14, 0.78, 0);
    leftLeg.castShadow = true;
    group.add(leftLeg);

    rightLeg = new THREE.Mesh(legGeo, lowerMat);
    rightLeg.position.set(0.14, 0.78, 0);
    rightLeg.castShadow = true;
    group.add(rightLeg);
  }

  return { group, limbs: { leftLeg, rightLeg, leftArm, rightArm } };
}

export function createGoldenDeer(): THREE.Group {
  const deer = new THREE.Group();
  const goldMat = getMat('#fbbf24', 0.28, 0.65, '#d97706');

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.65, 6, 12), goldMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.85;
  body.castShadow = true;
  deer.add(body);

  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.35, 4, 8), goldMat);
  neck.position.set(0, 1.18, 0.45);
  neck.rotation.x = 0.35;
  deer.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), goldMat);
  head.position.set(0, 1.44, 0.58);
  head.scale.set(0.85, 0.9, 1.3);
  deer.add(head);

  // Golden Antlers
  for (const ax of [-0.1, 0.1]) {
    const antler = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.38, 6), goldMat);
    antler.position.set(ax, 1.68, 0.52);
    antler.rotation.z = ax < 0 ? 0.35 : -0.35;
    deer.add(antler);
  }

  const dLegGeo = new THREE.CylinderGeometry(0.05, 0.035, 0.68, 6);
  for (const lx of [-0.16, 0.16]) {
    for (const lz of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(dLegGeo, goldMat);
      leg.position.set(lx, 0.34, lz);
      deer.add(leg);
    }
  }
  return deer;
}

export class HeroController {
  public pos: THREE.Vector3;
  public vel = new THREE.Vector3();
  public yaw = 0;
  public grounded = true;
  public group: THREE.Group;
  private limbs: CharacterLimbs;
  private walkTime = 0;
  private attackTimer = 0;
  private comboStep = 1;
  private scene: THREE.Scene;
  private currentRole: 'ravana' | 'rama' = 'rama';

  constructor(scene: THREE.Scene, x: number, z: number) {
    this.scene = scene;
    this.pos = new THREE.Vector3(x, getWalkableGroundY(x, z), z);
    const char = createMythicCharacter({
      skin: '#8b5e3c',
      upper: '#f59e0b',
      lower: '#ea580c',
      crown: true,
      bow: true,
    });
    this.group = char.group;
    this.limbs = char.limbs;
    this.group.position.copy(this.pos);
    scene.add(this.group);
  }

  setRole(role: 'ravana' | 'rama') {
    if (this.currentRole === role) return;
    this.currentRole = role;
    this.scene.remove(this.group);
    const char =
      role === 'ravana'
        ? createMythicCharacter({
            skin: '#c68b59',
            upper: '#1e1b4b',
            lower: '#eab308',
            crown: true,
            sword: true,
          })
        : createMythicCharacter({
            skin: '#d4a373',
            upper: '#ea580c',
            lower: '#f59e0b',
            crown: true,
            bow: true,
          });
    this.group = char.group;
    this.limbs = char.limbs;
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.yaw;
    this.scene.add(this.group);
  }

  triggerAttackAnim(combo = 1) {
    this.attackTimer = 0.34;
    this.comboStep = combo;
  }

  triggerDash() {
    this.vel.x += Math.sin(this.yaw) * 14;
    this.vel.z += Math.cos(this.yaw) * 14;
  }

  teleport(x: number, z: number) {
    this.pos.set(x, getWalkableGroundY(x, z), z);
    this.vel.set(0, 0, 0);
    this.group.position.copy(this.pos);
  }

  update(
    dt: number,
    input: { moveX: number; moveZ: number; sprint: boolean; jump: boolean },
    camYaw: number,
    colliders: WorldColliders
  ) {
    const fX = -Math.sin(camYaw);
    const fZ = -Math.cos(camYaw);
    const rX = Math.cos(camYaw);
    const rZ = -Math.sin(camYaw);

    let mx = fX * input.moveZ + rX * input.moveX;
    let mz = fZ * input.moveZ + rZ * input.moveX;
    const mag = Math.hypot(mx, mz);

    const speed = input.sprint ? 10.5 : 6.0;
    if (mag > 0.01) {
      mx /= mag;
      mz /= mag;
      this.vel.x = mx * speed;
      this.vel.z = mz * speed;

      const targetYaw = Math.atan2(mx, mz);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 11);
    } else {
      this.vel.x *= Math.max(0, 1 - dt * 14);
      this.vel.z *= Math.max(0, 1 - dt * 14);
    }

    if (input.jump && this.grounded) {
      this.vel.y = 7.2;
      this.grounded = false;
    }
    this.vel.y -= 19.6 * dt;

    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;
    this.pos.y += this.vel.y * dt;

    resolvePlayerCollisions(this.pos, 0.45, colliders);

    const groundY = getWalkableGroundY(this.pos.x, this.pos.z);
    if (this.pos.y <= groundY) {
      this.pos.y = groundY;
      this.vel.y = 0;
      this.grounded = true;
    }

    const horiz = Math.hypot(this.vel.x, this.vel.z);
    if (horiz > 0.4 && this.grounded) {
      this.walkTime += dt * (input.sprint ? 12 : 8);
      const s = Math.sin(this.walkTime) * 0.6;
      this.limbs.leftLeg.rotation.x = s;
      this.limbs.rightLeg.rotation.x = -s;
      this.limbs.leftArm.rotation.x = -s * 0.7;
      if (this.attackTimer <= 0) this.limbs.rightArm.rotation.x = s * 0.7;
    } else {
      this.limbs.leftLeg.rotation.x *= 0.82;
      this.limbs.rightLeg.rotation.x *= 0.82;
      this.limbs.leftArm.rotation.x *= 0.82;
      if (this.attackTimer <= 0) this.limbs.rightArm.rotation.x *= 0.82;
    }

    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
      const p = 1 - this.attackTimer / 0.34;
      if (this.currentRole === 'ravana') {
        const swing = -2.2 + p * 3.4;
        this.limbs.rightArm.rotation.x = swing;
        this.limbs.rightArm.rotation.z = this.comboStep === 2 ? -0.6 : 0.35;
        this.limbs.leftArm.rotation.x = -0.6;
      } else {
        this.limbs.leftArm.rotation.x = -1.45;
        this.limbs.rightArm.rotation.x = -1.35 + p * 0.45;
      }
    } else {
      this.limbs.rightArm.rotation.z *= 0.8;
    }

    this.group.position.copy(this.pos);
    this.group.rotation.y = this.yaw;
  }
}
