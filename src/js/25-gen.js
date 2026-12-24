// ===== Типы заданий и генератор =====
// Задание задаётся «спецификацией»: фигура, размеры, точки (на ребре, в грани, на продолжении ребра, вершина фигуры),
// при надобности — условие «параллельно прямой или плоскости» (cond) или ошибка в готовом рисунке (err).
// Генератор перебирает случайные спецификации по зерну, пока не найдёт подходящую:
// нужное сечение, построение не длиннее 7 ходов, рисунок читается
// (точки не слипаются, не лежат почти на чужих рёбрах, прямые пересекаются под заметным углом).

const SECTIONS = [
  { id: 'tet', title: 'Пирамида', sub: 'треугольная пирамида DABC' },
  { id: 'box', title: 'Параллелепипед', sub: 'прямоугольный параллелепипед ABCDA₁B₁C₁D₁' },
  { id: 'oth', title: 'Другие фигуры', sub: 'призмы, четырёхугольная пирамида, наклонный параллелепипед' },
];

// how — как выбираются точки: vertex — на трёх рёбрах одной вершины, edges — на рёбрах, ext — одна на продолжении ребра,
// face — одна в грани, faces — две-три в гранях, corner — через вершины фигуры (nv — сколько вершин в условии),
// parpl — через точку параллельно плоскости (to: 'face' — грань, 'diag' — плоскость через три вершины), parln — через две точки
// параллельно прямой, err — готовое сечение с ошибкой. min — не меньше стольких ходов (иначе слишком просто).
// Список: новые типы — с новыми id (по ним прогресс и код узнают тип), прежние id не менять.
const TYPES = [
  { id: 't1', sec: 'tet', fig: 'tet', lvl: 1, name: 'Треугольник у вершины', how: 'vertex', size: 3 },
  { id: 't5', sec: 'tet', fig: 'tet', lvl: 1, name: 'Через вершину', how: 'corner', nv: [1, 1, 2] },
  { id: 't2', sec: 'tet', fig: 'tet', lvl: 2, name: 'Четырёхугольник', how: 'edges', size: 4 },
  { id: 't6', sec: 'tet', fig: 'tet', lvl: 2, name: 'Параллельно грани', how: 'parpl', to: 'face' },
  { id: 't7', sec: 'tet', fig: 'tet', lvl: 2, name: 'Параллельно прямой', how: 'parln', sizes: [3, 4, 4] },
  { id: 't9', sec: 'tet', fig: 'tet', lvl: 2, name: 'Найдите ошибку', how: 'err', errs: ['cut', 'twice'] },
  { id: 't3', sec: 'tet', fig: 'tet', lvl: 3, name: 'Точка на продолжении ребра', how: 'ext' },
  { id: 't4', sec: 'tet', fig: 'tet', lvl: 3, name: 'Точка в грани', how: 'face' },
  { id: 't8', sec: 'tet', fig: 'tet', lvl: 3, name: 'Точки внутри граней', how: 'faces', sizes: [3, 3, 4] },
  { id: 'b1', sec: 'box', fig: 'box', lvl: 1, name: 'Треугольник у вершины', how: 'vertex', size: 3 },
  { id: 'b6', sec: 'box', fig: 'box', lvl: 1, name: 'Через вершины', how: 'corner', nv: [1, 2, 2, 3] },
  { id: 'b2', sec: 'box', fig: 'box', lvl: 2, name: 'Четырёхугольник', how: 'edges', size: 4 },
  { id: 'b3', sec: 'box', fig: 'box', lvl: 2, name: 'Пятиугольник', how: 'edges', size: 5 },
  { id: 'b7', sec: 'box', fig: 'box', lvl: 2, name: 'Через вершины: достроить', how: 'corner', nv: [1, 1, 2, 3], min: 2, sizes: [4, 4, 5] },
  { id: 'b11', sec: 'box', fig: 'box', lvl: 2, name: 'Найдите ошибку', how: 'err', errs: ['cut', 'move', 'twice'] },
  { id: 'b4', sec: 'box', fig: 'box', lvl: 3, name: 'Шестиугольник', how: 'edges', size: 6 },
  { id: 'b5', sec: 'box', fig: 'box', lvl: 3, name: 'Точка в грани', how: 'face' },
  { id: 'b8', sec: 'box', fig: 'box', lvl: 3, name: 'Параллельно плоскости', how: 'parpl', to: 'diag', sizes: [3, 4, 6] },
  { id: 'b9', sec: 'box', fig: 'box', lvl: 3, name: 'Параллельно прямой', how: 'parln' },
  { id: 'b10', sec: 'box', fig: 'box', lvl: 3, name: 'Точки внутри граней', how: 'faces', sizes: [4, 4, 5] },
  { id: 'r1', sec: 'oth', fig: 'pri', lvl: 1, name: 'Призма: треугольник у вершины', short: 'Треугольник у вершины', how: 'vertex', size: 3 },
  { id: 'r2', sec: 'oth', fig: 'pri', lvl: 2, name: 'Призма: четырёхугольник', short: 'Четырёхугольник', how: 'edges', size: 4 },
  { id: 'r4', sec: 'oth', fig: 'pri', lvl: 2, name: 'Призма: через вершину', short: 'Через вершину', how: 'corner', nv: [1, 1, 2], min: 2 },
  { id: 'r3', sec: 'oth', fig: 'pri', lvl: 3, name: 'Призма: пятиугольник', short: 'Пятиугольник', how: 'edges', size: 5 },
  { id: 'r5', sec: 'oth', fig: 'pri', lvl: 3, name: 'Призма: параллельно прямой', short: 'Параллельно прямой', how: 'parln' },
  { id: 'q1', sec: 'oth', fig: 'pyr', lvl: 1, name: 'SABCD: треугольник у вершины', short: 'Треугольник у вершины', how: 'vertex', size: 3 },
  { id: 'q2', sec: 'oth', fig: 'pyr', lvl: 2, name: 'SABCD: четырёхугольник', short: 'Четырёхугольник', how: 'edges', size: 4 },
  { id: 'q4', sec: 'oth', fig: 'pyr', lvl: 2, name: 'SABCD: через вершину', short: 'Через вершину', how: 'corner', nv: [1, 1, 2], min: 2 },
  { id: 'q5', sec: 'oth', fig: 'pyr', lvl: 2, name: 'SABCD: параллельно грани', short: 'Параллельно грани', how: 'parpl', to: 'face' },
  { id: 'q3', sec: 'oth', fig: 'pyr', lvl: 3, name: 'SABCD: пятиугольник', short: 'Пятиугольник', how: 'edges', size: 5 },
  { id: 'q6', sec: 'oth', fig: 'pyr', lvl: 3, name: 'SABCD: параллельно прямой', short: 'Параллельно прямой', how: 'parln' },
  { id: 'h1', sec: 'oth', fig: 'hex', lvl: 1, name: 'Шестиугольная призма: треугольник', short: 'Треугольник у вершины', how: 'vertex', size: 3 },
  { id: 'h2', sec: 'oth', fig: 'hex', lvl: 2, name: 'Шестиугольная призма: через вершины', short: 'Через вершины', how: 'corner', nv: [1, 2, 2, 3], min: 2, sizes: [4, 5, 6] },
  { id: 'h3', sec: 'oth', fig: 'hex', lvl: 3, name: 'Шестиугольная призма: 5 сторон и больше', short: 'Пять сторон и больше', how: 'edges', size: [5, 6, 7, 8] },
  { id: 'o1', sec: 'oth', fig: 'obl', lvl: 2, name: 'Наклонный параллелепипед: 4 стороны', short: 'Четырёхугольник', how: 'edges', size: 4 },
  { id: 'o2', sec: 'oth', fig: 'obl', lvl: 3, name: 'Наклонный параллелепипед: 5–6 сторон', short: 'Пять или шесть сторон', how: 'edges', sizes: [5, 6] },
  { id: 'x1', sec: 'oth', fig: ['pri', 'pyr', 'hex', 'obl'], lvl: 2, name: 'Найдите ошибку', how: 'err', errs: ['cut', 'move', 'twice'] },
];
const TYPE = {};
TYPES.forEach((t) => { TYPE[t.id] = t; });
const LVL_NAME = { 1: 'Уровень 1 · соединяем точки', 2: 'Уровень 2 · метод следов и параллельные грани', 3: 'Уровень 3 · сложнее' };

