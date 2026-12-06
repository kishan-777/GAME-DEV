import './styles.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildTerrain, getTerrainHeight } from './world/terrain';
import { buildSacredEnvironment } from './world/environment';
import { SkyTimeSystem } from './world/timeOfDay';
import {
  HeroController,
  createMythicCharacter,
} from './game/characters';
import { createForestGiant } from './game/creatures';
import { buildFilmCast } from './game/castRegistry';
import { CombatSystem } from './game/combat';
import { getWalkableGroundY } from './game/physics';
import { CHAPTERS, PROLOGUE_BEATS, type ChapterDef, type Lang } from './story/chapters';
import { FilmAudioPlayer } from './story/audioPlayer';
import { CinematicDirector } from './story/cinematic';
import { TouchControls } from './ui/touchControls';

const root = document.getElementById('canvas-root')!;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
root.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 400);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.42, // strength
  0.55, // radius
  0.82  // threshold
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const { waterMesh } = buildTerrain(scene);
const { colliders, particles, hemi, sun } = buildSacredEnvironment(scene);
const skyTime = new SkyTimeSystem(scene, hemi, sun);

// Protagonist & Combat
const hero = new HeroController(scene, -24, -28);
const combat = new CombatSystem(scene);
const audioPlayer = new FilmAudioPlayer();
const cinematic = new CinematicDirector(audioPlayer);

const touchControls = new TouchControls({
  onAttack: () => {
    if (!inGame || dialogueActive || cinematic.active) return;
      combat.triggerAttack(activeChapter.weapon, hero.pos, hero.yaw);
  },
  onInteract: () => {
    if (!inGame || dialogueActive || cinematic.active) return;
      const canTalk = !activeChapter.hasBattle || combat.allDefeated();
    const d = Math.hypot(hero.pos.x - activeChapter.target.x, hero.pos.z - activeChapter.target.z);
    if (canTalk && d < 6.0) beginDialogue();
  },
});

// Story Companions & Full Film Cast Registry
const { members: castMembers, goldenDeer, jatayu } = buildFilmCast(scene);

function updateCastVisibility(chapterId: number) {
  for (const m of castMembers) {
    m.group.visible = m.chapters.includes(chapterId);
  }
  const lak = castMembers.find((m) => m.id === 'lakshmana');
  if (lak) {
    if (chapterId === 2) {
      lak.group.position.set(1.5, getWalkableGroundY(1.5, -72), -72);
    } else {
      lak.group.position.set(39, getWalkableGroundY(39, 44), 44);
    }
  }
  goldenDeer.visible = chapterId === 5;
  jatayu.group.visible = chapterId === 5;
}

// Sacred Golden Waypoint Beacon
const beacon = new THREE.Mesh(
  new THREE.CylinderGeometry(0.85, 0.85, 22, 16, 1, true),
  new THREE.MeshBasicMaterial({
    color: '#fbbf24',
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  })
);
scene.add(beacon);

// UI Elements
const titleScreen = document.getElementById('title-screen')!;
const hud = document.getElementById('hud')!;
const chapterListEl = document.getElementById('chapter-list')!;
const hudChapterTitle = document.getElementById('hud-chapter-title')!;
const hudObjective = document.getElementById('hud-objective')!;
const weaponPill = document.getElementById('weapon-pill')!;
const hpFill = document.getElementById('hp-fill')!;
const interactPill = document.getElementById('interact-pill')!;
const interactText = document.getElementById('interact-text')!;
const captionBox = document.getElementById('caption-box')!;
const captionSpeaker = document.getElementById('caption-speaker')!;
const captionLine = document.getElementById('caption-line')!;
const audioStatus = document.getElementById('audio-status')!;
const chapterEndModal = document.getElementById('chapter-end-modal')!;
const endChapterName = document.getElementById('end-chapter-name')!;
const endChapterDesc = document.getElementById('end-chapter-desc')!;

// Game State
let lang: Lang = 'hi';
let selectedChapterIdx = 0;
let activeChapter: ChapterDef = CHAPTERS[0];
let inGame = false;
let dialogueActive = false;
let lineIdx = 0;
let playerHp = 100;
let playerDead = false;
let currentWave = 1;
const TOTAL_WAVES = 3;

interface QuestSeal {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  collected: boolean;
  label: string;
}
let activeSeals: QuestSeal[] = [];

