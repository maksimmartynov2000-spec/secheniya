// ===== Экраны =====
const $ = (s, r) => (r || document).querySelector(s);
const UI = {
  view: 'home', sec: null, type: null, lesson: null,
  task: null, cons: null, mode: 'line', sel: [], pick: [], state: 'work', step: 0, why: null, msg: null, hlLine: -1, sheet: null,
  // auto — подсказка «точки пересечения ставятся сами» (запоминается); hu — в этом задании была прямая с подсказкой
  auto: store.get('auto', true) !== false, hu: false,
};
let stage = null;
const minis = [];

const ICON = {
  prof: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.9"/><path d="M4.6 20.2c.9-3.9 3.9-6 7.4-6s6.5 2.1 7.4 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5 7.5 12l7.5 7.5"/></svg>',
  undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7H4.5V2.5"/><path d="M4.8 7A8 8 0 1 1 4 13"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
};

const ROT_TIP = window.matchMedia && matchMedia('(pointer: coarse)').matches
  ? 'Поворачивайте одним пальцем, увеличивайте двумя' : 'Поворачивайте мышью, увеличивайте колёсиком';
function toast(text, ms) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(toast.tm);
  toast.tm = setTimeout(() => el.classList.remove('on'), ms || 2600);
}
function bar(backTo, backLabel, title) {
  return `<header class="bar">${backTo ? `<button type="button" class="back" data-a="${backTo}" aria-label="Назад: ${esc(backLabel)}">${ICON.back}<span>${esc(backLabel)}</span></button>` : '<span></span>'}`
    + `<h1 class="bt">${esc(title)}</h1><button type="button" class="ib" data-a="prog" aria-label="Прогресс" title="Прогресс">${ICON.prof}</button></header>`;
}
function killStages() {
  if (stage) { stage.destroy(); stage = null; }
  while (minis.length) minis.pop().destroy();
}
function saveUI() {
  store.set('ui', { view: UI.view, sec: UI.sec, type: UI.type, lesson: UI.lesson });
  if (UI.view === 'task' && UI.task) {
    store.set('cur', { type: UI.type, seed: UI.task.seed, acts: UI.cons.acts, pick: UI.pick, mode: UI.mode, state: UI.state, step: UI.step, why: UI.why, hu: UI.hu });
  }
}

function show(view, o) {
  o = o || {};
  killStages();
  UI.view = view;
  const app = $('#app');
  app.className = 'v-' + view;
  if (view === 'home') renderHome(app);
  else if (view === 'sec') renderSec(app);
  else if (view === 'task') renderTask(app, o);
  else if (view === 'learn') renderLearn(app);
  else if (view === 'lesson') renderLesson(app);
  saveUI();
  if (!o.keepScroll) window.scrollTo(0, 0);
}

// ---------- главный экран ----------
function secStats(sid) {
  const ts = TYPES.filter((t) => t.sec === sid);
  return { n: ts.length, m: ts.filter((t) => tp(t.id).m).length };
}
function renderHome(app) {
  const ln = LESSONS.filter((l) => prog().l[l.id]).length;
  const tile = (a, id, title, sub, pic) => `<button type="button" class="tile" data-a="${a}" data-id="${id}"><div class="tpic" data-pic="${pic}"></div><div class="tt">${title}</div><div class="ts">${sub}</div></button>`;
  app.innerHTML = `<header class="bar home"><div class="brand"><h1>Сечения</h1></div><button type="button" class="ib" data-a="prog" aria-label="Прогресс" title="Прогресс">${ICON.prof}</button></header>
  <main class="wrap">
    <p class="lead">Строим сечения многогранников по трём точкам. Рисунок можно повернуть кнопкой «3D».</p>
    <div class="tiles">
      ${tile('learn', '', 'Учебник', `${LESSONS.length} уроков · пройдено ${ln}`, 'learn')}
      ${SECTIONS.map((s) => { const st = secStats(s.id); return tile('sec', s.id, s.title, `освоено ${st.m} из ${st.n}`, s.id); }).join('')}
    </div>
  </main>`;
  app.querySelectorAll('[data-pic]').forEach((el) => {
    const t = MINI[el.dataset.pic]();
    if (!t) return;
    const s = new Stage(el, { static: true });
    s.setFig(t.fig, fitPoints(t));
    s.setScene(() => stepScene(t, t.steps.length - 1));
    minis.push(s);
  });
}
// картинки на плитках — задания из учебника
const MINI_CACHE = {};
const MINI = {
  learn: () => miniOf('trace', null),
  tet: () => miniOf('sec', null),
  box: () => miniOf('many', null),
  oth: () => miniOf(null, { fig: 'pri', dims: { h: 6 }, G: [{ kind: 'e', e: 'AA1', t: '2/3' }, { kind: 'e', e: 'BB1', t: '1/3' }, { kind: 'e', e: 'C1A1', t: '1/2' }] }),
};
function miniOf(lid, spec) {
  const k = lid || JSON.stringify(spec);
  if (!(k in MINI_CACHE)) {
    const t = buildTask(lid ? LESSONS.find((l) => l.id === lid).demo : spec);
    MINI_CACHE[k] = t.bad ? null : t;
  }
  return MINI_CACHE[k];
}

