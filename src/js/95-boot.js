// ===== Самообновление и запуск =====
// В начале index.html лежит метка сборки <meta name="app-build">, её ставит tools/stamp.py.
// При открытии, при возврате в приложение и раз в 10 минут скачиваем начало свежего index.html и сравниваем метки.
// Новая сборка: ученик ничем не занят — перезагружаемся сразу; строит сечение или открыто окно — плашка «Обновить».
// Построение сохраняется после каждого действия, поэтому обновление ничего не теряет.
const BUILD = (document.querySelector('meta[name="app-build"]') || {}).content || '';
const UPD_ON = !!BUILD && BUILD !== 'dev' && /^https?:$/.test(location.protocol);
const UPD_KEY = KEY + 'upd';
let updNew = null, updAt = 0, updBusy = false, updGoing = false;

window.appBusy = () => !!UI.sheet || (UI.view === 'task' && UI.state === 'work' && !!UI.cons && (UI.cons.acts.length > 0 || UI.pick.length > 0));
function isBusy() {
  const a = document.activeElement;
  if (a && (a.matches('input, textarea, select') || a.isContentEditable)) return true;
  try { return !!window.appBusy(); } catch (e) { return false; }
}
const updGet = () => { try { return JSON.parse(sessionStorage.getItem(UPD_KEY) || 'null'); } catch (e) { return null; } };
const updPut = (v) => { try { if (v) sessionStorage.setItem(UPD_KEY, JSON.stringify(v)); else sessionStorage.removeItem(UPD_KEY); } catch (e) { /* нет хранилища */ } };

async function updCheck(force) {
  if (!UPD_ON || updBusy || updGoing || (!force && Date.now() - updAt < 60000) || navigator.onLine === false) return null;
  updBusy = true;
  updAt = Date.now();
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const tm = setTimeout(() => ctl && ctl.abort(), 9000);
  let found = null;
  try {
    // ?upd=время — мимо кэша браузера, GitHub Pages и service worker
    const r = await fetch(location.pathname + '?upd=' + Date.now(), { cache: 'no-store', headers: { Range: 'bytes=0-4095' }, signal: ctl ? ctl.signal : undefined });
    let txt = '';
    if (r.body && r.body.getReader && typeof TextDecoder === 'function') {
      const rd = r.body.getReader(), dec = new TextDecoder();
      while (txt.length < 16384) {
        const x = await rd.read();
        if (x.done) break;
        txt += dec.decode(x.value, { stream: true });
        if (/name="app-build" content="[^"]*"/.test(txt)) break;
      }
      try { rd.cancel(); } catch (e) { /* уже закрыт */ }
    } else txt = (await r.text()).slice(0, 16384);
    const m = (r.ok || r.status === 206) && txt.match(/name="app-build" content="([^"]+)"/);
    if (m && m[1] !== BUILD && m[1] !== 'dev') { found = updNew = m[1]; updTick(); }
  } catch (e) { /* нет связи — проверим в следующий раз */ }
  clearTimeout(tm);
  updBusy = false;
  return found;
}
function updTick() {
  if (!updNew || updGoing) return;
  const tried = updGet();
  // защита от петли: если уже дважды за 10 минут пытались обновиться до этой сборки — только плашка
  const looping = tried && tried.to === updNew && tried.n >= 2 && Date.now() - tried.at < 600000;
  if (isBusy() || looping) updBar(true); else updGo();
}
function updGo() {
  if (!updNew || updGoing) return;
  updGoing = true;
  saveUI();
  const tried = updGet();
  updPut({ to: updNew, at: Date.now(), n: tried && tried.to === updNew ? (tried.n || 0) + 1 : 1 });
  toast('Обновляю приложение…', 2000);
  setTimeout(() => location.replace(location.pathname + '?v=' + encodeURIComponent(updNew) + location.hash), 600);
}
function updBar(on) {
  let el = document.getElementById('updbar');
  if (!on) { if (el) el.remove(); return; }
  if (el) return;
  el = document.createElement('div');
  el.id = 'updbar';
  el.setAttribute('role', 'status');
  el.innerHTML = '<span><b>Вышла новая версия</b><small>Построение сохранится</small></span>'
    + '<button type="button" class="btn" data-upd="go">Обновить</button>'
    + '<button type="button" class="x" data-upd="x" aria-label="Позже">✕</button>';
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-upd]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.upd === 'go') updGo(); else { el.remove(); updNew = null; }
  });
  document.body.appendChild(el);
}

function restore() {
  const u = store.get('ui', null);
  if (!u) { show('home'); return; }
  UI.sec = SECTIONS.some((s) => s.id === u.sec) ? u.sec : null;
  UI.type = TYPE[u.type] ? u.type : null;
  UI.lesson = LESSONS.some((l) => l.id === u.lesson) ? u.lesson : null;
  if (u.view === 'task' && UI.type) {
    const c = store.get('cur', null);
    if (c && c.type === UI.type && Number.isFinite(c.seed)) {
      try {
        const t = genTask(c.type, c.seed);
        if (t) {
          UI.task = t;
          UI.cons = new Cons(t.fig, t.given, frameOf(t));
          UI.cons.replay(Array.isArray(c.acts) ? c.acts : []);
          UI.cons.auto = UI.auto;
          UI.hu = !!c.hu || UI.cons.hinted();
          const np = UI.cons.pts.length;
          Object.assign(UI, {
            mode: ['line', 'par', 'sec'].includes(c.mode) ? c.mode : 'line', sel: [],
            pick: (c.pick || []).filter((i) => Number.isInteger(i) && i < np),
            state: ['work', 'done', 'sol'].includes(c.state) ? c.state : 'work',
            step: Math.min(Math.max(0, c.step | 0), t.steps.length - 1), why: c.why || null, msg: null, hlLine: -1,
          });
          if (UI.mode === 'par' && !t.fig.par.length) UI.mode = 'line';
          show('task', { restore: true });
          return;
        }
      } catch (e) { /* сохранённое построение не читается — начнём новое задание */ }
    }
    show('task');
    return;
  }
  if (u.view === 'sec' && UI.sec) show('sec');
  else if (u.view === 'learn') show('learn');
  else if (u.view === 'lesson' && UI.lesson) show('lesson');
  else show('home');
}

function boot() {
  applyTheme(store.get('theme', 'auto'));
  $('#veil').addEventListener('click', closeSheet);
  restore();
  if (UPD_ON) {
    const was = updGet();
    if (was && was.to === BUILD) { updPut(null); setTimeout(() => toast('Приложение обновлено'), 500); }
    if (/[?&]v=/.test(location.search) && history.replaceState) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* не страшно */ } }
    setTimeout(() => updCheck(true), 1500);
    setInterval(() => { if (document.visibilityState === 'visible') updCheck(); }, 600000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') updCheck(true); else saveUI(); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) updCheck(true); });
    window.addEventListener('online', () => updCheck(true));
  }
  if ('serviceWorker' in navigator && /^https:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* без офлайна */ }); });
  }
  if (saveFail) toast('Не получается сохранять прогресс: возможно, включён частный режим браузера', 6000);
}

// для проверок (tools/check.js)
window.__app = {
  get build() { return BUILD; }, get on() { return UPD_ON; }, get found() { return updNew; }, check: () => updCheck(true), busy: isBusy,
  ui: UI, get stage() { return stage; }, prog, progCode, progParse, TYPES, LESSONS, genTask, buildTask, show,
};
boot();