const T_IN = ['1/4', '1/3', '2/5', '1/2', '3/5', '2/3', '3/4'];
const T_OUT = ['-1/2', '-1/3', '-2/5', '4/3', '3/2', '7/5'];
const MAX_MOVES = 7, MAX_HEX = 9;

function dimsFor(kind, r) {
  if (kind === 'box') return { w: r.int(4, 8), d: r.int(3, 6), h: r.int(3, 7) };
  if (kind === 'pri') return { h: r.int(4, 8) };
  if (kind === 'pyr') return { h: r.int(6, 9) };
  if (kind === 'hex') return { h: r.int(9, 14) };
  if (kind === 'obl') return { w: r.int(5, 7), d: r.int(4, 6), h: r.int(4, 6), s: r.int(2, 3) };
  return {};
}

// найти ребро по строке ('DA', 'AA1'); если записано наоборот — rev = true
function edgeByName(fig, s) {
  const [a, b] = ids(s);
  for (let i = 0; i < fig.E.length; i++) {
    const e = fig.E[i], ea = fig.V[e.a].id, eb = fig.V[e.b].id;
    if (ea === a && eb === b) return { ei: i, rev: false };
    if (ea === b && eb === a) return { ei: i, rev: true };
  }
  throw new Error('нет ребра ' + s);
}
const faceByName = (fig, s) => { const k = fig.F.findIndex((f) => f.name === nm(s)); if (k < 0) throw new Error('нет грани ' + s); return k; };

