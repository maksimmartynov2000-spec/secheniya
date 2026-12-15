// ===== Решатель: как построить сечение тем, что разрешено ученику =====
// Ученик проводит прямые только через две точки, лежащие в плоскости одной грани (и параллельные —
// в параллельных гранях). Любая такая прямая через две точки секущей плоскости — это её след на плоскости грани.
// Значит, построение — это порядок, в котором проводятся следы на плоскостях граней.
// Состояние — набор граней с проведённым следом (не больше 2⁶ = 64 состояний), ищем самое короткое построение,
// в котором проведены следы на всех гранях, пересекаемых сечением (это и есть стороны сечения).

const RANGE_GEN = 1.75;

function solveSection(fig, given, sec, allowPar) {
  const S = sec.pl;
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
  given.forEach((g) => add(g.P, 'g', { name: g.name }));
  // точки, которые даёт след на плоскости грани: пересечения секущей плоскости с прямыми рёбер этой грани
  const edgeX = fig.E.map((e, ei) => {
    const a = fig.V[e.a].P, b = fig.V[e.b].P;
    const den = vdot(S.n, vsub(b, a));
    if (den.n === 0n) return -1;
    const t = qdiv(qsub(S.c, vdot(S.n, a)), den);
    const P = vadd(a, vmul(vsub(b, a), t));
    if (flen(fsub(vf(P), fig.cf)) > RANGE_GEN * fig.R) return -1;
    const inSeg = qsgn(t) > 0 && qcmp(t, Q1) < 0;
    return add(P, inSeg ? 'v' : 'a', { ei, t: qf(t) });
  });
  const hasTrace = fig.F.map((f) => !vzero(vcross(f.pl.n, S.n)));
  const rev = fig.F.map((f) => f.edges.map((ei) => edgeX[ei]).filter((i) => i >= 0));
  const crossed = sec.sides.map((s) => s.f);
  const goal = crossed.reduce((m, f) => m | (1 << f), 0);
  const nF = fig.F.length;
  const known = (mask) => {
    const s = new Set(given.map((g, i) => i));
    for (let f = 0; f < nF; f++) if (mask & (1 << f)) rev[f].forEach((i) => s.add(i));
    return [...s];
  };
  const isAux = (i) => !pts[i].region.length;
  const dist = (i, j) => flen(fsub(pts[i].F, pts[j].F));
  const rk = (i) => (i < given.length ? i : 3); // при равенстве — сначала точки условия по порядку (K, L, M)

  // лучший ход на грани f из состояния mask
  function moveOn(mask, f) {
    if (!hasTrace[f]) return null;
    const cand = known(mask).filter((i) => pts[i].planes.includes(f));
    let best = null;
    if (cand.length >= 2) {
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
    if (allowPar && cand.length >= 1 && crossed.includes(f)) {
      parOf(fig, f).forEach((g) => {
        if (!(mask & (1 << g)) || !crossed.includes(g)) return;
        cand.forEach((t) => {
          const cost = 1 + (isAux(t) ? 0.3 : 0) + 0.05;
          const tie = pts[t].kind === 'g' ? 0 : 0.01;
          if (!best || cost + tie < best.cost + best.tie) best = { f, how: 'par', t, ref: g, cost, tie };
        });
      });
    }
    return best;
  }

  const N = 1 << nF;
  const D = new Array(N).fill(Infinity), prev = new Array(N).fill(null), done = new Array(N).fill(false);
  D[0] = 0;
  for (;;) {
    let m = -1;
    for (let i = 0; i < N; i++) if (!done[i] && D[i] < Infinity && (m < 0 || D[i] < D[m])) m = i;
    if (m < 0) break;
    done[m] = true;
    if ((m & goal) === goal) {
      const moves = [];
      for (let x = m; x; x = prev[x].from) moves.unshift(prev[x].mv);
      return { pts, moves, crossed, edgeX, cost: D[m] };
    }
    for (let f = 0; f < nF; f++) {
      if (m & (1 << f)) continue;
      const mv = moveOn(m, f);
      if (!mv) continue;
      const nm2 = m | (1 << f), nd = D[m] + mv.cost + mv.tie;
      if (nd < D[nm2] - 1e-12) { D[nm2] = nd; prev[nm2] = { from: m, mv }; }
    }
  }
  return null;
}

// ===== Шаги решения с объяснениями =====
// Шаг: что добавить на рисунок (точки, следы, продолжения рёбер, стороны) и текст «что делаем и почему».
const V_NAMES = ['N', 'P', 'Q', 'R', 'T'], X_NAMES = ['X', 'Y', 'Z', 'U', 'V', 'W'];
const pl2 = (n) => (n === 1 ? 'точке' : 'точках');
const andList = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1]);

