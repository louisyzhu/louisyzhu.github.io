(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the record ---------- */
const REV = {
  'ANT-1': ['Anthropic', 'Responsible Scaling Policy', '1.0', '2.0', 'October 2024'],
  'ANT-2': ['Anthropic', 'Responsible Scaling Policy', '2.2', '3.0', 'February 2026'],
  'GDM-1': ['Google DeepMind', 'Frontier Safety Framework', '2.0', '3.0', 'September 2025'],
  'GDM-2': ['Google DeepMind', 'Frontier Safety Framework', '3.0', '3.1', 'April 2026'],
  'META-1': ['Meta', 'Frontier AI Framework, later Advanced AI Scaling Framework', '1.1', '2', 'April 2026'],
  'MSFT-1': ['Microsoft', 'Frontier Governance Framework', 'February 2025', 'February 2026', ''],
  'NAV-1': ['Naver', 'AI Safety Framework', '2024', '2.0', 'July 2026'],
  'OAI-1': ['OpenAI', 'Preparedness Framework', 'Beta', '2', 'April 2025'],
  'XAI-1': ['xAI', 'Risk Management Framework', 'draft of 10 February 2025', 'draft of 20 February 2025', ''],
  'XAI-2': ['xAI', 'Risk Management Framework', 'draft of February 2025', 'August 2025', ''],
  'XAI-3': ['xAI', 'Risk Management Framework, later Frontier Artificial Intelligence Framework', 'August 2025', 'December 2025', ''],
  'XAI-4': ['xAI', 'Frontier Artificial Intelligence Framework', 'December 2025', 'June 2026', '']
};
const DID = { W: 'Weakened', X: 'Removed', L: 'Relocated', S: 'Strengthened', A: 'Added' };
const CODE = { T: 'Spelled out in the account', P: 'Topic only', N: 'Not mentioned in the account', '-': 'No account found' };
const rows = window.LEDGER || [], pairOf = r => r[0].slice(0, r[0].lastIndexOf('-'));
const cls = s => s === '-' ? 'o' : s;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\b[A-Z]{2,}-\d+\b/g, '<span class="nb">$&</span>').replace(/\{(\d+)\}/g, '<sup>$1</sup>').replace(/\s*•/g, '<br>•');
const pct = x => Math.round(100 * x);
function wilson(k, n) { const z = 1.959964, p = k / n, d = 1 + z * z / n, c = (p + z * z / 2 / n) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n) / d; return [c - h, c + h]; }

const host = $('#revs'), bars = [], docs = [];
for (const [id, m] of Object.entries(REV)) {
  const mine = rows.map((r, i) => i).filter(i => pairOf(rows[i]) === id); if (!mine.length) continue;
  const silent = mine.filter(i => 'PN'.includes(rows[i][2])).length, none = rows[mine[0]][2] === '-';
  const el = document.createElement('section'); el.className = 'rev';
  el.innerHTML = `<div class="rh"><h3>${m[0]} <span>${m[2]} to ${m[3]}${m[4] ? ', ' + m[4] : ''}</span></h3><p>${none ? 'no account found' : `${pct(silent / mine.length)}% not identified`}</p></div><div class="bars" role="group" aria-label="${m[0]}, ${m[2]} to ${m[3]}, ${mine.length} material changes"></div>`;
  const row = el.lastChild; if (!none) docs.push([el.querySelector('.rh p'), mine]);
  for (const i of mine) {
    const r = rows[i], n = Math.max((r[3] || '').length, (r[4] || '').length), b = document.createElement('button');
    b.type = 'button'; b.className = 'b ' + cls(r[2]); b.tabIndex = -1; b.dataset.i = i;
    b.setAttribute('aria-label', `${DID[r[1]]}. ${CODE[r[2]]}. ${(r[4] || r[3] || '').replace(/\{\d+\}/g, '').slice(0, 90)}`);
    b.innerHTML = `<i style="width:${Math.round(Math.min(78, Math.max(14, 6 + n * .062)))}px"></i>`;
    row.append(b); bars[i] = b;
  }
  host.append(el);
}

const words = s => s.split(/\s+/).filter(Boolean), key = w => w.replace(/\{\d+\}/g, '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
function diff(a, b) {
  const A = words(a), B = words(b), n = A.length, m = B.length, ka = A.map(key), kb = B.map(key);
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = ka[i] === kb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops = []; let i = 0, j = 0;
  const push = (t, w) => { const o = ops[ops.length - 1]; o && o[0] === t ? o[1].push(w) : ops.push([t, [w]]); };
  while (i < n || j < m) {
    if (i < n && j < m && ka[i] === kb[j]) { push('=', B[j]); i++; j++; }
    else if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) push('-', A[i++]);
    else push('+', B[j++]);
  }
  // one or two shared words between two edits read as part of the edit
  let out = [], del = [], ins = []; const flush = () => { if (del.length || ins.length) out.push([del, ins]); del = []; ins = []; };
  ops.forEach((o, k) => {
    if (o[0] === '-') del.push(...o[1]); else if (o[0] === '+') ins.push(...o[1]);
    else if (o[1].length < 3 && k && k < ops.length - 1) { del.push(...o[1]); ins.push(...o[1]); }
    else { flush(); out.push(o[1]); }
  });
  flush();
  return { share: L[0][0] / Math.max(n, m), html: out.map(o => Array.isArray(o[0]) ? (o[0].length ? `<del>${esc(o[0].join(' '))}</del> ` : '') + (o[1].length ? `<ins>${esc(o[1].join(' '))}</ins>` : '') : esc(o.join(' '))).join(' ') };
}

