// ===== Решатель: как построить сечение тем, что разрешено ученику =====
// Ученик проводит прямые только через две точки, лежащие в плоскости одной грани (и параллельные —
// в параллельных гранях). Любая такая прямая через две точки секущей плоскости — это её след на плоскости грани.
// Значит, построение — это порядок, в котором проводятся следы на плоскостях граней.
// Состояние — набор граней с проведённым следом (не больше 2⁸ = 256 состояний), ищем самое короткое построение,
// в котором проведены следы на всех гранях, пересекаемых сечением (это и есть стороны сечения).
//
// Ходы (how):
//   'thr'  — прямая через две известные точки a, b;
//   'par'  — через t параллельно следу на параллельной грани ref;
//   'cond' — через t параллельно прямой ab из условия («параллельно прямой ab» или «параллельно плоскости», ab — её след);
//   'edge' — рисовать нечего: сторона сечения — ребро, обе его вершины уже известны.
// У хода 'par' с полем edge прямая совпадает с ребром фигуры — рисовать тоже нечего.

const RANGE_GEN = 1.75;
const freeMove = (m) => m.how === 'edge' || m.edge !== undefined;

// o: { par — можно ли проводить параллельные; cond — условие {k: 'pl' | 'ln', vs: [номера вершин]};
//      start — маска граней, где след уже проведён; known — точки, которые уже есть на рисунке; inRange(F) — какие точки годятся }
function solveSection(fig, given, sec, o) {
  if (typeof o !== 'object' || !o) o = { par: !!o };
  const S = sec.pl, cond = o.cond || null;
  const pts = [], byKey = new Map();
  const add = (P, kind, extra) => {
    const k = vkey(P);
    if (byKey.has(k)) return byKey.get(k);
    const F = vf(P);
    const planes = planesOf(fig, P);
    const inside = insideFig(fig, P);
    const p = Object.assign({ P, F, kind, planes, region: inside ? planes.slice() : [] }, extra || {});
    pts.push(p);
    byKey.set(k, pts.length - 1);
    return pts.length - 1;
  };
  given.forEach((g) => add(g.P, 'g', Object.assign({ name: g.name }, g.kind === 'v' ? { corner: g.v } : {})));
  // точки, которые даёт след на плоскости грани: пересечения секущей плоскости с прямыми рёбер этой грани
  const inS = fig.V.map((v) => inPlane(v.P, S));
  const edgeIn = fig.E.map((e) => inS[e.a] && inS[e.b]); // ребро целиком в секущей плоскости
  const edgeX = fig.E.map((e, ei) => {
    const a = fig.V[e.a].P, b = fig.V[e.b].P;
    const den = vdot(S.n, vsub(b, a));
    if (den.n === 0n) return -1;
    if (inS[e.a]) return add(a, 'c', { corner: e.a });
    if (inS[e.b]) return add(b, 'c', { corner: e.b });
    const t = qdiv(qsub(S.c, vdot(S.n, a)), den);
    const P = vadd(a, vmul(vsub(b, a), t));
    const F = vf(P);
    if (flen(fsub(F, fig.cf)) > RANGE_GEN * fig.R) return -1;
    const inSeg = qsgn(t) > 0 && qcmp(t, Q1) < 0;
    if (!inSeg && o.inRange && !o.inRange(F)) return -1;
    return add(P, inSeg ? 'v' : 'a', { ei, t: qf(t) });
  });
  const idx = (P) => byKey.get(vkey(P));
  const poly = sec.pts.map((p) => idx(p.P)); // вершины сечения — номера точек
  const hasTrace = fig.F.map((f) => !vzero(vcross(f.pl.n, S.n)));
  // след на плоскости грани совпадает с её ребром
  const traceEdge = fig.F.map((f) => f.edges.find((ei) => edgeIn[ei]));
  // что даёт след на грани; ребро-след — только свои вершины: пересечения двух рёбер сами на рисунке не появляются
  const rev = fig.F.map((f, fi) => {
    const r = f.edges.map((ei) => edgeX[ei]).filter((i) => i >= 0), te = traceEdge[fi];
    return te === undefined ? r : r.filter((i) => pts[i].corner === fig.E[te].a || pts[i].corner === fig.E[te].b);
  });
  const bitsOf = (f) => (traceEdge[f] === undefined ? 1 << f : fig.E[traceEdge[f]].faces.reduce((m, g) => m | (1 << g), 0));
  const crossed = sec.sides.flatMap((s) => (s.f2 === undefined ? [s.f] : [s.f, s.f2]));
  const goal = crossed.reduce((m, f) => m | (1 << f), 0);
  const nF = fig.F.length;
  const start = o.start || 0;
  const base = given.map((g, i) => i);
  (o.known || []).forEach((P) => { const i = idx(P); if (i !== undefined && !base.includes(i)) base.push(i); });
  const known = (mask) => {
    const s = new Set(base);
    for (let f = 0; f < nF; f++) if (mask & (1 << f)) rev[f].forEach((i) => s.add(i));
    return [...s];
  };
  const isAux = (i) => !pts[i].region.length;
  const dist = (i, j) => flen(fsub(pts[i].F, pts[j].F));
  const rk = (i) => (i < given.length ? i : 3); // при равенстве — сначала точки условия по порядку (K, L, M)
  const refs = fig.F.map((f, i) => (cond && hasTrace[i] ? condRef(fig, cond, i) : null));

  // лучший ход на грани f из состояния mask
  function moveOn(mask, f) {
    if (!hasTrace[f]) return null;
    const cand = known(mask).filter((i) => pts[i].planes.includes(f));
    const te = traceEdge[f];
    let best = null;
    if (te !== undefined) {
      const e = fig.E[te], a = cand.find((i) => pts[i].corner === e.a), b = cand.find((i) => pts[i].corner === e.b);
      if (a !== undefined && b !== undefined) return { f, how: 'edge', a, b, ei: te, cost: 0.02, tie: 0 };
    } else if (cand.length >= 2) {
      for (let x = 0; x < cand.length; x++) {
        for (let y = x + 1; y < cand.length; y++) {
          const a = cand[x], b = cand[y];
          const aux = (isAux(a) ? 1 : 0) + (isAux(b) ? 1 : 0);
          const cost = 1 + 0.3 * aux;
          const tie = (pts[a].kind === 'g' ? 0 : 0.01) + (pts[b].kind === 'g' ? 0 : 0.01) - dist(a, b) / fig.R * 0.001 + 0.002 * (rk(a) + rk(b));
          if (!best || cost + tie < best.cost + best.tie) best = { f, how: 'thr', a, b, cost, tie };
        }
      }
    }
    if (o.par && cand.length >= 1 && crossed.includes(f)) {
      parOf(fig, f).forEach((g) => {
        if (!(mask & (1 << g)) || !crossed.includes(g)) return;
        cand.forEach((t) => {
          const cost = 1 + (isAux(t) ? 0.3 : 0) + 0.05;
          const tie = pts[t].kind === 'g' ? 0 : 0.01;
          if (!best || cost + tie < best.cost + best.tie) best = Object.assign({ f, how: 'par', t, ref: g, cost, tie }, te !== undefined ? { edge: te } : {});
        });
      });
    }
    if (refs[f] && te === undefined) {
      cand.forEach((t) => {
        const cost = 1 + (isAux(t) ? 0.3 : 0) + (refs[f].via === f ? 0.03 : 0.04);
        const tie = pts[t].kind === 'g' ? 0 : 0.01;
        if (!best || cost + tie < best.cost + best.tie) best = { f, how: 'cond', t, a: refs[f].a, b: refs[f].b, via: refs[f].via, cost, tie };
      });
    }
    return best;
  }

  const N = 1 << nF;
  const D = new Array(N).fill(Infinity), prev = new Array(N).fill(null), done = new Array(N).fill(false);
  D[start] = 0;
  for (;;) {
    let m = -1;
    for (let i = 0; i < N; i++) if (!done[i] && D[i] < Infinity && (m < 0 || D[i] < D[m])) m = i;
    if (m < 0) break;
    done[m] = true;
    if ((m & goal) === goal) {
      const moves = [];
      for (let x = m; x !== start; x = prev[x].from) moves.unshift(prev[x].mv);
      return { pts, moves, crossed, edgeX, poly, cost: D[m] };
    }
    for (let f = 0; f < nF; f++) {
      if (m & (1 << f)) continue;
      const mv = moveOn(m, f);
      if (!mv) continue;
      const nm2 = m | bitsOf(f), nd = D[m] + mv.cost + mv.tie;
      if (nd < D[nm2] - 1e-12) { D[nm2] = nd; prev[nm2] = { from: m, mv }; }
    }
  }
  return null;
}

