// ===== Рисунок =====
// Параллельная проекция (как в учебнике): параллельные прямые остаются параллельными.
// Невидимые части линий — пунктиром: точка не видна, если между ней и зрителем есть тело фигуры
// (луч к зрителю проходит через внутренность выпуклого многогранника).

const SVGNS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function occluded(fig, p, c) {
  const eps = 1e-7 * fig.R;
  let t0 = eps, t1 = Infinity;
  for (const f of fig.F) {
    const den = fdot(f.nf, c), num = f.cf - fdot(f.nf, p);
    if (Math.abs(den) < 1e-12) { if (num < -eps) return false; continue; }
    const t = num / den;
    if (den > 0) { if (t < t1) t1 = t; } else if (t > t0) t0 = t;
  }
  return t1 - t0 > 1e-5 * fig.R;
}
// отрезок a→b → куски [s0, s1, видим ли]
function visPieces(fig, a, b, c) {
  const N = 28, at = (s) => fadd(a, fmul(fsub(b, a), s));
  const vis = (s) => !occluded(fig, at(s), c);
  const si = (i) => (i + 0.5) / N;
  const out = [];
  let start = 0, cur = vis(si(0));
  for (let i = 1; i < N; i++) {
    const v = vis(si(i));
    if (v === cur) continue;
    let lo = si(i - 1), hi = si(i);
    for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (vis(m) === cur) lo = m; else hi = m; }
    const x = (lo + hi) / 2;
    out.push([start, x, cur]);
    start = x;
    cur = v;
  }
  out.push([start, 1, cur]);
  return out;
}

// значок подсказки: две прямые и точка их пересечения
const HINT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18.5 21 6.5M4 6 20 19"/><circle cx="12.35" cy="12.25" r="3.1"/></svg>';

const ZOOM_MIN = 0.6, ZOOM_MAX = 4, ZOOM_STEP = 1.4;

const lessMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

