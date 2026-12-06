import * as THREE from 'three';
import { getWalkableGroundY } from './physics';
import type { CharacterLimbs } from './characters';

export type WeaponType = 'sword' | 'bow';

export interface EnemyUnit {
  id: string;
  name: string;
  group: THREE.Group;
  limbs?: CharacterLimbs;
  pos: THREE.Vector3;
  hp: number;
  maxHp: number;
  speed: number;
  attackRange: number;
  attackCooldown: number;
  swingTimer: number;
  walkPhase: number;
  alive: boolean;
}

interface ArrowProj {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  life: number;
}

export class CombatSystem {
  public enemies: EnemyUnit[] = [];
  public comboStep = 0;
  private arrows: ArrowProj[] = [];
  private sparks: SparkParticle[] = [];
  private rings: ShockwaveRing[] = [];
  private slashMesh: THREE.Mesh;
  private slashTimer = 0;
  private attackCooldown = 0;
  private scene: THREE.Scene;

  private sparkGeo = new THREE.SphereGeometry(0.09, 6, 6);
  private sparkMat = new THREE.MeshBasicMaterial({ color: '#fb923c' });

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.slashMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.1, 6, 18, Math.PI * 0.9),
      new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.9 })
    );
    this.slashMesh.rotation.x = Math.PI / 2;
    this.slashMesh.visible = false;
    scene.add(this.slashMesh);
  }

  clearEnemies() {
    for (const e of this.enemies) this.scene.remove(e.group);
    this.enemies = [];
    for (const a of this.arrows) this.scene.remove(a.mesh);
    this.arrows = [];
    for (const s of this.sparks) this.scene.remove(s.mesh);
    this.sparks = [];
    for (const r of this.rings) this.scene.remove(r.mesh);
    this.rings = [];
  }

  spawnEnemy(
    id: string,
    name: string,
    group: THREE.Group,
    x: number,
    z: number,
    hp: number,
    speed = 3.6,
    limbs?: CharacterLimbs
  ) {
    const y = getWalkableGroundY(x, z);
    group.position.set(x, y, z);
    this.scene.add(group);
    this.enemies.push({
      id,
      name,
      group,
      limbs,
      pos: group.position,
      hp,
      maxHp: hp,
      speed,
      attackRange: 2.6,
      attackCooldown: 0.4,
      swingTimer: 0,
      walkPhase: Math.random() * 6,
      alive: true,
    });
  }

  triggerAttack(weapon: WeaponType, origin: THREE.Vector3, yaw: number): number {
    if (this.attackCooldown > 0) return 0;
    this.comboStep = (this.comboStep % 3) + 1;

    if (weapon === 'sword') {
      this.attackCooldown = 0.34;
      this.slashTimer = 0.22;
      this.slashMesh.position.set(origin.x, origin.y + 1.15, origin.z);
      this.slashMesh.rotation.z = -yaw + (this.comboStep === 2 ? -0.4 : 0.2);
      this.slashMesh.scale.setScalar(this.comboStep === 3 ? 1.35 : 1.0);
      (this.slashMesh.material as THREE.MeshBasicMaterial).color.set(
        this.comboStep === 3 ? '#f43f5e' : '#fbbf24'
      );
      this.slashMesh.visible = true;

      if (this.comboStep === 3) {
        this._spawnShockwave(origin.x, origin.y + 0.15, origin.z, '#f59e0b');
      }

      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      const dmg = this.comboStep === 3 ? 45 : 30;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const dx = e.pos.x - origin.x;
        const dz = e.pos.z - origin.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 4.2 && (dx * fx + dz * fz) / Math.max(0.1, dist) > 0.05) {
          this._damageEnemy(e, dmg, fx, fz);
        }
      }
    } else {
      this.attackCooldown = 0.28;
      const count = this.comboStep === 3 ? 3 : 1; // 3rd shot fires a Triple Golden Astra volley!
      for (let i = 0; i < count; i++) {
        const spread = count === 3 ? (i - 1) * 0.14 : 0;
        const shotYaw = yaw + spread;
        const arrow = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, 1.25, 6),
          new THREE.MeshBasicMaterial({ color: count === 3 ? '#fb923c' : '#fde047' })
        );
        arrow.rotation.x = Math.PI / 2;
        arrow.rotation.z = -shotYaw;
        arrow.position.set(origin.x, origin.y + 1.35, origin.z);
        this.scene.add(arrow);

        const speed = 34;
        this.arrows.push({
          mesh: arrow,
          vel: new THREE.Vector3(Math.sin(shotYaw) * speed, 0, Math.cos(shotYaw) * speed),
          life: 1.6,
        });
      }
    }
    return this.comboStep;
  }

  private _spawnShockwave(x: number, y: number, z: number, color: string) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 0.75, 24),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    this.scene.add(ring);
    this.rings.push({ mesh: ring, life: 0.35 });
  }

  private _spawnSparks(x: number, y: number, z: number, count = 8) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.sparkGeo, this.sparkMat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.sparks.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 9, 2 + Math.random() * 6, (Math.random() - 0.5) * 9),
        life: 0.35 + Math.random() * 0.2,
      });
    }
  }

  private _damageEnemy(e: EnemyUnit, dmg: number, kx: number, kz: number) {
    e.hp = Math.max(0, e.hp - dmg);
    e.pos.x += kx * 1.25;
    e.pos.z += kz * 1.25;
    this._spawnSparks(e.pos.x, e.pos.y + 1.2, e.pos.z, 10);
    if (e.hp <= 0) {
      e.alive = false;
      e.group.rotation.x = -Math.PI / 2;
      e.group.position.y += 0.35;
    }
  }

  update(dt: number, playerPos: THREE.Vector3, onPlayerHit: (dmg: number) => void) {
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.slashTimer > 0) {
      this.slashTimer -= dt;
      if (this.slashTimer <= 0) this.slashMesh.visible = false;
    }

    // Update shockwaves
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      r.mesh.scale.addScalar(dt * 14);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, r.life / 0.35);
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        this.rings.splice(i, 1);
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      s.vel.y -= 18 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        this.sparks.splice(i, 1);
      }
    }

    // Update arrows
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i];
      a.life -= dt;
      a.mesh.position.addScaledVector(a.vel, dt);

      let hit = false;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (Math.hypot(a.mesh.position.x - e.pos.x, a.mesh.position.z - e.pos.z) < 1.8) {
          const dir = a.vel.clone().normalize();
          this._damageEnemy(e, 38, dir.x, dir.z);
          hit = true;
          break;
        }
      }

      if (hit || a.life <= 0) {
        this.scene.remove(a.mesh);
        this.arrows.splice(i, 1);
      }
    }

    // Update Enemy AI & Limb Animations
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.attackCooldown > 0) e.attackCooldown -= dt;

      const dx = playerPos.x - e.pos.x;
      const dz = playerPos.z - e.pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 32 && dist > e.attackRange) {
        e.pos.x += (dx / dist) * e.speed * dt;
        e.pos.z += (dz / dist) * e.speed * dt;
        e.pos.y = getWalkableGroundY(e.pos.x, e.pos.z);
        e.group.rotation.y = Math.atan2(dx, dz);

        if (e.limbs) {
          e.walkPhase += dt * 8;
          const sw = Math.sin(e.walkPhase) * 0.55;
          e.limbs.leftLeg.rotation.x = sw;
          e.limbs.rightLeg.rotation.x = -sw;
          e.limbs.leftArm.rotation.x = -sw * 0.6;
          if (e.swingTimer <= 0) e.limbs.rightArm.rotation.x = sw * 0.6;
        }
      } else if (dist <= e.attackRange && e.attackCooldown <= 0) {
        e.attackCooldown = 1.05;
        e.swingTimer = 0.3;
        onPlayerHit(16);
      }

      if (e.swingTimer > 0 && e.limbs) {
        e.swingTimer -= dt;
        const p = 1 - e.swingTimer / 0.3;
        e.limbs.rightArm.rotation.x = -1.8 + p * 2.8;
      }
    }

    // Keep enemies separated
    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < this.enemies.length; j++) {
        const b = this.enemies[j];
        if (!b.alive) continue;
        const sx = b.pos.x - a.pos.x;
        const sz = b.pos.z - a.pos.z;
        const sd = Math.hypot(sx, sz);
        if (sd < 1.7 && sd > 0.01) {
          const push = (1.7 - sd) * 0.5;
          a.pos.x -= (sx / sd) * push;
          a.pos.z -= (sz / sd) * push;
          b.pos.x += (sx / sd) * push;
          b.pos.z += (sz / sd) * push;
        }
      }
    }
  }

  remainingCount(): number {
    return this.enemies.filter((e) => e.alive).length;
  }

  allDefeated(): boolean {
    return this.enemies.length > 0 && this.enemies.every((e) => !e.alive);
  }
}
