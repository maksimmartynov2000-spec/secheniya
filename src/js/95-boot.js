// ===== Самообновление и запуск =====
// В начале index.html лежит метка сборки <meta name="app-build">, её ставит tools/stamp.py.
// При открытии, при возврате в приложение и раз в 10 минут скачиваем начало свежего index.html и сравниваем метки.
// Новая сборка: ученик ничем не занят — перезагружаемся сразу; строит сечение или открыто окно — плашка «Обновить».
// Построение сохраняется после каждого действия, поэтому обновление ничего не теряет.
// номер версии для людей (окно «Прогресс»): целое число, +1 в каждом PR, который меняет сайт
const VERSION = 8;
const BUILD = (document.querySelector('meta[name="app-build"]') || {}).content || '';
const UPD_ON = !!BUILD && BUILD !== 'dev' && /^https?:$/.test(location.protocol);
const UPD_KEY = KEY + 'upd';
let updNew = null, updAt = 0, updBusy = false, updGoing = false;

window.appBusy = () => !!UI.sheet || (UI.view === 'task' && UI.state === 'work' && !!UI.cons && (UI.cons.acts.length > 0 || UI.pick.length > 0 || UI.esel !== null));
function isBusy() {
  const a = document.activeElement;
  if (a && (a.matches('input, textarea, select') || a.isContentEditable)) return true;
  try { return !!window.appBusy(); } catch (e) { return false; }
}
const updGet = () => { try { return JSON.parse(sessionStorage.getItem(UPD_KEY) || 'null'); } catch (e) { return null; } };
const updPut = (v) => { try { if (v) sessionStorage.setItem(UPD_KEY, JSON.stringify(v)); else sessionStorage.removeItem(UPD_KEY); } catch (e) { /* нет хранилища */ } };

async function updCheck(force) {
  if (!UPD_ON || updBusy || updGoing || (!force && Date.now() - updAt < 60000) || navigator.onLine === false) return null;
  updBusy = true;
  updAt = Date.now();
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const tm = setTimeout(() => ctl && ctl.abort(), 9000);
  let found = null;
  try {
    // ?upd=время — мимо кэша браузера, GitHub Pages и service worker
    const r = await fetch(location.pathname + '?upd=' + Date.now(), { cache: 'no-store', headers: { Range: 'bytes=0-4095' }, signal: ctl ? ctl.signal : undefined });
    let txt = '';
    if (r.body && r.body.getReader && typeof TextDecoder === 'function') {
      const rd = r.body.getReader(), dec = new TextDecoder();
      while (txt.length < 16384) {
        const x = await rd.read();
        if (x.done) break;
        txt += dec.decode(x.value, { stream: true });
        if (/name="app-build" content="[^"]*"/.test(txt)) break;
      }
      try { rd.cancel(); } catch (e) { /* уже закрыт */ }
    } else txt = (await r.text()).slice(0, 16384);
    const m = (r.ok || r.status === 206) && txt.match(/name="app-build" content="([^"]+)"/);
    if (m && m[1] !== BUILD && m[1] !== 'dev') { found = updNew = m[1]; updTick(); }
  } catch (e) { /* нет связи — проверим в следующий раз */ }
  clearTimeout(tm);
  updBusy = false;
  return found;
}
function updTick() {
  if (!updNew || updGoing) return;
  const tried = updGet();
  // защита от петли: если уже дважды за 10 минут пытались обновиться до этой сборки — только плашка
  const looping = tried && tried.to === updNew && tried.n >= 2 && Date.now() - tried.at < 600000;
  if (isBusy() || looping) updBar(true); else updGo();
}
function updGo() {
  if (!updNew || updGoing) return;
  updGoing = true;
  saveUI();
  const tried = updGet();
  updPut({ to: updNew, at: Date.now(), n: tried && tried.to === updNew ? (tried.n || 0) + 1 : 1 });
  toast('Обновляю приложение…', 2000);
  setTimeout(() => location.replace(location.pathname + '?v=' + encodeURIComponent(updNew) + location.hash), 600);
}
function updBar(on) {
  let el = document.getElementById('updbar');
  if (!on) { if (el) el.remove(); return; }
  if (el) return;
  el = document.createElement('div');
  el.id = 'updbar';
  el.setAttribute('role', 'status');
  el.innerHTML = '<span><b>Вышла новая версия</b><small>Построение сохранится</small></span>'
    + '<button type="button" class="btn" data-upd="go">Обновить</button>'
    + '<button type="button" class="x" data-upd="x" aria-label="Позже">✕</button>';
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-upd]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.upd === 'go') updGo(); else { el.remove(); updNew = null; }
  });
  document.body.appendChild(el);
}