function buildSteps(fig, given, sec, sol) {
  const pts = sol.pts;
  const S = { pts: new Set(), traces: [], exts: [], sides: [] };
  const names = {};
  given.forEach((g, i) => { names[i] = g.name; });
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
  const snap = (o) => steps.push(Object.assign({
    pts: [...S.pts], traces: S.traces.slice(), exts: S.exts.slice(), sides: S.sides.slice(),
  }, o));
  given.forEach((g, i) => S.pts.add(i));
  const vfirst = given.map((g, i) => i);
  snap({ text: 'Дано: ' + givenText(fig, given) + ' Секущая плоскость (' + given.map((g) => g.name).join('') + ') пересекает каждую грань не больше чем по одному отрезку — их и ищем.', hl: { pts: vfirst } });

  const revealedBy = {}; // точка → грань, след на которой её дал
  const sideOf = (f) => sec.sides.find((s) => s.f === f);
  const sideIdx = (f) => { const s = sideOf(f); return [sol.edgeX[sec.pts[s.i].e], sol.edgeX[sec.pts[s.j].e]]; };
  const traceName = {}; // грань → как назвать проведённую прямую

  for (const mv of sol.moves) {
    const need = mv.how === 'thr' ? [mv.a, mv.b] : [mv.t];
    for (const p of need) {
      if (S.pts.has(p)) continue;
      // точка на продолжении ребра: продлеваем след и ребро
      const g = revealedBy[p];
      const ei = pts[p].ei;
      const other = fig.E[ei].faces.find((x) => x !== g);
      const nmP = nameOf(p);
      S.pts.add(p);
      S.exts.push({ e: ei, p });
      snap({
        text: `Прямые ${traceName[g]} и ${fig.E[ei].name} лежат в одной плоскости ${F(g)} — продлеваем их до пересечения в точке ${nmP}. `
          + `${nmP} лежит на ${traceName[g]}, значит, в секущей плоскости, и на прямой ${fig.E[ei].name}, значит, в плоскости ${F(pts[p].planes.includes(mv.f) ? mv.f : other)}.`,
        hl: { pts: [p], ext: ei, trace: g },
      });
    }
    const f = mv.f, cr = sol.crossed.includes(f);
    const newV = cr ? sideIdx(f) : [];
    rev(f);
    let text;
    if (mv.how === 'thr') {
      const fresh = newV.filter((i) => !S.pts.has(i));
      if (cr && !fresh.length) { mv.a = newV[0]; mv.b = newV[1]; }
      if (rank(mv.b) < rank(mv.a)) { const x = mv.a; mv.a = mv.b; mv.b = x; }
      const a = nameOf(mv.a), b = nameOf(mv.b);
      const ab = a + b;
      traceName[f] = ab;
      fresh.forEach((i) => nameOf(i));
      if (cr && !fresh.length) {
        text = `${a} и ${b} лежат в одной грани ${F(f)} — соединяем. Секущая плоскость и плоскость грани пересекаются по прямой ${ab}, поэтому отрезок ${ab} — сторона сечения.`;
      } else if (cr) {
        const sn = newV.map((i) => names[i]).join('');
        const eds = fresh.map((i) => fig.E[pts[i].ei].name);
        text = `${a} и ${b} лежат в плоскости грани ${F(f)} — проводим прямую ${ab}: по ней секущая плоскость пересекает эту плоскость. `
          + `${ab} пересекает ${eds.length > 1 ? 'рёбра' : 'ребро'} ${andList(eds)} в ${pl2(fresh.length)} ${andList(fresh.map((i) => names[i]))}: ${sn} — сторона сечения.`;
        traceName[f] = ab;
      } else {
        text = `${a} и ${b} лежат в плоскости ${F(f)} — проводим прямую ${ab}. Это след: по ней секущая плоскость пересекает плоскость ${F(f)}. Саму грань ${F(f)} сечение не задевает — прямая нужна, чтобы найти новые точки.`;
      }
      S.traces.push({ f, via: [mv.a, mv.b] });
    } else {
      const t = nameOf(mv.t);
      const [r1, r2] = sideIdx(mv.ref).sort((x, y) => rank(x) - rank(y)).map((i) => names[i]);
      const fresh = newV.filter((i) => !S.pts.has(i));
      fresh.forEach((i) => nameOf(i));
      const eds = fresh.map((i) => fig.E[pts[i].ei].name);
      const sn = newV.map((i) => names[i]).join('');
      text = `Грани ${F(mv.ref)} и ${F(f)} параллельны, а секущая плоскость пересекает параллельные плоскости по параллельным прямым. `
        + `Проводим через ${t} прямую, параллельную ${r1}${r2}.`
        + (cr ? ` Она пересекает ${eds.length > 1 ? 'рёбра' : 'ребро'} ${andList(eds)} в ${pl2(fresh.length)} ${andList(fresh.map((i) => names[i]))}: ${sn} — сторона сечения.` : '');
      traceName[f] = cr ? sn : t + '…';
      S.traces.push({ f, via: [mv.t], par: mv.ref });
    }
    newV.forEach((i) => S.pts.add(i));
    if (cr) S.sides.push(f);
    snap({ text, hl: { pts: newV.concat(mv.how === 'thr' ? [] : [mv.t]), trace: f } });
  }

  function rev(f) { fig.F[f].edges.forEach((ei) => { const i = sol.edgeX[ei]; if (i >= 0 && !(i in revealedBy)) revealedBy[i] = f; }); }

  const poly = sec.pts.map((p) => names[sol.edgeX[p.e]]);
  const pn = startName(poly, given);
  let text = `Все стороны найдены. Сечение — ${POLY_NAME[poly.length]} ${pn}.`;
  const pp = parallelSides(fig, sec);
  if (pp.length) {
    const s = pp.map(([a, b]) => sideName(sec, a, names, sol) + ' ∥ ' + sideName(sec, b, names, sol));
    text += ` Проверка: стороны на параллельных гранях параллельны (${s.join(', ')}).`;
  }
  snap({ text, hl: { pts: [] }, fill: true });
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
  sec.sides.forEach((a, i) => sec.sides.forEach((b, j) => {
    if (i < j && parOf(fig, a.f).includes(b.f)) out.push([i, j]);
  }));
  return out;
}
function sideName(sec, k, names, sol) {
  const s = sec.sides[k];
  return names[sol.edgeX[sec.pts[s.i].e]] + names[sol.edgeX[sec.pts[s.j].e]];
}

// условие задачи словами
function givenText(fig, given) {
  return given.map((g) => {
    if (g.kind === 'e') return `${g.name} ∈ ${fig.E[g.e].name}`;
    if (g.kind === 'f') return `${g.name} лежит в грани ${fig.F[g.f].name}`;
    const e = fig.E[g.e];
    const far = g.t > 1 ? fig.V[e.b].name : fig.V[e.a].name;
    return `${g.name} лежит на продолжении ребра ${e.name} за точку ${far}`;
  }).join(', ') + '.';
}
