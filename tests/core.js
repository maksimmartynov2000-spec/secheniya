// Тесты ядра: точная арифметика, сечения, правила построения, генератор и решения всех типов заданий,
// «Один шаг», «Найдите ошибку», учебник, код прогресса.
// Запуск: node tests/core.js [заданий на тип, по умолчанию 150] — в несколько потоков, по числу процессоров
//         node tests/core.js 150 part=2/4 — только вторая из четырёх частей (в этом же потоке)
const PART = (process.argv.find((a) => a.startsWith('part=')) || '').slice(5);
const N = +(/^\d+$/.test(process.argv[2] || '') ? process.argv[2] : 150);
if (!PART) {
  const cp = require('child_process'), n = Math.max(1, Math.min(8, require('os').cpus().length));
  let left = n, bad = 0, total = 0;
  for (let i = 1; i <= n; i++) {
    const ch = cp.spawn(process.execPath, [__filename, String(N), `part=${i}/${n}`]);
    let out = '';
    ch.stdout.on('data', (d) => { out += d; });
    ch.stderr.on('data', (d) => { out += d; });
    ch.on('close', (code) => {
      const m = out.match(/ИТОГ (\d+) (\d+)/);
      process.stdout.write(out.replace(/ИТОГ .*\n/, ''));
      if (code || !m) bad += m ? +m[1] || 1 : 1;
      if (m) total += +m[2];
      if (!--left) { console.log(bad ? `\nНе прошло: ${bad} (прошло ${total})` : `\nВсё прошло (${total} проверок)`); process.exit(bad ? 1 : 0); }
    });
  }
  return;
}
const [PI, PN] = PART.split('/').map(Number);
const mine = (i) => i % PN === PI - 1; // какие типы и блоки — в этой части
const G = require('./load.js')();
let fails = 0, passed = 0;
const ok = (c, what) => { if (c) passed++; else { fails++; if (fails < 40) console.log('  ✗ ' + what); } return c; };
const F = (x) => G.qf(x);

// ---------- арифметика ----------
if (mine(0)) {
  const a = G.qp('2/3'), b = G.qp('-1/6');
  ok(G.qs(G.qadd(a, b)) === '1/2', 'дроби: 2/3 − 1/6 = 1/2');
  ok(G.qs(G.qmul(a, b)) === '-1/9', 'дроби: 2/3 · (−1/6) = −1/9');
  ok(G.qs(G.qdiv(a, b)) === '-4', 'дроби: 2/3 : (−1/6) = −4');
  // пересекающиеся и скрещивающиеся прямые
  const X = G.lineX(G.V3(0, 0, 0), G.V3(1, 1, 0), G.V3(2, 0, 0), G.V3(-1, 1, 0));
  ok(X && G.vkey(X) === '1,1,0', 'прямые пересекаются в (1,1,0)');
  ok(G.lineX(G.V3(0, 0, 0), G.V3(1, 0, 0), G.V3(0, 1, 1), G.V3(0, 1, 0)) === null, 'скрещивающиеся прямые — без точки');
  ok(G.lineX(G.V3(0, 0, 0), G.V3(1, 0, 0), G.V3(0, 1, '1/1000000'), G.V3(0, 1, 0)) === null, 'почти пересекающиеся (зазор 10⁻⁶) — без точки');
  ok(G.lineX(G.V3(0, 0, 0), G.V3(1, 2, 3), G.V3(1, 0, 0), G.V3(2, 4, 6)) === null, 'параллельные — без точки');
}

// ---------- фигуры ----------
const KINDS = !mine(0) ? {} : { tet: [{}], box: [{ w: 5, d: 4, h: 6 }, { w: 4, d: 4, h: 4 }], pri: [{ h: 5 }], pyr: [{ h: 7 }], hex: [{ h: 9 }, { h: 14 }], obl: [{ w: 6, d: 4, h: 5, s: 2 }, { w: 5, d: 6, h: 4, s: 3 }] };
for (const k of Object.keys(KINDS)) for (const d of KINDS[k]) {
  const f = G.makeFig(k, d);
  ok(f.V.length - f.E.length + f.F.length === 2, `${k}: формула Эйлера В − Р + Г = 2`);
  ok(f.par.length === { tet: 0, box: 3, pri: 1, pyr: 0, hex: 4, obl: 3 }[k], `${k}: пар параллельных граней ${f.par.length}`);
}

