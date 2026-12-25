// ===== Учебник =====
// Каждый урок: короткий текст «что и почему» + пример (задание) с пошаговым решением.
// Названия и тексты — в 07-words-lessons.js (l_…, h_…), показываются на языке интерфейса.
// Примеры задаются вручную; tests/core.js проверяет, что каждый строится и рисунок читается.

const LESSONS = [
  {
    id: 'how', practice: 'b1', pic: MINI_SPEC.b1,
  },
  {
    id: 'sec', practice: 't1',
    demo: { fig: 'tet', dims: {}, G: [{ kind: 'e', e: 'DA', t: '1/3' }, { kind: 'e', e: 'DB', t: '2/5' }, { kind: 'e', e: 'DC', t: '1/2' }] },
  },
  {
    id: 'corner', practice: 'b6',
    demo: MINI_SPEC.b7,
  },
  {
    id: 'par', practice: 'b2',
    demo: { fig: 'box', dims: { w: 6, d: 4, h: 5 }, G: [{ kind: 'e', e: 'AA1', t: '1/3' }, { kind: 'e', e: 'BB1', t: '2/5' }, { kind: 'e', e: 'CC1', t: '2/5' }] },
  },
  {
    id: 'trace', practice: 't2',
    demo: { fig: 'tet', dims: {}, G: [{ kind: 'e', e: 'DB', t: '2/3' }, { kind: 'e', e: 'AB', t: '2/5' }, { kind: 'e', e: 'AC', t: '1/3' }] },
  },
  {
    id: 'ext', practice: 't3',
    demo: { fig: 'tet', dims: {}, G: [{ kind: 'e', e: 'AC', t: '1/2' }, { kind: 'x', e: 'BC', t: '-2/5' }, { kind: 'e', e: 'DC', t: '2/5' }] },
  },
  {
    id: 'face', practice: 't4',
    demo: { fig: 'tet', dims: {}, G: [{ kind: 'e', e: 'DA', t: '1/3' }, { kind: 'e', e: 'AC', t: '1/3' }, { kind: 'f', f: 'ABD', w: [2, 1, 2] }] },
  },
  {
    id: 'faces', practice: 'b10',
    demo: MINI_SPEC.b10,
  },
  {
    id: 'many', practice: 'b4',
    demo: { fig: 'box', dims: { w: 5, d: 4, h: 4 }, G: [{ kind: 'e', e: 'AA1', t: '1/3' }, { kind: 'e', e: 'AD', t: '3/4' }, { kind: 'e', e: 'A1B1', t: '2/3' }] },
  },
  {
    id: 'parpl', practice: 't6',
    demo: MINI_SPEC.t6,
  },
  {
    id: 'parln', practice: 't7',
    demo: MINI_SPEC.t7,
  },
  {
    id: 'figs', practice: 'h2',
    demo: MINI_SPEC.h3,
  },
  {
    id: 'check', practice: 'b11',
    demo: { fig: 'box', dims: { w: 7, d: 5, h: 5 }, G: [{ kind: 'e', e: 'A1B1', t: '1/2' }, { kind: 'e', e: 'C1D1', t: '3/4' }, { kind: 'e', e: 'BC', t: '2/5' }] },
  },
];

const lessonTitle = (l) => U('l_' + l.id);
const lessonHtml = (l) => U('h_' + l.id);
