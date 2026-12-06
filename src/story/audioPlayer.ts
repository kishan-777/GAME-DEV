export class FilmAudioPlayer {
  private currentAudio: HTMLAudioElement | null = null;

  stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  /**
   * Attempts to play a local film audio clip (e.g. /audio/film/ch1_01.mp3).
   * Resolves with true if audio started playing, or false if not yet provided.
   */
  async playClip(url?: string): Promise<boolean> {
    this.stop();
    if (!url) return false;

    try {
      const audio = new Audio(url);
      this.currentAudio = audio;
      await audio.play();
      return true;
    } catch {
      this.currentAudio = null;
      return false;
    }
  }
}
