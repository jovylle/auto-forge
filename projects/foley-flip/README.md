# Foley Flip

Record any sound, auto-chop it into 16 playable glass pads, and loop it into a track — entirely in the browser.

Vite 8 · TypeScript · Tailwind CSS 4 · Web Audio API · no backend

## What it does

- **Capture** — record from the microphone (MediaRecorder) or upload / drag-and-drop any audio file the browser can decode (WAV, MP3, M4A, OGG…). A synthesised demo kit loads on first visit so the instrument is playable immediately.
- **Auto-chop** — a hysteresis onset detector slices the sample at its transients (up to 16 pads). A single-transient one-shot becomes one full pad, a silent clip is rejected, and when there are more than 16 transients it keeps the loudest.
- **Play** — 4×4 pad grid with mouse, touch and keyboard (`1 2 3 4 / Q W E R / A S D F / Z X C V`). The master meter is a live analyser tap.
- **Shape** — per pad: pitch ±24 semitones, reverse (cached reversed buffer), volume 0–100 %. Clicking the waveform region selects the pad it belongs to.
- **Loop** — arm the loop, play pads for 2/4/8 seconds, and it loops automatically with a look-ahead scheduler. **Export WAV** renders two passes plus tail through an OfflineAudioContext and downloads a 16-bit stereo WAV.

Pad shapes and loop length persist in `localStorage`. The audio itself never leaves the page.

## Run

```bash
npm run dev      # local dev server
npm run build    # production build → dist/
npm run preview  # serve dist/
```

No API keys, no backend, no fonts fetched from the network.

## Design notes

- **Palette:** exactly three chromatic colours — lime `#C8FF3D`, cyan `#4DE8FF`, magenta `#FF2E63` — plus black and white. Every tint in the CSS is an `rgba()` of those.
- **Type:** system stacks only (`ui-sans-serif` / `ui-monospace`), with tracking contrast instead of extra families.
- **Glass:** three elevations of translucent panels with `backdrop-filter`, 1 px hairlines, inner highlights and depth shadows; pads get flat translucent fills so their animation stays cheap.
- **Layout:** asymmetric 12-column grid — source + waveform hero left, tall pad rail right, loop and pad-shape panels offset beneath. Collapses to six columns, then to a single ordered column.
- **Motion:** pad-hit glow at 120–260 ms, aura drift, VU easing; all disabled under `prefers-reduced-motion`.

## Files

```
index.html        markup + panel structure
src/main.ts       UI wiring, capture, keyboard, loop transport, download
src/audio.ts      onset detection, chopping, playback engine, WAV encoding
src/index.css     design tokens, glass system, layout, motion
```

## Browser support

Modern Chromium, Firefox and Safari with Web Audio and `backdrop-filter`. Microphone capture requires HTTPS or `localhost`.

## Tests

There is no test runner installed in this project; the critical pure functions (`detectOnsets`, `chopBounds`, `encodeWav`) take plain buffers and are the natural first targets if Vitest is added.

MIT.