const vertByName = (fig, s) => { const k = fig.V.findIndex((v) => v.id === s); if (k < 0) throw new Error('нет вершины ' + s); return k; };

// спецификация → фигура, точки условия и условие «параллельно»
function specGiven(spec) {
  const fig = makeFig(spec.fig, spec.dims);
  let kn = 0;
  const given = spec.G.map((g) => {
    if (g.kind === 'v') { // вершина фигуры: имя — её собственное
      const v = typeof g.v === 'number' ? g.v : vertByName(fig, g.v);
      return { name: fig.V[v].name, kind: 'v', v, P: fig.V[v].P };
    }
    const name = g.name || 'KLM'[kn];
    kn++;
    if (g.kind === 'f') {
      const f = typeof g.f === 'number' ? g.f : faceByName(fig, g.f);
      const vs = fig.F[f].vs;
      let P = V3(0, 0, 0), s = 0;
      vs.forEach((v, k) => { P = vadd(P, vmul(fig.V[v].P, Q(g.w[k]))); s += g.w[k]; });
      return { name, kind: 'f', f, P: vmul(P, Q(1, s)) };
    }
    let ei, t = qp(g.t);
    if (typeof g.e === 'number') ei = g.e;
    else { const r = edgeByName(fig, g.e); ei = r.ei; if (r.rev) t = qsub(Q1, t); }
    const e = fig.E[ei];
    return { name, kind: g.kind, e: ei, t: qf(t), P: vlerp(fig.V[e.a].P, fig.V[e.b].P, t) };
  });
  let cond = null;
  if (spec.cond) {
    const vs = spec.cond.vs.map((v) => (typeof v === 'number' ? v : vertByName(fig, v)));
    cond = { k: spec.cond.k, vs: condVerts(fig, { k: spec.cond.k, vs }) };
    // имя плоскости — с самой «ранней» вершины: ACC₁A₁, а не C₁A₁AC
    if (cond.k === 'pl') {
      const n = cond.vs.length, m = cond.vs.indexOf(Math.min(...cond.vs));
      const fw = cond.vs.map((x, i) => cond.vs[(m + i) % n]), bw = cond.vs.map((x, i) => cond.vs[(m - i + n) % n]);
      cond.vs = fw[1] < bw[1] ? fw : bw;
    }
  }
  return { fig, given, cond };
}
// секущая плоскость по условию: через три точки; через точку параллельно плоскости; через две точки параллельно прямой
function specPlane(fig, given, cond) {
  if (!cond) return planeOf(given[0].P, given[1].P, given[2].P);
  const W = cond.vs.map((v) => fig.V[v].P);
  let n;
  if (cond.k === 'pl') n = planeOf(W[0], W[1], W[2]).n;
  else n = vcross(vsub(given[1].P, given[0].P), vsub(W[1], W[0]));
  return { n, c: vdot(n, given[0].P) };
}
const taskMoves = (t) => t.sol.moves.filter((m) => !freeMove(m)).length; // сколько прямых надо провести
const isLen = (size, n) => !size || (Array.isArray(size) ? size.includes(n) : size === n);
// спецификация → задание {spec, fig, given, cond, sec, sol, steps, err} или {bad}
function buildTask(spec, want) {
  const { fig, given, cond } = specGiven(spec);
  const pl = specPlane(fig, given, cond);
  if (vzero(pl.n)) return { bad: 'line' };
  const sec = sectionPl(fig, pl);
  if (sec.bad) return { bad: sec.bad };
  if (want && want.how !== 'err' && !isLen(want.size, sec.pts.length)) return { bad: 'size' };
  // точка условия на ребре, которое целиком лежит в секущей плоскости, — вырожденное условие
  const inS = (v) => inPlane(fig.V[v].P, pl);
  if (given.some((g) => g.e !== undefined && inS(fig.E[g.e].a) && inS(fig.E[g.e].b))) return { bad: 'degen' };
  // параллельная прямая или плоскость не должна сама лежать в секущей
  if (cond && inS(cond.vs[0])) return { bad: 'degen' };
  // сечение через вершину — только там, где это видно из условия («через вершину», «параллельно»)
  if (want && !['corner', 'parpl', 'parln'].includes(want.how) && sec.pts.some((p) => p.v !== undefined)) return { bad: 'vertex' };
  if (spec.err && (spec.err.k === 'cut' ? sec.pts.length < 4 : spec.err.k === 'twice' && sec.pts.length > 5)) return { bad: 'err' };
  if (want && quickBad(fig, sec, given)) return { bad: 'vis' };
  const sol = solveSection(fig, given, sec, { par: fig.par.length > 0, cond });
  if (!sol) return { bad: 'nosol' };
  // шестиугольная призма: точка сразу на продолжениях двух рёбер — случайное совпадение, рассуждение было бы запутанным
  if (sol.pts.some((p) => p.kind === 'a' && p.planes.length > 2)) return { bad: 'coin' };
  if (taskMoves({ sol }) > (fig.kind === 'hex' ? MAX_HEX : MAX_MOVES)) return { bad: 'long' };
  const st = buildSteps(fig, given, sec, sol, cond);
  const task = { spec, fig, given, cond, sec, sol, steps: st.steps, names: st.names, poly: st.poly };
  if (spec.err) {
    task.err = makeErr(task, spec.err);
    if (!task.err) return { bad: 'err' };
  }
  return task;
}
// задание словами: что построить и что дано
const planeName = (t) => t.given.map((g) => g.name).join('');
function taskText(t) {
  const what = `сечение ${t.fig.def.of} ${t.fig.name}`;
  if (t.err) return `Сечение ${t.fig.def.of} плоскостью ${planeName(t)} построено с ошибкой. Какая сторона нарисована неверно?`;
  if (t.cond) return `Постройте ${what} плоскостью, которая ${condText(t.fig, t.given, t.cond)}.`;
  return `Постройте ${what} плоскостью ${planeName(t)}.`;
}

