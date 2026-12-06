import type { DialogueLine, Lang } from './chapters';
import { SoundEngine } from '../audio/soundEngine';

export interface StoryBeat {
  bannerTitle: string;
  bannerSub: string;
  line: DialogueLine;
  durationSec: number;
  panStartX: number;
  panEndX: number;
}

export class CinematicDirector {
  public active = false;
  public isIdleVignette = false;
  private beats: StoryBeat[] = [];
  private beatIdx = 0;
  private beatTimer = 0;
  private onComplete: (() => void) | null = null;
  private sound: SoundEngine;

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

  constructor(sound: SoundEngine) {
    this.sound = sound;
  }

  start(beats: StoryBeat[], isIdleVignette: boolean, lang: Lang, onComplete: () => void) {
    this.beats = beats;
    this.beatIdx = 0;
    this.beatTimer = 0;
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
    this.sound.stopFilmAudio();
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
    this.bannerTitle.textContent = b.bannerTitle;
    this.bannerSub.textContent = b.bannerSub;
    this.bannerEl.classList.remove('hidden');

    const speaker = lang === 'hi' ? b.line.speakerHi : b.line.speakerEn;
    const text = lang === 'hi' ? b.line.textHi : b.line.textEn;
    this.captionSpeaker.textContent = speaker;
    this.captionLine.textContent = text;

    this.sound.playDivineChime();
    void this.sound.playFilmClip(b.line.audioFile).then((played) => {
      if (played) {
        this.audioStatus.textContent = '🔊 Film Audio Playing';
      } else {
        this.sound.speakDialogue(text, speaker, lang);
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

  update(dt: number, lang: Lang): number | undefined {
    if (!this.active || this.beats.length === 0) return undefined;
    const b = this.beats[this.beatIdx];
    this.beatTimer += dt;
    if (this.beatTimer >= b.durationSec) {
      this.advance(lang);
      if (!this.active) return undefined;
    }
    const t = Math.min(1, this.beatTimer / b.durationSec);
    return b.panStartX + (b.panEndX - b.panStartX) * t;
  }
}
