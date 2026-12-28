/* Pixel scenes. Each [data-scene] element gets a small drawing made of square pixels.
   One fixed WebGL canvas draws them all, so they can break apart, assemble on scroll and
   change shape. Without WebGL the same drawing is shown as a plain, still canvas. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16);
  const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- drawings ---------- */
  const FONT = { 0: '0110100110011001100110010110', 1: '0010011000100010001000100111', 2: '0110100100010010010010001111', 3: '1110000100010110000100011110', 4: '1001100110011111000100010001', 5: '1111100010001110000100011110', 6: '0110100010001110100110010110', 7: '1111000100010010001001000100', 8: '0110100110010110100110010110', 9: '0110100110010111000100010110' };
  const DOLLAR = '00100011111010001110001011111000100';
  const TINY = { Q: '010101101110011', U: '101101101101111', O: '111101101101111', T: '111010010010010', E: '111100110100111', I: '111010010010111' };
  const word = (c, bits, w, x, y, s) => { for (let i = 0; i < bits.length; i++) if (bits[i] === '1') c.fillRect(x + (i % w) * s, y + Math.floor(i / w) * s, s, s); };

  const draw = {
    ship(c, W, H) {
      const box = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
      const WL = 62;
      /* funnel, bridge, masts */
      box(17, 14, 9, 30, '#8d9299'); box(17, 17, 9, 4, '#ff5a4f'); box(17, 14, 2, 30, '#5d6269'); box(17, 12, 9, 2, '#33363b');
      box(26, 10, 16, 34, '#e9ebee'); box(23, 8, 23, 3, '#ffffff'); box(26, 10, 2, 34, '#a9aeb5');
      box(24, 11, 21, 3, '#1b232d'); for (let i = 0; i < 6; i++) box(26 + i * 3, 11, 2, 2, '#9fc3e6');
      for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) box(30 + i * 3, 18 + r * 5, 2, 2, (r * 4 + i) % 7 === 2 ? '#ffd27a' : '#3a4552');
      box(34, 0, 1, 8, '#a9aeb5'); box(31, 3, 7, 1, '#a9aeb5'); box(34, 0, 1, 1, '#ff5a4f');
      box(153, 26, 1, 18, '#a9aeb5'); box(151, 30, 5, 1, '#a9aeb5'); box(153, 25, 1, 1, '#ffd27a');
      /* boxes on deck */
      const tint = [['#dfe2e6', '#b7bcc3'], ['#8b9098', '#6f747b'], ['#4d5259', '#3d4147'], ['#ff5a4f', '#d2433a'], ['#a9aeb5', '#8a8f96'], ['#5f7690', '#4c6078']];
      [3, 4, 5, 5, 4, 5, 3].forEach((n, col) => { for (let r = 0; r < n; r++) { const x = 49 + col * 14, y = 38 - r * 7, t = tint[Math.floor(rnd(col * 7 + r * 3 + 5) * 6)]; box(x, y, 13, 6, t[0]); for (let k = 1; k < 13; k += 2) box(x + k, y + 1, 1, 4, t[1]); } });
      /* hull */
      for (let y = 44; y < 72; y++) {
        const L = 9 + Math.max(0, y - 60) * .9, R = 164 - Math.pow((y - 44) / 28, .8) * 17;
        for (let x = Math.ceil(L); x < R; x++) {
          const light = (x - L) / (R - L);
          let f = y === 44 ? '#f1f3f5' : y < 57 ? (light + (y - 44) * -.02 > .35 + dith(x, y) * .6 ? '#59606a' : '#3a4049') : y === 57 ? '#f1f3f5' : (light > .3 + dith(x, y) * .7 ? '#ef4a40' : '#a92d27');
          if (y >= WL && dith(x, y) < (y - WL) * .16 + .1) f = (x + y) % 3 ? '#16212c' : '#24364a';
          box(x, y, 1, 1, f);
        }
      }
      c.fillStyle = '#fff'; [...'QUOTEIQ'].forEach((l, i) => word(c, TINY[l], 3, 113 + i * 4, 48, 1));
      box(148, 47, 2, 3, '#1b1f24'); box(148, 50, 1, 4, '#1b1f24');
      /* sea */
      for (let y = WL; y < H; y++) for (let x = 0; x < W; x++) {
        const edge = Math.min(1, Math.min(x, W - x) / 34), deep = (y - WL) / (H - WL);
        const v = (.5 + .5 * Math.sin(x * .21 + Math.sin(y * 1.7) * 2.2 + y * .9)) * edge * (1 - deep * .82);
        const under = x > 10 + (y - 60) * .9 && x < 152 && y < 72;
        if (!under && v > dith(x, y) * .95 + .04) box(x, y, 1, 1, v > .93 ? '#c9def0' : v > .74 ? '#6c93b8' : v > .45 ? '#41617f' : '#24364a');
      }
      for (let i = 0; i < 26; i++) box(162 - Math.floor(rnd(i) * 13) + 3, 61 + Math.floor(rnd(i + 50) * 5), 1, 1, '#e8f1f8');
    },

    price(c, W, H, o) {
      const text = o.text || '$56.77';
      const len = [...text].reduce((n, l) => n + (l === '$' ? 6 : l === '.' || l === ',' ? 2 : 5), -1);
      const s = Math.max(1, Math.min(Math.floor(W / len), Math.floor(H / 7)));
      let x = 0; const y = Math.floor((H - 7 * s) / 2);
      for (const l of text) {
        c.fillStyle = l === '$' ? '#ff5a4f' : '#ffffff';
        if (l === '$') { word(c, DOLLAR, 5, x, y, s); x += 6 * s; } else if (l === '.' || l === ',') { c.fillRect(x, y + 6 * s, s, s); x += 2 * s; } else { word(c, FONT[l], 4, x, y, s); x += 5 * s; }
      }
    },

    pizza(c, W, H, o) {
      const R = (o.big ? .495 : .405) * W, cx = W / 2 - .5, cy = H / 2 - .5, dot = (x, y, f) => { c.fillStyle = f; c.fillRect(x, y, 1, 1); };
      const pick = o.pick || {}, half = Object.values(pick).some((p) => p === 'left' || p === 'right');
      const n2 = (x, y) => .5 + .25 * Math.sin(x * .31 + y * .17) + .25 * Math.sin(y * .37 - x * .13 + 2);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = x - cx, dy = y - cy, a = Math.atan2(dy, dx);
        const r = Math.hypot(dx, dy) / R + .012 * Math.sin(a * 9) + .008 * Math.sin(a * 17 + 1);
        if (r > 1) continue;
        const d = dith(x, y), sun = (-dx - dy) / R * .5;
        if (r > .86) { const v = (1 - Math.abs(r - .925) / .075) * .75 + sun * .5 + (n2(x * 2, y * 2) - .5) * .6; dot(x, y, v > .35 + d * .5 ? '#f0b665' : v > d * .5 - .1 ? '#cf8237' : '#94501f'); }
        else if (r > .815 + .03 * Math.sin(a * 11 + 2)) dot(x, y, d > .5 ? '#b8321f' : '#d6452c');
        else { const v = n2(x, y) + sun * .25; dot(x, y, v > .62 + d * .3 ? '#fff0b5' : v > .28 + d * .2 ? '#fbd469' : v > .18 ? '#f2b340' : '#df8c33'); }
      }
      const TOP = {
        pepperoni: [20, 0, (x, y, k) => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const q = Math.hypot(i, j); if (q < 5.2) dot(x + i, y + j, q > 4.1 ? '#8f2318' : i + j < -4 ? '#f0705a' : rnd(k * 31 + i * 5 + j) > .86 ? '#a52c1f' : '#d23f2d'); } }],
        mushroom: [16, .9, (x, y) => ['..#####..', '.#######.', '#########', '##.###.##', '...###...', '...###...', '...##....'].forEach((s, j) => [...s].forEach((ch, i) => ch === '#' && dot(x + i - 4, y + j - 3, j === 0 ? '#fffdf4' : j === 3 || i === 0 || i === 8 ? '#a48f74' : '#eadfc9')))],
        olive: [20, 1.7, (x, y) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = Math.hypot(i, j); if (q < 3.5 && q > 1.2) dot(x + i, y + j, i + j < -3 ? '#6d6a78' : '#26232e'); } }],
        pepper: [15, 2.6, (x, y, k) => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const q = Math.hypot(i, j); if (q < 5.4 && q > 3 && (k % 2 ? j : i) < 2) dot(x + i, y + j, q > 4.4 ? '#2e8a4a' : '#6fcf7f'); } }],
        onion: [16, 3.5, (x, y, k) => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const q = Math.hypot(i, j); if ((k % 2 ? i : -j) > -1 && ((q > 4.2 && q < 5.4) || (q > 1.8 && q < 2.9))) dot(x + i, y + j, q > 4 ? '#a63a80' : '#e7a6d0'); } }],
        basil: [11, 4.4, (x, y, k) => { const a = k * 1.3, ca = Math.cos(a), sa = Math.sin(a); for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const u = i * ca + j * sa, v = -i * sa + j * ca; if (Math.abs(v) < 3.4 * (1 - (u / 7) ** 2)) dot(x + i, y + j, Math.abs(v) < .55 ? '#a8e08f' : v < 0 ? '#3fa158' : '#25733d'); } }],
      };
      for (const id in TOP) {
        const side = pick[id]; if (!side || side === 'off') continue;
        const [n, turn, stamp] = TOP[id];
        for (let i = 0; i < n; i++) {
          const r = R * .73 * Math.sqrt((i + .6) / n), a = i * 2.39996 + turn, x = Math.round(cx + r * Math.cos(a)), y = Math.round(cy + r * Math.sin(a));
          if ((side === 'left' && x > cx - 5) || (side === 'right' && x < cx + 5)) continue;
          stamp(x, y, i);
        }
      }
      if (half) c.clearRect(Math.floor(cx), 0, 1, H);
    },

    odds(c, W, H, o) {
      const P = 8, inset = o.inset, pad = Math.floor(P / 2);
      const spots = o.marks || [], rows = o.rows;
      let before = -99, lift = 0;
      spots.forEach((m, i) => {
        const col = m.p === 1 ? Math.floor(m.i / rows) : 0, x = Math.round(inset + (m.p - .01) / .99 * (W - 2 * inset)) - (m.p === 1 ? P * (col + 1) - pad : pad);
        if (m.p !== 1) { lift = x - before < P ? lift + 1 : 0; before = x; }
        const row = m.p === 1 ? m.i % rows : lift, y = H - P * (row + 1) + 1;
        const hit = m.p <= o.at;
        c.fillStyle = hit ? '#ffffff' : '#6b7078'; c.fillRect(x, y, P - 1, P - 1);
        if (!hit) { c.fillStyle = '#3a3e44'; for (let k = 0; k < 9; k++) c.fillRect(x + 1 + Math.floor(rnd(i * 13 + k) * 5), y + 1 + Math.floor(rnd(i * 17 + k * 3) * 5), 1, 1); }
      });
    },

    mail(c, W, H) {
      const x0 = 8, y0 = 10, w = W - 16, h = H - 20;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const flap = Math.min(x, w - 1 - x) * .62, d = dith(x, y), edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
        const fold = Math.abs(y - flap) < 1.1 && y < h * .66, side = y > h - flap * .82 && Math.abs(y - (h - flap * .82)) < 1;
        let f = y < flap ? (y / h + .25 > d ? '#f4f5f7' : '#d3d7dc') : (.95 - y / h * .75 > d ? '#c3c8cf' : '#8f959d');
        if (fold) f = '#4d5259'; else if (side) f = '#70767e'; else if (edge) f = '#ffffff';
        c.fillStyle = f; c.fillRect(x0 + x, y0 + y, 1, 1);
      }
      const sx = W / 2 - .5, sy = y0 + h * .6;
      for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const q = Math.hypot(i, j) + .5 * Math.sin(Math.atan2(j, i) * 8); if (q < 9) { c.fillStyle = q > 7.6 ? '#a92d27' : i + j < -7 ? '#ff8b80' : '#ef4a40'; c.fillRect(Math.round(sx + i), Math.round(sy + j), 1, 1); } }
      c.fillStyle = '#fff'; [[-5, -5, 10, 2], [-1, -3, 2, 2], [-1, 0, 2, 1], [-2, 1, 4, 1], [-3, 2, 6, 1], [-4, 3, 2, 2], [2, 3, 2, 2]].forEach(([a, b, e, g]) => c.fillRect(Math.round(sx) + a, Math.round(sy) + b, e, g));
    },
  };
  const GRID = {
    ship: () => [172, 80], price: () => [116, 28], pizza: () => [116, 116], mail: () => [96, 72],
    odds: (w, h) => { const k = w < 600 ? 2 : w < 1000 ? 3 : 4; return [Math.floor(w / k), Math.floor(h / k), k]; },
  };
  const FEEL = { ship: { bob: 1, sea: 62, spread: 260 }, price: { bob: 0, spread: 100 }, pizza: { bob: 0, spread: 240 }, odds: { bob: 0, spread: 130 }, mail: { bob: 1, spread: 260 } };

  /* ---------- the canvas ---------- */
  const cv = document.getElementById('px');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false });
  const VS = `precision highp float;
  attribute vec4 p;attribute vec4 a,b;
  uniform vec2 R,O,M;uniform float c,A,X,t,bob,sea,spread,down,push;
  varying vec4 v;
  void main(){
    float k=clamp(X*1.7-p.z*.7,0.,1.);
    vec4 col=mix(a,b,step(.5,k));
    float same=step(distance(a,b),.01);
    float s=clamp(A*1.6-p.w*.6,0.,1.);s=1.-pow(1.-s,3.);
    vec2 at=O+p.xy*c+c*.5;
    float an=p.z*6.2832;
    vec2 dir=vec2(cos(an),sin(an));
    vec2 off=dir*(1.-s)*spread*(.25+p.w)+vec2(0.,down*(1.-s)*spread*(.4+p.z));
    off+=dir*sin(k*3.1416)*(1.-same)*c*(3.+9.*p.w);
    if(p.y>=sea)off.x+=floor(sin(t*1.5+p.y*1.15)*1.5+.5)*c;else off.y+=bob*step(0.,sin(t*1.3))*c;
    vec2 dm=at-M;float q=1.-smoothstep(0.,push,length(dm));
    off+=normalize(dm+.001)*q*q*push*(.25+p.w*.9);
    at+=floor(off/c+.5)*c;
    float tw=step(.985,fract(p.z*37.+floor(t*4.+p.w*9.)*.6180339));
    v=vec4(col.rgb*(1.+.35*tw),col.a*step(.02,s));
    vec2 n=at/R*2.-1.;
    gl_Position=v.a<.5?vec4(2.,2.,0.,1.):vec4(n.x,-n.y,0.,1.);
    gl_PointSize=c;
  }`;
  const FS = 'precision mediump float;varying vec4 v;void main(){gl_FragColor=vec4(min(v.rgb,1.),1.);}';
  let U, pr, d = 1, w = 0, h = 0;
  const on = () => document.documentElement.classList.contains('px-on');
  function boot() {
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS));
    ['p', 'a', 'b'].forEach((n, i) => gl.bindAttribLocation(pr, i, n));
    gl.linkProgram(pr); gl.useProgram(pr);
    U = Object.fromEntries(['R', 'O', 'M', 'c', 'A', 'X', 't', 'bob', 'sea', 'spread', 'down', 'push'].map((n) => [n, gl.getUniformLocation(pr, n)]));
    [0, 1, 2].forEach((i) => gl.enableVertexAttribArray(i));
    gl.clearColor(0, 0, 0, 1);
    document.documentElement.classList.add('px-on');
  }

  /* ---------- scenes ---------- */
  const scenes = [...document.querySelectorAll('[data-scene]')].map((host) => {
    const flat = document.createElement('canvas'); flat.className = 'flat'; flat.setAttribute('aria-hidden', 'true'); host.append(flat);
    return { host, flat, name: host.dataset.scene, opt: {}, A: 0, X: 1, pix: null };
  });
  function paint(s, keep) {
    const cw = s.host.clientWidth, ch = s.host.clientHeight; if (!cw || !ch) return;
    s.cw = cw; s.ch = ch;
    const [W, H, fixed] = GRID[s.name](cw, ch);
    const c = s.flat.getContext('2d', { willReadFrequently: true });
    const old = keep && s.pix && s.W === W && s.H === H ? s.pix : null;
    s.flat.width = W; s.flat.height = H; s.W = W; s.H = H;
    draw[s.name](c, W, H, s.opt);
    s.pix = c.getImageData(0, 0, W, H).data;
    s.cell = Math.max(1, fixed ? Math.round(fixed * d) : Math.floor(Math.min(cw / W, ch / H) * d));
    const css = s.cell / d; s.flat.style.width = W * css + 'px'; s.flat.style.height = H * css + 'px';
    if (!gl || !on()) return;
    const from = old || s.pix, pos = [], A = [], B = [];
    for (let i = 0; i < W * H; i++) {
      const j = i * 4; if (from[j + 3] < 128 && s.pix[j + 3] < 128) continue;
      pos.push(i % W, Math.floor(i / W), rnd(i + 1), rnd(i * 1.7 + 9));
      for (let k = 0; k < 4; k++) { A.push(from[j + k]); B.push(s.pix[j + k]); }
    }
    s.buf ||= [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
    [new Float32Array(pos), new Uint8Array(A), new Uint8Array(B)].forEach((data, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, s.buf[i]); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); });
    s.n = pos.length / 4; s.X = old && !calm.matches ? 0 : 1;
  }

  const target = [-9999, -9999], m = [-9999, -9999];
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => { target[0] = e.clientX; target[1] = e.clientY; if (m[0] < -999) { m[0] = target[0]; m[1] = target[1]; } }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { target[0] = m[0] = -9999; });
  }

  let raf = 0, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    m[0] += (target[0] - m[0]) * .2; m[1] += (target[1] - m[1]) * .2;
    gl.clear(gl.COLOR_BUFFER_BIT);
    let live = false;
    for (const s of scenes) {
      const r = s.host.getBoundingClientRect();
      if (r.bottom < -300 || r.top > h + 300 || !s.n) { if (!calm.matches) s.A = 0; continue; }
      live = true;
      const enter = (h - r.top) / Math.min(r.height * .75, h * .6), leave = r.bottom / Math.min(r.height * .55, h * .3);
      const want = calm.matches ? 1 : Math.max(0, Math.min(1, enter, leave));
      s.A = calm.matches ? 1 : s.A + (want - s.A) * (1 - Math.exp(-dt * 6));
      if (s.kick) { s.A = Math.min(s.A, s.kick); s.kick = 0; }
      if (want === 1 && s.A > .995) s.A = 1;
      s.X = calm.matches ? 1 : Math.min(1, s.X + dt / .55);
      const W = s.W * s.cell, H = s.H * s.cell, f = FEEL[s.name];
      gl.uniform2f(U.R, cv.width, cv.height);
      gl.uniform2f(U.O, Math.round(r.left * d + (s.name === 'price' ? 0 : (r.width * d - W) / 2)), Math.round(r.top * d + (r.height * d - H) / 2));
      gl.uniform2f(U.M, m[0] * d, m[1] * d);
      gl.uniform1f(U.c, s.cell); gl.uniform1f(U.A, s.A); gl.uniform1f(U.X, s.X); gl.uniform1f(U.t, calm.matches ? 0 : now / 1000 % 900);
      gl.uniform1f(U.bob, calm.matches ? 0 : f.bob); gl.uniform1f(U.sea, f.sea && !calm.matches ? f.sea : 9999); gl.uniform1f(U.spread, f.spread * d); gl.uniform1f(U.down, r.top + r.height / 2 > h / 2 ? -1 : 1); gl.uniform1f(U.push, calm.matches ? 1 : (s.name === 'odds' ? 34 : 70) * d);
      gl.bindBuffer(gl.ARRAY_BUFFER, s.buf[0]); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, s.buf[1]); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, s.buf[2]); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 0, 0);
      gl.drawArrays(gl.POINTS, 0, s.n);
    }
    if (live && !calm.matches && !document.hidden) wake();
  }
  function wake() { if (gl && on() && !raf) raf = requestAnimationFrame(frame); }
  function size() {
    d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    if (gl && on()) gl.viewport(0, 0, cv.width, cv.height);
    scenes.forEach((s) => paint(s)); wake();
  }

  window.Pixels = {
    set(name, opt) { const s = scenes.find((x) => x.name === name); Object.assign(s.opt, opt); if (s.pix) { paint(s, true); wake(); } },
    burst(name) { const s = scenes.find((x) => x.name === name); if (!calm.matches) s.kick = .12; wake(); },
    start() {
      if (gl) { try { boot(); } catch (e) { console.warn(e); } }
      size();
      /* Safari can run this before the stylesheet applies, so measure again whenever a box changes. */
      let wait; new ResizeObserver(() => { if (cv.clientWidth !== w || cv.clientHeight !== h) { clearTimeout(wait); wait = setTimeout(size, w ? 60 : 0); } }).observe(cv);
      const boxes = new ResizeObserver((list) => {
        list.forEach((e) => { const s = scenes.find((x) => x.host === e.target); if (s.host.clientWidth !== s.cw || s.host.clientHeight !== s.ch) paint(s); });
        wake();
      });
      scenes.forEach((s) => boxes.observe(s.host));
      addEventListener('scroll', wake, { passive: true });
      document.addEventListener('visibilitychange', wake);
      calm.addEventListener('change', wake);
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.documentElement.classList.remove('px-on'); });
      cv.addEventListener('webglcontextrestored', () => { scenes.forEach((s) => { s.buf = null; }); boot(); size(); });
    },
  };
})();
