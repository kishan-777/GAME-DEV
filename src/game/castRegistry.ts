import * as THREE from 'three';
import { createMythicCharacter, createGoldenDeer } from './characters';
import { createWarBeast, createCelestialSteed, createJatayu, createPeacock } from './creatures';
import { getWalkableGroundY } from './physics';
import { getTerrainHeight } from '../world/terrain';

export interface CastMember {
  id: string;
  name: string;
  group: THREE.Group;
  chapters: number[]; // 0 = Prologue, 1..5 = Adhyays
}

/**
 * Maps every major character & creature from the film into their scene locations.
 * Shared geometries/materials keep draw calls low for lag-free 60 FPS gameplay.
 */
export function buildFilmCast(scene: THREE.Scene): {
  members: CastMember[];
  goldenDeer: THREE.Group;
  jatayu: { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh };
} {
  const members: CastMember[] = [];

  const place = (id: string, name: string, group: THREE.Group, x: number, z: number, chapters: number[], yOffset = 0) => {
    const y = getWalkableGroundY(x, z) + yOffset;
    group.position.set(x, y, z);
    group.visible = false;
    scene.add(group);
    members.push({ id, name, group, chapters });
  };

  // Prologue (0): Trimurti, Indra Dev, War Beast, Celestial Steed
  place('brahma', 'Lord Brahma', createMythicCharacter({ skin: '#e5b899', upper: '#f59e0b', lower: '#fef3c7', crown: true, beard: true }).group, -4, -74, [0], 2);
  place('vishnu', 'Lord Vishnu', createMythicCharacter({ skin: '#38bdf8', upper: '#eab308', lower: '#ca8a04', crown: true }).group, 0, -74, [0], 2.5);
  place('mahesh', 'Lord Shiva (Mahesh)', createMythicCharacter({ skin: '#cbd5e1', upper: '#78350f', lower: '#1e293b', staff: true }).group, 4, -74, [0], 2);
  place('indra', 'Indra Dev', createMythicCharacter({ skin: '#e5b899', upper: '#eab308', lower: '#f8fafc', crown: true, sword: true }).group, -42, -24, [0]);
  place('war_beast', 'Armored War Beast', createWarBeast(), -44, -22, [0]);
  place('celestial_steed', 'Celestial Winged Steed', createCelestialSteed(), -38, -26, [0], 1.5);

  // Adhyay 1 (Lanka): Kubera, Vibhishana & Royal War Elephant
  place('kubera', 'Kubera', createMythicCharacter({ skin: '#d4a373', upper: '#1e293b', lower: '#eab308', crown: true }).group, -48, -28, [1]);
  place('vibhishana', 'Vibhishana', createMythicCharacter({ skin: '#c29b70', upper: '#0f766e', lower: '#eab308', crown: true }).group, -52, -30, [1]);
  place('lanka_elephant', 'Gajaraja (War Elephant)', createWarBeast(), -40, -34, [1]);

  // Ambient Forest Wildlife across Vanvaas / Chitrakoot / Panchavati
  const deerCoords = [[-12, -34], [-22, -16], [18, 22], [26, 34], [52, 42], [-28, 30]];
  deerCoords.forEach(([dx, dz], i) => {
    place(`forest_deer_${i}`, 'Forest Deer', createGoldenDeer(), dx, dz, [2, 3, 4, 5]);
  });

  const peacockCoords = [[10, -56], [-18, -38], [28, 46], [48, 56]];
  peacockCoords.forEach(([px, pz], i) => {
    place(`peacock_${i}`, 'Peacock', createPeacock(), px, pz, [2, 3, 4, 5]);
  });

  place('jungle_elephant', 'Wild Forest Elephant', createWarBeast(), -26, 20, [2, 3, 4, 5]);

  // Adhyay 2 (Ayodhya -> Vangaman): Dasharatha, Kaikeyi, Manthara, Vashistha, Vishwamitra, Parashurama
  place('dasharatha', 'King Dasharatha', createMythicCharacter({ skin: '#d4a373', upper: '#b45309', lower: '#fef3c7', crown: true, beard: true }).group, -4, -80, [2]);
  place('kaikeyi', 'Queen Kaikeyi', createMythicCharacter({ skin: '#e0b48c', upper: '#7e22ce', lower: '#db2777', saree: true, crown: true }).group, -6, -82, [2]);
  place('manthara', 'Manthara', createMythicCharacter({ skin: '#b08968', upper: '#44403c', lower: '#292524', saree: true }).group, -8, -82, [2]);
  place('vashistha', 'Rishi Vashistha', createMythicCharacter({ skin: '#d4a373', upper: '#ea580c', lower: '#fef3c7', beard: true, staff: true }).group, 4, -80, [2]);
  place('vishwamitra', 'Rishi Vishwamitra', createMythicCharacter({ skin: '#c29b70', upper: '#c2410c', lower: '#92400e', beard: true, bow: true }).group, 6, -78, [2]);
  place('parashurama', 'Lord Parashurama', createMythicCharacter({ skin: '#d4a373', upper: '#9a3412', lower: '#78350f', beard: true, axe: true }).group, -10, -76, [2]);

  // Adhyay 2..5 Companions: Lakshmana, Mata Sita, Bharata, Rishi Agastya
  place('lakshmana', 'Lakshmana', createMythicCharacter({ skin: '#d6a47a', upper: '#0f766e', lower: '#b45309', bow: true }).group, 1.5, -72, [2, 3, 4, 5]);
  place('sita', 'Mata Sita', createMythicCharacter({ skin: '#e0b48c', upper: '#dc2626', lower: '#f59e0b', saree: true }).group, 37, 45, [2, 3, 4, 5]);
  place('bharata', 'Bharata', createMythicCharacter({ skin: '#d4a373', upper: '#ea580c', lower: '#fef3c7', turban: '#ec4899' }).group, -45, -26, [3]);
  place('agastya', 'Rishi Agastya', createMythicCharacter({ skin: '#c29b70', upper: '#c2410c', lower: '#92400e', beard: true, staff: true }).group, 32, 38, [4]);

  // Adhyay 4 & 5: Shurpanakha, Ravana (Sadhu), Golden Deer, Jatayu
  place('shurpanakha', 'Shurpanakha', createMythicCharacter({ skin: '#a16207', upper: '#166534', lower: '#ca8a04', saree: true }).group, 46, 36, [4]);
  place('ravana_sadhu', 'Ravana (Sadhu Disguise)', createMythicCharacter({ skin: '#c29b70', upper: '#ea580c', lower: '#9a3412', beard: true, staff: true }).group, 41, 46, [5]);

  const goldenDeer = createGoldenDeer();
  goldenDeer.position.set(64, getTerrainHeight(64, 54), 54);
  goldenDeer.visible = false;
  scene.add(goldenDeer);

  const jatayu = createJatayu();
  jatayu.group.position.set(64, getTerrainHeight(64, 54) + 9, 54);
  jatayu.group.visible = false;
  scene.add(jatayu.group);

  return { members, goldenDeer, jatayu };
}