// ---------- сечение: точно и по плавающей проверке ----------
if (mine(0)) {
  const r = G.rngOf(7);
  let n = 0, nv = 0;
  for (let it = 0; it < 900; it++) {
    const k = r.pick(['tet', 'box', 'pri', 'pyr', 'hex', 'obl']);
    const f = G.makeFig(k, { w: r.int(3, 8), d: r.int(3, 6), h: r.int(3, 9), s: r.int(1, 3) });
    const pts = [0, 1, 2].map(() => { if (it % 2 && r() < 0.6) return f.V[r.int(0, f.V.length - 1)].P; const e = f.E[r.int(0, f.E.length - 1)]; return G.vlerp(f.V[e.a].P, f.V[e.b].P, r.pick(['1/5', '1/3', '1/2', '2/3', '3/4'])); });
    const s = G.sectionOf(f, pts[0], pts[1], pts[2]);
    if (s.bad) continue;
    n++;
    // каждая вершина сечения лежит в плоскости и на ребре; соседние вершины — в одной грани; многоугольник выпуклый
    const nf = G.vf(s.pl.n);
    let good = s.pts.every((p) => G.inPlane(p.P, s.pl) && (p.v !== undefined ? G.veq(p.P, f.V[p.v].P) : G.onLine(p.P, f.V[f.E[p.e].a].P, G.vsub(f.V[f.E[p.e].b].P, f.V[f.E[p.e].a].P))));
    // сторона-ребро лежит в обеих своих гранях, остальные стороны — ровно в одной
    good = good && s.sides.every((sd) => {
      const n = f.F.filter((ff) => G.inPlane(s.pts[sd.i].P, ff.pl) && G.inPlane(s.pts[sd.j].P, ff.pl)).length;
      return sd.e === undefined ? n === 1 && sd.f2 === undefined : n === 2 && G.inPlane(s.pts[sd.i].P, f.F[sd.f2].pl) && G.inPlane(s.pts[sd.j].P, f.F[sd.f2].pl);
    });
    good = good && s.sides.every((sd) => sd.f >= 0 && G.inPlane(s.pts[sd.i].P, f.F[sd.f].pl) && G.inPlane(s.pts[sd.j].P, f.F[sd.f].pl));
    const P = s.pts.map((p) => G.vf(p.P));
    let sign = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], c = P[(i + 2) % P.length];
      const cr = G.fdot(cross(G.fsub(b, a), G.fsub(c, b)), nf);
      if (Math.abs(cr) < 1e-9) good = false;
      if (!sign) sign = Math.sign(cr); else if (Math.sign(cr) !== sign) good = false;
    }
    // число вершин = число рёбер, концы которых по разные стороны плоскости, плюс вершины фигуры на плоскости (плавающая проверка)
    const eps = 1e-9 * G.flen(nf) * f.R;
    const side = f.V.map((v) => { const x = G.fdot(nf, v.F) - F(s.pl.c); return Math.abs(x) < eps ? 0 : x; });
    const cut = f.E.filter((e) => side[e.a] * side[e.b] < 0).length + side.filter((x) => x === 0).length;
    if (s.pts.some((p) => p.v !== undefined)) nv++;
    ok(good && cut === s.pts.length, `сечение ${k}: вершины, стороны и выпуклость (${s.pts.length})`);
  }
  ok(n > 400 && nv > 100, `проверено сечений: ${n}, из них через вершины: ${nv}`);
}
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

// ---------- правила построения ----------
if (mine(0)) {
  const t = G.specGiven({ fig: 'tet', dims: {}, G: [{ kind: 'e', e: 'DA', t: '1/2' }, { kind: 'e', e: 'DB', t: '1/2' }, { kind: 'e', e: 'BC', t: '1/2' }] });
  const c = new G.Cons(t.fig, t.given);
  const id = (n) => c.pts.findIndex((p) => p.name === n);
  ok(c.line(id('K'), id('M')).err === 'noface', 'K ∈ DA и M ∈ BC не соединяются (нет общей грани)');
  ok(c.line(id('A'), id('B')).err === 'edge', 'A и B — это ребро');
  const r = c.line(id('K'), id('L'));
  ok(r.ok, 'K и L (грань ABD) соединяются');
  // KL ∥ AB (средняя линия): с AB не пересекается
  ok(c.lines[r.line].fresh.length === 0, 'KL — средняя линия, параллельна AB: новых точек нет');
  ok(c.line(id('K'), id('L')).err === 'dup', 'повторная прямая KL — «уже есть»');
}
if (mine(0)) {
  // скрещивающиеся прямые: KL в грани ABD и прямая в грани BCD, не через общую точку
  const t = G.specGiven({ fig: 'tet', dims: {}, G: [{ kind: 'e', e: 'DA', t: '1/3' }, { kind: 'e', e: 'AB', t: '1/2' }, { kind: 'e', e: 'DC', t: '1/2' }] });
  const c = new G.Cons(t.fig, t.given);
  const id = (n) => c.pts.findIndex((p) => p.name === n);
  c.line(id('K'), id('L'));
  const before = c.pts.length;
  const r = c.line(id('M'), id('B'));
  const L1 = c.lines[c.lines.length - 2], L2 = c.lines[c.lines.length - 1];
  const both = c.pts.filter((p) => G.onLine(p.P, L1.p, L1.d) && G.onLine(p.P, L2.p, L2.d));
  ok(r.ok && both.length === 0, 'KL и MB скрещиваются — общей точки нет');
  ok(c.pts.length >= before, 'точки не пропадают');
  ok(c.undo() && c.acts.length === 1 && c.lines.length === t.fig.E.length + 1, 'отмена последней прямой');
}
if (mine(0)) {
  // параллельная: только в параллельной грани
  const t = G.buildTask({ fig: 'box', dims: { w: 6, d: 4, h: 5 }, G: [{ kind: 'e', e: 'AA1', t: '1/3' }, { kind: 'e', e: 'BB1', t: '2/3' }, { kind: 'e', e: 'CC1', t: '1/2' }] });
  const c = new G.Cons(t.fig, t.given);
  const id = (n) => c.pts.findIndex((p) => p.name === n);
  ok(c.line(id('K'), id('L')).ok, 'KL в грани ABB₁A₁');
  ok(c.par(id('L'), id('K'), id('L')).err === 'same', 'параллельная через точку образца — нельзя');
  ok(c.par(id('B'), id('L'), id('M')).err === 'nopar', 'через B параллельно LM — B не лежит в грани, параллельной BCC₁B₁');
  const r = c.par(id('M'), id('K'), id('L'));
  ok(r.ok, 'через M параллельно KL — в грани CDD₁C₁');
  const N2 = c.pts.find((p) => p.kind === 'a' && G.onLine(p.P, t.fig.V[3].P, G.vsub(t.fig.V[7].P, t.fig.V[3].P)));
  ok(N2 && G.inPlane(N2.P, t.sec.pl), 'параллельная дала вершину сечения на DD₁');
}

