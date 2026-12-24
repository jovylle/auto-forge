# Contour Cartographer

A single-file, generative field instrument: sketch pencil ridges and basins, then watch contour lines, coastlines and flood zones redraw live.

## Open

Open `index.html` in any modern browser — double-click it, drag it onto a browser window, or serve the folder with any static host. No build, no install, no backend, no API keys.

Everything (HTML, CSS, JavaScript, SVG filters, sound) lives inside `index.html`. The only network request is the optional Google Fonts stylesheet; offline it falls back to system serif and monospace fonts.

## What it does

- **Pencil-sketch terrain** — each generated landscape is built from seeded hills, ridgelines, valleys and noise, then rendered as hand-jittered SVG hachure strokes. Drag directly on the map to raise a ridge; switch to **Basin** (or hold **Shift**) to carve one. Contours, summits and flood zones update as you draw.
- **Live contours** — marching-squares isolines are generated from the elevation grid on every change. The **Contour interval** slider switches between 50 m and 200 m; every fifth line is drawn as a heavier index contour. Summit spot heights sit on the highest peaks.
- **Flooding sea level** — the **Sea level** slider moves from 0 to 600 m. Flooded cells are filled as water polygons, the coastline is redrawn at the waterline, submerged contours disappear and the readout shows the percentage of the sheet under water.
- **SVG export** — **Export SVG** downloads a self-contained 1440 × 1600 poster of the current map, including the sheet title, seed, sea level, contour interval, summit labels, coordinates and legend. The brush cursor is excluded.
- **Sound** — a small WebAudio synth generates slider ticks, button tones, a two-note export chime and a band-passed pencil-scratch noise while drawing. No audio files. Toggle it with **Sound on/off**.
- **New terrain** — rolls a fresh seed, keeping only landscapes with a workable mix of land and water at the default sea level.

## Keys and controls

| Action | How |
| --- | --- |
| Raise land | **Ridge** tool, drag on the map |
| Carve valley | **Basin** tool (or Shift-drag), drag on the map |
| Invert the active tool | Hold **Shift** while dragging |
| Flood / drain | Sea level slider |
| Change contour detail | Contour interval slider |
| New landscape | New terrain |
| Save poster | Export SVG |
| Mute / unmute | Sound toggle, top left |

## Notes

- Responsive from 320 px upward; single-column layout below 900 px.
- Touch drawing works on the sheet; `touch-action` is disabled only on the map so the rest of the page scrolls normally.
- Respects `prefers-reduced-motion`; controls have keyboard focus styles and ARIA labels.
- Verified in Chromium (desktop 1440 × 900 and mobile 375 × 812): no console errors, no horizontal overflow, SVG download re-opens as a valid standalone file.