function restore() {
  const u = store.get('ui', null);
  if (!u) { show('home'); return; }
  UI.sec = SECTIONS.some((s) => s.id === u.sec) ? u.sec : null;
  UI.type = TYPE[u.type] ? u.type : null;
  UI.lesson = LESSONS.some((l) => l.id === u.lesson) ? u.lesson : null;
  UI.mix = !!u.mix && u.view === 'task' && !!mixGet();
  if (u.view === 'task' && UI.type) {
    const c = store.get('cur', null);
    if (c && c.type === UI.type && loadCur()) show('task', { restore: true });
    else if (UI.mix) mixGo();
    else show('task');
    return;
  }
  if (u.view === 'sec' && UI.sec) show('sec');
  else if (u.view === 'learn') show('learn');
  else if (u.view === 'mix') show('mix');
  else if (u.view === 'lesson' && UI.lesson) show('lesson');
  else show('home');
}

// ---------- заставка ----------
// Показывается при каждом запуске (она есть в разметке, ещё до скрипта). Держится 10 секунд от начала загрузки страницы
// и до тех пор, пока не загрузилось всё: значки, первый экран. Потом плавно исчезает. После загрузки и не раньше 5-й секунды
// внизу появляется «Коснитесь, чтобы начать»: касание сразу открывает приложение (раньше касание ничего не делает).
// Построив сечение, фигура плавно поворачивается: в середине поворота сечение видно «с ребра» — одной линией (splashTurn).
// Сцена — одна из SPLASH (27-splash.js), случайная, но не та же, что в прошлый раз (номер — в sec:splash).
// Для проверок: ?scene=1…9 — нужная сцена, ?splash=0 (или window.__noSplash до запуска) — без заставки.
const SP_Q = new URLSearchParams(location.search);
let splashT = 10;
function splashPick() {
  const forced = +(SP_Q.get('scene') || 0);
  if (forced >= 1 && forced <= SPLASH.length) return forced - 1;
  const last = store.get('splash', -1);
  let i = Math.floor(Math.random() * (SPLASH.length - 1));
  if (i >= last && last >= 0) i++;
  store.set('splash', i);
  return i;
}
// раскладка и анимация построения (Web Animations). При «уменьшении движения» — сразу последний кадр.
function splashRun(sc) {
  const svg = document.getElementById('spEx');
  if (!svg || svg.childNodes.length) return;
  svg.dataset.scene = sc.name;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || typeof svg.animate !== 'function';
  const G = splashGeom(sc), fig = G.fig;
  const vw = sc.view || fig.def.view, view = viewOf(vw.yaw, vw.pitch), cv = view.c;
  // вписать фигуру и все точки сцены: ширина рисунка 340, высота — по фигуре (без пустых полос), с полями под подписи
  const all = Object.values(G.F).map((F) => view.p(F));
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min(296 / (x1 - x0), 290 / (y1 - y0));
  const vbH = Math.round(Math.max(230, Math.min(340, k * (y1 - y0) + 48)));
  svg.setAttribute('viewBox', `0 0 340 ${vbH}`);
  if (svg.parentNode) svg.parentNode.style.setProperty('--sp-ar', (340 / vbH).toFixed(3));
  const ox = 170 - k * (x0 + x1) / 2, oy = vbH / 2 - k * (y0 + y1) / 2;
  const pr = (F) => { const p = view.p(F); return [ox + k * p[0], oy + k * p[1]]; };
  const f1 = (x) => x.toFixed(1);
  const layer = (cls) => { const e = document.createElementNS(NS, 'g'); if (cls) e.setAttribute('class', cls); svg.appendChild(e); return e; };
  const mk = (par, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); par.appendChild(e); return e; };
  const Lfill = layer(), Ledge = layer(), Lline = layer(), Lside = layer(), Lpt = layer(), Llab = layer();
  const segs = []; // экранные отрезки — чтобы подписи их не задевали
  // куски отрезка: видимые и невидимые (за фигурой)
  const pieces = (A, B) => visPieces(fig, A, B, cv).filter(([a, b]) => b - a > 1e-4).map(([a, b, v]) => {
    const p = pr(fadd(A, fmul(fsub(B, A), a))), q = pr(fadd(A, fmul(fsub(B, A), b)));
    segs.push([p, q]);
    return { p, q, v };
  });
  fig.E.forEach((e) => pieces(fig.V[e.a].F, fig.V[e.b].F).forEach((c) => mk(Ledge, 'line', { class: 'ed' + (c.v ? '' : ' hid'), x1: f1(c.p[0]), y1: f1(c.p[1]), x2: f1(c.q[0]), y2: f1(c.q[1]) })));
  // сечение: заливка и красные стороны
  const poly = G.poly.map((n) => G.F[n]);
  const fill = mk(Lfill, 'polygon', { class: 'fill', points: poly.map((F) => pr(F).map(f1).join(',')).join(' ') });
  const sideEls = [];
  poly.forEach((F, i) => pieces(F, poly[(i + 1) % poly.length]).forEach((c) => sideEls.push(mk(Lside, 'line', { class: 'side' + (c.v ? '' : ' hid'), x1: f1(c.p[0]), y1: f1(c.p[1]), x2: f1(c.q[0]), y2: f1(c.q[1]) }))));
  // шаги построения и время: сначала фигура и точки условия, потом шаги, в конце — сечение, название и подпись
  const T = sc.T, t0 = 1.7, t1 = T - 3.5;
  let cur = 0;
  const plan = sc.ops.map((op) => {
    if (op[0] === 'p') { const at = cur; cur += 0.35; return { op, at, dur: 0.45 }; }
    const dur = op[0] === 'a' ? 1.1 : 0.9, at = cur + 0.15;
    cur = at + dur + 0.1;
    return { op, at, dur };
  });
  const sk = Math.min(1.6, (t1 - t0) / cur);
  plan.forEach((x) => { x.at = t0 + x.at * sk; x.dur *= sk; });
  const lines = [], dots = [];
  const ptCls = (n) => (G.given.some((g) => g.name === n) ? 'g' : '');
  for (const x of plan) {
    const op = x.op;
    if (op[0] === 'p') { dots.push({ n: op[1], cls: op[2], at: x.at }); continue; }
    let a = op[1], b = op[2], cls = op[3];
    if (op[0] === 'e') { // продолжение ребра: от ближнего к новой точке конца
      const da = flen(fsub(G.F[op[1]], G.F[op[3]])), db = flen(fsub(G.F[op[2]], G.F[op[3]]));
      a = da < db ? op[1] : op[2]; b = op[3]; cls = op[4];
    }
    const ps = pieces(G.F[a], G.F[b]);
    const tot = ps.reduce((s, c) => s + Math.hypot(c.q[0] - c.p[0], c.q[1] - c.p[1]), 0);
    let acc = 0;
    ps.forEach((c) => {
      const len = Math.hypot(c.q[0] - c.p[0], c.q[1] - c.p[1]);
      const el = mk(Lline, 'path', { class: ('ln ' + cls + (c.v ? '' : ' hid')).trim(), d: `M${f1(c.p[0])} ${f1(c.p[1])} L${f1(c.q[0])} ${f1(c.q[1])}` });
      lines.push({ el, len, at: x.at + x.dur * acc / tot, dur: x.dur * len / tot, op: c.v ? 1 : 0.42, one: ps.length === 1 });
      acc += len;
    });
    if (op[0] !== 'l') { // наконечник — по направлению прямой, в новой точке
      const P = pr(G.F[a]), Q = pr(G.F[b]), ang = Math.atan2(Q[1] - P[1], Q[0] - P[0]), L = 10, sp = 0.48;
      const e = (s) => `${f1(Q[0] - L * Math.cos(ang + s))} ${f1(Q[1] - L * Math.sin(ang + s))}`;
      const last = ps[ps.length - 1];
      const el = mk(Lline, 'path', { class: ('ln ' + cls + (last && !last.v ? ' hid' : '')).trim(), d: `M${e(-sp)} L${f1(Q[0])} ${f1(Q[1])} L${e(sp)}` });
      lines.push({ el, len: 2 * L, at: x.at + x.dur, dur: 0.3, op: last && !last.v ? 0.42 : 1, one: true });
      segs.push([[Q[0] - L * Math.cos(ang - sp), Q[1] - L * Math.sin(ang - sp)], Q], [[Q[0] - L * Math.cos(ang + sp), Q[1] - L * Math.sin(ang + sp)], Q]);
    }
  }
  // точки и подписи: подпись — в сторону от фигуры, где меньше всего мешают точки и линии
  const cen = pr(fig.cf);
  const PT = [];
  fig.V.forEach((v) => PT.push({ n: v.id, s: pr(v.F), cls: 'v', at: 0.2 }));
  G.given.forEach((g, i) => PT.push({ n: g.name, s: pr(G.F[g.name]), cls: 'g', at: 0.8 + 0.25 * i }));
  dots.forEach((d) => PT.push({ n: d.n, s: pr(G.F[d.n]), cls: d.cls, at: d.at }));
  // зазор от прямоугольника подписи (центр c, полуразмеры hw, hh) до точки и до отрезка
  const rp = (c, hw, hh, P) => Math.hypot(Math.max(Math.abs(P[0] - c[0]) - hw, 0), Math.max(Math.abs(P[1] - c[1]) - hh, 0));
  const rs = (c, hw, hh, A, B) => {
    const n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 3));
    let m = Infinity;
    for (let i = 0; i <= n; i++) m = Math.min(m, rp(c, hw, hh, [A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n]));
    return m;
  };
  const placed = []; // [центр, hw, hh]
  const ptEls = [];
  for (const p of PT) {
    const big = p.cls !== 'v', name = nm(p.n), hw = ((big ? 11 : 9) * [...name].length) / 2 + 1, hh = big ? 7.5 : 6.5;
    const ow = [p.s[0] - cen[0], p.s[1] - cen[1]], ol = Math.hypot(ow[0], ow[1]) || 1;
    let best = null;
    for (let q = 0; q < 16; q++) for (const gap of [4, 8, 12]) {
      const a = (q / 16) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      // центр подписи — так, чтобы прямоугольник отстоял от своей точки на gap
      const t = Math.min((hw + gap) / (Math.abs(ca) || 1e-9), (hh + gap) / (Math.abs(sa) || 1e-9));
      const L = [p.s[0] + ca * t, p.s[1] + sa * t];
      let m = 14;
      for (const o of PT) m = Math.min(m, rp(L, hw, hh, o.s) - (o === p ? 0 : big || o.cls !== 'v' ? 5 : 3));
      for (const b of placed) m = Math.min(m, Math.hypot(Math.max(Math.abs(b[0][0] - L[0]) - b[1] - hw, 0), Math.max(Math.abs(b[0][1] - L[1]) - b[2] - hh, 0)) - 2);
      for (const [A, B] of segs) m = Math.min(m, rs(L, hw, hh, A, B) - 1.5);
      const sc2 = m + 2.5 * ((ca * ow[0] + sa * ow[1]) / ol) - (gap - 4) * 0.4;
      if (!best || sc2 > best.sc) best = { sc: sc2, L };
    }
    placed.push([best.L, hw, hh]);
    const c = mk(Lpt, 'circle', { class: 'pt ' + p.cls, cx: f1(p.s[0]), cy: f1(p.s[1]), r: big ? 4.6 : 2.6 });
    const t = mk(Llab, 'text', { class: p.cls === 'v' ? '' : p.cls, x: f1(best.L[0]), y: f1(best.L[1]) });
    t.textContent = name;
    ptEls.push({ els: [c, t], at: p.at, v: p.cls === 'v' });
  }
  if (reduce) return;
  const S = (sec) => sec * 1000;
  const fade = (els, at, dur) => els.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: S(dur || 0.6), delay: S(at), easing: 'ease-out', fill: 'both' }));
  fade([Ledge], 0.1, 0.8);
  for (const p of ptEls) {
    if (p.v) { fade(p.els, p.at, 0.8); continue; }
    p.els[0].style.transformBox = 'fill-box'; p.els[0].style.transformOrigin = 'center';
    p.els[0].animate([{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1.35)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 520, delay: S(p.at), easing: 'ease-out', fill: 'both' });
    fade([p.els[1]], p.at + 0.1, 0.5);
  }
  for (const l of lines) {
    // штрих «рисует рука»: промежуток длиннее линии, иначе штрих нулевой длины с круглым концом виден точкой (Safari); до начала — совсем скрыт
    const L = l.len + 1;
    l.el.style.strokeDasharray = L + ' ' + (L + 20);
    l.el.style.opacity = '0';
    l.el.animate([{ strokeDashoffset: L, opacity: l.op }, { strokeDashoffset: 0, opacity: l.op }],
      { duration: S(Math.max(0.05, l.dur)), delay: S(l.at), easing: l.one ? 'cubic-bezier(.45,.05,.35,1)' : 'linear', fill: 'forwards' });
  }
  fade([fill].concat(sideEls), T - 3.4, 0.7); // сечение готово к 8-й секунде
  // линии построения и подписи гаснут, фигура с сечением поворачивается
  const way = splashTurn(sc, G);
  if (way) {
    const tr = [T - 2.2, T - 1.15, T - 1, T + 0.1], begin = performance.now();
    [Lline, Lpt, Llab].forEach((g) => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: S(tr[0] - 0.3), easing: 'ease-in', fill: 'forwards' }));
    const V = fig.V.map((v) => v.F), views = [];
    const ez = (x) => 0.5 - Math.cos(Math.PI * Math.max(0, Math.min(1, x))) / 2;
    const at = (t) => { // вид в момент t
      const a = ez((t - tr[0]) / (tr[1] - tr[0])), b = ez((t - tr[2]) / (tr[3] - tr[2])), mix = (k) => way[0][k] + (way[1][k] - way[0][k]) * a + (way[2][k] - way[1][k]) * b;
      return { e: a, w: viewOf(mix('yaw'), mix('pitch')) };
    };
    const box = (w) => { const q = V.map((F) => w.p(F)), x = q.map((p) => p[0]), y = q.map((p) => p[1]); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; };
    for (let t = tr[0]; t <= tr[3]; t += 0.05) views.push(box(at(t).w));
    const k1 = Math.min(...views.map((b) => Math.min(312 / (b[1] - b[0]), (vbH - 24) / (b[3] - b[2])))); // помещается при любом повороте
    const Lrot = layer();
    const frame = () => {
      if (splashGone || !svg.isConnected) return;
      const t = (performance.now() - begin) / 1000;
      if (t >= tr[0]) {
        const { e, w } = at(t), b = box(w), kk = Math.min(k + (k1 - k) * e, 324 / (b[1] - b[0]), (vbH - 12) / (b[3] - b[2]));
        // центр рисунка плавно переезжает в середину; за край не выходит ни в один момент
        const keep = (o, lo, hi, W) => Math.max(8 - kk * lo, Math.min(W - 8 - kk * hi, o));
        const o0 = keep(ox + (170 - kk * (b[0] + b[1]) / 2 - ox) * e, b[0], b[1], 340), o1 = keep(oy + (vbH / 2 - kk * (b[2] + b[3]) / 2 - oy) * e, b[2] - 1 / kk, b[3] + 1 / kk, vbH);
        const q = (F) => { const p = w.p(F); return [o0 + kk * p[0], o1 + kk * p[1]]; };
        const ln = (A, B, cls) => visPieces(fig, A, B, w.c).filter(([a, c]) => c - a > 1e-4).map(([a, c, v]) => {
          const p = q(fadd(A, fmul(fsub(B, A), a))), r = q(fadd(A, fmul(fsub(B, A), c)));
          return `<line class="${cls}${v ? '' : ' hid'}" x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(r[0])}" y2="${f1(r[1])}"/>`;
        }).join('');
        Lrot.innerHTML = `<polygon class="fill" points="${poly.map((F) => q(F).map(f1).join(',')).join(' ')}"/>` + fig.E.map((x) => ln(fig.V[x.a].F, fig.V[x.b].F, 'ed')).join('')
          + poly.map((F, i) => ln(F, poly[(i + 1) % poly.length], 'side')).join('') + poly.map((F) => { const p = q(F); return `<circle class="pt g" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${(2 + 1.4 * e).toFixed(1)}"/>`; }).join('');
        [Ledge, Lfill, Lside].forEach((g) => { g.style.display = 'none'; });
        svg.dataset.turn = t < tr[1] ? 'to' : t < tr[2] ? 'edge' : t < tr[3] ? 'open' : 'end';
      }
      if (t < tr[3] + 0.05) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  fade([document.getElementById('spTitle')], T - 2.3, 0.7);
  fade([document.getElementById('spSub')], T - 1.9, 0.7);
}
let splashGone = false;
const splashWaiters = [];
const afterSplash = (fn) => { if (splashGone) fn(); else splashWaiters.push(fn); };
function splashStart() {
  const el = document.getElementById('splash');
  if (!el) { splashGone = true; return; }
  if (SP_Q.get('splash') === '0' || window.__noSplash) { el.remove(); splashGone = true; return; }
  let sc = SPLASH[0];
  try { sc = SPLASH[splashPick()]; } catch (e) { /* нет хранилища — первая сцена */ }
  splashT = sc.T;
  const bar = document.getElementById('spBar');
  if (bar) bar.style.animationDuration = sc.T + 's';
  try { splashRun(sc); } catch (e) { /* без построения заставка всё равно работает */ }
  const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })));
  const icon = new Promise((r) => { const im = new Image(); im.onload = im.onerror = r; im.src = 'icon-192.png'; }); // значок — в кэш браузера
  const minTime = new Promise((r) => setTimeout(r, Math.max(0, splashT * 1000 - performance.now())));
  const finish = (tap) => {
    if (splashGone) return;
    splashGone = true;
    el.classList.add('loaded');
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => { el.classList.add('done'); setTimeout(() => el.remove(), reduce ? 0 : 500); }, reduce || tap === true ? 0 : 200);
    splashWaiters.splice(0).forEach((fn) => fn());
  };
  Promise.all([loaded, icon, minTime]).then(finish, finish);
  // пропуск: после загрузки и не раньше 5-й секунды; до этого касание ничего не делает
  const t5 = new Promise((r) => setTimeout(r, Math.max(0, 5000 - performance.now())));
  Promise.all([loaded, t5]).then(() => {
    if (splashGone) return;
    el.classList.add('cantap');
    el.addEventListener('click', () => finish(true));
  });
  setTimeout(finish, splashT * 1000 + 5000); // что бы ни случилось, заставка не останется навсегда
}

