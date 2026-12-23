# Pocket Plinko Sampler

A cottage-garden plinko board where every flower-button peg is a drum. Drop berries through 38 pegs and each bounce retriggers that peg's percussion sample, pitched higher or lower by how high the berry bounced.

Everything is plain HTML, CSS, and vanilla JavaScript. There is no build step, no backend, and no external assets required.

## Open it

- **Simplest:** double-click `index.html` (works straight from `file://`).
- **Or serve locally:**
  ```bash
  python3 -m http.server 8000
  # open http://localhost:8000
  ```

Built-in sounds are synthesized in the browser with Web Audio, so they work offline. Microphone recording needs a secure context, so use `http://localhost` (or `https://`) when recording your own samples.

## Features

- **12 built-in percussion samples** — Dew Drop, Moss Kick, Acorn Snare, Thimble Tick, Petal Clap, Twig Rim, Bellflower Chime, Clover Shaker, Hearth Tom, Pebble Pop, Fern Whisk, and Honey Bowl; all generated in code.
- **Record your own** — select a packet, press **Record**, and capture up to 2.5 seconds into that slot. The take is trimmed, normalized, given tiny fades, and marked "yours." **Replant built-ins** restores all twelve originals.
- **Pitched pegs** — each of the 38 pegs owns one of the 12 samples. Bounce height sets playback speed from `-10` to `+14` semitones; peg hits flash a bloom ring and float a `+N st` pitch label.
- **Live dials** — drag or use arrow keys on Gravity (`350–2200 px/s²`) and Bounciness (`0.30–0.95`) while berries are falling.
- **Up to 40 berries at once** — drop one, scatter ten, or fill the basket. Berries have mouse/petal trails, bounce off each other and the wooden walls, and burst into petals in the meadow catch.
- **Keyboard-only play** — full game loop, sample selection, recording, dials, mute, and skip link are operable without a mouse.
- **Accessible feedback** — live regions announce selection, aims, drops, and recording state; visible focus rings; reduced-motion aware scrolling.

## Controls

### Board

| Action | Mouse / touch | Keyboard (board focused) |
| --- | --- | --- |
| Aim the spout | Move or drag across the board | `←` / `→` (hold `Shift` for bigger steps) |
| Aim to far edge | Click an edge | `Home` / `End` |
| Drop a berry | Click or drag across the board | `Space` or `Enter` |
| Scatter ten | **Scatter ten** button | `B` |
| Fill the basket to 40 | **Fill the basket** button | `F` |
| Skip to board | — | `Tab` to **Skip to the board**, then `Enter` |

Clicking and holding on the board pours berries about every 95 ms until the 40-berry cap.

### Sampler and sound

| Action | Control |
| --- | --- |
| Select and preview a sample | Click a packet, or `Tab` to it and press `Enter` / `Space` |
| Record into the selected packet | **Record into …** button; click again (or press `Enter` / `Space`) to stop and plant. Auto-stops at 2.5 s. |
| Cancel a take in progress | `Esc` |
| Restore all built-ins | **Replant built-ins** |
| Mute / unmute | **Sound on / off** button, or `M` |

Your selected packet, mute state, and both dial values are saved to `localStorage`. Recordings are kept in memory only and reset when the page reloads.

## Tips

- Low gravity + high bounciness gives long, harp-like cascades; high gravity + low bounciness makes tight, low-pitched thumps.
- Stagger the board aim while dragging to spread berries across different peg voices.
- Click a different packet while recording to stop and plant the take into the old packet, then select the new one.
- The 40-berry cap counts berries currently falling and queued; excess fill/scatter requests are trimmed with a toast.

## Files

- `index.html` — page markup, board canvas, controls, and accessibility labels.
- `style.css` — cottagecore theme, responsive layout, pad and dial styling, animations.
- `app.js` — sample synthesis, Web Audio playback, microphone capture, physics, rendering, input, and persistence.
- `SPEC.md` — original brief.

## Browser notes

Tested in Chromium. Uses `createScriptProcessor` for microphone capture because it is widely available without extra modules; browsers may log a deprecation warning, which does not affect playback or recording. If microphone access is unavailable or denied, a toast explains why and all twelve built-in samples continue to work.