function randomSpec(T, r) {
  const kind = Array.isArray(T.fig) ? r.pick(T.fig) : T.fig;
  const fig = makeFig(kind, dimsFor(kind, r));
  const spec = { fig: kind, dims: fig.dims, G: [] };
  if (NEW_HOW[T.how]) { NEW_HOW[T.how](T, r, fig, spec); return spec; }
  if (T.how === 'vertex') {
    const deg = fig.V.map((v, i) => fig.E.filter((e) => e.a === i || e.b === i).length);
    const vs = fig.V.map((v, i) => i).filter((i) => deg[i] === 3);
    const v = r.pick(vs);
    fig.E.forEach((e, ei) => {
      if (e.a !== v && e.b !== v) return;
      const t = qp(r.pick(T_IN));
      spec.G.push({ kind: 'e', e: ei, t: qs(e.a === v ? t : qsub(Q1, t)) });
    });
    spec.G = r.shuffle(spec.G);
  } else {
    const es = r.shuffle(fig.E.map((e, i) => i));
    if (T.how === 'edges') es.slice(0, 3).forEach((ei) => spec.G.push({ kind: 'e', e: ei, t: r.pick(T_IN) }));
    else if (T.how === 'ext') {
      spec.G.push({ kind: 'x', e: es[0], t: r.pick(T_OUT) });
      spec.G.push({ kind: 'e', e: es[1], t: r.pick(T_IN) });
      spec.G.push({ kind: 'e', e: es[2], t: r.pick(T_IN) });
      spec.G = r.shuffle(spec.G);
    } else if (T.how === 'face') {
      const f = r.int(0, fig.F.length - 1);
      spec.G.push({ kind: 'f', f, w: fig.F[f].vs.map(() => r.int(1, 4)) });
      spec.G.push({ kind: 'e', e: es[0], t: r.pick(T_IN) });
      spec.G.push({ kind: 'e', e: es[1], t: r.pick(T_IN) });
      spec.G = r.shuffle(spec.G);
    }
  }
  return spec;
}

