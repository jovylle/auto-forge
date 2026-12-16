# Tape Ghost Choir

A dark-fantasy tape ritual in the browser. Record one bar of your voice, summon up to six
pitch-shifted ghosts, wobble the tape, and export the choir as a WAV.

## Run it

Open `index.html` directly, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

No build step, no dependencies, no network calls. Everything runs in the tab.

> Microphone access needs a secure context. Chrome and Edge usually allow it on `file://`;
> Safari may not. If the mic is refused, serve over `http://localhost` (or any HTTPS host).

## How to use

1. **Record** — press the big circle (or `Space`). It records exactly one bar at 80 BPM
   (3.0 seconds) and loops it immediately.
2. **Summon ghosts** — up to six. Each starts on an interval (fifth, octave, fourth below…)
   and has its own pitch slider from −12 to +24 semitones. Use the dot button to hush a ghost
   and ✕ to banish it. The first two ghosts arrive automatically after your first take.
3. **Tape** — the *Wobble* slider deepens the pitch drift; *Dropout* adds tape hiss and random
   gain drops.
4. **Export WAV** — one tap renders four bars offline (44.1 kHz, 16-bit stereo) and downloads
   `tape-ghost-choir.wav`.
5. **↺ new take** replaces the loop while keeping the current ghosts.

## Under the hood

- Web Audio API: looped `AudioBufferSourceNode`s, per-voice detune LFOs for wow/flutter,
  a procedural convolution reverb, soft saturation, a compressor, and a noise bed.
- Recording uses `getUserMedia` + `ScriptProcessorNode` to capture raw PCM, trimmed and
  normalized to one exact bar so ghosts stay rhythmic.
- Export re-builds the same graph in an `OfflineAudioContext` and encodes 16-bit PCM WAV
  by hand — no libraries.
- The circular sigil is a canvas visualizer drawing the live waveform, six ghost flames,
  rotating rune ticks, embers, and the record progress arc.
- System fonts only (Iowan Old Style / Palatino / Georgia and the system mono stack).

Nothing is uploaded and nothing is stored outside the page; the take lives in memory only.
