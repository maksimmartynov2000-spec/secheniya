// ===== Экраны =====
const $ = (s, r) => (r || document).querySelector(s);
const UI = {
  view: 'home', sec: null, type: null, lesson: null,
  task: null, cons: null, mode: 'line', sel: [], pick: [], state: 'work', step: 0, why: null, msg: null, hlLine: -1, sheet: null,
  // auto — подсказка «точки пересечения ставятся сами» (запоминается); hu — в этом задании была подсказка или «Один шаг»
  auto: store.get('auto', true) !== false, hu: false,
  // esel — выбранная сторона в «Найдите ошибку»; res — чем кончилось задание; fresh — что появилось последним (рисуется плавно)
  esel: null, res: null, fresh: null,
  // mix — задание открыто из смешанной тренировки
  mix: false,
  // окно: form — что введено в поле личного кода; linking — код проверяется; sharing — открыто «Поделиться»
  form: { text: '', err: '' }, linking: false, sharing: false,
};
let stage = null;
const minis = [];

const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  prof: ico('<circle cx="12" cy="8.2" r="3.9"/><path d="M4.6 20.2c.9-3.9 3.9-6 7.4-6s6.5 2.1 7.4 6"/>'),
  back: ico('<path d="M15 4.5 7.5 12l7.5 7.5"/>'),
  undo: ico('<path d="M9 7H4.5V2.5"/><path d="M4.8 7A8 8 0 1 1 4 13"/>'),
  check: ico('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  clear: ico('<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5"/>'),
  step: ico('<path d="M4 18.5h5v-5h5v-5h5"/><path d="m16 5.5 3.2 3-3.2 3"/>'),
  eye: ico('<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
  mix: ico('<path d="M3 7h3c5 0 6 10 11 10h4M3 17h3c1.6 0 2.8-1 3.8-2.4M13.2 9.4C14.2 8 15.4 7 17 7h4"/><path d="m18.5 4.3 2.7 2.7-2.7 2.7M18.5 14.3l2.7 2.7-2.7 2.7"/>'),
  set: ico('<path d="M4 7h8M17.5 7H20M4 17h3M12.5 17H20"/><circle cx="14.75" cy="7" r="2.6"/><circle cx="9.75" cy="17" r="2.6"/>'),
  next: ico('<path d="m9 4.5 7.5 7.5L9 19.5"/>'),
};

const rotTip = () => U(window.matchMedia && matchMedia('(pointer: coarse)').matches ? 'rotTouch' : 'rotMouse');
function toast(text, ms) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(toast.tm);
  toast.tm = setTimeout(() => el.classList.remove('on'), ms || 2600);
}
function bar(backTo, backLabel, title) {
  return `<header class="bar">${backTo ? `<button type="button" class="back" data-a="${backTo}" aria-label="${esc(U('backTo', { t: backLabel }))}">${ICON.back}<span>${esc(backLabel)}</span></button>` : '<span></span>'}`
    + `<h1 class="bt${title.length > 17 ? ' long' : ''}">${esc(title)}</h1><button type="button" class="ib" data-a="prog" aria-label="${U('progress')}" title="${U('progress')}">${ICON.prof}</button></header>`;
}
function killStages() {
  if (stage) { stage.destroy(); stage = null; }
  while (minis.length) minis.pop().destroy();
}
function saveUI() {
  store.set('ui', { view: UI.view, sec: UI.sec, type: UI.type, lesson: UI.lesson, mix: UI.mix });
  if (UI.view === 'task' && UI.task) {
    store.set('cur', { type: UI.type, seed: UI.task.seed, acts: UI.cons.acts, pick: UI.pick, mode: UI.mode, state: UI.state, step: UI.step, why: UI.why, hu: UI.hu, esel: UI.esel, res: UI.res });
  }
}

// где ученик остановился в списке: из задания или урока он возвращается на то же место (пока приложение открыто)
const SCROLL = {};
const scrollKey = () => (UI.view === 'sec' ? 'sec:' + UI.sec : ['home', 'learn'].includes(UI.view) ? UI.view : null);
let shownKey = null;
function show(view, o) {
  o = o || {};
  if (shownKey) SCROLL[shownKey] = window.scrollY;
  killStages();
  if (view !== 'task' && view !== 'sec') prepWant([]);
  UI.view = view;
  const app = $('#app');
  app.className = 'v-' + view + (o.keepScroll ? ' still' : '');
  if (view === 'home') renderHome(app);
  else if (view === 'sec') renderSec(app);
  else if (view === 'task') renderTask(app, o);
  else if (view === 'learn') renderLearn(app);
  else if (view === 'lesson') renderLesson(app);
  else if (view === 'mix') renderMix(app);
  saveUI();
  shownKey = scrollKey();
  if (!o.keepScroll) window.scrollTo(0, (o.back && SCROLL[shownKey]) || 0);
  navTo(!!o.back);
}

// ---------- картинки: готовые чертежи к типам заданий и урокам ----------
const MINI_CACHE = {};
function miniTask(key) {
  if (!(key in MINI_CACHE)) {
    let t = null;
    const L = key.startsWith('l:') ? LESSONS.find((l) => l.id === key.slice(2)) : null;
    const spec = L ? L.demo || L.pic : MINI_SPEC[key];
    if (spec) t = buildTask(spec);
    MINI_CACHE[key] = t && !t.bad ? t : null;
  }
  return MINI_CACHE[key];
}
function mountMinis(root) {
  root.querySelectorAll('[data-mini]').forEach((el) => {
    const t = miniTask(el.dataset.mini);
    if (!t) return;
    const s = new Stage(el, { static: true });
    s.setFig(t.fig, t.err ? t.fig.V.map((v) => v.F) : fitPoints(t));
    s.setScene(() => {
      if (t.err) return errScene(t, null, false);
      const sc = stepScene(t, t.steps.length - 1);
      // без вспомогательных точек следы только дублируют стороны — на маленькой картинке они лишние
      if (!t.steps[t.steps.length - 1].exts.length && !t.given.some((g) => g.kind === 'x')) sc.segs = sc.segs.filter((x) => x.cls !== 'ln');
      return sc;
    });
    minis.push(s);
  });
}
const dots = (st) => `<span class="dots" aria-label="${U('dotsA', { a: st, b: MASTER_N })}">${'●'.repeat(Math.min(st, MASTER_N))}${'○'.repeat(MASTER_N - Math.min(st, MASTER_N))}</span>`;
const typeState = (id) => { const r = tp(id); return r.m ? '<span class="mast">' + U('masteredT') + '</span>' : dots(r.st); };
const secTitle = (T) => (T.sec === 'oth' && !Array.isArray(T.fig) ? figShort(T.fig) : secName(T.sec));
const shortName = kindName;

