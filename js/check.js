(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, out = $('out'), quiet = null, busy = false, turn = 0;
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }
  function note(t) { $('note').textContent = t || ''; }
  function time(s) { return s < 90 ? Math.round(s) + ' seconds' : Math.round(s / 6) / 10 + ' minutes'; }
  function draw(c, s, found) { var w = c.width = 1400, h = c.height = 220, g = c.getContext('2d'), n = s.x.length, step = n / w, i, k; g.fillStyle = '#6fd09a'; for (i = 0; i < w; i++) { var m = 0, e = Math.min(n, Math.floor((i + 1) * step)), j = Math.max(1, Math.floor(step / 400)); for (k = Math.floor(i * step); k < e; k += j) m = Math.max(m, Math.abs(s.x[k])); m = Math.min(1, m * 1.6); g.fillRect(i, h / 2 - m * h * 0.42 - 1, 1, m * h * 0.84 + 2); } g.fillStyle = '#ffd43b'; found.forEach(function (f) { var x = f.at / s.seconds * w; g.beginPath(); g.arc(x, 16, 9, 0, 7); g.fill(); g.fillRect(x - 1.5, 16, 3, h - 16); }); }
  function show(s, example) {
    out.textContent = ''; if (quiet) { quiet(); quiet = null; }
    if (s.rate < 96000) { note(''); var b = el('div', 'answer'); b.append(el('h2', '', 'This microphone cannot hear plants.'), el('p', '', 'It recorded ' + Math.round(s.rate / 1000) + ' thousand points a second. Plant clicks need at least 96 thousand, and 200 or more is better. Please use an ultrasonic microphone.')); out.append(b); return; }
    var found = Wav.find(s), minutes = s.seconds / 60, l = Listen.lean(found.length, minutes), sure = Math.abs(l) > 3, a = el('div', 'answer' + (sure ? l > 0 ? ' dry' : ' ok' : '')), c = el('canvas'), per = Math.round(found.length / minutes * 60);
    a.append(el('h2', '', !sure ? 'Listen for longer.' : l > 0 ? 'It sounds thirsty.' : 'It sounds fine.'), el('p', '', 'Found ' + found.length + (found.length === 1 ? ' click' : ' clicks') + ' in ' + time(s.seconds) + '.' + (sure && !example ? ' That is about ' + per + ' an hour.' : '') + (sure ? '' : ' That is not enough to be sure. Try 10 minutes or more.')));
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'The recording from start to end. Yellow marks show the clicks.'); a.append(c); draw(c, s, found);
    if (example) a.append(el('p', '', 'The yellow marks are clicks. The three big green bumps are someone knocking on the table. They are low sounds, so they do not count.'), el('p', 'small', 'This example is made by a computer. The clicks are closer together than in real life.'));
    if (found.length) { var p = el('button', 'big', 'Hear the clicks, 16 times slower'); p.type = 'button'; p.onclick = function () { if (quiet) quiet(); var N = Math.floor(s.rate * 0.02), k = Math.min(12, found.length), y = new Float32Array(N * k); for (var i = 0; i < k; i++) y.set(s.x.subarray(Math.max(0, Math.floor(found[i].at * s.rate) - (N >> 2)), Math.max(0, Math.floor(found[i].at * s.rate) - (N >> 2)) + N), i * N); var top = 0; for (i = 0; i < y.length; i++) top = Math.max(top, Math.abs(y[i])); for (i = 0; i < y.length; i++) y[i] *= 0.7 / (top || 1); quiet = Sound.slow(y, s.rate / 16); }; a.append(p); }
    out.append(a); note(''); window.FOUND = { found: found, lean: l, rate: s.rate };
  }
  function work(make, example) { if (busy) return; busy = true; var t = ++turn; note('Listening...'); setTimeout(function () { try { var s = make(); if (t === turn) show(s, example); } catch (e) { out.textContent = ''; note(e instanceof RangeError ? 'This file is too big for this device. Try a shorter recording.' : e.message); } busy = false; }, 50); }
  function open(f) { if (!f || busy) return; if (f.size > 4e8) return note('This file is too big. Please keep it under 400 MB.'); note('Opening...'); f.arrayBuffer().then(function (b) { work(function () { return Wav.read(b); }, false); }, function () { note('This file could not be opened.'); }); }
  $('file').onchange = function () { open(this.files[0]); this.value = ''; };
  addEventListener('dragover', function (e) { e.preventDefault(); }); addEventListener('drop', function (e) { e.preventDefault(); if (e.dataTransfer.files.length) open(e.dataTransfer.files[0]); });
  $('example').onclick = function () { work(function () { return Wav.example(20, [1.2, 2.9, 3.3, 6.1, 8.8, 9.7, 12.4, 14.9, 15.2, 18.6], [4.6, 11, 16.8], 250000); }, true); };
  try { sessionStorage.removeItem('retried'); } catch (e) {}
})();
