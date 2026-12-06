import * as THREE from 'three';
import { getRiverCenterZ, getTerrainHeight } from '../world/terrain';
import type { WorldColliders } from '../world/environment';

export const VALLEY_NATURAL_BORDER = 110;

export function getWalkableGroundY(x: number, z: number): number {
  const terrainY = getTerrainHeight(x, z);
  const bridgeZ = getRiverCenterZ(0);
  if (Math.abs(x) < 2.7 && Math.abs(z - bridgeZ) < 11.2) {
    return Math.max(terrainY, 0.54);
  }
  // Chitrakoot / Lanka Citadel Sandstone Platform (-48, -28), size 7x7, top at +0.82
  if (Math.abs(x + 48) <= 3.6 && Math.abs(z + 28) <= 3.6) {
    return terrainY + 0.82;
  }
  return terrainY;
}

export function resolvePlayerCollisions(
  pos: THREE.Vector3,
  radius: number,
  colliders: WorldColliders
): void {
  // Natural mountain rim border
  const r = Math.hypot(pos.x, pos.z);
  if (r > VALLEY_NATURAL_BORDER) {
    const scale = VALLEY_NATURAL_BORDER / r;
    pos.x *= scale;
    pos.z *= scale;
  }

  // Static boxes (hut, shrines, arches)
  for (const b of colliders.boxes) {
    if (pos.y > b.maxY) continue;
    const cx = Math.max(b.minX, Math.min(pos.x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const push = radius - dist;
      pos.x += (dx / dist) * push;
      pos.z += (dz / dist) * push;
    }
  }

  // Static cylinders (trees, pillars)
  for (const c of colliders.cylinders) {
    const dx = pos.x - c.x;
    const dz = pos.z - c.z;
    const minDist = radius + c.radius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      pos.x += (dx / dist) * push;
      pos.z += (dz / dist) * push;
    }
  }
}
