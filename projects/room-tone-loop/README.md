# Room Tone Loop

Record two seconds of the room you are sitting in. The app folds that fragment into a
seamless loop and detunes it into a slow, drifting ambient pad. No samples, no accounts,
no backend — the microphone is open for two seconds and then shut.

Built with Vite + React + TypeScript + Tailwind v4. Everything runs in the browser with
the Web Audio API. The look is corroded reel-to-reel: rust, iron, acid-green meter.

## Features

- **One-tap capture** — a single press records 2 seconds of mono room tone.
- **Auto loop-point smoothing** — the quietest point in the tail becomes the loop cut, and
  the tail is equal-power crossfaded back over the head so the wrap has no click.
- **Live sound shaping** — pitch (±12 semitones), lowpass filter (160 Hz – 9 kHz) and drift
  (0–45 cents of slow detune wander).
- **Crossfade slider** — 10–500 ms of seam blending, adjustable while the loop plays.
- **WAV export** — renders the current pad offline and downloads a stereo 16-bit PCM file.
- **Demo room** — synthesised brown-noise air with mains hum, for when there is no mic.
- **Keyboard only** — capture, play, export and every control are reachable without a mouse.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
npm run preview  # serve the built output
```

`vite.config.ts` sets `base: './'`, so `dist/` works from any subpath
(e.g. `example.com/toys/room-tone-loop/`) as well as from a domain root.

## Keyboard

| Key | Action |
| --- | --- |
| `R` | Capture 2 seconds (works even while a control is focused) |
| `Space` | Play / pause — only when focus is *not* on a control |
| `E` | Export WAV (works even while a control is focused) |
| `Tab` / `Shift+Tab` | Move through the buttons and sliders |
| `←` / `→` | Adjust the focused slider (arrow keys on a range input) |
| `Enter` / `Space` | Activate the focused button |

Modifier combinations (`Cmd`/`Ctrl`/`Alt`) are ignored so browser shortcuts still work.

## How the audio works

1. **Capture.** `getUserMedia` is requested with echo cancellation, noise suppression and
   auto gain all disabled, mono. A `ScriptProcessorNode` collects samples until 2 seconds
   are filled, then the stream tracks are stopped immediately.
2. **Clean-up.** The DC mean is subtracted and the buffer is normalised by RMS to a target
   level (with a peak ceiling) so quiet rooms and loud rooms land in the same place.
3. **Loop point.** A 40 ms RMS window is swept across the last 220 ms of the take; the
   quietest window wins and becomes the loop end.
4. **Seam.** The tail is equal-power crossfaded (`sin`/`cos` curves) back onto the head, so
   the end of the loop is sample-continuous with the start.
5. **Playback.** Two looping `AudioBufferSourceNode`s play the same buffer, detuned a few
   cents apart and panned left/right, feeding a lowpass filter and a master gain.
6. **Drift.** A 0.067 Hz sine LFO modulates both voices' `detune`, so the pair slowly beats
   against itself. The drift knob sets the modulation depth.
7. **Space.** A synthetic 2.8 s impulse response feeds a convolver for the reverb tail.
8. **Export.** An `OfflineAudioContext` renders the same graph in stereo for a whole number
   of loop passes (8–24 seconds), so the WAV itself loops cleanly, and `src/audio/wav.ts`
   encodes it as 44-byte-header 16-bit PCM WAV.

## Privacy

- The microphone is live only during the 2-second capture; the track is stopped in the
  capture cleanup, including on error.
- No audio, settings or telemetry leave the page. There is no server and no network call.
- The captured buffer lives in memory and is discarded when the tab closes; exported WAVs
  go straight to your downloads folder.

## Browser support

- Requires a browser with Web Audio and `getUserMedia` (current Chrome, Edge, Firefox,
  Safari). `ScriptProcessorNode` is deprecated but still supported everywhere that matters.
- Microphone access requires a secure context: **HTTPS or `localhost`**. On a plain-HTTP
  host or `file://` the mic is blocked — use **Load demo room**, which needs no permission.
- Headphones recommended; speakers plus an open mic will feed the pad back into itself.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Entry document, meta tags, inline SVG favicon |
| `src/main.tsx` | React root mount |
| `src/App.tsx` | Console UI, transport, dials, scope canvas, keyboard handling |
| `src/audio/engine.ts` | Capture, loop building, pad graph, params, WAV render |
| `src/audio/wav.ts` | 16-bit PCM WAV encoder and download helper |
| `src/index.css` | Grunge styling and design tokens (Tailwind v4) |
| `vite.config.ts` | Vite config with React and Tailwind plugins, `base: './'` |
| `SPEC.md` | Short spec the app was built from |
