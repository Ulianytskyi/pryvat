'use strict';

/* ---------- Дані ---------- */
const OPTIONS = [2.3, 2.5, 3.6, 5.3, 6.5, 7.7, 8.8, 9.9, 11.0, 12.5, 13.7]
  .map((p, i) => ({ p, n: i + 2 }));

const optLabel = o => `${o.n} ${o.n < 5 ? 'платежі' : 'платежів'} (${o.n - 1} міс.) | ${o.p.toFixed(1)}%`;

const THEMES = [
  { id: 'settings', name: 'Налаштування', desc: 'Список, як у налаштуваннях iOS', color: '#f2f2f7' },
  { id: 'calc',     name: 'Калькулятор',  desc: 'Темний, з великою клавіатурою', color: '#000000' },
  { id: 'glass',    name: 'Скло',         desc: 'Картки в стилі Wallet',         color: '#e4f1d4' },
];

/* ---------- Стан ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (_) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
};

const state = {
  sum: '10000',
  idx: Math.min(Math.max(parseInt(store.get('idx', '0'), 10) || 0, 0), OPTIONS.length - 1),
  theme: THEMES.some(t => t.id === store.get('theme')) ? store.get('theme') : 'settings',
};
let fresh = true; // перша цифра на клавіатурі замінює стартову суму

/* ---------- Розрахунок (як в оригінальному калькуляторі) ---------- */
function calc() {
  const S = parseFloat(state.sum);
  const o = OPTIONS[state.idx];
  if (!(S > 0) || !o) return null;
  const total = Math.ceil(S / (1 - o.p / 100));
  return { total, monthly: total / o.n, fee: total - S, receive: S };
}

