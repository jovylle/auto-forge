/* Bottlecap Breakbeat — tabletop one-shot sampler
   record -> auto-trim -> onset slice into 16 caps -> swing sequencer -> WAV */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var dom = {
    machine: $('#machine'), wave: $('#wave'), scope: $('#scope'), prompt: $('#prompt'),
    recBtn: $('#recBtn'), recLabel: $('#recLabel'), demoBtn: $('#demoBtn'),
    zoom: $('#zoom'), zoomOut: $('#zoomOut'), sampleStatus: $('#sampleStatus'),
    padGrid: $('#padGrid'), padStatus: $('#padStatus'), seq: $('#seq'),
    playBtn: $('#playBtn'), bpm: $('#bpm'), bpmRead: $('#bpmRead'), bpmVal: $('#bpmVal'),
    needle: $('#needle'), swing: $('#swing'), swingVal: $('#swingVal'),
    randBtn: $('#randBtn'), wavBtn: $('#wavBtn'), gauge: $('#gauge'),
    toast: $('#toast'), certificate: $('#certificate'), recTime: $('#recTime'),
    vent: $('#vent')
  };

  var S = {
    ctx: null, master: null,
    buffer: null, rev: null, pads: [], onsets: [],
    steps: [],
    bpm: 92, swing: 0.18,
    playing: false, step: 0, schedStep: 0, nextTime: 0, timer: 0, queue: [], raf: 0,
    live: new Set(),
    recording: false, recorder: null, stream: null, chunks: [], recStart: 0,
    analyser: null, recRaf: 0, autoStop: 0,
    zoom: 1, pan: 0,
    egg: false, dialTaps: 0, dialTimer: 0
  };

  var BPM_MIN = 70, BPM_MAX = 200;
  var KEY = 'bottlecap-breakbeat:v1';

  /* ------------------------------------------------------------------ audio */

  function ac() {
    if (!S.ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      S.ctx = new C();
      var comp = S.ctx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.22;
      S.master = S.ctx.createGain();
      S.master.gain.value = 0.9;
      S.master.connect(comp).connect(S.ctx.destination);
    }
    if (S.ctx.state === 'suspended') S.ctx.resume();
    return S.ctx;
  }

  function playPad(index, when, gain, ctx, dest) {
    var pad = S.pads[index];
    if (!pad || !S.buffer) return null;
    ctx = ctx || S.ctx;
    dest = dest || S.master;
    var src = ctx.createBufferSource();
    src.buffer = pad.reverse ? S.rev : S.buffer;
    src.playbackRate.value = pad.rate;
    var g = ctx.createGain();
    g.gain.value = (pad.gain || 1) * (gain || 1);
    src.connect(g).connect(dest);
    var off = pad.reverse ? (S.buffer.duration - pad.end) : pad.start;
    var dur = Math.max(0.01, pad.end - pad.start);
    src.start(when || 0, Math.max(0, off), dur);
    if (ctx === S.ctx) {
      S.live.add(src);
      src.onended = function () { S.live.delete(src); };
    }
    return src;
  }

  /* -------------------------------------------------------------- slicing */

  function reverseBuffer(buf) {
    var out = S.ctx.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
    for (var c = 0; c < buf.numberOfChannels; c++) {
      var src = buf.getChannelData(c), dst = out.getChannelData(c);
      for (var i = 0, n = buf.length; i < n; i++) dst[i] = src[n - 1 - i];
    }
    return out;
  }

  function detectOnsets(buf) {
    var data = buf.getChannelData(0), sr = buf.sampleRate;
    var win = Math.max(1, Math.floor(sr * 0.004)), env = [];
    for (var i = 0; i < data.length; i += win) {
      var sum = 0, end = Math.min(i + win, data.length);
      for (var j = i; j < end; j++) sum += data[j] * data[j];
      env.push(Math.sqrt(sum / Math.max(1, end - i)));
    }
    var peak = 0;
    for (var k = 0; k < env.length; k++) if (env[k] > peak) peak = env[k];
    if (peak < 0.004) return [];
    var thr = Math.max(peak * 0.12, 0.005), onsets = [], armed = true, last = -1;
    for (var m = 0; m < env.length; m++) {
      if (env[m] > thr && armed) {
        var t = (m * win) / sr;
        if (t - last > 0.045) { onsets.push(t); last = t; }
        armed = false;
      } else if (env[m] < thr * 0.6) {
        armed = true;
      }
    }
    return onsets.slice(0, 16);
  }

  var VARIANTS = [
    { rate: 1.5 }, { rate: 0.75 }, { reverse: true }, { rate: 2 },
    { rate: 0.62 }, { rate: 1.25, reverse: true }
  ];

  function buildPads(buffer, onsets) {
    S.buffer = buffer;
    S.rev = reverseBuffer(buffer);
    S.onsets = onsets;
    var total = buffer.duration, base = [];

    if (onsets.length >= 3) {
      for (var i = 0; i < onsets.length; i++) {
        var start = Math.max(0, onsets[i] - 0.008);
        var end = i + 1 < onsets.length
          ? Math.max(start + 0.03, onsets[i + 1] - 0.006)
          : Math.min(total, onsets[i] + 0.4);
        if (end - start < 0.02) continue;
        base.push({ start: start, end: end, rate: 1, reverse: false, gain: 1, base: true });
      }
    }
    if (!base.length) base.push({ start: 0, end: total, rate: 1, reverse: false, gain: 1, base: true });

    var pads = base.slice(0, 16), k = 0;
    while (pads.length < 16 && k < 96) {
      var src = base[k % base.length];
      var v = VARIANTS[Math.floor(k / base.length) % VARIANTS.length];
      pads.push({
        start: src.start, end: src.end,
        rate: v.rate || 1, reverse: !!v.reverse,
        gain: 0.85, base: false
      });
      k++;
    }
    S.pads = pads;
  }

  function autoTrim(buffer) {
    var data = buffer.getChannelData(0), sr = buffer.sampleRate;
    var peak = 0;
    for (var i = 0; i < data.length; i++) { var a = Math.abs(data[i]); if (a > peak) peak = a; }
    if (peak < 0.012) return null;

    var thr = Math.max(peak * 0.08, 0.006);
    var s = 0, e = data.length - 1;
    while (s < data.length && Math.abs(data[s]) < thr) s++;
    while (e > s && Math.abs(data[e]) < thr) e--;
    s = Math.max(0, s - Math.floor(sr * 0.02));
    e = Math.min(data.length, e + Math.floor(sr * 0.1));
    if (e - s < sr * 0.03) return null;

    var out = S.ctx.createBuffer(1, e - s, sr), dst = out.getChannelData(0);
    var norm = 0.92 / peak;
    for (var j = 0; j < dst.length; j++) dst[j] = Math.min(1, Math.max(-1, data[s + j] * norm));

    var fadeIn = Math.min(dst.length, Math.floor(sr * 0.004));
    for (var f = 0; f < fadeIn; f++) dst[f] *= f / fadeIn;
    var fadeOut = Math.min(dst.length, Math.floor(sr * 0.03));
    for (var o = 0; o < fadeOut; o++) dst[dst.length - 1 - o] *= o / fadeOut;

    return { buffer: out, trimmed: (e - s) / sr, original: buffer.duration };
  }

  /* ------------------------------------------------------------- rendering */

  function dpr() { return Math.min(2, window.devicePixelRatio || 1); }

  function sizeCanvas(c) {
    var r = dpr(), w = c.clientWidth || 300, h = c.clientHeight || 100;
    if (c.width !== Math.floor(w * r) || c.height !== Math.floor(h * r)) {
      c.width = Math.floor(w * r); c.height = Math.floor(h * r);
    }
    var g = c.getContext('2d');
    g.setTransform(r, 0, 0, r, 0, 0);
    return { g: g, w: w, h: h };
  }

  function drawWave() {
    var d = sizeCanvas(dom.wave), g = d.g, w = d.w, h = d.h;
    g.clearRect(0, 0, w, h);

    // etched grid
    g.strokeStyle = 'rgba(95,144,120,.13)';
    g.lineWidth = 1;
    for (var x = 0; x < w; x += 28) {
      g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, h); g.stroke();
    }
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();

    if (!S.buffer) return;

    var data = S.buffer.getChannelData(0), len = data.length;
    var vis = 1 / S.zoom;
    var startF = S.pan * (1 - vis);
    var s0 = Math.floor(len * startF), s1 = Math.floor(len * (startF + vis));

    // slice curtain marks
    if (S.pads.length) {
      g.font = '7px Oswald, system-ui, sans-serif';
      for (var p = 0; p < S.pads.length; p++) {
        if (!S.pads[p].base) continue;
        var fx = ((S.pads[p].start * S.buffer.sampleRate) - s0) / Math.max(1, s1 - s0);
        if (fx < 0 || fx > 1) continue;
        var px = fx * w;
        g.fillStyle = 'rgba(255,179,71,.09)';
        g.fillRect(px, 0, 1.5, h);
        g.fillStyle = 'rgba(255,179,71,.7)';
        g.fillRect(px, 0, 1, 8);
        if (px > 10 && px < w - 8) {
          g.fillStyle = 'rgba(255,179,71,.62)';
          g.fillText(String(p + 1), px + 3, 11);
        }
      }
    }

    var grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ffd79a');
    grad.addColorStop(.5, '#e0b45f');
    grad.addColorStop(1, '#8a6a2e');
    g.fillStyle = grad;

    var cols = Math.max(1, Math.floor(w / 2));
    var per = Math.max(1, Math.floor((s1 - s0) / cols));
    for (var c = 0; c < cols; c++) {
      var a = s0 + c * per, b = Math.min(s1, a + per);
      var lo = 0, hi = 0;
      for (var i = a; i < b; i += 2) { var v = data[i] || 0; if (v < lo) lo = v; if (v > hi) hi = v; }
      var y1 = h / 2 - hi * (h * 0.46);
      var y2 = h / 2 - lo * (h * 0.46);
      g.fillRect(c * 2, y1, 1.6, Math.max(1, y2 - y1));
    }
  }

  function drawPadWave(canvas, pad) {
    if (!S.buffer) return;
    var d = sizeCanvas(canvas), g = d.g, w = d.w, h = d.h;
    g.clearRect(0, 0, w, h);
    var sr = S.buffer.sampleRate;
    var data = S.buffer.getChannelData(0);
    var a = Math.floor(pad.start * sr), b = Math.floor(pad.end * sr);
    var cols = Math.max(1, Math.floor(w / 2)), per = Math.max(1, Math.floor((b - a) / cols));
    g.fillStyle = 'rgba(201,169,97,.95)';
    for (var c = 0; c < cols; c++) {
      var s = a + c * per, e = Math.min(b, s + per);
      var lo = 0, hi = 0;
      for (var i = s; i < e; i++) { var v = data[i] || 0; if (v < lo) lo = v; if (v > hi) hi = v; }
      var y1 = h / 2 - hi * (h * 0.42), y2 = h / 2 - lo * (h * 0.42);
      g.fillRect(c * 2, y1, 1.6, Math.max(1, y2 - y1));
    }
  }

  function renderPads() {
    dom.padGrid.innerHTML = '';
    for (var i = 0; i < 16; i++) {
      var b = document.createElement('button');
      b.className = 'pad';
      b.dataset.i = i;
      b.type = 'button';
      b.setAttribute('aria-label', 'Bottlecap pad ' + (i + 1));
      b.innerHTML = '<span class="pad-face"><canvas class="pad-wave"></canvas>' +
        '<span class="pad-num">' + (i + 1 < 10 ? '0' + (i + 1) : i + 1) + '</span></span>';
      dom.padGrid.appendChild(b);
    }
    var pads = dom.padGrid.querySelectorAll('.pad');
    for (var k = 0; k < pads.length; k++) {
      var pad = pads[k];
      if (S.pads[k] && !S.pads[k].base) pad.classList.add('derived');
      if (!S.pads[k]) pad.classList.add('mute');
      pad.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        var idx = +this.dataset.i;
        if (!S.buffer) { toast('Load a sound first — that cap is empty'); return; }
        ac();
        playPad(idx, 0, 1);
        this.classList.add('hit');
        var self = this;
        setTimeout(function () { self.classList.remove('hit'); }, 130);
      });
    }
    if (S.buffer) {
      for (var m = 0; m < pads.length && m < S.pads.length; m++) {
        drawPadWave(pads[m].querySelector('.pad-wave'), S.pads[m]);
      }
      var bases = S.pads.filter(function (p) { return p.base; }).length;
      dom.padStatus.textContent = bases + (bases === 1 ? ' knock' : ' knocks') + ' \u00b7 16 caps';
    }
  }

  function renderSteps() {
    dom.seq.innerHTML = '';
    for (var i = 0; i < 16; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'step' + (i % 4 === 0 ? ' beat' : '');
      b.dataset.i = i;
      b.title = 'Step ' + (i + 1);
      dom.seq.appendChild(b);
    }
    var cells = dom.seq.querySelectorAll('.step');
    for (var k = 0; k < cells.length; k++) {
      cells[k].addEventListener('click', function () {
        var i = +this.dataset.i;
        S.steps[i].on = !S.steps[i].on;
        paintSteps(); save();
        if (S.steps[i].on && S.buffer) {
          playPad(S.steps[i].slice % S.pads.length, 0, 0.8);
        }
      });
      cells[k].addEventListener('dblclick', function (ev) {
        ev.preventDefault();
        var i = +this.dataset.i;
        S.steps[i].slice = (S.steps[i].slice + 1) % Math.max(1, S.pads.length);
        paintSteps(); save();
        if (S.buffer) playPad(S.steps[i].slice, 0, 0.7);
      });
    }
    paintSteps();
  }

  function paintSteps() {
    var cells = dom.seq.querySelectorAll('.step');
    for (var i = 0; i < cells.length && i < S.steps.length; i++) {
      var st = S.steps[i], cell = cells[i];
      cell.classList.toggle('on', !!st.on);
      cell.dataset.empty = S.buffer ? '0' : '1';
      cell.textContent = S.buffer ? String((st.slice % Math.max(1, S.pads.length)) + 1) : '';
    }
  }

  function paintStepNow(i) {
    var cells = dom.seq.querySelectorAll('.step');
    for (var k = 0; k < cells.length; k++) cells[k].classList.toggle('now', k === i);
    var pads = dom.padGrid.querySelectorAll('.pad');
    for (var p = 0; p < pads.length; p++) pads[p].classList.remove('active');
    if (S.steps[i] && S.steps[i].on && S.pads.length) {
      var padEl = pads[S.steps[i].slice % S.pads.length];
      if (padEl) padEl.classList.add('active');
    }
  }

  /* ------------------------------------------------------------- templating */

  function loadSample(trimmed) {
    var onsets = detectOnsets(trimmed.buffer);
    buildPads(trimmed.buffer, onsets);
    S.zoom = 1; S.pan = 0;
    dom.zoom.value = 1; dom.zoomOut.textContent = '1\u00d7';
    S.steps.forEach(function (s, i) { s.slice = i % S.pads.length; });
    dom.prompt.classList.add('hide');
    dom.sampleStatus.textContent = trimmed.trimmed.toFixed(1) + 's \u00b7 ' + onsets.length + ' hits';
    renderPads(); paintSteps(); drawWave();
    toast('Trimmed to ' + trimmed.trimmed.toFixed(2) + 's, cut into 16 caps');
  }

  /* ------------------------------------------------------------------ demo */

  function makeNoise(ctx, seconds) {
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function buildHouseBreak() {
    var C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var sr = 44100, ctx = new C(1, Math.floor(sr * 2.5), sr);
    var noise = makeNoise(ctx, 0.4);
    var dest = ctx.destination;

    function noiseHit(t, dur, freq, q, gain) {
      var s = ctx.createBufferSource(); s.buffer = noise;
      var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      s.connect(f).connect(g).connect(dest);
      s.start(t); s.stop(t + dur + 0.03);
    }
    function tone(t, dur, f0, f1, gain, type) {
      var o = ctx.createOscillator(); o.type = type || 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur * 0.8);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g).connect(dest);
      o.start(t); o.stop(t + dur + 0.03);
    }

    var knock = function (t, hard) {
      tone(t, hard ? 0.2 : 0.14, hard ? 150 : 185, 62, hard ? 0.85 : 0.6);
      noiseHit(t, 0.055, 900, 1.1, 0.5);
      noiseHit(t + 0.012, 0.03, 2400, 2.5, 0.18);
    };
    var clink = function (t, bright) {
      tone(t, bright ? 0.4 : 0.32, bright ? 2100 : 1750, 1450, 0.24, 'triangle');
      tone(t, 0.26, bright ? 3300 : 2900, 2600, 0.13);
      noiseHit(t, 0.022, 5200, 2, 0.4);
    };

    knock(0.05, true);
    clink(0.38, false);
    knock(0.64, false);
    knock(0.735, false);
    clink(1.02, true);
    knock(1.3, true);
    clink(1.58, false);
    knock(1.84, false);
    clink(2.12, true);
    return ctx.startRendering();
  }

  function loadDemo() {
    if (!S.buffer) {
      ac();
      dom.demoBtn.disabled = true;
      buildHouseBreak().then(function (buf) {
        var trimmed = autoTrim(buf);
        loadSample(trimmed);
        dom.sampleStatus.textContent += ' \u00b7 house break';
        dom.demoBtn.disabled = false;
        if (!S.playing) toggleTransport();
      }).catch(function () {
        dom.demoBtn.disabled = false;
        toast('The boiler failed to light. Try recording instead.');
      });
    } else {
      ac();
      var trimmed2 = autoTrim(S.buffer);
      if (trimmed2) loadSample(trimmed2);
    }
  }

  /* -------------------------------------------------------------- recording */

  function toggleRecord() {
    if (S.recording) { stopRecord(); return; }
    ac();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      toast('No mic bridge here — the house break still works');
      return;
    }
    navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    }).then(function (stream) {
      S.stream = stream;
      var opts = {};
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        opts.mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/mp4')) {
        opts.mimeType = 'audio/mp4';
      }
      var rec;
      try { rec = new MediaRecorder(stream, opts); } catch (e) { rec = new MediaRecorder(stream); }
      S.recorder = rec;
      S.chunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) S.chunks.push(e.data); };
      rec.onstop = finishRecord;
      rec.start();

      S.recording = true;
      S.recStart = performance.now();
      dom.recBtn.classList.add('live');
      dom.recLabel.textContent = 'Stop';
      dom.prompt.classList.add('hide');
      dom.recTime.hidden = false;

      var srcNode = S.ctx.createMediaStreamSource(stream);
      S.analyser = S.ctx.createAnalyser();
      S.analyser.fftSize = 1024;
      srcNode.connect(S.analyser);
      drawLive();

      S.autoStop = setTimeout(stopRecord, 8000);
      toast('Knock the table 4\u20138 times, then hit Stop');
    }).catch(function () {
      toast('Mic blocked. House Break still works, guilt-free.');
    });
  }

  function drawLive() {
    if (!S.recording) return;
    S.recRaf = requestAnimationFrame(drawLive);
    var elapsed = (performance.now() - S.recStart) / 1000;
    dom.recTime.textContent = elapsed.toFixed(1) + 's';
    var d = sizeCanvas(dom.wave), g = d.g, w = d.w, h = d.h;
    var arr = new Uint8Array(S.analyser.fftSize);
    S.analyser.getByteTimeDomainData(arr);
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,179,71,.9)';
    g.lineWidth = 1.5;
    g.beginPath();
    for (var x = 0; x < w; x++) {
      var v = arr[Math.floor(x / w * arr.length)] / 128 - 1;
      var y = h / 2 + v * h * 0.42;
      if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = 'rgba(207,63,42,.55)';
    g.beginPath(); g.moveTo(0, h - 8); g.lineTo(w * Math.min(1, elapsed / 8), h - 8); g.stroke();
  }

  function stopRecord() {
    clearTimeout(S.autoStop);
    if (S.recorder && S.recorder.state !== 'inactive') S.recorder.stop();
    if (S.stream) S.stream.getTracks().forEach(function (t) { t.stop(); });
    cancelAnimationFrame(S.recRaf);
    S.recording = false;
    dom.recBtn.classList.remove('live');
    dom.recLabel.textContent = 'Record';
    dom.recTime.hidden = true;
  }

  function finishRecord() {
    var blob = new Blob(S.chunks, { type: S.recorder.mimeType || 'audio/webm' });
    var reader = new FileReader();
    reader.onload = function () {
      var bytes = reader.result;
      var handled = false;
      var done = function (buf) {
        if (handled) return;
        handled = true;
        var trimmed = autoTrim(buf);
        if (!trimmed) { toast('Too quiet — stoke the boiler and knock harder'); drawWave(); return; }
        loadSample(trimmed);
      };
      var fail = function () { if (!handled) { handled = true; drawWave(); } };
      try {
        var p = S.ctx.decodeAudioData(bytes, done, fail);
        if (p && p.then) p.then(done).catch(fail);
      } catch (e) { toast('Could not decode that recording'); drawWave(); }
    };
    reader.readAsArrayBuffer(blob);
  }

  /* -------------------------------------------------------------- transport */

  function stepDur() { return 60 / S.bpm / 4; }

  function schedule() {
    if (!S.ctx) return;
    var horizon = S.ctx.currentTime + 0.14;
    while (S.nextTime < horizon) {
      var i = S.schedStep % 16;
      var st = S.steps[i];
      var t = S.nextTime + ((i % 2) ? S.swing * stepDur() : 0);
      if (st && st.on && S.pads.length) playPad(st.slice % S.pads.length, t, 1);
      S.queue.push({ i: i, t: t });
      S.nextTime += stepDur();
      S.schedStep++;
    }
  }

  function visLoop() {
    if (!S.playing) return;
    var now = S.ctx.currentTime;
    while (S.queue.length && S.queue[0].t <= now + 0.002) {
      var item = S.queue.shift();
      paintStepNow(item.i);
    }
    S.raf = requestAnimationFrame(visLoop);
  }

  function startTransport() {
    if (!S.pads.length) { loadDemo(); return; }
    ac();
    stopTransport(true);
    S.playing = true;
    S.schedStep = 0;
    S.nextTime = S.ctx.currentTime + 0.08;
    S.queue.length = 0;
    S.timer = setInterval(schedule, 25);
    schedule();
    visLoop();
    dom.playBtn.setAttribute('aria-pressed', 'true');
    dom.playBtn.innerHTML = '\u25a0 Halt';
  }

  function stopTransport(quiet) {
    S.playing = false;
    clearInterval(S.timer);
    cancelAnimationFrame(S.raf);
    S.queue.length = 0;
    S.live.forEach(function (src) { try { src.stop(); } catch (e) {} });
    S.live.clear();
    dom.playBtn.setAttribute('aria-pressed', 'false');
    dom.playBtn.innerHTML = '\u25b6 Engage';
    if (!quiet) {
      var cells = dom.seq.querySelectorAll('.step');
      for (var i = 0; i < cells.length; i++) cells[i].classList.remove('now');
      var pads = dom.padGrid.querySelectorAll('.pad');
      for (var p = 0; p < pads.length; p++) pads[p].classList.remove('active');
    }
  }

  function toggleTransport() {
    if (S.playing) stopTransport(); else startTransport();
  }

  /* ---------------------------------------------------------------- random */

  function randomize(opts) {
    opts = opts || {};
    var density = opts.density || 0.55;
    var w = [1, .2, .62, .34, .88, .2, .58, .42, 1, .22, .66, .3, .84, .5, .7, .48];
    var onCount = 0;
    for (var i = 0; i < 16; i++) {
      S.steps[i].on = i === 0 ? true : Math.random() < w[i] * density / 0.55 * 0.85;
      if (S.steps[i].on) onCount++;
    }
    if (onCount < 6) { S.steps[4].on = true; S.steps[8].on = true; S.steps[11].on = true; S.steps[14].on = true; }

    var baseIdx = [];
    for (var b = 0; b < S.pads.length; b++) if (S.pads[b].base) baseIdx.push(b);
    if (!baseIdx.length) for (var q = 0; q < S.pads.length; q++) baseIdx.push(q);

    for (var s = 0; s < 16; s++) {
      if (!S.pads.length) { S.steps[s].slice = s % 16; continue; }
      var pick = Math.random() < 0.78
        ? baseIdx[Math.floor(Math.random() * baseIdx.length)]
        : Math.floor(Math.random() * S.pads.length);
      if (s === 0) pick = baseIdx[0];
      S.steps[s].slice = pick;
    }

    if (!opts.keepTempo) {
      S.bpm = 84 + Math.floor(Math.random() * 22);
      S.swing = 0.1 + Math.random() * 0.3;
      syncTempoUI();
    }
    paintSteps(); save();
  }

  function syncTempoUI() {
    dom.bpm.value = S.bpm; dom.bpmRead.textContent = S.bpm; dom.bpmVal.textContent = S.bpm;
    dom.swing.value = Math.round(S.swing * 100);
    dom.swingVal.textContent = Math.round(S.swing * 100) + '%';
    dom.needle.style.setProperty('--rot', (-125 + (S.bpm - BPM_MIN) / (BPM_MAX - BPM_MIN) * 250) + 'deg');
  }

  /* ----------------------------------------------------------------- wav */

  function encodeWav(buffer) {
    var ch = buffer.numberOfChannels, len = buffer.length, sr = buffer.sampleRate;
    var bytes = 44 + len * ch * 2;
    var ab = new ArrayBuffer(bytes), view = new DataView(ab);
    var ws = function (off, str) { for (var i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
    ws(0, 'RIFF'); view.setUint32(4, bytes - 8, true); ws(8, 'WAVE');
    ws(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
    view.setUint16(22, ch, true); view.setUint32(24, sr, true);
    view.setUint32(28, sr * ch * 2, true); view.setUint16(32, ch * 2, true);
    view.setUint16(34, 16, true); ws(36, 'data'); view.setUint32(40, len * ch * 2, true);

    var chans = [], off = 44;
    for (var c = 0; c < ch; c++) chans.push(buffer.getChannelData(c));
    for (var i = 0; i < len; i++) {
      for (var k = 0; k < ch; k++) {
        var v = Math.max(-1, Math.min(1, chans[k][i]));
        view.setInt16(off, v < 0 ? v * 0x8000 : v * 0x7fff, true);
        off += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  function exportWav() {
    if (!S.buffer || !S.pads.length) { toast('Load a sound before bleeding wax'); return; }
    ac();
    dom.wavBtn.disabled = true;
    dom.wavBtn.textContent = 'Cutting\u2026';
    var C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var sr = 44100, sd = stepDur(), bars = 2, n = bars * 16;
    var dur = n * sd + 0.8;
    var off = new C(2, Math.ceil(sr * dur), sr);
    var comp = off.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.22;
    var master = off.createGain(); master.gain.value = 0.9;
    master.connect(comp).connect(off.destination);

    for (var k = 0; k < n; k++) {
      var i = k % 16, st = S.steps[i];
      if (!st || !st.on) continue;
      var t = k * sd + ((i % 2) ? S.swing * sd : 0);
      playPad(st.slice % S.pads.length, t, 1, off, master);
    }

    off.startRendering().then(function (rendered) {
      var blob = encodeWav(rendered);
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'bottlecap-breakbeat-' + S.bpm + 'bpm.wav';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      dom.wavBtn.disabled = false;
      dom.wavBtn.textContent = 'Bleed WAV';
      toast('Sealed: 2 bars of brass, ' + S.bpm + ' B.P.M.');
    }).catch(function () {
      dom.wavBtn.disabled = false;
      dom.wavBtn.textContent = 'Bleed WAV';
      toast('The press jammed. Try again.');
    });
  }

  /* ------------------------------------------------------------------ egg */

  function whistle() {
    ac();
    var ctx = S.ctx, t = ctx.currentTime;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 7;
    g.connect(f).connect(ctx.destination);
    [880, 902].forEach(function (hz) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(hz * 2.8, t + 0.75);
      o.connect(g); o.start(t); o.stop(t + 1.2);
    });
  }

  function overpressure() {
    var first = !S.egg;
    S.egg = true;
    save();
    dom.certificate.hidden = false;
    dom.machine.classList.add('venting', 'overpressure');
    setTimeout(function () { dom.machine.classList.remove('overpressure'); }, 900);
    setTimeout(function () { dom.machine.classList.remove('venting'); }, 1800);

    if (!S.buffer) loadDemo();
    S.bpm = 196; S.swing = 0.42;
    syncTempoUI();
    randomize({ keepTempo: true, density: 0.9 });
    paintSteps();
    if (S.playing) stopTransport(true);
    startTransport();
    whistle();
    if (first) toast('Relief valve open \u2014 the Tinker\u2019s Loop');
  }

  /* ------------------------------------------------------------ persistence */

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        bpm: S.bpm, swing: S.swing, egg: S.egg,
        steps: S.steps.map(function (s) { return { on: !!s.on, slice: s.slice || 0 }; })
      }));
    } catch (e) {}
  }

  function restore() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (!raw) return;
    try {
      var d = JSON.parse(raw);
      if (typeof d.bpm === 'number') S.bpm = Math.min(BPM_MAX, Math.max(BPM_MIN, d.bpm));
      if (typeof d.swing === 'number') S.swing = Math.min(0.6, Math.max(0, d.swing));
      if (Array.isArray(d.steps) && d.steps.length === 16) {
        for (var i = 0; i < 16; i++) S.steps[i] = { on: !!d.steps[i].on, slice: d.steps[i].slice | 0 };
      }
      if (d.egg) { S.egg = true; dom.certificate.hidden = false; }
    } catch (e) {}
  }

  /* ----------------------------------------------------------------- misc */

  var toastTimer = 0;
  function toast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { dom.toast.classList.remove('show'); }, 2600);
  }

  function clampPan() {
    var max = Math.max(0, 1 - 1 / S.zoom);
    S.pan = Math.min(max, Math.max(0, S.pan));
  }

  /* ------------------------------------------------------------------ wire */

  function wire() {
    dom.recBtn.addEventListener('click', toggleRecord);
    dom.demoBtn.addEventListener('click', loadDemo);
    dom.playBtn.addEventListener('click', toggleTransport);
    dom.wavBtn.addEventListener('click', exportWav);

    dom.randBtn.addEventListener('click', function () {
      ac();
      if (!S.buffer) { loadDemo(); return; }
      randomize();
      if (!S.playing) startTransport();
      toast('A fresh cut of the same old tin');
    });

    dom.zoom.addEventListener('input', function () {
      S.zoom = +this.value;
      dom.zoomOut.textContent = S.zoom + '\u00d7';
      clampPan(); drawWave();
    });

    dom.bpm.addEventListener('input', function () {
      S.bpm = +this.value; syncTempoUI(); save();
    });
    dom.swing.addEventListener('input', function () {
      S.swing = +this.value / 100;
      dom.swingVal.textContent = this.value + '%';
      save();
    });

    // waveform pan by drag
    var drag = null;
    dom.wave.addEventListener('pointerdown', function (e) {
      if (!S.buffer || S.zoom <= 1) return;
      drag = { x: e.clientX, pan: S.pan };
      dom.wave.classList.add('dragging');
      try { dom.wave.setPointerCapture(e.pointerId); } catch (err) {}
    });
    dom.wave.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var vis = 1 / S.zoom;
      S.pan = drag.pan - (e.clientX - drag.x) / Math.max(1, dom.wave.clientWidth) * vis / (1 - vis);
      clampPan(); drawWave();
    });
    var endDrag = function () { drag = null; dom.wave.classList.remove('dragging'); };
    dom.wave.addEventListener('pointerup', endDrag);
    dom.wave.addEventListener('pointercancel', endDrag);

    // easter egg: pressure dial
    dom.gauge.addEventListener('click', function () {
      S.dialTaps++;
      clearTimeout(S.dialTimer);
      S.dialTimer = setTimeout(function () { S.dialTaps = 0; }, 1800);
      if (S.dialTaps >= 7) { S.dialTaps = 0; overpressure(); }
    });

    // easter egg: konami
    var seq = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'], pos = 0;
    window.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === ' ') {
        if (document.activeElement && dom.seq.contains(document.activeElement)) return;
        e.preventDefault(); toggleTransport(); return;
      }
      if (k === seq[pos]) {
        pos++;
        if (pos === seq.length) { pos = 0; overpressure(); }
      } else {
        pos = k === seq[0] ? 1 : 0;
      }
    });

    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { drawWave(); if (S.buffer) renderPads(); }, 120);
    });
  }

  /* ------------------------------------------------------------------ boot */

  function init() {
    for (var i = 0; i < 16; i++) S.steps.push({ on: [0, 3, 4, 6, 8, 11, 12, 14].indexOf(i) > -1, slice: i });
    restore();
    wire();
    renderPads();
    renderSteps();
    syncTempoUI();
    drawWave();

    if (S.egg) dom.certificate.hidden = false;
    if (S.steps.some(function (s) { return s.on; })) {
      // ready state: patterns were restored from a previous visit
      dom.sampleStatus.textContent = 'no sample loaded';
    }
  }

  init();
})();