const pane = $('#pane'); let cur = -1, live = rows.map((_, i) => i);
function read(i, focus) {
  if (i < 0 || !rows[i]) return;
  if (bars[cur]) { bars[cur].removeAttribute('aria-current'); bars[cur].tabIndex = -1; }
  cur = i; const r = rows[i], m = REV[pairOf(r)], [id, did, code, a, b, q] = r, year = v => /\d{4}$/.test(v) && v.length > 4 ? v[0].toUpperCase() + v.slice(1) : 'Version ' + v;
  bars[i].setAttribute('aria-current', 'true'); bars[i].tabIndex = 0;
  let text;
  if (a && b && did !== 'L') { const d = diff(a, b); text = d.share >= .5 ? `<h4>${year(m[2])} to ${m[3]}</h4><p>${d.html}</p>` : `<h4>${year(m[2])}</h4><p>${esc(a)}</p><h4>${year(m[3])}</h4><p>${esc(b)}</p>`; }
  else if (did === 'W' || did === 'S') text = `<h4>${year(m[2])}</h4><p${a ? '' : ' class="src"'}>${a ? esc(a) : 'The coding sheet names an earlier counterpart without quoting it.'}</p><h4>${year(m[3])}</h4><p${b ? '' : ' class="src"'}>${b ? esc(b) : 'The coding sheet names a counterpart without quoting it.'}</p>`;
  else text = (a ? `<h4>${year(m[2])}</h4><p><del>${esc(a)}</del></p>` : `<h4>${year(m[2])}</h4><p class="src">No counterpart.</p>`) +
    `<h4>${year(m[3])}</h4>` + (did === 'L' ? `<p class="src">No longer a commitment here. It survives in a companion document or among non-binding recommendations.</p>${b ? `<p>${esc(b)}</p>` : ''}` : b ? `<p><ins>${esc(b)}</ins></p>` : '<p class="src">No counterpart.</p>');
  text = text.replace(/(<p>(?:<(?:del|ins)>)?)<br>/g, '$1');
  pane.innerHTML = `<p class="src">${m[0]}, ${m[1]}</p><h3>${DID[did]}</h3>${text}
    <div class="acct ${cls(code)}"><p><i class="bar ${cls(code)}"></i>${CODE[code]}</p>${q ? `<p>&ldquo;${esc(q)}&rdquo;</p>` : ''}</div>
    <div class="foot"><span>Row ${id}</span><span><button type="button" data-go="-1">Previous</button><button type="button" data-go="1">Next</button></span></div>`;
  pane.scrollTop = 0;
  if (focus) bars[i].focus({ preventScroll: false });
}
const step = (d, focus) => { const k = live.indexOf(cur); read(live[(k + d + live.length) % live.length], focus); };
host.addEventListener('click', e => { const b = e.target.closest('.b'); if (b && !b.classList.contains('off')) read(+b.dataset.i); });
host.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (d) { e.preventDefault(); step(d, true); }
  if (e.key === 'Home') { e.preventDefault(); read(live[0], true); }
  if (e.key === 'End') { e.preventDefault(); read(live[live.length - 1], true); }
});
pane.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { const d = g.dataset.go; step(+d); pane.querySelector(`[data-go="${d}"]`).focus({ preventScroll: true }); } });

function filter(f) {
  const hit = r => f === 'all' || f.includes(r[1]);
  live = []; rows.forEach((r, i) => { const on = hit(r); bars[i].classList.toggle('off', !on); if (on) live.push(i); });
  const told = live.filter(i => rows[i][2] !== '-'), k = told.filter(i => rows[i][2] !== 'T').length, [lo, hi] = wilson(k, told.length);
  $('#tally').textContent = `${k} of ${told.length} are not identified by the account, ${pct(k / told.length)}% (95% interval ${pct(lo)}% to ${pct(hi)}%). ${live.length - told.length} more come from xAI, for which we found no account.`;
  docs.forEach(([p, mine]) => { // beside each document, a share for all changes and a count for a selection
    const on = mine.filter(i => hit(rows[i])), n = on.filter(i => rows[i][2] !== 'T').length;
    p.textContent = f === 'all' ? `${pct(n / on.length)}% not identified` : on.length ? `${n} of ${on.length} not identified` : 'none';
  });
  if (!live.includes(cur)) read(live[0]);
}
$$('#filter input').forEach(i => i.addEventListener('change', () => filter(i.value)));
if (rows.length) { cur = rows.findIndex(r => r[0] === 'ANT-2-068'); read(cur); filter('all'); }

})();