// ---------- главный экран ----------
function secStats(sid) {
  const ts = TYPES.filter((t) => t.sec === sid);
  return { n: ts.length, m: ts.filter((t) => tp(t.id).m).length };
}
// на чём ученик остановился: последний тип, а если он освоен — следующий неосвоенный
function nextType(id) {
  const i = TYPES.findIndex((t) => t.id === id);
  if (i < 0) return null;
  const ts = TYPES.slice(i + 1).concat(TYPES.slice(0, i)).filter((t) => t.sec === TYPES[i].sec && !tp(t.id).m);
  return ts[0] || null;
}
function contCard() {
  const mx = mixGet();
  if (mx && mx.k < mx.items.length) {
    const T = TYPE[mx.items[mx.k].type];
    return `<button type="button" class="wcard cont" data-a="mixgo"><div class="tpic" data-mini="${T.id}"></div><div class="wt"><small>${U('cont')}</small><b>${U('mixTitle')}</b><span>${U('taskKof', { a: mx.k + 1, b: mx.items.length })}</span></div>${ICON.next}</button>`;
  }
  const last = store.get('last', null);
  if (!last || !TYPE[last]) return '';
  const T = tp(last).m && !curOpen(last) ? nextType(last) : TYPE[last];
  if (!T) return '';
  return `<button type="button" class="wcard cont" data-a="cont" data-id="${T.id}"><div class="tpic" data-mini="${T.id}"></div><div class="wt"><small>${U(T.id === last ? 'cont' : 'goNext')}</small><b>${esc(shortName(T))}</b><span>${esc(secTitle(T))}&ensp;${typeState(T.id)}</span></div>${ICON.next}</button>`;
}
// есть ли незаконченное задание этого типа (тогда «Продолжить» вернёт к нему, а не начнёт новое)
function curOpen(id) {
  const c = store.get('cur', null);
  return !!c && c.type === id && c.state === 'work' && ((c.acts || []).length > 0 || (c.pick || []).length > 0);
}
function renderHome(app) {
  const ln = LESSONS.filter((l) => prog().l[l.id]).length;
  const tile = (a, id, title, sub, pic) => `<button type="button" class="tile" data-a="${a}" data-id="${id}"><div class="tpic" data-mini="${pic}"></div><div class="tt">${title}</div><div class="ts">${sub}</div></button>`;
  const cont = contCard();
  app.innerHTML = `<header class="bar home"><div class="brand"><h1>${esc(appName(LANG.ui))}</h1></div><button type="button" class="ib" data-a="settings" aria-label="${U('settings')}" title="${U('settings')}">${ICON.set}</button><button type="button" class="ib" data-a="prog" aria-label="${U('progress')}" title="${U('progress')}">${ICON.prof}</button></header>
  <main class="wrap">
    ${cont || '<p class="lead">' + U('leadHome') + '</p>'}
    <div class="tiles">
      ${tile('learn', '', U('learn'), U('passedN', { a: ln, b: LESSONS.length }), 'learn')}
      ${SECTIONS.map((s) => { const st = secStats(s.id); return tile('sec', s.id, secName(s.id), U('masteredN', { a: st.m, b: st.n }), 'sec-' + s.id); }).join('')}
    </div>
    <button type="button" class="wcard" data-a="mix"><div class="wi">${ICON.mix}</div><div class="wt"><b>${U('mixTitle')}</b><span>${U('mixSub')}</span></div>${ICON.next}</button>
  </main>`;
  mountMinis(app);
}

// ---------- раздел ----------
function typeCard(T, lvl) {
  const r = tp(T.id);
  return `<button type="button" class="card" data-a="type" data-id="${T.id}"><div class="tpic" data-mini="${T.id}"></div><div class="cn">${esc(shortName(T))}</div>`
    + `<div class="cs">${lvl ? `<span class="lv">${U('levelN', { n: T.lvl })}</span>` : ''}${typeState(T.id)}${r.ok && !lvl ? `<small>${U('solvedN', { a: r.ok })}</small>` : ''}</div></button>`;
}
function renderSec(app) {
  const S = SECTIONS.find((s) => s.id === UI.sec);
  const ts = TYPES.filter((t) => t.sec === S.id);
  let h = bar('home', appName(LANG.ui), secName(S.id)) + '<main class="wrap">';
  // в «Других фигурах» — по фигурам, в остальных разделах — по уровням
  const groups = S.id === 'oth'
    ? ['pri', 'pyr', 'hex', 'obl'].map((k) => [figTitle(k) + ' ' + U('name_' + k), ts.filter((t) => t.fig === k)]).concat([[U('allFigs'), ts.filter((t) => Array.isArray(t.fig))]])
    : [1, 2, 3].map((lv) => [levelName(lv), ts.filter((t) => t.lvl === lv)]);
  groups.forEach(([title, tl]) => {
    if (tl.length) h += `<h2 class="lvl">${esc(title)}</h2><div class="cards">${tl.map((t) => typeCard(t, S.id === 'oth')).join('')}</div>`;
  });
  h += `<p class="note">${U('secNote')}</p></main>`;
  app.innerHTML = h;
  mountMinis(app);
  prepWant(ts.map((t) => ({ type: t.id })));
}

