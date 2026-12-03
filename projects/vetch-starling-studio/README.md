# Vetch Starling Studio

A Swiss generative type study: your phrase becomes a murmuration. Letters flock, drift, and scatter like starlings — tune the weather, then export a poster or share the exact flock.

## Open it

Double-click `index.html`, or serve the folder:

```sh
python3 -m http.server 8080
# then open http://localhost:8080
```

No build step, no dependencies, no API keys. Works from `file://` and any static host.

## What it does

- **Live flock** — a boids simulation of glyphs with separation, alignment, cohesion, a flow field and a soft roost at the centre of the sheet. Move the pointer through the stage to break the formation; click or drag to burst it apart.
- **Parameters** — phrase (up to 24 characters), density (24–180 glyphs), tempo (0.2×–2×), and three palettes: Signal, Cobalt, Mono.
- **Scatter** — an impulse through the flock, also bound to `Space`.
- **Export PNG** — a 1080 × 1350 poster with the phrase, palette, seed and live flock, downloaded as `vetch-starling-<seed>.png`.
- **Copy link** — encodes phrase, density, tempo, palette, seed and grid into the URL hash. Opening the link restores the exact study.
- **Sound** — an optional soft Web Audio chirp on each burst.
- **Grid** — toggles the Swiss grid and registration circle behind the flock.

State also persists in `localStorage`. `Reset` returns to the first flock and clears the share hash.

## Keyboard

| Key | Action |
| --- | --- |
| `Space` | Scatter the flock |
| `E` | Export poster |
| `R` | Re-seed |
| `G` | Toggle grid |

## Implementation

- `index.html`, `style.css`, `app.js` — one page, classic script (no bundler, no module CORS issues on `file://`).
- Canvas 2D for the flock, grid and registration mark. No image assets anywhere.
- Archivo + JetBrains Mono from Google Fonts, with Helvetica/system fallbacks.
- The poster is composed on an offscreen canvas at export time; the flock is cropped to its bounds so the print stays full-bleed.
- Responsive down to 375 px; honours `prefers-reduced-motion` with a calmer flock and no UI animation.
