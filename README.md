# The Epic Ramayana Gatha (3D Action-Adventure)

A **mobile-first, responsive 3D web game** built with **TypeScript, Three.js, and Vite**—featuring a seamless continuous valley world (no chunk borders), widescreen **Cinematic Story Mode** (with an automatic idle story trigger), real-time melee & bow combat, and bilingual **Hindi (Hinglish) / English** captions.

## Features
- **Seamless 3D World:** Continuous heightmapped terrain (`getTerrainHeight`), flowing Godavari River with a wooden footbridge, Chitrakoot Shrine, Ayodhya Forest Gate, and Panchavati Kutia.
- **Cinematic Prologue & Idle Story Mode:** Opens with the Trimurti (*Brahma, Vishnu, Mahesh*), *Asuras vs. Indra Dev*, and *Ravana ki Tapasya*. Standing idle for 14s smoothly transitions into widescreen Story Mode and returns to gameplay.
- **5 Playable Adhyays:**
  1. `Adhyay 1: Ravana Tapasya aur Lanka Vijay` (*Chandrahasa Sword* vs. Kubera's guards)
  2. `Adhyay 2: Ayodhya se Vangaman`
  3. `Adhyay 3: Chitrakoot aur Viradha Yuddha` (*Kodanda Bow* vs. Forest Giant)
  4. `Adhyay 4: Panchavati Kutia aur Rakshasa Yuddha`
  5. `Adhyay 5: Swarna Mrig, Sita Haran aur Jatayu`
- **Mobile-First & Cross-Device Controls:** Virtual analog joystick, touch action buttons, and touch camera orbit on phones/tablets; `WASD` + Mouse + `Click/F` + `E` on desktop.

## Run Locally
```bash
npm install
npm run dev
```
Or build for production:
```bash
npm run build
npm run preview
```

> **Note:** Local audio files under `public/audio/film/` are gitignored and kept strictly local; the game gracefully runs in **Caption Mode** when deployed publicly without copyrighted audio.
