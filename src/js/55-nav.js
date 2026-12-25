// ===== Кнопка «Назад» браузера =====
// Возвращает на прошлый экран приложения, а с главного — уводит из него, как обычно. Открытое окно и решение, открытое
// поверх «Верно!», «Назад» закрывает. Построение при этом сохраняется так же, как от кнопки возврата в приложении (sec:cur).
// У каждой записи истории — весь путь до неё: history.state = { sec: 1, path: [{v:'home'}, {v:'sec', s:'tet'}, {v:'task', t:'t2', m:0}, {v:'sheet', k:'me'}] }.
// Нужный путь всегда считается по экрану (navWant), navSync подгоняет под него историю браузера: лишние записи снимает, новые добавляет.
// На iPhone и iPad со значка кнопки «Назад» нет, а жест от края мешал бы вращать фигуру, — там историю не трогаем.
const NAV = { on: navigator.standalone !== true, ready: false, path: [], wait: 0, mute: false };
const navKey = (e) => (e.v === 'sec' ? 'sec:' + e.s : e.v);
const navOver = (e) => e.v === 'sheet' || e.v === 'sol';
const navHere = () => {
  const v = UI.view;
  return v === 'sec' ? { v, s: UI.sec } : v === 'task' ? { v, t: UI.type, m: UI.mix ? 1 : 0 } : v === 'lesson' ? { v, l: UI.lesson } : { v };
};
// путь к экрану по умолчанию: приложение открылось сразу на нём
const navSeed = (e) => {
  const up = e.v === 'home' ? [] : [{ v: 'home' }];
  if (e.v === 'task') up.push(e.m ? { v: 'mix' } : { v: 'sec', s: TYPE[e.t].sec });
  if (e.v === 'lesson') up.push({ v: 'learn' });
  return up.concat(e);
};
// под решением есть куда вернуться: оно открыто из «Верно!» или из разбора «Найдите ошибку»
const navSolOver = () => UI.view === 'task' && UI.state === 'sol' && (!!UI.task.err || UI.res === 'ok' || UI.res === 'hint');
const navWant = () => NAV.path.concat(navSolOver() ? { v: 'sol' } : [], UI.sheet ? { v: 'sheet', k: ['me', 'acc'].includes(UI.sheet.kind) ? 'me' : 'set' } : []);
function navAct() {
  const s = history.state;
  return s && s.sec === 1 && Array.isArray(s.path) && s.path.length && s.path.every((e) => e && typeof e.v === 'string') ? s.path : null;
}
// показан экран: уже был в пути — вернулись к нему; вернулись туда, где не были (из «Продолжить»), — вместо текущего; иначе — следующий
function navTo(back) {
  if (!NAV.on || !NAV.ready) return;
  const e = navHere(), i = NAV.path.findIndex((x) => navKey(x) === navKey(e));
  // вход пройден — «Назад» в него не возвращает
  if (e.v !== 'entry' && NAV.path.length && NAV.path[0].v === 'entry') NAV.path = [];
  NAV.path = (i >= 0 ? NAV.path.slice(0, i) : back && NAV.path.length > 1 ? NAV.path.slice(0, -1) : NAV.path).concat(e);
  navSync();
}
function navSync() {
  if (!NAV.on || !NAV.ready || NAV.wait || NAV.mute) return;
  const want = navWant(), act = navAct() || [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  let c = 0;
  while (c < act.length && c < want.length && same(act[c], want[c])) c++;
  try {
    if (c < act.length || !act.length) {
      const keep = Math.min(want.length, c + 1);
      if (act.length > keep) { // лишние записи; history.go срабатывает не сразу — продолжим по popstate
        NAV.wait = setTimeout(() => { NAV.wait = 0; navSync(); }, 1000);
        history.go(keep - act.length);
        return;
      }
      if (c < keep) history.replaceState({ sec: 1, path: want.slice(0, keep) }, '');
      c = keep;
    }
    while (c < want.length) history.pushState({ sec: 1, path: want.slice(0, ++c) }, '');
  } catch (e) { /* браузер ограничил частоту записей — подгоним в следующий раз */ }
}
// нажали «Назад» или «Вперёд» в браузере: показать то, что записано в history.state
function navShow(path) {
  const top = path.filter((e) => !navOver(e)), e = top[top.length - 1], has = (v) => path.some((x) => x.v === v);
  if (!e) return;
  NAV.mute = true;
  try {
    if (UI.sheet && !has('sheet')) closeSheet();
    if (me() && JSON.stringify(e) !== JSON.stringify(navHere())) {
      const known = { home: true, learn: true, mix: true, sec: SECTIONS.some((s) => s.id === e.s), lesson: LESSONS.some((l) => l.id === e.l), task: !!TYPE[e.t] }[e.v];
      if (known) {
        NAV.path = top.slice();
        UI.mix = false;
        if (e.v === 'sec') UI.sec = e.s;
        if (e.v === 'lesson') UI.lesson = e.l;
        if (e.v !== 'task') show(e.v, { back: true });
        else if (e.m) mixGo();
        else {
          const cur = own.get('cur', null);
          if (cur && cur.type === e.t && loadCur()) show('task', { restore: true });
          else { UI.type = e.t; UI.sec = TYPE[e.t].sec; show('task'); }
        }
      }
    }
    if (navSolOver() && !has('sol')) { UI.state = 'done'; UI.fresh = null; refresh(); }
    else if (has('sol') && UI.view === 'task' && UI.state === 'done') { UI.state = 'sol'; UI.step = 1; UI.why = null; refresh(); }
    const w = path.find((x) => x.v === 'sheet');
    if (w && !UI.sheet) { if (me() && UI.view === 'home' && w.k !== 'set') meOpen(); else setPage(''); }
  } finally { NAV.mute = false; }
  navSync();
}
// вызывать, когда первый экран уже показан (и после обновления в фоне — тоже)
function navStart() {
  if (!NAV.on) return;
  const e = navHere(), was = (navAct() || []).filter((x) => !navOver(x));
  NAV.path = was.length && JSON.stringify(was[was.length - 1]) === JSON.stringify(e) ? was : navSeed(e);
  NAV.ready = true;
  window.addEventListener('popstate', () => {
    if (NAV.wait) { clearTimeout(NAV.wait); NAV.wait = 0; navSync(); return; } // это сработал наш history.go
    const p = navAct();
    if (p) navShow(p);
  });
  // прокрутку на экранах возвращаем сами (SCROLL); при перезагрузке страницы — браузер, как раньше
  const own = () => { history.scrollRestoration = 'manual'; };
  if (document.readyState === 'complete') own(); else window.addEventListener('load', () => setTimeout(own, 0), { once: true });
  window.addEventListener('pageshow', (ev) => { if (ev.persisted) own(); });
  window.addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  navSync();
}
