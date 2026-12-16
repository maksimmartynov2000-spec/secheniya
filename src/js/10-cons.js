// ===== Сечение и построение =====

// Сечение фигуры плоскостью через точки A, B, C — точно.
// Возвращает {pl, pts: [{P, e}] по порядку обхода, sides: [{f, i, j}]} или {bad: 'line' | 'vertex' | 'empty'}.
// 'vertex' — плоскость проходит через вершину фигуры (такие задания не даём: вершины сечения — только внутри рёбер).
function sectionOf(fig, A, B, C) {
  const pl = planeOf(A, B, C);
  if (vzero(pl.n)) return { bad: 'line' };
  const s = fig.V.map((v) => qcmp(vdot(pl.n, v.P), pl.c));
  if (s.includes(0)) return { bad: 'vertex' };
  if (s.every((x) => x > 0) || s.every((x) => x < 0)) return { bad: 'empty' };
  const X = {};
  fig.E.forEach((e, ei) => {
    if (s[e.a] === s[e.b]) return;
    const a = fig.V[e.a].P, b = fig.V[e.b].P;
    const t = qdiv(qsub(pl.c, vdot(pl.n, a)), vdot(pl.n, vsub(b, a)));
    X[ei] = vadd(a, vmul(vsub(b, a), t));
  });
  const sd = [];
  fig.F.forEach((f, fi) => {
    const cr = f.edges.filter((ei) => X[ei]);
    if (cr.length === 2) sd.push({ f: fi, e: cr });
    else if (cr.length) throw new Error('грань пересечена не по двум рёбрам');
  });
  // обход: от ребра к ребру через грани
  const order = [sd[0].e[0], sd[0].e[1]];
  const used = [sd[0]];
  const sides = [{ f: sd[0].f }];
  while (used.length < sd.length) {
    const last = order[order.length - 1];
    const nx = sd.find((x) => !used.includes(x) && x.e.includes(last));
    if (!nx) throw new Error('сечение не замкнуто');
    used.push(nx);
    sides.push({ f: nx.f });
    const other = nx.e[0] === last ? nx.e[1] : nx.e[0];
    if (other === order[0]) break;
    order.push(other);
  }
  const pts = order.map((ei) => ({ P: X[ei], e: ei }));
  // стороны: i-я сторона соединяет вершины i и i+1
  const side = [];
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    const f = fig.F.findIndex((ff) => ff.edges.includes(pts[i].e) && ff.edges.includes(pts[j].e));
    side.push({ f, i, j });
  }
  return { pl, pts, sides: side };
}

const POLY_NAME = { 3: 'треугольник', 4: 'четырёхугольник', 5: 'пятиугольник', 6: 'шестиугольник' };

// Пользовательское построение. Точки: вершины фигуры ('v'), точки условия ('g'), найденные ('a').
// Прямые: рёбра ('e'), проведённые через две точки ('l'), параллельные ('p').
// С подсказкой (auto) новая прямая сразу пересекается со всеми прямыми; точка ставится, только если прямые
// действительно пересекаются (лежат в одной плоскости и не параллельны) и точка не слишком далеко.
// Без подсказки — только с рёбрами в пределах самого ребра; ребро продлевают прямой через его две точки,
// а пересечение двух прямых отмечают нажатием (cross) — точка ставится, только если они правда пересекаются.
// Действия: ['l', i, j, ручная?], ['p', t, a, b, ручная?], ['e', номер ребра], ['x', прямая, прямая].
const RANGE_UI = 2.4;
const AUTO_NAMES = ['N', 'P', 'Q', 'R', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'E', 'F', 'G', 'H', 'O', 'I', 'J'];