// ---------- раздел ----------
function renderSec(app) {
  const S = SECTIONS.find((s) => s.id === UI.sec);
  const ts = TYPES.filter((t) => t.sec === S.id);
  let h = bar('home', 'Сечения', S.title) + `<main class="wrap"><p class="sub">${S.sub}</p>`;
  [1, 2, 3].forEach((lv) => {
    const tl = ts.filter((t) => t.lvl === lv);
    if (!tl.length) return;
    h += `<h2 class="lvl">${LVL_NAME[lv]}</h2><div class="list">`;
    tl.forEach((t) => {
      const r = tp(t.id);
      const st = r.m ? '<span class="mast">✓ освоено</span>'
        : `<span class="dots" aria-label="серия ${r.st} из ${MASTER_N}">${'●'.repeat(Math.min(r.st, MASTER_N))}${'○'.repeat(MASTER_N - Math.min(r.st, MASTER_N))}</span>`;
      h += `<button type="button" class="row" data-a="type" data-id="${t.id}"><span class="rn">${esc(t.name)}</span><span class="rs">${st}${r.ok ? `<small>решено ${r.ok}</small>` : ''}</span></button>`;
    });
    h += '</div>';
  });
  h += `<p class="note">Тип освоен, когда ${MASTER_N} задания подряд решены верно с первой проверки, без «Решения» и без подсказки (значок рядом с «3D»).</p></main>`;
  app.innerHTML = h;
}

// ---------- задание ----------
function newTask(typeId, seed) {
  for (let k = 0; k < 20; k++) {
    const t = genTask(typeId, (seed + k * 7919) >>> 0);
    if (t) { t.seed = (seed + k * 7919) >>> 0; return t; }
  }
  throw new Error('не удалось составить задание');
}
const rndSeed = () => (Math.random() * 4294967296) >>> 0;

function renderTask(app, o) {
  const T = TYPE[UI.type];
  const S = SECTIONS.find((s) => s.id === T.sec);
  if (!o.restore) {
    UI.task = newTask(T.id, o.seed !== undefined ? o.seed : rndSeed());
    UI.cons = new Cons(UI.task.fig, UI.task.given, frameOf(UI.task));
    Object.assign(UI, { mode: 'line', sel: [], pick: [], state: 'work', step: 0, why: null, msg: null, hlLine: -1, hu: false });
  }
  UI.cons.auto = UI.auto;
  app.innerHTML = bar('sec', S.title, T.name) + `<div class="task"><div class="stagebox" id="stg"></div><div class="panel" id="pnl"></div></div>`;
  stage = new Stage($('#stg'), {
    autoH: true,
    onTap: onTap,
    onCross: onCross,
    hint: { on: UI.auto, onToggle: setAuto },
    onDragHint: () => toast('Чтобы повернуть фигуру, нажмите «3D». Увеличить — «+» или двумя пальцами'),
    on3D: (on) => { if (on) toast(ROT_TIP, 2400); },
  });
  stage.setFig(UI.task.fig, fitPoints(UI.task));
  stage.setScene(taskScene);
  renderPanel();
}
function taskScene() {
  if (UI.state === 'sol') return stepScene(UI.task, UI.step);
  if (UI.state === 'done') return consScene(UI.cons, { done: UI.pick });
  const nums = {};
  if (UI.mode === 'sec') UI.pick.forEach((i, k) => { nums[i] = String(k + 1); });
  return consScene(UI.cons, { sel: UI.mode === 'sec' ? [] : UI.sel, path: UI.mode === 'sec' ? UI.pick : null, nums, hlLine: UI.hlLine, hl: UI.mode === 'sec' ? UI.pick : [] });
}
const pn = (i) => UI.cons.pts[i].name;

