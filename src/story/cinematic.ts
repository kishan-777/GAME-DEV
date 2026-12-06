import type { DialogueLine, Lang } from './chapters';
import { FilmAudioPlayer } from './audioPlayer';

export interface StoryBeat {
  bannerTitle: string;
  bannerSub: string;
  line: DialogueLine;
  durationSec: number;
  camFocus: { x: number; y: number; z: number };
  camRadius: number;
  camHeight: number;
}

export class CinematicDirector {
  public active = false;
  public isIdleVignette = false;
  private beats: StoryBeat[] = [];
  private beatIdx = 0;
  private beatTimer = 0;
  private audioFinished = false;
  private finishDelay = 0;
  private onComplete: (() => void) | null = null;
  private audio: FilmAudioPlayer;

  private barTop = document.getElementById('cinema-bar-top')!;
  private barBottom = document.getElementById('cinema-bar-bottom')!;
  private hudEl = document.getElementById('hud')!;
  private bannerEl = document.getElementById('cinema-banner')!;
  private bannerTitle = document.getElementById('cinema-title')!;
  private bannerSub = document.getElementById('cinema-sub')!;
  private captionBox = document.getElementById('caption-box')!;
  private captionSpeaker = document.getElementById('caption-speaker')!;
  private captionLine = document.getElementById('caption-line')!;
  private audioStatus = document.getElementById('audio-status')!;

  constructor(audio: FilmAudioPlayer) {
    this.audio = audio;
  }

  start(beats: StoryBeat[], isIdleVignette: boolean, lang: Lang, onComplete: () => void) {
    this.beats = beats;
    this.beatIdx = 0;
    this.beatTimer = 0;
    this.audioFinished = false;
    this.finishDelay = 0;
    this.isIdleVignette = isIdleVignette;
    this.onComplete = onComplete;
    this.active = true;

    this.barTop.classList.add('open');
    this.barBottom.classList.add('open');
    this.hudEl.classList.add('hidden');
    this.captionBox.classList.remove('hidden');
    this._showBeat(lang);
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    this.audio.stop();
    this.barTop.classList.remove('open');
    this.barBottom.classList.remove('open');
    this.bannerEl.classList.add('hidden');
    this.captionBox.classList.add('hidden');
    if (this.isIdleVignette) {
      this.hudEl.classList.remove('hidden');
    }
    const cb = this.onComplete;
    this.onComplete = null;
    if (cb) cb();
  }

  private _showBeat(lang: Lang) {
    const b = this.beats[this.beatIdx];
    const currentBeat = this.beatIdx;
    this.audioFinished = false;
    this.finishDelay = 0;

    this.bannerTitle.textContent = b.bannerTitle;
    this.bannerSub.textContent = b.bannerSub;
    this.bannerEl.classList.remove('hidden');

    const speaker = lang === 'hi' ? b.line.speakerHi : b.line.speakerEn;
    const text = lang === 'hi' ? b.line.textHi : b.line.textEn;
    this.captionSpeaker.textContent = speaker;
    this.captionLine.textContent = text;

    const markDone = () => {
      if (this.active && this.beatIdx === currentBeat) {
        this.audioFinished = true;
      }
    };

    const voiceUrl = lang === 'hi' ? b.line.voiceHi : b.line.voiceEn;
    void this.audio.playClip(voiceUrl || b.line.audioFile, markDone).then((played) => {
      if (!this.active || this.beatIdx !== currentBeat) return;
      if (played) {
        this.audioStatus.textContent = '🔊 Neural Voice Active';
      } else {
        this.audio.speakDialogue(text, speaker, lang, markDone);
        this.audioStatus.textContent = '🗣️ Voice & Caption Mode';
      }
    });
  }

  advance(lang: Lang) {
    if (!this.active) return;
    this.beatIdx++;
    this.beatTimer = 0;
    if (this.beatIdx < this.beats.length) {
      this._showBeat(lang);
    } else {
      this.stop();
    }
  }

  update(dt: number, lang: Lang): {
    camPos: { x: number; y: number; z: number };
    lookAt: { x: number; y: number; z: number };
  } | null {
    if (!this.active || this.beats.length === 0) return null;
    const b = this.beats[this.beatIdx];
    this.beatTimer += dt;

    // Wait for narration/audio to complete (or safety max 22s) before advancing
    if (this.audioFinished) {
      this.finishDelay += dt;
      if (this.finishDelay >= 0.75) {
        this.advance(lang);
        if (!this.active) return null;
      }
    } else if (this.beatTimer >= Math.max(b.durationSec, 22)) {
      this.advance(lang);
      if (!this.active) return null;
    }

    const angle = this.beatTimer * 0.24 + this.beatIdx * 1.4;
    return {
      camPos: {
        x: b.camFocus.x + Math.sin(angle) * b.camRadius,
        y: b.camFocus.y + b.camHeight,
        z: b.camFocus.z + Math.cos(angle) * b.camRadius,
      },
      lookAt: b.camFocus,
    };
  }
}
