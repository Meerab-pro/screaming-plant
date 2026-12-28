/* The sound you hear. Real clicks are too high for people, so these are made lower, like popcorn. */
(function () {
  'use strict';
  var ctx = null, pops = [], hiss = null;
  function start() {
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return; if (!ctx) { try { ctx = new A(); } catch (e) { return; }
      for (var i = 0; i < 6; i++) { var n = Math.floor(ctx.sampleRate * 0.05), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), f = 1500 + i * 260; for (var k = 0; k < n; k++) { var t = k / ctx.sampleRate; d[k] = (Math.sin(2 * Math.PI * f * t) * 0.7 + (Math.random() - 0.5) * 0.8) * Math.exp(-t / 0.006); } pops.push(b); }
      var m = ctx.sampleRate * 2, h = ctx.createBuffer(1, m, ctx.sampleRate), q = h.getChannelData(0), y = 0; for (k = 0; k < m; k++) { y = y * 0.96 + (Math.random() - 0.5) * 0.08; q[k] = y; } hiss = h; }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function play(b, loud, side) { if (!ctx || !b) return null; var s = ctx.createBufferSource(), g = ctx.createGain(), last = g; s.buffer = b; g.gain.value = loud; s.connect(g); if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, side || 0)); g.connect(p); last = p; } last.connect(ctx.destination); return s; }
  function pop(loud, side) { var s = play(pops[Math.floor(Math.random() * pops.length)], loud === undefined ? 0.8 : loud, side); if (s) s.start(); }
  function room() { var s = play(hiss, 0.25); if (!s) return function () {}; s.loop = true; s.start(); return function () { try { s.stop(); } catch (e) {} }; }
  function slow(samples, rate) { start(); if (!ctx) return function () {}; var b = ctx.createBuffer(1, samples.length, Math.max(8000, Math.min(96000, rate))); b.getChannelData(0).set(samples); var s = play(b, 1); s.start(); return function () { try { s.stop(); } catch (e) {} }; }
  window.Sound = { start: start, pop: pop, room: room, slow: slow };
})();