// ---- новые способы выбрать условие ----
const randW = (fig, f, r) => fig.F[f].vs.map(() => r.int(1, 4)); // точка внутри грани — веса её вершин
const rEdge = (ei, r) => ({ kind: 'e', e: ei, t: r.pick(T_IN) });
// плоскости через три вершины, которые режут фигуру (не грани): по одной записи на плоскость
const DIAG = {};
function diagPlanes(fig) {
  if (DIAG[fig.kind]) return DIAG[fig.kind]; // какие вершины лежат в одной плоскости, от размеров не зависит
  const out = [], seen = new Set(), n = fig.V.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
    const pl = planeOf(fig.V[a].P, fig.V[b].P, fig.V[c].P);
    const vs = fig.V.map((v, i) => i).filter((i) => inPlane(fig.V[i].P, pl)), k = vs.join();
    if (seen.has(k)) continue;
    seen.add(k);
    if (!sectionPl(fig, pl).bad) out.push(vs);
  }
  return (DIAG[fig.kind] = out);
}
const NEW_HOW = {
  corner(T, r, fig, spec) {
    const nv = r.pick(T.nv), vs = r.shuffle(fig.V.map((v, i) => i)).slice(0, nv);
    const es = r.shuffle(fig.E.map((e, i) => i));
    vs.sort((a, b) => a - b).forEach((v) => spec.G.push({ kind: 'v', v }));
    es.slice(0, 3 - nv).forEach((ei) => spec.G.push(rEdge(ei, r)));
  },
  faces(T, r, fig, spec) {
    const fs = r.shuffle(fig.F.map((f, i) => i)), three = r() < 0.4;
    if (three) { // три точки: две — в одной грани, третья — в другой (иначе ни одну прямую не провести)
      spec.G.push({ kind: 'f', f: fs[0], w: randW(fig, fs[0], r) }, { kind: 'f', f: fs[0], w: randW(fig, fs[0], r) }, { kind: 'f', f: fs[1], w: randW(fig, fs[1], r) });
    } else {
      spec.G.push({ kind: 'f', f: fs[0], w: randW(fig, fs[0], r) }, { kind: 'f', f: fs[1], w: randW(fig, fs[1], r) }, rEdge(r.int(0, fig.E.length - 1), r));
    }
    spec.G = r.shuffle(spec.G);
  },
  parpl(T, r, fig, spec) {
    let vs;
    if (T.to === 'face') vs = r.pick(fig.F).vs.slice(0, 3);
    else { const p = r.pick(diagPlanes(fig)); vs = p.slice(0, 3); }
    const f = r.int(0, fig.F.length - 1);
    spec.G.push(r() < 0.25 ? { kind: 'f', f, w: randW(fig, f, r) } : rEdge(r.int(0, fig.E.length - 1), r));
    spec.cond = { k: 'pl', vs };
  },
  parln(T, r, fig, spec) {
    const es = r.shuffle(fig.E.map((e, i) => i));
    spec.G.push(rEdge(es[0], r), rEdge(es[1], r));
    const f = r.pick(fig.F).vs, i = r.int(0, f.length - 1), j = (i + r.int(1, f.length - 1)) % f.length;
    spec.cond = { k: 'ln', vs: [Math.min(f[i], f[j]), Math.max(f[i], f[j])] };
  },
  err(T, r, fig, spec) {
    r.shuffle(fig.E.map((e, i) => i)).slice(0, 3).forEach((ei) => spec.G.push(rEdge(ei, r)));
    spec.err = { k: r.pick(T.errs), i: r.int(0, 5), t: r.pick(T_IN), e: r.int(0, 3) };
  },
};

