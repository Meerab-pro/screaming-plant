(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, card = $('card'), tags = $('tags'), HOUR = 10; // one hour is played in 10 seconds
  var view, level = 0, thirsty = [], heard = [], now = null, stage = '', tests = 0, labels = [], minutes = 10, recorded = [], cursor = -1, seed = Math.floor(Math.random() * 1e9), r = Listen.random(seed), last = 0;
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }
  function say(a, b) { $('say').textContent = a; $('sub').textContent = b || ''; }
  function button(text, fn, soft) { var b = el('button', soft ? 'soft' : 'big', text); b.type = 'button'; b.onclick = fn; return b; }
  function row() { var d = el('div', 'row'); d.append.apply(d, arguments); return d; }
  function show() { document.body.classList.toggle('side', stage === 'result' || stage === 'real'); card.textContent = ''; card.classList.toggle('mini', arguments.length === 1); card.append.apply(card, arguments); card.hidden = false; }
  function many(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function label(i, text) { if (!labels[i]) { labels[i] = el('span'); tags.append(labels[i]); } labels[i].textContent = text; labels[i].hidden = !text; }
  function clean() { stop(); tags.textContent = ''; labels = []; heard = []; view.plants.forEach(function (p) { p.mark = null; }); }
  function stop() { if (now && now.quiet) now.quiet(); now = null; }

  /* ---- 1. three plants ---- */
  function three() { level = 1; stage = 'find'; tests = 0; view.fill(3); clean(); thirsty = [0, 0, 0].map(function (z, i) { return i; }); var t = Math.floor(r() * 3); thirsty = thirsty.map(function (i) { return i === t; }); card.hidden = true; say('One of these plants is screaming.', 'Turn your sound on. Tap a plant to listen.'); }
  function listen(i) {
    stop(); Sound.start(); var times = Listen.clicks(thirsty[i] ? Listen.THIRSTY : Listen.FINE, 60, r).map(function (m) { return m / 60 * HOUR; }); if (level === 1 && !thirsty[i]) times = times.slice(0, 4);
    now = { i: i, t: 0, times: times, n: 0, long: HOUR, quiet: Sound.room() }; view.plants.forEach(function (p, k) { if (p.mark === 'pick') p.mark = null; if (k === i && !p.mark) p.mark = 'pick'; }); tests++;
    label(i, 'Listening...'); if (level === 1) { say('Listen...', 'One hour, played in 10 seconds.'); show(button('This one is thirsty', function () { water(i); })); }
  }
  function water(i) {
    stop(); var p = view.plants[i];
    if (thirsty[i]) { stage = 'won'; p.mark = 'wet'; label(i, 'Thank you!'); say('Yes! It was thirsty.', ''); show(el('p', '', 'A thirsty plant clicks about 35 times an hour. A healthy one clicks about once. It starts before the plant even looks dry, and people cannot hear it.'), row(button('Now try 100 plants', hundred))); card.querySelector('.big').focus({ preventScroll: true }); }
    else { p.mark = 'miss'; label(i, 'I was fine!'); say('That one was not thirsty.', 'Listen for the plant that clicks again and again.'); card.hidden = true; }
  }

  /* ---- 2. a hundred plants ---- */
  function hundred() {
    level = 2; stage = 'big'; view.fill(100); clean(); var n = 12 + Math.floor(r() * 7), all = []; for (var i = 0; i < 100; i++) all.push(i); for (i = 99; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = all[i]; all[i] = all[j]; all[j] = t; } thirsty = []; all.forEach(function (k, m) { thirsty[k] = m < n; });
    recorded = thirsty.map(function (d) { return Listen.clicks(d ? Listen.THIRSTY : Listen.FINE, 30, r); }); say('Now find ' + n + ' thirsty plants.', 'Tap to listen to one. There are 100...'); show(button('Let the computer listen to all', computer));
  }
  function computer() {
    clean(); Sound.start(); stage = 'scan'; minutes = 10; card.hidden = true; say('The computer is listening...', '10 minutes, played in 6 seconds.'); var list = []; recorded.forEach(function (c, i) { c.forEach(function (m) { if (m <= 10) list.push({ i: i, t: m / 10 * 6 }); }); }); list.sort(function (a, b) { return a.t - b.t; }); now = { all: list, t: 0, n: 0, long: 6.4, quiet: Sound.room() };
  }
  function judge() { var o = { found: 0, wrong: 0, missed: 0 }; view.plants.forEach(function (p, i) { var n = recorded[i].filter(function (m) { return m <= minutes; }).length, w = Listen.isThirsty(n, minutes); p.mark = w ? (thirsty[i] ? 'wet' : 'miss') : thirsty[i] ? 'pick' : null; if (w && thirsty[i]) o.found++; else if (w) o.wrong++; else if (thirsty[i]) o.missed++; }); o.all = o.found + o.missed; return o; }
  function bar(name, n, good) { var b = el('div', 'bar' + (good ? ' good' : '')), t = el('div'), i = el('i'), f = el('b'); t.append(el('span', '', name), el('span', 'n', many(n, 'can'))); f.style.width = n + '%'; i.append(f); b.append(t, i); return b; }
  function key(text, c) { var s = el('span', '', text); s.style.setProperty('--k', c); return s; }
  function results() {
    stage = 'result'; var keys = el('div', 'keys'), slide = el('div', 'slide'), l = el('label'), s = el('input'), out = el('span'), good = bar('Water only the ones that click', 0, true);
    s.type = 'range'; s.id = 'minutes'; s.min = 1; s.max = 30; s.value = minutes; l.htmlFor = 'minutes'; l.append(el('span', '', 'How long should it listen?'), out); slide.append(l, s);
    function update() { minutes = +s.value; var o = judge(), n = o.found + o.wrong; out.textContent = many(minutes, 'minute'); s.setAttribute('aria-valuetext', out.textContent); say(o.missed ? 'It found ' + o.found + ' of ' + o.all + '.' : 'It found all ' + o.all + '!', ''); good.querySelector('.n').textContent = many(n, 'can'); good.querySelector('b').style.width = Math.max(1, n) + '%'; keys.replaceChildren(key('thirsty, found: ' + o.found, '#2d8cf0')); if (o.wrong) keys.append(key('watered by mistake: ' + o.wrong, '#e0341f')); if (o.missed) keys.append(key('missed: ' + o.missed, '#e8b400')); }
    s.oninput = update; show(keys, bar('Water every plant', 100), good, slide, row(button('Is this real?', real))); update();
  }
  function real() { stage = 'real'; say('Yes. Plants really click.', ''); var a = el('a', 'big', 'Check a real recording'), b = el('a', '', 'Read the science'); a.href = 'check.html'; b.href = 'about.html'; var p = el('p', '', 'Scientists recorded it in 2023, with microphones made for very high sounds. This greenhouse is made up, but it uses the numbers they reported. '); p.append(b, '.'); show(p, row(a, button('Play again', three, true))); }

  /* ---- hands and time ---- */
  function choose(i) { if (i < 0) return; cursor = i; if (stage === 'find' || stage === 'big') { if (view.plants[i].mark === 'miss' && level === 1) return; listen(i); } }
  var down = null, c = $('view');
  c.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, a: view.want, moved: false }; try { c.setPointerCapture(e.pointerId); } catch (x) {} });
  c.addEventListener('pointermove', function (e) { if (!down) return; if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) down.moved = true; if (down.moved) view.want = Math.max(-0.7, Math.min(0.7, down.a - (e.clientX - down.x) * 0.005)); });
  c.addEventListener('pointerup', function (e) { var d = down; down = null; if (d && !d.moved && view.gl.cam) choose(view.nearest(e.clientX, e.clientY)); }); c.addEventListener('pointercancel', function () { down = null; });
  c.addEventListener('keydown', function (e) { var n = view.plants.length, k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -10, ArrowDown: 10 }[e.key]; if (k) { if (Math.abs(k) === 10 && n < 10) return; cursor = Math.max(0, Math.min(n - 1, cursor + k)); if (stage === 'find' || stage === 'big') { view.plants.forEach(function (p, i) { if (p.mark === 'pick') p.mark = null; if (i === cursor && !p.mark) p.mark = 'pick'; }); } e.preventDefault(); } else if (e.key === 'Enter' || e.key === ' ') { choose(Math.max(0, cursor)); e.preventDefault(); } });
  function pop(i, loud) { var p = view.plants[i], s = view.gl.toScreen(p.x, p.y + 2.6 * p.s, p.z); view.click(i); Sound.pop(loud, s.x / innerWidth * 2 - 1); if (tags.querySelectorAll('.pop').length > 26) return; var t = el('span', 'pop', 'click!'); if (level === 2) t.style.fontSize = '15px'; t.style.transform = 'translate(' + (s.x - 24 + (Math.random() - 0.5) * (level === 1 ? 90 : 12)).toFixed(0) + 'px,' + (s.y - 20 - Math.random() * 20).toFixed(0) + 'px)'; tags.append(t); setTimeout(function () { t.remove(); }, 740); }
  function tick(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (now) { now.t += dt; if (now.all) { while (now.n < now.all.length && now.all[now.n].t <= now.t) pop(now.all[now.n++].i, 0.45); if (now.t >= now.long) { stop(); results(); } }
      else { while (now.n < now.times.length && now.times[now.n] <= now.t) { now.n++; pop(now.i, 0.85); label(now.i, many(now.n, 'click')); } if (now.t >= now.long) { var i = now.i, n = now.n; heard[i] = n; stop(); label(i, many(n, 'click') + ' in an hour'); if (level === 1) { say(n > 9 ? 'That is a lot of clicks!' : 'Very quiet.', n > 9 ? 'Is this the thirsty one?' : 'Tap another plant to listen.'); } else { view.plants[i].mark = null; } } } }
    view.frame(dt); if (view.gl.cam) labels.forEach(function (l, i) { if (!l || l.hidden) return; var p = view.plants[i], s = view.gl.toScreen(p.x, p.y + 3.35 * p.s, p.z); l.style.transform = 'translate(' + Math.max(6, Math.min(innerWidth - l.offsetWidth - 6, s.x - l.offsetWidth / 2)).toFixed(1) + 'px,' + (s.y - 30).toFixed(1) + 'px)'; });
    requestAnimationFrame(tick);
  }
  try { view = new House(c); } catch (e) { $('no3d').hidden = false; return; }
  three(); requestAnimationFrame(tick);
  window.PLANT = { get s() { return { level: level, stage: stage, thirsty: thirsty, heard: heard, minutes: minutes, busy: !!now, counts: recorded.map(function (c) { return c.filter(function (m) { return m <= minutes; }).length; }) }; }, at: function (i) { var p = view.plants[i]; return view.gl.toScreen(p.x, p.y + 1.5 * p.s, p.z); } };
  try { sessionStorage.removeItem('retried'); } catch (e) {}
})();