// Условие «параллельно» на плоскости грани f: какой прямой ab (номера вершин фигуры) параллелен след секущей плоскости.
// via — грань, в плоскости которой лежит ab (сама f или параллельная ей); null — подсказать нечего.
function condRef(fig, cond, f) {
  const inF = (g) => cond.vs.filter((v) => fig.F[g].vs.includes(v));
  if (cond.k === 'pl') {
    for (const g of [f].concat(parOf(fig, f))) {
      const w = inF(g);
      if (w.length >= 2) return { a: w[0], b: w[1], via: g };
    }
    return null;
  }
  const [a, b] = cond.vs;
  if (vdot(fig.F[f].pl.n, vsub(fig.V[b].P, fig.V[a].P)).n !== 0n) return null;
  return { a, b, via: inF(f).length === 2 ? f : -1 };
}
// вершины фигуры в плоскости условия, по порядку обхода; имя — как у грани или по трём (четырём) вершинам
function condVerts(fig, c) {
  if (c.k === 'ln') return c.vs;
  const pl = planeOf(fig.V[c.vs[0]].P, fig.V[c.vs[1]].P, fig.V[c.vs[2]].P);
  const f = fig.F.find((ff) => inPlane(fig.V[c.vs[0]].P, ff.pl) && inPlane(fig.V[c.vs[1]].P, ff.pl) && inPlane(fig.V[c.vs[2]].P, ff.pl));
  if (f) return f.vs;
  const sec = sectionPl(fig, pl);
  return sec.pts.filter((p) => p.v !== undefined).map((p) => p.v);
}
const condName = (fig, cond) => cond.vs.map((v) => fig.V[v].name).join('');

