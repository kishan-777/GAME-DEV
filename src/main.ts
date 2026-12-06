import './styles.css';
import { Engine2D } from './game/engine2d';
import { SoundEngine } from './audio/soundEngine';
import { CHAPTERS, PROLOGUE_BEATS, type ChapterDef, type Lang } from './story/chapters';
import { CinematicDirector } from './story/cinematic';
import { TouchControls } from './ui/touchControls';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const sound = new SoundEngine();
const engine = new Engine2D(canvas, sound);
const cinematic = new CinematicDirector(sound);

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

let lang: Lang = 'hi';
let selectedChapterIdx = 0;
let activeChapter: ChapterDef = CHAPTERS[0];
let inGame = false;
let dialogueActive = false;
let lineIdx = 0;
let idleTimer = 0;
const keys = new Set<string>();

const touchControls = new TouchControls({
  onAttack: () => {
    sound.unlock();
    if (!inGame || dialogueActive || cinematic.active) return;
    idleTimer = 0;
    engine.triggerAttack();
  },
  onJump: () => {
    sound.unlock();
    if (!inGame || dialogueActive || cinematic.active) return;
    idleTimer = 0;
    engine.triggerJump();
  },
  onDodge: () => {
    sound.unlock();
    if (!inGame || dialogueActive || cinematic.active) return;
    idleTimer = 0;
    engine.triggerDodge();
  },
  onInteract: () => {
    sound.unlock();
    if (!inGame || dialogueActive || cinematic.active) return;
    idleTimer = 0;
    if (engine.allEnemiesDefeated() && Math.abs(engine.player.x - activeChapter.targetX) < 120) {
      beginDialogue();
    }
  },
});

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

function updateObjectiveUI() {
  if (engine.allEnemiesDefeated() && activeChapter.battleObjectiveHi) {
    hudObjective.textContent = lang === 'hi' ? activeChapter.battleObjectiveHi : activeChapter.battleObjectiveEn!;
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

function launchChapter(idx: number) {
  selectedChapterIdx = idx;
  activeChapter = CHAPTERS[idx];
  inGame = true;
  dialogueActive = false;
  idleTimer = 0;
  sound.stopFilmAudio();

  titleScreen.classList.add('hidden');
  chapterEndModal.classList.add('hidden');
  captionBox.classList.add('hidden');
  hud.classList.remove('hidden');

  engine.setupScene({
    biome: activeChapter.biome,
    role: activeChapter.heroRole,
    weapon: activeChapter.weapon,
    spawnX: activeChapter.spawnX,
    targetX: activeChapter.targetX,
    npcs: activeChapter.npcs,
    enemies: activeChapter.enemies,
  });

  hpFill.style.width = '100%';
  hudChapterTitle.textContent = activeChapter.titleHi;
  weaponPill.textContent = activeChapter.weaponLabel;
  document.getElementById('touch-attack-btn')!.textContent = activeChapter.weapon === 'sword' ? '⚔️' : '🏹';
  touchControls.setVisible(true);
  updateObjectiveUI();
}

function startWithPrologue(idx: number) {
  titleScreen.classList.add('hidden');
  hud.classList.add('hidden');
  touchControls.setVisible(false);
  inGame = true;

  engine.setupScene({
    biome: 'cosmic',
    role: 'ravana',
    weapon: 'sword',
    spawnX: 300,
    targetX: 900,
    npcs: [
      { id: 'vash', role: 'vashistha', name: 'Lord Brahma', x: 760, y: 0, facing: -1 },
      { id: 'beast', role: 'war_beast', name: 'War Beast', x: 460, y: 0, facing: 1 },
      { id: 'kub', role: 'kubera', name: 'Indra Dev', x: 580, y: 0, facing: -1 },
    ],
    enemies: [],
  });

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

  sound.playDivineChime();
  const played = await sound.playFilmClip(line.audioFile);
  if (played) {
    audioStatus.textContent = '🔊 Film Audio Playing';
  } else {
    sound.speakDialogue(text, speaker, lang);
    audioStatus.textContent = '🗣️ Voice & Caption Mode';
  }
}

function beginDialogue() {
  dialogueActive = true;
  lineIdx = 0;
  touchControls.setVisible(false);
  captionBox.classList.remove('hidden');
  interactPill.classList.add('hidden');
  void showCurrentLine();
}

function advanceDialogue() {
  sound.unlock();
  if (cinematic.active) {
    cinematic.advance(lang);
    return;
  }
  lineIdx++;
  if (lineIdx < activeChapter.lines.length) {
    void showCurrentLine();
  } else {
    dialogueActive = false;
    sound.stopFilmAudio();
    captionBox.classList.add('hidden');
    engine.showBeacon = false;

    endChapterName.textContent = activeChapter.titleHi;
    endChapterDesc.textContent = lang === 'hi' ? activeChapter.completionHi : activeChapter.completionEn;
    const nextBtn = document.getElementById('next-chapter-btn')!;
    nextBtn.textContent =
      selectedChapterIdx < CHAPTERS.length - 1 ? 'Next Adhyay' : 'Back to Adhyay Menu';
    chapterEndModal.classList.remove('hidden');
  }
}

// UI Events
document.getElementById('lang-hi-btn')!.addEventListener('click', () => setLanguage('hi'));
document.getElementById('lang-en-btn')!.addEventListener('click', () => setLanguage('en'));
document.getElementById('hud-lang-btn')!.addEventListener('click', () => setLanguage(lang === 'hi' ? 'en' : 'hi'));

document.getElementById('hud-audio-btn')!.addEventListener('click', () => {
  sound.unlock();
  const muted = sound.toggleMute();
  document.getElementById('hud-audio-btn')!.textContent = muted ? '🔇 Muted' : '🔊 Sound';
});

document.getElementById('hud-story-btn')!.addEventListener('click', () => {
  sound.unlock();
  if (cinematic.active || dialogueActive) return;
  touchControls.setVisible(false);
  cinematic.start([activeChapter.idleBeat], true, lang, () => {
    idleTimer = 0;
    touchControls.setVisible(true);
  });
});

document.getElementById('hud-menu-btn')!.addEventListener('click', () => {
  inGame = false;
  cinematic.stop();
  sound.stopFilmAudio();
  touchControls.setVisible(false);
  hud.classList.add('hidden');
  titleScreen.classList.remove('hidden');
  renderChapterCards();
});

document.getElementById('begin-btn')!.addEventListener('click', () => {
  sound.unlock();
  if (selectedChapterIdx === 0) {
    startWithPrologue(0);
  } else {
    launchChapter(selectedChapterIdx);
  }
});

document.getElementById('caption-next-btn')!.addEventListener('click', advanceDialogue);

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
  engine.resize();
  touchControls.setVisible(inGame && !dialogueActive && !cinematic.active);
});

