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

class Stage {
  constructor(host, o) {
    this.host = host;
    this.o = o || {};
    host.classList.add('stage');
    host.innerHTML = '<svg class="pic" xmlns="' + SVGNS + '" role="img" aria-label="Рисунок"></svg>'
      + (this.o.static ? '' : '<button type="button" class="b3d" aria-pressed="false" title="Повернуть фигуру">3D</button>'
        + '<div class="bzoom"><button type="button" data-z="-1" aria-label="Уменьшить" title="Уменьшить">−</button><button type="button" data-z="1" aria-label="Увеличить" title="Увеличить">+</button></div>')
      + (this.o.hint ? `<button type="button" class="bhint" aria-pressed="${!!this.o.hint.on}" aria-label="Подсказка: точки пересечения ставятся сами" title="Подсказка: точки пересечения ставятся сами">${HINT_ICON}</button>` : '');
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
  setHint(on) { if (this.hbtn) this.hbtn.setAttribute('aria-pressed', String(on)); }
  destroy() { if (this.ro) this.ro.disconnect(); this.dead = true; }
  // fig, fit — точки (плавающие), которые должны поместиться в «учебном» виде
  setFig(fig, fit, keepView) {
    this.fig = fig;
    this.fitPts = fit;
    if (!keepView || !this.view) { this.yaw = fig.def.view.yaw; this.pitch = fig.def.view.pitch; }
    this.view = viewOf(this.yaw, this.pitch);
    this.resize(true);
  }
  set3D(on, quiet) {
    this.free = on;
    if (this.btn) this.btn.setAttribute('aria-pressed', String(on));
    this.host.classList.toggle('free', on);
    const d = this.fig.def.view;
    if (quiet) { cancelAnimationFrame(this.raf); this.z = on ? 1 : 0; if (!on) { this.yaw = d.yaw; this.pitch = d.pitch; this.view = viewOf(this.yaw, this.pitch); this.zm = 1; this.pan = [0, 0]; } this.draw(); }
    else if (on) this.anim(d.yaw + 0.55, d.pitch + 0.12, 1);
    else this.anim(d.yaw, d.pitch, 0);
    if (this.o.on3D && !quiet) this.o.on3D(on);
  }
  // в режиме 3D масштаб плавно меняется на «шар»: фигура со всеми точками помещается при любом повороте
  anim(y1, p1, z1) {
    const y0 = this.yaw, p0 = this.pitch, z0 = this.z || 0, t0 = performance.now(), T = 420;
    // выход из 3D — увеличение возвращается к обычному
    const m0 = this.zm, q0 = this.pan.slice(), m1 = z1 ? this.zm : 1, q1 = z1 ? this.pan.slice() : [0, 0];
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    cancelAnimationFrame(this.raf);
    const tick = (now) => {
      const k = reduce ? 1 : Math.min(1, (now - t0) / T), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      this.yaw = y0 + (y1 - y0) * e;
      this.pitch = p0 + (p1 - p0) * e;
      this.z = z0 + (z1 - z0) * e;
      this.zm = m0 + (m1 - m0) * e;
      this.pan = [q0[0] + (q1[0] - q0[0]) * e, q0[1] + (q1[1] - q0[1]) * e];
      this.view = viewOf(this.yaw, this.pitch);
      this.draw();
      if (k < 1 && !this.dead) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  resize(force) {
    const r = this.host.getBoundingClientRect();
    const W = Math.max(120, Math.round(r.width)), H = Math.max(120, Math.round(r.height));
    if (!force && W === this.W && H === this.H) return;
    if (!this.fig) { this.W = W; this.H = H; return; }
    // масштаб — по «учебному» виду: фигура и все точки решения помещаются с полями
    const v0 = viewOf(this.fig.def.view.yaw, this.fig.def.view.pitch);
    const ps = this.fitPts.map((F) => v0.p(F));
    const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = this.o.static ? 10 : Math.max(28, Math.min(W, H) * 0.07);
    const top = this.o.static ? 10 : 66; // сверху — место под кнопку «3D»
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
    const fig = this.fig, c = this.view.c;
    const out = [];
    const f1 = (x) => x.toFixed(1);
    this._zb();
    // грани в режиме 3D — лёгкая заливка видимых
    if (this.free) {
      fig.F.forEach((f) => {
        const k = fdot(f.nf, c);
        if (k <= 0) return;
        const d = f.vs.map((i) => this.scr(fig.V[i].F)).map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ');
        out.push(`<polygon class="face" points="${d}" style="opacity:${(0.05 + 0.13 * (1 - k)).toFixed(3)}"/>`);
      });
    }
    if (sc.fill) {
      const d = sc.fill.map((F) => this.scr(F)).map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ');
      out.push(`<polygon class="secfill" points="${d}"/>`);
    }
    const segs2 = [];
    this.lsegs = [];
    for (const s of sc.segs) {
      const pieces = visPieces(fig, s.a, s.b, c);
      const A = this.scr(s.a), B = this.scr(s.b);
      segs2.push([A, B]);
      if (s.line !== undefined) this.lsegs.push({ li: s.line, A, B });
      for (const [s0, s1, v] of pieces) {
        if (s1 - s0 < 1e-4) continue;
        const p = [A[0] + (B[0] - A[0]) * s0, A[1] + (B[1] - A[1]) * s0], q = [A[0] + (B[0] - A[0]) * s1, A[1] + (B[1] - A[1]) * s1];
        out.push(`<line class="${s.cls}${v ? '' : ' hid'}" x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"/>`);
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
      if (p.num) out.push(`<text class="num" x="${f1(p.s[0])}" y="${f1(p.s[1] - 16)}">${p.num}</text>`);
      const ow = [p.s[0] - cen[0], p.s[1] - cen[1]], ol = Math.hypot(ow[0], ow[1]) || 1;
      let best = null;
      const w = 9 * [...p.name].length + 4;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2, rr = 17;
        const L = [p.s[0] + Math.cos(a) * (rr + w / 2 - 6), p.s[1] + Math.sin(a) * rr];
        let m = 60;
        for (const q of P) if (q !== p) m = Math.min(m, Math.hypot(q.s[0] - L[0], q.s[1] - L[1]) - 4);
        for (const b of placed) m = Math.min(m, Math.hypot(b[0] - L[0], (b[1] - L[1]) * 1.6) - (b[2] + w) / 2.4);
        for (const [A, B] of segs2) m = Math.min(m, seg2(L, A, B) - 3);
        if (L[0] < 8 || L[0] > this.W - 8 || L[1] < 14 || L[1] > this.H - 6) m -= 30;
        const score = m + 4 * ((Math.cos(a) * ow[0] + Math.sin(a) * ow[1]) / ol);
        if (!best || score > best.score) best = { score, L };
      }
      placed.push([best.L[0], best.L[1], w]);
      lab.push(`<text class="lb ${p.kind}${p.hl ? ' hl' : ''}" x="${f1(best.L[0])}" y="${f1(best.L[1])}">${esc(p.name)}</text>`);
      out.push(`<circle class="pt ${p.kind}${p.hl ? ' hl' : ''}" cx="${f1(p.s[0])}" cy="${f1(p.s[1])}" r="${p.kind === 'v' ? 3.2 : 5.2}"/>`);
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
      // без 3D увеличенный рисунок двигается одним пальцем
      if (st.moved && !this.free && this.zm !== 1) this.zoomTo(this.zm, st.p, p, this.zm, st.pan0);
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
    if (!this.o.onTap || !this.hits) return;
    let best = null, bd = 30;
    for (const h of this.hits) { const d = Math.hypot(h.s[0] - p[0], h.s[1] - p[1]); if (d < bd) { bd = d; best = h; } }
    if (best) { this.o.onTap(best.id); return; }
    const x = this.o.onCross ? this.crossAt(p) : null;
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
// построение ученика
function consScene(cons, o) {
  const fig = cons.fig, segs = [], pts = [];
  o = o || {};
  // line — номер прямой построения: по нему нажатие на пересечение двух прямых узнаёт, какие это прямые
  fig.E.forEach((e, ei) => segs.push({ a: fig.V[e.a].F, b: fig.V[e.b].F, cls: 'edge', line: ei }));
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
    segs.push({ a: at(lo), b: at(hi), cls: 'ln' + hl, line: li });
  });
  if (o.done) {
    o.done.forEach((i, k) => { const j = o.done[(k + 1) % o.done.length]; segs.push({ a: cons.pts[i].F, b: cons.pts[j].F, cls: 'side' }); });
  }
  cons.pts.forEach((p, i) => pts.push({ id: i, F: p.F, name: p.name, kind: p.kind, sel: (o.sel || []).includes(i), hl: (o.hl || []).includes(i), num: o.nums ? o.nums[i] : '' }));
  return {
    segs, pts,
    path: o.path ? o.path.map((i) => cons.pts[i].F) : null,
    fill: o.done ? o.done.map((i) => cons.pts[i].F) : null,
  };
}

// шаг решения
function stepScene(task, k) {
  const { fig, sol, steps, names, given } = task;
  const st = steps[k], segs = [], pts = [];
  fig.E.forEach((e) => segs.push({ a: fig.V[e.a].F, b: fig.V[e.b].F, cls: 'edge' }));
  const P = (i) => sol.pts[i];
  // продолжение рёбер: к точкам условия вне рёбер и к найденным точкам
  const ext = (ei, F, hl) => {
    const e = fig.E[ei], a = fig.V[e.a].F, b = fig.V[e.b].F;
    const near = flen(fsub(F, a)) < flen(fsub(F, b)) ? a : b;
    segs.push({ a: near, b: F, cls: 'ext' + (hl ? ' hl' : '') });
  };
  given.forEach((g, i) => { if (g.kind === 'x') ext(g.e, P(i).F); });
  st.exts.forEach((x) => ext(x.e, P(x.p).F, st.hl && st.hl.ext === x.e));
  // следы: от крайней до крайней из показанных точек этой плоскости
  st.traces.forEach((tr) => {
    const on = st.pts.filter((i) => P(i).planes.includes(tr.f));
    const d = vf(vcross(fig.F[tr.f].pl.n, task.sec.pl.n));
    const o = P(on[0]).F;
    const ts = on.map((i) => fdot(fsub(P(i).F, o), d) / fdot(d, d));
    let lo = Math.min(...ts), hi = Math.max(...ts);
    if (hi - lo < 1e-9) { const kk = 0.45 * fig.R / flen(d); lo -= kk; hi += kk; }
    const pad = 0.06 * fig.R / flen(d);
    const hl = st.hl && st.hl.trace === tr.f;
    segs.push({ a: fadd(o, fmul(d, lo - pad)), b: fadd(o, fmul(d, hi + pad)), cls: 'ln' + (hl ? ' hl' : '') });
  });
  st.sides.forEach((f) => {
    const s = task.sec.sides.find((x) => x.f === f);
    segs.push({ a: vf(task.sec.pts[s.i].P), b: vf(task.sec.pts[s.j].P), cls: 'side' });
  });
  fig.V.forEach((v) => pts.push({ F: v.F, name: v.name, kind: 'v' }));
  st.pts.forEach((i) => pts.push({ F: P(i).F, name: names[i], kind: i < given.length ? 'g' : 'a', hl: st.hl && st.hl.pts && st.hl.pts.includes(i) }));
  return { segs, pts, fill: st.fill ? task.sec.pts.map((p) => vf(p.P)) : null };
}