// ===== Шаги решения с объяснениями =====
// Шаг: что добавить на рисунок (точки, следы, продолжения рёбер, стороны) и текст «что делаем и почему».
const V_NAMES = ['N', 'P', 'Q', 'R', 'T', 'G', 'H'], X_NAMES = ['X', 'Y', 'Z', 'U', 'V', 'W'];
// Тексты считаются по текущему языку в момент показа (get text): язык можно сменить посреди решения. Сами фразы — в 06-words-steps.js.
const andList = (a, id) => window.L10N.join(id || LANG.ui, a);
const eN = (x) => U('wEdge', { x }); // ребро в перечислении; по-французски — [AB]
const sents = (...a) => a.filter(Boolean).join(LANG.ui === 'zh' ? '' : ' ');

// «пересекает рёбра AB и BC в точках N и P», «проходит через вершину C» — что даёт новая прямая.
// list — [{name, edge?}]: точка внутри ребра или вершина фигуры
function hitsText(list) {
  const e = list.filter((x) => x.edge), c = list.filter((x) => !x.edge);
  const a = [];
  if (e.length) a.push(U('hE', { n: e.length, e: andList(e.map((x) => eN(x.edge))), p: andList(e.map((x) => x.name)) }));
  if (c.length) a.push(U('hV', { n: c.length, v: andList(c.map((x) => x.name)) }));
  return a.join(LANG.ui === 'zh' ? '，' : window.L10N.rules[LANG.ui].and);
}
// почему через t проводят прямую, параллельную ab из условия, в плоскости грани f
function condWhy(fig, cond, m, short) {
  const p = { ab: fig.V[m.a].name + fig.V[m.b].name, f: fig.F[m.f].name, q: condName(fig, cond) };
  if (m.via >= 0) p.g = fig.F[m.via].name;
  if (cond.k === 'pl') return U(m.via === m.f ? (short ? 'wPlS' : 'wPl') : short ? 'wPl2S' : 'wPl2', p);
  return U(m.via === m.f ? (short ? 'wLnS' : 'wLn') : 'wLn2', p);
}