class Stage {
  constructor(host, o) {
    this.host = host;
    this.o = o || {};
    host.classList.add('stage');
    host.innerHTML = '<svg class="pic" xmlns="' + SVGNS + '" role="img" aria-label="Рисунок"></svg>'
      + (this.o.static ? '' : '<button type="button" class="b3d" aria-pressed="false" title="Повернуть фигуру">3D</button>'
        + '<div class="bzoom"><button type="button" data-z="-1" aria-label="Уменьшить" title="Уменьшить">−</button><button type="button" data-z="1" aria-label="Увеличить" title="Увеличить">+</button></div>')
      + (this.o.hint ? `<button type="button" class="bhint" aria-pressed="${!!this.o.hint.on}" aria-label="Подсказка: точки пересечения ставятся сами" title="Подсказка: точки пересечения ставятся сами">${HINT_ICON}</button>` : '')
      + (this.o.static ? '' : '<p class="stip" aria-live="polite"></p>');
    this.svg = host.querySelector('svg');
    this.btn = host.querySelector('.b3d');
    this.free = false;
    if (this.btn) this.btn.addEventListener('click', () => this.set3D(!this.free));
    host.querySelectorAll('.bzoom button').forEach((b) => b.addEventListener('click', () => this.zoomBy(b.dataset.z === '1' ? ZOOM_STEP : 1 / ZOOM_STEP, [this.W / 2, (this.H + (this.o.static ? 0 : 56)) / 2])));
    this.hbtn = host.querySelector('.bhint');
    if (this.hbtn) this.hbtn.addEventListener('click', () => { const on = this.hbtn.getAttribute('aria-pressed') !== 'true'; this.setHint(on); this.o.hint.onToggle(on); });
    this.scene = null;
    this.W = 300; this.H = 300;
    // увеличение (и в 3D, и в обычном виде): экран = рисунок · zm + pan — двумя пальцами, колёсиком, жестом трекпада, кнопками «+» «−»
    this.zm = 1; this.pan = [0, 0];
    if (!this.o.static) this._bind();
    this.ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this.resize()) : null;
    if (this.ro) this.ro.observe(host);
    else window.addEventListener('resize', () => this.resize());
  }
  // кнопки «+» «−»: на пределе — неактивны
  _zb() {
    const b = this.host.querySelectorAll('.bzoom button');
    if (!b.length) return;
    b[0].disabled = this.zm <= ZOOM_MIN + 1e-9;
    b[1].disabled = this.zm >= ZOOM_MAX - 1e-9;
  }
  // короткая подпись под рисунком (как поворачивать и т. п.) — не закрывает чертёж и сама гаснет
  tip(text, ms) {
    const el = this.host.querySelector('.stip');
    if (!el) return;
    // узкий или низкий рисунок: под фигурой места нет — подпись закрыла бы буквы, показываем её вверху экрана
    if (this.W < 480 || this.H < 400) { toast(text, ms || 3200); return; }
    el.textContent = text;
    el.classList.add('on');
    clearTimeout(this.tipTm);
    this.tipTm = setTimeout(() => el.classList.remove('on'), ms || 3200);
  }
  // показать новое (fresh) плавно: линия «рисуется», точка появляется. Перерисовки (поворот, размер) показ не начинают заново
  play() { this.t0 = performance.now(); }
  setHint(on) { if (this.hbtn) this.hbtn.setAttribute('aria-pressed', String(on)); }
  destroy() { if (this.ro) this.ro.disconnect(); this.dead = true; }
  // fig, fit — точки (плавающие), которые должны поместиться в «учебном» виде; view — свой поворот (для картинок)
  setFig(fig, fit, view) {
    this.fig = fig;
    this.fitPts = fit;
    this.v0 = view || fig.def.view;
    this.yaw = this.v0.yaw; this.pitch = this.v0.pitch;
    this.view = viewOf(this.yaw, this.pitch);
    this.resize(true);
  }
  set3D(on, quiet) {
    this.free = on;
    if (this.btn) this.btn.setAttribute('aria-pressed', String(on));
    this.host.classList.toggle('free', on);
    const d = this.v0;
    if (quiet) { this.an = null; this.z = on ? 1 : 0; if (!on) { this.yaw = d.yaw; this.pitch = d.pitch; this.view = viewOf(this.yaw, this.pitch); this.zm = 1; this.pan = [0, 0]; } this.draw(); }
    else if (on) this.anim(d.yaw + 0.55, d.pitch + 0.12, 1);
    else this.anim(d.yaw, d.pitch, 0);
    if (this.o.on3D && !quiet) this.o.on3D(on);
  }
  // вернуть поворот и увеличение после обновления (данные могли сохраниться в прежней версии — непонятное пропускаем)
  setView(v) {
    const num = (x) => Number.isFinite(x);
    if (![v.yaw, v.pitch, v.zm].every(num) || !Array.isArray(v.pan) || !v.pan.every(num) || v.pan.length !== 2) return;
    this.set3D(!!v.on, true);
    if (v.on) { this.yaw = v.yaw; this.pitch = Math.max(-1.45, Math.min(1.45, v.pitch)); this.view = viewOf(this.yaw, this.pitch); }
    if (v.W === this.W && v.H === this.H) { this.zm = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v.zm)); this.pan = v.pan.slice(); }
    this.draw();
  }
  // в режиме 3D масштаб плавно меняется на «шар»: фигура со всеми точками помещается при любом повороте.
  // Поворот всегда доходит до конца: если ученик в это время увеличивает или поворачивает сам, анимация уступает только это (zoom, turn)
  anim(y1, p1, z1) {
    const y0 = this.yaw, p0 = this.pitch, z0 = this.z || 0, t0 = performance.now(), T = 420;
    // выход из 3D — увеличение возвращается к обычному
    const m0 = this.zm, q0 = this.pan.slice();
    const an = { zoom: !z1, turn: true }, reduce = lessMotion();
    this.an = an;
    const tick = (now) => {
      if (this.an !== an || this.dead) return;
      const k = reduce ? 1 : Math.max(0, Math.min(1, (now - t0) / T)), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      if (an.turn) { this.yaw = y0 + (y1 - y0) * e; this.pitch = p0 + (p1 - p0) * e; this.view = viewOf(this.yaw, this.pitch); }
      this.z = z0 + (z1 - z0) * e;
      if (an.zoom) { this.zm = m0 + (1 - m0) * e; this.pan = [q0[0] * (1 - e), q0[1] * (1 - e)]; }
      if (k >= 1) this.an = null;
      this.draw();
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  // рисунок сейчас движется сам: поворот в 3D, смена размера, появление нового
  moving() { return !!this.an || !!this.gl || performance.now() - (this.t0 || -1e9) < 1100; }
  // вид, который надо запомнить: если 3D как раз закрывается — уже обычный
  viewState() {
    const out = this.an && !this.free && this.an.zoom;
    return { on: this.free, yaw: this.yaw, pitch: this.pitch, zm: out ? 1 : this.zm, pan: out ? [0, 0] : this.pan, W: this.W, H: this.H };
  }
  // высота рисунка изменилась (панель под ним стала выше или ниже): фигура переезжает на новое место плавно.
  // Нажатия считаются по тому, что нарисовано (hits, lsegs), поэтому попадают в точки и во время движения
  glide(was, top) {
    const to = { k0: this.k0, k1: this.k1, off0: this.off0, off1: this.off1 };
    const dy = (was.H - this.H) / 2 + (was.top - top) / this.zm; // чтобы первый кадр совпал с тем, что было на экране
    const from = { k0: was.k0, k1: was.k1, off0: [was.off0[0], was.off0[1] + dy], off1: [was.off1[0], was.off1[1] + dy] };
    const gl = {}, t0 = performance.now(), T = 260, mix = (a, b, e) => a + (b - a) * e;
    this.gl = gl;
    this.host.classList.toggle('gl', this.zm === 1);
    const put = (e) => {
      this.k0 = mix(from.k0, to.k0, e); this.k1 = mix(from.k1, to.k1, e);
      this.off0 = [0, 1].map((i) => mix(from.off0[i], to.off0[i], e)); this.off1 = [0, 1].map((i) => mix(from.off1[i], to.off1[i], e));
    };
    const tick = (now) => {
      if (this.gl !== gl || this.dead) return;
      const k = Math.max(0, Math.min(1, (now - t0) / T));
      put(1 - Math.pow(1 - k, 3));
      if (k >= 1) this.glideEnd();
      this.draw();
      if (k < 1) requestAnimationFrame(tick);
    };
    put(0);
    requestAnimationFrame(tick);
  }
  glideEnd() { this.gl = null; this.host.classList.remove('gl'); }
  resize(force) {
    const r = this.host.getBoundingClientRect();
    const W = Math.max(120, Math.round(r.width)), H = Math.max(120, Math.round(r.height));
    if (!force && W === this.W && H === this.H) return;
    const was = this.o.glide && !force && this.off && W === this.W && !lessMotion() ? { top: this.top, H: this.H, k0: this.k0, k1: this.k1, off0: this.off0, off1: this.off1 } : null;
    if (!this.fig) { this.W = W; this.H = H; return; }
    // масштаб — по «учебному» виду: фигура и все точки решения помещаются с полями
    const v0 = viewOf(this.v0.yaw, this.v0.pitch);
    const ps = this.fitPts.map((F) => v0.p(F));
    const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = this.o.static ? 10 : Math.max(28, Math.min(46, Math.min(W, H) * 0.07));
    let top = this.o.static ? 10 : H >= 400 ? 72 : 62; // сверху — место под кнопки и под палец рядом с ними
    // низкий рисунок (маленький телефон, телефон боком): если фигура проходит между кнопками, поднимаем её и рисуем крупнее
    if (!this.o.static && H < 340) {
      const t2 = 22, k = Math.min((W - 2 * pad) / Math.max(1e-6, x1 - x0), (H - t2 - pad) / Math.max(1e-6, y1 - y0));
      const free = ps.every((p) => {
        const x = W / 2 + (p[0] - (x0 + x1) / 2) * k, y = (H + t2 - pad) / 2 + (p[1] - (y0 + y1) / 2) * k;
        return y > 78 || (x > 130 && x < W - 160);
      });
      if (free) top = t2;
    }
    // узкий экран: высота рисунка — по фигуре, чтобы под ней не оставалось пустоты
    if (this.o.autoH) {
      const narrow = !(window.matchMedia && matchMedia('(min-width: 640px) and (min-aspect-ratio: 5/4)').matches);
      if (narrow) {
        const kw = (W - 2 * pad) / Math.max(1e-6, x1 - x0);
        const want = Math.round(Math.max(260, Math.min(window.innerHeight * 0.62, (y1 - y0) * kw + top + pad + 8)));
        if (Math.abs(want - H) > 2) { this.host.style.height = want + 'px'; if (!this.ro) this.resize(true); return; }
      } else if (this.host.style.height) { this.host.style.height = ''; if (!this.ro) this.resize(true); return; }
    }
    this.W = W; this.H = H;
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.svg.setAttribute('width', W);
    this.svg.setAttribute('height', H);
    this.k0 = Math.min((W - 2 * pad) / Math.max(1e-6, x1 - x0), (H - top - pad) / Math.max(1e-6, y1 - y0));
    const c = v0.p(this.fig.cf);
    this.off0 = [(c[0] - (x0 + x1) / 2) * this.k0, (c[1] - (y0 + y1) / 2) * this.k0 + (top - pad) / 2];
    const rho = Math.max(...this.fitPts.map((F) => flen(fsub(F, this.fig.cf))));
    this.k1 = Math.min(this.k0, Math.min(W - 2 * pad, H - top - pad) / (2 * rho));
    this.off1 = [0, (top - pad) / 2];
    this.off = true;
    this.glideEnd();
    if (was) this.glide(was, r.top);
    this.top = r.top;
    this.draw();
  }
  scr(F) {
    const p = this.view.p(F), c = this.view.p(this.fig.cf), z = this.z || 0;
    const k = this.k0 + (this.k1 - this.k0) * z;
    const ox = this.off0[0] + (this.off1[0] - this.off0[0]) * z, oy = this.off0[1] + (this.off1[1] - this.off0[1]) * z;
    const zm = this.zm || 1;
    return [(this.W / 2 + ox + (p[0] - c[0]) * k) * zm + this.pan[0], (this.H / 2 + oy + (p[1] - c[1]) * k) * zm + this.pan[1]];
  }
  // увеличить в f раз вокруг экранной точки at; центр фигуры не уходит за край рисунка
  zoomBy(f, at) {
    const z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, this.zm * f));
    this.zoomTo(z, at, at);
  }
  // увеличение z; точка рисунка, которая была под from, оказывается под to
  zoomTo(z, from, to, zm0, pan0) {
    zm0 = zm0 || this.zm; pan0 = pan0 || this.pan;
    z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
    if (this.an) this.an.zoom = false;
    if (Math.abs(z - 1) < 0.03 && Math.abs(zm0 - 1) >= 0.03) z = 1; // к обычному масштабу «прилипает»
    const b = [(from[0] - pan0[0]) / zm0, (from[1] - pan0[1]) / zm0];
    this.zm = z;
    this.pan = [to[0] - b[0] * z, to[1] - b[1] * z];
    const c = this.scr(this.fig.cf);
    const cx = Math.max(0, Math.min(this.W, c[0])), cy = Math.max(0, Math.min(this.H, c[1]));
    this.pan[0] += cx - c[0]; this.pan[1] += cy - c[1];
    this._zb();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => this.draw());
  }
  setScene(fn) { this.sceneFn = fn; this.draw(); }

  draw() {
    if (!this.fig || !this.sceneFn || this.dead || !this.off) return;
    const sc = this.sceneFn();
    this.scene = sc;
    this.svg.classList.toggle('fin', !!sc.fin);
    const fig = this.fig, c = this.view.c;
    const out = [];
    const f1 = (x) => x.toFixed(1);
    this._zb();
    const age = performance.now() - (this.t0 || -1e9), fresh = age < 1100;
    if (fresh) this.svg.style.setProperty('--age', `-${Math.round(age)}ms`);
    // грани в режиме 3D — лёгкая заливка видимых
    if (this.free) {
      fig.F.forEach((f) => {
        const k = fdot(f.nf, c);
        if (k <= 0) return;
        const d = f.vs.map((i) => this.scr(fig.V[i].F)).map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ');
        out.push(`<polygon class="face" points="${d}" style="opacity:${(0.05 + 0.13 * (1 - k)).toFixed(3)}"/>`);
      });
    }
    if (sc.cond && sc.cond.length > 2) {
      const d = sc.cond.map((F) => this.scr(F)).map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ');
      out.push(`<polygon class="cndfill" points="${d}"/>`);
    }
    if (sc.fill) {
      const d = sc.fill.map((F) => this.scr(F)).map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ');
      out.push(`<polygon class="secfill${sc.fresh && fresh ? ' fresh' : ''}" points="${d}"/>`);
    }
    const segs2 = [];
    this.lsegs = [];
    for (const s of sc.segs) {
      const pieces = visPieces(fig, s.a, s.b, c);
      const A = this.scr(s.a), B = this.scr(s.b);
      segs2.push([A, B]);
      if (s.line !== undefined) this.lsegs.push({ li: s.line, A, B });
      if (s.hit) out.push(`<line class="hit" x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}"/>`);
      for (const [s0, s1, v] of pieces) {
        if (s1 - s0 < 1e-4) continue;
        const fr = s.fresh && fresh ? ' fresh' : '';
        const p = [A[0] + (B[0] - A[0]) * s0, A[1] + (B[1] - A[1]) * s0], q = [A[0] + (B[0] - A[0]) * s1, A[1] + (B[1] - A[1]) * s1];
        out.push(`<line class="${s.cls}${v ? '' : ' hid'}${fr}"${fr && v ? ' pathLength="1"' : ''} x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"/>`);
      }
    }
    if (sc.path && sc.path.length > 1) {
      const d = sc.path.map((F) => this.scr(F)).map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ');
      out.push(`<polyline class="pick" points="${d}"/>`);
    }
    // точки и подписи
    const P = sc.pts.map((p) => Object.assign({ s: this.scr(p.F) }, p));
    this.hits = P.filter((p) => p.id !== undefined).map((p) => ({ id: p.id, s: p.s }));
    const cen = this.scr(fig.cf);
    const placed = [];
    const lab = [];
    const order = P.map((p, i) => i).sort((i, j) => (P[i].kind === 'v' ? 0 : 1) - (P[j].kind === 'v' ? 0 : 1));
    for (const i of order) {
      const p = P[i];
      if (p.sel) out.push(`<circle class="sel" cx="${f1(p.s[0])}" cy="${f1(p.s[1])}" r="12"/>`);
      if (p.hl) out.push(`<circle class="halo" cx="${f1(p.s[0])}" cy="${f1(p.s[1])}" r="11"/>`);
      const ow = [p.s[0] - cen[0], p.s[1] - cen[1]], ol = Math.hypot(ow[0], ow[1]) || 1;
      let best = null;
      const w = 9 * [...p.name].length + 4;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2, rr = p.hl || p.sel ? 22 : 17;
        const L = [p.s[0] + Math.cos(a) * (rr + w / 2 - 6), p.s[1] + Math.sin(a) * rr];
        let m = 60;
        for (const q of P) if (q !== p) m = Math.min(m, Math.hypot(q.s[0] - L[0], q.s[1] - L[1]) - 4);
        for (const b of placed) m = Math.min(m, Math.hypot(b[0] - L[0], (b[1] - L[1]) * 1.6) - (b[2] + w) / 2.4);
        for (const [A, B] of segs2) m = Math.min(m, seg2(L, A, B) - 3);
        // подпись целиком в рамке рисунка: A₁ и C₁ у края не обрезаются
        if (L[0] - w / 2 < 3 || L[0] + w / 2 > this.W - 3 || L[1] < 14 || L[1] > this.H - 11) m -= 60;
        const score = m + 4 * ((Math.cos(a) * ow[0] + Math.sin(a) * ow[1]) / ol);
        if (!best || score > best.score) best = { score, L };
      }
      placed.push([best.L[0], best.L[1], w]);
      if (p.name) lab.push(`<text class="lb ${p.kind}${p.hl ? ' hl' : ''}" x="${f1(best.L[0])}" y="${f1(best.L[1])}">${esc(p.name)}</text>`);
      out.push(`<circle class="pt ${p.kind}${p.hl ? ' hl' : ''}${p.fresh && fresh ? ' fresh' : ''}" cx="${f1(p.s[0])}" cy="${f1(p.s[1])}" r="${p.kind === 'v' ? 3.2 : 5.2}"/>`);
    }
    // номера вершин при отметке: рядом со своей точкой, на свободном месте — не на буквах, точках и друг на друге
    const nums = [];
    for (const p of P) {
      if (!p.num) continue;
      const nw = 5 + 4.5 * (p.num.length - 1);
      let best = null;
      for (const rr of [18, 24, 30]) {
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2, L = [p.s[0] + Math.cos(a) * rr, p.s[1] + Math.sin(a) * rr];
          let m = -(rr - 18) * 0.8 - 3 * Math.sin(a); // ближе и сверху — лучше
          for (const b of placed) if (Math.abs(b[0] - L[0]) < b[2] / 2 + nw && Math.abs(b[1] - L[1]) < 16) m -= 100;
          for (const b of nums) if (Math.abs(b[0] - L[0]) < b[2] + nw + 2 && Math.abs(b[1] - L[1]) < 15) m -= 100;
          for (const q of P) if (q !== p) m -= 4 * Math.max(0, (q.hl ? 20 : 13) - Math.hypot(q.s[0] - L[0], q.s[1] - L[1]));
          for (const [A, B] of segs2) m -= 1.2 * Math.max(0, 8 - seg2(L, A, B));
          if (L[0] < 9 || L[0] > this.W - 9 || L[1] < 11 || L[1] > this.H - 11) m -= 200;
          if (!best || m > best.m) best = { m, L };
        }
      }
      nums.push([best.L[0], best.L[1], nw]);
      lab.push(`<text class="num" x="${f1(best.L[0])}" y="${f1(best.L[1])}">${p.num}</text>`);
    }
    this.svg.innerHTML = out.join('') + lab.join('');
  }

  _bind() {
    let st = null, pinch = null;
    const ptrs = new Map();
    const pos = (e) => { const r = this.svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const two = () => { const [a, b] = [...ptrs.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
    this.svg.addEventListener('pointerdown', (e) => {
      ptrs.set(e.pointerId, pos(e));
      try { this.svg.setPointerCapture(e.pointerId); } catch (x) { /* ничего */ }
      // второй палец — увеличение и сдвиг; до конца жеста нажатий и поворота нет
      if (ptrs.size === 2) {
        const t = two();
        pinch = { d0: Math.max(10, t.d), m0: t.m, zm0: this.zm, pan0: this.pan.slice() };
        if (st) st.moved = true;
        return;
      }
      if (st || pinch) return;
      st = { id: e.pointerId, p: pos(e), y: this.yaw, pi: this.pitch, moved: false, pan0: this.pan.slice() };
    });
    this.svg.addEventListener('pointermove', (e) => {
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, pos(e));
      if (pinch) {
        if (ptrs.size < 2) return;
        const t = two();
        this.zoomTo(pinch.zm0 * t.d / pinch.d0, pinch.m0, t.m, pinch.zm0, pinch.pan0);
        return;
      }
      if (!st || e.pointerId !== st.id) return;
      const p = pos(e), dx = p[0] - st.p[0], dy = p[1] - st.p[1];
      if (!st.moved && Math.hypot(dx, dy) > 8) st.moved = true;
      if (st.moved && this.free && this.an && this.an.turn) { this.an.turn = false; st.p = p; st.y = this.yaw; st.pi = this.pitch; return; } // дальше поворачивает палец
      // без 3D увеличенный рисунок двигается одним пальцем
      if (st.moved && !this.free && !this.an && this.zm !== 1) this.zoomTo(this.zm, st.p, p, this.zm, st.pan0);
      if (st.moved && this.free) {
        this.yaw = st.y - dx * 0.009;
        this.pitch = Math.max(-1.45, Math.min(1.45, st.pi + dy * 0.009));
        this.view = viewOf(this.yaw, this.pitch);
        cancelAnimationFrame(this.raf);
        this.raf = requestAnimationFrame(() => this.draw());
      }
    });
    const up = (e) => {
      ptrs.delete(e.pointerId);
      if (pinch) { if (!ptrs.size) { pinch = null; st = null; } return; }
      if (!st || e.pointerId !== st.id) return;
      const s0 = st;
      st = null;
      if (s0.moved) { if (!this.free && this.zm === 1 && this.o.onDragHint) this.o.onDragHint(); return; }
      if (e.type === 'pointercancel') return;
      this.tapAt(pos(e));
    };
    this.svg.addEventListener('pointerup', up);
    this.svg.addEventListener('pointercancel', up);
    // колёсико мыши и жест трекпада (приходит как wheel с ctrlKey) — увеличение
    this.svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      const k = e.ctrlKey ? 0.01 : 0.0018, dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      this.zoomBy(Math.exp(-dy * k), pos(e));
    }, { passive: false });
    // Safari: свой жест увеличения страницы над рисунком не нужен
    this.host.addEventListener('gesturestart', (e) => e.preventDefault());
  }
  tapAt(p) {
    if (this.o.onSeg && this.scene && this.scene.seg) { // «Найдите ошибку»: нажимают на сторону, а не на точку
      let bs = null, d0 = 34;
      for (const x of this.lsegs) { const d = seg2(p, x.A, x.B); if (d < d0) { d0 = d; bs = x.li; } }
      this.o.onSeg(bs);
      return;
    }
    if (!this.o.onTap || !this.hits) return;
    let best = null, bd = 30;
    for (const h of this.hits) { const d = Math.hypot(h.s[0] - p[0], h.s[1] - p[1]); if (d < bd) { bd = d; best = h; } }
    const x = this.o.onCross ? this.crossAt(p) : null;
    // пересечение прямых совсем рядом с точкой: если палец заметно ближе к нему и там правда есть что отметить — это оно
    if (best && !(x && bd > 12 && Math.hypot(x[2][0] - p[0], x[2][1] - p[1]) < bd / 2 && this.o.canCross && this.o.canCross(x[0], x[1]))) { this.o.onTap(best.id); return; }
    if (x) this.o.onCross(x[0], x[1]);
    else this.o.onTap(null);
  }
  // пересечение двух прямых рисунка рядом с точкой нажатия → [прямая, прямая] или null
  crossAt(p, R) {
    R = R || 26;
    const S = this.lsegs || [];
    let best = null, bd = R;
    for (let i = 0; i < S.length; i++) {
      for (let j = i + 1; j < S.length; j++) {
        const a = S[i], b = S[j];
        if (a.li === b.li) continue;
        const r = [a.B[0] - a.A[0], a.B[1] - a.A[1]], q = [b.B[0] - b.A[0], b.B[1] - b.A[1]];
        const den = r[0] * q[1] - r[1] * q[0];
        if (Math.abs(den) < 1e-6 * Math.hypot(...r) * Math.hypot(...q)) continue;
        const w = [b.A[0] - a.A[0], b.A[1] - a.A[1]];
        const s = (w[0] * q[1] - w[1] * q[0]) / den, u = (w[0] * r[1] - w[1] * r[0]) / den;
        if (s < -0.002 || s > 1.002 || u < -0.002 || u > 1.002) continue;
        const X = [a.A[0] + r[0] * s, a.A[1] + r[1] * s];
        const d = Math.hypot(X[0] - p[0], X[1] - p[1]);
        if (d < bd) { bd = d; best = [Math.min(a.li, b.li), Math.max(a.li, b.li), X]; }
      }
    }
    return best;
  }
  // экранная точка пересечения прямых a и b (для проверок)
  crossPoint(a, b) {
    const S = (this.lsegs || []);
    for (const x of S) for (const y of S) {
      if (x.li !== a || y.li !== b) continue;
      const r = [x.B[0] - x.A[0], x.B[1] - x.A[1]], q = [y.B[0] - y.A[0], y.B[1] - y.A[1]];
      const den = r[0] * q[1] - r[1] * q[0];
      if (Math.abs(den) < 1e-9) continue;
      const w = [y.A[0] - x.A[0], y.A[1] - x.A[1]];
      const s = (w[0] * q[1] - w[1] * q[0]) / den, u = (w[0] * r[1] - w[1] * r[0]) / den;
      if (s >= 0 && s <= 1 && u >= 0 && u <= 1) return [x.A[0] + r[0] * s, x.A[1] + r[1] * s];
    }
    return null;
  }
  // экранные координаты точки (для проверок)
  where(id) { const h = (this.hits || []).find((x) => x.id === id); return h ? h.s : null; }
}