// ---------- смешанная тренировка ----------
// sec:mix — {items: [{type, seed, r}], k, n, lv, fg}: r — итог задания ('ok' | 'hint' | 'bad'), k — номер текущего.
// Результаты идут в прогресс по типам как обычно.
const MIX_N = [5, 7, 10];
const mixOpt = () => {
  const o = store.get('mixopt', null) || {};
  const lv = (Array.isArray(o.lv) ? o.lv : []).filter((x) => [1, 2, 3].includes(x));
  const fg = (Array.isArray(o.fg) ? o.fg : []).filter((x) => SECTIONS.some((s) => s.id === x));
  return { n: MIX_N.includes(o.n) ? o.n : 5, lv: lv.length ? lv : [1, 2], fg: fg.length ? fg : ['tet', 'box'] };
};
function mixGet() {
  const m = store.get('mix', null);
  if (!m || !Array.isArray(m.items) || !m.items.length || !m.items.every((x) => x && TYPE[x.type])) return null;
  m.k = Math.max(0, Math.min(m.items.length, m.k | 0));
  return m;
}
const mixPool = (o) => TYPES.filter((t) => o.lv.includes(t.lvl) && o.fg.includes(t.sec));
// разные типы: сначала неосвоенные, при равенстве — случайно; по порядку — от простых к сложным
function mixMake(types) {
  const items = types.slice().sort((a, b) => TYPE[a].lvl - TYPE[b].lvl).map((type) => ({ type, seed: rndSeed(), r: '' }));
  return { items, k: 0 };
}
function mixPick(o) {
  const pool = mixPool(o).map((t) => ({ id: t.id, w: Math.random() + (tp(t.id).m ? 0.6 : 0) })).sort((a, b) => a.w - b.w).map((x) => x.id);
  const out = [];
  while (out.length < o.n) out.push(...pool.slice(0, o.n - out.length));
  return out;
}
function renderMix(app) {
  const mx = mixGet();
  let h = bar('home', appName(LANG.ui), U('mixTitle')) + '<main class="wrap mix">';
  if (mx && mx.k >= mx.items.length) {
    const ok = mx.items.filter((x) => x.r === 'ok').length, hint = mx.items.filter((x) => x.r === 'hint').length, bad = mx.items.length - ok - hint, done = U(bad ? 'mxOk' : 'mxAllOk');
    h += `<section class="sum"><p class="big">${U('ofN', { a: ok + hint, b: mx.items.length })}</p><p class="small">${hint ? U('mxHint', { t: done, n: hint }) : done}</p>${mixDots(mx)}</section>`;
    h += '<div class="list">' + mx.items.map((x) => {
      const T = TYPE[x.type];
      return `<button type="button" class="row" data-a="type" data-id="${T.id}"><span class="rn">${esc(shortName(T))}<small>${esc(secTitle(T))}</small></span><span class="rs ${x.r || 'bad'}">${U(x.r === 'ok' ? 'rowOk' : x.r === 'hint' ? 'rowHint' : 'rowBad')}</span></button>`;
    }).join('') + '</div>';
    if (bad) h += `<button type="button" class="btn wide" data-a="mixbad">${U('mxRepeat')}</button><button type="button" class="btn ghost wide" data-a="mixnew">${U('mxNew')}</button>`;
    else h += `<button type="button" class="btn wide" data-a="mixnew">${U('mxNew')}</button>`;
  } else {
    const o = mixOpt();
    if (mx) h += `<button type="button" class="wcard cont" data-a="mixgo"><div class="tpic" data-mini="${mx.items[mx.k].type}"></div><div class="wt"><small>${U('mxOpen')}</small><b>${U('cont')}</b><span>${U('taskKof', { a: mx.k + 1, b: mx.items.length })}</span></div>${ICON.next}</button>`;
    const opt = (k, v, on, l) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
    h += '<p class="lead">' + U('mxLead') + '</p>'
      + `<h2 class="lvl">${U('howMany')}</h2><div class="seg three" role="group">${MIX_N.map((n) => opt('n', n, o.n === n, n)).join('')}</div>`
      + `<h2 class="lvl">${U('levels')}</h2><div class="chips" role="group">${[1, 2, 3].map((v) => opt('lv', v, o.lv.includes(v), U('mxL' + v))).join('')}</div>`
      + `<h2 class="lvl">${U('mxFigs')}</h2><div class="chips" role="group">${SECTIONS.map((s) => opt('fg', s.id, o.fg.includes(s.id), secName(s.id))).join('')}</div>`
      + `<button type="button" class="btn wide go" data-a="mixstart">${U(mx ? 'mxAgain' : 'start')}</button>`;
  }
  app.innerHTML = h + '</main>';
  mountMinis(app);
}
const mixDots = (mx) => `<div class="mxd" aria-hidden="true">${mx.items.map((x, i) => `<i class="${x.r || (i === mx.k ? 'cur' : '')}"></i>`).join('')}</div>`;
function mixOption(k, v) {
  const o = mixOpt();
  if (k === 'n') o.n = +v;
  else {
    const x = k === 'lv' ? +v : v, i = o[k].indexOf(x);
    if (i < 0) o[k].push(x); else if (o[k].length > 1) o[k].splice(i, 1);
    else { toast(U('mxOne')); return; }
  }
  store.set('mixopt', o);
  show('mix', { keepScroll: true });
}
function mixStart(types) { store.set('mix', mixMake(types)); mixGo(); }
function mixGo() {
  const mx = mixGet();
  if (!mx) { show('mix'); return; }
  while (mx.k < mx.items.length && mx.items[mx.k].r && !curIs(mx.items[mx.k])) mx.k++; // решено, но «Следующее» не нажали
  store.set('mix', mx);
  if (mx.k >= mx.items.length) { show('mix'); return; }
  const it = mx.items[mx.k];
  UI.mix = true;
  if (curIs(it) && loadCur()) { show('task', { restore: true }); return; }
  UI.type = it.type;
  UI.sec = TYPE[it.type].sec;
  show('task', { seed: it.seed });
  if (UI.task.seed !== it.seed) { it.seed = UI.task.seed; store.set('mix', mx); }
}
function curIs(it) { const c = store.get('cur', null); return !!c && c.type === it.type && c.seed === it.seed; }
function mixNext() {
  const mx = mixGet();
  if (!mx) { UI.mix = false; show('mix'); return; }
  mx.k++;
  store.set('mix', mx);
  if (mx.k >= mx.items.length) { UI.mix = false; show('mix'); } else mixGo();
}
// итог задания: в прогресс по типу и, если это тренировка, в неё
function finishTask(res) {
  UI.res = res;
  progResult(UI.type, res === 'sol' ? 'bad' : res);
  if (!UI.mix) return;
  const mx = mixGet();
  if (mx && mx.items[mx.k] && mx.items[mx.k].type === UI.type) { mx.items[mx.k].r = res === 'sol' ? 'bad' : res; store.set('mix', mx); }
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
const consOf = (t) => new Cons(t.fig, t.given, frameOf(t), t.cond);
const FRESH_UI = () => ({ mode: 'line', sel: [], pick: [], state: 'work', step: 0, why: null, msg: null, hlLine: -1, hu: false, esel: null, res: null, fresh: null });

// незаконченное задание из хранилища → UI. false — нечего восстанавливать или не читается
function loadCur() {
  const c = store.get('cur', null);
  if (!c || !TYPE[c.type] || !Number.isFinite(c.seed)) return false;
  try {
    const t = genTask(c.type, c.seed);
    if (!t) return false;
    const cons = consOf(t);
    cons.replay(Array.isArray(c.acts) ? c.acts : []);
    cons.auto = UI.auto;
    const np = cons.pts.length;
    const res = ['ok', 'hint', 'bad', 'sol'].includes(c.res) ? c.res : null;
    Object.assign(UI, FRESH_UI(), {
      type: c.type, sec: TYPE[c.type].sec, task: t, cons,
      hu: !!c.hu || cons.hinted(),
      mode: ['line', 'par', 'sec'].includes(c.mode) ? c.mode : 'line',
      pick: (c.pick || []).filter((i) => Number.isInteger(i) && i < np),
      state: ['work', 'done', 'sol'].includes(c.state) ? c.state : 'work',
      step: Math.min(Math.max(0, c.step | 0), t.steps.length - 1), why: whyRead(c.why),
      esel: t.err && Number.isInteger(c.esel) && c.esel >= 0 && c.esel < t.err.poly.length ? c.esel : null, res,
    });
    if (UI.mode === 'par' && !hasPar(t)) UI.mode = 'line';
    if (t.err && UI.state === 'done' && !res) UI.state = 'work';
    return true;
  } catch (e) { return false; } // сохранённое построение не читается — начнём новое задание
}
// почему ответ неверен: { k: ключ фразы, p: подстановки }. До версии 11 здесь лежал готовый русский текст — узнаём его по словам
const WHY = ['yExtra', 'yFew', 'yOrder', 'yTwice'];
function whyRead(w) {
  if (w && typeof w === 'object' && WHY.includes(w.k)) return { k: w.k, p: { p: String((w.p || {}).p), k: +(w.p || {}).k } };
  if (typeof w !== 'string') return null;
  const x = /^Точка (\S{1,3}) — не вершина/.exec(w), f = /^Не хватает вершин.* (\d+)\.$/.exec(w);
  return x ? { k: 'yExtra', p: { p: x[1] } } : f ? { k: 'yFew', p: { k: +f[1] } } : /порядку/.test(w) ? { k: 'yOrder' } : /дважды/.test(w) ? { k: 'yTwice' } : null;
}
const hasPar = (t) => t.fig.par.length > 0 || !!t.cond;

function renderTask(app, o) {
  const T = TYPE[UI.type];
  if (!o.restore) {
    UI.task = prepTake(T.id, o.seed) || newTask(T.id, o.seed !== undefined ? o.seed : rndSeed());
    UI.cons = consOf(UI.task);
    Object.assign(UI, FRESH_UI());
  }
  UI.cons.auto = UI.auto;
  if (!UI.mix) store.set('last', T.id);
  const mx = UI.mix ? mixGet() : null, t = UI.task, fn = window.L10N.word(LANG.task, 'name_' + t.fig.kind);
  app.innerHTML = (mx ? bar('mix', U('mixShort'), U('taskKofT', { a: Math.min(mx.k + 1, mx.items.length), b: mx.items.length })) : bar('sec', secName(T.sec), shortName(T)))
    + `<div class="task" id="task"><div class="cond">${mx ? mixDots(mx) : ''}<p class="ct" lang="${taskLang()}">${markGiven(taskText(t), t).replace(fn, `<span class="fn">${fn}</span>`)}</p><p class="cg" lang="${taskLang()}">${markGiven(givenText(t.fig, t.given), t)}</p></div>`
    + '<div class="stagebox" id="stg"></div><div class="panel" id="pnl"></div></div>';
  stage = new Stage($('#stg'), {
    onTap, onCross, onSeg, glide: true,
    canCross: (a, b) => UI.state === 'work' && UI.mode === 'line' && !UI.sel.length && UI.cons.canCross(a, b),
    hint: t.err ? null : { on: UI.auto, onToggle: setAuto },
    onDragHint: () => stage.tip(U('dragTip')),
    on3D: (on) => { if (on) stage.tip(rotTip()); },
  });
  renderPanel();
  stage.setFig(t.fig, t.err ? t.fig.V.map((v) => v.F) : fitPoints(t));
  stage.setScene(taskScene);
  const nx = mx ? mx.items[mx.k + 1] : { type: T.id }; // пока решают это, готовим следующее
  prepWant(nx ? [{ type: nx.type, seed: nx.seed }] : []);
}
// точки условия K, L, M в тексте — цветом, как на рисунке
// границы — всё, кроме букв и индексов: по-китайски вокруг точки пробелов нет, по-французски бывают [ ]
const markGiven = (s, t) => t.given.filter((g) => g.kind !== 'v').reduce((h, g) => h.replace(new RegExp(LANG.task === 'ru' ? `(^|[\\s(«])${g.name}(?=[\\s,.;)»]|$)`
  : `(^|[^A-Za-z\u00c0-\u024f₀-₉])${g.name}(?![A-Za-z\u00c0-\u024f₀-₉])`, 'g'), `$1<b class="gp">${g.name}</b>`), esc(s));
function taskScene() {
  const t = UI.task;
  if (UI.state === 'sol') return stepScene(t, UI.step);
  if (t.err) return errScene(t, UI.esel, UI.state === 'done');
  if (UI.state === 'done') return consScene(UI.cons, { done: UI.pick, fresh: UI.fresh });
  const nums = {};
  if (UI.mode === 'sec') UI.pick.forEach((i, k) => { nums[i] = String(k + 1); });
  return consScene(UI.cons, { sel: UI.mode === 'sec' ? [] : UI.sel, path: UI.mode === 'sec' ? UI.pick : null, nums, hlLine: UI.hlLine, hl: UI.mode === 'sec' ? UI.pick : [], fresh: UI.fresh });
}
const pn = (i) => UI.cons.pts[i].name;
const errSide = (i) => { const p = UI.task.err.poly; return p[i].name + p[(i + 1) % p.length].name; };

// сообщение под рисунком — короткое: место под него занято заранее, рисунок не прыгает
function hintText() {
  if (UI.task.err) return UI.esel === null ? U('mErrPick') : U('mErrSel', { s: errSide(UI.esel) });
  if (UI.mode === 'line') return UI.sel.length ? U('mOne', { a: pn(UI.sel[0]) }) : U(UI.auto ? 'mLineAuto' : 'mLineMan');
  if (UI.mode === 'par') {
    if (!UI.sel.length) return U('mPar0');
    return UI.sel.length === 1 ? U('mPar1', { a: pn(UI.sel[0]) }) : U('mPar2', { ab: pn(UI.sel[0]) + pn(UI.sel[1]) });
  }
  if (!UI.pick.length) return U('mSec0');
  return U('mSecN', { p: UI.pick.map(pn).join('') }) + (UI.pick.length < 3 ? '…' : '');
}

const act = (a, icon, label, off) => `<button type="button" class="abtn" data-a="${a}" ${off ? 'disabled' : ''}>${icon}<span>${label}</span></button>`;
const nextLabel = () => {
  if (!UI.mix) return U('more');
  const mx = mixGet();
  return mx && mx.k + 1 >= mx.items.length ? U('bResult') : U('bFollow');
};
function renderPanel() {
  const p = $('#pnl');
  if (!p) return;
  const t = UI.task, m = UI.msg;
  $('#task').className = 'task st-' + UI.state;
  let h = '';
  if (UI.state === 'work') {
    const chk = t.err ? UI.esel !== null : UI.mode === 'sec' && UI.pick.length > 0;
    const off = !t.err && UI.pick.length < 3;
    h += `<div class="msgbox"><p class="msg${m && m.cls ? ' ' + m.cls : ''}" aria-live="polite">${esc(m ? msgText(m) : hintText())}</p>`
      + (chk ? `<button type="button" class="btn chk" data-a="check" ${off ? 'disabled' : ''}>${U('bCheck')}</button>` : '') + '</div>';
    if (t.err) h += `<div class="acts one">${act('sol', ICON.eye, U('bAnswer'))}</div>`;
    else {
      const par = hasPar(t), empty = !UI.cons.acts.length && !UI.pick.length;
      const mb = (md, label) => `<button type="button" data-mode="${md}" aria-pressed="${UI.mode === md}">${label}</button>`;
      h += `<div class="seg${par ? ' three tool' : ''}" role="group" aria-label="${U('tools')}">${mb('line', U('bLine'))}${par ? mb('par', U('bPar')) : ''}${mb('sec', U('bSec'))}</div>`;
      h += `<div class="acts four">${act('undo', ICON.undo, U('bUndo'), empty)}${act('clear', ICON.clear, U('bClear'), empty)}${act('step1', ICON.step, U('bStep'))}${act('sol', ICON.eye, U('bSol'))}</div>`;
    }
  } else if (UI.state === 'done') {
    const r = tp(t.type), ok = UI.res !== 'bad' && UI.res !== 'sol';
    const ser = r.m ? U('rMast') : U('rRow', { a: Math.min(r.st, MASTER_N), b: MASTER_N });
    if (t.err) {
      const x = sents(ok ? U('rOk') : UI.res === 'bad' ? U('rBad') : '', !ok && UI.res === 'bad' && UI.esel !== null && esc(U('rSideOk', { s: errSide(UI.esel) })),
        esc(U('rWrong', { n: t.err.bad.length, s: andList(t.err.bad.map((i) => eN(errSide(i)))) })), esc(t.err.why));
      h += `<div class="res ${ok ? 'ok' : 'bad'}"><p>${x}</p>${ok ? `<p class="small">${ser}</p>` : ''}</div>`;
    } else {
      h += `<div class="res ok"><p>${sents(U('rOk'), esc(U('rSec', { t: polyName(UI.pick.length), p: UI.pick.map(pn).join('') })))}</p><p class="small">${sents(UI.hu && U('rHint'), ser)}</p></div>`;
    }
    h += `<div class="nav two"><button type="button" class="btn sec" data-a="showsol">${U('bSol')}</button><button type="button" class="btn" data-a="next">${nextLabel()}</button></div>`;
  } else {
    const n = t.steps.length - 1;
    if (UI.why) h += `<p class="why">${sents(U('rBad'), esc(U(UI.why.k, UI.why.p)), U('rHow'))}</p>`;
    h += stepsBox(t, UI.step, `<button type="button" class="btn${UI.step < n ? ' sec' : ''}" data-a="next">${nextLabel()}</button>`);
  }
  p.innerHTML = h;
  p.scrollTop = 0;
  if (UI.state === 'sol') fixSteps(p, t);
}
// шаги решения: листалка; extra — кнопка справа
function stepsBox(t, k, extra) {
  const n = t.steps.length - 1;
  return `<div class="steps"><div class="sh"><span>${k ? U('stepK', { a: k, b: n }) : U('step0')}</span><i class="spb" aria-hidden="true"><b style="width:${Math.round(100 * k / n)}%"></b></i></div><p class="stx" aria-live="polite">${esc(t.steps[k].text)}</p>`
    + `<div class="nav${extra ? ' three' : ''}"><button type="button" class="btn sec prev" data-a="sprev" ${k ? '' : 'disabled'} aria-label="${U('sPrev')}">${ICON.back}${extra ? '' : `<span>${U('sPrev')}</span>`}</button>`
    + `<button type="button" class="btn${extra && k === n ? ' sec' : ''}" data-a="snext" ${k < n ? '' : 'disabled'}><span>${U('goOn')}</span></button>${extra || ''}</div></div>`;
}
// высота текста — по самому длинному шагу: рисунок и кнопки не прыгают
function fixSteps(host, t) {
  const el = $('.stx', host);
  if (!el) return;
  const cur = el.textContent;
  let m = 0;
  el.style.minHeight = '0';
  t.steps.forEach((s) => { el.textContent = s.text; m = Math.max(m, el.offsetHeight); });
  el.textContent = cur;
  el.style.minHeight = m + 'px';
}
function lessonSteps() {
  const L = LESSONS.find((l) => l.id === UI.lesson);
  $('#lsteps').innerHTML = stepsBox(LT, UI.step);
  fixSteps($('#lsteps'), LT);
  if (UI.step === LT.steps.length - 1) lessonDone(L.id);
}

// text — функция: слова подставляются при показе, на текущем языке. Строка — только у сообщения, вернувшегося после обновления в фоне.
const msgText = (m) => (typeof m.text === 'function' ? m.text() : m.text);
function setMsg(text, cls) { UI.msg = text ? { text, cls } : null; }
function setAuto(on) {
  UI.auto = on;
  store.set('auto', on);
  if (UI.cons) UI.cons.auto = on;
  UI.fresh = null;
  if (UI.state === 'work') {
    setMsg(() => U(on ? 'mAuto1' : 'mAuto0'), 'info');
  } else toast(U(on ? 'mAutoOn' : 'mAutoOff'), 1600);
  refresh();
}
// имя прямой построения: ребро — по вершинам, проведённая — по двум её точкам
function lineName(li) {
  const c = UI.cons, L = c.lines[li];
  if (L.kind === 'e') return c.fig.E[L.ei].name;
  if (L.kind === 'l') return pn(L.a) + pn(L.b);
  const other = L.pts.find((i) => i !== L.a);
  return other !== undefined ? pn(L.a) + pn(other) : null; // точек на ней ещё нет — называем словами (lineSay)
}
// имя прямой в сообщении; по-французски — (AB)
const lineSay = (li) => { const x = lineName(li), L = UI.cons.lines[li]; return x === null ? U('lThru', { a: pn(L.a), b: pn(L.ref[0]) + pn(L.ref[1]) }) : U('wLine', { x }); };
// нажатие на пересечение двух прямых рисунка (не на точку)
function onCross(a, b) {
  if (UI.view !== 'task' || UI.state !== 'work' || UI.mode === 'sec') { onTap(null); return; }
  const c = UI.cons;
  const r = c.cross(a, b);
  if (r.err === 'have') { onTap(r.pt); return; }
  UI.hlLine = -1;
  UI.fresh = null;
  // имя прямой бывает словами («the line through…») — первую букву фразы делаем заглавной
  // и такую прямую называем второй: «parallel to A₁C₁ and A₁D₁» читалось бы как «параллельна обеим» (русский порядок прежний)
  const say = (k, p) => () => {
    const [x, y] = LANG.ui !== 'ru' && lineName(a) === null ? [b, a] : [a, b];
    const t = U(k, Object.assign({ a: lineSay(x), b: lineSay(y) }, p));
    return t[0].toUpperCase() + t.slice(1);
  };
  if (r.ok) {
    const f = c.lines[a].planes.filter((x) => c.lines[b].planes.includes(x));
    setMsg(f.length ? say('mCrossF', { f: c.fig.F[f[0]].name, p: pn(r.pt) }) : say('mCross', { p: pn(r.pt) }), 'ok');
    UI.fresh = { pts: [r.pt] };
    if (stage) stage.play();
  } else if (r.err === 'skew') {
    setMsg(say('mSkew'), 'err');
  } else setMsg(say('mParal'), 'err');
  refresh();
}
// «Найдите ошибку»: нажатие на сторону
function onSeg(i) {
  if (UI.view !== 'task' || UI.state !== 'work' || !UI.task.err) return;
  UI.esel = i === UI.esel ? null : i;
  refresh();
}
function onTap(id) {
  if (UI.view !== 'task' || UI.state !== 'work') return;
  const c = UI.cons;
  UI.hlLine = -1;
  UI.fresh = null;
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
      const p = { a: pn(UI.sel[0]), b: pn(UI.sel[1]) };
      setMsg(() => U('mNoRef', p), 'err');
      UI.sel = [];
    } else if (UI.sel.length === 3) {
      const [a, b, t] = UI.sel, ab = pn(a) + pn(b);
      UI.sel = [];
      const r = c.par(t, a, b);
      if (r.ok && UI.auto) UI.hu = true;
      if (r.err === 'nopar') {
        setMsg(() => U(c.cond ? 'mNoParC' : 'mNoPar', { t: pn(t), ab }), 'err');
      } else if (r.err === 'edge') { const e = c.fig.E[c.lines[r.line].ei].name; setMsg(() => U('mParEdge', { t: pn(t), ab, e }), 'info'); }
      else lineMsg(r, t, null, { a: pn(t), b: ab });
    }
  } else {
    if (UI.pick[UI.pick.length - 1] === id) UI.pick.pop();
    else if (UI.pick[0] === id && UI.pick.length > 2) setMsg(() => U('mAllPicked'), 'info');
    else if (UI.pick.includes(id)) { const a = pn(id); setMsg(() => U('mPicked', { a }), 'err'); }
    else UI.pick.push(id);
  }
  refresh();
}
function lineMsg(r, a, b, parText) {
  const c = UI.cons;
  if (r.ok && r.ext) {
    UI.hlLine = r.line;
    const e = c.fig.E[c.lines[r.line].ei].name;
    setMsg(() => U('mExt', { e }), 'ok');
  } else if (r.ok) {
    const L = c.lines[r.line];
    UI.hlLine = r.line;
    UI.fresh = { line: r.line, pts: L.fresh };
    if (stage) stage.play();
    const ab = parText ? '' : pn(a) + pn(b), fr = L.fresh.map(pn);
    setMsg(() => sents(parText ? U('mDrawnPar', parText) : U('mDrawn', { l: U('wLine', { x: ab }) }), fr.length && U('mNew', { n: fr.length, p: fr.join(', ') })), 'ok');
  } else if (r.err === 'noface') {
    const p = { a: pn(r.i), b: pn(r.j), ab: pn(r.i) + pn(r.j) };
    setMsg(() => U('mNoFace', p), 'err');
  } else if (r.err === 'edge') {
    const e = c.fig.E[c.lines[r.line].ei].name;
    setMsg(() => U('mIsEdge', { e }), 'info');
  } else if (r.err === 'dup') setMsg(() => U('mDup'), 'info');
}
// «Один шаг»: приложение само делает следующий шаг на рисунке ученика и объясняет его; в серию задание уже не идёт
function oneStep() {
  const st = nextStep(UI.task, UI.cons);
  UI.sel = [];
  UI.fresh = null;
  UI.hlLine = -1;
  if (!st) { setMsg(() => U('mStuck'), 'err'); refresh(); return; }
  UI.hu = true;
  if (st.done) { UI.mode = 'sec'; UI.pick = []; setMsg(() => st.text, 'step'); refresh(); return; }
  if (UI.mode === 'sec') { UI.mode = 'line'; UI.pick = []; }
  const r = UI.cons.step(st);
  if (r.ok) {
    UI.hlLine = r.line;
    UI.fresh = { line: UI.cons.lines[r.line].kind === 'e' ? -1 : r.line, pts: r.fresh };
    if (stage) stage.play();
    const t = UI.task, c = UI.cons;
    setMsg(() => stepSay(t, c, st, r), 'step');
  }
  refresh();
}
function refresh() {
  renderPanel();
  if (stage) stage.draw();
  saveUI();
  navSync();
}