function buildSteps(fig, given, sec, sol, cond) {
  const pts = sol.pts;
  const S = { pts: new Set(), traces: [], exts: [], sides: [] };
  const names = {};
  given.forEach((g, i) => { names[i] = g.name; });
  pts.forEach((p, i) => { if (p.corner !== undefined) names[i] = fig.V[p.corner].name; });
  let vn = 0, xn = 0;
  const namedOrder = [];
  const nameOf = (i) => {
    if (!(i in names)) namedOrder.push(i);
    if (!(i in names)) names[i] = pts[i].kind === 'v' ? (V_NAMES[vn++] || 'V' + vn) : (X_NAMES[xn++] || 'X' + xn);
    return names[i];
  };
  const F = (f) => fig.F[f].name;
  const rank = (i) => (i < given.length ? i : namedOrder.includes(i) ? 10 + namedOrder.indexOf(i) : 100);
  const steps = [];
  const snap = (o, say) => steps.push(Object.defineProperty(Object.assign({
    pts: [...S.pts], traces: S.traces.slice(), exts: S.exts.slice(), sides: S.sides.slice(),
  }, o), 'text', { get: say, enumerable: true }));
  given.forEach((g, i) => S.pts.add(i));
  const vfirst = given.map((g, i) => i);
  snap({ hl: { pts: vfirst } }, () => {
    const g = givenText(fig, given, LANG.ui);
    return cond ? U(cond.k === 'pl' ? 'sGivenPl' : 'sGivenLn', { g, a: andList(given.map((x) => x.name)), q: condName(fig, cond) }) : U('sGiven', { g, p: given.map((x) => x.name).join('') });
  });

  const revealedBy = {}; // точка → грань, след на которой её дал
  const sideOf = (f) => sec.sides.find((s) => s.f === f || s.f2 === f);
  const sideIdx = (f) => { const s = sideOf(f); return [sol.poly[s.i], sol.poly[s.j]]; };
  const traceName = {}; // грань → как назвать проведённую прямую
  // имена точек известны только к концу хода — список готовим сразу, слова — при показе
  const hits = (list) => (list.map((i) => (pts[i].corner !== undefined ? { name: names[i] } : { name: names[i], edge: fig.E[pts[i].ei].name })));

  for (const mv of sol.moves) {
    const f = mv.f, cr = sol.crossed.includes(f);
    if (mv.how === 'edge') {
      const nmE = fig.E[mv.ei].name;
      fig.E[mv.ei].faces.forEach((g) => { rev(g); traceName[g] = nmE; });
      S.sides.push(f);
      const p = { a: names[mv.a], b: names[mv.b], e: nmE };
      snap({ hl: { pts: [mv.a, mv.b] } }, () => U('sEdge', p));
      continue;
    }
    const need = mv.how === 'thr' ? [mv.a, mv.b] : [mv.t];
    for (const p of need) {
      if (S.pts.has(p)) continue;
      // точка на продолжении ребра: продлеваем след и ребро
      const g = revealedBy[p];
      const ei = pts[p].ei;
      if (ei === undefined) { S.pts.add(p); continue; } // вершина фигуры на уже проведённом следе
      const other = fig.E[ei].faces.find((x) => x !== g);
      const nmP = nameOf(p);
      S.pts.add(p);
      S.exts.push({ e: ei, p });
      const q = { l: traceName[g], e: fig.E[ei].name, f: F(g), x: nmP, g: F(pts[p].planes.includes(mv.f) ? mv.f : other) };
      snap({ hl: { pts: [p], ext: ei, trace: g } }, () => U('sExt', q));
    }
    const newV = cr ? sideIdx(f) : [];
    rev(f);
    let say;
    if (mv.how === 'thr') {
      const fresh = newV.filter((i) => !S.pts.has(i));
      if (cr && !fresh.length) { mv.a = newV[0]; mv.b = newV[1]; }
      if (rank(mv.b) < rank(mv.a)) { const x = mv.a; mv.a = mv.b; mv.b = x; }
      const a = nameOf(mv.a), b = nameOf(mv.b);
      const ab = a + b;
      traceName[f] = ab;
      fresh.forEach((i) => nameOf(i));
      const p = { a, b, ab, f: F(f) };
      if (cr && !fresh.length) say = () => U('sJoin', p);
      else if (cr) {
        const h = hits(fresh);
        p.sn = newV.map((i) => names[i]).join('');
        say = () => U('sLine', Object.assign({ hits: hitsText(h) }, p));
      } else say = () => U('sTrace', p);
      S.traces.push({ f, via: [mv.a, mv.b] });
    } else {
      const t = nameOf(mv.t);
      const fresh = newV.filter((i) => !S.pts.has(i));
      fresh.forEach((i) => nameOf(i));
      const sn = newV.map((i) => names[i]).join('');
      const [r1, r2] = mv.how === 'par' ? sideIdx(mv.ref).sort((x, y) => rank(x) - rank(y)).map((i) => names[i]) : [fig.V[mv.a].name, fig.V[mv.b].name];
      const g = mv.ref, r = r1 + r2;
      const why = () => (mv.how === 'par' ? U('wPar', { g: F(g), f: F(f) }) : condWhy(fig, cond, mv));
      if (mv.edge !== undefined) {
        const en = fig.E[mv.edge].name;
        say = () => sents(why(), U('sParEdge', { t, r, e: en }));
        fig.E[mv.edge].faces.forEach((x) => { rev(x); traceName[x] = en; });
      } else {
        const h = hits(fresh), thru = cr && !fresh.length ? names[newV.find((i) => i !== mv.t)] : '';
        say = () => sents(why(), U('sPar', { t, r }), !cr ? U('sMiss', { f: F(f) }) : thru ? U('sParThru', { p: thru, sn }) : U('sParHits', { hits: hitsText(h), sn }));
        traceName[f] = cr ? sn : t + '…';
        S.traces.push(Object.assign({ f, via: [mv.t] }, mv.how === 'par' ? { par: mv.ref } : { ref: [mv.a, mv.b] }));
      }
    }
    newV.forEach((i) => S.pts.add(i));
    if (cr) S.sides.push(f);
    snap({ hl: { pts: newV.concat(mv.how === 'thr' ? [] : [mv.t]), trace: f } }, say);
  }

  function rev(f) { fig.F[f].edges.forEach((ei) => { const i = sol.edgeX[ei]; if (i >= 0 && !(i in revealedBy)) revealedBy[i] = f; }); }

  const poly = sol.poly.map((i) => names[i]);
  const pn = startName(poly, given);
  const pp = parallelSides(fig, sec).map(([a, b]) => ({ a: sideName(sec, a, names, sol), b: sideName(sec, b, names, sol) }));
  snap({ hl: { pts: [] }, fill: true }, () => sents(U('sEnd', { t: polyName(poly.length), p: pn }), pp.length && U('sEndPar', { l: pp.map((x) => U('parItem', x)).join(LANG.ui === 'zh' ? '，' : ', ') })));
  return { steps, names, poly: pn };
}

