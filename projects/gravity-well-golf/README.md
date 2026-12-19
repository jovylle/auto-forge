# Gravity Well Golf

A 30-second slingshot mini-golf game through warped spacetime, in a Memphis-design shell. Nine procedural holes per seed, gravity wells that bend your ball's path, star ratings, and shareable course seeds.

No build step, no dependencies, no backend. Open `index.html` directly from disk (`file://`) or any static server.

## Play

1. **Pull back from the pink ball** — press on the ball, drag away from your target, and let go. Farther back = more power. A dotted preview line shows the path, including the pull of nearby wells.
2. **Bend spacetime** — yellow gravity wells pull the ball in. If the ball drops into the black core it is *spaghettified*: you respawn at the shot's start with **+1 penalty stroke** (the shot itself still counts).
3. **Sink it** — get the ball into the cyan-and-yellow cup. `par` or better earns ★★★, one over par earns ★★, anything worse earns ★.
4. **Finish the nine** — 27 stars total. Ratings at the end: Rookie Cosmonaut, Orbit Engineer, Gravity Grandmaster.

Works with mouse, touch, or pen. Desktop and 375px phones. `Esc` cancels a drag in progress.

## Seeds & sharing

Every course is generated deterministically from a 6-character seed (`A–Z`, `0–9`), e.g. `ABC-123`.

- The seed lives in the URL hash: `index.html#seed=ABC123`. Opening that link regenerates the exact same nine holes on any machine — no server involved.
- The **SEED chip** in the header and **COPY SHARE LINK** in the side card copy the full link to the clipboard (falls back to an on-screen toast if the browser blocks it).
- **NEW COURSE** rolls a fresh random seed.
- Your progress per seed (strokes and stars for each hole) and mute preference are saved in `localStorage`, so a reload resumes where you left off. A finished course reloads straight to the final scorecard, with **REPLAY THIS SEED** to try for a better rating.
- Courses also honour `?seed=ABC123` if you prefer a query string.

## How it works

- **Rendering:** one square 680×680 logical `<canvas>` scaled by `devicePixelRatio`, drawn as a static pre-rendered layer (board, decorations) plus animated wells, cup, flag, ball, trail, and particles. The HUD, overlay, scorecard, and share card are plain HTML/CSS.
- **Physics:** fixed timestep (`1/120s`) with an accumulator, capped at 12 substeps per frame. Gravity from each well is inverse-square, softened inside the core, and clamped; wall collisions round the board corners; cyan bumpers reflect the ball and add a small bounce. Shots auto-settle after 7 seconds ("orbit decay").
- **Preview:** releasing isn't required to see the result — while dragging, the exact same `stepBall` physics runs a 500-step look-ahead (up to ~4s of flight) and draws the path, an `×` where a well would eat the ball, or a ring on the cup.
- **Procedural holes:** each hole index has its own well/bumper budget and par (`2,2,2,2,2,3,3,3,3`). The generator places the tee, cup, wells and bumpers with a seeded PRNG, then guarantees solvability by simulating 46 launch angles × 5 pull powers; if none sinks the ball it retries (up to 10 layouts, then a single-well fallback that is always solvable).
- **Sound:** tiny WebAudio synth beeps for launches, wall/bumper ticks, sinking, and well capture. No audio files. Mute persists.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Markup, SVG/CSS Memphis background shapes, HUD, scorecard, overlay, side cards. |
| `style.css` | All styling: layout, palette variables, animations, responsive breakpoints, reduced-motion support. |
| `app.js` | Game logic: seeded RNG, hole generator and solvability check, physics, rendering, input, sound, storage, share flow, UI wiring. |
| `SPEC.md` | Original brief for the build. |
| `.factory/` | Build/verification artifacts (headless Playwright smoke checks, screenshots, `result.json`). |

## Palette

Five values only (three colors + black + white):

| Token | Hex | Role |
| --- | --- | --- |
| Ink | `#111111` | black: outlines, text, cores |
| Paper | `#FFFDF6` | white: background, cards |
| Pink | `#FF3D8B` | primary accent: ball, buttons, share card |
| Cyan | `#00C2D1` | secondary accent: bumpers, cup, HUD cell |
| Yellow | `#FFD23F` | tertiary accent: wells, stars, highlights |

Canvas drawing uses `rgba()` forms of the same five values for translucency. Display type is Bungee and body type is DM Sans (Google Fonts), with system fallbacks when offline.

## Verification

```sh
node --check app.js                       # syntax
node -e 'require("./app.js"); console.log(Object.keys(globalThis.GWG).length)'   # loads without a DOM
```

The `.factory/*.cjs` scripts drive the real page in headless Chromium through Playwright (requires Playwright installed globally; they run with `NODE_PATH=$(npm root -g) node .factory/<script>.cjs`):

- `smoke.cjs` — loads desktop (1280×900) and mobile (375×760) from `file://`, checks layout metrics, console errors, screenshots.
- `play.cjs` — drags a preview shot on hole 1, releases, waits for the HOLE-IN-ONE overlay, advances to hole 2.
- `flows.cjs` — penalty capture (well +1 stroke, same-spot respawn), 2-star finish after capture, share-link copy, mute toggle + persistence, resume after reload, fresh visitor with the shared URL, `hashchange` navigation, NEW COURSE, completed-course load, REPLAY THIS SEED.
- `fullplay.cjs` — plays all nine holes of a seed back-to-back on a 375px touch viewport through to the course-complete overlay.
- `touch.cjs` — real touch events (`Input.dispatchTouchEvent`) to drag and sink a shot without scrolling the page.

At build time all of these pass with zero console/page errors.