function hintText() {
  if (UI.mode === 'line') {
    if (!UI.sel.length) {
      return 'Отметьте две точки — через них пройдёт прямая. Соединять можно только точки, лежащие в плоскости одной грани.'
        + (UI.auto ? ' Подсказка включена: точки пересечения ставятся сами, но такое решение не идёт в серию.'
          : ' Подсказка выключена: точки ставятся только на рёбрах. Ребро продлевают прямой через две его точки, пересечение двух прямых отмечают нажатием на него.');
    }
    return `Выбрана точка ${pn(UI.sel[0])}. Отметьте вторую.`;
  }
  if (UI.mode === 'par') {
    if (!UI.sel.length) return 'Отметьте две точки прямой-образца, потом точку, через которую провести параллельную ей прямую.';
    if (UI.sel.length === 1) return `Образец: ${pn(UI.sel[0])}… — отметьте вторую точку образца.`;
    return `Образец ${pn(UI.sel[0])}${pn(UI.sel[1])}. Теперь точка, через которую провести прямую, параллельную ${pn(UI.sel[0])}${pn(UI.sel[1])}.`;
  }
  if (!UI.pick.length) return 'Отмечайте вершины сечения по порядку обхода, потом нажмите «Проверить».';
  return `Сечение: ${UI.pick.map(pn).join('')}… Повторное нажатие на последнюю точку убирает её.`;
}

function renderPanel() {
  const p = $('#pnl');
  if (!p) return;
  const t = UI.task, fig = t.fig;
  const cond = `<div class="cond"><p class="ct">Постройте сечение ${fig.def.of} ${fig.name} плоскостью ${t.given.map((g) => g.name).join('')}.</p><p class="cg">${esc(givenText(fig, t.given))}</p></div>`;
  let h = cond;
  if (UI.state === 'work') {
    const hasPar = fig.par.length > 0;
    const mb = (m, label) => `<button type="button" data-mode="${m}" aria-pressed="${UI.mode === m}">${label}</button>`;
    h += `<div class="seg${hasPar ? ' three tool' : ''}" role="group" aria-label="Инструмент">${mb('line', 'Прямая')}${hasPar ? mb('par', 'Параллельная') : ''}${mb('sec', 'Сечение')}</div>`;
    const m = UI.msg;
    h += `<p class="msg${m && m.cls ? ' ' + m.cls : ''}" aria-live="polite">${esc(m ? m.text : hintText())}</p>`;
    h += `<div class="acts"><button type="button" class="btn sec" data-a="undo" ${UI.cons.acts.length || UI.pick.length ? '' : 'disabled'}>${ICON.undo}<span>Отменить</span></button>`
      + `<button type="button" class="btn sec" data-a="clear" ${UI.cons.acts.length || UI.pick.length ? '' : 'disabled'}>Очистить</button></div>`;
    if (UI.mode === 'sec') h += `<button type="button" class="btn wide" data-a="check" ${UI.pick.length >= 3 ? '' : 'disabled'}>${ICON.check}<span>Проверить</span></button>`;
    h += `<button type="button" class="btn ghost wide" data-a="sol">Показать решение</button>`;
  } else if (UI.state === 'done') {
    const r = tp(t.type);
    const sname = UI.pick.map(pn).join('');
    h += `<div class="res ok"><p><b>Верно!</b> Сечение — ${POLY_NAME[UI.pick.length]} ${sname}.</p><p class="small">${UI.hu ? 'Решено с подсказкой — в серию не идёт. ' : ''}${r.m ? (r.st === MASTER_N ? 'Тип освоен ✓' : 'Тип освоен ✓ · серия ' + r.st) : `Серия: ${r.st} из ${MASTER_N}`}</p></div>`;
    h += `<button type="button" class="btn wide" data-a="next">Ещё задание</button><button type="button" class="btn ghost wide" data-a="showsol">Посмотреть решение</button>`;
  } else {
    if (UI.why) h += `<div class="res bad"><p><b>Неверно.</b> ${esc(UI.why)} Вот как строится сечение:</p></div>`;
    h += stepsBox(t, UI.step);
    h += `<button type="button" class="btn wide" data-a="next">Ещё задание</button>`;
  }
  p.innerHTML = h;
}
function stepsBox(t, k) {
  const n = t.steps.length - 1;
  return `<div class="steps"><p class="sh">${k ? `Шаг ${k} из ${n}` : 'Условие'}</p><p class="stx">${esc(t.steps[k].text)}</p>`
    + `<div class="nav"><button type="button" class="btn sec" data-a="sprev" ${k ? '' : 'disabled'} aria-label="Назад">‹ Назад</button>`
    + `<button type="button" class="btn sec" data-a="snext" ${k < n ? '' : 'disabled'}>Дальше ›</button></div></div>`;
}

