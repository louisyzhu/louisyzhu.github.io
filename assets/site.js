(() => {
'use strict';
const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, dark = () => root.dataset.theme === 'dark';
const keep = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

/* ---------- pictures and films have a light and a dark version ---------- */
const media = () => $$('video[data-f]'), narrow = matchMedia('(max-width:640px)').matches;
function dress() {
  for (const v of media()) {
    const f = (narrow && v.dataset.tall || v.dataset.f) + (dark() ? '-dark' : ''); if (v.dataset.now === f) continue;
    const t = v.currentTime, going = v.dataset.now ? !v.paused : v.classList.contains('film') && !calm; v.dataset.now = f;
    v.poster = f + (v.dataset.p || '.jpg'); v.src = f + '.mp4';
    if (t) v.addEventListener('loadedmetadata', () => { v.currentTime = t; }, { once: true });
    if (going) v.play().catch(() => {});
  }
}
dress();

/* ---------- theme ---------- */
const lamp = $('.theme');
lamp.onclick = () => {
  const go = () => { root.dataset.theme = dark() ? 'light' : 'dark'; keep('theme', root.dataset.theme); say(); dress(); };
  if (calm || !document.startViewTransition) return go();
  const b = lamp.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('flip'); const vt = document.startViewTransition(go);
  vt.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  vt.finished.finally(() => root.classList.remove('flip'));
};
const say = () => lamp.setAttribute('aria-label', dark() ? 'Switch to the light theme' : 'Switch to the dark theme'); say();

/* ---------- a paper's picture moves while it is selected ---------- */
const REST = 5.3; // seconds into the loop where the picture is complete
const wake = p => { const v = p.querySelector('video'); v.dataset.stop = ''; p.classList.add('live'); if (!v.paused) return; if (v.readyState < 1) v.load(); if (v.currentTime < .1) v.currentTime = REST; v.loop = true; v.play().catch(() => {}); };
const rest = p => { p.classList.remove('live'); p.querySelector('video').dataset.stop = 1; };
const papers = $$('.paper');
if (papers.length && !calm) {
  for (const p of papers) {
    const v = p.querySelector('video');
    v.addEventListener('timeupdate', () => { if (v.dataset.stop && v.currentTime >= 5.15 && v.currentTime < 5.6) v.pause(); });
    if (matchMedia('(hover:hover)').matches) { p.onmouseenter = () => wake(p); p.onmouseleave = () => rest(p); }
    p.addEventListener('focusin', () => wake(p)); p.addEventListener('focusout', () => rest(p));
  }
  if (matchMedia('(hover:none)').matches) { // on a phone, the paper in the middle of the screen moves
    const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? wake(e.target) : rest(e.target)), { rootMargin: '-38% 0px -38% 0px' });
    papers.forEach(p => seen.observe(p));
  }
}

/* ---------- the quick question ---------- */
const reply = $('.reply');
if (reply) $$('.opts .btn').forEach((b, i) => b.onclick = () => {
  $$('.opts .btn').forEach(o => o.setAttribute('aria-pressed', o === b));
  reply.firstElementChild.replaceChildren($$('template[data-r]')[i].content.cloneNode(true)); reply.classList.add('on'); dress(); const v = reply.querySelector('video'); if (v && !calm) { v.currentTime = 0; v.play().catch(() => {}); }
});

