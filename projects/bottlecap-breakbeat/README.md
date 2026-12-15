# Bottlecap Breakbeat

A tabletop sampler that lives in one page. Knock on the table, record it, and the machine
trims the silence, slices your knock into sixteen bottlecap pads, and lets you sequence a
looping breakbeat with swing. No build, no dependencies, no backend.

## Run it

Open `index.html` in a browser. That's it — it works from `file://` and from any static host.

- **House Break** — loads a synthesized tabletop break so you can hear the machine before
  you trust it with your own knocks.
- **Record** — needs mic permission. Knock the table 4–8 times, hit Stop. Recording stops
  itself at 8 seconds and silence before/after is trimmed.
- Click any pad to audition a slice; use **Magnify** to zoom the waveform and drag it to pan.
- **Engage** starts the loop (Space works too). Click a step to arm it; double-click a step
  to re-cut which slice it fires.
- **Tempo** and **Swing** are live while the loop runs.
- **Randomize** re-cuts the pattern and the slice assignment in one tap.
- **Bleed WAV** renders two bars through an offline audio context and downloads a 16-bit
  stereo `bottlecap-breakbeat-<bpm>bpm.wav`.

## How the slicing works

The one-shot is peak-normalized, trimmed, then run through an envelope-based onset detector.
Each detected hit becomes a base pad; leftover caps are filled with derived voices (pitched
and reversed versions of the hits, drawn in verdigris). A single knock still fills all
sixteen caps — one knock, sixteen voices.

The sequencer uses a 25 ms lookahead scheduler against the AudioContext clock, so timing
survives frame drops. Swing delays every second sixteenth by a fraction of a step. Export
uses the same scheduling code inside an `OfflineAudioContext`, so the WAV is sample-identical
in rhythm to what you hear.

BPM, swing, pattern and the secret are persisted in `localStorage`.

## Easter egg

There is one. The base plate has an engraving, and the pressure dial is not just for show.
(Spoiler: `↑ ↑ ↓ ↓ ← → ← → B A`, or tap the dial seven times.)

Found it, and the boiler opens the relief valve: 196 B.P.M., 42% swing, and a wax-sealed
certificate.

## Files

- `index.html` — structure
- `style.css` — brass, soot and verdigris; no framework
- `app.js` — recorder, slicer, sequencer, WAV encoder