// имя многоугольника: начиная с первой точки условия, в порядке обхода
function startName(poly, given) {
  const n = poly.length;
  let s = 0;
  for (const g of given) { const k = poly.indexOf(g.name); if (k >= 0) { s = k; break; } }
  const fw = [], bw = [];
  for (let i = 0; i < n; i++) { fw.push(poly[(s + i) % n]); bw.push(poly[(s - i + n) % n]); }
  // направление — то, где следующая буква раньше по алфавиту условия (KL…, а не KM…)
  const rank = (x) => { const k = given.findIndex((g) => g.name === x); return k < 0 ? 10 + x.charCodeAt(0) : k; };
  return (rank(fw[1]) <= rank(bw[1]) ? fw : bw).join('');
}
function parallelSides(fig, sec) {
  const out = [];
  const fs = (s) => (s.f2 === undefined ? [s.f] : [s.f, s.f2]);
  sec.sides.forEach((a, i) => sec.sides.forEach((b, j) => {
    if (i < j && fs(a).some((f) => fs(b).some((g) => parOf(fig, f).includes(g)))) out.push([i, j]);
  }));
  return out;
}
function sideName(sec, k, names, sol) {
  const s = sec.sides[k];
  return names[sol.poly[s.i]] + names[sol.poly[s.j]];
}