function doCheck() {
  const t = UI.task;
  if (t.err) {
    finishTask(t.err.bad.includes(UI.esel) ? 'ok' : 'bad');
    UI.state = 'done';
  } else {
    const r = UI.cons.check(UI.pick, t.sec);
    if (r.ok) {
      finishTask(UI.hu ? 'hint' : 'ok');
      UI.state = 'done';
      UI.hlLine = -1;
      UI.fresh = { done: true };
    } else {
      finishTask('bad');
      UI.why = r.why === 'extra' ? { k: 'yExtra', p: { p: pn(r.pt) } } : r.why === 'few' ? { k: 'yFew', p: { k: r.n } } : { k: r.why === 'order' ? 'yOrder' : 'yTwice' };
      UI.state = 'sol';
      UI.step = 1;
    }
  }
  setMsg(null);
  if (stage) stage.play();
  refresh();
}
function openSolution() {
  finishTask('sol');
  UI.why = null;
  setMsg(null);
  if (UI.task.err) UI.state = 'done';
  else { UI.state = 'sol'; UI.step = 1; }
  if (stage) stage.play();
  refresh();
}
let confirmTm = 0;
function twoTap(btn, label, fn, off) {
  if (btn.dataset.armed) { clearTimeout(confirmTm); fn(); return; }
  btn.dataset.armed = '1';
  const old = btn.innerHTML;
  btn.innerHTML = `<span>${label}</span>`;
  btn.classList.add('armed');
  confirmTm = setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.innerHTML = old; btn.classList.remove('armed'); if (off) off(); } }, 3000);
}

