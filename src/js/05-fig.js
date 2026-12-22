// ===== Фигуры =====
// Вершины — целые координаты: x вправо, y вверх, z к зрителю. Имена как в учебнике (A₁ пишется «A1»).
// Рёбра и грани задаются строками имён: 'AA1' — ребро AA₁, 'ABB1A1' — грань ABB₁A₁.

const nm = (id) => String(id).replace(/([A-Z])1/g, '$1₁'); // 'A1B1' → 'A₁B₁'
const ids = (s) => s.match(/[A-Z]1?/g);

const FIG_DEF = {
  tet: {
    title: 'Треугольная пирамида', short: 'Пирамида', of: 'пирамиды', name: 'DABC',
    verts: () => ({ A: [0, 0, 3], B: [5, 0, 7], C: [9, 0, 2], D: [4, 7, 3] }),
    edges: ['AB', 'BC', 'AC', 'DA', 'DB', 'DC'],
    faces: ['ABC', 'ABD', 'BCD', 'ACD'],
    view: { yaw: 0.3, pitch: 0.22 },
  },
  box: {
    title: 'Прямоугольный параллелепипед', short: 'Параллелепипед', of: 'параллелепипеда', name: 'ABCDA1B1C1D1',
    verts: (d) => ({
      A: [0, 0, d.d], B: [d.w, 0, d.d], C: [d.w, 0, 0], D: [0, 0, 0],
      A1: [0, d.h, d.d], B1: [d.w, d.h, d.d], C1: [d.w, d.h, 0], D1: [0, d.h, 0],
    }),
    edges: ['AB', 'BC', 'CD', 'AD', 'A1B1', 'B1C1', 'C1D1', 'A1D1', 'AA1', 'BB1', 'CC1', 'DD1'],
    faces: ['ABCD', 'A1B1C1D1', 'ABB1A1', 'BCC1B1', 'CDD1C1', 'ADD1A1'],
    view: { yaw: 0.5, pitch: 0.3 },
  },
  pri: {
    title: 'Треугольная призма', short: 'Призма', of: 'призмы', name: 'ABCA1B1C1',
    verts: (d) => ({
      A: [0, 0, 3], B: [4, 0, 7], C: [8, 0, 2],
      A1: [0, d.h, 3], B1: [4, d.h, 7], C1: [8, d.h, 2],
    }),
    edges: ['AB', 'BC', 'AC', 'A1B1', 'B1C1', 'A1C1', 'AA1', 'BB1', 'CC1'],
    faces: ['ABC', 'A1B1C1', 'ABB1A1', 'BCC1B1', 'ACC1A1'],
    view: { yaw: 0.3, pitch: 0.3 },
  },
  pyr: {
    title: 'Правильная четырёхугольная пирамида', short: 'Четырёхугольная пирамида', of: 'пирамиды', name: 'SABCD',
    verts: (d) => ({ A: [0, 0, 6], B: [6, 0, 6], C: [6, 0, 0], D: [0, 0, 0], S: [3, d.h, 3] }),
    edges: ['AB', 'BC', 'CD', 'AD', 'SA', 'SB', 'SC', 'SD'],
    faces: ['ABCD', 'SAB', 'SBC', 'SCD', 'SAD'],
    view: { yaw: 0.45, pitch: 0.28 },
  },
  // правильная шестиугольная призма: √3 ≈ 7/4 (отличие 1 %), зато все параллельности — точные:
  // AB ∥ DE ∥ CF, BC ∥ EF ∥ AD, CD ∥ AF ∥ BE
  hex: {
    title: 'Правильная шестиугольная призма', short: 'Шестиугольная призма', of: 'шестиугольной призмы', name: 'ABCDEFA1B1C1D1E1F1',
    verts: (d) => {
      const b = { A: [-4, 7], B: [4, 7], C: [8, 0], D: [4, -7], E: [-4, -7], F: [-8, 0] }, o = {};
      for (const k in b) o[k] = [b[k][0], 0, b[k][1]];
      for (const k in b) o[k + '1'] = [b[k][0], d.h, b[k][1]];
      return o;
    },
    edges: ['AB', 'BC', 'CD', 'DE', 'EF', 'AF', 'A1B1', 'B1C1', 'C1D1', 'D1E1', 'E1F1', 'A1F1', 'AA1', 'BB1', 'CC1', 'DD1', 'EE1', 'FF1'],
    faces: ['ABCDEF', 'A1B1C1D1E1F1', 'ABB1A1', 'BCC1B1', 'CDD1C1', 'DEE1D1', 'EFF1E1', 'AFF1A1'],
    view: { yaw: 0.3, pitch: 0.32 },
  },
  // наклонный параллелепипед: верхнее основание сдвинуто вправо на s
  obl: {
    title: 'Наклонный параллелепипед', short: 'Наклонный параллелепипед', of: 'наклонного параллелепипеда', name: 'ABCDA1B1C1D1',
    verts: (d) => ({
      A: [0, 0, d.d], B: [d.w, 0, d.d], C: [d.w, 0, 0], D: [0, 0, 0],
      A1: [d.s, d.h, d.d], B1: [d.w + d.s, d.h, d.d], C1: [d.w + d.s, d.h, 0], D1: [d.s, d.h, 0],
    }),
    edges: ['AB', 'BC', 'CD', 'AD', 'A1B1', 'B1C1', 'C1D1', 'A1D1', 'AA1', 'BB1', 'CC1', 'DD1'],
    faces: ['ABCD', 'A1B1C1D1', 'ABB1A1', 'BCC1B1', 'CDD1C1', 'ADD1A1'],
    view: { yaw: 0.42, pitch: 0.32 },
  },
};