let camYaw = Math.PI;
let camPitch = 0.28;
let isDragging = false;
const currentCamPos = new THREE.Vector3(0, 12, -94);
const keys = new Set<string>();

function tryPointerLock() {
  try {
    const res = renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
    if (res && typeof res.catch === 'function') res.catch(() => {});
  } catch {
    // Ignore pointer lock errors
  }
}

function renderChapterCards() {
  chapterListEl.innerHTML = '';
  CHAPTERS.forEach((ch, idx) => {
    const card = document.createElement('div');
    card.className = `chapter-card${idx === selectedChapterIdx ? ' selected' : ''}`;
    card.innerHTML = `<div class="ch-name">${ch.titleHi}</div><div class="ch-sub">${ch.subtitleHi}</div>`;
    card.addEventListener('click', () => {
      selectedChapterIdx = idx;
      renderChapterCards();
    });
    chapterListEl.appendChild(card);
  });
}

function clearSeals() {
  for (const s of activeSeals) scene.remove(s.mesh);
  activeSeals = [];
}

function spawnChapterSeals(chId: number) {
  clearSeals();
  const specs: { x: number; z: number; label: string; color: string }[] =
    chId === 1
      ? [
          { x: -58, z: -18, label: 'Activate West Tower Seal', color: '#fbbf24' },
          { x: -38, z: -18, label: 'Activate East Tower Seal', color: '#fbbf24' },
        ]
      : chId === 3
      ? [
          { x: -36, z: -20, label: 'Destroy Cursed Totem I', color: '#ef4444' },
          { x: -58, z: -36, label: 'Destroy Cursed Totem II', color: '#ef4444' },
        ]
      : chId === 4
      ? [
          { x: 28, z: 36, label: 'Light Sacred Diya I', color: '#fb923c' },
          { x: 46, z: 54, label: 'Light Sacred Diya II', color: '#fb923c' },
        ]
      : [];

  for (const sp of specs) {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65, 0),
      new THREE.MeshStandardMaterial({ color: sp.color, emissive: sp.color, emissiveIntensity: 1.4 })
    );
    mesh.position.set(sp.x, getWalkableGroundY(sp.x, sp.z) + 1.2, sp.z);
    scene.add(mesh);
    activeSeals.push({ mesh, x: sp.x, z: sp.z, collected: false, label: sp.label });
  }
}

function allSealsDone(): boolean {
  return activeSeals.every((s) => s.collected);
}

function updateObjectiveUI() {
  const readyToTalk = (!activeChapter.hasBattle || (currentWave >= TOTAL_WAVES && combat.allDefeated())) && allSealsDone();
  if (readyToTalk && activeChapter.battleObjectiveHi) {
    hudObjective.textContent = lang === 'hi' ? activeChapter.battleObjectiveHi : activeChapter.battleObjectiveEn!;
  } else if (activeChapter.hasBattle) {
    const doneSeals = activeSeals.filter((s) => s.collected).length;
    const sealTxt = activeSeals.length > 0 ? ` • Seals: ${doneSeals}/${activeSeals.length}` : '';
    const base = lang === 'hi' ? activeChapter.objectiveHi : activeChapter.objectiveEn;
    hudObjective.textContent = `${base} (Wave ${currentWave}/${TOTAL_WAVES} • Enemies: ${combat.remainingCount()}${sealTxt})`;
  } else {
    hudObjective.textContent = lang === 'hi' ? activeChapter.objectiveHi : activeChapter.objectiveEn;
  }
}

function setLanguage(next: Lang) {
  lang = next;
  document.getElementById('lang-hi-btn')!.classList.toggle('active', lang === 'hi');
  document.getElementById('lang-en-btn')!.classList.toggle('active', lang === 'en');
  if (inGame) {
    updateObjectiveUI();
    if (dialogueActive) void showCurrentLine();
  }
}