// ---------- учебник ----------
function renderLearn(app) {
  let h = bar('home', appName(LANG.ui), U('learn')) + '<main class="wrap"><div class="cards lessons">';
  LESSONS.forEach((l, i) => {
    h += `<button type="button" class="card" data-a="lesson" data-id="${l.id}"><div class="tpic" data-mini="l:${l.id}"></div><div class="cn">${i + 1}. ${esc(lessonTitle(l))}</div>`
      + `<div class="cs">${prog().l[l.id] ? `<span class="mast">${U('lsPassed')}</span>` : `<span>${U('lsNot')}</span>`}</div></button>`;
  });
  app.innerHTML = h + '</div></main>';
  mountMinis(app);
}
let LT = null; // задание-пример урока
function renderLesson(app) {
  const L = LESSONS.find((l) => l.id === UI.lesson);
  const i = LESSONS.indexOf(L);
  LT = L.demo ? buildTask(L.demo) : null;
  UI.step = 0;
  let h = bar('learn', U('learn'), U('lsKof', { a: i + 1, b: LESSONS.length })) + `<main class="wrap lesson${LT ? ' has-demo' : ''}"><div class="ltext"><h2 class="lh">${esc(lessonTitle(L))}</h2>${lessonHtml(L)}`;
  const sp = LANG.ui === 'zh' ? '' : ' ', st = LANG.task === 'zh' ? '' : ' '; // по-китайски между предложениями пробелов нет
  if (LT) h += `<p class="ldemo-h"><b>${U('lsEx')}</b>${sp}<span lang="${taskLang()}">${esc(taskText(LT))}${st}${esc(givenText(LT.fig, LT.given))}</span>${sp}${U('lsFlip')}</p>`;
  h += '</div>';
  if (LT) h += `<div class="ldemo"><div class="stagebox" id="stg"></div><div id="lsteps"></div></div>`;
  h += '<div class="lend">';
  if (L.practice) h += `<button type="button" class="btn wide" data-a="practice" data-id="${L.practice}">${esc(U('lsPractice', { t: shortName(TYPE[L.practice]) }))}</button>`;
  if (i + 1 < LESSONS.length) h += `<button type="button" class="btn ghost wide" data-a="lesson" data-id="${LESSONS[i + 1].id}">${esc(U('lsNext', { t: lessonTitle(LESSONS[i + 1]) }))}</button>`;
  h += '</div></main>';
  app.innerHTML = h;
  if (LT) {
    stage = new Stage($('#stg'), { autoH: true, onDragHint: () => stage.tip(U('dragTip')), on3D: (on) => { if (on) stage.tip(rotTip()); } });
    stage.setFig(LT.fig, fitPoints(LT));
    stage.setScene(() => stepScene(LT, UI.step));
    lessonSteps();
  } else lessonDone(L.id);
}

