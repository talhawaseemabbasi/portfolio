(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- menu ---------- */
  const menu = $('#menu'), open = $('#open'), nav = $('#nav');
  const toggle = (on, back = true) => {
    menu.classList.toggle('on', on); menu.inert = !on;
    open.setAttribute('aria-expanded', on);
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) $('#close').focus(); else if (back) open.focus({ preventScroll: true });
  };
  open.addEventListener('click', () => toggle(true));
  $('#close').addEventListener('click', () => toggle(false));
  $$('nav a', menu).forEach((a) => a.addEventListener('click', () => toggle(false, false)));
  addEventListener('keydown', (e) => {
    if (!menu.classList.contains('on')) return;
    if (e.key === 'Escape') toggle(false);
    if (e.key === 'Tab') {
      const stops = $$('button,a', menu), i = stops.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); stops.at(-1).focus(); } else if (!e.shiftKey && i === stops.length - 1) { e.preventDefault(); stops[0].focus(); }
    }
  });

  /* ---------- which part of the page is showing ---------- */
  const part = { work: 'work', 'papa-star': 'work', trademind: 'work', more: 'work', experience: 'experience', skills: 'skills', contact: 'contact' };
  const spy = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    const id = part[e.target.id];
    $$('.links a').forEach((a) => { if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }), { rootMargin: '-45% 0px -54% 0px' });
  $$('main > section').forEach((s) => spy.observe(s));
  const bar = () => nav.classList.toggle('solid', scrollY > 8);
  addEventListener('scroll', bar, { passive: true }); bar();

  /* ---------- QuoteIQ: six levels, exact decimals ---------- */
  const rungs = $$('.rungs li');
  const UNIT = 10n ** 6n; // six decimal places held as whole numbers
  const dec = (text) => { const [a, b = ''] = String(text).split('.'); return BigInt(a || 0) * UNIT + BigInt((b + '000000').slice(0, 6)); };
  const mul = (a, b) => (a * b + UNIT / 2n) / UNIT;
  const cents = (a) => { const step = UNIT / 100n; return ((a + step / 2n) / step) * step; };
  const money = (a) => { const c = a / (UNIT / 100n); return `$${(c / 100n).toLocaleString('en-US')}.${String(c % 100n).padStart(2, '0')}`; };
  const COST = '0.87', QTY = '55.1156';
  function price() {
    let won = false, pct = '0';
    rungs.forEach((li) => {
      const box = $('input[type=checkbox]', li), num = $('input[type=number]', li);
      const on = !box || box.checked, wins = on && !won;
      li.classList.toggle('wins', wins); li.classList.toggle('off', !on);
      $('.state', li).textContent = wins ? 'Used' : on ? 'Outranked' : 'Off';
      if (wins) { won = true; pct = num.validity.valid && num.value !== '' ? num.value : '0'; }
    });
    const unit = cents(mul(dec(COST), UNIT + dec(pct) / 100n));
    const total = money(cents(mul(unit, dec(QTY))));
    $('#q-unit').textContent = money(unit);
    if ($('#q-total').textContent !== total) $('#q-total').textContent = total;
    $('#q-float').textContent = String(Number(money(unit).replace(/[$,]/g, '')) * Number(QTY));
    Pixels.set('price', { text: total });
  }
  $('#ladder').addEventListener('input', price);
  price();

  /* ---------- Papa Star: toppings by the half ---------- */
  const TOPS = { pepperoni: 'Pepperoni', mushroom: 'Mushrooms', olive: 'Olives', pepper: 'Green bell pepper', onion: 'Red onion', basil: 'Basil' };
  const PLACES = [['off', 'None'], ['left', 'Left'], ['whole', 'Whole'], ['right', 'Right']];
  const PRICES = { 12: 12, 16: 18, topping: 2 };
  const pick = { pepperoni: 'left', mushroom: 'right', olive: 'off', pepper: 'off', onion: 'off', basil: 'right' };
  $('#toppings').innerHTML = Object.entries(TOPS).map(([id, name]) =>
    `<fieldset class="seg"><legend class="vh">${name}</legend><span class="name" aria-hidden="true">${name}</span><div>${PLACES.map(([v, l]) => `<label><input type="radio" name="${id}" value="${v}"${v === pick[id] ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>`).join('');
  function bill() {
    const size = $('input[name=size]:checked').value;
    const rows = [[`${size} inch, sauce and cheese`, PRICES[size]]];
    for (const id in TOPS) if (pick[id] !== 'off') rows.push([TOPS[id] + (pick[id] === 'whole' ? '' : `, ${pick[id]} half`), PRICES.topping]);
    $('#bill').replaceChildren(...rows.map(([a, b]) => {
      const li = document.createElement('li'), l = document.createElement('span'), r = document.createElement('span');
      l.textContent = a; r.textContent = `$${b.toFixed(2)}`; li.append(l, r); return li;
    }));
    $('#p-total').textContent = `$${rows.reduce((n, r) => n + r[1], 0).toFixed(2)}`;
    $('#pie').setAttribute('aria-label', 'Your pizza: ' + rows.map((r) => r[0]).join('; '));
    Pixels.set('pizza', { big: size === '16', pick });
  }
  $('#builder').addEventListener('submit', (e) => e.preventDefault());
  $('#builder').addEventListener('change', (e) => { if (e.target.name in TOPS) pick[e.target.name] = e.target.value; bill(); });
  bill();

  /* ---------- TradeMind: the 71, from the project's own results ---------- */
  const HOLM = [.0825, .1079, .1079, .4418, .4418, .5747, .6122, .6717, .7986]; // the other 46 are 1.0
  const AT_ONE = 46, FEW = 16;
  const marks = HOLM.map((p) => ({ p })).concat(Array.from({ length: AT_ONE }, (_, i) => ({ p: 1, i })));
  $('#few').append(...Array.from({ length: FEW }, () => document.createElement('i')));
  const luck = $('#luck'), plot = $('#plot');
  let lastCount = -1;
  function judge(force) {
    const v = +luck.value / 100, n = marks.filter((m) => m.p <= v).length;
    plot.style.setProperty('--p', (v - .01) / .99);
    $('#o-pct').textContent = luck.value + '%';
    $('#o-pct').classList.toggle('flip', v > .8);
    luck.setAttribute('aria-valuetext', `${luck.value}%, ${n} of 71 clear the line`);
    if (n === lastCount && force !== true) return;
    lastCount = n;
    $('#o-count').textContent = `${n} of 71 ${n === 1 ? 'clears' : 'clear'} the line`;
    $('#o-verdict').textContent = n ? 'Too lenient' : 'Hold cash';
    $('.verdict').classList.toggle('lucky', n > 0);
    Pixels.set('odds', { marks, at: v });
  }
  const layOdds = () => {
    const w = plot.clientWidth, k = w < 600 ? 2 : w < 1000 ? 3 : 4, rows = w < 600 ? 12 : 9;
    $('.s-odds').style.height = rows * 8 * k + k * 2 + 'px';
    Pixels.set('odds', { rows, inset: 14 / k });
  };
  layOdds(); judge(true);
  luck.addEventListener('input', judge);
  let plotW = plot.clientWidth;
  new ResizeObserver(() => { if (plot.clientWidth !== plotW) { plotW = plot.clientWidth; layOdds(); } }).observe(plot);

  /* ---------- screenshots come into focus ---------- */
  function focusIn(pic, from) {
    const img = $('img', pic); if (calm.matches || !img.complete || !img.naturalWidth || pic.busy) return;
    pic.busy = true;
    const c = document.createElement('canvas'), x = c.getContext('2d'); pic.append(c);
    let n = from;
    (function step() {
      if (n > 160) { c.remove(); pic.busy = false; return; }
      c.width = n; c.height = Math.round(n * .625); x.drawImage(img, 0, 0, c.width, c.height);
      n *= 2; setTimeout(step, 110);
    })();
  }
  const seePics = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    seePics.unobserve(e.target);
    const img = $('img', e.target);
    if (img.complete) focusIn(e.target, 10); else img.addEventListener('load', () => focusIn(e.target, 10), { once: true });
  }), { threshold: .25 });
  $$('.pic').forEach((p) => { seePics.observe(p); p.parentElement.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && focusIn(p, 20)); });

  /* ---------- copy the address ---------- */
  const copyBtn = $('#copy-mail'), label = copyBtn.textContent;
  copyBtn.setAttribute('aria-live', 'polite');
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('talhawaseemabbasi@gmail.com'); copyBtn.textContent = 'Copied'; Pixels.burst('mail'); }
    catch { copyBtn.textContent = 'Select the address above'; }
    setTimeout(() => { copyBtn.textContent = label; }, 2200);
  });

  Pixels.start();
})();