function spawnChapterEnemies(ch: ChapterDef, wave = 1) {
  combat.clearEnemies();
  if (ch.id === 1) {
    const coords =
      wave === 1
        ? [[-6, 6], [6, 6], [-3, 11], [4, 11]]
        : [[-8, 4], [8, 4], [-5, 10], [5, 10], [0, 13]];
    for (const [dx, dz] of coords) {
      const guard = createMythicCharacter({
        skin: '#c29b70',
        upper: wave === 2 ? '#7f1d1d' : '#334155',
        lower: '#1e293b',
        crown: true,
        sword: true,
      });
      combat.spawnEnemy(
        `guard_${wave}_${dx}_${dz}`,
        wave === 2 ? 'Royal Yaksha Guard' : 'Lanka Guard',
        guard.group,
        ch.target.x + dx,
        ch.target.z + dz,
        wave === 2 ? 90 : 65,
        3.6,
        guard.limbs
      );
    }
  } else if (ch.id === 3) {
    if (wave < 3) {
      for (const [dx, dz] of [[-7, 5], [7, 5], [-4, 10], [4, 10]]) {
        const rak = createMythicCharacter({ skin: '#3f3f46', upper: '#365314', lower: '#18181b', sword: true });
        combat.spawnEnemy(`scout_${wave}_${dx}`, 'Forest Rakshasa', rak.group, ch.target.x + dx, ch.target.z + dz, 75, 3.8, rak.limbs);
      }
    } else {
      const giant = createForestGiant();
      combat.spawnEnemy('viradha', 'Viradha (Boss)', giant, ch.target.x + 8, ch.target.z + 6, 210, 3.2);
      for (const [dx, dz] of [[-6, 8], [6, 10]]) {
        const rak = createMythicCharacter({ skin: '#3f3f46', upper: '#7f1d1d', lower: '#18181b', sword: true });
        combat.spawnEnemy(`w3_rak_${dx}`, 'Rakshasa Guard', rak.group, ch.target.x + dx, ch.target.z + dz, 85, 3.8, rak.limbs);
      }
    }
  } else if (ch.id === 4) {
    const coords =
      wave === 1
        ? [[-8, -6], [8, -6], [-4, -12], [4, -12]]
        : [[-10, -5], [10, -5], [-5, -11], [5, -11], [0, -14]];
    for (const [dx, dz] of coords) {
      const rak = createMythicCharacter({ skin: '#3f3f46', upper: '#7f1d1d', lower: '#18181b', sword: true });
      combat.spawnEnemy(
        `rak_${wave}_${dx}_${dz}`,
        wave === 2 ? 'Khara-Dushana Legion' : 'Rakshasa Vanguard',
        rak.group,
        ch.target.x + dx,
        ch.target.z + dz,
        wave === 2 ? 95 : 75,
        4.0,
        rak.limbs
      );
    }
  }
}

function launchChapter(idx: number) {
  selectedChapterIdx = idx;
  activeChapter = CHAPTERS[idx];
  inGame = true;
  dialogueActive = false;
  playerHp = 100;
  playerDead = false;
  currentWave = 1;
  skyTime.hour = activeChapter.startHour;
  hpFill.style.width = '100%';
  document.getElementById('next-chapter-btn')!.classList.remove('hidden');
  audioPlayer.stop();

  titleScreen.classList.add('hidden');
  chapterEndModal.classList.add('hidden');
  captionBox.classList.add('hidden');
  hud.classList.remove('hidden');

  hero.setRole(activeChapter.heroRole);
  hero.teleport(activeChapter.spawn.x, activeChapter.spawn.z);
  hudChapterTitle.textContent = activeChapter.titleHi;
  weaponPill.textContent = activeChapter.weaponLabel;
  document.getElementById('touch-attack-btn')!.textContent =
    activeChapter.weapon === 'sword' ? '⚔️' : '🏹';
  touchControls.setVisible(true);

  spawnChapterEnemies(activeChapter, 1);
  spawnChapterSeals(activeChapter.id);
  updateObjectiveUI();

  const ty = getWalkableGroundY(activeChapter.target.x, activeChapter.target.z);
  beacon.position.set(activeChapter.target.x, ty + 11, activeChapter.target.z);
  beacon.visible = true;

  updateCastVisibility(activeChapter.id);

  // Play chapter opening narration at the start of the chapter (never on idle)
  if (activeChapter.id > 1) {
    if (document.pointerLockElement) document.exitPointerLock();
    cinematic.start([activeChapter.idleBeat], true, lang, () => {
      tryPointerLock();
    });
  } else {
    tryPointerLock();
  }
}

function startWithPrologue(idx: number) {
  titleScreen.classList.add('hidden');
  hud.classList.add('hidden');
  inGame = true;
  updateCastVisibility(0);
  if (document.pointerLockElement) document.exitPointerLock();

  cinematic.start(PROLOGUE_BEATS, false, lang, () => {
    launchChapter(idx);
  });
}