const nf = (n, d = 2) => n.toLocaleString('uk-UA', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = n => nf(n) + ' ₴';

function dispSum() {
  const s = state.sum;
  if (!s) return '0';
  const [i, d] = s.split('.');
  const ip = (i === '' ? 0 : Number(i)).toLocaleString('uk-UA');
  return d === undefined ? ip : ip + ',' + d;
}

/* ---------- Іконки ---------- */
const I = {
  dots: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  copy: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9.5l5-5 5 5M7 14.5l5 5 5-5"/></svg>',
};

/* ---------- Шаблони ---------- */
const optionsHtml = () => OPTIONS.map((o, i) => `<option value="${i}">${optLabel(o)}</option>`).join('');
const chipsHtml = () => OPTIONS.map((o, i) =>
  `<button class="chip" data-idx="${i}" aria-label="${o.n} платежів"><b>${o.n}</b><small>${o.p.toFixed(1)}%</small></button>`).join('');
const menuBtn = `<button class="icon-btn" data-act="themes" aria-label="Вигляд">${I.dots}</button>`;
const inputHtml = '<input data-sum type="text" inputmode="decimal" autocomplete="off" autocorrect="off" placeholder="0" aria-label="Сума">';

const TEMPLATES = {
  settings: () => `
  <main class="s">
    <div class="nav">${menuBtn}</div>
    <h1 class="large">Оплата частинами</h1>
    <p class="sub">Техномережа F5 · Так Техніка</p>

    <h2 class="gh">Сума, яку має отримати магазин</h2>
    <div class="group"><label class="row inrow">${inputHtml.replace('<input', '<input class="sum-input"')}<span class="cur">₴</span></label></div>

    <h2 class="gh">Кількість платежів</h2>
    <div class="group"><label class="row selrow"><select data-period>${optionsHtml()}</select><span class="chev">${I.chev}</span></label></div>

    <h2 class="gh">Сума для терміналу</h2>
    <div class="group">
      <div class="row hero"><div class="total"><span data-out="total">—</span><small>.00 ₴</small></div></div>
      <div class="row"><span>Щомісячний платіж</span><b data-out="monthly"></b></div>
      <div class="row"><span>Комісія банку</span><b data-out="fee"></b></div>
      <div class="row"><span>На рахунок прийде</span><b data-out="receive"></b></div>
    </div>
    <button class="btn" data-act="copy"><span class="ic">${I.copy}</span><span class="lbl">Копіювати суму</span></button>
  </main>`,

  calc: () => `
  <main class="c">
    <div class="c-top"><span class="c-title">Оплата частинами</span>${menuBtn}</div>
    <div class="c-disp">
      <span class="c-label">Магазин отримає</span>
      <div class="c-num"><span data-disp>0</span> ₴</div>
    </div>
    <div class="c-res">
      <div class="c-r1">
        <div><span class="c-label">Сума для терміналу</span>
          <div class="c-total"><span data-out="total">—</span><small>.00 ₴</small></div></div>
        <button class="copy-fab" data-act="copy" aria-label="Копіювати суму"><span class="ic">${I.copy}</span></button>
      </div>
      <div class="c-r2"><span>Щомісяця<b data-out="monthly"></b></span><span>Комісія<b data-out="fee"></b></span></div>
    </div>
    <div class="c-chips">${chipsHtml()}</div>
    <div class="keys">
      ${['1','2','3','4','5','6','7','8','9'].map(k => `<button class="key" data-key="${k}">${k}</button>`).join('')}
      <button class="key fn" data-key="clear" aria-label="Очистити">C</button>
      <button class="key" data-key="0">0</button>
      <button class="key fn" data-key="back" aria-label="Стерти">⌫</button>
    </div>
  </main>`,

  glass: () => `
  <main class="g">
    <div class="nav">${menuBtn}</div>
    <h1 class="large">Оплата частинами</h1>
    <p class="sub">Техномережа F5 · Так Техніка</p>

    <section class="glass">
      <span class="gl">Магазин отримає</span>
      <label class="ginput">${inputHtml}<span>₴</span></label>
    </section>

    <section class="hero">
      <span class="hl">Сума для терміналу</span>
      <div class="htotal"><span data-out="total">—</span><small>.00 ₴</small></div>
      <div class="hrows">
        <div><span>Щомісячний платіж</span><b data-out="monthly"></b></div>
        <div><span>Комісія банку</span><b data-out="fee"></b></div>
        <div><span>На рахунок прийде</span><b data-out="receive"></b></div>
      </div>
      <button class="hbtn" data-act="copy"><span class="ic">${I.copy}</span><span class="lbl">Копіювати суму</span></button>
    </section>

    <section class="glass">
      <span class="gl">Кількість платежів</span>
      <div class="grid">${chipsHtml()}</div>
    </section>
  </main>`,
};

/* ---------- Рендер ---------- */
const app = document.getElementById('app');
const sheet = document.getElementById('sheet');

function render() {
  document.documentElement.dataset.theme = state.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  const t = THEMES.find(x => x.id === state.theme);
  if (meta && t) meta.content = t.color;
  app.innerHTML = TEMPLATES[state.theme]();
  update();
}

function update() {
  const r = calc();
  app.querySelectorAll('[data-out]').forEach(el => {
    const k = el.dataset.out;
    el.textContent = !r ? '—' : k === 'total' ? r.total.toLocaleString('uk-UA') : money(r[k]);
  });
  app.querySelectorAll('[data-sum]').forEach(el => { if (document.activeElement !== el) el.value = state.sum; });
  app.querySelectorAll('[data-disp]').forEach(el => { el.textContent = dispSum(); });
  app.querySelectorAll('[data-period]').forEach(el => { el.value = String(state.idx); });
  app.querySelectorAll('[data-idx]').forEach(el => el.classList.toggle('on', Number(el.dataset.idx) === state.idx));
  app.querySelectorAll('.chip.on').forEach(el => {
    const box = el.parentElement;
    if (box.classList.contains('c-chips')) {
      const target = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2;
      box.scrollTo({ left: Math.max(target, 0), behavior: 'smooth' });
    }
  });
}

/* ---------- Введення ---------- */
function pressKey(k) {
  let s = state.sum;
  if (k === 'clear') { s = ''; }
  else if (k === 'back') { s = s.slice(0, -1); }
  else if (k === ',') { s = (fresh || !s) ? '0.' : (s.includes('.') ? s : s + '.'); }
  else {
    if (fresh) s = '';
    if (s === '0') s = '';
    const dec = s.split('.')[1];
    if (s.replace('.', '').length < 9 && !(dec !== undefined && dec.length >= 2)) s += k;
  }
  fresh = false;
  state.sum = s;
  update();
}

function sanitize(v) {
  v = v.replace(',', '.').replace(/[^\d.]/g, '');
  const p = v.split('.');
  if (p.length > 2) v = p[0] + '.' + p.slice(1).join('');
  return v.slice(0, 12);
}

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch (_) {
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove();
    return ok;
  }
}

