'use strict';
// ===== Точная арифметика =====
// Все построения считаются в рациональных числах на BigInt, без погрешностей:
// «лежит ли точка в плоскости», «пересекаются ли прямые или скрещиваются» решается точно.
// Плавающая запятая — только для рисунка.

function bgcd(a, b) {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b) { const t = a % b; a = b; b = t; }
  return a;
}
function Q(n, d) {
  n = BigInt(n);
  d = d === undefined ? 1n : BigInt(d);
  if (d === 0n) throw new Error('деление на ноль');
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d);
  if (g > 1n) { n /= g; d /= g; }
  return { n, d };
}
const Q0 = Q(0), Q1 = Q(1);
const qadd = (a, b) => (a.d === b.d ? Q(a.n + b.n, a.d) : Q(a.n * b.d + b.n * a.d, a.d * b.d));
const qsub = (a, b) => (a.d === b.d ? Q(a.n - b.n, a.d) : Q(a.n * b.d - b.n * a.d, a.d * b.d));
const qmul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qdiv = (a, b) => { if (b.n === 0n) throw new Error('деление на ноль'); return Q(a.n * b.d, a.d * b.n); };
const qneg = (a) => ({ n: -a.n, d: a.d });
const qsgn = (a) => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
const qeq = (a, b) => a.n === b.n && a.d === b.d;
const qcmp = (a, b) => qsgn(qsub(a, b));
const qf = (a) => Number(a.n) / Number(a.d);
// «2/3», «-1/2», «4» или число-целое
function qp(x) {
  if (typeof x === 'object') return x;
  if (typeof x === 'number') { if (!Number.isInteger(x)) throw new Error('нужна дробь строкой: ' + x); return Q(x); }
  const m = String(x).trim().match(/^(-?\d+)(?:\/(\d+))?$/);
  if (!m) throw new Error('не дробь: ' + x);
  return Q(m[1], m[2] || 1);
}
const qs = (a) => (a.d === 1n ? String(a.n) : a.n + '/' + a.d);

// векторы — массивы из трёх Q
const V3 = (x, y, z) => [qp(x), qp(y), qp(z)];
const vadd = (a, b) => [qadd(a[0], b[0]), qadd(a[1], b[1]), qadd(a[2], b[2])];
const vsub = (a, b) => [qsub(a[0], b[0]), qsub(a[1], b[1]), qsub(a[2], b[2])];
const vmul = (a, k) => [qmul(a[0], k), qmul(a[1], k), qmul(a[2], k)];
const vdot = (a, b) => qadd(qadd(qmul(a[0], b[0]), qmul(a[1], b[1])), qmul(a[2], b[2]));
const vcross = (a, b) => [
  qsub(qmul(a[1], b[2]), qmul(a[2], b[1])),
  qsub(qmul(a[2], b[0]), qmul(a[0], b[2])),
  qsub(qmul(a[0], b[1]), qmul(a[1], b[0])),
];
const vzero = (a) => a[0].n === 0n && a[1].n === 0n && a[2].n === 0n;
const veq = (a, b) => qeq(a[0], b[0]) && qeq(a[1], b[1]) && qeq(a[2], b[2]);
const vf = (a) => [qf(a[0]), qf(a[1]), qf(a[2])];
const vkey = (a) => a.map(qs).join(',');
// точка на отрезке/прямой: a + (b − a)·t
const vlerp = (a, b, t) => vadd(a, vmul(vsub(b, a), qp(t)));

// пересечение прямых p1 + s·d1 и p2 + t·d2: точка или null (параллельны, совпадают или скрещиваются)
function lineX(p1, d1, p2, d2) {
  const c = vcross(d1, d2);
  if (vzero(c)) return null;
  const w = vsub(p2, p1);
  if (qsgn(vdot(w, c)) !== 0) return null; // не в одной плоскости — скрещиваются
  const s = qdiv(vdot(vcross(w, d2), c), vdot(c, c));
  return vadd(p1, vmul(d1, s));
}
// лежит ли точка P на прямой p + t·d
const onLine = (P, p, d) => vzero(vcross(vsub(P, p), d));
// плоскость {n, c}: n·x = c
const planeOf = (a, b, c) => { const n = vcross(vsub(b, a), vsub(c, a)); return { n, c: vdot(n, a) }; };
const inPlane = (P, pl) => qeq(vdot(pl.n, P), pl.c);
// параметр точки P на прямой p + t·d (P лежит на прямой)
function lineT(P, p, d) {
  const w = vsub(P, p);
  return qdiv(vdot(w, d), vdot(d, d));
}

// мелкая плавающая геометрия для рисунка
const fsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const fadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const fmul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const fdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const flen = (a) => Math.sqrt(fdot(a, a));

// случайные числа по зерну
function rngOf(seed) {
  let s = seed >>> 0;
  const r = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return r;
}
