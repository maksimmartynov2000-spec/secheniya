// ===================== Обновление в фоне =====================
// Перенесено из шаблона pages-template. Новую версию скачивает sw.js, пока приложением пользуются: ничего не показываем
// и не перезагружаем под пальцами. Скачалась — включается, когда приложение свернули; не успела — когда в него вернулись
// и ещё не тронули; или сама, при следующем запуске. Экран и прокрутка возвращаются на место, заставки при этом нет.
const BUILD = (document.querySelector('meta[name="app-build"]') || {}).content || '';     // метка сборки — только для обновления
const VERSION = (document.querySelector('meta[name="app-version"]') || {}).content || '—'; // целое число — для человека
const UPD_ON = !!BUILD && BUILD !== 'dev' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol);
const BASE = new URL('./', location.href).pathname; // адрес приложения: у каждого на github.io свои ключи
const sess = {
  get(k) { try { return JSON.parse(sessionStorage.getItem('app:' + BASE + ':' + k) || 'null'); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem('app:' + BASE + ':' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { sessionStorage.removeItem('app:' + BASE + ':' + k); } catch (e) { /* нет хранилища */ } },
};
let updNew = '';    // метка скачанной версии, которая ждёт включения
let updReg = null;

function isBusy() {
  const a = document.activeElement;
  if (a && (a.matches('input, textarea, select') || a.isContentEditable)) return true;
  try { return !!window.appBusy(); } catch (e) { return true; } // не поняли, занято ли, — не мешаем
}

// какая версия лежит на устройстве — отвечает sw.js
function updAsk() {
  const c = navigator.serviceWorker.controller;
  if (!c) return;
  const ch = new MessageChannel();
  ch.port1.onmessage = (e) => {
    updNew = typeof e.data === 'string' && e.data !== BUILD ? e.data : '';
    if (document.visibilityState !== 'visible') updGo();
  };
  c.postMessage('build', [ch.port2]);
}

// Есть ли на сайте версия новее: браузер сверяет короткий sw.js, остальное скачивается, только если она есть.
// Ответ: true — есть, false — нет, null — проверить не вышло.
async function updCheck() {
  if (!UPD_ON || navigator.onLine === false) return null;
  try {
    if (updReg) await updReg.update();
    else { updReg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); updAsk(); }
    return !!(updNew || (updReg.active && (updReg.installing || updReg.waiting)));
  } catch (e) { return null; }
}

// адрес без служебной метки (v=… ставила версия 1); остальные параметры (?scene=3) остаются
const updQuery = () => location.search.slice(1).split('&').filter((p) => p && !/^(app-v=|v=\d{4}-\d\d-\d\d(·|%C2%B7))/i.test(p));

function updGo() {
  if (!updNew || isBusy()) return false;
  const was = sess.get('upd');
  if (was && was.to === updNew && Date.now() - was.at < 600000) return false; // только что пробовали, а версия прежняя: по кругу не ходим
  let screen;
  try { screen = window.appScreen.save(); } catch (e) { return false; } // экран не запомнить — включится при следующем запуске
  if (!sess.set('back', { screen, y: Math.round(window.scrollY), at: Date.now() }) || !sess.set('upd', { to: updNew, at: Date.now() })) return false;
  const to = location.pathname + '?' + updQuery().concat('app-v=' + encodeURIComponent(updNew)).join('&') + location.hash;
  // пройденные экраны — в истории браузера (55-nav.js): перезагрузка на месте их сохраняет, а переход по адресу оборвал бы
  if (NAV.ready) { try { history.replaceState(history.state, '', to); location.reload(); return true; } catch (e) { /* по адресу */ } }
  location.replace(to);
  return true;
}

// открылись после обновления — возвращаем экран и прокрутку
async function updBack() {
  const back = sess.get('back');
  sess.del('back');
  const q = updQuery().join('&');
  if (location.search.slice(1) !== q) { try { history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (e) { /* не страшно */ } }
  if (!window.appUpdated || !back || Date.now() - back.at > 86400000) return;
  try {
    const wait = back.screen == null ? null : window.appScreen.restore(back.screen);
    if (wait && wait.then) await wait;
  } catch (e) { /* не вышло — откроется первый экран */ }
  window.scrollTo({ top: back.y || 0, behavior: 'instant' });
}

// вызывать после того, как нарисован первый экран и заданы appBusy и appScreen
function updStart() {
  updBack();
  if (!UPD_ON) return;
  navigator.serviceWorker.addEventListener('controllerchange', updAsk);
  updCheck();
  // со значка приложение часто не открывается заново, а продолжается с прошлого раза — само за новой версией не сходит
  document.addEventListener('visibilitychange', () => { if (!updGo() && document.visibilityState === 'visible') updCheck(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted && !updGo()) updCheck(); });
  window.addEventListener('online', updCheck);
  setInterval(() => { if (document.visibilityState === 'visible') updCheck(); }, 600000);
}

async function updManual() {
  if (!UPD_ON) { toast(U('updSite')); return; }
  const r = await updCheck();
  toast(U(r === null ? 'updFail' : r ? 'updNew' : 'updLast'), 3500);
}

// ---------- что приложение сообщает обновлению ----------
// Обновляться нельзя: идёт заставка; идёт выбор языков при первом запуске; в окне что-то вводят или копируют; открыто «Поделиться»;
// проверяется личный код или открывается аккаунт;
// прогресс не записывается на устройство (после перезагрузки он бы пропал).
// Построение не мешает: оно сохраняется после каждого действия и возвращается на место.
window.appBusy = () => !splashGone || !!NAV.wait || saveFail || UI.sharing || UI.linking || entryWait || meWait || LANG.first || (!!UI.sheet && !sheetIdle());
// Свой экран: какой экран, задание, построение и ответ — в sec:ui и sec:cur, их возвращает restore() (95-boot.js) при любом запуске.
// Здесь — остальное: выбранные точки, сообщение, поворот и увеличение, шаг урока, окна «Ученик» и «Настройки». Вход помнит себя сам (41-entry.js).
// restore получает то, что сохранила прежняя версия: незнакомое пропускаем.
window.appScreen = {
  save: () => {
    saveUI();
    if (saveFail) throw new Error('экран не записывается');
    const st = stage && stage.fig ? stage.viewState() : null;
    return { who: DB.cur, view: UI.view, lesson: UI.lesson, seed: UI.view === 'task' ? UI.task.seed : null, sel: UI.sel, msg: UI.msg && { text: msgText(UI.msg), cls: UI.msg.cls }, hl: UI.hlLine, step: UI.step, st,
      me: !!UI.sheet && UI.sheet.kind === 'me', set: UI.sheet && UI.sheet.kind === 'settings' ? UI.sheet.data.page || '' : null };
  },
  restore: (s) => {
    if (!s || typeof s !== 'object' || s.view !== UI.view || (s.who !== undefined && s.who !== DB.cur)) return;
    if (s.view === 'task' && UI.task && s.seed === UI.task.seed) {
      const n = UI.cons.pts.length;
      if (Array.isArray(s.sel) && s.sel.every((i) => Number.isInteger(i) && i >= 0 && i < n)) UI.sel = s.sel;
      if (s.msg && typeof s.msg.text === 'string') setMsg(s.msg.text, String(s.msg.cls || ''));
      if (Number.isInteger(s.hl) && s.hl >= -1 && s.hl < UI.cons.lines.length) UI.hlLine = s.hl;
      renderPanel();
    } else if (s.view === 'lesson' && s.lesson === UI.lesson && LT && Number.isInteger(s.step) && s.step >= 0 && s.step < LT.steps.length) {
      UI.step = s.step;
      lessonSteps();
    } else if (s.view === 'task' || s.view === 'lesson') return;
    if (stage && s.st) stage.setView(s.st);
    // до версии 12 окна были другие (sheet): «Прогресс» — теперь «Ученик», показанный личный код — в «Настройках»
    const page = s.sheet === 'code' ? 'code' : s.sheet === 'settings' ? '' : s.set, p = me();
    sheetQuiet = true;
    if ((s.me || s.sheet === 'main') && p) meOpen();
    else if (typeof page === 'string') setPage(SET_PAGES[page] && (p || SET_PAGES[page].apart) ? page : '');
    sheetQuiet = false;
  },
};