// Собрать фигуру: точные вершины, рёбра, грани с внешними нормалями, пары параллельных граней.
function makeFig(kind, dims) {
  const def = FIG_DEF[kind];
  dims = dims || {};
  const vv = def.verts(dims);
  const V = Object.keys(vv).map((id) => ({ id, name: nm(id), P: V3(...vv[id]), F: vv[id].slice() }));
  const vi = {};
  V.forEach((v, i) => { vi[v.id] = i; });
  const E = def.edges.map((s) => { const [a, b] = ids(s); return { a: vi[a], b: vi[b], name: nm(s), faces: [] }; });
  let cen = V3(0, 0, 0);
  V.forEach((v) => { cen = vadd(cen, v.P); });
  cen = vmul(cen, Q(1, V.length));
  const Fc = def.faces.map((s, fi) => {
    const vs = ids(s).map((x) => vi[x]);
    let pl = planeOf(V[vs[0]].P, V[vs[1]].P, V[vs[2]].P);
    vs.forEach((k) => { if (!inPlane(V[k].P, pl)) throw new Error('грань не плоская: ' + s); });
    if (qcmp(vdot(pl.n, cen), pl.c) > 0) pl = { n: vmul(pl.n, Q(-1)), c: qneg(pl.c) };
    const nf = vf(pl.n), len = flen(nf);
    const edges = [];
    E.forEach((e, ei) => { if (vs.includes(e.a) && vs.includes(e.b)) { edges.push(ei); e.faces.push(fi); } });
    return { vs, name: nm(s), pl, nf: fmul(nf, 1 / len), cf: qf(pl.c) / len, edges };
  });
  E.forEach((e) => { if (e.faces.length !== 2) throw new Error('ребро не на двух гранях: ' + e.name); });
  // выпуклость: все вершины по одну сторону каждой грани
  Fc.forEach((f) => V.forEach((v) => { if (qcmp(vdot(f.pl.n, v.P), f.pl.c) > 0) throw new Error('фигура не выпуклая'); }));
  const par = [];
  Fc.forEach((f, i) => Fc.forEach((g, j) => { if (i < j && vzero(vcross(f.pl.n, g.pl.n))) par.push([i, j]); }));
  const cf = vf(cen);
  const R = Math.max(...V.map((v) => flen(fsub(v.F, cf))));
  return { kind, def, dims, V, E, F: Fc, par, cen, cf, R, name: nm(def.name) };
}

// грани (номера), в плоскостях которых лежит точка — точно
const planesOf = (fig, P) => fig.F.map((f, i) => (inPlane(P, f.pl) ? i : -1)).filter((i) => i >= 0);
// точка внутри фигуры или на её поверхности — точно
const insideFig = (fig, P) => fig.F.every((f) => qcmp(vdot(f.pl.n, P), f.pl.c) <= 0);
// грани, параллельные грани fi
const parOf = (fig, fi) => fig.par.filter((p) => p.includes(fi)).map((p) => (p[0] === fi ? p[1] : p[0]));
const edgeName = (fig, ei) => fig.E[ei].name;

// ===== Вид: параллельная (ортогональная) проекция, поворот вокруг вертикали (yaw) и наклон (pitch) =====
function viewOf(yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const c = [cp * sy, sp, cp * cy];          // направление к зрителю
  const r = [cy, 0, -sy];                    // вправо на экране
  const u = [-sp * sy, cp, -sp * cy];        // вверх на экране
  return { yaw, pitch, c, r, u, p: (F) => [fdot(F, r), -fdot(F, u), fdot(F, c)] };
}
