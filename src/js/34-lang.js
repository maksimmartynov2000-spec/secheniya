// ===================== Языки на этом устройстве =====================
// Язык интерфейса и язык заданий выбираются отдельно, выбор общий для устройства:
//   sec:langUi, sec:langTask — выбранные языки; sec:setup — 'new' → 'done' (экраны первого запуска пройдены).
// U(ключ) — фраза на языке интерфейса, T(ключ) — на языке заданий.
// На языке заданий — условие: taskText и givenText (в уроке — условие примера). Всё, что объясняет, — на языке интерфейса:
// шаги решения, «Один шаг», «почему», учебник. Готовые тексты нигде не хранятся: в памяти — ключ и имена точек, слова — при показе.
const LANG = (() => {
  if (!APP.langs) return { device: 'ru', first: false, ui: 'ru', task: 'ru', choose() {}, save() {}, done() {} };
  const L = window.L10N, nav = typeof navigator === 'undefined' ? {} : navigator;
  const dev = L.detect(nav.languages && nav.languages.length ? nav.languages : [nav.language || '']);
  let setup = store.get('setup', null);
  if (setup === null) {
    // До версии 11 этих ключей не было. Есть любой другой ключ приложения или страница открылась после обновления в фоне —
    // человек уже занимался: всё по-русски, экранов первого запуска нет. Проверяется до заставки: она сама пишет ключи.
    let old = false;
    try { for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i).startsWith(APP.key)) old = true; } catch (e) { /* нет хранилища */ }
    if (old || window.appUpdated) { setup = 'done'; store.set('langUi', 'ru'); store.set('langTask', 'ru'); } else setup = 'new';
    store.set('setup', setup);
  }
  const saved = (k) => { const id = store.get(k, null); return L.has(id) ? id : dev; };
  const S = {
    device: dev, first: setup !== 'done', ui: saved('langUi'), task: saved('langTask'),
    choose(which, id) { S[which] = id; if (!S.first) S.save(); },
    save() { store.set('langUi', S.ui); store.set('langTask', S.task); },
    done() { S.first = false; S.save(); store.set('setup', 'done'); },
  };
  return S;
})();

// Название приложения — на языке интерфейса; на экран «Домой» оно ставится под коротким — в приглашении установить стоит оно.
const appName = (id) => window.L10N.word(id, 'appName'), appShort = (id) => window.L10N.word(id, 'appShort');
// названия кнопок и разделов внутри фраз: «нажмите «{bCheck}»» — чтобы не разошлись с самими кнопками
const NAMED = ['bLine', 'bPar', 'bSec', 'bCheck', 'bStep', 'bSol', 'bClear', 'kErr'];
function sayIn(ui, task, key, p) {
  const all = { app: key === 'instTitle' ? appShort(ui) : appName(ui), code: CODE_PREFIX, m: MASTER_N };
  NAMED.forEach((k) => { all[k] = window.L10N.word(ui, k); });
  return window.L10N.say(ui, task, key, Object.assign(all, p));
}
const U = (key, p) => sayIn(LANG.ui, LANG.task, key, p);
const T = (key, p) => sayIn(LANG.task, LANG.task, key, p);
const taskLang = () => window.L10N.html(LANG.task);
const dateText = (d, opt) => new Date(d).toLocaleString(LANG.ui === 'ru' ? 'ru-RU' : window.L10N.html(LANG.ui), opt);
const whenText = (ms) => dateText(ms, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const pctText = (a, b) => U('pct', { n: pct(a, b) });
const tasksWord = (n) => U('tasksN', { n });
const sentences = sents;
// день ученика — по часам его устройства: '2026-12-25'; номер дня — от 1 января 2026, как на сервере
const pad2 = (n) => String(n).padStart(2, '0');
function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function dayFromNum(n) { const d = new Date(CLOUD_EPOCH + n * 864e5); return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); }
const dayText = (k) => { const [y, m, d] = k.split('-').map(Number); return dateText(new Date(y, m - 1, d), { day: 'numeric', month: 'long' }); };

// Название там, где его не рисует show(): вкладка браузера, заставка, подпись под значком.
// apple-mobile-web-app-title — для iPhone и iPad; Android и компьютер берут подпись из манифеста, он один и русский.
function drawName() {
  const name = appName(LANG.ui), short = appShort(LANG.ui);
  document.title = name;
  document.querySelector('meta[name="apple-mobile-web-app-title"]').content = short;
  document.querySelector('meta[name="application-name"]').content = short;
  const sp = document.getElementById('spTitle');
  if (sp) sp.textContent = name;
}
