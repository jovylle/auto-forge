# Syllable Samba — 音節サンバ

Type a sentence. Every syllable becomes one drum hit on its own step, and the
whole sentence loops as a rhythm. Swap kits, push the swing, then export it as
a WAV.

## Open it

No build step, no dependencies, no server required:

- Double-click `index.html` (or drag it into a browser), or
- serve the folder: `python3 -m http.server 8000` → http://localhost:8000

Click **PLAY** once — browsers only start audio after a user gesture.

## Controls

| Control | What it does |
| --- | --- |
| Text field | Each syllable becomes a step in the loop (English syllables or one hit per kana/kanji; punctuation and spaces are rests) |
| Pad grid | Tap a pad to cycle it kick ● → snare × → hat · |
| PLAY / STOP | Start the loop (or press **Space** outside the text field) |
| LOOP | On: loops forever. Off: plays the pattern once and stops |
| TEMPO | 56–180 BPM, one eighth note per syllable |
| SWING | 0–66 %, delays every second step toward a triplet feel |
| KIT | NEON (punchy 808), TAPE (bit-crushed and saturated), IRON (metallic industrial) |
| WAV | Exports two loops as 44.1 kHz / 16-bit / stereo WAV, with swing applied |

Text, tempo, swing, kit and loop state persist in `localStorage`.

## How it works

- **Syllables:** a small heuristic syllabifier splits English words at vowel
  groups (a single consonant joins the next onset, clusters leave one consonant
  in the coda, silent final *e* is merged). CJK text is split per character.
  It is a heuristic, not a dictionary — unusual words can land one hit off.
- **Samples:** the kick, snare and hat are not downloaded. Each kit is
  synthesised into `Float32Array` buffers on first use (pitch-swept sine kick,
  filtered noise snare, high-passed noise hat), normalised per voice, then
  played through a compressor with a little stereo spread (kick centre, snare
  left, hat right).
- **Export:** the WAV is mixed offline from the same buffers, with the same
  swing offsets, so the file matches what you hear.

## Constraints

- Three colours only — crimson `#ff2a45`, cyan `#2be8d0`, amber `#f2b32e` —
  plus black `#07070b` and paper `#efe9df`.
- System fonts only: Hiragino Mincho / Yu Mincho for display, the OS mono font
  for readouts. No webfonts, no network requests.

## Files

- `index.html` — markup
- `style.css` — layout, palette, animation
- `app.js` — syllabifier, drum synthesis, sequencer, WAV encoder