function setMsg(text, cls) { UI.msg = text ? { text, cls } : null; }
function setAuto(on) {
  UI.auto = on;
  store.set('auto', on);
  if (UI.cons) UI.cons.auto = on;
  toast(on ? 'Подсказка включена' : 'Подсказка выключена', 1600);
  setMsg(null);
  refresh();
}
// имя прямой построения: ребро — по вершинам, проведённая — по двум её точкам
function lineName(li) {
  const c = UI.cons, L = c.lines[li];
  if (L.kind === 'e') return c.fig.E[L.ei].name;
  if (L.kind === 'l') return pn(L.a) + pn(L.b);
  const other = L.pts.find((i) => i !== L.a);
  return other !== undefined ? pn(L.a) + pn(other) : `через ${pn(L.a)} параллельно ${pn(L.ref[0])}${pn(L.ref[1])}`;
}
// нажатие на пересечение двух прямых рисунка (не на точку)
function onCross(a, b) {
  if (UI.view !== 'task' || UI.state !== 'work' || UI.mode === 'sec') { onTap(null); return; }
  const c = UI.cons;
  const r = c.cross(a, b);
  if (r.err === 'have') { onTap(r.pt); return; }
  UI.hlLine = -1;
  const A = lineName(a), B = lineName(b);
  if (r.ok) {
    const f = c.lines[a].planes.filter((x) => c.lines[b].planes.includes(x));
    setMsg(`Прямые ${A} и ${B} лежат в одной плоскости${f.length ? ' ' + c.fig.F[f[0]].name : ''} и пересекаются — отмечена точка ${pn(r.pt)}.`, 'ok');
  } else if (r.err === 'skew') {
    setMsg(`Прямые ${A} и ${B} не лежат в одной плоскости — они скрещиваются. На рисунке они пересекаются, а в пространстве общей точки у них нет.`, 'err');
  } else setMsg(`Прямые ${A} и ${B} параллельны — общей точки нет.`, 'err');
  refresh();
}
function onTap(id) {
  if (UI.view !== 'task' || UI.state !== 'work') return;
  const c = UI.cons;
  UI.hlLine = -1;
  setMsg(null);
  if (id === null) { UI.sel = []; refresh(); return; }
  if (UI.mode === 'line') {
    if (!UI.sel.length) UI.sel = [id];
    else if (UI.sel[0] === id) UI.sel = [];
    else {
      const a = UI.sel[0];
      UI.sel = [];
      const r = c.line(a, id);
      if (r.ok && !r.ext && UI.auto) UI.hu = true;
      lineMsg(r, a, id);
    }
  } else if (UI.mode === 'par') {
    if (UI.sel.includes(id)) { UI.sel = UI.sel.filter((x) => x !== id); refresh(); return; }
    UI.sel.push(id);
    if (UI.sel.length === 2 && !c.common(UI.sel[0], UI.sel[1]).length) {
      setMsg(`${pn(UI.sel[0])} и ${pn(UI.sel[1])} не лежат в плоскости одной грани — такой прямой-образца нет. Начните заново.`, 'err');
      UI.sel = [];
    } else if (UI.sel.length === 3) {
      const [a, b, t] = UI.sel;
      UI.sel = [];
      const r = c.par(t, a, b);
      if (r.ok && UI.auto) UI.hu = true;
      if (r.err === 'nopar') setMsg(`Параллельную можно провести только в грани, параллельной грани с прямой ${pn(a)}${pn(b)}. Точка ${pn(t)} в такой грани не лежит.`, 'err');
      else lineMsg(r, t, null, `через ${pn(t)} параллельно ${pn(a)}${pn(b)}`);
    }
  } else {
    if (UI.pick[UI.pick.length - 1] === id) UI.pick.pop();
    else if (UI.pick.includes(id)) setMsg(`Точка ${pn(id)} уже выбрана.`, 'err');
    else UI.pick.push(id);
  }
  refresh();
}
function lineMsg(r, a, b, parText) {
  const c = UI.cons;
  if (r.ok && r.ext) {
    UI.hlLine = r.line;
    setMsg(`Ребро ${c.fig.E[c.lines[r.line].ei].name} продлено — теперь можно отметить его пересечение с другой прямой этой плоскости.`, 'ok');
  } else if (r.ok) {
    const L = c.lines[r.line];
    UI.hlLine = r.line;
    const nm2 = parText ? `Проведена прямая ${parText}.` : `Проведена прямая ${pn(a)}${pn(b)}.`;
    setMsg(nm2 + (L.fresh.length ? ` Новые точки: ${L.fresh.map(pn).join(', ')}.` : ''), 'ok');
  } else if (r.err === 'noface') {
    setMsg(`${pn(r.i)} и ${pn(r.j)} не лежат в плоскости одной грани — соединять нельзя. Соединяют только точки одной грани: тогда прямая лежит и в грани, и в секущей плоскости.`, 'err');
  } else if (r.err === 'edge') {
    const L = c.lines[r.line];
    setMsg(`Это прямая ${c.fig.E[L.ei].name} — она уже на рисунке.`, 'err');
  } else if (r.err === 'dup') setMsg('Такая прямая уже проведена.', 'err');
}
function refresh() {
  if (stage) stage.draw();
  renderPanel();
  saveUI();
}

