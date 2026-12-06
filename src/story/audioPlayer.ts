export class FilmAudioPlayer {
  private currentAudio: HTMLAudioElement | null = null;
  public muted = false;

  stop() {
    if (this.currentAudio) {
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
   * Returns true if audio started playing, or false if not hosted.
   */
  async playClip(url?: string): Promise<boolean> {
    this.stop();
    if (!url || this.muted) return false;

    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) return false;
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('text/html')) return false;

      const audio = new Audio(url);
      this.currentAudio = audio;
      await audio.play();
      return true;
    } catch {
      this.currentAudio = null;
      return false;
    }
  }

  speakDialogue(text: string, speaker: string, lang: 'hi' | 'en') {
    if (this.muted || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const s = speaker.toLowerCase();
    if (s.includes('ravana') || s.includes('viradha')) {
      utter.pitch = 0.72;
      utter.rate = 0.9;
    } else if (s.includes('sita')) {
      utter.pitch = 1.25;
      utter.rate = 0.96;
    } else if (s.includes('narrator') || s.includes('katha')) {
      utter.pitch = 0.86;
      utter.rate = 0.94;
    } else {
      utter.pitch = 0.98;
      utter.rate = 0.94;
    }

    const voices = window.speechSynthesis.getVoices();
    const prefix = lang === 'hi' ? 'hi' : 'en-in';
    const match =
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  }
}
