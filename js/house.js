/* The 3D greenhouse and its plants. All plants look the same on purpose. */
(function () {
  'use strict';
  function plant(easy, seed) { // a tomato plant in a pot
    var s = new GL3.Shapes(), r = Listen.random(seed), n = easy ? 13 : 26, k = easy ? 6 : 10, i, g = ['#3d8f3f', '#4ea648', '#2f7a36', '#66b556'];
    s.tube(0, 0, 0, 0.42, 0.58, 0.8, '#c8683f', easy ? 8 : 18); s.tube(0, 0.72, 0, 0.64, 0.64, 0.14, '#b55832', easy ? 8 : 18); s.disc(0, 0.87, 0, 0.56, '#4a3021');
    s.tube(0, 0.8, 0, 0.07, 0.04, 2.1, '#4d8a3a', easy ? 5 : 8);
    for (i = 0; i < n; i++) { var a = i * 2.39996 + r() * 0.5, h = 1.15 + i / n * 1.85, w = (0.78 - Math.abs(i / n - 0.35) * 0.62) * (0.85 + r() * 0.3), x = Math.sin(a) * w, z = Math.cos(a) * w; s.ball(x * 0.72, h, z * 0.72, 0.17 + Math.abs(Math.sin(a)) * 0.3, 0.09, 0.17 + Math.abs(Math.cos(a)) * 0.3, g[i % 4], k); }
    for (i = 0; i < (easy ? 3 : 6); i++) { var b = i * 2.1 + 0.6; s.ball(Math.sin(b) * 0.5, 1.25 + (i % 3) * 0.36, Math.cos(b) * 0.5, 0.17, 0.16, 0.17, i % 3 === 2 ? '#f0912f' : '#de3420', k); }
    return s;
  }
  function room(big) {
    var s = new GL3.Shapes(), W = big ? 17 : 9, back = big ? -15 : -5, front = big ? 14 : 3, i; s.quad([-140, -0.06, 140], [140, -0.06, 140], [140, -0.06, -140], [-140, -0.06, -140], [0.24, 0.44, 0.15]); s.quad([-W, 0, front], [W, 0, front], [W, 0, back], [-W, 0, back], [0.56, 0.5, 0.42]);
    if (big) for (i = 0; i < 10; i++) s.box(0, 0, -12 + i * 2.6, 27, 0.35, 1.7, '#a5794f', '#b98d61'); else { s.box(0, 0, 0, 11.5, 0.5, 2.6, '#a5794f', '#c29a6b'); }
    var H = big ? 5.5 : 5; for (i = 0; i <= (big ? 6 : 4); i++) { var x = -W + i * 2 * W / (big ? 6 : 4); s.box(x, 0, back, 0.16, H, 0.16, '#f4f7f5'); } [0, 0.33, 0.66, 1].forEach(function (k) { s.box(0, k * H, back, W * 2, 0.14, 0.14, '#f4f7f5'); });
    [-W, W].forEach(function (x) { var z; for (z = back; z <= front - 4; z += big ? 6 : 4) s.box(x, 0, z, 0.16, H, 0.16, '#f4f7f5'); s.box(x, H, (back + front - 4) / 2, 0.14, 0.14, front - 4 - back, '#f4f7f5'); }); return s;
  }
  function glass(big) { var s = new GL3.Shapes(), W = big ? 17 : 9, b = big ? -15 : -5, H = big ? 5.5 : 5; s.quad([-W, 0, b], [W, 0, b], [W, H, b], [-W, H, b], [0.62, 0.86, 0.95]); return s; }

  function House(canvas) { var g = this.gl = new GL3.Stage(canvas); this.canvas = canvas; this.angle = 0; this.want = 0; this.far = 60; this.goal = 17; this.full = g.mesh(plant(false, 3)); this.light = g.mesh(plant(true, 3)); this.rooms = [false, true].map(function (b) { var a = g.mesh(room(b)), c = g.mesh(glass(b)); c.shadow = false; c.alpha = 0.3; c.flat = 0.7; return [a, c]; }); this.plants = []; this.rings = [];
    var me = this; this.round = {}; [['click', '#ffffff', 0.86], ['wet', '#2d8cf0', 0.72], ['pick', '#ffd43b', 0.8], ['miss', '#e0341f', 0.72]].forEach(function (k) { var s = new GL3.Shapes(); s.disc(0, 0, 0, 1, k[1], k[2]); var m = me.round[k[0]] = g.mesh(s); m.shadow = false; m.flat = 1; }); }
  var H = House.prototype;
  function copy(m, move, more) { return Object.assign({}, m, { move: move }, more); }
  H.fill = function (n) { this.big = n > 9; this.rings = []; this.plants = []; if (!this.big) for (var i = 0; i < n; i++) this.plants.push({ x: (i - (n - 1) / 2) * 3.7, y: 0.5, z: 0, s: 1, bob: 0, turn: 0 }); else for (i = 0; i < n; i++) this.plants.push({ x: (i % 10 - 4.5) * 2.7, y: 0.35, z: -12 + Math.floor(i / 10) * 2.6, s: 0.72, bob: 0 }); this.goal = this.big ? 40 : 15.5; };
  H.click = function (i) { var p = this.plants[i]; p.bob = 1; this.rings.push({ p: p, t: 0 }); if (this.rings.length > 90) this.rings.shift(); };
  H.nearest = function (x, y) { var me = this, best = -1, far = this.big ? 34 : 130; this.plants.forEach(function (p, i) { var s = me.gl.toScreen(p.x, p.y + 1.5 * p.s, p.z), d = Math.hypot(s.x - x, (s.y - y) * (me.big ? 1 : 0.7)); if (d < far) { far = d; best = i; } }); return best; };
  H.frame = function (dt) {
    var g = this.gl, me = this, k = 1 - Math.pow(0.03, dt), list; g.fit(); if (!g.canvas.width) return; var wide = g.canvas.clientWidth / g.canvas.clientHeight, up = this.big ? 0.74 : 0.36, aim = this.big ? 0.5 : 1.75;
    this.far += (this.goal * Math.max(1, Math.min(this.big ? 2 : 1.9, (this.big ? 1.45 : 1.15) / wide)) - this.far) * k; this.angle += (this.want - this.angle) * k; g.look = [0, aim, this.big ? 0.5 : 0]; g.eye = [Math.sin(this.angle) * this.far * Math.cos(up), aim + this.far * Math.sin(up), g.look[2] + Math.cos(this.angle) * this.far * Math.cos(up)];
    list = this.rooms[this.big ? 1 : 0].slice(); var body = this.big ? this.light : this.full;
    this.plants.forEach(function (p) { p.bob = Math.max(0, p.bob - dt * 5); list.push(copy(body, [p.x, p.y, p.z, p.s * (1 + p.bob * 0.05)])); if (p.mark) list.push(copy(me.round[p.mark], [p.x, p.y + 0.06, p.z, me.big ? 1.02 : 1.25])); });
    this.rings = this.rings.filter(function (r) { r.t += dt * 1.7; if (r.t >= 1) return false; list.push(copy(me.round.click, [r.p.x, r.p.y + 2 * r.p.s, r.p.z, (0.4 + r.t * (me.big ? 1.5 : 2)) * 1], { alpha: Math.max(0.02, 0.9 * (1 - r.t)) })); return true; });
    g.draw(list, { x: -0.45, y: 0.78, z: 0.42 }, { sky: [0.42, 0.68, 0.86], light: [1.5, 1.38, 1.14] });
  };
  window.House = House;
})();