class Cons {
  // frame(F) — точка в пределах рисунка (в приложении — рамка «учебного» вида); без него — шар радиуса RANGE_UI·R
  constructor(fig, given, frame) {
    this.fig = fig;
    this.given = given;
    this.frame = frame || null;
    this.auto = true;
    this.acts = [];
    this.reset();
  }
  reset() {
    const fig = this.fig;
    this.pts = [];
    this.lines = [];
    this.keys = new Map();
    this.used = new Set();
    fig.V.forEach((v) => this._pt(v.P, 'v', v.name));
    this.given.forEach((g) => this._pt(g.P, 'g', g.name));
    fig.E.forEach((e, ei) => {
      const a = fig.V[e.a].P;
      this.lines.push({ p: a, d: vsub(fig.V[e.b].P, a), kind: 'e', ei, planes: e.faces.slice(), pts: [] });
    });
    this.lines.forEach((L) => this.pts.forEach((pt, i) => { if (onLine(pt.P, L.p, L.d)) L.pts.push(i); }));
  }
  inRange(F) { return this.frame ? this.frame(F) : flen(fsub(F, this.fig.cf)) <= RANGE_UI * this.fig.R + 1e-9; }
  _name() {
    for (const n of AUTO_NAMES) if (!this.used.has(n)) return n;
    let k = 2;
    while (this.used.has('N' + k)) k++;
    return 'N' + k;
  }
  _pt(P, kind, name) {
    const key = vkey(P);
    if (this.keys.has(key)) return this.keys.get(key);
    const id = this.pts.length;
    name = name || this._name();
    this.used.add(name.replace('₁', '1'));
    this.used.add(name);
    this.pts.push({ P, F: vf(P), kind, name, planes: planesOf(this.fig, P) });
    this.keys.set(key, id);
    this.lines.forEach((L) => { if (onLine(P, L.p, L.d)) L.pts.push(id); });
    return id;
  }
  _line(L, man) {
    const fig = this.fig;
    L.man = !!man;
    const q = vadd(L.p, L.d);
    L.planes = fig.F.map((f, i) => (inPlane(L.p, f.pl) && inPlane(q, f.pl) ? i : -1)).filter((i) => i >= 0);
    L.pts = [];
    this.pts.forEach((pt, i) => { if (onLine(pt.P, L.p, L.d)) L.pts.push(i); });
    const n0 = this.lines.length;
    this.lines.push(L);
    const fresh = [];
    for (let k = 0; k < n0; k++) {
      const M = this.lines[k];
      if (man && M.kind !== 'e') continue;
      const X = lineX(L.p, L.d, M.p, M.d);
      if (!X || !this.inRange(vf(X))) continue;
      if (man) { const t = lineT(X, M.p, M.d); if (qsgn(t) < 0 || qcmp(t, Q1) > 0) continue; }
      const before = this.pts.length;
      const id = this._pt(X, 'a');
      if (id >= before) fresh.push(id);
    }
    L.fresh = fresh;
    return n0;
  }
  common(i, j) { const b = this.pts[j].planes; return this.pts[i].planes.filter((f) => b.includes(f)); }
  lineWith(i, j) { return this.lines.findIndex((L) => L.pts.includes(i) && L.pts.includes(j)); }

