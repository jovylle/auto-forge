# Tansy Newt Nook

A pocket field terminal for pond newt surveys. Three modules, one local vault, no backend.

**Stack:** Vite + React 19 + TypeScript + Tailwind CSS v4
**Aesthetic:** sci-fi terminal (CRT scanlines, phosphor readouts, boot sequence)

## Modules

### 01 · Newt Log
Record a sighting: date, species (7 pond newts with Latin names), pond, head count,
behaviour chips (basking / foraging / courtship / sheltering / spawning) and free-text
field notes. Entries are written to `localStorage` on every change, listed newest first,
and can be deleted individually or purged (two-step confirm). An empty vault offers a
one-click demo survey.

### 02 · Pond Finder
Seven mapped ponds with pH, temperature, depth, weed cover, distance and survey status.
Compatibility is scored 4–99 against the selected target species by weighting pH (30%),
temperature (30%), depth (20%) and vegetation cover (20%), with a penalty on stressed
ponds. Filter by max distance, minimum pH and healthy ponds only. **Log visit** jumps to
the log with that pond pre-selected.

### 03 · Field Export
Builds a field report from the current log in Markdown (table + station header), JSON
(`tansy.fieldlog/1` schema with summary) or CSV (escaped, one row per record). Preview,
copy to clipboard (with `execCommand` fallback) or download as a file. Shows record count,
observed newts, payload size and vault usage.

## Palette — 3 colours + black/white

| Token | Value | Use |
| --- | --- | --- |
| `--color-void` | `#000000` | background (black) |
| `--color-bone` | `#ffffff` | primary text (white) |
| `--color-phos` | `#5df2a6` | phosphor green — base UI |
| `--color-amber` | `#ffc24b` | counts, alerts, primary actions |
| `--color-surge` | `#3fd3e8` | telemetry, behaviour tags |

Type: Chakra Petch (display) + JetBrains Mono (data), loaded from Google Fonts.

## Run

```bash
npm run dev      # local dev server
npm run build    # tsc -b && vite build → dist/
npm run preview  # serve the production build
```

`vite.config.ts` keeps `base: './'` so the build can be hosted under any subpath
(`/p/<slug>/`); `dist/index.html` references `./assets/...` only.

## Notes

- No API keys, no network calls at runtime except the Google Fonts stylesheet.
- Data never leaves the browser; clearing site data clears the log (the export module
  warns about this).
- `node_modules` is a symlink to the shared workspace install, as in sibling projects.
- Respects `prefers-reduced-motion`; all controls are keyboard reachable and labelled.