// ---------- без подсказки ----------
if (mine(0)) {
  const t = G.buildTask({ fig: 'tet', dims: {}, G: [{ kind: 'e', e: 'DB', t: '2/3' }, { kind: 'e', e: 'AB', t: '2/5' }, { kind: 'e', e: 'AC', t: '1/3' }] });
  const c = new G.Cons(t.fig, t.given);
  c.auto = false;
  const id = (n) => c.pts.findIndex((p) => p.name === n);
  const ei = (n) => t.fig.E.findIndex((e) => e.name === n);
  const n0 = c.pts.length;
  const r = c.line(id('K'), id('L'));
  ok(r.ok && c.pts.length === n0, 'без подсказки: KL не даёт точки на продолжении DA');
  ok(c.hinted() === false, 'без подсказки: задание не помечено как «с подсказкой»');
  const da = ei('DA') >= 0 ? ei('DA') : ei('AD');
  const e1 = c.line(id('D'), id('A'));
  ok(e1.ok && e1.ext && c.lines[da].ext, 'без подсказки: прямая через D и A продлевает ребро');
  ok(c.line(id('A'), id('D')).err === 'dup', 'продлённое ребро второй раз — «уже есть»');
  const x = c.cross(r.line, da);
  ok(x.ok && G.inPlane(c.pts[x.pt].P, t.sec.pl) && G.onLine(c.pts[x.pt].P, c.lines[da].p, c.lines[da].d), 'пересечение KL и DA отмечено нажатием и лежит в секущей плоскости');
  ok(c.cross(r.line, da).err === 'have', 'повторное нажатие — точка уже есть');
  // скрещивающиеся: KL (грань ABD) и ребро AC
  const ac = ei('AC') >= 0 ? ei('AC') : ei('CA');
  ok(c.cross(r.line, ac).err === 'skew', 'KL и AC скрещиваются — точки нет');
  const m = c.line(id('M'), x.pt);
  const fresh = c.lines[m.line].fresh;
  ok(m.ok && fresh.length === 1 && c.pts[fresh[0]].planes.length === 2, 'MX без подсказки даёт одну точку — на ребре DC');
  const keys = c.pts.map((p) => p.name + G.vkey(p.P)).join(';');
  c.replay(c.acts);
  ok(c.pts.map((p) => p.name + G.vkey(p.P)).join(';') === keys && c.lines[da].ext, 'без подсказки: повтор действий даёт то же построение');
  c.auto = true;
  ok(c.line(id('L'), id('M')).ok && c.hinted(), 'прямая с подсказкой помечает задание');
  const tt = G.genTask('t2', 5);
  const cc = new G.Cons(tt.fig, tt.given, G.frameOf(tt));
  const L = cc.lines[cc.line(0, 1).line];
  const sp = cc.span(L);
  ok(sp && sp[0] < 0 && sp[1] > 1, 'длинная прямая занимает весь рисунок');
}

// ---------- случайные действия: все точки — настоящие пересечения ----------
if (mine(1)) {
  const r = G.rngOf(99);
  let lines = 0, refused = 0, okAll = true;
  for (let it = 0; it < 120; it++) {
    const T = r.pick(G.TYPES);
    const t = G.genTask(T.id, r.int(1, 1e6));
    const c = new G.Cons(t.fig, t.given, null, t.cond);
    const man = [];
    for (let k = 0; k < 7; k++) {
      c.auto = r() < 0.6;
      const i = r.int(0, c.pts.length - 1), j = r.int(0, c.pts.length - 1);
      let res;
      const before = c.pts.length;
      if (!c.auto && r() < 0.3) res = c.cross(r.int(0, c.lines.length - 1), r.int(0, c.lines.length - 1));
      else if ((t.fig.par.length || t.cond) && r() < 0.3) res = c.par(r.int(0, c.pts.length - 1), i, j);
      else res = c.line(i, j);
      if (res.ok) lines++; else refused++;
      // без подсказки прямая даёт точки только внутри рёбер
      if (res.ok && !c.auto && res.line !== undefined && !res.ext) {
        for (let p = before; p < c.pts.length; p++) if (!t.fig.E.some((e) => onSeg(c.pts[p].P, t.fig.V[e.a].P, t.fig.V[e.b].P))) okAll = false;
      }
      if (res.ok && res.pt !== undefined) man.push(res.pt);
    }
    // каждая проведённая прямая — в плоскости грани; каждая точка лежит на своих прямых;
    // у каждой пары прямых, которые пересекаются (и точка в пределах), — точка есть; у скрещивающихся — нет общей точки
    for (const L of c.lines) if (L.kind !== 'e' && !L.planes.length) okAll = false;
    for (let a = 0; a < c.lines.length; a++) {
      for (let b = a + 1; b < c.lines.length; b++) {
        const A = c.lines[a], B = c.lines[b];
        if (A.kind === 'e' && B.kind === 'e') continue; // продолжения двух рёбер (шестиугольная призма) сами не пересекаем
        const X = G.lineX(A.p, A.d, B.p, B.d);
        const common = A.pts.filter((p) => B.pts.includes(p));
        if (X && c.inRange(G.vf(X)) && !A.man && !B.man) { if (!common.some((p) => G.veq(c.pts[p].P, X))) okAll = false; }
        if (!X && common.length) okAll = false;
      }
    }
    c.pts.forEach((p, i) => c.lines.forEach((L) => { if (L.pts.includes(i) !== G.onLine(p.P, L.p, L.d)) okAll = false; }));
    // отмена и повтор дают то же построение
    const keys = c.pts.map((p) => p.name + G.vkey(p.P)).join(';');
    c.replay(c.acts);
    if (c.pts.map((p) => p.name + G.vkey(p.P)).join(';') !== keys) okAll = false;
  }
  ok(okAll, `случайные построения: точки ставятся ровно в настоящих пересечениях (${lines} прямых, ${refused} отказов)`);
}