async function showCurrentLine() {
  const line = activeChapter.lines[lineIdx];
  const speaker = lang === 'hi' ? line.speakerHi : line.speakerEn;
  const text = lang === 'hi' ? line.textHi : line.textEn;
  captionSpeaker.textContent = speaker;
  captionLine.textContent = text;

  const voiceUrl = lang === 'hi' ? line.voiceHi : line.voiceEn;
  const played = await audioPlayer.playClip(voiceUrl || line.audioFile);
  if (played) {
    audioStatus.textContent = '🔊 Neural Voice Playing';
  } else {
    audioPlayer.speakDialogue(text, speaker, lang);
    audioStatus.textContent = '🗣️ Voice & Caption Mode';
  }
}

function beginDialogue() {
  dialogueActive = true;
  lineIdx = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  captionBox.classList.remove('hidden');
  interactPill.classList.add('hidden');
  void showCurrentLine();
}

function advanceDialogue() {
  if (cinematic.active) {
    cinematic.advance(lang);
    return;
  }
  lineIdx++;
  if (lineIdx < activeChapter.lines.length) {
    void showCurrentLine();
  } else {
    dialogueActive = false;
    audioPlayer.stop();
    captionBox.classList.add('hidden');
    beacon.visible = false;

    endChapterName.textContent = activeChapter.titleHi;
    endChapterDesc.textContent = lang === 'hi' ? activeChapter.completionHi : activeChapter.completionEn;
    const nextBtn = document.getElementById('next-chapter-btn')!;
    nextBtn.textContent =
      selectedChapterIdx < CHAPTERS.length - 1 ? 'Next Adhyay' : 'Back to Adhyay Menu';
    chapterEndModal.classList.remove('hidden');
  }
}

// Event Listeners
document.getElementById('lang-hi-btn')!.addEventListener('click', () => setLanguage('hi'));
document.getElementById('lang-en-btn')!.addEventListener('click', () => setLanguage('en'));
document.getElementById('hud-lang-btn')!.addEventListener('click', () => {
  setLanguage(lang === 'hi' ? 'en' : 'hi');
});
const timeBtn = document.getElementById('hud-time-btn')!;
timeBtn.addEventListener('click', () => {
  timeBtn.textContent = skyTime.cyclePreset();
});
const fsBtn = document.getElementById('hud-fullscreen-btn')!;
fsBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    void document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    void document.exitFullscreen?.().catch(() => {});
  }
});
document.getElementById('hud-story-btn')!.addEventListener('click', () => {
  if (cinematic.active || dialogueActive) return;
  if (document.pointerLockElement) document.exitPointerLock();
  cinematic.start([activeChapter.idleBeat], true, lang, () => {
    });
});
document.getElementById('hud-menu-btn')!.addEventListener('click', () => {
  inGame = false;
  cinematic.stop();
  audioPlayer.stop();
  if (document.pointerLockElement) document.exitPointerLock();
  hud.classList.add('hidden');
  titleScreen.classList.remove('hidden');
  renderChapterCards();
});
document.getElementById('begin-btn')!.addEventListener('click', () => {
  if (selectedChapterIdx === 0) {
    startWithPrologue(0);
  } else {
    launchChapter(selectedChapterIdx);
  }
});
document.getElementById('caption-next-btn')!.addEventListener('click', advanceDialogue);
document.getElementById('replay-chapter-btn')!.addEventListener('click', () => {
  launchChapter(selectedChapterIdx);
});
document.getElementById('next-chapter-btn')!.addEventListener('click', () => {
  if (selectedChapterIdx < CHAPTERS.length - 1) {
    launchChapter(selectedChapterIdx + 1);
  } else {
    inGame = false;
    chapterEndModal.classList.add('hidden');
    hud.classList.add('hidden');
    titleScreen.classList.remove('hidden');
    renderChapterCards();
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  touchControls.setVisible(inGame && !dialogueActive && !cinematic.active);
});

// Touch camera orbit on 3D canvas
let camTouchId: number | null = null;
let lastTouchPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('touchstart', (e) => {
  if (!inGame || dialogueActive || cinematic.active) return;
  if (camTouchId === null && e.changedTouches.length > 0) {
    const t = e.changedTouches[0];
    camTouchId = t.identifier;
    lastTouchPos = { x: t.clientX, y: t.clientY };
  }
}, { passive: true });

renderer.domElement.addEventListener('touchmove', (e) => {
  if (camTouchId === null || !inGame || dialogueActive || cinematic.active) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    if (t.identifier === camTouchId) {
          const dx = t.clientX - lastTouchPos.x;
      const dy = t.clientY - lastTouchPos.y;
      lastTouchPos = { x: t.clientX, y: t.clientY };
      camYaw -= dx * 0.0055;
      camPitch = Math.max(-0.65, Math.min(1.22, camPitch + dy * 0.0045));
      break;
    }
  }
}, { passive: true });