function doCheck() {
  const r = UI.cons.check(UI.pick, UI.task.sec);
  if (r.ok) {
    progResult(UI.type, UI.hu ? 'hint' : 'ok');
    UI.state = 'done';
  } else {
    progResult(UI.type, 'bad');
    UI.why = r.why === 'extra' ? `Точка ${pn(r.pt)} не лежит в сечении.`
      : r.why === 'few' ? `Не хватает вершин: у этого сечения их ${r.n}.`
        : r.why === 'order' ? 'Вершины отмечены не по порядку обхода.' : 'Одна точка отмечена дважды.';
    UI.state = 'sol';
    UI.step = 1;
  }
  setMsg(null);
  refresh();
}
let confirmTm = 0;
function twoTap(btn, label, fn) {
  if (btn.dataset.armed) { clearTimeout(confirmTm); fn(); return; }
  btn.dataset.armed = '1';
  const old = btn.innerHTML;
  btn.innerHTML = `<span>${label}</span>`;
  btn.classList.add('armed');
  confirmTm = setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.innerHTML = old; btn.classList.remove('armed'); } }, 3000);
}

// ---------- учебник ----------
function renderLearn(app) {
  let h = bar('home', 'Сечения', 'Учебник') + '<main class="wrap"><div class="list">';
  LESSONS.forEach((l, i) => {
    h += `<button type="button" class="row" data-a="lesson" data-id="${l.id}"><span class="rn">${i + 1}. ${esc(l.title)}</span><span class="rs">${prog().l[l.id] ? '<span class="mast">✓</span>' : ''}</span></button>`;
  });
  app.innerHTML = h + '</div></main>';
}
let LT = null; // задание-пример урока
function renderLesson(app) {
  const L = LESSONS.find((l) => l.id === UI.lesson);
  const i = LESSONS.indexOf(L);
  LT = L.demo ? buildTask(L.demo) : null;
  UI.step = 0;
  let h = bar('learn', 'Учебник', `Урок ${i + 1}`) + `<main class="wrap lesson${LT ? ' has-demo' : ''}"><div class="ltext"><h2 class="lh">${esc(L.title)}</h2>${L.html}`;
  if (LT) h += `<p class="ldemo-h">Пример: ${esc(LT.fig.name)}, ${esc(givenText(LT.fig, LT.given))} Листайте шаги — рисунок меняется.</p>`;
  h += '</div>';
  if (LT) h += `<div class="ldemo"><div class="stagebox" id="stg"></div><div id="lsteps"></div></div>`;
  h += '<div class="lend">';
  if (L.practice) h += `<button type="button" class="btn wide" data-a="practice" data-id="${L.practice}">Потренироваться: ${esc(TYPE[L.practice].name)}</button>`;
  if (i + 1 < LESSONS.length) h += `<button type="button" class="btn ghost wide" data-a="lesson" data-id="${LESSONS[i + 1].id}">Следующий урок: ${esc(LESSONS[i + 1].title)}</button>`;
  h += '</div></main>';
  app.innerHTML = h;
  if (LT) {
    stage = new Stage($('#stg'), { autoH: true, onDragHint: () => toast('Чтобы повернуть фигуру, нажмите «3D». Увеличить — «+» или двумя пальцами'), on3D: (on) => { if (on) toast(ROT_TIP, 2400); } });
    stage.setFig(LT.fig, fitPoints(LT));
    stage.setScene(() => stepScene(LT, UI.step));
    lessonSteps();
  } else lessonDone(L.id);
}
function lessonSteps() {
  const box = $('#lsteps');
  if (!box || !LT) return;
  box.innerHTML = stepsBox(LT, UI.step);
  if (UI.step === LT.steps.length - 1) lessonDone(UI.lesson);
}

