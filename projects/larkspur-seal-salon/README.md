# Larkspur Seal Salon

A late-night holographic seal parlour. Forge a neon seal from a single seed, drag to spin it, stamp it into the ledger, then export the plate or share a link that reopens the exact glyph.

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS v4 (custom CSS design system)
**Aesthetic:** cyberpunk editorial — void plum, acid chartreuse, coolant teal, hot petal, Instrument Serif + JetBrains Mono.

## Run

```bash
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
npm run preview  # serve dist/ on :4173
```

Demo is fully static, `base: './'`, and works from a subpath (e.g. `/p/larkspur-seal-salon/`). No backend, no API keys.

## Play (30 seconds)

1. Hit **PULL THE PRESS** or tap the seal. Every tap is an impression.
2. Tune **glyph family**, **ink frequency**, and **engraving density** on the console.
3. Drag the seal to rotate it. Press Space or Enter while the seal is focused to stamp, or use the button.
4. Recall any past impression from the ledger.
5. **EXPORT PNG** (1080×1350 with plate + caption), **COPY SHARE LINK**, or **SHARE SEAL** via the native share sheet.

## Features

- **Core interaction** — procedural canvas seal generator: seeded randomness, four glyph families (thorn, bloom, circuit, eye), 1–4 rings, hue-driven palette, drag-to-spin, tap/space to stamp with shockwave pulses and optional Web Audio thunk.
- **Polished UI** — asymmetric editorial hero, sticky forge stage, hard-shadow press buttons, scan sweep, marquee ticker, ink-bleed headline, scroll-linked ring rotation + progress rail, reveal-on-scroll, reduced-motion fallback.
- **Share/export** — client-side PNG composition (seal plate, caption, seal code), URL-hash config sharing (`#s=&h=&g=&r=`), clipboard fallback, `navigator.share` with file when supported.
- **Persistence** — impressions, stamp count and sound preference live in `localStorage`; nothing leaves the browser.
- **Scroll reaction** — document progress drives the nav rail, hero aperture rotation, headline tracking and the seal's own rotation; chains of sections reveal as they enter view.

## Structure

```
src/
  App.tsx        page, interaction state, export + share
  lib/seal.ts    seeded PRNG, palette, canvas seal renderer
  index.css      tokens, layout, motion, responsive rules
```

## Notes

- No network calls except the Google Fonts stylesheet; canvas and export work offline with serif/mono fallbacks.
- Share links encode only the seal parameters — no personal data.
- `dist/` assets are relative, so the build can be dropped under any static path.