const clearCamTouch = (e: TouchEvent) => {
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === camTouchId) {
      camTouchId = null;
      break;
    }
  }
};
renderer.domElement.addEventListener('touchend', clearCamTouch);
renderer.domElement.addEventListener('touchcancel', clearCamTouch);

window.addEventListener('keydown', (e) => {
  if (!inGame) return;

  if (cinematic.active) {
    if (e.code === 'Space' || e.code === 'Escape') {
      cinematic.stop();
    }
    return;
  }

  if (e.code === 'KeyT' && !dialogueActive) {
    timeBtn.textContent = skyTime.cyclePreset();
  }
  if (e.code === 'KeyE' && !dialogueActive) {
    // Check seal / totem interaction first
    for (const s of activeSeals) {
      if (!s.collected && Math.hypot(hero.pos.x - s.x, hero.pos.z - s.z) < 3.8) {
        s.collected = true;
        s.mesh.visible = false;
        updateObjectiveUI();
        return;
      }
    }
    const canTalk = (!activeChapter.hasBattle || (currentWave >= TOTAL_WAVES && combat.allDefeated())) && allSealsDone();
    const d = Math.hypot(hero.pos.x - activeChapter.target.x, hero.pos.z - activeChapter.target.z);
    if (canTalk && d < 6.0) beginDialogue();
  }
  if (e.code === 'KeyF' && !dialogueActive) {
    const step = combat.triggerAttack(activeChapter.weapon, hero.pos, hero.yaw);
    if (step > 0) hero.triggerAttackAnim(step);
  }
  if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !keys.has(e.code) && !dialogueActive) {
    hero.triggerDash();
  }
  keys.add(e.code);
});

window.addEventListener('keyup', (e) => keys.delete(e.code));

renderer.domElement.addEventListener('mousedown', (e) => {
  if (!inGame) return;
  if (cinematic.active || dialogueActive) return;

  if (e.button === 0 && document.pointerLockElement === renderer.domElement) {
    const step = combat.triggerAttack(activeChapter.weapon, hero.pos, hero.yaw);
    if (step > 0) hero.triggerAttackAnim(step);
  }
  isDragging = true;
  if (document.pointerLockElement !== renderer.domElement) tryPointerLock();
});

window.addEventListener('mouseup', () => {
  isDragging = false;
});

window.addEventListener('mousemove', (e) => {
  if (!inGame || dialogueActive || cinematic.active) return;
  if (document.pointerLockElement === renderer.domElement || isDragging) {
    camYaw -= e.movementX * 0.0032;
    camPitch = Math.max(-0.65, Math.min(1.22, camPitch + e.movementY * 0.0026));
  }
});

renderChapterCards();

// Fixed-timestep loop
let last = performance.now();
let acc = 0;
const FIXED_DT = 1 / 60;

