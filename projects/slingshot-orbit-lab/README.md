# SLINGSHOT / ORBIT LAB

A sci-fi-terminal gravity sandbox: drag gravity wells, pluck spring-tethered nodes and slingshot particles into looping orbits on a living canvas. No build step, no dependencies, no backend.

## Open it

Double-click `index.html` (works from `file://`), or serve the folder:

```sh
python3 -m http.server 8080
# http://localhost:8080
```

Fonts load from Google Fonts when online and fall back to system monospace offline.

## Controls

| Action | Result |
| --- | --- |
| **Drag a gravity well** | Moves the star / anchor; every free particle bends around its new position immediately. |
| **Pluck a tethered node** (Elastic Cluster) | Grab a ring node, pull it out of shape and release. It is flung with your pointer velocity and snaps back through its springs. |
| **Drag empty space** | Pull back like a slingshot. A dotted prediction arc shows the path; release to inject a new particle with that velocity. |
| **Gravity / Trail / Speed sliders** | Live tuning. `TRAIL` controls the persistence of the phosphor trail buffer. |
| **PAUSE / RESET / TRAILS** | Freeze time, reseed the current scene, or purge the trail buffer. |
| **GIF LOOP** | Records 32 frames at 12 fps, quantizes with median cut + ordered dither and encodes an animated, infinitely looping GIF89a in the browser. |
| **PNG SNAP** | Saves a 2× still of the clean canvas (no HUD overlays). |
| **?** | Operations manual. |

Keyboard: `Space` pause · `R` reset scene · `T` trails · `1` `2` `3` switch scenes.

## Sample scenes

1. **BINARY STARS** — two amber and cyan wells pulling on 84 particles; orbits tangle and whip.
2. **COMET PASSES** — one heavy star, eccentric orbits with long tails, plus four magenta comets.
3. **ELASTIC CLUSTER** — three anchor nodes, each ringed by eight spring-tethered particles (with neighbour springs), plus a drifting halo. Built for plucking.

## Easter egg

Type `void` (or `singularity`) anywhere over the page — or tap the orbit glyph in the header five times. A black hole opens at the centre of the grid, devours and re-emits particles, and the terminal shifts to a magenta palette. Type `void` again (or switch scenes) to close it.

## Files

- `index.html` — markup and HUD layout
- `style.css` — phosphor-cyan terminal theme, CRT scanlines, responsive layout
- `app.js` — physics, trail-buffer renderer, pointer interaction, exports, HUD
- `gif.js` — dependency-free GIF89a encoder (median-cut palette, ordered dither, LZW)

## Notes

- Physics: velocity-style integration with 2 substeps per frame, softened gravity, edge restitution and a speed cap; tethered particles use springs to their anchor plus neighbour links and ignore gravity so plucks stay snappy.
- Trails are a persistent additive canvas faded each frame, which keeps 80+ particles smooth at 60 fps.
- GIF capture happens at 360 px wide over ~2.7 s; encoding takes well under a second.
