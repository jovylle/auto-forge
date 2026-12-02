# Nixie Pond Pavilion

A generative grunge pond for one lantern. Carry the light over black water; nixies rise to look, ripples spread, and you can press a field plate to keep.

No build step, no dependencies, no backend.

## Open it

- Double-click `index.html` (works from `file://`), or
- Serve the folder: `python3 -m http.server` and open `http://localhost:8000`.

## Controls (keyboard only)

| Key | Action |
| --- | --- |
| `←` `→` `↑` `↓` / `WASD` | Drift the lantern over the pond |
| `Shift` | Hurry |
| `Space` | Drop a stone (ripple burst) |
| `E` / `Enter` | Export a PNG field plate |
| `C` | Copy a share link for this exact pond |
| `R` | Grow a new pond (new seed) |
| `Tab` | Reach the on-screen buttons; `Enter` / `Space` activates |

Every action is reachable from the keyboard. Dragging on the canvas is an optional extra for touch devices.

## What it does

- **Generative pond** — seed-driven lily pads, reeds, dead trees, mist, and a distant pavilion. The seed lives in the URL hash (`#s=XXXXX`), so a copied link restores the same pond.
- **Living nixies** — firefly sprites wander their homes, get pulled toward the lantern, and orbit it. The readout counts how many are close.
- **Ripples** — stones and ambient drops make perspective-squashed rings; the lantern leaves a faint trail as it moves.
- **Readout** — seed, depth, nearby nixies, live ripple count.
- **Export** — composes a 1600×1040 plate with the current frame, a torn caption band, seed, date, and a stamped plate number. Downloads as `nixie-pond-<SEED>.png`.
- **Share** — copies the current URL with the seed hash. Clipboard failures fall back to a prompt with the link.
- **Persistence** — the last seed is kept in `localStorage` (when available) and restored on the next visit.

## Files

- `index.html` — structure and keyboard legend
- `style.css` — torn-paper masthead, grain overlay, grunge console
- `app.js` — seeded scene generation, canvas render loop, input, export

## Notes

- Google Fonts (Anton, Special Elite, Caveat) are imported by CSS; offline it falls back to Impact / monospace / cursive and still works.
- The canvas is resolution-independent: the same renderer draws the screen and the exported plate.
- No analytics, no network calls beyond the font stylesheet.