// ---------- прогресс (окно) ----------
let sheetTm = 0;
// quiet — без плавного появления (возврат после обновления в фоне)
function openSheet(kind, quiet) {
  UI.sheet = kind;
  const sh = $('#sheet');
  clearTimeout(sheetTm);
  sh.setAttribute('aria-label', U(SETUP.includes(kind) ? 'settings' : 'progress'));
  [sh, $('#veil')].forEach((e) => { e.classList.remove('out'); e.classList.toggle('quiet', !!quiet); });
  sh.hidden = false;
  $('#veil').hidden = false;
  document.body.classList.add('noscroll');
  renderSheet();
  navSync();
}
function closeSheet() {
  if (!UI.sheet) return;
  UI.sheet = null;
  document.body.classList.remove('noscroll');
  if (['home', 'sec', 'learn', 'mix'].includes(UI.view)) show(UI.view, { keepScroll: true });
  navSync();
  const els = [$('#sheet'), $('#veil')], hide = () => els.forEach((e) => { e.hidden = true; e.classList.remove('out'); });
  clearTimeout(sheetTm);
  if (lessMotion()) { hide(); return; }
  els.forEach((e) => { e.classList.remove('quiet'); e.classList.add('out'); }); // уходит плавно, нажатия уже не ловит
  sheetTm = setTimeout(hide, 180);
}
let pendingCode = null; // прочитанный код SEC1, который ждёт «Объединить»
function renderSheet(extra) {
  const sh = $('#sheet'), c = prog().cloud;
  sh.classList.toggle('full', setupFull(UI.sheet));
  if (SETUP.includes(UI.sheet)) { const y = sh.scrollTop; sh.innerHTML = setupHtml(UI.sheet); sh.scrollTop = y; return; }
  const typed = $('#incloud');
  if (typed) UI.form.text = typed.value;
  const th = store.get('theme', 'auto');
  let h = `<div class="shead"><h2>${U('progress')}</h2><button type="button" class="ib x" data-a="close" aria-label="${U('closeX')}">✕</button></div><div class="sbody">`;
  SECTIONS.forEach((s) => {
    const ts = TYPES.filter((t) => t.sec === s.id);
    const ok = ts.reduce((a, t) => a + tp(t.id).ok, 0);
    const st = secStats(s.id);
    h += `<div class="pline"><span>${secName(s.id)}</span><span>${U('pLine', { a: st.m, b: st.n, c: ok })}</span></div>`;
  });
  h += `<div class="pline"><span>${U('learn')}</span><span>${U('passedN', { a: LESSONS.filter((l) => prog().l[l.id]).length, b: LESSONS.length })}</span></div>`;
  // запасной код: пока облако не подключено — на прежнем месте, у подключённых — внизу
  let s = '';
  if (UI.sheet === 'save') {
    const code = progCode();
    s += `<h3>${U('pSave')}</h3><p class="small">${U('pSaveNote')}</p>`
      + `<textarea class="code" readonly rows="4" aria-label="${U('pCodeA')}">${esc(code)}</textarea>`
      + `<div class="acts"><button type="button" class="btn" data-a="copy">${U('copy')}</button>${navigator.share ? `<button type="button" class="btn sec" data-a="share">${U('pShare')}</button>` : ''}</div>`;
  } else if (UI.sheet === 'load') {
    s += `<h3>${U('pLoad')}</h3><p class="small">${U('pLoadNote')}</p>`
      + `<textarea class="code" id="codein" rows="4" placeholder="SEC1.…" aria-label="${U('pCodeA')}"></textarea>`
      + (extra || '')
      + `<div class="acts"><button type="button" class="btn" data-a="parse">${U('pParse')}</button></div>`;
  } else {
    s += `<div class="acts"><button type="button" class="btn${c ? ' sec' : ''}" data-a="save">${U('pSave')}</button><button type="button" class="btn sec" data-a="load">${U('pLoad')}</button></div>`;
  }
  h += (c ? '' : s) + cloudBox(c);
  const tb = (v, l) => `<button type="button" data-theme-set="${v}" aria-pressed="${th === v}">${l}</button>`;
  h += `<h3>${U('pTheme')}</h3><div class="seg three" role="group" aria-label="${U('pTheme')}">${tb('auto', U('themeAuto'))}${tb('light', U('themeLight'))}${tb('dark', U('themeDark'))}</div>`;
  if (c) h += `<div id="spare"><h3>${U('codeSpare')}</h3>${UI.sheet === 'save' || UI.sheet === 'load' ? '' : `<p class="small">${U('pSpare')}</p>`}${s}</div>`;
  h += `<button type="button" class="btn sec wide" data-a="settings">${U('langRow')}</button>`;
  h += `<p class="ver">${U('version', { n: VERSION })} · <button type="button" class="lnk" data-a="upd">${U('checkUpd')}</button></p></div>`;
  const y = sh.scrollTop;
  sh.innerHTML = h;
  sh.scrollTop = y;
}
// перейти к другой части окна и показать её
function goSheet(kind) {
  UI.sheet = kind;
  pendingCode = null;
  renderSheet();
  const el = kind === 'cloud' || kind === 'code' ? $('#cloud') : kind !== 'main' && $('#spare');
  if (el) el.scrollIntoView({ block: 'nearest' });
}