// ===== «Найдите ошибку»: готовый рисунок сечения, в котором неверна одна вершина или пропущена сторона =====
// e.k: 'cut' — пропущена вершина i: отрезок через фигуру вместо двух сторон;
//      'move' — вершина i передвинута по своему ребру: стороны на параллельных гранях не параллельны;
//      'twice' — на стороне i лишняя вершина: две стороны в одной грани.
// Возвращает {poly: [{P, F, name}], bad: [номера неверных сторон], why, short} или null, если такая ошибка здесь не годится.
// Точки условия K, L, M всегда на месте: неверна только вершина, построенная «учеником».
function makeErr(task, e) {
  const { fig, sec, sol, names, given } = task;
  const n = sec.pts.length, isG = (k) => sol.poly[k] < given.length;
  const nmk = (k) => names[sol.poly[k]];
  const good = sec.pts.map((p, k) => ({ P: p.P, F: vf(p.P), name: nmk(k) }));
  const common = (A, B) => { const b = planesOf(fig, B); return planesOf(fig, A).filter((f) => b.includes(f)); };
  if (sec.pts.some((p) => p.v !== undefined)) return null;
  if (e.k === 'cut') {
    if (n < 4) return null;
    const free = sec.pts.map((p, k) => k).filter((k) => !isG(k));
    if (!free.length) return null;
    const k = free[e.i % free.length], a = (k + n - 1) % n, b = (k + 1) % n;
    if (common(good[a].P, good[b].P).length) return null;
    const poly = good.filter((p, x) => x !== k), i = poly.indexOf(good[a]);
    const A = nmk(a), B = nmk(b);
    return { k: e.k, poly, bad: [i], short: A + B,
      why: `Точки ${A} и ${B} не лежат в одной грани: отрезок ${A}${B} идёт внутри фигуры, а стороны сечения лежат на гранях. Здесь пропущена вершина на ребре ${fig.E[sec.pts[k].e].name}.` };
  }
  if (e.k === 'move') {
    const free = sec.pts.map((p, k) => k).filter((k) => !isG(k));
    if (!free.length) return null;
    const k = free[e.i % free.length], a = (k + n - 1) % n, b = (k + 1) % n;
    const ed = fig.E[sec.pts[k].e], P = vlerp(fig.V[ed.a].P, fig.V[ed.b].P, e.t);
    const t0 = qf(lineT(good[k].P, fig.V[ed.a].P, vsub(fig.V[ed.b].P, fig.V[ed.a].P)));
    if (Math.abs(t0 - qf(qp(e.t))) < 0.18) return null;
    // сторона через неверную вершину и верная сторона (через точки условия) на параллельной грани
    for (const side of [a, k]) { // стороны a (a—k) и k (k—b)
      const f = sec.sides[side].f;
      const o = sec.sides.findIndex((s, x) => x !== a && x !== k && parOf(fig, f).includes(s.f) && isG(s.i) && isG(s.j));
      if (o < 0) continue;
      const poly = good.slice();
      poly[k] = { P, F: vf(P), name: nmk(k) };
      const S1 = nmk(sec.sides[o].i) + nmk(sec.sides[o].j), S2 = poly[side].name + poly[(side + 1) % n].name;
      const d1 = [vsub(poly[sec.sides[o].j].P, poly[sec.sides[o].i].P), vsub(poly[(side + 1) % n].P, poly[side].P)];
      if (vzero(vcross(d1[0], d1[1]))) return null;
      return { k: e.k, poly, bad: [a, k], short: S2, pair: [o, side],
        why: `Грани ${fig.F[sec.sides[o].f].name} и ${fig.F[f].name} параллельны, поэтому стороны ${S1} и ${S2} должны быть параллельны, а здесь это не так. Вершина ${nmk(k)} построена неверно.` };
    }
    return null;
  }
  // 'twice': между вершинами стороны i вставлена лишняя точка на другом ребре той же грани
  if (n > 5) return null;
  const i = e.i % n, j = (i + 1) % n, f = sec.sides[i].f;
  if (!isG(i) || !isG(j)) return null;
  const es = fig.F[f].edges.filter((x) => x !== sec.pts[i].e && x !== sec.pts[j].e);
  const ed = fig.E[es[e.e % es.length]];
  const P = vlerp(fig.V[ed.a].P, fig.V[ed.b].P, e.t);
  const nm3 = V_NAMES.find((x) => !Object.values(names).includes(x));
  const poly = good.slice(0, i + 1).concat([{ P, F: vf(P), name: nm3 }], good.slice(i + 1));
  const A = nmk(i), B = nmk(j);
  return { k: e.k, poly, bad: [i, i + 1], short: A + nm3,
    why: `Эти стороны лежат в одной грани ${fig.F[f].name}, а две плоскости пересекаются по одной прямой: на грани — не больше одной стороны сечения. ${A} и ${B} надо соединить сразу.` };
}
// читается ли рисунок с ошибкой: точки не слипаются, ошибку видно
function errVisual(task) {
  const { fig, err } = task, view = viewOf(fig.def.view.yaw, fig.def.view.pitch);
  const p2 = (F) => view.p(F).slice(0, 2);
  const vx = fig.V.map((v) => p2(v.F)), ps = err.poly.map((p) => p2(p.F));
  const xs = vx.map((p) => p[0]), ys = vx.map((p) => p[1]);
  const u = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const all = vx.concat(ps);
  for (let i = 0; i < all.length; i++) for (let j = Math.max(i + 1, vx.length); j < all.length; j++) if (Math.hypot(all[i][0] - all[j][0], all[i][1] - all[j][1]) < 0.09 * u) return 'close';
  const n = ps.length;
  for (let i = 0; i < n; i++) {
    const a = ps[i], b = ps[(i + 1) % n];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.16 * u) return 'short';
    // стороны не сливаются друг с другом и с рёбрами: иначе непонятно, на что нажали
    for (let j = 0; j < n; j++) if (j !== i && j !== (i + 1) % n && seg2(ps[j], a, b) < 0.06 * u) return 'near';
    for (const e of fig.E) {
      const d = [vx[e.b][0] - vx[e.a][0], vx[e.b][1] - vx[e.a][1]];
      if (ang2([b[0] - a[0], b[1] - a[1]], d) < 0.13 && seg2([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], vx[e.a], vx[e.b]) < 0.05 * u) return 'edge';
    }
  }
  err.poly.forEach((p, i) => { if (task.sec.pts.some((q) => veq(q.P, p.P))) return; for (const e of fig.E) { if (!onLine(p.P, fig.V[e.a].P, vsub(fig.V[e.b].P, fig.V[e.a].P)) && seg2(ps[i], vx[e.a], vx[e.b]) < 0.045 * u) err.close = true; } });
  if (err.close) return 'near-edge';
  if (err.pair) { // непараллельность видно глазом
    const d = err.pair.map((s) => [ps[(s + 1) % n][0] - ps[s][0], ps[(s + 1) % n][1] - ps[s][1]]);
    if (ang2(d[0], d[1]) < 0.3) return 'angle';
  }
  return '';
}

