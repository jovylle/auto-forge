# Border Bloom! — The Hex Pop Gazette

A one-page pop-art territory game. Plant towns on a 9×9 hex grid and watch three rival inks
bloom across the paper, scrap over shared borders, and fight for the front page.

No build step, no dependencies, no network calls. Open `index.html` directly or host the folder on any static server.

## Play

- **Pick an ink** — CHERRY BOMB, LEMON ZAP, or BLUE STREAK (click, or keys `1` `2` `3`).
- **Plant a town** — click any hex without a town. Neutral or enemy territory both work: a town
  overwrites the hex for the selected ink and can never be captured. Clicking an existing town just
  bumps it and explains why it was rejected.
- **Watch it spread** — every tick each owned hex gains power and claims neighbouring open hexes.
  Where two inks touch, the weaker non-town hex can flip to the rival that out-guns it
  (a town's support counts at half strength toward its neighbours' defence).
- **Tune the tempo** — the speed slider runs from 1 to 12 ticks per second.
- **Pause / Play** — freeze the map; you can still plant towns while paused (the board shows an
  "INTERMISSION" stamp).
- **Fresh paper** — resets the map to the three starter towns and resumes play, keeping your
  selected ink and speed.
- **Keyboard** — `Space` pauses/resumes, `1`–`3` pick ink, `R` resets. Focus the board with `Tab`
  and use arrow keys plus `Enter` to place towns without a mouse.

Your board, ink and speed are saved in `localStorage` (`border-bloom-v1`); pause state is not saved,
so a reload resumes play.

## Mechanics

Each tick runs on a snapshot of the previous board:

1. Owned hexes gain 1 power up to their cap (towns 9, plain hexes 5) and tick down their cooldown.
2. Open hexes join the neighbouring ink with the highest summed power; ties flip a coin.
3. Every non-town, non-cooling-down hex compares its strongest rival's neighbouring power against
   `own power + half of friendly neighbour power`. If the rival wins, the hex flips and sits on a
   2-tick cooldown.

Towns are permanent anchors, so planting inside enemy ground is the way to break a runaway leader
and carve out pockets.

## Design notes

- **Palette:** only black `#111111`, paper `#FFF6E0`, hot pink `#FF2E63`, yellow `#FFD400` and
  blue `#0B5CFF` (darkened for readable contrast). Everything else is rgba of those.
- **Type:** system fonts only — Impact/Haettenschweiler for display, Avenir Next/Segoe UI/Helvetica
  for body. No webfonts or `@import`.
- **Rendering:** the board is a `<canvas>` redrawn with halftone dot patterns, hand-drawn-looking ink
  strokes, animated dashed battle borders, town stars, pop/burst animation and ink-confetti particles.
  With `prefers-reduced-motion: reduce`, bursts and particles are skipped.
- **Accessibility:** ink buttons form a radio group (`role="radiogroup"`, arrow-key navigation),
  the board is focusable with a keyboard cursor, live regions announce hints and the tick counter,
  and controls keep visible focus rings.

## Files

- `index.html` — semantic markup and copy
- `style.css` — pop-art newspaper styling, responsive down to 320px
- `app.js` — simulation, canvas renderer, effects and persistence
- `SPEC.md` — original brief