function animate(now: number) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  waterMesh.position.y = -0.55 + Math.sin(now * 0.0018) * 0.05;
  particles.rotation.y += dt * 0.025;
  skyTime.update(dt);
  timeBtn.textContent = skyTime.getLabel();

  if (goldenDeer.visible) {
    goldenDeer.position.y = getTerrainHeight(64, 54) + Math.abs(Math.sin(now * 0.004)) * 0.45;
    goldenDeer.rotation.y += dt * 0.6;
  }

  if (jatayu.group.visible) {
    const flap = Math.sin(now * 0.006) * 0.45;
    jatayu.leftWing.rotation.z = flap;
    jatayu.rightWing.rotation.z = -flap;
    jatayu.group.position.x = 64 + Math.cos(now * 0.0008) * 8;
    jatayu.group.position.z = 54 + Math.sin(now * 0.0008) * 8;
    jatayu.group.rotation.y = -now * 0.0008;
  }

  if (beacon.visible) beacon.rotation.y += dt * 1.4;

  // Cinematic Story Mode camera override
  if (cinematic.active) {
    const camState = cinematic.update(dt, lang);
    if (camState) {
      currentCamPos.lerp(
        new THREE.Vector3(camState.camPos.x, camState.camPos.y, camState.camPos.z),
        Math.min(1, dt * 4)
      );
      camera.position.copy(currentCamPos);
      camera.lookAt(camState.lookAt.x, camState.lookAt.y, camState.lookAt.z);
    }
    composer.render();
    return;
  }

  if (inGame && !dialogueActive && !playerDead) {
    acc += dt;
    while (acc >= FIXED_DT) {
      const kZ =
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const kX =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);

      const moveX = kX !== 0 ? kX : touchControls.state.moveX;
      const moveZ = kZ !== 0 ? kZ : touchControls.state.moveZ;
      const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || touchControls.state.sprint;
      const jump = keys.has('Space') || touchControls.state.jump;

      hero.update(
        FIXED_DT,
        { moveX, moveZ, sprint, jump },
        camYaw,
        colliders
      );

      combat.update(FIXED_DT, hero.pos, (dmg) => {
        if (playerDead) return;
        playerHp = Math.max(0, playerHp - dmg);
        hpFill.style.width = `${playerHp}%`;
        if (playerHp <= 0) {
          playerDead = true;
          if (document.pointerLockElement) document.exitPointerLock();
          document.getElementById('end-chapter-name')!.textContent = 'DEFEATED IN BATTLE';
          document.getElementById('end-chapter-desc')!.textContent =
            'Your warrior has fallen. Gather your strength and replay the Adhyay!';
          document.getElementById('next-chapter-btn')!.classList.add('hidden');
          chapterEndModal.classList.remove('hidden');
        }
      });

      acc -= FIXED_DT;
    }

    // Rotate seals & animate wildlife
    for (const s of activeSeals) {
      if (!s.collected) s.mesh.rotation.y += dt * 2.2;
    }
    for (const m of castMembers) {
      if (m.group.visible && (m.id.startsWith('forest_deer') || m.id.startsWith('peacock'))) {
        m.group.rotation.y += dt * 0.35;
      }
    }

    if (activeChapter.hasBattle && combat.allDefeated() && currentWave < TOTAL_WAVES) {
      currentWave++;
      spawnChapterEnemies(activeChapter, currentWave);
    }

    updateObjectiveUI();

    // Prompt for nearby Seal/Totem or Story NPC
    const nearSeal = activeSeals.find((s) => !s.collected && Math.hypot(hero.pos.x - s.x, hero.pos.z - s.z) < 3.8);
    const canTalk = (!activeChapter.hasBattle || (currentWave >= TOTAL_WAVES && combat.allDefeated())) && allSealsDone();
    const d = Math.hypot(hero.pos.x - activeChapter.target.x, hero.pos.z - activeChapter.target.z);
    if (nearSeal) {
      interactText.textContent = nearSeal.label;
      interactPill.classList.remove('hidden');
    } else if (canTalk && d < 6.0) {
      interactText.textContent =
        lang === 'hi' ? activeChapter.interactPromptHi : activeChapter.interactPromptEn;
      interactPill.classList.remove('hidden');
    } else {
      interactPill.classList.add('hidden');
    }
  }

  // Smooth third-person camera (allows full sky look when camPitch < 0)
  const skyTilt = camPitch < 0 ? -Math.sin(camPitch) * 6.5 : 0;
  const lookAt = new THREE.Vector3(hero.pos.x, hero.pos.y + 1.65 + skyTilt, hero.pos.z);
  const dist = 5.4;
  const desired = new THREE.Vector3(
    lookAt.x + Math.sin(camYaw) * Math.cos(camPitch) * dist,
    hero.pos.y + 1.65 + Math.sin(camPitch) * dist,
    lookAt.z + Math.cos(camYaw) * Math.cos(camPitch) * dist
  );
  const groundAtCam = getWalkableGroundY(desired.x, desired.z) + 0.6;
  if (desired.y < groundAtCam) desired.y = groundAtCam;

  currentCamPos.lerp(desired, Math.min(1, dt * 12));
  camera.position.copy(currentCamPos);
  camera.lookAt(lookAt);

  composer.render();
}

requestAnimationFrame(animate);
