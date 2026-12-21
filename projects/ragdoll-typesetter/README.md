# Ragdoll Typesetter

A bauhaus physics toy. Type a word, press Enter, and its letters drop in as
spring-jointed ragdoll bodies — each letter a soft quad with two floppy stick
arms — that flop, crumple and pile up on the floor. Drag any letter to
rearrange the pile and fling it across the page. Save a still of the collapse
as a PNG.

## Open it

No build, no dependencies, no keys.

- Double-click `index.html` (works from `file://`), or
- `python3 -m http.server 8000` in this folder and visit
  `http://localhost:8000`

Fonts (Archivo Black, Space Mono) load from Google Fonts; offline it falls
back to Impact + system monospace and still works.

## Controls

| Do this | Get this |
| --- | --- |
| Type letters / digits, press `Enter` | The word drops in as letter ragdolls |
| Drag a letter, release | Move it; release with speed to fling it |
| `Shift` + `Enter` | Save a PNG still of the current pile |
| `Esc` | Clear the page |
| Type several words | They pile on top of each other (last 18 letters kept) |

Only one interaction model: typing and direct manipulation of letters. No
buttons, no menus, no modes; the toast is just feedback.

## Files

- `index.html` — poster frame (header mark, canvas stage, type line)
- `style.css` — bauhaus palette, type, 2px rules, responsive layout
- `app.js` — verlet physics (ring + cross-braces + spokes, spring limbs,
  particle collisions, ground friction), custom glyph-to-quad drawing, drag
  and fling, PNG export

## Palette

Paper `#F3EFE4`, ink `#141414`, plus three colours: red `#E23D28`, blue
`#1B4BC4`, yellow `#F4B400`. Nothing else.

## Tested

- Desktop (1200×800) and phone width (375×780): drops, piles, drags and flings
- `Shift+Enter` downloads `ragdoll-YYYYMMDD-HHMMSS.png`, `Esc` clears
- No console errors; physics settles without NaN (headless smoke script)