// ===== Сцены =====
// Под найденными сторонами сечения других линий нет: иначе в промежутках красного пунктира видно синее и чёрное.
// tail — остатки прямых короче этого не рисуем. Прямая, выделенная на этом шаге решения, остаётся видна подсветкой под стороной
function underSides(segs, tail) {
  const sides = segs.filter((s) => /^side/.test(s.cls)), out = [];
  for (const s of segs) {
    if (!/^(edge|ext|ln)/.test(s.cls)) { out.push(s); continue; }
    const d = fsub(s.b, s.a), dd = fdot(d, d), len = Math.sqrt(dd), cut = [];
    for (const q of sides) {
      const u = [q.a, q.b].map((X) => { const w = fsub(X, s.a), t = fdot(w, d) / dd; return { t, off: flen(fsub(w, fmul(d, t))) }; });
      if (u.some((x) => x.off > 1e-6 * len)) continue;
      const lo = Math.max(0, Math.min(u[0].t, u[1].t)), hi = Math.min(1, Math.max(u[0].t, u[1].t));
      if (hi - lo > 1e-6) cut.push([lo, hi]);
    }
    if (!cut.length) { out.push(s); continue; }
    const at = (t) => fadd(s.a, fmul(d, t)), small = s.cls.startsWith('ln') ? Math.max(1e-6, tail / len) : 1e-6;
    let from = 0;
    cut.sort((x, y) => x[0] - y[0]).concat([[1, 1]]).forEach(([lo, hi]) => {
      if (lo - from > small) out.push(Object.assign({}, s, { a: at(from), b: at(lo) }));
      from = Math.max(from, hi);
    });
    if (/ hl/.test(s.cls)) cut.forEach(([lo, hi]) => out.push({ a: at(lo), b: at(hi), cls: 'glow' }));
  }
  return out;
}
// построение ученика
function consScene(cons, o) {
  const fig = cons.fig, segs = [], pts = [];
  o = o || {};
  // line — номер прямой построения: по нему нажатие на пересечение двух прямых узнаёт, какие это прямые
  fig.E.forEach((e, ei) => segs.push({ a: fig.V[e.a].F, b: fig.V[e.b].F, cls: 'edge', line: ei }));
  condSegs(fig, cons.cond, segs);
  const fr = o.fresh || {};
  cons.lines.forEach((L, li) => {
    const ts = L.pts.map((i) => qf(lineT(cons.pts[i].P, L.p, L.d)));
    const at = (t) => fadd(vf(L.p), fmul(vf(L.d), t));
    // продлённое ребро и «ручная» прямая (без подсказки) — через весь рисунок, как в тетради
    const sp = L.ext || L.man ? cons.span(L) : null;
    const hl = li === o.hlLine ? ' hl' : '';
    if (L.kind === 'e') {
      let lo = Math.min(0, ...ts), hi = Math.max(1, ...ts);
      if (sp) { lo = Math.min(lo, sp[0]); hi = Math.max(hi, sp[1]); }
      if (lo < -1e-9) segs.push({ a: at(lo), b: at(0), cls: 'ext' + hl, line: li });
      if (hi > 1 + 1e-9) segs.push({ a: at(1), b: at(hi), cls: 'ext' + hl, line: li });
      return;
    }
    let lo = Math.min(...ts), hi = Math.max(...ts);
    if (sp) { lo = Math.min(lo, sp[0]); hi = Math.max(hi, sp[1]); } else {
      if (hi - lo < 1e-9) { const k = 0.45 * fig.R / flen(vf(L.d)); lo -= k; hi += k; }
      const pad = 0.06 * fig.R / flen(vf(L.d));
      lo -= pad; hi += pad;
    }
    segs.push({ a: at(lo), b: at(hi), cls: 'ln' + hl, line: li, fresh: fr.line === li });
  });
  if (o.done) {
    o.done.forEach((i, k) => { const j = o.done[(k + 1) % o.done.length]; segs.push({ a: cons.pts[i].F, b: cons.pts[j].F, cls: 'side', fresh: !!fr.done }); });
  }
  cons.pts.forEach((p, i) => pts.push({ id: i, F: p.F, name: p.name, kind: p.kind, sel: (o.sel || []).includes(i), hl: (o.hl || []).includes(i), num: o.nums ? o.nums[i] : '', fresh: (fr.pts || []).includes(i) }));
  return {
    segs: o.done ? underSides(segs, 0.075 * fig.R) : segs, fin: !!o.done, pts, fresh: !!fr.done, cond: condPoly(fig, cons.cond),
    path: o.path ? o.path.map((i) => cons.pts[i].F) : null,
    fill: o.done ? o.done.map((i) => cons.pts[i].F) : null,
  };
}