// ---------- прогресс (окно) ----------
function openSheet(kind) {
  UI.sheet = kind;
  const sh = $('#sheet');
  sh.hidden = false;
  $('#veil').hidden = false;
  document.body.classList.add('noscroll');
  renderSheet();
}
function closeSheet() {
  UI.sheet = null;
  $('#sheet').hidden = true;
  $('#veil').hidden = true;
  document.body.classList.remove('noscroll');
  if (UI.view === 'home' || UI.view === 'sec' || UI.view === 'learn') show(UI.view, { keepScroll: true });
}
let pendingMerge = null;
function renderSheet(extra) {
  const sh = $('#sheet');
  const th = store.get('theme', 'auto');
  let h = `<div class="shead"><h2>Прогресс</h2><button type="button" class="ib x" data-a="close" aria-label="Закрыть">✕</button></div><div class="sbody">`;
  SECTIONS.forEach((s) => {
    const ts = TYPES.filter((t) => t.sec === s.id);
    const ok = ts.reduce((a, t) => a + tp(t.id).ok, 0);
    const st = secStats(s.id);
    h += `<div class="pline"><span>${s.title}</span><span>освоено ${st.m} из ${st.n} · решено ${ok}</span></div>`;
  });
  h += `<div class="pline"><span>Учебник</span><span>пройдено ${LESSONS.filter((l) => prog().l[l.id]).length} из ${LESSONS.length}</span></div>`;
  if (UI.sheet === 'save') {
    const code = progCode();
    h += `<h3>Сохранить прогресс</h3><p class="small">Скопируйте код и отправьте его себе или репетитору. Код загружают кнопкой «Загрузить прогресс» — на любом устройстве.</p>`
      + `<textarea class="code" readonly rows="4" aria-label="Код прогресса">${esc(code)}</textarea>`
      + `<div class="acts"><button type="button" class="btn" data-a="copy">Скопировать</button>${navigator.share ? '<button type="button" class="btn sec" data-a="share">Поделиться</button>' : ''}</div>`;
  } else if (UI.sheet === 'load') {
    h += `<h3>Загрузить прогресс</h3><p class="small">Вставьте код. Прогресс объединится с тем, что уже есть: ничего не потеряется.</p>`
      + `<textarea class="code" id="codein" rows="4" placeholder="SEC1.…" aria-label="Код прогресса"></textarea>`
      + (extra || '')
      + `<div class="acts"><button type="button" class="btn" data-a="parse">Показать, что изменится</button></div>`;
  } else {
    h += `<div class="acts"><button type="button" class="btn" data-a="save">Сохранить прогресс</button><button type="button" class="btn sec" data-a="load">Загрузить прогресс</button></div>`;
  }
  const tb = (v, l) => `<button type="button" data-theme-set="${v}" aria-pressed="${th === v}">${l}</button>`;
  h += `<h3>Тема</h3><div class="seg three" role="group" aria-label="Тема">${tb('auto', 'Как в системе')}${tb('light', 'Светлая')}${tb('dark', 'Тёмная')}</div>`;
  h += `<p class="ver">Версия ${esc(BUILD || '—')} · <button type="button" class="lnk" data-a="upd">проверить обновление</button></p></div>`;
  sh.innerHTML = h;
}