// ---------- генератор и решения ----------
const stat = {};
G.TYPES.forEach((T, ti) => {
  if (!mine(ti)) return;
  let bad = 0, made = 0, moves = 0, slow = 0;
  for (let s = 1; s <= N; s++) {
    const t0 = Date.now();
    const t = G.genTask(T.id, s * 7919 + T.id.charCodeAt(0));
    slow = Math.max(slow, Date.now() - t0);
    if (!t) { bad++; ok(false, `${T.id}: не составилось задание (зерно ${s})`); continue; }
    made++;
    moves += G.taskMoves(t);
    const err = checkTask(t, T) || (t.err ? checkErr(t) : checkSteps(t, s));
    if (err) ok(false, `${T.id} зерно ${t.seed}: ${err}`); else passed++;
  }
  stat[T.id] = `${made}/${N}, ходов в среднем ${(moves / Math.max(1, made)).toFixed(1)}, дольше всего составлялось ${slow} мс`;
  ok(bad === 0, `${T.id}: все задания составились`);
});
// задания не меняются от версии к версии: отпечатки сняты с версии 9 (условие, число попыток, тексты решения).
// Составление по частям (заготовка следующего задания) даёт то же самое. Меняете задания намеренно — обновите tests/seeds.json
const SEEDS = require('./seeds.json');
G.TYPES.forEach((T, ti) => {
  if (!mine(ti) || !SEEDS[T.id]) return;
  const bad = SEEDS[T.id].split(' ').filter((h, i) => {
    const g = G.genSteps(T.id, ((i + 1) * 2654435761) >>> 0);
    let x;
    do x = g.next(); while (!x.done);
    return require('crypto').createHash('sha256').update(JSON.stringify([x.value.spec, x.value.tries, x.value.steps.map((s) => s.text)])).digest('hex').slice(0, 8) !== h;
  });
  ok(!bad.length, `${T.id}: задания по зёрнам те же, что в версии 9 (не совпало ${bad.length})`);
});
// одно и то же зерно — одно и то же задание
if (mine(2)) {
  const a = G.genTask('b3', 12345), b = G.genTask('b3', 12345);
  ok(JSON.stringify(a.spec) === JSON.stringify(b.spec), 'задание повторяется по зерну');
}

function onSeg(P, a, b) {
  if (!G.onLine(P, a, G.vsub(b, a))) return false;
  const k = F(G.vdot(G.vsub(P, a), G.vsub(b, a))) / F(G.vdot(G.vsub(b, a), G.vsub(b, a)));
  return k >= -1e-12 && k <= 1 + 1e-12;
}
// решение без подсказки: рёбра продлеваем сами, пересечения отмечаем нажатием
function manualSolve(t) {
  const { fig, given, sec, sol } = t;
  const c = new G.Cons(fig, given, G.frameOf(t), t.cond);
  c.auto = false;
  const need = (i) => {
    let k = c.pts.findIndex((p) => G.veq(p.P, sol.pts[i].P));
    if (k >= 0) return k;
    const P = sol.pts[i].P;
    const ei = fig.E.findIndex((e) => G.onLine(P, fig.V[e.a].P, G.vsub(fig.V[e.b].P, fig.V[e.a].P)));
    if (ei < 0) return -1;
    const e = c.line(fig.E[ei].a, fig.E[ei].b);
    if (!e.ok && e.err !== 'dup') return -1;
    const li = c.lines.findIndex((L) => L.kind !== 'e' && G.onLine(P, L.p, L.d));
    if (li < 0) return -1;
    const x = c.cross(li, ei);
    if (!x.ok) return -1;
    // точку видно: она на видимых участках обеих прямых
    for (const L of [c.lines[li], c.lines[ei]]) {
      const sp = c.span(L), tt = F(G.lineT(c.pts[x.pt].P, L.p, L.d));
      if (!sp || tt < sp[0] - 1e-9 || tt > sp[1] + 1e-9) return -2;
    }
    return x.pt;
  };
  for (const m of sol.moves) {
    if (G.freeMove(m)) continue; // сторона — ребро фигуры: рисовать нечего
    let r;
    if (m.how === 'cond') {
      const tt = need(m.t);
      if (tt < 0) return 'без подсказки: точки параллельного хода нет';
      r = c.par(tt, m.a, m.b);
    } else if (m.how === 'thr') {
      const a = need(m.a), b = need(m.b);
      if (a === -2 || b === -2) return 'без подсказки: пересечение за пределами видимых прямых';
      if (a < 0 || b < 0) return 'без подсказки: точки хода не получить';
      r = c.line(a, b);
    } else {
      const sd = sec.sides.find((s) => s.f === m.ref || s.f2 === m.ref);
      const a = c.pts.findIndex((p) => G.veq(p.P, sec.pts[sd.i].P)), b = c.pts.findIndex((p) => G.veq(p.P, sec.pts[sd.j].P));
      const tt = need(m.t);
      if (a < 0 || b < 0 || tt < 0) return 'без подсказки: точки параллельного хода нет';
      r = c.par(tt, a, b);
    }
    if (!r.ok) return 'без подсказки: ход не разрешён: ' + r.err;
  }
  const ids = sec.pts.map((p) => c.pts.findIndex((q) => G.veq(q.P, p.P)));
  if (ids.some((i) => i < 0)) return 'без подсказки: не все вершины сечения на рисунке';
  if (!c.check(ids, sec).ok) return 'без подсказки: проверка не принимает ответ';
  if (c.hinted()) return 'без подсказки: задание помечено как с подсказкой';
  if (c.pts.some((p) => !c.inRange(p.F))) return 'без подсказки: точка за пределами рисунка';
  return '';
}

