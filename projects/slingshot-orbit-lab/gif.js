/* Slingshot Orbit Lab — tiny GIF89a encoder.
   Global palette via median cut, ordered dither, LZW. No dependencies. */
(function (global) {
  'use strict';

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function Writer() {
    this.a = new Uint8Array(1 << 18);
    this.n = 0;
  }
  Writer.prototype.ensure = function (k) {
    if (this.n + k <= this.a.length) return;
    let cap = this.a.length;
    while (cap < this.n + k) cap *= 2;
    const b = new Uint8Array(cap);
    b.set(this.a.subarray(0, this.n));
    this.a = b;
  };
  Writer.prototype.byte = function (v) { this.ensure(1); this.a[this.n++] = v & 255; };
  Writer.prototype.bytes = function (arr) { this.ensure(arr.length); this.a.set(arr, this.n); this.n += arr.length; };
  Writer.prototype.u16 = function (v) { this.byte(v); this.byte(v >> 8); };
  Writer.prototype.str = function (s) { for (let i = 0; i < s.length; i++) this.byte(s.charCodeAt(i)); };
  Writer.prototype.done = function () { return this.a.slice(0, this.n); };

  /* --- median cut quantizer ------------------------------------------- */

  function medianCut(samples, maxColors) {
    const n = samples.length / 3;
    if (!n) return [[0, 0, 0]];
    const idx = new Uint32Array(n);
    for (let i = 0; i < n; i++) idx[i] = i;
    const boxes = [{ start: 0, end: n }];

    function stats(b) {
      let rmin = 255, rmax = 0, gmin = 255, gmax = 0, bmin = 255, bmax = 0;
      for (let i = b.start; i < b.end; i++) {
        const p = idx[i] * 3, r = samples[p], g = samples[p + 1], bl = samples[p + 2];
        if (r < rmin) rmin = r; if (r > rmax) rmax = r;
        if (g < gmin) gmin = g; if (g > gmax) gmax = g;
        if (bl < bmin) bmin = bl; if (bl > bmax) bmax = bl;
      }
      return { rmin, rmax, gmin, gmax, bmin, bmax };
    }

    while (boxes.length < maxColors) {
      let best = -1, bestScore = 0, bestStats = null;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (b.end - b.start < 2) continue;
        const s = stats(b);
        const range = Math.max(s.rmax - s.rmin, s.gmax - s.gmin, s.bmax - s.bmin);
        const score = (b.end - b.start) * (range + 1);
        if (score > bestScore) { bestScore = score; best = i; bestStats = s; }
      }
      if (best < 0) break;
      const b = boxes[best], s = bestStats;
      const dr = s.rmax - s.rmin, dg = s.gmax - s.gmin, db = s.bmax - s.bmin;
      const axis = dr >= dg && dr >= db ? 0 : dg >= db ? 1 : 2;
      const sub = Array.from(idx.subarray(b.start, b.end));
      sub.sort((x, y) => samples[x * 3 + axis] - samples[y * 3 + axis]);
      for (let i = 0; i < sub.length; i++) idx[b.start + i] = sub[i];
      const mid = b.start + (sub.length >> 1);
      boxes.splice(best, 1, { start: b.start, end: mid }, { start: mid, end: b.end });
    }

    const pal = [];
    for (const b of boxes) {
      let r = 0, g = 0, bl = 0, c = 0;
      for (let i = b.start; i < b.end; i++) {
        const p = idx[i] * 3;
        r += samples[p]; g += samples[p + 1]; bl += samples[p + 2]; c++;
      }
      if (c) pal.push([Math.round(r / c), Math.round(g / c), Math.round(bl / c)]);
    }
    return pal;
  }

  function buildPalette(frames, width, height, maxColors) {
    const px = width * height;
    const step = Math.max(1, Math.floor(px / 26000));
    const out = [];
    for (let f = 0; f < frames.length; f += 2) {
      const d = frames[f];
      for (let i = 0; i < px; i += step) {
        const o = i * 4;
        out.push(d[o], d[o + 1], d[o + 2]);
      }
    }
    const samples = Uint8Array.from(out);
    const pal = medianCut(samples, maxColors);
    while (pal.length < 256) pal.push([0, 0, 0]);
    return pal;
  }

  function buildLUT(pal) {
    const lut = new Uint8Array(32768);
    for (let r = 0; r < 32; r++) {
      for (let g = 0; g < 32; g++) {
        for (let b = 0; b < 32; b++) {
          const R = r * 8 + 4, G = g * 8 + 4, B = b * 8 + 4;
          let best = 0, bd = Infinity;
          for (let i = 0; i < 256; i++) {
            const p = pal[i];
            const dr = R - p[0], dg = G - p[1], db = B - p[2];
            const d = dr * dr + dg * dg + db * db;
            if (d < bd) { bd = d; best = i; }
          }
          lut[(r << 10) | (g << 5) | b] = best;
        }
      }
    }
    return lut;
  }

  /* --- LZW ------------------------------------------------------------- */

  function lzw(indices, minCodeSize) {
    const w = new Writer();
    const clear = 1 << minCodeSize;
    const eoi = clear + 1;
    let bitBuf = 0, bitCount = 0;

    function emit(code, size) {
      bitBuf |= code << bitCount;
      bitCount += size;
      while (bitCount >= 8) {
        w.byte(bitBuf & 255);
        bitBuf >>>= 8;
        bitCount -= 8;
      }
    }

    let dict = new Map();
    let codeSize = minCodeSize + 1;
    let next = eoi + 1;

    emit(clear, codeSize);
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const hit = dict.get(key);
      if (hit !== undefined) { prefix = hit; continue; }
      emit(prefix, codeSize);
      if (next < 4096) {
        dict.set(key, next++);
        if (next > (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        emit(clear, codeSize);
        dict = new Map();
        next = eoi + 1;
        codeSize = minCodeSize + 1;
      }
      prefix = k;
    }
    emit(prefix, codeSize);
    emit(eoi, codeSize);
    if (bitCount > 0) w.byte(bitBuf & 255);
    return w.done();
  }

  /* --- assemble -------------------------------------------------------- */

  function encode(frames, width, height, delayCs) {
    if (!frames || !frames.length) return null;
    delayCs = delayCs || 8;
    const pal = buildPalette(frames, width, height, 256);
    const lut = buildLUT(pal);
    const out = new Writer();

    out.str('GIF89a');
    out.u16(width);
    out.u16(height);
    out.byte(0xf7); // global table, 256 colors
    out.byte(0);
    out.byte(0);
    for (let i = 0; i < 256; i++) {
      const c = pal[i];
      out.byte(c[0]); out.byte(c[1]); out.byte(c[2]);
    }
    // NETSCAPE loop, forever
    out.byte(0x21); out.byte(0xff); out.byte(0x0b);
    out.str('NETSCAPE2.0');
    out.byte(0x03); out.byte(0x01); out.u16(0); out.byte(0x00);

    const indices = new Uint8Array(width * height);
    for (let f = 0; f < frames.length; f++) {
      const data = frames[f];
      for (let y = 0; y < height; y++) {
        const row = y * width;
        for (let x = 0; x < width; x++) {
          const o = (row + x) * 4;
          const t = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 22;
          let r = data[o] + t, g = data[o + 1] + t, b = data[o + 2] + t;
          r = r < 0 ? 0 : r > 255 ? 255 : r;
          g = g < 0 ? 0 : g > 255 ? 255 : g;
          b = b < 0 ? 0 : b > 255 ? 255 : b;
          indices[row + x] = lut[((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)];
        }
      }
      out.byte(0x21); out.byte(0xf9); out.byte(0x04);
      out.byte(0x04); // disposal: do not dispose
      out.u16(delayCs);
      out.byte(0);
      out.byte(0x00);
      out.byte(0x2c);
      out.u16(0); out.u16(0);
      out.u16(width); out.u16(height);
      out.byte(0x00);
      out.byte(0x08); // LZW min code size
      const payload = lzw(indices, 8);
      for (let i = 0; i < payload.length; i += 255) {
        const chunk = payload.subarray(i, Math.min(i + 255, payload.length));
        out.byte(chunk.length);
        out.bytes(chunk);
      }
      out.byte(0x00);
    }
    out.byte(0x3b);
    return out.done();
  }

  global.SlingGIF = { encode };
})(typeof window !== 'undefined' ? window : globalThis);