// ---- читается ли рисунок в «учебном» виде ----
function seg2(p, a, b) { // расстояние от точки до отрезка на плоскости
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  let t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function ang2(u, v) { // угол между направлениями (без учёта знака), 0…π/2
  const c = Math.abs(u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]) || 1);
  return Math.acos(Math.min(1, c));
}
// быстрый отсев до решателя: те же условия, что в visualCheck, но только для вершин сечения и точек условия
function quickBad(fig, sec, given) {
  const view = viewOf(fig.def.view.yaw, fig.def.view.pitch), nS = vf(sec.pl.n);
  if (Math.abs(fdot(nS, view.c)) / flen(nS) < 0.2) return true;
  const vx = fig.V.map((v) => view.p(v.F));
  const xs = vx.map((p) => p[0]), ys = vx.map((p) => p[1]);
  const u = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const ps = sec.pts.filter((p) => p.v === undefined).map((p) => ({ q: view.p(vf(p.P)), e: p.e }));
  given.forEach((g) => { if (g.kind === 'f' || g.kind === 'x') ps.push({ q: view.p(vf(g.P)), e: g.e === undefined ? -1 : g.e }); });
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i].q;
    for (const b of vx) if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.065 * u) return true;
    for (let j = 0; j < i; j++) if (Math.hypot(a[0] - ps[j].q[0], a[1] - ps[j].q[1]) < 0.065 * u) return true;
    for (let ei = 0; ei < fig.E.length; ei++) if (ei !== ps[i].e && seg2(a, vx[fig.E[ei].a], vx[fig.E[ei].b]) < 0.035 * u) return true;
  }
  return false;
}
function visualCheck(task) {
  const { fig, sec, sol, steps } = task;
  const view = viewOf(fig.def.view.yaw, fig.def.view.pitch);
  const P2 = (F) => view.p(F);
  const vx = fig.V.map((v) => P2(v.F));
  const xs = vx.map((p) => p[0]), ys = vx.map((p) => p[1]);
  const W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys), u = Math.max(W, H);
  const last = steps[steps.length - 1];
  // все точки, которые появляются на рисунках решения (и вершины сечения, и вспомогательные X, Y…)
  const used = [...new Set(steps.flatMap((s) => s.pts))];
  const sp = used.map((i) => sol.pts[i]).filter((p) => p.corner === undefined); // вершины фигуры уже есть в vx
  // сечение не видно «с ребра»
  const nS = vf(sec.pl.n);
  if (Math.abs(fdot(nS, view.c)) / flen(nS) < 0.2) return 'edge-on';
  const all = vx.concat(sp.map((p) => P2(p.F)));
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      if (Math.hypot(all[i][0] - all[j][0], all[i][1] - all[j][1]) < 0.065 * u) return 'close';
    }
  }
  for (const p of sp) {
    const q = P2(p.F);
    for (let ei = 0; ei < fig.E.length; ei++) {
      const e = fig.E[ei];
      if (onLine(p.P, fig.V[e.a].P, vsub(fig.V[e.b].P, fig.V[e.a].P))) continue;
      if (seg2(q, vx[e.a], vx[e.b]) < 0.035 * u) return 'near-edge';
    }
  }
  const sx = all.map((p) => p[0]), sy = all.map((p) => p[1]);
  if (Math.max(...sx) - Math.min(...sx) > W + 0.9 * u || Math.max(...sy) - Math.min(...sy) > H + 0.9 * u) return 'far';
  // следы пересекают рёбра под заметным углом
  const traceDir = (f) => { const d = vf(vcross(fig.F[f].pl.n, sec.pl.n)); return [fdot(d, view.r), fdot(d, view.u)]; };
  for (const tr of last.traces) {
    const td = traceDir(tr.f);
    for (const i of last.pts) {
      const p = sol.pts[i];
      const ei = p.ei !== undefined ? p.ei : i < task.given.length && task.given[i].e !== undefined ? task.given[i].e : undefined;
      if (ei === undefined || !p.planes.includes(tr.f)) continue;
      const e = fig.E[ei];
      const ed = fsub(fig.V[e.b].F, fig.V[e.a].F);
      if (ang2(td, [fdot(ed, view.r), fdot(ed, view.u)]) < 0.24) return 'angle';
    }
    // след через вершину фигуры не сливается с рёбрами этой грани, выходящими из неё
    for (const i of last.pts) {
      const c = sol.pts[i].corner;
      if (c === undefined || !sol.pts[i].planes.includes(tr.f)) continue;
      for (const ei of fig.F[tr.f].edges) {
        const e = fig.E[ei];
        if (e.a !== c && e.b !== c) continue;
        const ed = fsub(fig.V[e.b].F, fig.V[e.a].F);
        if (ang2(td, [fdot(ed, view.r), fdot(ed, view.u)]) < 0.16) return 'angle';
      }
    }
  }
  // сторона сечения не проходит на рисунке почти через чужую вершину фигуры (кажется, что плоскость идёт через неё)
  if (task.cond || task.given.some((g) => g.kind === 'v')) {
    const ps = sec.pts.map((p) => P2(vf(p.P)));
    for (let i = 0; i < ps.length; i++) {
      for (let v = 0; v < vx.length; v++) {
        if (sec.pts.some((p) => p.v === v)) continue;
        if (seg2(vx[v], ps[i], ps[(i + 1) % ps.length]) < 0.03 * u) return 'near-vertex';
      }
    }
  }
  return '';
}

