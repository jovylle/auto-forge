# Bounce Chamber Sampler — 跳ね箱

A single-page, no-build web experiment: drop bouncy balls into a resonant chamber and
every collision plucks a tuned, koto-like note. Record the collisions for one four-count
cycle, loop them as a groove, and share the whole setup as a seeded link.

Everything is drawn with CSS and a 2D canvas, and every sound is synthesized live with
the Web Audio API. There are no images, no audio files, no backend and no dependencies.

## Open it

- **From disk:** double-click `index.html` (or open it in any modern browser). The
  script is a classic deferred script, so it runs from `file://`.
- **From a static host:** drop `index.html`, `style.css` and `app.js` into any static
  folder / Pages / bucket and serve it. No build step.

Fonts (Shippori Mincho, Zen Kaku Gothic New) load from Google Fonts when online and
fall back to system serif/sans when offline. Audio starts on your first tap or click,
as browsers require.

## How to play

1. **Drop** — tap or drag inside the chamber, or press *Drop ball*. A seeded opening
   volley of 7–8 balls also falls in after your first interaction.
2. **Listen** — each ball carries a pitch offset, and where it hits maps to a note in
   the selected scale (Hirajoshi, In-sen or Yō, rooted on G3). Harder hits are louder
   and brighter. A short filtered feedback delay gives the chamber its resonance.
3. **Tune** — Gravity (0.30×–2.40×) and Bounciness (0.30–0.95) reshape the motion,
   and the scale chips re-tune the note mapping in real time.
4. **Record** — press *Record*; for four counts every collision becomes a note tick on
   the timeline. Recording stops itself at the end of the cycle and starts looping.
   Press *Stop* earlier to keep a shorter pattern (it still loops on the 4-count grid).
5. **Loop** — *Loop* toggles playback of the captured pattern: notes re-trigger with
   ripples at the recorded positions and the playhead sweeps the timeline. Live balls
   keep bouncing on top. *New seed* clears the chamber and pattern.
6. **Share** — *Share preset* copies a link containing `seed`, `g` (gravity),
   `b` (bounciness) and `sc` (scale), e.g.
   `index.html?seed=kaze-42&g=1.20&b=0.80&sc=insen`. Opening that link restores the
   tuning and replays the same seeded ball drops. If the clipboard is blocked (some
   `file://` contexts), the link appears in a selectable field under the timeline.

## Seeded preset

The seed string drives a mulberry32 PRNG that fixes the opening volley: how many
balls, when each falls, horizontal position, initial push, radius, colour and pitch
offset. Slider and scale settings travel alongside it in the URL. *New seed* draws a
fresh word-and-number seed such as `mizu-89`.

## Files

- `index.html` — structure and controls
- `style.css` — washi/sumi/vermilion palette, layout, responsive rules
- `app.js` — physics, Web Audio synth, renderer, recording/looping, seed & sharing

## Notes / limits

- The pattern lives in memory for the session; only seed + tuning are shared in the URL.
- At most 14 live balls; settled or old balls fade out. Up to 22 simultaneous voices.
- Audio requires a browser with Web Audio (all current desktop and mobile browsers).
