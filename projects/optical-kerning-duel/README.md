# Optical Kerning Duel — 光学カーニング勝負

A small, single-file browser game about the space between letters. Three letter pairs a day, twenty seconds each: nudge them into optical balance, lock the spacing, and get scored by an actual pixel diff against the master kerning.

## Open it

- Double-click `index.html` — everything is inline and it runs from `file://`.
- Or serve the folder: `python3 -m http.server 8000`, then open <http://localhost:8000>.
- No build step, no npm, no backend, no API keys.

## Play

1. Press **Begin the duel**.
2. Drag the pair horizontally, or use `←` / `→` (hold `Shift` for 5px steps).
3. Press **Lock it**, `Enter`, or `Space` to set the spacing.
4. The vermilion ghost reveals the master spacing; the score is the pixel diff between your arrangement and the master.
5. Three pairs, 20 seconds each. Total score is out of 300.

A perfect match is 100. The score band is calibrated in em units, so the same challenge feels the same on a phone and on a desktop.

## Daily challenge & leaderboard

- The three pairs and their starting offsets are seeded from your local date, so the day’s challenge is stable.
- After the three rounds, stamp up to three initials on today’s board. Scores are kept in `localStorage` on this device (there is deliberately no backend).
- The header shows today’s best (`BEST —` until you stamp one).

## Share card

From the results screen, **Share scorecard** opens a 1080×1350 PNG-sized card with the date, total, pair scores and (if stamped) your daily rank.

- **Download PNG** saves the card.
- **Copy text** copies a short, pasteable result line.

## Design notes

- Palette: washi paper `#f0ece1`, sumi ink `#1b1914`, vermilion `#b94a32` — three colours, with tints made only from them.
- Type: Instrument Serif for the letters and display, Shippori Mincho for the Japanese labels. Google Fonts with a local serif fallback.
- The kerning is measured from real ink bounds (`actualBoundingBox*`), so negative optical gaps behave like real type.
- Scoring: both arrangements are rendered to an offscreen canvas and compared alpha-pixel by alpha-pixel. A 0.05em calibration shift sets the scale; scores reach zero around 0.2em off the master.

## Files

- `index.html` — the whole experiment (HTML + CSS + JS inline).
- `README.md` — this file.
- `.factory/result.json` — build result for the auto-forge harness.
