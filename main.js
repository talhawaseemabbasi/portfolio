(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const NS = 'http://www.w3.org/2000/svg';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = (name, attrs) => {
    const el = document.createElementNS(NS, name);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };

  /* ---------- the bar takes the colour of the sheet on top ---------- */
  const sheets = $$('.sheet');
  const navFor = { quote: 'work', pizza: 'work', trade: 'work', more: 'work', record: 'experience', last: 'contact' };
  let watcher;
  function watchSheets() {
    watcher?.disconnect();
    const under = new Set();
    watcher = new IntersectionObserver((entries) => {
      entries.forEach((e) => under[e.isIntersecting ? 'add' : 'delete'](e.target));
      const top = sheets.find((s) => under.has(s));
      if (!top) return;
      const dark = top.dataset.ply === 'carbon';
      root.style.setProperty('--bar-bg', dark ? 'var(--ink)' : `var(--${top.dataset.ply})`);
      root.style.setProperty('--bar-ink', dark ? 'var(--white)' : 'var(--ink)');
      const id = navFor[top.classList[1]];
      $$('.bar nav a').forEach((a) => {
        if (id && a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: `-30px 0px -${Math.max(0, innerHeight - 31)}px 0px` });
    sheets.forEach((s) => watcher.observe(s));
  }
  watchSheets();
  let resizeTimer;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(watchSheets, 150); });

  /* ---------- a link straight to a section must land on it, even if fonts or images shift the page ---------- */
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (target) {
    let moved = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => addEventListener(t, () => { moved = true; }, { once: true, passive: true }));
    const land = () => { if (!moved) target.scrollIntoView({ behavior: 'instant' }); };
    document.fonts.ready.then(land);
    addEventListener('load', land);
  }

  /* ---------- keyboard focus must never land under a sheet ---------- */
  document.addEventListener('focusin', (e) => {
    if (calm.matches || !e.target.matches(':focus-visible')) return;
    const sheet = e.target.closest('.sheet');
    const i = sheets.indexOf(sheet);
    if (i < 1) return;
    const cover = sheets[i - 1].getBoundingClientRect().bottom;
    if (cover > 0 && e.target.getBoundingClientRect().top < cover) {
      scrollTo({ top: scrollY + cover, behavior: 'instant' });
    }
  });

  /* ---------- the signature ---------- */
  const ink = $('#ink');
  const pad = $('#pad-ink');
  const typed = $('#typed');
  const clear = $('#clear');
  const KEY = 'signature';
  let strokes = [];

  const toPath = (pts) => {
    if (pts.length < 2) return `M${pts[0]}l.1 .1`;
    let d = `M${pts[0]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += `Q${pts[i]} ${mx.toFixed(1)},${my.toFixed(1)}`;
    }
    return d + `L${pts[pts.length - 1]}`;
  };
  const refresh = () => {
    const signed = strokes.length > 0 || typed.value.trim() !== '';
    root.classList.toggle('signed', signed);
    clear.hidden = !signed;
  };
  const save = () => {
    try { sessionStorage.setItem(KEY, JSON.stringify({ strokes, typed: typed.value })); } catch { /* private mode */ }
  };
  const draw = () => {
    ink.replaceChildren(...strokes.map((s) => svg('path', { d: toPath(s) })));
    const name = typed.value.trim();
    if (name) {
      const t = svg('text', { x: 40, y: 138 });
      t.textContent = name;
      if (name.length > 9) { t.setAttribute('textLength', 520); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      ink.append(t);
    }
    refresh();
  };
  const point = (e) => {
    const r = pad.getBoundingClientRect();
    return [+((e.clientX - r.left) / r.width * 600).toFixed(1), +((e.clientY - r.top) / r.height * 190).toFixed(1)];
  };
  let live = null;
  pad.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault();
    if (typed.value) { typed.value = ''; draw(); }
    pad.setPointerCapture(e.pointerId);
    strokes.push([point(e)]);
    live = svg('path', { d: toPath(strokes.at(-1)) });
    ink.append(live);
    refresh();
  });
  pad.addEventListener('pointermove', (e) => {
    if (!live) return;
    const s = strokes.at(-1);
    (e.getCoalescedEvents?.() ?? [e]).concat(e).forEach((c) => {
      const p = point(c), q = s.at(-1);
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2) s.push(p);
    });
    live.setAttribute('d', toPath(s));
  });
  const lift = () => { if (live) { live = null; save(); } };
  pad.addEventListener('pointerup', lift);
  pad.addEventListener('pointercancel', lift);
  typed.addEventListener('input', () => { strokes = []; draw(); save(); });
  clear.addEventListener('click', () => { strokes = []; typed.value = ''; draw(); save(); typed.focus({ preventScroll: true }); });
  try {
    const old = JSON.parse(sessionStorage.getItem(KEY));
    if (old) { strokes = old.strokes || []; typed.value = old.typed || ''; }
  } catch { /* nothing saved */ }
  draw();

  /* ---------- QuoteIQ: six levels, exact decimals ---------- */
  const rungs = $$('.rungs li');
  const UNIT = 10n ** 6n; // six decimal places held as whole numbers
  const dec = (text) => {
    const [a, b = ''] = String(text).split('.');
    return BigInt(a || 0) * UNIT + BigInt((b + '000000').slice(0, 6));
  };
  const mul = (a, b) => (a * b + UNIT / 2n) / UNIT;
  const cents = (a) => { const step = UNIT / 100n; return ((a + step / 2n) / step) * step; };
  const money = (a) => {
    const c = a / (UNIT / 100n);
    return `$${(c / 100n).toLocaleString('en-US')}.${String(c % 100n).padStart(2, '0')}`;
  };
  const COST = '0.87', QTY = '55.1156';
  function price() {
    let won = false, pct = '0';
    rungs.forEach((li) => {
      const box = $('input[type=checkbox]', li), num = $('input[type=number]', li);
      const on = !box || box.checked;
      const wins = on && !won;
      li.classList.toggle('wins', wins);
      $('.state', li).textContent = wins ? 'Used' : on ? 'Outranked' : 'Off';
      if (wins) { won = true; pct = num.validity.valid && num.value !== '' ? num.value : '0'; }
    });
    const unit = cents(mul(dec(COST), UNIT + dec(pct) / 100n));
    $('#q-unit').textContent = money(unit);
    $('#q-total').textContent = money(cents(mul(unit, dec(QTY))));
    $('#q-float').textContent = String(Number(money(unit).replace(/[$,]/g, '')) * Number(QTY));
  }
  $('#ladder').addEventListener('input', price);
  price();

  /* ---------- Papa Star: toppings by the half ---------- */
  const TOPS = [
    { id: 'pepperoni', name: 'Pepperoni', n: 22, turn: 0, draw: () => [svg('circle', { r: 25, fill: '#E2513B' })] },
    { id: 'mushroom', name: 'Mushrooms', n: 18, turn: 0.9, draw: () => [svg('path', { d: 'M-20 4C-22-16 22-16 20 4 20 9 9 8 7 7V19H-7V7C-9 8-20 9-20 4Z', fill: '#FFF8E6' })] },
    { id: 'olive', name: 'Olives', n: 22, turn: 1.7, draw: () => [svg('circle', { r: 11, fill: '#FFE79A', 'stroke-width': 9, style: 'stroke-width:9' })] },
    { id: 'pepper', name: 'Green bell pepper', n: 17, turn: 2.6, draw: () => [svg('path', { d: 'M-24 8C-20-20 20-20 24 8 18 10 15 8 14 5 10-8-10-8-14 5-15 8-18 10-24 8Z', fill: '#4FAE6A' })] },
    { id: 'onion', name: 'Red onion', n: 17, turn: 3.5, draw: () => [svg('path', { d: 'M-22 10C-18-16 18-16 22 10M-13 11C-10-5 10-5 13 11', fill: 'none', style: 'stroke:#A3347C;stroke-width:6;stroke-linecap:round' })] },
    { id: 'basil', name: 'Basil', n: 13, turn: 4.4, draw: () => [svg('path', { d: 'M-26 0C-12-20 12-18 27 0 12 18-12 20-26 0ZM-18 0H16', fill: '#2F8F55' })] },
  ];
  const PLACES = [['off', 'None'], ['left', 'Left'], ['whole', 'Whole'], ['right', 'Right']];
  const START = { pepperoni: 'left', mushroom: 'right', basil: 'right' };
  const PRICES = { 12: 12, 16: 18, topping: 2 };
  const pick = {};
  const holder = $('#toppings');
  TOPS.forEach((t) => {
    pick[t.id] = START[t.id] || 'off';
    const f = document.createElement('fieldset');
    f.className = 'seg';
    f.innerHTML = `<legend class="vh">${t.name}</legend><span aria-hidden="true">${t.name}</span><div class="row">${PLACES.map(([v, l]) =>
      `<label><input type="radio" name="${t.id}" value="${v}"${v === pick[t.id] ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
    holder.append(f);
    const g = svg('g', { id: 't-' + t.id });
    $('#tops').append(g);
  });
  function lay(t, animate) {
    const g = $('#t-' + t.id), side = pick[t.id];
    g.replaceChildren();
    if (side === 'off') return;
    for (let i = 0; i < t.n; i++) {
      const r = 226 * Math.sqrt((i + 0.6) / t.n), a = i * 2.39996 + t.turn;
      const x = r * Math.cos(a), y = r * Math.sin(a);
      if (side === 'left' && x > -22 || side === 'right' && x < 22) continue;
      const at = svg('g', { transform: `translate(${(320 + x).toFixed(1)} ${(320 + y).toFixed(1)}) rotate(${(a * 57) % 360 | 0})` });
      t.draw().forEach((s) => {
        s.setAttribute('class', animate ? 't drop' : 't');
        s.style.setProperty('--i', i);
        at.append(s);
      });
      g.append(at);
    }
  }
  function bill() {
    const size = $('input[name=size]:checked').value;
    const rows = [[`${size} inch, sauce and cheese`, PRICES[size]]];
    TOPS.forEach((t) => {
      const p = pick[t.id];
      if (p !== 'off') rows.push([t.name + (p === 'whole' ? '' : `, ${p} half`), PRICES.topping]);
    });
    $('#bill').replaceChildren(...rows.map(([a, b]) => {
      const li = document.createElement('li'), l = document.createElement('span'), r = document.createElement('span');
      l.textContent = a; r.textContent = `$${b.toFixed(2)}`;
      li.append(l, r);
      return li;
    }));
    $('#p-total').textContent = `$${rows.reduce((n, r) => n + r[1], 0).toFixed(2)}`;
    $('#pie').classList.toggle('big', size === '16');
    $('#cut').classList.toggle('on', Object.values(pick).some((p) => p === 'left' || p === 'right'));
    $('#pie').setAttribute('aria-label', 'Your pizza: ' + rows.map((r) => r[0]).join('; '));
  }
  $('#builder').addEventListener('submit', (e) => e.preventDefault());
  $('#builder').addEventListener('change', (e) => {
    const t = TOPS.find((x) => x.id === e.target.name);
    if (t) { pick[t.id] = e.target.value; lay(t, true); }
    bill();
  });
  TOPS.forEach((t) => lay(t, false));
  bill();

  /* ---------- TradeMind: the 71, from the project's own results ---------- */
  const HOLM = [0.0825, 0.1079, 0.1079, 0.4418, 0.4418, 0.5747, 0.6122, 0.6717, 0.7986]; // the other 46 are 1.0
  const AT_ONE = 46, FEW = 16;
  const dots = $('#dots'), luck = $('#luck');
  const marks = [];
  const stack = {};
  HOLM.forEach((p) => {
    const row = stack[p] = (stack[p] ?? -1) + 1;
    marks.push({ p, left: p, row });
  });
  for (let i = 0; i < AT_ONE; i++) marks.push({ p: 1, left: 1, row: i % 9, col: Math.floor(i / 9) });
  marks.forEach((m) => {
    m.el = document.createElement('i');
    m.el.style.left = `calc(14px + (100% - 28px)*${(m.left - 0.01) / 0.99} - var(--s)*${(m.col ?? 0) + 0.5} + 2px)`;
    m.el.style.bottom = `calc(var(--s)*${m.row})`;
    dots.append(m.el);
  });
  $('#few').append(...Array.from({ length: FEW }, () => document.createElement('i')));
  function judge() {
    const v = +luck.value / 100;
    let n = 0;
    marks.forEach((m) => { const hit = m.p <= v; n += hit; m.el.classList.toggle('in', hit); });
    $('.plot').style.setProperty('--p', (v - 0.01) / 0.99);
    $('#o-pct').textContent = luck.value + '%';
    $('#o-pct').classList.toggle('flip', v > 0.85);
    $('#o-count').textContent = `${n} of 71 ${n === 1 ? 'clears' : 'clear'} the line`;
    $('#o-verdict').textContent = n ? 'Too lenient' : 'Hold cash';
    $('.verdict').classList.toggle('lucky', n > 0);
    luck.setAttribute('aria-valuetext', `${luck.value}%, ${n} of 71 clear the line`);
  }
  luck.addEventListener('input', judge);
  judge();

  /* ---------- copy the address ---------- */
  const copyBtn = $('#copy-mail'), label = copyBtn.textContent;
  copyBtn.setAttribute('aria-live', 'polite');
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('talhawaseemabbasi@gmail.com'); copyBtn.textContent = 'Copied'; }
    catch { copyBtn.textContent = 'Select the address above'; }
    setTimeout(() => { copyBtn.textContent = label; }, 2200);
  });
})();
