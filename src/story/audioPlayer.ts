export class FilmAudioPlayer {
  private currentAudio: HTMLAudioElement | null = null;
  public muted = false;

  stop() {
    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Attempts to play a local film audio clip (e.g. /audio/film/intro_cosmic.mp3).
   * Fires onEnded when playback finishes naturally.
   */
  async playClip(url?: string, onEnded?: () => void): Promise<boolean> {
    this.stop();
    if (!url || this.muted) return false;

    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) return false;
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('text/html')) return false;

      const audio = new Audio(url);
      this.currentAudio = audio;
      if (onEnded) {
        audio.onended = () => onEnded();
      }
      await audio.play();
      return true;
    } catch {
      this.currentAudio = null;
      return false;
    }
  }

  speakDialogue(text: string, speaker: string, lang: 'hi' | 'en', onEnded?: () => void) {
    if (this.muted || !('speechSynthesis' in window)) {
      if (onEnded) setTimeout(onEnded, Math.max(5000, text.length * 75));
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const s = speaker.toLowerCase();

    const isFemale =
      s.includes('sita') || s.includes('kaikeyi') || s.includes('manthara') || s.includes('shurpanakha');
    const isNarrator = s.includes('narrator') || s.includes('katha');

    if (isNarrator) {
      utter.pitch = 0.62;
      utter.rate = 0.88;
    } else if (isFemale) {
      utter.pitch = 1.28;
      utter.rate = 0.96;
    } else if (s.includes('ravana') || s.includes('viradha') || s.includes('dasharatha')) {
      utter.pitch = 0.72;
      utter.rate = 0.9;
    } else {
      utter.pitch = 0.95;
      utter.rate = 0.94;
    }

    const voices = window.speechSynthesis.getVoices();
    const prefix = lang === 'hi' ? 'hi' : 'en';
    const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
    const pool = langVoices.length > 0 ? langVoices : voices;

    const genderRegex = isFemale
      ? /female|woman|zira|heera|kalpana|swara|lekha|samantha|victoria/i
      : /male|man|ravi|hemant|prabhat|madhur|david|mark|daniel|alex|george/i;

    const matched = pool.find((v) => genderRegex.test(v.name)) || pool[0];
    if (matched) utter.voice = matched;

    if (onEnded) {
      utter.onend = () => onEnded();
      utter.onerror = () => onEnded();
    }
    window.speechSynthesis.speak(utter);
  }
}