function boot() {
  applyTheme(store.get('theme', 'auto'));
  splashStart();
  $('#veil').addEventListener('click', closeSheet);
  restore();
  if (UPD_ON) {
    const was = updGet();
    if (was && was.to === BUILD) { updPut(null); afterSplash(() => setTimeout(() => toast('Приложение обновлено'), 300)); }
    if (/[?&]v=/.test(location.search) && history.replaceState) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* не страшно */ } }
    setTimeout(() => updCheck(true), 1500);
    setInterval(() => { if (document.visibilityState === 'visible') updCheck(); }, 600000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') updCheck(true); else saveUI(); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) updCheck(true); });
    window.addEventListener('online', () => updCheck(true));
  }
  if ('serviceWorker' in navigator && /^https:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* без офлайна */ }); });
  }
  if (saveFail) toast('Не получается сохранять прогресс: возможно, включён частный режим браузера', 6000);
}

// для проверок (tools/check.js)
window.__app = {
  get build() { return BUILD; }, VERSION, get on() { return UPD_ON; }, get found() { return updNew; }, check: () => updCheck(true), busy: isBusy,
  ui: UI, get stage() { return stage; }, splashGone: () => splashGone, SPLASH, prog, progCode, progParse, TYPES, LESSONS, genTask, buildTask, nextStep, show,
};
boot();
