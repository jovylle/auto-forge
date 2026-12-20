# Elastic Chime Drop

A small generative instrument: drop sampled marbles into a resonant chamber and every strong collision plays a tuned chime. Built as a single static page with plain HTML, CSS and JavaScript. No build step, no dependencies, system fonts only.

## Open it

- Double-click `index.html` (works straight from `file://`), or
- Serve the folder: `python3 -m http.server 8080` then visit `http://localhost:8080`.

Live audio and WAV export start on your first click, drag or tap, as browsers require a user gesture.

## How to play

- **Sample marbles** — drag any of the six marbles from the tray into the chamber and release. The throw carries a little momentum. Tap or click a sample (or press `Enter` / `Space` on it) to drop it from the top.
- **Chimes** — collisions with walls and other marbles play tuned notes from D minor pentatonic (D4, F4, G4, A4, C5, D5). Harder hits ring louder; nothing rings below a soft threshold, so the chamber settles quietly.
- **Physics** — three live controls:
  - **Gravity** `0–2 g`
  - **Bounce** `0.20–1.00` (restitution for walls and marble-to-marble impacts)
  - **Damping** `0–1` (air drag; `1` settles quickly, `0` keeps moving)
- **Recorder** — press **Record Jam**, play, then press **Stop & Render** (it auto-stops at 60 s). The chimes are rendered offline and **Export WAV** downloads a 16-bit, 44.1 kHz stereo `elastic-chime-drop-take-NN.wav` file. Recording still works while the live monitor is muted.
- **Sound** — the top-right toggle mutes/unmutes live monitoring.
- **Clear chamber** — empties the chamber and resets its counters. The chamber caps at 24 marbles.
- **Persistence** — gravity, bounce, damping and mute state are saved in `localStorage`.

Keyboard: `Tab` moves through samples and controls, `Enter`/`Space` activates them, `Escape` cancels a drag in progress.

## Design

Swiss instrument-sheet look: warm paper, near-black chamber, one signal red plus cobalt, ochre, bone, mint and pink marbles. Typography is system Helvetica/Arial for display and system monospace for annotations, with no webfont or external asset. The chamber is drawn on a 2D canvas; the sound is synthesized with Web Audio (sine partials, a triangle body, a filtered impact click and a generated convolution reverb).

## Files

- `index.html` — page structure and controls
- `style.css` — layout, type, responsive rules and interactions
- `app.js` — canvas renderer, elastic physics, chime synth, drag/drop, recorder and WAV encoder
- `.factory/result.json` — machine-readable build result

## Notes

- Physics runs on a fixed 120 Hz substep; camera/readout/signal updates run on `requestAnimationFrame`.
- Export uses `OfflineAudioContext` and writes PCM WAV directly, so no MediaRecorder codec support is needed. A modern browser with Web Audio is required.
- Motion respects `prefers-reduced-motion`.
- Verified from `file://` in Chromium at desktop, tablet and 375/320 px widths: drag-in, tap/keyboard drop, live chimes, sliders, recording, WAV download (valid RIFF header, stereo 44.1 kHz/16-bit, non-silent audio) and zero console errors.