  // прямая через точки i и j. Ошибки: same, noface (не в плоскости одной грани), edge (это ребро), dup (уже есть)
  // без подсказки прямая через две точки ребра продлевает это ребро (ext)
  line(i, j, replay, man) {
    if (!replay) man = !this.auto;
    if (i === j) return { err: 'same' };
    if (!this.common(i, j).length) return { err: 'noface', i, j };
    const k = this.lineWith(i, j);
    if (k >= 0) {
      const L = this.lines[k];
      if (L.kind === 'e' && man && !L.ext) { L.ext = true; if (!replay) this.acts.push(['e', L.ei]); return { ok: true, ext: true, line: k }; }
      return { err: L.kind === 'e' && !man ? 'edge' : 'dup', line: k };
    }
    const P = this.pts[i].P;
    const n = this._line({ p: P, d: vsub(this.pts[j].P, P), kind: 'l', a: i, b: j }, man);
    if (!replay) this.acts.push(man ? ['l', i, j, 1] : ['l', i, j]);
    return { ok: true, line: n };
  }
  // пересечение прямых a и b нажатием. Ошибки: skew (скрещиваются), par (параллельны), have (точка уже есть)
  cross(a, b, replay) {
    if (a === b) return { err: 'same' };
    const A = this.lines[a], B = this.lines[b];
    const X = lineX(A.p, A.d, B.p, B.d);
    if (!X) return { err: vzero(vcross(A.d, B.d)) ? 'par' : 'skew', a, b };
    const before = this.pts.length;
    const id = this._pt(X, 'a');
    if (id < before) return { err: 'have', pt: id };
    if (!replay) this.acts.push(['x', a, b]);
    return { ok: true, pt: id };
  }
  // есть ли действия, сделанные с подсказкой
  hinted() { return this.acts.some((a) => (a[0] === 'l' && !a[3]) || (a[0] === 'p' && !a[4])); }
  // на каком участке прямой (параметр t) она видна в пределах рисунка — для длинных «ручных» прямых:
  // в рамке «учебного» вида и не дальше RANGE_UI·R от центра (чтобы и при повороте не уходила далеко)
  span(L) {
    const P = vf(L.p), D = vf(L.d);
    const w = fsub(P, this.fig.cf), r = RANGE_UI * this.fig.R;
    const A = fdot(D, D), B2 = fdot(w, D), C = fdot(w, w) - r * r, disc = B2 * B2 - A * C;
    if (disc <= 0) return null;
    const q = Math.sqrt(disc);
    let lo = (-B2 - q) / A, hi = (-B2 + q) / A;
    const b = this.frame && this.frame.box;
    if (b) {
      const p0 = b.v.p(P), p1 = b.v.p(fadd(P, D));
      for (const k of [0, 1]) {
        const d = p1[k] - p0[k], a0 = (k ? b.y0 : b.x0) - b.m, a1 = (k ? b.y1 : b.x1) + b.m;
        if (Math.abs(d) < 1e-12) { if (p0[k] < a0 || p0[k] > a1) return null; continue; }
        let t0 = (a0 - p0[k]) / d, t1 = (a1 - p0[k]) / d;
        if (t0 > t1) [t0, t1] = [t1, t0];
        lo = Math.max(lo, t0); hi = Math.min(hi, t1);
      }
    }
    return hi > lo ? [lo, hi] : null;
  }
  // прямая через точку t параллельно прямой ab — только в грани, параллельной грани с прямой ab
  par(t, a, b, replay, man) {
    if (!replay) man = !this.auto;
    if (a === b || t === a || t === b) return { err: 'same' };
    const cab = this.common(a, b);
    if (!cab.length) return { err: 'noface', i: a, j: b };
    const pt = this.pts[t].planes;
    let ok = false;
    cab.forEach((f) => parOf(this.fig, f).forEach((g) => { if (pt.includes(g)) ok = true; }));
    if (!ok) return { err: 'nopar', cab };
    const d = vsub(this.pts[b].P, this.pts[a].P);
    const k = this.lines.findIndex((L) => L.pts.includes(t) && vzero(vcross(L.d, d)));
    if (k >= 0) return { err: this.lines[k].kind === 'e' ? 'edge' : 'dup', line: k };
    const n = this._line({ p: this.pts[t].P, d, kind: 'p', a: t, ref: [a, b] }, man);
    if (!replay) this.acts.push(man ? ['p', t, a, b, 1] : ['p', t, a, b]);
    return { ok: true, line: n };
  }
  undo() {
    if (!this.acts.length) return false;
    this.acts.pop();
    this.replay(this.acts);
    return true;
  }
  replay(acts) {
    this.acts = acts.slice();
    this.reset();
    for (const a of this.acts) {
      if (a[0] === 'l') this.line(a[1], a[2], true, !!a[3]);
      else if (a[0] === 'p') this.par(a[1], a[2], a[3], true, !!a[4]);
      else if (a[0] === 'e') { if (this.lines[a[1]]) this.lines[a[1]].ext = true; }
      else if (a[0] === 'x') { if (this.lines[a[1]] && this.lines[a[2]]) this.cross(a[1], a[2], true); }
    }
  }
  // проверка ответа: ids — выбранные вершины по порядку
  check(ids, sec) {
    const want = sec.pts.map((p) => vkey(p.P));
    const got = ids.map((i) => vkey(this.pts[i].P));
    const bad = got.filter((k) => !want.includes(k));
    if (bad.length) return { ok: false, why: 'extra', pt: ids[got.indexOf(bad[0])] };
    if (new Set(got).size !== got.length) return { ok: false, why: 'repeat' };
    if (got.length < want.length) return { ok: false, why: 'few', n: want.length };
    const n = want.length, s = want.indexOf(got[0]);
    const fw = got.every((k, i) => k === want[(s + i) % n]);
    const bw = got.every((k, i) => k === want[(s - i + n) % n]);
    if (!fw && !bw) return { ok: false, why: 'order' };
    return { ok: true };
  }
}