function checkTask(t, T) {
  const { fig, given, sec, sol, steps } = t;
  const { cond } = t;
  if (!G.isLen(T.size, sec.pts.length)) return 'не то число вершин';
  if (given.some((g) => !G.inPlane(g.P, sec.pl))) return 'точка условия не в плоскости';
  // условие «параллельно»: проверяем напрямую, без решателя
  if (cond) {
    const W = cond.vs.map((v) => fig.V[v].P);
    if (cond.k === 'pl') {
      const p0 = G.planeOf(W[0], W[1], W[2]);
      if (!W.every((P) => G.inPlane(P, p0))) return 'плоскость условия не плоская';
      if (!G.vzero(G.vcross(p0.n, sec.pl.n)) || G.inPlane(given[0].P, p0) || given.length !== 1) return 'секущая плоскость не параллельна данной';
    } else {
      if (G.vdot(sec.pl.n, G.vsub(W[1], W[0])).n !== 0n || G.inPlane(W[0], sec.pl) || given.length !== 2) return 'секущая плоскость не параллельна данной прямой';
      if (!fig.F.some((f) => f.vs.includes(cond.vs[0]) && f.vs.includes(cond.vs[1]))) return 'данная прямая не лежит в грани';
    }
    if (!sol.moves.some((m) => m.how === 'cond')) return 'условие «параллельно» не понадобилось';
  } else if (given.length !== 3) return 'не три точки';
  // вершины сечения — строго внутри рёбер или в вершинах фигуры
  for (const p of sec.pts) {
    if (p.v !== undefined) {
      if (!['corner', 'parpl', 'parln'].includes(T.how) && T.lvl !== undefined && T.how) return 'сечение проходит через вершину, а в условии этого нет';
      if (!G.veq(p.P, fig.V[p.v].P)) return 'вершина сечения не в вершине фигуры';
      continue;
    }
    const e = fig.E[p.e], tt = G.vsub(p.P, fig.V[e.a].P), d = G.vsub(fig.V[e.b].P, fig.V[e.a].P);
    const k = F(G.vdot(tt, d)) / F(G.vdot(d, d));
    if (!(k > 0 && k < 1)) return 'вершина сечения не внутри ребра';
  }
  if (given.some((g) => g.kind === 'e' && !(g.t > 0 && g.t < 1))) return 'точка условия не на ребре';
  if (given.some((g) => g.kind === 'x' && g.t > 0 && g.t < 1)) return 'точка «на продолжении» лежит на ребре';
  if (given.some((g) => g.kind === 'f' && !(G.insideFig(fig, g.P) && G.planesOf(fig, g.P).length === 1))) return 'точка «в грани» не внутри грани';
  if (given.some((g) => g.kind === 'v' && !G.veq(g.P, fig.V[g.v].P))) return 'точка-вершина не в вершине';
  if (T.how === 'corner' && !given.some((g) => g.kind === 'v')) return 'в условии нет вершины';
  if (T.how === 'faces' && given.filter((g) => g.kind === 'f').length < 2) return 'в гранях меньше двух точек';
  if (T.lvl === 1 && sol.moves.some((m) => m.how !== 'thr' && m.how !== 'edge')) return 'уровень 1 — только соединения';
  if (G.taskMoves(t) > (fig.kind === 'hex' ? 9 : 7)) return 'слишком длинное решение';
  // повторить решение действиями ученика
  const c = new G.Cons(fig, given, G.frameOf(t), cond);
  const idOf = (i) => c.pts.findIndex((p) => G.veq(p.P, sol.pts[i].P));
  for (const m of sol.moves) {
    if (G.freeMove(m)) { // сторона сечения — ребро фигуры: оно целиком в секущей плоскости
      const e = fig.E[m.how === 'edge' ? m.ei : m.edge];
      if (!G.inPlane(fig.V[e.a].P, sec.pl) || !G.inPlane(fig.V[e.b].P, sec.pl) || !e.faces.includes(m.f)) return 'ребро не в секущей плоскости';
      continue;
    }
    let r;
    if (m.how === 'cond') {
      const tt = idOf(m.t);
      if (tt < 0) return 'точки параллельного хода нет на рисунке';
      r = c.par(tt, m.a, m.b);
    } else if (m.how === 'thr') {
      const a = idOf(m.a), b = idOf(m.b);
      if (a < 0 || b < 0) return 'точки хода нет на рисунке ученика';
      r = c.line(a, b);
    } else {
      const sd = sec.sides.find((s) => s.f === m.ref || s.f2 === m.ref);
      const a = c.pts.findIndex((p) => G.veq(p.P, sec.pts[sd.i].P)), b = c.pts.findIndex((p) => G.veq(p.P, sec.pts[sd.j].P));
      const tt = idOf(m.t);
      if (a < 0 || b < 0 || tt < 0) return 'точки параллельного хода нет на рисунке';
      r = c.par(tt, a, b);
    }
    if (!r.ok) return 'ход решения не разрешён ученику: ' + r.err;
    const L = c.lines[r.line];
    if (!(G.inPlane(L.p, sec.pl) && G.inPlane(G.vadd(L.p, L.d), sec.pl))) return 'прямая решения не в секущей плоскости';
    if (!L.planes.includes(m.f)) return 'прямая решения не в той грани';
  }
  const ids = sec.pts.map((p) => c.pts.findIndex((q) => G.veq(q.P, p.P)));
  if (ids.some((i) => i < 0)) return 'после решения не все вершины на рисунке';
  const mErr = manualSolve(t);
  if (mErr) return mErr;
  if (!c.check(ids, sec).ok) return 'проверка не принимает верный ответ';
  if (!c.check(ids.slice().reverse(), sec).ok) return 'проверка не принимает обход в другую сторону';
  if (!c.check(ids.slice(1).concat(ids[0]), sec).ok) return 'проверка не принимает начало с другой вершины';
  if (ids.length > 3) { const w = ids.slice(); [w[1], w[2]] = [w[2], w[1]]; if (c.check(w, sec).ok) return 'проверка принимает неверный порядок'; }
  if (c.check(ids.slice(0, -1), sec).ok) return 'проверка принимает неполный ответ';
  if (c.check(ids.concat(c.pts.findIndex((p) => !G.inPlane(p.P, sec.pl))), sec).ok) return 'проверка принимает лишнюю точку';
  // продолжения рёбер: ребро и след, который продлевают, лежат в одной плоскости, и точка — на них обоих
  for (let i = 1; i < steps.length; i++) {
    if (steps[i].exts.length === steps[i - 1].exts.length) continue;
    const x = steps[i].exts[steps[i].exts.length - 1], P = sol.pts[x.p].P, e = fig.E[x.e];
    const tr = steps[i - 1].traces.find((r) => r.f === steps[i].hl.trace);
    if (!tr || !e.faces.includes(tr.f) || !G.inPlane(P, fig.F[tr.f].pl) || !G.inPlane(P, sec.pl) || !G.onLine(P, fig.V[e.a].P, G.vsub(fig.V[e.b].P, fig.V[e.a].P))) return 'продолжение ребра: прямые не в одной плоскости';
    if (!steps[i].text.includes(` и ${e.name} лежат в одной плоскости ${fig.F[tr.f].name} `)) return 'продолжение ребра: в тексте другая плоскость: ' + steps[i].text;
    if (sol.pts[x.p].planes.length !== 2) return 'точка на продолжении двух рёбер сразу';
  }
  // шаги решения
  const last = steps[steps.length - 1];
  if (!last.fill || last.sides.length !== sec.pts.length) return 'в конце решения не все стороны';
  if (steps.some((s) => /undefined|NaN|null|\[object/.test(s.text))) return 'служебные слова в тексте решения';
  const vis = G.visualCheck(t);
  if (vis) return 'рисунок не читается: ' + vis;
  if (!new RegExp(G.polyName(sec.pts.length)).test(last.text)) return 'в конце не назван многоугольник';
  return '';
}

// «Один шаг»: из любого состояния рисунка доводит до настоящего сечения — с нуля, с подсказкой и без,
// и после случайных прямых ученика (в том числе лишних); каждая проведённая шагом прямая — в секущей плоскости
function checkSteps(t, s) {
  const mode = s % 4, r = G.rngOf(s * 31 + mode);
  const c = new G.Cons(t.fig, t.given, G.frameOf(t), t.cond);
  c.auto = mode % 2 === 0;
  if (mode > 1) for (let k = 0; k < 4; k++) { c.line(r.int(0, c.pts.length - 1), r.int(0, c.pts.length - 1)); if (r() < 0.4) c.auto = !c.auto; }
  for (let k = 0; k < 25; k++) {
    const st = G.nextStep(t, c);
    if (!st) return 'один шаг: нет следующего шага после ' + k;
    if (st.done) {
      if (!c.check(st.ids, t.sec).ok) return 'один шаг: в конце не настоящее сечение';
      return '';
    }
    const x = c.step(st);
    if (!x.ok) return 'один шаг: действие не выполнено: ' + x.err;
    const L = c.lines[x.line];
    if (!G.inPlane(L.p, t.sec.pl) || !G.inPlane(G.vadd(L.p, L.d), t.sec.pl)) return 'один шаг: прямая не в секущей плоскости';
    const say = G.stepSay(t, c, st, x);
    if (/undefined|NaN|null|\[object/.test(say) || say.length > 230) return 'один шаг: текст ' + say;
  }
  return 'один шаг: не кончается';
}

// «Найдите ошибку»: неверны ровно те стороны рисунка, которых нет в настоящем сечении; точки условия — на месте
function checkErr(t) {
  const { err, sec, given, fig } = t, n = err.poly.length;
  const key = (a, b) => [G.vkey(a), G.vkey(b)].sort().join('|');
  const real = new Set(sec.pts.map((p, i) => key(p.P, sec.pts[(i + 1) % sec.pts.length].P)));
  const wrong = err.poly.map((p, i) => i).filter((i) => !real.has(key(err.poly[i].P, err.poly[(i + 1) % n].P)));
  if (wrong.join() !== err.bad.slice().sort((a, b) => a - b).join()) return `ошибка: неверные стороны ${wrong}, а указаны ${err.bad}`;
  if (!wrong.length || wrong.length > 2 || n - wrong.length < 1) return 'ошибка: неверных сторон ' + wrong.length;
  if (given.some((g) => !err.poly.some((p) => p.name === g.name && G.veq(p.P, g.P)))) return 'ошибка: точка условия сдвинута';
  if (new Set(err.poly.map((p) => p.name)).size !== n) return 'ошибка: одинаковые имена вершин';
  if (err.poly.some((p) => !fig.E.some((e) => onSeg(p.P, fig.V[e.a].P, fig.V[e.b].P)))) return 'ошибка: вершина рисунка не на ребре';
  const face = (i) => fig.F.filter((f) => G.inPlane(err.poly[i].P, f.pl) && G.inPlane(err.poly[(i + 1) % n].P, f.pl)).length;
  if (err.k === 'cut' && (wrong.length !== 1 || face(wrong[0]))) return 'ошибка «внутри фигуры»: сторона лежит в грани';
  if (err.k !== 'cut' && wrong.some((i) => !face(i))) return 'ошибка: сторона не в грани, а причина названа другая';
  if (err.k === 'move') {
    const [o, x] = err.pair, d = (i) => G.vsub(err.poly[(i + 1) % n].P, err.poly[i].P);
    if (G.vzero(G.vcross(d(o), d(x))) || wrong.includes(o) || !wrong.includes(x)) return 'ошибка «не параллельны»: стороны параллельны';
  }
  if (/undefined|NaN|null|\[object/.test(err.why + err.short)) return 'ошибка: служебные слова в объяснении';
  const v = G.errVisual(t);
  return v ? 'ошибка: рисунок не читается: ' + v : '';
}

// ---------- мини-чертежи на карточках ----------
if (mine(2)) {
  for (const T of G.TYPES) {
    const t = G.MINI_SPEC[T.id] && G.buildTask(G.MINI_SPEC[T.id]);
    ok(t && !t.bad, `мини-чертёж ${T.id} строится`);
    if (!t || t.bad) continue;
    ok([].concat(T.fig).includes(t.fig.kind) && (T.how === 'err') === !!t.err && (T.how === 'parpl' || T.how === 'parln') === !!t.cond, `мини-чертёж ${T.id} — того же вида, что и задания`);
    const e = checkTask(t, { lvl: 2 }) || (t.err ? checkErr(t) : '') || G.visualCheck(t);
    ok(!e, `мини-чертёж ${T.id}: ${e}`);
  }
  for (const k of ['learn', 'sec-tet', 'sec-box', 'sec-oth']) ok(G.MINI_SPEC[k] && !G.buildTask(G.MINI_SPEC[k]).bad, 'плитка ' + k);
}

// ---------- учебник ----------
if (mine(3)) ok(new Set(G.LESSONS.map((l) => l.id)).size === G.LESSONS.length && G.LESSONS.every((l) => l.demo || l.pic), 'уроки: разные id, у каждого есть картинка');
if (mine(3)) for (const L of G.LESSONS) {
  if (!L.demo) continue;
  const t = G.buildTask(L.demo);
  ok(!t.bad, `урок «${G.lessonTitle(L)}»: пример строится`);
  if (t.bad) continue;
  ok(!G.visualCheck(t), `урок «${G.lessonTitle(L)}»: рисунок читается ${G.visualCheck(t)}`);
  ok(G.TYPE[L.practice] && G.TYPE[L.practice].fig === L.demo.fig, `урок «${G.lessonTitle(L)}»: тренировка по той же фигуре`);
  const err = checkTask(t, { lvl: 2 });
  ok(!err, `урок «${G.lessonTitle(L)}»: решение проверено ${err}`);
  // имена в тексте урока совпадают с решением примера
  if (L.id === 'trace') {
    const all = t.steps.map((s) => s.text).join(' ');
    ok(/KL и DA/.test(all) && /в точке X/.test(all) && /ACD/.test(all) && /X и M|M и X/.test(all), 'урок «Метод следов»: текст совпадает с примером (KL, DA, X, ACD)');
  }
  if (L.id === 'par') ok(t.sol.moves.some((m) => m.how === 'par'), 'урок «Параллельные грани»: в примере есть параллельная');
  if (L.id === 'ext') ok(t.given.some((g) => g.kind === 'x'), 'урок «Точка на продолжении»: в примере есть такая точка');
  if (L.id === 'face') ok(t.given.some((g) => g.kind === 'f'), 'урок «Точка в грани»: в примере есть такая точка');
  if (L.id === 'many') ok(t.sec.pts.length >= 5, 'урок «Пятиугольник и шестиугольник»: сечение не меньше пятиугольника');
}

// ---------- заставка: все точки — настоящие пересечения, итог — настоящее сечение ----------
if (mine(3)) ok(new Set(G.SPLASH.map((s) => s.name)).size === G.SPLASH.length, 'у сцен разные имена');
if (mine(3)) for (const sc of G.SPLASH) {
  const L = 'заставка ' + sc.name;
  let g;
  try { g = G.splashGeom(sc); } catch (e) { ok(false, L + ': ' + e.message); continue; }
  const P = g.P, fig = g.fig;
  ok(sc.T === 10, L + ': длительность ' + sc.T + ' с');
  ok(g.poly.every((n) => n) && g.poly.length === g.sec.pts.length, L + ': все вершины сечения названы (' + g.poly.join('') + ')');
  const pl = G.planeOf(g.given[0].P, g.given[1].P, g.given[2].P);
  for (const k in sc.pts) {
    const d = sc.pts[k];
    ok(G.inPlane(P[k], pl) !== (sc.aux || []).includes(k), `${L}: ${k} лежит в секущей плоскости`);
    if (d[0] === 'x') ok(G.onLine(P[k], P[d[1]], G.vsub(P[d[2]], P[d[1]])) && G.onLine(P[k], P[d[3]], G.vsub(P[d[4]], P[d[3]])), `${L}: ${k} = ${d[1]}${d[2]} ∩ ${d[3]}${d[4]}`);
    else ok(G.onLine(P[k], P[d[4]], G.vsub(P[d[5]], P[d[4]])) && G.vzero(G.vcross(G.vsub(P[k], P[d[1]]), G.vsub(P[d[3]], P[d[2]]))), `${L}: ${d[1]}${k} ∥ ${d[2]}${d[3]}, ${k} на ${d[4]}${d[5]}`);
  }
  // вершины сечения — внутри рёбер
  g.sec.pts.forEach((s, i) => {
    const e = fig.E[s.e], t = G.lineT(s.P, fig.V[e.a].P, G.vsub(fig.V[e.b].P, fig.V[e.a].P));
    ok(G.qcmp(t, G.qp(0)) > 0 && G.qcmp(t, G.qp(1)) < 0, `${L}: ${g.poly[i]} внутри ребра ${e.name}`);
  });
  // шаги: прямая через две точки — только в плоскости грани; новая точка — на уже проведённой прямой своего цвета
  const drawn = fig.E.map((e) => ({ a: fig.V[e.a].id, b: fig.V[e.b].id, c: 'edge' })), shown = new Set(); // рёбра нарисованы с самого начала
  const planes = fig.F.map((f) => f.pl).concat((sc.inner || []).map((s) => G.planeOf(...G.ids(s).map((v) => P[v]))));
  const face = (a, b) => planes.some((f) => G.inPlane(P[a], f) && G.inPlane(P[b], f));
  for (const op of sc.ops) {
    if (op[0] === 'l' || op[0] === 'a') {
      ok(P[op[1]] && P[op[2]] && face(op[1], op[2]), `${L}: прямая ${op[1]}${op[2]} — в плоскости грани`);
      drawn.push({ a: op[1], b: op[2], c: op[3] });
    } else if (op[0] === 'e') {
      ok(fig.E.some((e) => e.name === G.nm(op[1] + op[2]) || e.name === G.nm(op[2] + op[1])) && G.onLine(P[op[3]], P[op[1]], G.vsub(P[op[2]], P[op[1]])), `${L}: ${op[3]} на продолжении ребра ${op[1]}${op[2]}`);
      drawn.push({ a: op[1], b: op[2], c: op[4] });
    } else if (op[0] === 'p') {
      const by = drawn.filter((l) => G.onLine(P[op[1]], P[l.a], G.vsub(P[l.b], P[l.a])));
      ok(by.length >= (op[1] in sc.pts && sc.pts[op[1]][0] === 'x' ? 2 : 1), `${L}: точка ${op[1]} — на проведённых прямых`);
      ok(by.some((l) => l.c === op[2]), `${L}: цвет точки ${op[1]} — как у её прямой`);
      shown.add(op[1]);
    }
  }
  ok(Object.keys(sc.pts).every((k) => shown.has(k)), `${L}: все новые точки появляются`);
  ok(g.poly.every((n) => shown.has(n) || g.given.some((x) => x.name === n)), `${L}: у каждой вершины сечения есть шаг`);
  // поворот в конце: в середине сечение видно ровно «с ребра», в начале и в конце — раскрыто
  const w = G.splashTurn(sc, g), nf = pl.n.map(F), look = (v) => Math.abs(G.fdot(nf, G.viewOf(v.yaw, v.pitch).c)) / G.flen(nf);
  ok(w && look(w[1]) < 1e-6 && look(w[0]) > 0.25 && look(w[2]) > 0.25, `${L}: поворот показывает плоское сечение (${w ? w.map((v) => look(v).toFixed(2)).join(' → ') : 'нет'})`);
}

// ---------- код прогресса ----------
if (mine(1)) {
  const p = { t: { t1: { n: 5, ok: 4, st: 3, m: 1, ts: 1765000000000 }, b4: { n: 2, ok: 0, st: 0, m: 0, ts: 1765000500000 } }, l: { sec: 1, trace: 1 } };
  const code = G.progCode(p);
  ok(/^SEC1\.[A-Za-z0-9_-]+\.[0-9a-f]{6}$/.test(code), 'код прогресса — SEC1.…');
  ok(code.length < 400, 'код короткий: ' + code.length);
  const back = G.progParse(code);
  ok(!back.err && back.t.t1.ok === 4 && back.t.t1.m === 1 && back.t.b4.n === 2 && back.l.trace === 1, 'код читается обратно');
  ok(G.progParse('  ' + code.slice(0, 10) + '\n' + code.slice(10) + ' ').t, 'код с пробелами и переносами читается');
  ok(G.progParse(code.slice(0, -1) + (code.slice(-1) === '0' ? '1' : '0')).err, 'испорченный код не принимается');
  ok(G.progParse('привет').err, 'не код — понятная ошибка');
  const mine = { t: { t1: { n: 7, ok: 2, st: 1, m: 0, ts: 1766000000000 } }, l: {} };
  const m = G.progMerge(mine, back);
  ok(m.t.t1.n === 7 && m.t.t1.ok === 4 && m.t.t1.m === 1 && m.t.t1.st === 1 && m.t.b4.n === 2 && m.l.sec === 1, 'объединение: максимум, «освоено» не теряется, серия — свежая');
  const d = G.progDiff(mine, back);
  ok(d.lines.length >= 2 && d.lines.some((x) => /освоено/.test(x)), 'показ изменений перед объединением');
  ok(G.progDiff(m, back).lines.length === 0, 'повторная загрузка — ничего нового');
  ok(!G.sanitizeProg({ t: { zz: { n: 1 } } }).t.zz, 'неизвестный тип отбрасывается');
}

for (const k of Object.keys(stat)) console.log(`  ${k} ${G.typeName(G.TYPE[k])}: ${stat[k]}`);
console.log(`ИТОГ ${fails} ${passed}`);
process.exit(fails ? 1 : 0);