async function doCopy(btn) {
  const r = calc();
  if (!r || !btn) return;
  if (!(await copyText(String(r.total)))) return;
  const ic = btn.querySelector('.ic'), lbl = btn.querySelector('.lbl');
  const icOld = ic && ic.innerHTML, lblOld = lbl && lbl.textContent;
  btn.classList.add('ok');
  if (ic) ic.innerHTML = I.check;
  if (lbl) lbl.textContent = 'Скопійовано';
  setTimeout(() => {
    btn.classList.remove('ok');
    if (ic) ic.innerHTML = icOld;
    if (lbl) lbl.textContent = lblOld;
  }, 1600);
}

/* ---------- Вибір вигляду ---------- */
function openSheet() {
  sheet.innerHTML = `
    <div class="bd" data-sh="close"></div>
    <div class="sh" role="dialog" aria-label="Вигляд застосунку">
      <div class="sh-g">
        <p class="sh-t">Вигляд застосунку</p>
        ${THEMES.map(t => `
          <button class="sh-o" data-theme-id="${t.id}">
            <div><strong>${t.name}</strong><span>${t.desc}</span></div>
            <span class="tick">${t.id === state.theme ? I.check : ''}</span>
          </button>`).join('')}
      </div>
      <button class="sh-c" data-sh="close">Скасувати</button>
    </div>`;
  sheet.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('open')));
}
function closeSheet() {
  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
}

/* ---------- Події ---------- */
app.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-key],[data-idx]');
  if (!t) return;
  if (t.dataset.key) return pressKey(t.dataset.key);
  if (t.dataset.idx !== undefined) {
    state.idx = Number(t.dataset.idx); store.set('idx', state.idx); return update();
  }
  if (t.dataset.act === 'themes') return openSheet();
  if (t.dataset.act === 'copy') return doCopy(t);
});

app.addEventListener('input', e => {
  if (e.target.matches('[data-sum]')) {
    const v = sanitize(e.target.value);
    if (v !== e.target.value) e.target.value = v;
    state.sum = v; fresh = false; update();
  }
});

app.addEventListener('change', e => {
  if (e.target.matches('[data-period]')) {
    state.idx = Number(e.target.value); store.set('idx', state.idx); update();
  }
});

app.addEventListener('focusin', e => {
  if (e.target.matches('[data-sum]')) setTimeout(() => { try { e.target.select(); } catch (_) {} }, 0);
});

sheet.addEventListener('click', e => {
  const o = e.target.closest('[data-theme-id]');
  if (o) {
    state.theme = o.dataset.themeId; store.set('theme', state.theme);
    closeSheet(); render(); return;
  }
  if (e.target.closest('[data-sh="close"]')) closeSheet();
});

// Клавіатура на великому екрані / зовнішня клавіатура в темі «Калькулятор»
document.addEventListener('keydown', e => {
  if (state.theme !== 'calc' || e.metaKey || e.ctrlKey) return;
  if (/^\d$/.test(e.key)) pressKey(e.key);
  else if (e.key === ',' || e.key === '.') pressKey(',');
  else if (e.key === 'Backspace') pressKey('back');
  else if (e.key === 'Escape') pressKey('clear');
});

render();

/* ---------- Офлайн ---------- */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
