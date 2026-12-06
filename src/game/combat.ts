import * as THREE from 'three';
import { getWalkableGroundY } from './physics';

export type WeaponType = 'sword' | 'bow';

export interface EnemyUnit {
  id: string;
  name: string;
  group: THREE.Group;
  pos: THREE.Vector3;
  hp: number;
  maxHp: number;
  speed: number;
  attackRange: number;
  attackCooldown: number;
  alive: boolean;
}

interface ArrowProj {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

export class CombatSystem {
  public enemies: EnemyUnit[] = [];
  private arrows: ArrowProj[] = [];
  private slashMesh: THREE.Mesh;
  private slashTimer = 0;
  private attackCooldown = 0;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.slashMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.08, 6, 16, Math.PI * 0.85),
      new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.85 })
    );
    this.slashMesh.rotation.x = Math.PI / 2;
    this.slashMesh.visible = false;
    scene.add(this.slashMesh);
  }

  clearEnemies() {
    for (const e of this.enemies) {
      this.scene.remove(e.group);
    }
    this.enemies = [];
    for (const a of this.arrows) {
      this.scene.remove(a.mesh);
    }
    this.arrows = [];
  }

  spawnEnemy(id: string, name: string, group: THREE.Group, x: number, z: number, hp: number, speed = 3.6) {
    const y = getWalkableGroundY(x, z);
    group.position.set(x, y, z);
    this.scene.add(group);
    this.enemies.push({
      id,
      name,
      group,
      pos: group.position,
      hp,
      maxHp: hp,
      speed,
      attackRange: 2.6,
      attackCooldown: 0,
      alive: true,
    });
  }

  triggerAttack(weapon: WeaponType, origin: THREE.Vector3, yaw: number) {
    if (this.attackCooldown > 0) return;

    if (weapon === 'sword') {
      this.attackCooldown = 0.42;
      this.slashTimer = 0.18;
      this.slashMesh.position.set(origin.x, origin.y + 1.15, origin.z);
      this.slashMesh.rotation.z = -yaw + Math.PI * 0.1;
      this.slashMesh.visible = true;

      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const dx = e.pos.x - origin.x;
        const dz = e.pos.z - origin.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 3.6 && (dx * fx + dz * fz) / Math.max(0.1, dist) > 0.15) {
          this._damageEnemy(e, 34, fx, fz);
        }
      }
    } else {
      this.attackCooldown = 0.35;
      const arrow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6),
        new THREE.MeshBasicMaterial({ color: '#fde047' })
      );
      arrow.rotation.x = Math.PI / 2;
      arrow.rotation.z = -yaw;
      arrow.position.set(origin.x, origin.y + 1.35, origin.z);
      this.scene.add(arrow);

      const speed = 32;
      this.arrows.push({
        mesh: arrow,
        vel: new THREE.Vector3(Math.sin(yaw) * speed, 0, Math.cos(yaw) * speed),
        life: 1.6,
      });
    }
  }

  private _damageEnemy(e: EnemyUnit, dmg: number, kx: number, kz: number) {
    e.hp = Math.max(0, e.hp - dmg);
    e.pos.x += kx * 1.1;
    e.pos.z += kz * 1.1;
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

    // Update arrows
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i];
      a.life -= dt;
      a.mesh.position.addScaledVector(a.vel, dt);

      let hit = false;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (Math.hypot(a.mesh.position.x - e.pos.x, a.mesh.position.z - e.pos.z) < 1.6) {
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

    // Update Enemy AI
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.attackCooldown > 0) e.attackCooldown -= dt;

      const dx = playerPos.x - e.pos.x;
      const dz = playerPos.z - e.pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 28 && dist > e.attackRange) {
        e.pos.x += (dx / dist) * e.speed * dt;
        e.pos.z += (dz / dist) * e.speed * dt;
        e.pos.y = getWalkableGroundY(e.pos.x, e.pos.z);
        e.group.rotation.y = Math.atan2(dx, dz);
      } else if (dist <= e.attackRange && e.attackCooldown <= 0) {
        e.attackCooldown = 1.4;
        onPlayerHit(10);
      }
    }

    // Keep enemies separated so they don't clip into each other
    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < this.enemies.length; j++) {
        const b = this.enemies[j];
        if (!b.alive) continue;
        const sx = b.pos.x - a.pos.x;
        const sz = b.pos.z - a.pos.z;
        const sd = Math.hypot(sx, sz);
        if (sd < 1.5 && sd > 0.01) {
          const push = (1.5 - sd) * 0.5;
          a.pos.x -= (sx / sd) * push;
          a.pos.z -= (sz / sd) * push;
          b.pos.x += (sx / sd) * push;
          b.pos.z += (sz / sd) * push;
        }
      }
    }
  }

  allDefeated(): boolean {
    return this.enemies.length > 0 && this.enemies.every((e) => !e.alive);
  }
}
