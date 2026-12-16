/* Tape Ghost Choir — one bar in, six ghosts out. */
(() => {
  "use strict";

  const BPM = 80;
  const BEATS = 4;
  const BAR = (60 / BPM) * BEATS; // 3.0s
  const MAX_GHOSTS = 6;
  const BASE_LEVEL = 0.7;
  const GHOST_LEVEL = 0.28;
  const PRESETS = [7, 12, -5, 19, 4, -12];
  const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
  const TAU = Math.PI * 2;
  const INTERVALS = [
    "Unison", "Minor 2nd", "Major 2nd", "Minor 3rd", "Major 3rd", "Perfect 4th",
    "Tritone", "Perfect 5th", "Minor 6th", "Major 6th", "Minor 7th", "Major 7th",
    "Octave", "Minor 9th", "Major 9th", "Minor 10th", "Major 10th", "Perfect 11th",
    "Tritone +8ve", "Perfect 12th", "Minor 13th", "Major 13th", "Minor 14th",
    "Major 14th", "Two octaves"
  ];

  const $ = (id) => document.getElementById(id);
  const els = {
    viz: $("viz"),
    recBtn: $("recordBtn"),
    recLabel: $("recLabel"),
    recHint: $("recHint"),
    status: $("status"),
    retake: $("retakeBtn"),
    ghostList: $("ghostList"),
    ghostEmpty: $("ghostEmpty"),
    ghostCount: $("ghostCount"),
    summon: $("summonBtn"),
    wobble: $("wobble"),
    wobbleVal: $("wobbleVal"),
    dropout: $("dropout"),
    dropoutVal: $("dropoutVal"),
    exportBtn: $("exportBtn")
  };

  const state = {
    ctx: null,
    master: null,
    analyser: null,
    inputAnalyser: null,
    buffer: null,
    playing: false,
    recording: false,
    exporting: false,
    wobble: 30,
    dropout: 18,
    ghosts: [],
    nextId: 1,
    voices: [],
    ghostVoices: new Map(),
    dropTimer: null,
    recStopTimer: null,
    recStart: 0,
    recChunks: [],
    stream: null,
    proc: null,
    inputSource: null,
    sink: null,
    flicker: 0
  };

  /* ---------------- audio helpers ---------------- */

  const rateFor = (semis) => Math.pow(2, semis / 12);
  const wobbleCents = (v) => (v / 100) * 80;
  const hissLevel = (v) => 0.004 + (v / 100) * 0.03;

  function satCurve() {
    const n = 1024;
    const c = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      c[i] = Math.tanh(x * 1.6) / Math.tanh(1.6);
    }
    return c;
  }

  function noiseBuffer(ctx, seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function impulse(ctx, seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return buf;
  }

  function buildMaster(ctx, dest, dropout) {
    const bus = ctx.createGain();
    bus.gain.value = 1;

    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 7800;
    tone.Q.value = 0.4;

    const shaper = ctx.createWaveShaper();
    shaper.curve = satCurve();
    shaper.oversample = "2x";

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 26;
    comp.ratio.value = 4;
    comp.attack.value = 0.008;
    comp.release.value = 0.25;

    const dry = ctx.createGain();
    dry.gain.value = 0.92;
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    const conv = ctx.createConvolver();
    conv.buffer = impulse(ctx, 2.4, 2.6);

    const out = ctx.createGain();
    out.gain.value = 0.9;

    bus.connect(tone);
    tone.connect(shaper);
    shaper.connect(dry);
    dry.connect(comp);
    shaper.connect(conv);
    conv.connect(wet);
    wet.connect(comp);
    comp.connect(out);
    out.connect(dest);

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer(ctx, 2);
    noise.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2600;
    const hiss = ctx.createGain();
    hiss.gain.value = hissLevel(dropout);
    noise.connect(hp);
    hp.connect(hiss);
    hiss.connect(tone);
    noise.start();

    return { bus, tone, shaper, comp, out, hiss, conv, wet };
  }

  function ensureCtx() {
    if (!state.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error("Web Audio is not supported here");
      const ctx = new AC();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.8;
      analyser.connect(ctx.destination);
      state.ctx = ctx;
      state.analyser = analyser;
      state.master = buildMaster(ctx, analyser, state.dropout);
    }
    if (state.ctx.state === "suspended") state.ctx.resume();
    return state.ctx;
  }

  function makeVoice(ctx, buffer, semitones, level, master, wobbleMul) {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.playbackRate.value = rateFor(semitones);

    const gain = ctx.createGain();
    gain.gain.value = level;
    src.connect(gain);
    gain.connect(master.bus);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.18 + Math.random() * 0.55;
    const depth = ctx.createGain();
    const scale = (0.6 + Math.random() * 0.7) * (wobbleMul || 1);
    depth.gain.value = wobbleCents(state.wobble) * scale;
    lfo.connect(depth);
    depth.connect(src.detune);

    src.start();
    lfo.start();

    return { src, gain, lfo, depth, scale };
  }

  function releaseVoice(v, now) {
    try {
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setTargetAtTime(0, now, 0.03);
    } catch (e) { /* already gone */ }
    try {
      v.src.stop(now + 0.22);
      v.lfo.stop(now + 0.22);
    } catch (e) { /* already stopped */ }
    const i = state.voices.indexOf(v);
    if (i >= 0) state.voices.splice(i, 1);
  }

  /* ---------------- playback ---------------- */

  function startPlayback() {
    if (!state.buffer || state.playing || state.recording) return;
    const ctx = ensureCtx();
    const master = state.master;
    const now = ctx.currentTime;

    master.bus.gain.cancelScheduledValues(now);
    master.bus.gain.setValueAtTime(1, now);
    master.hiss.gain.setTargetAtTime(hissLevel(state.dropout), now, 0.1);

    const base = makeVoice(ctx, state.buffer, 0, BASE_LEVEL, master, 0.6);
    state.voices.push(base);
    state.ghostVoices.clear();
    for (const gh of state.ghosts) {
      if (gh.muted) continue;
      const v = makeVoice(ctx, state.buffer, gh.semitones, GHOST_LEVEL, master, 1);
      state.voices.push(v);
      state.ghostVoices.set(gh.id, v);
    }

    state.playing = true;
    setStatus("the choir breathes");
    scheduleDrops();
    updateUI();
  }

  function stopPlayback(silent) {
    if (!state.playing) return;
    const ctx = state.ctx;
    const now = ctx ? ctx.currentTime : 0;
    state.playing = false;
    clearTimeout(state.dropTimer);
    state.dropTimer = null;
    if (ctx) {
      state.master.bus.gain.cancelScheduledValues(now);
      state.master.bus.gain.setValueAtTime(1, now);
      for (const v of state.voices.slice()) releaseVoice(v, now);
    }
    state.voices = [];
    state.ghostVoices.clear();
    if (!silent) setStatus("the choir rests");
    updateUI();
  }

  function scheduleDrops() {
    clearTimeout(state.dropTimer);
    if (!state.playing || !state.ctx) return;
    const ctx = state.ctx;
    const bus = state.master.bus.gain;
    const amt = state.dropout / 100;

    if (amt > 0.02) {
      const count = Math.round(amt * 4);
      for (let i = 0; i < count; i++) {
        const when = ctx.currentTime + 0.15 + Math.random() * BAR * 0.85;
        const dur = 0.03 + Math.random() * 0.11;
        const depth = 0.2 + Math.random() * 0.55;
        bus.setValueAtTime(1, when);
        bus.linearRampToValueAtTime(1 - depth, when + 0.012);
        bus.setValueAtTime(1 - depth, when + dur);
        bus.linearRampToValueAtTime(1, when + dur + 0.06);
        const lead = Math.max(0, (when - ctx.currentTime) * 1000);
        setTimeout(() => { state.flicker = 1; }, lead);
      }
    }
    state.dropTimer = setTimeout(scheduleDrops, BAR * 1000);
  }

  function scheduleDropsOffline(ctx, master, duration) {
    const amt = state.dropout / 100;
    if (amt <= 0.02) return;
    const bus = master.bus.gain;
    const bars = Math.ceil(duration / BAR);
    for (let b = 0; b < bars; b++) {
      const count = Math.round(amt * 4);
      for (let i = 0; i < count; i++) {
        const at = b * BAR + 0.2 + Math.random() * (BAR - 0.4);
        if (at > duration - 0.35) continue;
        const dur = 0.03 + Math.random() * 0.11;
        const depth = 0.2 + Math.random() * 0.55;
        bus.setValueAtTime(1, at);
        bus.linearRampToValueAtTime(1 - depth, at + 0.012);
        bus.setValueAtTime(1 - depth, at + dur);
        bus.linearRampToValueAtTime(1, at + dur + 0.06);
      }
    }
  }

  /* ---------------- recording ---------------- */

  async function startRecording() {
    const ctx = ensureCtx();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("no microphone here · needs localhost or https");
      return;
    }
    if (state.playing) stopPlayback(true);
    state.recChunks = [];
    setStatus("asking the microphone…");

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false }
      });
    } catch (err) {
      console.error(err);
      setStatus("the microphone refused · check permissions");
      return;
    }

    state.stream = stream;
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.7;
    src.connect(analyser);

    const proc = ctx.createScriptProcessor(2048, 1, 1);
    const sink = ctx.createGain();
    sink.gain.value = 0;
    proc.onaudioprocess = (ev) => {
      if (!state.recording) return;
      state.recChunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
    };
    analyser.connect(proc);
    proc.connect(sink);
    sink.connect(ctx.destination);

    state.inputAnalyser = analyser;
    state.proc = proc;
    state.inputSource = src;
    state.sink = sink;
    state.recStart = performance.now();
    state.recording = true;
    setStatus("listening for the dead…");
    updateUI();
    state.recStopTimer = setTimeout(stopRecording, BAR * 1000 + 40);
  }

  function stopRecording() {
    if (!state.recording) return;
    state.recording = false;
    clearTimeout(state.recStopTimer);
    state.recStopTimer = null;

    if (state.proc) {
      state.proc.onaudioprocess = null;
      try { state.proc.disconnect(); } catch (e) { /* gone */ }
    }
    if (state.inputSource) try { state.inputSource.disconnect(); } catch (e) { /* gone */ }
    if (state.sink) try { state.sink.disconnect(); } catch (e) { /* gone */ }
    if (state.stream) state.stream.getTracks().forEach((t) => t.stop());
    state.proc = null;
    state.inputSource = null;
    state.sink = null;
    state.stream = null;
    state.inputAnalyser = null;

    const ctx = state.ctx;
    const sr = ctx.sampleRate;
    const target = Math.round(BAR * sr);
    const data = new Float32Array(target);
    let off = 0;
    for (const chunk of state.recChunks) {
      if (off >= target) break;
      data.set(chunk.subarray(0, Math.min(chunk.length, target - off)), off);
      off += chunk.length;
    }
    state.recChunks = [];

    const fade = Math.min(256, Math.floor(sr * 0.008));
    for (let i = 0; i < fade; i++) {
      data[i] *= i / fade;
      data[target - 1 - i] *= i / fade;
    }

    let peak = 0;
    for (let i = 0; i < target; i++) peak = Math.max(peak, Math.abs(data[i]));
    if (peak < 0.0005) {
      setStatus("only silence came back · try again, closer");
      updateUI();
      return;
    }
    const norm = Math.min(2.4, 0.85 / peak);
    for (let i = 0; i < target; i++) data[i] *= norm;

    const buf = ctx.createBuffer(1, target, sr);
    buf.copyToChannel(data, 0);
    state.buffer = buf;

    if (!state.ghosts.length) {
      addGhost(7);
      addGhost(12);
    }
    setStatus("the choir takes shape");
    updateUI();
    startPlayback();
  }

  /* ---------------- ghosts ---------------- */

  function intervalName(s) {
    const abs = Math.min(24, Math.abs(s));
    return (s < 0 ? "Below · " : "") + INTERVALS[abs];
  }

  function signed(s) {
    return s === 0 ? "±0 st" : (s > 0 ? "+" : "") + s + " st";
  }

  function addGhost(semitones) {
    if (state.ghosts.length >= MAX_GHOSTS) return;
    const preset = semitones === undefined
      ? PRESETS[state.ghosts.length % PRESETS.length]
      : semitones;
    const ghost = { id: state.nextId++, semitones: preset, muted: false };
    state.ghosts.push(ghost);

    if (state.playing && !ghost.muted) {
      const v = makeVoice(state.ctx, state.buffer, ghost.semitones, GHOST_LEVEL, state.master, 1);
      state.voices.push(v);
      state.ghostVoices.set(ghost.id, v);
    }

    renderGhosts();
    updateUI();
    if (state.buffer) setStatus("a ghost joins the choir");
  }

  function banishGhost(id) {
    const i = state.ghosts.findIndex((g) => g.id === id);
    if (i < 0) return;
    state.ghosts.splice(i, 1);
    const v = state.ghostVoices.get(id);
    if (v) {
      state.ghostVoices.delete(id);
      releaseVoice(v, state.ctx ? state.ctx.currentTime : 0);
    }
    renderGhosts();
    updateUI();
    if (state.buffer) setStatus("a ghost is released");
  }

  function toggleHush(id) {
    const g = state.ghosts.find((x) => x.id === id);
    if (!g) return;
    g.muted = !g.muted;
    const now = state.ctx ? state.ctx.currentTime : 0;

    if (state.playing) {
      if (g.muted) {
        const v = state.ghostVoices.get(id);
        if (v) {
          state.ghostVoices.delete(id);
          releaseVoice(v, now);
        }
      } else {
        const v = makeVoice(state.ctx, state.buffer, g.semitones, GHOST_LEVEL, state.master, 1);
        state.voices.push(v);
        state.ghostVoices.set(id, v);
      }
    }
    renderGhosts();
  }

  function renderGhosts() {
    els.ghostList.innerHTML = "";
    state.ghosts.forEach((g, i) => {
      const li = document.createElement("li");
      li.className = "ghost" + (g.muted ? " is-hushed" : "");
      li.dataset.id = g.id;
      li.innerHTML =
        '<span class="ghost-index">' + ROMAN[i] + "</span>" +
        '<div class="ghost-body">' +
          '<div class="ghost-line">' +
            '<span class="ghost-name">' + intervalName(g.semitones) + "</span>" +
            '<span class="ghost-pitch">' + signed(g.semitones) + "</span>" +
          "</div>" +
          '<input class="ghost-range" type="range" min="-12" max="24" step="1" value="' + g.semitones + '" aria-label="Ghost ' + (i + 1) + ' pitch">' +
        "</div>" +
        '<button class="ghost-btn hush" type="button" aria-pressed="' + g.muted + '" title="' + (g.muted ? "Wake" : "Hush") + '">' + (g.muted ? "◌" : "●") + "</button>" +
        '<button class="ghost-btn banish" type="button" title="Banish ghost">✕</button>';

      const range = li.querySelector(".ghost-range");
      setFill(range);
      range.addEventListener("input", () => {
        g.semitones = Number(range.value);
        li.querySelector(".ghost-name").textContent = intervalName(g.semitones);
        li.querySelector(".ghost-pitch").textContent = signed(g.semitones);
        setFill(range);
        const v = state.ghostVoices.get(g.id);
        if (v && state.ctx) {
          v.src.playbackRate.setTargetAtTime(rateFor(g.semitones), state.ctx.currentTime, 0.05);
        }
      });

      li.querySelector(".hush").addEventListener("click", () => toggleHush(g.id));
      li.querySelector(".banish").addEventListener("click", () => banishGhost(g.id));
      els.ghostList.appendChild(li);
    });
    els.ghostEmpty.hidden = state.ghosts.length > 0;
  }

  /* ---------------- ui ---------------- */

  function setStatus(text) {
    els.status.textContent = text;
    els.status.classList.remove("pulse");
    void els.status.offsetWidth;
    els.status.classList.add("pulse");
  }

  function setFill(el) {
    const min = Number(el.min) || 0;
    const max = Number(el.max) || 100;
    const v = Number(el.value);
    el.style.setProperty("--fill", ((v - min) / (max - min)) * 100 + "%");
  }

  function updateUI() {
    const has = !!state.buffer;
    els.recBtn.classList.toggle("is-recording", state.recording);
    els.recBtn.classList.toggle("is-playing", state.playing);
    els.recLabel.textContent = state.recording ? "Listening" : state.playing ? "Silence" : has ? "Listen" : "Record";
    els.recHint.textContent = state.recording ? "one bar" : state.playing ? "the loop breathes" : has ? "replay the choir" : "one bar · 3.0s";
    els.recBtn.setAttribute("aria-label", state.recording ? "Stop recording" : state.playing ? "Stop the choir" : has ? "Play the choir" : "Record one bar");
    els.retake.hidden = !has || state.recording;
    els.summon.disabled = !has || state.recording || state.ghosts.length >= MAX_GHOSTS;
    els.exportBtn.disabled = !has || state.recording || state.exporting;
    els.ghostCount.textContent = state.ghosts.length + " / " + MAX_GHOSTS;
    els.ghostEmpty.hidden = state.ghosts.length > 0;
    document.body.classList.toggle("is-live", state.playing || state.recording);
  }

  /* ---------------- wav export ---------------- */

  function encodeWav(buffer) {
    const channels = buffer.numberOfChannels;
    const length = buffer.length;
    const sampleRate = buffer.sampleRate;
    const bytes = 44 + length * channels * 2;
    const ab = new ArrayBuffer(bytes);
    const view = new DataView(ab);

    const str = (offset, text) => {
      for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
    };

    str(0, "RIFF");
    view.setUint32(4, bytes - 8, true);
    str(8, "WAVE");
    str(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * channels * 2, true);
    view.setUint16(32, channels * 2, true);
    view.setUint16(34, 16, true);
    str(36, "data");
    view.setUint32(40, length * channels * 2, true);

    const data = [];
    for (let c = 0; c < channels; c++) data.push(buffer.getChannelData(c));

    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let c = 0; c < channels; c++) {
        const s = Math.max(-1, Math.min(1, data[c][i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([ab], { type: "audio/wav" });
  }

  async function exportWav() {
    if (!state.buffer || state.exporting) return;
    state.exporting = true;
    updateUI();
    setStatus("pressing the choir to wax…");
    try {
      const duration = BAR * 4;
      const sr = 44100;
      const ctx = new OfflineAudioContext(2, Math.ceil(duration * sr), sr);
      const master = buildMaster(ctx, ctx.destination, state.dropout);

      makeVoice(ctx, state.buffer, 0, BASE_LEVEL, master, 0.6);
      for (const g of state.ghosts) {
        if (g.muted) continue;
        makeVoice(ctx, state.buffer, g.semitones, GHOST_LEVEL, master, 1);
      }
      scheduleDropsOffline(ctx, master, duration);

      master.out.gain.setValueAtTime(0, 0);
      master.out.gain.linearRampToValueAtTime(0.9, 0.02);
      master.out.gain.setValueAtTime(0.9, duration - 0.14);
      master.out.gain.linearRampToValueAtTime(0, duration - 0.01);

      const rendered = await ctx.startRendering();
      const blob = encodeWav(rendered);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tape-ghost-choir.wav";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setStatus("pressed to wax · wav saved");
    } catch (err) {
      console.error(err);
      setStatus("the wax broke · export failed");
    } finally {
      state.exporting = false;
      updateUI();
    }
  }

  /* ---------------- wiring ---------------- */

  async function onRecordClick() {
    try {
      if (state.recording) { stopRecording(); return; }
      if (!state.buffer) { await startRecording(); return; }
      if (state.playing) stopPlayback(); else startPlayback();
    } catch (err) {
      console.error(err);
      setStatus("the machine jammed · check the console");
    }
  }

  els.recBtn.addEventListener("click", onRecordClick);

  els.retake.addEventListener("click", async () => {
    if (state.recording) return;
    if (state.playing) stopPlayback(true);
    try { await startRecording(); } catch (err) { console.error(err); }
  });

  els.summon.addEventListener("click", () => addGhost());
  els.exportBtn.addEventListener("click", exportWav);

  els.wobble.addEventListener("input", () => {
    state.wobble = Number(els.wobble.value);
    els.wobbleVal.textContent = state.wobble + "%";
    setFill(els.wobble);
    if (state.ctx && state.playing) {
      const now = state.ctx.currentTime;
      for (const v of state.voices) {
        v.depth.gain.setTargetAtTime(wobbleCents(state.wobble) * v.scale, now, 0.08);
      }
    }
  });

  els.dropout.addEventListener("input", () => {
    state.dropout = Number(els.dropout.value);
    els.dropoutVal.textContent = state.dropout + "%";
    setFill(els.dropout);
    if (state.ctx && state.master) {
      state.master.hiss.gain.setTargetAtTime(hissLevel(state.dropout), state.ctx.currentTime, 0.2);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.code !== "Space") return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "BUTTON" || tag === "TEXTAREA") return;
    e.preventDefault();
    els.recBtn.click();
  });

  setFill(els.wobble);
  setFill(els.dropout);
  updateUI();

  /* ---------------- canvas sigil ---------------- */

  const viz = els.viz;
  const g2d = viz.getContext("2d");
  const waveBuf = new Uint8Array(1024);
  const RING_N = 160;
  const ring = new Float32Array(RING_N);
  const embers = [];
  let vw = 0;
  let vh = 0;
  let smooth = 0;

  function fitCanvas() {
    const rect = viz.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    vw = rect.width;
    vh = rect.height;
    viz.width = Math.max(1, Math.round(vw * dpr));
    viz.height = Math.max(1, Math.round(vh * dpr));
    g2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (window.ResizeObserver) {
    new ResizeObserver(fitCanvas).observe(viz);
  } else {
    window.addEventListener("resize", fitCanvas);
  }
  fitCanvas();

  function drawFrame(now) {
    requestAnimationFrame(drawFrame);
    if (!vw || !vh) return;

    const t = now / 1000;
    const live = state.playing || state.recording;

    let energy = 0;
    const analyser = state.recording ? state.inputAnalyser : state.playing ? state.analyser : null;
    if (analyser) {
      analyser.getByteTimeDomainData(waveBuf);
      let sum = 0;
      for (let i = 0; i < waveBuf.length; i += 8) {
        const v = (waveBuf[i] - 128) / 128;
        sum += v * v;
      }
      energy = Math.sqrt(sum / (waveBuf.length / 8));
    }
    smooth += (Math.min(1, energy * 2.6) - smooth) * 0.14;
    state.flicker *= 0.88;
    if (state.flicker < 0.01) state.flicker = 0;

    const cx = vw / 2;
    const cy = vh / 2;
    const R = Math.max(56, Math.min(vw, vh) / 2 - 8);
    const warm = state.recording ? "193, 74, 82" : "227, 176, 106";

    g2d.clearRect(0, 0, vw, vh);

    const aura = g2d.createRadialGradient(cx, cy, R * 0.05, cx, cy, R * 0.95);
    aura.addColorStop(0, "rgba(" + warm + "," + (live ? 0.13 : 0.05) + ")");
    aura.addColorStop(0.6, "rgba(" + warm + "," + (live ? 0.04 : 0.015) + ")");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    g2d.fillStyle = aura;
    g2d.fillRect(0, 0, vw, vh);

    g2d.beginPath();
    g2d.arc(cx, cy, R * 0.98, 0, TAU);
    g2d.strokeStyle = "rgba(227, 176, 106, 0.18)";
    g2d.lineWidth = 1;
    g2d.stroke();

    const ticks = 72;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * TAU + t * 0.018;
      const long = i % 6 === 0;
      const r1 = R * 0.94;
      const r2 = R * (long ? 0.895 : 0.915);
      g2d.beginPath();
      g2d.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      g2d.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      g2d.strokeStyle = long ? "rgba(227, 176, 106, 0.34)" : "rgba(236, 228, 212, 0.11)";
      g2d.lineWidth = long ? 1.2 : 0.8;
      g2d.stroke();
    }

    g2d.save();
    g2d.setLineDash([1.5, 9]);
    g2d.lineDashOffset = -t * 8;
    g2d.beginPath();
    g2d.arc(cx, cy, R * 0.74, 0, TAU);
    g2d.strokeStyle = "rgba(143, 220, 201, 0.15)";
    g2d.lineWidth = 1;
    g2d.stroke();
    g2d.restore();

    for (let i = 0; i < RING_N; i++) {
      const idx = Math.floor((i / RING_N) * waveBuf.length);
      const v = live ? (waveBuf[idx] - 128) / 128 : 0;
      ring[i] += (v - ring[i]) * 0.32;
    }

    if (live) {
      g2d.beginPath();
      for (let i = 0; i <= RING_N; i++) {
        const v = ring[i % RING_N];
        const a = (i / RING_N) * TAU - Math.PI / 2 + t * 0.04;
        const rr = R * 0.62 + v * R * 0.15 * (0.5 + smooth);
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;
        if (i === 0) g2d.moveTo(x, y); else g2d.lineTo(x, y);
      }
      g2d.closePath();
      g2d.lineWidth = 1.2;
      g2d.strokeStyle = state.recording
        ? "rgba(224, 110, 116, 0.9)"
        : "rgba(246, 217, 160, " + (0.55 + smooth * 0.4) + ")";
      g2d.shadowBlur = 12;
      g2d.shadowColor = state.recording ? "rgba(193, 74, 82, 0.8)" : "rgba(227, 176, 106, 0.6)";
      g2d.stroke();
      g2d.shadowBlur = 0;
    } else {
      g2d.beginPath();
      g2d.arc(cx, cy, R * 0.62, 0, TAU);
      g2d.strokeStyle = "rgba(236, 228, 212, 0.07)";
      g2d.lineWidth = 1;
      g2d.stroke();
    }

    for (let i = 0; i < MAX_GHOSTS; i++) {
      const a = -Math.PI / 2 + (i / MAX_GHOSTS) * TAU + t * 0.012;
      const ghost = state.ghosts[i];
      const wob = ghost && live
        ? Math.sin(t * (0.8 + state.wobble / 60) + i * 1.7) * (2 + state.wobble * 0.05)
        : 0;
      const rr = R * 0.86 + wob;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;

      if (ghost) {
        const pulse = 0.75 + 0.25 * Math.sin(t * 5 + i * 2.1);
        const alpha = (ghost.muted ? 0.2 : 0.55 + smooth * 0.4) * pulse * (1 - state.flicker * 0.75);
        const halo = g2d.createRadialGradient(x, y, 0, x, y, 13);
        halo.addColorStop(0, "rgba(246, 217, 160, " + Math.min(1, alpha + 0.2) + ")");
        halo.addColorStop(0.4, "rgba(227, 176, 106, " + alpha * 0.5 + ")");
        halo.addColorStop(1, "rgba(227, 176, 106, 0)");
        g2d.fillStyle = halo;
        g2d.beginPath();
        g2d.arc(x, y, 13, 0, TAU);
        g2d.fill();
        g2d.fillStyle = ghost.muted ? "rgba(140, 130, 115, 0.8)" : "rgba(255, 240, 205, 0.95)";
        g2d.beginPath();
        g2d.arc(x, y, 2.2, 0, TAU);
        g2d.fill();
      } else {
        g2d.beginPath();
        g2d.arc(x, y, 1.8, 0, TAU);
        g2d.strokeStyle = "rgba(236, 228, 212, 0.22)";
        g2d.lineWidth = 1;
        g2d.stroke();
      }
    }

    if (state.recording) {
      const p = Math.min(1, (performance.now() - state.recStart) / 1000 / BAR);
      g2d.beginPath();
      g2d.arc(cx, cy, R * 0.98, -Math.PI / 2, -Math.PI / 2 + p * TAU);
      g2d.strokeStyle = "rgba(224, 87, 95, 0.95)";
      g2d.lineWidth = 2.5;
      g2d.lineCap = "round";
      g2d.shadowBlur = 12;
      g2d.shadowColor = "rgba(193, 74, 82, 0.8)";
      g2d.stroke();
      g2d.shadowBlur = 0;

      const beatsLeft = Math.max(1, Math.ceil((BAR - (performance.now() - state.recStart) / 1000) / (60 / BPM)));
      const txt = beatsLeft + (beatsLeft === 1 ? " beat" : " beats");
      if (els.recHint.textContent !== txt) els.recHint.textContent = txt;
    }

    if (live && Math.random() < 0.5) {
      embers.push({
        x: cx + (Math.random() - 0.5) * R * 1.4,
        y: cy + R * (0.55 + Math.random() * 0.2),
        vy: -(0.2 + Math.random() * 0.5),
        life: 1,
        size: 0.5 + Math.random() * 1.3
      });
    }
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.y += e.vy;
      e.life -= 0.004 + Math.random() * 0.003;
      if (e.life <= 0 || e.y < cy - R * 0.95) {
        embers.splice(i, 1);
        continue;
      }
      g2d.fillStyle = "rgba(246, 217, 160, " + e.life * 0.35 + ")";
      g2d.beginPath();
      g2d.arc(e.x, e.y, e.size, 0, TAU);
      g2d.fill();
    }
    if (embers.length > 70) embers.splice(0, embers.length - 70);
  }

  requestAnimationFrame(drawFrame);
})();