// ---------- облако ----------
function cloudBox(c) {
  let h = `<div class="cloud" id="cloud"><h3>${U('cloud')}${c ? ` <span class="pill ${c.err ? 'b' : 'g'}">${U(c.err ? 'cloudBad' : 'cloudOn')}</span>` : ''}</h3>`;
  if (UI.sheet === 'cloud') {
    const off = UI.linking ? ' disabled' : '';
    h += `<p class="small">${U('cloudAsk')}</p>`
      + `<div class="cin"><input class="code" id="incloud" type="text" maxlength="40" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCD-2345" aria-label="${U('clCodeA')}" value="${esc(UI.form.text)}"${off}>`
      + `<button type="button" class="btn" data-a="cloudok"${off}>${U(UI.linking ? 'checking' : 'connect')}</button></div>`
      + (UI.form.err ? `<p class="msg err">${esc(UI.form.err)}</p>` : '');
  } else if (c) {
    h += `<p class="small">${sents(c.at ? U('savedAt', { d: dateText(c.at, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) }) : U('notSaved'), c.dirty && !c.err && U('clAuto'), U('sameCode'))}</p>`
      + (c.err ? `<p class="msg err">${esc(cloudErr(c.err))}</p>` : '')
      + (UI.sheet === 'code' ? `<p class="small">${U('myCode')} <b id="mycode">${showCloudCode(c.code)}</b></p>` : '')
      + `<button type="button" class="btn wide" data-a="cloudnow">${U('saveNow')}</button>`
      + `<div class="links">${UI.sheet === 'code' ? '' : `<button type="button" class="lnk" data-a="cloudcode">${U('showCode')}</button>`}<button type="button" class="lnk" data-a="cloudin">${U('otherCode')}</button><button type="button" class="lnk" data-a="cloudoff">${U('disconnect')}</button></div>`;
  } else {
    h += `<p class="small">${U('clWhy')}</p>`
      + `<button type="button" class="btn sec wide" data-a="cloudin">${U('enterCode')}</button>`;
  }
  return h + '</div>';
}
// в окне ничего не вводят и не копируют: его можно перерисовать, а после обновления — открыть снова
const sheetIdle = () => UI.sheet === 'main' || UI.sheet === 'code' || UI.sheet === 'settings';
// пришёл ответ облака: обновить то, что на экране, но задание и урок под пальцами не трогать
cloudShown = (changed) => {
  if (sheetIdle() && UI.sheet !== 'settings' && !$('#sheet .armed')) renderSheet();
  if (changed && !UI.sheet && ['home', 'sec', 'learn', 'mix'].includes(UI.view)) show(UI.view, { keepScroll: true });
};
async function cloudConnect() {
  if (UI.linking) return;
  const f = UI.form;
  f.text = $('#incloud').value;
  f.err = '';
  UI.linking = true;
  renderSheet();
  let err = '';
  try { err = await cloudLink(f.text); } finally { UI.linking = false; }
  const here = UI.sheet === 'cloud' && UI.form === f; // окно могли закрыть, пока шёл запрос
  if (err) { if (here) { f.err = err; renderSheet(); } else toast(err, 5000); return; }
  if (here) goSheet('main');
  cloudShown(true);
  toast(U('cloudDone'), 3500);
}
function cloudNow() {
  cloudSync('force').then(() => {
    const c = prog().cloud;
    if (c) toast(c.err ? cloudErr(c.err) : U(c.dirty ? 'sending' : 'savedCloud'), c.err ? 5000 : 2600);
  });
}

