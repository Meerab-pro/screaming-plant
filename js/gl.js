/* A small 3D engine with real shadows, written for this page. No library.
   Everything is triangles: place (3 numbers), direction it faces (3), colour (3). */
(function () {
  'use strict';
  var M = {
    mul: function (a, b) { var o = new Float32Array(16), i, j, k; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
    view: function (e, t, u) { var z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross(u, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); },
    lens: function (f, a, n, r) { var t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); },
    flat: function (s, n, r) { return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (r - n), 0, 0, 0, -(r + n) / (r - n), 1]); }
  };
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function rgb(h) { if (Array.isArray(h)) return h; return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }

  /* ---- shapes ---- */
  function Shapes() { this.d = []; }
  var P = Shapes.prototype;
  P.tri = function (a, b, c, col, na, nb, nc) { var n = na || norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])); nb = nb || n; nc = nc || n; this.d.push(a[0], a[1], a[2], n[0], n[1], n[2], col[0], col[1], col[2], b[0], b[1], b[2], nb[0], nb[1], nb[2], col[0], col[1], col[2], c[0], c[1], c[2], nc[0], nc[1], nc[2], col[0], col[1], col[2]); };
  P.quad = function (a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); };
  P.box = function (x, y, z, w, h, d, color, top) { // x and z are the middle, y is the bottom
    var c = rgb(color), t = top ? rgb(top) : c, l = x - w / 2, r = x + w / 2, u = y + h, f = z + d / 2, b = z - d / 2;
    this.quad([l, y, f], [r, y, f], [r, u, f], [l, u, f], c); this.quad([r, y, b], [l, y, b], [l, u, b], [r, u, b], c); this.quad([l, y, b], [l, y, f], [l, u, f], [l, u, b], c); this.quad([r, y, f], [r, y, b], [r, u, b], [r, u, f], c); this.quad([l, u, f], [r, u, f], [r, u, b], [l, u, b], t);
  };
  P.tube = function (x, y, z, r1, r2, h, color, n) { var c = rgb(color), i; n = n || 12; for (i = 0; i < n; i++) { var a = i / n * 6.28318, b = (i + 1) / n * 6.28318, A = [Math.sin(a), 0, Math.cos(a)], B = [Math.sin(b), 0, Math.cos(b)], p = [x + A[0] * r1, y, z + A[2] * r1], q = [x + B[0] * r1, y, z + B[2] * r1], s = [x + B[0] * r2, y + h, z + B[2] * r2], t = [x + A[0] * r2, y + h, z + A[2] * r2]; this.tri(p, q, s, c, A, B, B); this.tri(p, s, t, c, A, B, A); this.tri([x, y + h, z], t, s, c); } };
  P.ball = function (x, y, z, rx, ry, rz, color, n) { var c = rgb(color), i, j, m; n = n || 12; m = n >> 1;
    var at = function (i, j) { var a = i / n * 6.28318, b = j / m * 3.14159, s = Math.sin(b); return [s * Math.sin(a), Math.cos(b), s * Math.cos(a)]; }, put = function (v) { return [x + v[0] * rx, y + v[1] * ry, z + v[2] * rz]; }, nn = function (v) { return norm([v[0] / rx, v[1] / ry, v[2] / rz]); };
    for (j = 0; j < m; j++) for (i = 0; i < n; i++) { var a = at(i, j), b = at(i, j + 1), d = at(i + 1, j + 1), e = at(i + 1, j); this.tri(put(a), put(b), put(d), c, nn(a), nn(b), nn(d)); if (j) this.tri(put(a), put(d), put(e), c, nn(a), nn(d), nn(e)); } };
  P.disc = function (x, y, z, r, color, hole) { var c = rgb(color), i, n = 40; hole = hole || 0; for (i = 0; i < n; i++) { var a = i / n * 6.28318, b = (i + 1) / n * 6.28318, S = Math.sin, C = Math.cos; this.quad([x + S(a) * hole, y, z + C(a) * hole], [x + S(a) * r, y, z + C(a) * r], [x + S(b) * r, y, z + C(b) * r], [x + S(b) * hole, y, z + C(b) * hole], c); } };

  /* ---- drawing ---- */
  var HEAD = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n';
  var VS = HEAD + 'layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;uniform mat4 uCam,uSun;uniform vec4 uMove;out vec3 vN,vC,vP;out vec4 vS;void main(){vec3 w=p*uMove.w+uMove.xyz;vP=w;vN=n;vC=c;vS=uSun*vec4(w+n*.05,1.);gl_Position=uCam*vec4(w,1.);}';
  var FS = HEAD + 'in vec3 vN,vC,vP;in vec4 vS;uniform sampler2DShadow uShade;uniform vec3 uDir,uLight,uSky,uEye;uniform float uAlpha,uFlat;out vec4 o;float lit(){vec3 q=vS.xyz/vS.w*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.;float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(uShade,vec3(q.xy+vec2(i,j)*.00055,q.z-.0009));return s/9.;}'
    + 'void main(){vec3 n=normalize(vN);float d=max(dot(n,uDir),0.);vec3 a=mix(vec3(.24,.21,.17),uSky,.5+.5*n.y)*.62;vec3 c=vC*(a+uLight*d*lit());c=mix(c,vC,uFlat);float f=smoothstep(45.,130.,length(vP.xz));c=mix(c,uSky*1.02,f);c=c/(1.+c*.12);o=vec4(pow(c,vec3(1./2.2)),uAlpha);}';
  var VD = HEAD + 'layout(location=0)in vec3 p;uniform mat4 uSun;uniform vec4 uMove;void main(){gl_Position=uSun*vec4(p*uMove.w+uMove.xyz,1.);}', FD = HEAD + 'void main(){}';

  function Stage(canvas) {
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: false }); if (!gl) throw new Error('no 3D');
    this.gl = gl; this.canvas = canvas; this.main = program(gl, VS, FS); this.deep = program(gl, VD, FD); this.size = 2048;
    var t = this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.size, this.size);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.eye = [0, 20, 30]; this.look = [0, 0, 0]; this.fov = 0.7;
  }
  function program(gl, v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u }; }
  var S = Stage.prototype;
  S.mesh = function (shapes, old) { var gl = this.gl, m = old || { vao: gl.createVertexArray(), buf: gl.createBuffer(), move: [0, 0, 0, 1], shadow: true, alpha: 1, flat: 0 }; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shapes.d), gl.STATIC_DRAW); for (var i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); } gl.bindVertexArray(null); m.n = shapes.d.length / 9; return m; };
  S.fit = function () { var c = this.canvas, d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } };
  S.draw = function (list, sun, colors) {
    var gl = this.gl, w = this.canvas.width, h = this.canvas.height, dir = norm([sun.x, Math.max(0.06, sun.y), sun.z]); if (!w || gl.isContextLost()) return;
    var cam = this.cam = M.mul(M.lens(this.fov, w / h, 1, 400), M.view(this.eye, this.look, [0, 1, 0])), light = M.mul(M.flat(27, 1, 160), M.view([dir[0] * 80, dir[1] * 80, dir[2] * 80], [0, 0, 0], Math.abs(dir[1]) > 0.98 ? [0, 0, -1] : [0, 1, 0]));
    var go = function (pr, m) { gl.uniform4fv(pr.u.uMove, m.move); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.size, this.size); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.deep.p); gl.uniformMatrix4fv(this.deep.u.uSun, false, light); var me = this; list.forEach(function (m) { if (m && m.shadow && m.n) go(me.deep, m); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); var s = colors.sky; gl.clearColor(Math.pow(s[0], 1 / 2.2), Math.pow(s[1], 1 / 2.2), Math.pow(s[2], 1 / 2.2), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var u = this.main.u; gl.useProgram(this.main.p); gl.uniformMatrix4fv(u.uCam, false, cam); gl.uniformMatrix4fv(u.uSun, false, light); gl.uniform3fv(u.uDir, dir); gl.uniform3fv(u.uLight, colors.light); gl.uniform3fv(u.uSky, s); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(u.uShade, 0);
    [0, 1].forEach(function (pass) { if (pass) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } list.forEach(function (m) { if (!m || !m.n || (m.alpha < 1) !== !!pass) return; gl.uniform1f(u.uAlpha, m.alpha); gl.uniform1f(u.uFlat, m.flat); go(me.main, m); }); if (pass) gl.depthMask(true); });
    gl.bindVertexArray(null);
  };
  S.toScreen = function (x, y, z) { var c = this.cam, w = c[3] * x + c[7] * y + c[11] * z + c[15]; return { x: ((c[0] * x + c[4] * y + c[8] * z + c[12]) / w * 0.5 + 0.5) * this.canvas.clientWidth, y: (0.5 - (c[1] * x + c[5] * y + c[9] * z + c[13]) / w * 0.5) * this.canvas.clientHeight, on: w > 0 }; };
  S.toGround = function (px, py) { // which bit of ground is under the finger?
    var z = norm([this.eye[0] - this.look[0], this.eye[1] - this.look[1], this.eye[2] - this.look[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x), t = Math.tan(this.fov / 2), a = (px / this.canvas.clientWidth * 2 - 1) * t * this.canvas.clientWidth / this.canvas.clientHeight, b = (1 - py / this.canvas.clientHeight * 2) * t;
    var d = [x[0] * a + y[0] * b - z[0], x[1] * a + y[1] * b - z[1], x[2] * a + y[2] * b - z[2]]; if (d[1] >= -0.001) return null; var k = -this.eye[1] / d[1]; return { x: this.eye[0] + d[0] * k, z: this.eye[2] + d[2] * k };
  };
  window.GL3 = { Stage: Stage, Shapes: Shapes };
})();