// условие «параллельно»: прямая или плоскость, которой параллельно сечение, — фиолетовым
function condPoly(fig, cond) { return cond && cond.k === 'pl' ? cond.vs.map((v) => fig.V[v].F) : null; }
function condSegs(fig, cond, segs) {
  if (!cond) return;
  const vs = cond.vs, n = cond.k === 'ln' ? 1 : vs.length;
  for (let i = 0; i < n; i++) segs.push({ a: fig.V[vs[i]].F, b: fig.V[vs[(i + 1) % vs.length]].F, cls: 'cnd' + (cond.k === 'ln' ? ' one' : '') });
}

// шаг решения; новое на этом шаге помечено fresh
function stepScene(task, k) {
  const { fig, sol, steps, names, given } = task;
  const st = steps[k], segs = [], pts = [];
  const pr = k > 0 ? steps[k - 1] : null;
  fig.E.forEach((e) => segs.push({ a: fig.V[e.a].F, b: fig.V[e.b].F, cls: 'edge' }));
  condSegs(fig, task.cond, segs);
  const P = (i) => sol.pts[i];
  // продолжение рёбер: к точкам условия вне рёбер и к найденным точкам
  const ext = (ei, F, hl, fr) => {
    const e = fig.E[ei], a = fig.V[e.a].F, b = fig.V[e.b].F;
    const near = flen(fsub(F, a)) < flen(fsub(F, b)) ? a : b;
    segs.push({ a: near, b: F, cls: 'ext' + (hl ? ' hl' : ''), fresh: fr });
  };
  given.forEach((g, i) => { if (g.kind === 'x') ext(g.e, P(i).F); });
  st.exts.forEach((x, i) => ext(x.e, P(x.p).F, st.hl && st.hl.ext === x.e, !!pr && i >= pr.exts.length));
  // следы: от крайней до крайней из показанных точек этой плоскости
  st.traces.forEach((tr, ti) => {
    const on = st.pts.filter((i) => P(i).planes.includes(tr.f));
    const d = vf(vcross(fig.F[tr.f].pl.n, task.sec.pl.n));
    const o = P(on[0]).F;
    const ts = on.map((i) => fdot(fsub(P(i).F, o), d) / fdot(d, d));
    let lo = Math.min(...ts), hi = Math.max(...ts);
    if (hi - lo < 1e-9) { const kk = 0.45 * fig.R / flen(d); lo -= kk; hi += kk; }
    const pad = 0.06 * fig.R / flen(d);
    const hl = st.hl && st.hl.trace === tr.f;
    segs.push({ a: fadd(o, fmul(d, lo - pad)), b: fadd(o, fmul(d, hi + pad)), cls: 'ln' + (hl ? ' hl' : ''), fresh: !!pr && ti >= pr.traces.length });
  });
  st.sides.forEach((f, si) => {
    const s = task.sec.sides.find((x) => x.f === f || x.f2 === f);
    segs.push({ a: vf(task.sec.pts[s.i].P), b: vf(task.sec.pts[s.j].P), cls: 'side', fresh: !!pr && si >= pr.sides.length });
  });
  const hlp = (i) => !!(st.hl && st.hl.pts && st.hl.pts.includes(i));
  // вершина фигуры, через которую проходит сечение, — одна точка, а не две
  const corner = {};
  st.pts.forEach((i) => { if (P(i).corner !== undefined) corner[P(i).corner] = i; });
  fig.V.forEach((v, vi) => { const i = corner[vi]; pts.push(i === undefined ? { F: v.F, name: v.name, kind: 'v' } : { F: v.F, name: v.name, kind: i < given.length ? 'g' : 'a', hl: hlp(i) }); });
  st.pts.forEach((i) => { if (P(i).corner === undefined) pts.push({ F: P(i).F, name: names[i], kind: i < given.length ? 'g' : 'a', hl: hlp(i), fresh: !!pr && !pr.pts.includes(i) }); });
  return { segs: underSides(segs, st.fill ? 0.075 * fig.R : 0), fin: !!st.fill, pts, fresh: !!pr && !!st.fill, cond: condPoly(fig, task.cond), fill: st.fill ? task.sec.pts.map((p) => vf(p.P)) : null };
}

