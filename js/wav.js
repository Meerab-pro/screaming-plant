/* Reads a sound file and finds plant-like clicks in it: very short, very high. */
(function (root) {
  'use strict';
  function read(buf) {
    var v = new DataView(buf), id = function (p) { return String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3)); }, p = 12, f = null, d = null;
    if (buf.byteLength < 44 || id(0) !== 'RIFF' || id(8) !== 'WAVE') throw new Error('This is not a WAV sound file.');
    while (p + 8 <= buf.byteLength) { var name = id(p), size = v.getUint32(p + 4, true); if (name === 'fmt ') { f = { kind: v.getUint16(p + 8, true), ch: v.getUint16(p + 10, true), rate: v.getUint32(p + 12, true), bits: v.getUint16(p + 22, true) }; if (f.kind === 65534) f.kind = v.getUint16(p + 32, true); } if (name === 'data') { d = { at: p + 8, size: Math.min(size, buf.byteLength - p - 8) }; break; } p += 8 + size + (size & 1); }
    if (!f || !d || !f.ch || !((f.kind === 1 && [16, 24, 32].indexOf(f.bits) >= 0) || (f.kind === 3 && f.bits === 32))) throw new Error('This kind of WAV file is not supported.');
    var step = f.bits / 8 * f.ch, n = Math.floor(d.size / step), x = new Float32Array(n), i, a; if (!n) throw new Error('This sound file is empty.');
    for (i = 0; i < n; i++) { a = d.at + i * step; x[i] = f.kind === 3 ? v.getFloat32(a, true) : f.bits === 16 ? v.getInt16(a, true) / 32768 : f.bits === 24 ? ((v.getUint8(a) | v.getUint8(a + 1) << 8 | v.getInt8(a + 2) << 16)) / 8388608 : v.getInt32(a, true) / 2147483648; }
    return { x: x, rate: f.rate, seconds: n / f.rate };
  }
  function find(s) {
    var x = s.x, B = Math.max(8, Math.round(s.rate * 0.0002)), n = Math.floor(x.length / B), peak = new Float32Array(n), i, j, a = Math.exp(-2 * Math.PI * Math.min(15000, s.rate * 0.2) / s.rate), y = 0, old = x[0] || 0, hi = new Float32Array(x.length);
    for (i = 0; i < x.length; i++) { y = a * (y + x[i] - old); old = x[i]; hi[i] = y; } // keep the high sounds only
    for (i = 0; i < n; i++) { var m = 0; for (j = i * B; j < (i + 1) * B; j++) { var q = Math.abs(hi[j]); if (q > m) m = q; } peak[i] = m; }
    var pick = [], step = Math.max(1, Math.floor(n / 20000)); for (i = 0; i < n; i += step) pick.push(peak[i]); pick.sort(function (p, q) { return p - q; }); var quiet = pick[pick.length >> 1] || 0, limit = Math.max(quiet * 4, 0.0008), out = [], gap = Math.ceil(0.008 / 0.0002);
    for (i = 0; i < n; i++) { if (peak[i] < limit) continue; var end = i, last = i, top = i; while (end < n && end - last < 6) { if (peak[end] >= limit) last = end; if (peak[end] > peak[top]) top = end; end++; }
      var from = i * B, to = Math.min(x.length, (last + 1) * B), ms = (to - from) / s.rate * 1000, c = 0, side = 0, first = 0, lastAt = 0, floor = peak[top] * 0.25; for (j = Math.max(0, (top - 1) * B); j < Math.min(x.length, (top + 2) * B); j++) { var now = hi[j] > floor ? 1 : hi[j] < -floor ? -1 : 0; if (now && now !== side) { if (side) { c++; lastAt = j; } if (c === 1 && !first) first = j; side = now; } } var khz = c > 1 ? (c - 1) / 2 / ((lastAt - first) / s.rate) / 1000 : 0; // count the waves, not the hiss
      if (ms <= 4 && khz >= 20) out.push({ at: from / s.rate, khz: khz }); i = Math.max(last + 1, i + gap); }
    return out;
  }
  /* A made-up recording for the example: hiss, clicks, and a few low knocks that should be ignored. */
  function example(seconds, times, knocks, rate) {
    var r = root.Listen.random(77), x = new Float32Array(seconds * rate), i, k; for (i = 0; i < x.length; i++) x[i] = (r() - 0.5) * 0.012;
    times.forEach(function (t) { var f = 40000 + r() * 20000, v = 0.12 + r() * 0.2, a = Math.floor(t * rate), n = Math.floor(rate * 0.0012); for (k = 0; k < n && a + k < x.length; k++) x[a + k] += v * Math.sin(2 * Math.PI * f * k / rate) * Math.exp(-k / rate / 0.00022); });
    knocks.forEach(function (t) { var a = Math.floor(t * rate), n = Math.floor(rate * 0.12); for (k = 0; k < n && a + k < x.length; k++) x[a + k] += 0.5 * Math.sin(2 * Math.PI * 300 * k / rate) * Math.min(1, k / rate / 0.01) * Math.exp(-k / rate / 0.03); });
    return { x: x, rate: rate, seconds: seconds };
  }
  root.Wav = { read: read, find: find, example: example };
  if (typeof module !== 'undefined') module.exports = root.Wav;
})(typeof window !== 'undefined' ? window : globalThis);
