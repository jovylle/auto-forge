# Pendulum Inkwell

A pixel-art physics toy: drag the pendulum bob to set its length and angle, let go,
and watch it paint fading ink trails across a starry night wall. Tune gravity and
damping, switch inks, then export the artwork as a crisp 1440×1080 PNG.

No images, no build step, no dependencies — every pixel is drawn on canvas or made of CSS.

## Open it

- Double-click `index.html` (works from `file://`), or
- Serve the folder: `python3 -m http.server 8000` → http://127.0.0.1:8000

## How to play

| Action | Result |
| --- | --- |
| Drag the glowing bob (arrow brackets mark it) | Sets pendulum length + angle; a dotted ring previews the swing path |
| Release | Pendulum swings and inks its trail in the current palette color |
| **Gravity** slider | 0.20 g (floaty, slow) → 2.50 g (heavy, fast) |
| **Damping** slider | 0.00 (drifts forever) → 0.15 (brakes quickly) |
| Palette swatches | Six inks: Honey, Coral, Orchid, Cyan, Mint, Bone — old ink keeps its color, so you can layer |
| **Kick It** / `Space` while canvas is focused | Releases a held bob, or boosts the swing |
| **Clear Ink** | Wipes the ink layer (bob keeps swinging) |
| **Export PNG** | Saves the current ink + scene + a stat strip as `pendulum-inkwell-<timestamp>.png` |
| **Sound** button | Toggles the WebAudio chiptune plucks, ticks and blips |

## Details

- **Physics**: real pendulum ODE (`θ'' = -(g/L)·sin θ − c·θ'`) integrated with sub-steps,
  scaled so 1.00 g at length 176 px has a ~2 s period. The HUD shows live angle, length and period.
- **Ink**: trails are painted as 2×2 cell blocks on a 120×90 grid (4 px cells) and fade via
  alpha erosion, so old strokes ghost away like real ink on wet paper.
- **Export**: composes the 480×360 scene + ink layer at 3× nearest-neighbour scale, with a
  pixel-font label strip showing the gravity and damping values used.
- **Sound**: all tones are synthesized live with square/triangle oscillators; no audio files.
  A center-crossing tick accelerates with swing speed.
- **Persistence**: selected ink, gravity, damping and mute state are saved to `localStorage`.
- **Responsive**: two-column desk layout on desktop, single stacked column with a two-up
  control grid below 880 px; tested at 375 px width.

## Files

- `index.html` — structure
- `style.css` — pixel-art styling (Press Start 2P + Pixelify Sans, hard shadows, scanlines)
- `app.js` — canvas rendering, physics, ink simulation, WebAudio, export, persistence