// ---------- нажатия ----------
document.addEventListener('click', (e) => {
  const tb = e.target.closest('[data-theme-set]');
  if (tb) { store.set('theme', tb.dataset.themeSet); applyTheme(tb.dataset.themeSet); renderSheet(); return; }
  const lb = e.target.closest('[data-lang]');
  if (lb) { pickLang(lb.dataset.which, lb.dataset.lang); return; }
  const mb = e.target.closest('[data-mode]');
  if (mb && UI.view === 'task') {
    UI.mode = mb.dataset.mode;
    UI.sel = [];
    UI.fresh = null;
    setMsg(null);
    refresh();
    return;
  }
  const ob = e.target.closest('[data-opt]');
  if (ob) { mixOption(ob.dataset.opt, ob.dataset.v); return; }
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (['home', 'sec', 'type', 'learn', 'lesson', 'practice', 'cont', 'mix'].includes(a)) UI.mix = false;
  const back = b.classList.contains('back');
  if (a === 'home') show('home', { back });
  else if (a === 'sec') { if (b.dataset.id) UI.sec = b.dataset.id; show('sec', { back }); }
  else if (a === 'type') { UI.type = b.dataset.id; UI.sec = TYPE[UI.type].sec; show('task'); }
  else if (a === 'cont') {
    const id = b.dataset.id;
    if (curOpen(id) && loadCur()) show('task', { restore: true });
    else { UI.type = id; UI.sec = TYPE[id].sec; show('task'); }
  }
  else if (a === 'mix') show('mix', { back });
  else if (a === 'mixgo') mixGo();
  else if (a === 'mixstart') mixStart(mixPick(mixOpt()));
  else if (a === 'mixbad') mixStart(mixGet().items.filter((x) => x.r !== 'ok' && x.r !== 'hint').map((x) => x.type));
  else if (a === 'mixnew') { store.del('mix'); show('mix'); }
  else if (a === 'learn') show('learn', { back });
  else if (a === 'lesson') { UI.lesson = b.dataset.id; show('lesson'); }
  else if (a === 'practice') { UI.type = b.dataset.id; UI.sec = TYPE[UI.type].sec; show('task'); }
  else if (a === 'prog') openSheet('main');
  else if (SETUP_ACT.includes(a)) setupAct(a, b);
  else if (a === 'close') closeSheet();
  else if (a === 'save' || a === 'load') goSheet(a);
  else if (a === 'cloudin') { UI.form = { text: '', err: '' }; goSheet('cloud'); $('#incloud').focus(); }
  else if (a === 'cloudok') cloudConnect();
  else if (a === 'cloudcode') goSheet('code');
  else if (a === 'cloudnow') cloudNow();
  else if (a === 'cloudoff') {
    if (!b.dataset.armed) toast(U('clOff1'), 3500);
    twoTap(b, U('clOff2'), () => { cloudDrop(prog()); progSave(); goSheet('main'); });
  }
  else if (a === 'copy') copyCode();
  else if (a === 'share') { UI.sharing = true; navigator.share({ text: progCode() }).catch(() => {}).then(() => { UI.sharing = false; }); } // пока открыто «Поделиться», обновление ждёт
  else if (a === 'parse') parseCode();
  else if (a === 'merge') doMerge();
  else if (a === 'upd') updManual();
  else if (a === 'undo') {
    if (UI.mode === 'sec' && UI.pick.length) UI.pick.pop();
    else { UI.cons.undo(); UI.hlLine = -1; }
    UI.sel = [];
    UI.fresh = null;
    setMsg(null);
    refresh();
  }
  else if (a === 'clear') {
    const go = () => { UI.cons.replay([]); UI.pick = []; UI.sel = []; UI.hlLine = -1; UI.fresh = null; setMsg(null); refresh(); };
    if (UI.cons.acts.length > 1) twoTap(b, U('sure'), go); else go();
  }
  else if (a === 'step1') oneStep();
  else if (a === 'check') doCheck();
  else if (a === 'sol') {
    const p = $('#pnl .msg');
    if (!b.dataset.armed && p) { p.textContent = U('mShowSol'); p.className = 'msg info'; }
    twoTap(b, U('sure'), openSolution, renderPanel); // передумал — возвращается прежнее сообщение
  }
  else if (a === 'showsol') { UI.state = 'sol'; UI.step = 1; UI.why = null; if (stage) stage.play(); refresh(); }
  else if (a === 'next') { if (UI.mix) mixNext(); else show('task'); }
  else if (a === 'sprev' || a === 'snext') {
    UI.step += a === 'snext' ? 1 : -1;
    if (a === 'snext') stage.play();
    if (UI.view === 'lesson') { lessonSteps(); stage.draw(); } else refresh();
  }
});
function copyCode() {
  const ta = $('#sheet .code');
  copyText(ta ? ta.value : progCode(), ta).then((ok) => toast(U(ok ? 'pCopied' : 'copyFail')));
}
// скопировать текст; ta — поле, где он уже есть. → получилось ли
async function copyText(text, ta) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* старый способ */ }
  const el = ta || document.body.appendChild(Object.assign(document.createElement('textarea'), { value: text }));
  el.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { /* не вышло */ }
  if (!ta) el.remove();
  return ok;
}
function parseCode() {
  const v = $('#codein').value;
  const r = progParse(v);
  if (r.err) { renderSheet(`<p class="msg err">${esc(r.err)}</p>`); $('#codein').value = v; return; }
  const d = progDiff(prog(), r);
  pendingCode = r;
  const list = d.lines.length ? '<ul class="diff">' + d.lines.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>' : `<p class="msg">${U('pNothing')}</p>`;
  renderSheet(`<div class="res">${d.lines.length ? `<p><b>${U('pWill')}</b></p>` : ''}${list}${d.lines.length ? `<button type="button" class="btn wide" data-a="merge">${U('pMerge')}</button>` : ''}</div>`);
  $('#codein').value = v;
}
function doMerge() {
  if (!pendingCode) return;
  progBackup();
  progRaise(prog(), pendingCode); // объединяем с тем, что есть сейчас: пока окно открыто, мог прийти ответ облака
  cloudPaste(prog(), pendingCode);
  progSave();
  cloudAuto();
  pendingCode = null;
  UI.sheet = 'main';
  renderSheet();
  toast(U('pLoaded'));
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && UI.sheet && !setupFull(UI.sheet)) closeSheet(); else if (e.key === 'Enter' && e.target.id === 'incloud') { e.preventDefault(); cloudConnect(); } });

function applyTheme(t) {
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  // верхняя полоса телефона — под выбранную тему, а не под системную
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = (t === 'light' || t === 'dark' ? t === 'dark' : /dark/.test(m.media)) ? '#14161A' : '#FAFAF7'; });
}