// условие задачи словами: где лежат точки. id — язык: на экране задания — язык заданий, в шаге «Дано» — язык интерфейса
function givenText(fig, given, id) {
  id = id || LANG.task;
  const say = (k, p) => sayIn(id, id, k, p);
  const vs = given.filter((g) => g.kind === 'v').map((g) => g.name);
  const out = given.filter((g) => g.kind !== 'v').map((g) => {
    if (g.kind === 'e') return say('gE', { p: g.name, e: fig.E[g.e].name });
    if (g.kind === 'f') return say('gF', { p: g.name, f: fig.F[g.f].name });
    const e = fig.E[g.e];
    return say('gX', { p: g.name, e: e.name, v: g.t > 1 ? fig.V[e.b].name : fig.V[e.a].name });
  });
  if (vs.length) out.push(say('gV', { n: vs.length, v: andList(vs, id), of: say('ofs_' + fig.kind) }));
  return say('gAll', { g: out.join(id === 'zh' ? '，' : ', ') });
}

// ===== «Один шаг»: что делать дальше, если на рисунке уже есть построения ученика =====
// Смотрим, какие следы секущей плоскости уже проведены и какие её точки уже отмечены, и продолжаем кратчайшим путём.
// Возвращает {text, act, pts, line?} — act: действия построения ([['l', a, b], …], номера точек cons),
// или {done: true, ids, text}, если все вершины сечения уже на рисунке.
function nextStep(task, cons) {
  const { fig, sec, given, cond } = task;
  let start = 0;
  cons.lines.forEach((L) => {
    if (L.kind === 'e' || !inPlane(L.p, sec.pl) || !inPlane(vadd(L.p, L.d), sec.pl)) return;
    L.planes.forEach((f) => { start |= 1 << f; });
  });
  const known = cons.pts.filter((p) => p.kind === 'a' && inPlane(p.P, sec.pl)).map((p) => p.P);
  const sol = solveSection(fig, given, sec, { par: fig.par.length > 0, cond, start, known, inRange: (F) => cons.inRange(F) });
  if (!sol) return null;
  const idOf = (P) => { const k = vkey(P); return cons.keys.has(k) ? cons.keys.get(k) : -1; };
  const nmOf = (i) => cons.pts[i].name;
  let pre = () => ''; // слова — при показе, на текущем языке
  for (const m of sol.moves) {
    if (freeMove(m)) {
      if (m.how === 'par') { const s = sec.sides.find((x) => x.f === m.f || x.f2 === m.f); const p = { e: fig.E[s.e].name, g: fig.F[m.ref].name, f: fig.F[m.f].name }; pre = () => U('oEdge', p); }
      continue;
    }
    const need = m.how === 'thr' ? [m.a, m.b] : [m.t];
    for (const p of need) {
      if (idOf(sol.pts[p].P) >= 0) continue;
      // точки на рисунке нет (построение без подсказки): продлить ребро и отметить пересечение
      const ei = sol.pts[p].ei, e = fig.E[ei];
      const li = cons.lines.findIndex((L) => L.kind !== 'e' && onLine(sol.pts[p].P, L.p, L.d) && inPlane(vadd(L.p, L.d), sec.pl) && inPlane(L.p, sec.pl) && L.planes.some((f) => e.faces.includes(f)));
      if (li < 0) return null;
      const f = cons.lines[li].planes.find((x) => e.faces.includes(x));
      return { act: [['e', ei], ['x', li, ei]], kind: 'x', ei, li, f, pre };
    }
    if (m.how === 'thr') return { act: [['l', idOf(sol.pts[m.a].P), idOf(sol.pts[m.b].P)]], kind: 'thr', f: m.f, cr: sol.crossed.includes(m.f), pre };
    const t = idOf(sol.pts[m.t].P);
    if (m.how === 'cond') return { act: [['p', t, m.a, m.b]], kind: 'cond', m, f: m.f, cr: sol.crossed.includes(m.f), pre };
    const s = sec.sides.find((x) => x.f === m.ref || x.f2 === m.ref);
    const a = idOf(sec.pts[s.i].P), b = idOf(sec.pts[s.j].P);
    if (a < 0 || b < 0) return null;
    return { act: [['p', t, a, b]], kind: 'par', f: m.f, ref: m.ref, cr: sol.crossed.includes(m.f), pre };
  }
  const ids = sec.pts.map((p) => idOf(p.P));
  if (ids.some((i) => i < 0)) return null;
  return { done: true, ids, get text() { return U('oAll', { l: startName(ids.map(nmOf), given).split(/(?=[A-Z])/).join(', ') }); } };
}

