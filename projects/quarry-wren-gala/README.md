# Quarry Wren Gala

A tiny social seating experiment. Twelve wrens arrive at the quarry's annual gala; three stone tables wait. Drag the wrens into place (or tap one, then tap a table) and watch the night's harmony rise or sour.

The quarry keeps score from two things: every wren has someone it **adores** and someone it **cannot abide**. Seat a wren beside its beloved and it glows; seat it near its rival and a feud smoulders.

## Open it

Double-click `index.html` — it runs straight from `file://`, no build, no server, no API keys.

Or serve it locally:

```sh
python3 -m http.server 8080
# then visit http://localhost:8080
```

Google Fonts (Fraunces + Karla) load over the network; the page falls back to Georgia and the system sans without them.

## How to play

- **Drag** a wren from *The Unseated* tray onto a table, between tables, or back to the tray.
- **Tap/click** a wren to select it, then tap a table to seat it (tap the tray to send it back). Keyboard: focus a wren, press Enter, tab to a table, press Enter. `Esc` clears the selection.
- **Hover** a wren (mouse) to see whom it adores and whom it spurns; matching wrens light up moss-green or rust.
- Each table seats four. The reading in the corner is the **gala harmony**: content wrens raise it, feuds lower it, and only a full, happy quarry reaches *euphoric*.
- **Shuffle the flock** searches for a strong arrangement and deals it in.
- **Clear** empties every table.

## Share / export

- **Copy invite** puts the current seating into the URL hash (`#gala=...`) and copies the link, so a friend opens your exact arrangement. The URL also restores the seating on reload.
- **Save portrait** renders a 1080×1350 poster of the seating as a PNG and downloads it.
- The arrangement persists in `localStorage` between visits.

## Notes

- Everything is in one file: `index.html` (HTML + CSS + JS, no build step, no dependencies).
- Drag uses pointer events, so it works with mouse, pen and touch. Tap-to-seat is the reliable path on a phone.
- Motion respects `prefers-reduced-motion`.
- Built for the auto-forge "Quarry Wren Gala" prompt — biomorphic palette, Fraunces display type, morphing stone shapes, grain and drifting spores.
