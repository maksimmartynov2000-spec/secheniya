// ===== Типы заданий и генератор =====
// Задание задаётся «спецификацией»: фигура, размеры, три точки (на ребре, в грани, на продолжении ребра).
// Генератор перебирает случайные спецификации по зерну, пока не найдёт подходящую:
// нужное сечение, вершины сечения внутри рёбер, построение не длиннее 7 ходов, рисунок читается
// (точки не слипаются, не лежат почти на чужих рёбрах, прямые пересекаются под заметным углом).

const SECTIONS = [
  { id: 'tet', title: 'Пирамида', sub: 'треугольная пирамида DABC' },
  { id: 'box', title: 'Параллелепипед', sub: 'прямоугольный параллелепипед ABCDA₁B₁C₁D₁' },
  { id: 'oth', title: 'Другие фигуры', sub: 'призма и четырёхугольная пирамида' },
];

const TYPES = [
  { id: 't1', sec: 'tet', fig: 'tet', lvl: 1, name: 'Треугольник у вершины', how: 'vertex', size: 3 },
  { id: 't2', sec: 'tet', fig: 'tet', lvl: 2, name: 'Четырёхугольник', how: 'edges', size: 4 },
  { id: 't3', sec: 'tet', fig: 'tet', lvl: 3, name: 'Точка на продолжении ребра', how: 'ext' },
  { id: 't4', sec: 'tet', fig: 'tet', lvl: 3, name: 'Точка в грани', how: 'face' },
  { id: 'b1', sec: 'box', fig: 'box', lvl: 1, name: 'Треугольник у вершины', how: 'vertex', size: 3 },
  { id: 'b2', sec: 'box', fig: 'box', lvl: 2, name: 'Четырёхугольник', how: 'edges', size: 4 },
  { id: 'b3', sec: 'box', fig: 'box', lvl: 2, name: 'Пятиугольник', how: 'edges', size: 5 },
  { id: 'b4', sec: 'box', fig: 'box', lvl: 3, name: 'Шестиугольник', how: 'edges', size: 6 },
  { id: 'b5', sec: 'box', fig: 'box', lvl: 3, name: 'Точка в грани', how: 'face' },
  { id: 'r1', sec: 'oth', fig: 'pri', lvl: 1, name: 'Призма: треугольник у вершины', how: 'vertex', size: 3 },
  { id: 'r2', sec: 'oth', fig: 'pri', lvl: 2, name: 'Призма: четырёхугольник', how: 'edges', size: 4 },
  { id: 'r3', sec: 'oth', fig: 'pri', lvl: 3, name: 'Призма: пятиугольник', how: 'edges', size: 5 },
  { id: 'q1', sec: 'oth', fig: 'pyr', lvl: 1, name: 'SABCD: треугольник у вершины', how: 'vertex', size: 3 },
  { id: 'q2', sec: 'oth', fig: 'pyr', lvl: 2, name: 'SABCD: четырёхугольник', how: 'edges', size: 4 },
  { id: 'q3', sec: 'oth', fig: 'pyr', lvl: 3, name: 'SABCD: пятиугольник', how: 'edges', size: 5 },
];
const TYPE = {};
TYPES.forEach((t) => { TYPE[t.id] = t; });
const LVL_NAME = { 1: 'Уровень 1 · соединяем точки', 2: 'Уровень 2 · метод следов и параллельные грани', 3: 'Уровень 3 · сложнее' };

const T_IN = ['1/4', '1/3', '2/5', '1/2', '3/5', '2/3', '3/4'];
const T_OUT = ['-1/2', '-1/3', '-2/5', '4/3', '3/2', '7/5'];
const MAX_MOVES = 7;

function dimsFor(kind, r) {
  if (kind === 'box') return { w: r.int(4, 8), d: r.int(3, 6), h: r.int(3, 7) };
  if (kind === 'pri') return { h: r.int(4, 8) };
  if (kind === 'pyr') return { h: r.int(6, 9) };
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

// спецификация → фигура и точки условия
function specGiven(spec) {
  const fig = makeFig(spec.fig, spec.dims);
  const given = spec.G.map((g, i) => {
    const name = g.name || 'KLM'[i];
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
  return { fig, given };
}
// спецификация → задание {spec, fig, given, sec, sol, steps} или {bad}
function buildTask(spec, want) {
  const { fig, given } = specGiven(spec);
  const sec = sectionOf(fig, given[0].P, given[1].P, given[2].P);
  if (sec.bad) return { bad: sec.bad };
  if (want && want.size && sec.pts.length !== want.size) return { bad: 'size' };
  const sol = solveSection(fig, given, sec, fig.par.length > 0);
  if (!sol) return { bad: 'nosol' };
  if (sol.moves.length > MAX_MOVES) return { bad: 'long' };
  const st = buildSteps(fig, given, sec, sol);
  return { spec, fig, given, sec, sol, steps: st.steps, names: st.names, poly: st.poly };
}

function randomSpec(T, r) {
  const fig = makeFig(T.fig, dimsFor(T.fig, r));
  const spec = { fig: T.fig, dims: fig.dims, G: [] };
  const nE = fig.E.length;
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
  if (nE < 3) throw new Error('мало рёбер');
  return spec;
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
  const sp = used.map((i) => sol.pts[i]);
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
  }
  return '';
}

function genTask(typeId, seed) {
  const T = TYPE[typeId];
  const r = rngOf(seed);
  for (let at = 0; at < 6000; at++) {
    const spec = randomSpec(T, r);
    const t = buildTask(spec, T);
    if (t.bad) continue;
    if (T.lvl === 1 && t.sol.moves.some((m) => m.how !== 'thr' || !t.sol.pts[m.a].region.length || !t.sol.pts[m.b].region.length)) continue;
    if (T.lvl > 1 && t.sol.moves.length < 3) continue;
    if (visualCheck(t)) continue;
    spec.type = typeId;
    t.type = typeId;
    t.seed = seed;
    t.tries = at + 1;
    return t;
  }
  return null;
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