// ---------- нажатия ----------
document.addEventListener('click', (e) => {
  const tb = e.target.closest('[data-theme-set]');
  if (tb) { store.set('theme', tb.dataset.themeSet); applyTheme(tb.dataset.themeSet); renderSheet(); return; }
  const mb = e.target.closest('[data-mode]');
  if (mb && UI.view === 'task') {
    UI.mode = mb.dataset.mode;
    UI.sel = [];
    setMsg(null);
    refresh();
    return;
  }
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === 'home') show('home');
  else if (a === 'sec') { if (b.dataset.id) UI.sec = b.dataset.id; show('sec'); }
  else if (a === 'type') { UI.type = b.dataset.id; show('task'); }
  else if (a === 'learn') show('learn');
  else if (a === 'lesson') { UI.lesson = b.dataset.id; show('lesson'); }
  else if (a === 'practice') { UI.type = b.dataset.id; UI.sec = TYPE[UI.type].sec; show('task'); }
  else if (a === 'prog') openSheet('main');
  else if (a === 'close') closeSheet();
  else if (a === 'save') { UI.sheet = 'save'; renderSheet(); }
  else if (a === 'load') { UI.sheet = 'load'; renderSheet(); }
  else if (a === 'copy') copyCode();
  else if (a === 'share') navigator.share({ text: progCode() }).catch(() => {});
  else if (a === 'parse') parseCode();
  else if (a === 'merge') doMerge();
  else if (a === 'upd') {
    if (!UPD_ON) toast('Проверка работает только на сайте');
    else { toast('Проверяю…', 1200); updCheck(true).then((f) => { if (!f) toast('Это последняя версия'); }); }
  }
  else if (a === 'undo') {
    if (UI.mode === 'sec' && UI.pick.length) UI.pick.pop();
    else { UI.cons.undo(); UI.hlLine = -1; }
    UI.sel = [];
    setMsg(null);
    refresh();
  }
  else if (a === 'clear') {
    const go = () => { UI.cons.replay([]); UI.pick = []; UI.sel = []; UI.hlLine = -1; setMsg(null); refresh(); };
    if (UI.cons.acts.length > 1) twoTap(b, 'Точно очистить?', go); else go();
  }
  else if (a === 'check') doCheck();
  else if (a === 'sol') twoTap(b, 'Показать решение? Задание не засчитается', () => { progResult(UI.type, 'bad'); UI.state = 'sol'; UI.step = 1; UI.why = null; refresh(); });
  else if (a === 'showsol') { UI.state = 'sol'; UI.step = 1; UI.why = null; refresh(); }
  else if (a === 'next') { if (stage) stage.set3D(false, true); show('task'); }
  else if (a === 'sprev' || a === 'snext') {
    UI.step += a === 'snext' ? 1 : -1;
    if (UI.view === 'lesson') { stage.draw(); lessonSteps(); } else refresh();
  }
});
function copyCode() {
  const ta = $('#sheet .code');
  const code = ta ? ta.value : progCode();
  const done = () => toast('Код скопирован');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => { ta.select(); document.execCommand('copy'); done(); });
  else { ta.select(); document.execCommand('copy'); done(); }
}
function parseCode() {
  const v = $('#codein').value;
  const r = progParse(v);
  if (r.err) { renderSheet(`<p class="msg err">${esc(r.err)}</p>`); $('#codein').value = v; return; }
  const d = progDiff(prog(), r);
  pendingMerge = d.merged;
  const list = d.lines.length ? '<ul class="diff">' + d.lines.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>' : '<p class="msg">Ничего нового: этот прогресс уже есть.</p>';
  renderSheet(`<div class="res">${d.lines.length ? '<p><b>Что изменится:</b></p>' : ''}${list}${d.lines.length ? '<button type="button" class="btn wide" data-a="merge">Объединить</button>' : ''}</div>`);
  $('#codein').value = v;
}
function doMerge() {
  if (!pendingMerge) return;
  store.set('prog-backup', prog());
  PROG = pendingMerge;
  progSave();
  pendingMerge = null;
  UI.sheet = 'main';
  renderSheet();
  toast('Прогресс загружен');
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && UI.sheet) closeSheet(); });

function applyTheme(t) {
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
}
