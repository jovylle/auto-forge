# Ferry Lane Planner 航路計画端末

Sketch ferry lanes across the **Kagerō archipelago** (陽炎諸島) and get instant travel-time
cards. Click islands to string a route together, watch distance, sailing minutes and ETA update
live, and share the whole lane as a permalink.

Built as a keyboard-first, single-page tool with a Japanese-cyberpunk visual identity —
neon risograph palette, striped rising sun, mono telemetry type, pixel kanji and a CRT scanline
wash.

## Features

- **Sample island archipelago map** — nine fictional islands drawn as neon blobs over a striped
  rising sun, gridded sea, swell lines, depth contours, compass rose and a 10 km scale bar.
- **Click-to-draw ferry routes** — activate islands to append stops; each leg draws itself as a
  glowing arc with flowing lane dashes. Undo, reverse, clear and reload the sample lane. Hovering
  or focusing an island previews the next leg with its distance and sailing time.
- **Auto distance and travel times** — every leg gets a card (distance, sailing time, clock
  window, berth dwell); the voyage card totals distance in km and nautical miles, travel time,
  stop count and ETA (including a `+1d` marker for overnight arrivals). Choose a vessel class
  (Hydrofoil 36 kn · Catamaran 24 kn · Local Ferry 12 kn) and a departure time.
- **Shareable route permalink** — the address bar always encodes stops, vessel and departure
  (`?r=hig-kom-aka-tan&v=cat&d=0830`). `COPY LINK` copies it; opening any such URL restores the
  exact lane. The last lane is also kept in `localStorage`.

## Keyboard only

Every control is a native button, input or time field with a visible amber focus ring; nothing
depends on pointer or hover.

| Key | Action |
| --- | --- |
| `Tab` / `Shift+Tab` | Move through toolbar, islands, vessel classes, departure, share panel |
| `Enter` / `Space` | Activate the focused control — moor an island, pick a vessel, copy the link |
| `←` `→` `↑` `↓` | Hop focus between islands while a chart button is focused |
| `Home` / `End` | Jump to the first / last island |

Focusing an island previews the next leg; if a toolbar button disables itself after use (Undo /
Clear at the end of a route), focus moves to the first island instead of being lost. All motion
respects `prefers-reduced-motion`.

## How the numbers work

- Map coordinates live in a 1000 × 700 viewBox where **1 unit = 55 m** (the chart is ~55 km wide).
- Each leg is a quadratic Bézier arc; its length is sampled (32 segments) and scaled to km.
  Distance does not depend on the chosen vessel.
- Sailing time = `km ÷ (knots × 1.852)` hours, rounded to whole minutes per leg.
- Every intermediate stop adds **4 minutes** of berth dwell, counted in the total and on the
  cards, so leg clocks always add up to the ETA.
- ETA = departure + sailing time + dwell; clock labels wrap at 24 h and flag `+1d` when the
  arrival lands on the next day.

## Permalink format

```
?r=<codes>&v=<vessel>&d=<HHMM>
```

- `r` — dash-separated island codes in visiting order: `kom` Komoda, `aka` Akashi, `tan` Tanuki,
  `nag` Nagi, `mir` Mirai, `shi` Shiranui, `yob` Yobune, `hig` Higan, `kur` Kurose. An empty `r=`
  means a deliberately cleared lane; consecutive duplicates are collapsed.
- `v` — vessel code: `hyd`, `cat`, `loc`.
- `d` — 24-hour departure as `HHMM`, e.g. `0830`.

Unknown codes, invalid vessels and malformed times are ignored or replaced with defaults, so a
tampered link can never break the app. The URL is rewritten with `history.replaceState` as you
edit; no backend or API key is involved.

## Stack

Vite + React + TypeScript + Tailwind CSS v4 (via `@tailwindcss/vite`), no runtime dependencies
beyond React. Fonts (Oxanium, Share Tech Mono, DotGothic16, Noto Sans JP) come from Google Fonts
with system fallbacks. `vite.config.ts` keeps `base: './'` so the build works from any subpath.

## Scripts

```bash
npm run dev       # local dev server
npm run build     # tsc -b && vite build → dist/
npm run preview   # serve dist/
npm run check     # plain-Node self-check of routing, timing and permalink logic
```

`npm run check` runs `scripts/selfcheck.mjs` directly against `src/logic.ts` (Node ≥ 22.18 strips
types natively) and asserts arc geometry, per-leg timing, dwell sums, clock wrapping, route
editing, permalink round-trips and hostile input handling.

## Project map

```
index.html                   entry document (metadata, inline SVG favicon)
src/main.tsx                 React root
src/App.tsx                  state, URL/localStorage sync, clipboard, layout
src/data.ts                  islands, vessels, map constants
src/logic.ts                 pure geometry, timetable, formatting, permalink + storage codecs
src/components/ArchipelagoMap.tsx   SVG chart, island buttons, route strokes, keyboard nav
src/components/TravelPanel.tsx      voyage card, leg cards, share panel
src/index.css                Tailwind import, theme tokens, full cyberpunk component layer
scripts/selfcheck.mjs        logic self-check
```

The chart is a fictional place — Kagerō, its islands and its piers do not exist. State stays in
your browser; only the permalink leaves it.