/* ---------- the email, in Morse ---------- */
const box = $('.morse');
if (box) {
  const SIGN = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..' };
  const line = box.dataset.m.split(' '), cells = [], say = $('.hear'), won = $('.won'), t0 = { at: 0, hints: 0 };
  let w = document.createElement('li'); w.className = 'w'; box.append(w);
  line.forEach(code => {
    if (code === '/') { w = document.createElement('li'); w.className = 'w'; box.append(w); return; }
    const c = document.createElement('div'), mark = { '.-.-.-': '.', '.--.-.': '@' }[code]; cells.push(c); c.code = code;
    if (mark) { c.className = 'pt' + (mark === '@' ? ' at' : ''); c.textContent = mark; w.append(c); return; }
    c.className = 'cell';
    const m = document.createElement('div'); m.className = 'm'; m.setAttribute('aria-hidden', 'true');
    for (const s of code) { const i = document.createElement('i'); if (s === '-') i.className = 'd'; m.append(i); }
    const n = document.createElement('input'); Object.assign(n, { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, enterKeyHint: 'next' }); n.inputMode = 'text';
    n.setAttribute('aria-label', 'Letter for ' + [...code].map(s => s === '.' ? 'dot' : 'dash').join(' '));
    c.append(m, n); w.append(c); c.n = n;
    n.addEventListener('focus', () => n.select());
    n.addEventListener('input', () => { const k = n.value.trim().slice(-1).toLowerCase(); if (!k) return; t0.at ||= Date.now(); SIGN[k] === code ? put(k, c) : miss(c); });
    n.addEventListener('keydown', e => { const L = letters(), i = L.indexOf(c); if (e.key === 'ArrowRight') L[i + 1]?.n.focus(); if (e.key === 'ArrowLeft') L[i - 1]?.n.focus(); if (e.key === 'Backspace' && !n.value) L[i - 1]?.n.focus(); });
  });
  const letters = () => cells.filter(c => c.n), open = () => letters().filter(c => !c.classList.contains('ok'));
  const miss = c => { c.n.value = ''; c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); say.textContent = 'Not that one.'; };
  function put(k, from) { // the same code is the same letter everywhere
    let n = 0; for (const c of letters()) if (c.code === SIGN[k] && !c.classList.contains('ok')) { c.n.value = k; c.n.readOnly = true; c.classList.add('ok'); n++; }
    say.textContent = n > 1 ? `Yes, ${k}. It fills ${n} places.` : `Yes, ${k}.`;
    const L = open(); if (!L.length) return done();
    (L.find(c => cells.indexOf(c) > cells.indexOf(from)) || L[0]).n.focus({ preventScroll: true });
  }
  function done(quiet) {
    const to = cells.map(c => c.n ? c.n.value : c.textContent).join(''), s = Math.round((Date.now() - t0.at) / 1000);
    const a = document.createElement('a'); a.href = 'mailto:' + to; a.textContent = to;
    const how = quiet ? 'You already cracked this one.' : `Got it in ${s < 60 ? s + (s === 1 ? ' second' : ' seconds') : Math.floor(s / 60) + ' min ' + s % 60 + ' s'}${t0.hints ? `, with ${t0.hints} hint${t0.hints > 1 ? 's' : ''}` : ', no hints. Impressive'}.`;
    won.replaceChildren(how + ' ', a, '. Tell me what you\u2019re working on.'); won.hidden = false; $('#hint').hidden = true; if (!quiet) { keep('morse', 1); won.tabIndex = -1; won.focus({ preventScroll: true }); if (!calm) wave(); }
  }
  const wave = () => cells.forEach((c, i) => { setTimeout(() => c.classList.add('on'), i * 45); setTimeout(() => c.classList.remove('on'), i * 45 + 260); });
  const letterOf = code => Object.keys(SIGN).find(k => SIGN[k] === code);
  $('#hint').onclick = () => { const c = open()[0]; if (!c) return; t0.at ||= Date.now(); t0.hints++; put(letterOf(c.code), c); };
  if (keep('morse')) { for (const c of letters()) { c.n.value = letterOf(c.code); c.n.readOnly = true; c.classList.add('ok'); } done(true); }

  /* short notes are dots and long notes are dashes */
  const TUNE = [329.63, 392, 440, 523.25, 587.33, 146.83, 523.25, 440, 392, 130.81, 587.33, 659.25, 523.25, 146.83, 440, 392, 196, 329.63, 392, 130.81, 440, 523.25];
  let ac, timers = []; const btn = $('#play'), word = btn.querySelector('span');
  const stop = () => { timers.forEach(clearTimeout); timers = []; ac?.close(); ac = null; cells.forEach(c => c.classList.remove('on')); word.textContent = 'Play it'; };
  btn.onclick = () => {
    if (ac) return stop();
    ac = new (window.AudioContext || window.webkitAudioContext)(); const out = ac.createDynamicsCompressor(), low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 2600; low.connect(out); out.connect(ac.destination);
    const U = .078; let t = ac.currentTime + .08; const t1 = t; word.textContent = 'Stop';
    cells.forEach((c, i) => {
      const from = t;
      for (const s of c.code) {
        const d = s === '.' ? U : 3 * U;
        [[1, .2, 'triangle'], [2, .05, 'sine'], [3, .02, 'sine']].forEach(([h, g, type]) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = TUNE[i] * h; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(.0004, t + d + .5); o.connect(v).connect(low); o.start(t); o.stop(t + d + .55); });
        t += d + U;
      }
      timers.push(setTimeout(() => c.classList.add('on'), (from - t1) * 1000), setTimeout(() => c.classList.remove('on'), (t - t1) * 1000)); t += 2 * U;
    });
    timers.push(setTimeout(stop, (t - t1 + .7) * 1000));
  };
}

/* ---------- copy the reference ---------- */
$$('[data-copy]').forEach(b => b.onclick = async () => { const s = b.querySelector('span'); try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); s.textContent = 'Copied'; } catch { getSelection().selectAllChildren($(b.dataset.copy)); s.textContent = 'Selected'; } setTimeout(() => s.textContent = 'Copy', 1600); });
})();