// «через вершины»: вершину сечения ученик видит из условия или получает построением; одной вершины мало, если всё решается сразу
function cornerOk(T, t) {
  const known = t.sol.moves.every((m) => m.how !== 'edge' || (t.sol.pts[m.a].corner !== undefined && t.sol.pts[m.b].corner !== undefined));
  if (!known) return false;
  // вторая прямая нужна обязательно: на «достроить» есть параллельная или след
  return !T.min || t.sol.moves.some((m) => m.how === 'par' || (m.how === 'thr' && (!t.sol.pts[m.a].region.length || !t.sol.pts[m.b].region.length)));
}
// «параллельно»: условие действительно используется, и только на гранях, которые сечение пересекает
function condOk(t) {
  const c = t.sol.moves.filter((m) => m.how === 'cond');
  return c.length > 0 && c.every((m) => t.sol.crossed.includes(m.f));
}
// какие ошибки для какой фигуры составляются быстро («move» — только где есть параллельные грани)
const ERR_FOR = { tet: ['cut', 'twice'], box: ['cut', 'move', 'twice'], pri: ['cut', 'twice'], pyr: ['cut', 'twice'], hex: ['cut'], obl: ['cut', 'move', 'twice'] };
// Составление идёт попытками; genSteps после каждой делает паузу — так следующее задание готовят заранее по частям (45-prep.js).
// Порядок случайных чисел один и тот же, поэтому по одному зерну задание всегда одно и то же.
function* genSteps(typeId, seed) {
  const T = TYPE[typeId];
  const r = rngOf(seed);
  // sizes, errs — чтобы разные виды сечений и ошибок встречались одинаково часто
  const W = Object.assign({}, T, T.sizes ? { size: r.pick(T.sizes) } : {});
  if (T.errs) {
    if (Array.isArray(T.fig)) W.fig = r.pick(T.fig);
    W.errs = [r.pick(T.errs.filter((e) => ERR_FOR[W.fig].includes(e)))];
  }
  for (let at = 0; at < 6000; at++) {
    if (at) yield;
    const spec = randomSpec(W, r);
    const t = buildTask(spec, W);
    if (t.bad) continue;
    if (T.lvl === 1 && t.sol.moves.some((m) => (m.how !== 'thr' && m.how !== 'edge') || !t.sol.pts[m.a].region.length || !t.sol.pts[m.b].region.length)) continue;
    if (T.how === 'corner' && !cornerOk(T, t)) continue;
    if (t.cond && !condOk(t)) continue;
    if (T.lvl > 1 && taskMoves(t) < (T.min || 3)) continue;
    if (visualCheck(t) || (t.err && errVisual(t))) continue;
    spec.type = typeId;
    t.type = typeId;
    t.seed = seed;
    t.tries = at + 1;
    return t;
  }
  return null;
}
function genTask(typeId, seed) {
  const g = genSteps(typeId, seed);
  for (;;) { const x = g.next(); if (x.done) return x.value; }
}

// рамка рисунка: точка помещается в «учебный» вид (с небольшим запасом) — только такие точки пересечения ставим
function frameOf(task) {
  const fig = task.fig, v = viewOf(fig.def.view.yaw, fig.def.view.pitch);
  const ps = fitPoints(task).map((F) => v.p(F));
  const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const m = 0.025 * Math.max(x1 - x0, y1 - y0);
  const f = (F) => { const p = v.p(F); return p[0] >= x0 - m && p[0] <= x1 + m && p[1] >= y0 - m && p[1] <= y1 + m; };
  f.box = { v, x0, x1, y0, y1, m };
  return f;
}
// какие точки должны помещаться в «учебном» виде
function fitPoints(task) {
  const used = [...new Set(task.steps.flatMap((s) => s.pts))];
  return task.fig.V.map((v) => v.F).concat(used.map((i) => task.sol.pts[i].F));
}