// «Найдите ошибку»: готовый рисунок. sel — выбранная сторона; done — показать ошибку и настоящее сечение
function errScene(task, sel, done) {
  const { fig, err, given } = task, segs = [], pts = [], n = err.poly.length;
  fig.E.forEach((e) => segs.push({ a: fig.V[e.a].F, b: fig.V[e.b].F, cls: 'edge' }));
  const isG = (p) => given.some((g) => g.name === p.name);
  if (done) task.sec.sides.forEach((s) => segs.push({ a: vf(task.sec.pts[s.i].P), b: vf(task.sec.pts[s.j].P), cls: 'side', fresh: true }));
  err.poly.forEach((p, i) => {
    if (done && !err.bad.includes(i)) return;
    segs.push({ a: p.F, b: err.poly[(i + 1) % n].F, cls: done ? 'wrong' : 'side' + (sel === i ? ' sel' : ''), line: i, hit: !done && sel === i });
  });
  fig.V.forEach((v) => pts.push({ F: v.F, name: v.name, kind: 'v' }));
  err.poly.forEach((p) => pts.push({ F: p.F, name: p.name, kind: isG(p) ? 'g' : 'a', hl: done && err.bad.some((i) => err.poly[i] === p || err.poly[(i + 1) % n] === p) && !isG(p) }));
  given.forEach((g) => { if (!err.poly.some((p) => p.name === g.name)) pts.push({ F: vf(g.P), name: g.name, kind: 'g' }); });
  // настоящие вершины, которых на рисунке не было
  if (done) task.sec.pts.forEach((p, k) => { if (!err.poly.some((q) => veq(q.P, p.P))) pts.push({ F: vf(p.P), name: err.k === 'move' ? '' : task.names[task.sol.poly[k]], kind: 'a', fresh: true }); });
  return { segs: underSides(segs, 0), pts, seg: !done, fresh: done, fill: (done ? task.sec.pts.map((p) => vf(p.P)) : err.poly.map((p) => p.F)) };
}