window.addEventListener('keydown', (e) => {
  if (!inGame) return;
  sound.unlock();
  idleTimer = 0;

  if (cinematic.active) {
    if (e.code === 'Space' || e.code === 'Escape') cinematic.stop();
    return;
  }

  if (dialogueActive) {
    if (e.code === 'Space' || e.code === 'Enter') advanceDialogue();
    return;
  }

  if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
    if (!keys.has(e.code)) engine.triggerJump();
  } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    if (!keys.has(e.code)) engine.triggerDodge();
  } else if (e.code === 'KeyF' || e.code === 'KeyJ') {
    engine.triggerAttack();
  } else if (e.code === 'KeyE') {
    if (engine.allEnemiesDefeated() && Math.abs(engine.player.x - activeChapter.targetX) < 120) {
      beginDialogue();
    }
  }
  keys.add(e.code);
});

window.addEventListener('keyup', (e) => keys.delete(e.code));

canvas.addEventListener('mousedown', () => {
  if (!inGame || dialogueActive || cinematic.active) return;
  sound.unlock();
  idleTimer = 0;
  engine.triggerAttack();
});

renderChapterCards();

// Fixed-timestep 60 FPS Game Loop
let last = performance.now();
let acc = 0;
const FIXED_DT = 1 / 60;

function loop(now: number) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (cinematic.active) {
    const panX = cinematic.update(dt, lang);
    engine.time += dt;
    engine.render(panX);
    return;
  }

  if (inGame && !dialogueActive) {
    const kDir =
      (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
      (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const moveDir = kDir !== 0 ? kDir : touchControls.state.moveX;

    if (Math.abs(moveDir) > 0.08) {
      idleTimer = 0;
    } else {
      idleTimer += dt;
      if (idleTimer > 14.0) {
        idleTimer = 0;
        touchControls.setVisible(false);
        cinematic.start([activeChapter.idleBeat], true, lang, () => {
          idleTimer = 0;
          touchControls.setVisible(true);
        });
      }
    }

    acc += dt;
    while (acc >= FIXED_DT) {
      engine.update(FIXED_DT, moveDir, (hp) => {
        hpFill.style.width = `${hp}%`;
      });
      acc -= FIXED_DT;
    }

    updateObjectiveUI();
    const canTalk = engine.allEnemiesDefeated() && Math.abs(engine.player.x - activeChapter.targetX) < 120;
    if (canTalk) {
      interactText.textContent = lang === 'hi' ? activeChapter.interactPromptHi : activeChapter.interactPromptEn;
      interactPill.classList.remove('hidden');
    } else {
      interactPill.classList.add('hidden');
    }
  }

  engine.render();
}

requestAnimationFrame(loop);
