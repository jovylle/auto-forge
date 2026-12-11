# Rowan Tern Roundhouse

Six pixel terns, one spinning roundhouse, one minute of tide. A one-file browser
game in a chunky 16-bit palette.

## Open it

Double-click `index.html`, or serve the folder:

```
python3 -m http.server 8000
```

then visit http://localhost:8000. No build step, no dependencies, no network calls.

Works at 375px and up; wide screens get a framed "arcade cabinet" layout.

## How to play

1. The roundhouse spins. The stall nearest the bottom **gate** is your pick — it is
   outlined, and the gate lamp brightens as it lines up.
2. **Tap the house or press Space** to send that tern out to fish.
3. Line up dead-centre for a **GOLD** send (×2 catch); near-centre is silver (×1.5).
4. Each accurate send raises the **chain** (up to ×3); a sloppy send resets it.
5. Empty perches can't fly. Terns at sea sit in the harbor below with a return bar.
6. Sixty seconds per shift. The **harbor score** carries your best run in
   `localStorage`.

## The three mechanics

- **Tern stalls** — six named terns (Pip, Wren, Sable, Juno, Fen, Roan), each with
  its own base value and dive-recovery time, drawn as 16×16 pixel sprites.
- **Spin schedule** — the house cycles Calm (×1), Breeze (×1.5) and Gale (×2) on a
  fixed ribbon; the schedule panel shows which phase is live, how far through it is,
  and the countdown to the next one.
- **Harbor score** — live score with a chain meter, floating catch numbers,
  end-of-shift stats (fish landed, gold sends, silver catches, best chain), rank
  titles, and a persisted best score.

## Files

- `index.html` — everything (markup, CSS, JS) in one file, as required.
- `SPEC.md` — the brief this was built from.

## Notes

- No external fonts or assets; the tern sprites are generated as inline SVG from a
  text-based pixel map.
- Respects `prefers-reduced-motion`.
- Score data stays on the device; `localStorage` failures (private mode) are
  silently ignored.