// Текст шага — коротко (на телефоне 3–4 строки): что сделали и почему. r — итог Cons.step
function stepSay(task, cons, st, r) {
  const { fig, cond, sec } = task;
  const n = (i) => cons.pts[i].name, F = (f) => fig.F[f].name;
  const L = cons.lines[r.line], a = st.act[0];
  const inSec = (i) => sec.pts.some((p) => vkey(p.P) === vkey(cons.pts[i].P));
  // вершины сечения на проведённой прямой: они и дают сторону
  const on = L.pts.filter(inSec), fresh = r.fresh.filter((i) => inSec(i));
  const side = on.length === 2 && st.cr ? U('oSide', { s: n(on[0]) + n(on[1]) }) : '';
  const got = fresh.length ? U('oNew', { n: fresh.length, p: andList(fresh.map(n)) }) : '';
  if (st.kind === 'x') {
    const X = n(cons.keys.get(vkey(lineX(L.p, L.d, cons.lines[st.ei].p, cons.lines[st.ei].d))));
    const ps = L.kind === 'l' ? [L.a, L.b] : L.pts.filter((i) => n(i) !== X).slice(0, 2);
    return sents(st.pre(), U('oX', { l: ps.length === 2 ? U('wLine', { x: n(ps[0]) + n(ps[1]) }) : U('oDrawn'), e: fig.E[st.ei].name, f: F(st.f), x: X }));
  }
  if (st.kind === 'thr') {
    const p = { a: n(a[1]), b: n(a[2]), ab: n(a[1]) + n(a[2]), f: F(st.f) };
    return st.cr ? sents(st.pre(), U('oJoin', p), got, side) : sents(st.pre(), U('oTrace', p));
  }
  const t = n(a[1]), ab = n(a[2]) + n(a[3]);
  if (st.kind === 'par') return sents(st.pre(), U('oPar', { g: F(st.ref), f: F(st.f), t, ab }), got);
  return sents(st.pre(), condWhy(fig, cond, st.m, true), U('oCond', { t }), got);
}
