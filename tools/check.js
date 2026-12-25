// Проверка приложения в браузере: вид на телефонах, планшетах и компьютере (обе ориентации, светлая и тёмная тема);
// каждый тип задания решается настоящими нажатиями по рисунку (как ученик: прямые, параллельные, вершины сечения, «Проверить»);
// «Один шаг», «Найдите ошибку», смешанная тренировка, «Продолжить»; неверный ответ → решение по шагам; отказ соединять точки
// разных граней; 3D-поворот и построение в повёрнутом виде; сохранение построения при перезапуске, прогресс прежней версии;
// учебник целиком; код прогресса; заставка (все сцены, поворот в конце); список файлов в sw.js и номер версии,
// старые сохранения (tools/saves.json), обновление в фоне, стёртая копия, вид и плавность (версия 10: чистое сечение, номера, возврат в список,
// заготовка следующего задания, плавный размер рисунка, окно, 3D), переход с версии 8, работа без интернета; облако (к настоящему серверу
// проверки не обращаются: он — упрощённый, tests/fake-sync.js; свой локальный — SYNC=адрес CODES=код1,код2,неверный).
// Проверки не зависят друг от друга и идут по нескольку сразу (каждая — в своём окне и со своей копией сайта).
// Скриншоты — в .work/check/ (посмотреть их глазами).
// Запуск: node tools/check.js          — всё (около двух минут; нужен Playwright)
//         node tools/check.js quick    — меньше устройств
//         node tools/check.js only=заставка,вид   — только проверки, в названии которых есть эти слова
//         node tools/check.js jobs=2   — по сколько проверок сразу (обычно — по числу ядер, не больше 4)
//         node tools/check.js -v       — печатать и пройденные проверки
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { AsyncLocalStorage } = require('async_hooks');
const { execFileSync } = require('child_process');
const { fakeSync } = require('../tests/fake-sync');

const ROOT = path.resolve(__dirname, '..');
const WORK = path.join(ROOT, '.work', 'check');
fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const ARG = (k) => { const a = process.argv.find((x) => x.startsWith(k + '=')); return a ? a.slice(k.length + 1) : null; };
const QUICK = process.argv.includes('quick');
const VERBOSE = process.argv.includes('-v');
const ONLY = ARG('only') ? ARG('only').split(',') : null;
const JOBS = +ARG('jobs') || Math.max(1, Math.min(4, os.cpus().length));

// Что лежит в репозитории, но самому приложению не нужно. Всё остальное должно быть в списке FILES в sw.js.
const NOT_SITE = [/^sw\.js$/, /^docs\//, /^tools\//, /^tests\//, /^src\//, /(^|\/)\./, /\.md$/i, /^LICENSE/i, /^CNAME$/];
const V11 = 'b5fb577'; // коммит с версией 11 — последней до аккаунтов
const V10 = '35bafc8'; // коммит с версией 10 — последней до языков
const V8 = '745d4ae'; // коммит с версией 8 — с неё ученики переходят на обновление в фоне
const PAGE = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const SW = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const SAVES = JSON.parse(fs.readFileSync(path.join(__dirname, 'saves.json'), 'utf8'));
const RX_META = /(<meta name="app-build" content=")([^"]*)/, RX_BUILD = /^(const BUILD = ')([^']*)/m, RX_FILES = /^const FILES = \[([\s\S]*?)\];$/m;
const RX_VER = /<meta name="app-version" content="([^"]*)">/;
const FILES = [...((SW.match(RX_FILES) || [])[1] || '').matchAll(/(['"])(.+?)\1/g)].map((m) => m[2]);
const VER = Number((PAGE.match(RX_VER) || [])[1]) || 0;
const git = (...a) => { try { return execFileSync('git', ['-c', 'core.quotePath=false', ...a], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).trimEnd(); } catch (e) { return null; } };
const SYNC = process.env.SYNC, CODES = (process.env.CODES || 'ABCD2345,EFGH6789,WXYZ2345').split(','); // коды вымышленные
const SYNC_URL = (PAGE.match(/const CLOUD_URL = '([^']+)'/) || [])[1];
const SYNC_ANY = SYNC_URL.replace(/sync$/, '*'), isList = (u) => /\/accounts$/.test(u); // /v1/sync и /v1/accounts
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const V = (n) => `2026-01-0${n}·${String(n).repeat(8)}`;
const MIME = { js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json', txt: 'text/plain; charset=utf-8' };

// Сайт — в памяти, у каждой проверки свой: адрес → содержимое. Приложения лежат в папках, как на github.io.
// put(папка, n) — «выложить» версию с меткой V(n)
const servers = [];
async function mkSite() {
  const files = new Map();
  const T = { files, down: false };
  T.putPage = (app, n) => files.set(app, PAGE.replace(RX_META, (_, a) => a + V(n)));
  T.putSw = (app, n, more = []) => files.set(app + 'sw.js', SW.replace(RX_BUILD, (_, a) => a + V(n)).replace(RX_FILES, () => 'const FILES = ' + JSON.stringify([...FILES, ...more]) + ';'));
  T.put = (app, n, more) => {
    for (const f of FILES) if (f !== './' && fs.existsSync(path.join(ROOT, f))) files.set(app + f, fs.readFileSync(path.join(ROOT, f)));
    T.putPage(app, n); T.putSw(app, n, more);
  };
  const server = http.createServer((req, res) => {
    if (T.down) { req.socket.destroy(); return; }
    const p = decodeURIComponent(req.url.split('?')[0]).replace(/\/index\.html$/, '/');
    if (!files.has(p)) { res.writeHead(404); res.end(); return; }
    // как GitHub Pages: браузеру разрешено держать файл 10 минут
    res.writeHead(200, { 'Content-Type': MIME[p.split('.').pop()] || 'text/html; charset=utf-8', 'Cache-Control': 'max-age=600' });
    res.end(files.get(p));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  servers.push(server);
  T.origin = `http://127.0.0.1:${server.address().port}`;
  T.url = T.origin + '/';
  T.put('/', 1);
  return T;
}

// ---------- общее для проверок обновления ----------
const build = (page) => page.evaluate(() => window.__upd.build);
const found = (page) => page.evaluate(() => window.__upd.found);
const same = (page) => page.evaluate(() => window.__same === true);
const caches_ = (page) => page.evaluate(async () => (await caches.keys()).sort());
const check = (page) => page.evaluate(() => window.__upd.check());
const till = (page, key, v) => page.waitForFunction(([k, x]) => window.__upd && window.__upd[k] === x, [key, v], { timeout: 8000 }).then(() => true, () => false);
const setVis = (page, state) => page.evaluate((s) => {
  Object.defineProperty(document, 'visibilityState', { get: () => s, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}, state).catch(() => {}); // страница могла уже уйти на новую версию
const vis = async (page, state) => { await setVis(page, state); await page.waitForTimeout(1000); };
const controlled = async (page) => {
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(200);
  await page.evaluate(() => { window.__same = true; }); // пропадёт, если страница перезагрузится
};
// новая версия выложена, скачалась, приложение свернули — ждём, что включилась
const update = async (T, page, app, n) => {
  T.put(app, n);
  await check(page);
  if (!await till(page, 'found', V(n))) return false;
  await setVis(page, 'hidden');
  const r = await till(page, 'build', V(n));
  await page.waitForTimeout(300);
  return r;
};

let fails = 0, passed = 0;
const JOB = new AsyncLocalStorage(); // какая проверка сейчас идёт
const ok = (cond, what) => { if (!cond) { console.log('  ✗ ' + what); fails++; if (JOB.getStore()) JOB.getStore().bad = true; } else { passed++; if (VERBOSE) console.log('  ✓ ' + what); } return !!cond; };

const DEVICES = [
  ['iphone15', 393, 852, true], ['ipadpro11', 834, 1194, true], ['ipadpro11-land', 1194, 834, true],
  ['iphone15-land', 852, 393, true], ['ipadmini', 744, 1133, true], ['small', 360, 640, true], ['desktop', 1440, 900, false],
];

async function layoutOk(page, label, w) {
  await page.waitForFunction(() => { const s = window.__app.stage; return !s || !s.gl; }); // размер рисунка меняется плавно — ждём конца
  const r = await page.evaluate(() => {
    const vis = (el) => !!(el.offsetParent || el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
    const sw = document.documentElement.scrollWidth;
    const small = [...document.querySelectorAll('body *')].filter((el) => {
      if (!vis(el) || el.closest('.tpic') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return false;
      return parseFloat(getComputedStyle(el).fontSize) < 15;
    }).map((el) => `${(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className) || el.tagName} ${getComputedStyle(el).fontSize}`);
    const btns = [...document.querySelectorAll('button')].filter(vis).filter((b) => { const q = b.getBoundingClientRect(); return q.height < 43.5 || q.width < 43.5; })
      .map((b) => b.textContent.trim().slice(0, 20) || b.className);
    const over = [...document.querySelectorAll('.btn, .seg button, .abtn, .abtn span, .chips button, .row .rn, .card .cn, .card .cs, .wcard .wt, .wcard b, .wcard span, .tt, .ts, .bt')].filter(vis)
      .filter((b) => b.scrollWidth > b.clientWidth + 1 && getComputedStyle(b).display !== 'inline').map((b) => b.className + ' ' + b.textContent.trim().slice(0, 40));
    const txt = document.body.innerText;
    const junk = (txt.match(/[{}]|\bundefined\b|\bNaN\b|\bnull\b|\[object/g) || []).slice(0, 3);
    // рисунок: все точки внутри рамки рисунка, подписи не обрезаны; кнопки 3D и увеличения не закрывают точки
    let outside = [], cut = [], under = [];
    const st = window.__app.stage;
    if (st && st.hits && st.W) {
      outside = st.hits.filter((h) => h.s[0] < 4 || h.s[0] > st.W - 4 || h.s[1] < 4 || h.s[1] > st.H - 4).map((h) => h.id);
      const R = st.svg.getBoundingClientRect();
      if (st.zm === 1 && !st.z) cut = [...st.svg.querySelectorAll('text')].filter((t) => { const q = t.getBoundingClientRect(); return q.left < R.left - 1 || q.right > R.right + 1 || q.top < R.top - 1 || q.bottom > R.bottom + 1; }).map((t) => t.textContent);
      const bs = [...st.host.querySelectorAll('button')].filter(vis).map((b) => b.getBoundingClientRect());
      if (st.zm === 1) under = st.hits.filter((h) => bs.some((q) => { const x = R.left + h.s[0], y = R.top + h.s[1]; return x > q.left + 2 && x < q.right - 2 && y > q.top + 2 && y < q.bottom - 2; })).map((h) => h.id);
    }
    // мини-чертежи построены
    const empty = [...document.querySelectorAll('[data-mini]')].filter((e) => e.querySelectorAll('svg line, svg path').length < 5).map((e) => e.dataset.mini);
    // на экране задания всё помещается без прокрутки
    const tk = document.getElementById('task'), scroll = tk ? document.documentElement.scrollHeight - window.innerHeight : 0;
    return { sw, small, btns, over, junk, outside, cut, under, empty, scroll, stH: tk && st ? st.H : null };
  });
  ok(r.sw <= w, `${label}: нет прокрутки вбок (${r.sw} ≤ ${w})`);
  ok(r.small.length === 0, `${label}: нет текста мельче 15px ${r.small.slice(0, 3).join(', ')}`);
  ok(r.btns.length === 0, `${label}: кнопки не меньше 44px ${r.btns.slice(0, 4).join(' | ')}`);
  ok(r.over.length === 0, `${label}: надписи помещаются ${r.over.slice(0, 2).join(' | ')}`);
  ok(r.junk.length === 0, `${label}: в тексте нет служебных знаков ${r.junk.join(' ')}`);
  ok(r.outside.length === 0, `${label}: все точки рисунка внутри рамки ${r.outside.join(',')}`);
  ok(r.cut.length === 0, `${label}: подписи на рисунке не обрезаны ${r.cut.join(',')}`);
  ok(r.under.length === 0, `${label}: кнопки не закрывают точки рисунка ${r.under.join(',')}`);
  ok(r.empty.length === 0, `${label}: чертежи на карточках нарисованы ${r.empty.join(',')}`);
  ok(r.scroll <= 1, `${label}: экран задания помещается без прокрутки (${r.scroll})`);
  if (r.stH !== null) ok(r.stH >= 200, `${label}: рисунок не сжат (${Math.round(r.stH)} px)`);
}

// нажать на точку экрана рисунка (как пальцем или мышью)
async function tapXY(page, p, touch) {
  if (touch) await page.touchscreen.tap(p[0], p[1]); else await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(20);
}
async function tapPt(page, id, touch) {
  const p = await page.evaluate((i) => {
    const st = window.__app.stage, w = st.where(i);
    if (!w) return null;
    const r = st.svg.getBoundingClientRect();
    return [r.left + w[0], r.top + w[1]];
  }, id);
  if (!p) throw new Error('точки нет на рисунке: ' + id);
  await tapXY(page, p, touch);
}
const stageReady = (page) => page.waitForFunction(() => { const s = window.__app.stage; return s && s.hits && s.svg.querySelectorAll('line').length > 5; });
// открыть задание нужного типа с заданным зерном
async function openTask(page, type, seed) {
  await page.evaluate(([t, s]) => { const a = window.__app; a.ui.mix = false; a.ui.type = t; a.ui.sec = a.TYPES.find((x) => x.id === t).sec; a.show('task', { seed: s }); }, [type, seed]);
  await page.waitForSelector('.task .cond');
  await stageReady(page);
}
const uiState = (page) => page.evaluate(() => window.__app.ui.state);
const msgOf = (page) => page.$eval('#pnl .msg', (e) => e.className + '|' + e.textContent);

// решить открытое задание нажатиями: ходы решения → вершины по порядку → «Проверить».
// Без подсказки точки на продолжении ребра нет: продлеваем ребро (две его вершины) и нажимаем на пересечение.
async function solveByTaps(page, touch, label, o) {
  o = o || {};
  if (await page.evaluate(() => !!window.__app.ui.task.err)) return solveErr(page, touch, label, true, o);
  for (let k = 0; k < 30; k++) {
    const st = await page.evaluate(() => {
      const u = window.__app.ui, c = u.cons, s = window.__app.nextStep(u.task, c);
      if (!s) return null;
      return s.done ? { ids: s.ids } : { act: s.act.map((a) => (a[0] === 'e' ? ['e', c.fig.E[a[1]].a, c.fig.E[a[1]].b, !!c.lines[a[1]].ext] : a)) };
    });
    if (!ok(st, `${label}: следующий ход есть`)) return false;
    if (st.ids) {
      if (o.shotBuilt) await o.shotBuilt();
      await page.click('[data-mode="sec"]');
      for (const i of st.ids) await tapPt(page, i, touch);
      if (o.shotPick) await o.shotPick();
      await page.click('[data-a="check"]');
      await page.waitForSelector('.res');
      return ok(await page.$('.res.ok'), `${label}: «Верно»`);
    }
    for (const a of st.act) {
      if (a[0] === 'e' && a[3]) continue;
      await page.click(`[data-mode="${a[0] === 'p' ? 'par' : 'line'}"]`);
      if (a[0] === 'x') {
        const xy = await page.evaluate(([li, ei]) => {
          const s = window.__app.stage, w = s.crossPoint(li, ei) || s.crossPoint(ei, li), r = s.svg.getBoundingClientRect();
          return w && [r.left + w[0], r.top + w[1]];
        }, [a[1], a[2]]);
        if (!ok(xy, `${label}: пересечение видно на рисунке`)) return false;
        await tapXY(page, xy, touch);
      } else {
        const ids = a[0] === 'p' ? [a[2], a[3], a[1]] : [a[1], a[2]];
        for (const i of ids) await tapPt(page, i, touch);
      }
      const [cls, text] = (await msgOf(page)).split('|');
      if (!ok(/ok/.test(cls), `${label}: ход ${a[0]} принят (${text.slice(0, 80)})`)) return false;
    }
  }
  return ok(false, `${label}: слишком много ходов`);
}
// «Найдите ошибку»: нажать на сторону (верную или неверную) там, где рядом нет других сторон, и «Проверить»
async function solveErr(page, touch, label, right, o) {
  const p = await page.evaluate((rt) => {
    const st = window.__app.stage, e = window.__app.ui.task.err, r = st.svg.getBoundingClientRect();
    const sd = (q, A, B) => { const d = [B[0] - A[0], B[1] - A[1]], L = d[0] ** 2 + d[1] ** 2; let t = L ? ((q[0] - A[0]) * d[0] + (q[1] - A[1]) * d[1]) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(q[0] - A[0] - t * d[0], q[1] - A[1] - t * d[1]); };
    let best = null;
    for (const x of st.lsegs) {
      if (x.li === undefined || e.bad.includes(x.li) !== rt) continue;
      for (let k = 1; k < 10; k++) {
        const q = [x.A[0] + (x.B[0] - x.A[0]) * k / 10, x.A[1] + (x.B[1] - x.A[1]) * k / 10];
        const m = Math.min(...st.lsegs.filter((y) => y.li !== undefined && y.li !== x.li).map((y) => sd(q, y.A, y.B)));
        if (!best || m > best.m) best = { m, q: [r.left + q[0], r.top + q[1]], li: x.li };
      }
    }
    return best;
  }, right);
  if (!ok(p && p.m > 3, `${label}: сторону можно нажать`)) return false;
  await tapXY(page, p.q, touch);
  if (!ok(await page.evaluate(() => window.__app.ui.esel) === p.li, `${label}: выбрана нажатая сторона`)) return false;
  if (o && o.shotPick) await o.shotPick();
  await page.click('[data-a="check"]');
  await page.waitForSelector('.res');
  return ok(!!(await page.$('.res.ok')) === right, `${label}: ${right ? '«Верно»' : '«Неверно»'}`);
}

// Обход всех экранов прямо в странице: window.__walk(full, only) → { экран: текст с подписями кнопок }. Работает и в версии 10 — для сверки «буква в букву».
// full — все сообщения и шаги; иначе по нескольку на задание и урок. После каждого экрана вызывается window.__onSnap(имя).
const WALK = String.raw`window.__tasks = window.__tasks || {};
window.__walk = (full) => {
  const out = {};
  const txt = () => [...document.querySelectorAll('#app, #sheet:not([hidden])')].map((root) => {
    const c = root.cloneNode(true);
    c.querySelectorAll('#tSet, #tMe, .bar [data-a="settings"], .bar [data-a="prog"], svg text').forEach((e) => e.remove());
    c.querySelectorAll('.ldemo-h span').forEach((e) => e.replaceWith(...e.childNodes)); // обёртка с языком условия, текст тот же
    const at = [...c.querySelectorAll('[aria-label], [title], [placeholder]')].map((e) => ['aria-label', 'title', 'placeholder'].map((k) => e.getAttribute(k) || '').join('/')).join(';');
    return c.innerHTML.replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]*>/g, '|').replace(/\|+/g, '|') + ' ## ' + at;
  }).join(' @@ ');
  const snap = (k) => { out[k] = txt(); if (window.__onSnap) window.__onSnap(k); };
  const P = prog(), keepT = JSON.stringify(P.t), keepL = JSON.stringify(P.l), keepC = P.cloud;
  const click = (q) => { const e = document.querySelector(q); if (e) e.click(); return !!e; };
  UI.mix = false;
  const st = typeof own === 'undefined' ? store : own; // до версии 12 профиль был один
  st.del('mix'); P.t = {}; P.l = {}; st.del('last'); st.del('cur');
  show('home'); snap('главный пустой');
  TYPES.forEach((t, i) => { P.t[t.id] = { n: 5, ok: i % 4, st: i % 4, m: i % 4 === 3 ? 1 : 0, ts: 1 }; }); P.l = { how: 1, trace: 1 };
  st.set('last', 'x1'); show('home'); snap('главный');
  st.set('last', 't4'); show('home'); snap('главный, дальше');
  SECTIONS.forEach((s) => { UI.sec = s.id; show('sec'); snap('раздел ' + s.id); });
  show('learn'); snap('учебник');
  show('mix'); snap('тренировка');
  const mx = (rs, k) => st.set('mix', { k, items: rs.map((r, i) => ({ type: ['t1', 'b4', 'h2', 'x1', 'o2'][i], seed: 5 + i, r })) });
  mx(['ok', 'hint', null, null, null], 2); show('mix'); snap('тренировка открыта'); show('home'); snap('главный, тренировка');
  mx(['ok', 'hint', 'bad', 'ok', 'hint'], 5); show('mix'); snap('итог'); mx(['ok', 'hint', 'ok', 'ok', 'ok'], 5); show('mix'); snap('итог, всё верно');
  st.del('mix');
  LESSONS.forEach((l) => {
    UI.lesson = l.id; show('lesson'); snap('урок ' + l.id);
    if (LT) for (let k = 1; k < LT.steps.length; k++) { UI.step = k; lessonSteps(); if (full || k === LT.steps.length - 1) snap('урок ' + l.id + ', шаг ' + k); }
  });
  const open = (id, auto) => {
    const t = window.__tasks[id] = window.__tasks[id] || newTask(id, 5);
    UI.type = id; UI.sec = TYPE[id].sec; UI.task = t; UI.auto = auto; UI.cons = consOf(t); Object.assign(UI, FRESH_UI());
    show('task', { restore: true });
    return t;
  };
  TYPES.forEach((T) => {
    const id = T.id;
    let t = open(id, true); snap(id);
    if (t.err) {
      [t.err.bad[0], [0, 1, 2, 3].find((i) => !t.err.bad.includes(i))].forEach((e, i) => { open(id, true); UI.esel = e; refresh(); snap(id + ' сторона ' + i); doCheck(); snap(id + ' ответ ' + i); });
    } else if (full) {
      for (const auto of [true, false]) { // «Один шаг» до конца
        open(id, auto); snap(id + ' подсказка ' + auto);
        for (let k = 0; k < 14; k++) { const n = UI.cons.acts.length; if (!click('[data-a="step1"]')) break; snap(id + ' ' + auto + ' один шаг ' + k); if (UI.cons.acts.length === n) break; }
      }
      open(id, false);
      for (const mode of ['line', 'par']) { // все сообщения прямой и параллельной
        if (!click('[data-mode="' + mode + '"]')) continue;
        snap(id + ' ' + mode);
        const n = Math.min(UI.cons.pts.length, 9);
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if ((a * 7 + b * 3) % 4 === 0) { onTap(a); snap(id + ' ' + mode + a); onTap(b); if (mode === 'par') onTap((b + 1) % n); snap(id + ' ' + mode + a + '-' + b); UI.sel = []; setMsg(null); if (UI.cons.acts.length > 5) UI.cons.replay([]); }
      }
      open(id, false); click('[data-a="step1"]'); click('[data-a="step1"]');
      const L = UI.cons.lines.length;
      for (let a = 0; a < L; a++) for (let b = a + 1; b < L; b++) if ((a + b) % 5 === 0) { setMsg(null); onCross(a, b); if (UI.msg) snap(id + ' пересечение ' + a + '-' + b); }
    }
    if (t.err) return;
    open(id, true); click('[data-mode="sec"]'); snap(id + ' сечение');
    [0, 1, 2].forEach(onTap); snap(id + ' сечение 3'); onTap(1); onTap(0); snap(id + ' сечение отмечено');
    UI.pick = [0, 1, 2]; doCheck(); snap(id + ' неверно');
    if (full) for (const w of [['few'], ['order'], ['twice']]) { open(id, true); const c = UI.cons, was = c.check; c.check = () => ({ ok: false, why: w[0], n: 2 }); doCheck(); c.check = was; snap(id + ' ' + w[0]); }
    UI.why = null; UI.state = 'sol';
    for (let k = 0; k < t.steps.length; k++) if (full || k > t.steps.length - 2) { UI.step = k; refresh(); snap(id + ' решение ' + k); }
    for (const auto of [true, false]) { open(id, auto); UI.hu = auto; const c = UI.cons; UI.pick = [0, 1, 2]; const was = c.check; c.check = () => ({ ok: true }); doCheck(); c.check = was; snap(id + ' верно ' + auto); }
  });
  UI.task = null; UI.view = 'home'; show('home');
  P.t = JSON.parse(keepT); P.l = JSON.parse(keepL);
  if (typeof openSheet === 'function' && typeof SET_PAGES !== 'undefined') { // окна и вход версии 12 (в версии 10 они были другие — не сверяем)
    const err = (k, v) => { P[k] = v; }, look = (k) => snap('окно ' + k);
    delete P.cloud; openSheet('me'); look('ученик без кода'); document.querySelector('[data-act="rename"]').click(); look('имя'); closeSheet();
    for (const k of ['', 'install', ...Object.keys(SET_PAGES)]) { setPage(k); look('настройки ' + k); }
    if (window.__onSnap) for (const steps of Object.keys(STEPS).concat('prompt', 'installed')) for (const pre of [null, 'openSafari', 'openChrome', 'openChromeEdge']) { const h = installHtml({ type: 'phone', steps, pre }); const el = document.querySelector('#sheet'); el.innerHTML = h; if (!pre || steps === 'iphone') snap('установка ' + steps + ' ' + pre); }
    setPage('move'); document.querySelector('[data-act="paste"]').click();
    for (const x of ['xxx', 'SEC1.abc', 'ABCD2345', packProfile(P)]) { document.querySelector('#inCode').value = x; document.querySelector('[data-act="readcode"]').click(); look('код ' + x.slice(0, 8)); }
    for (const [n, c] of [['подключено', { at: Date.now() }], ['ждёт', { at: 5, dirty: true }], ['ещё не сохранено', {}], ...['net', 'code', 'off', 'devices', 'often', 'busy'].map((x) => [x, { err: x }])]) {
      err('cloud', Object.assign({ code: 'ABCD2345', acc: 2, home: 3, dev: 'a'.repeat(20), own: {}, base: null, paste: null, at: 0, err: '', dirty: false }, c));
      openSheet('me'); look('ученик, ' + n);
      if (n === 'подключено') { UI.view = 'home'; closeSheet(); show('home'); snap('главный с аккаунтом'); for (const k of Object.keys(SET_PAGES)) { setPage(k); look('с кодом, ' + k); } setPage('code'); document.querySelector('[data-act="codeoffask"]').click(); look('отключить'); }
    }
    P.cloud = keepC; if (!keepC) delete P.cloud;
    closeSheet();
    const cur = DB.cur;
    for (const [st2, e] of [['code', ''], ['code', 'enNet'], ['acc', ''], ['name', '']]) { DB.cur = null; ENTRY = { step: st2, text: 'ABCD-2345', code: st2 === 'code' ? null : 'ABCD2345', list: { 1: { n: 21, ok: 13, day: 350 }, 2: { n: 5, ok: 5, day: 351 }, 3: null }, accs: [1, 2], name: '' }; entryErr = e; show(); snap('вход ' + st2 + e); DB.cur = cur; ENTRY = null; entryErr = ''; }
    UI.view = 'home'; show('home');
  }
  P.cloud = keepC; if (!keepC) delete P.cloud;
  UI.sheet = null; document.querySelector('#sheet').hidden = true; document.querySelector('#veil').hidden = true; document.body.classList.remove('noscroll');
  return out;
};`;
const LANGS = ['ru', 'en-GB', 'en-US', 'de', 'fr', 'es', 'zh'], HTML = { zh: 'zh-Hans' };

(async () => {
  const browser = await chromium.launch();
  const allErrs = [];
  const watch = (page, label) => {
    page.on('pageerror', (e) => allErrs.push(label + ': ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|ERR_INTERNET_DISCONNECTED|ERR_FAILED|ERR_EMPTY_RESPONSE|Service Worker/.test(m.text())) allErrs.push(label + ': ' + m.text()); });
  };
  // заставка держится 10 секунд: в обычных проверках её нет (window.__noSplash), её проверяют отдельно (splash: true)
  async function open(label, w, h, o) {
    const { splash, mobile, sw, setup, ...rest } = o || {};
    // sw: true — со служебным файлом (обновление, без интернета); остальным проверкам он не нужен
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!mobile, isMobile: !!mobile && w < 600, serviceWorkers: sw ? 'allow' : 'block', ...rest });
    await ctx.route(SYNC_ANY, (r) => r.abort()); // к настоящему серверу проверки не обращаются: по умолчанию «нет связи»
    if (!splash) await ctx.addInitScript(() => { window.__noSplash = true; });
    // обычные проверки — у нынешнего ученика: всё по-русски, первый запуск пройден. setup: false — устройство как есть, setup: ['de', 'fr'] — свои языки
    // setup: 'entry' (или свои языки с полем entry) — языки выбраны, а профиля ещё нет: приложение начнёт со входа. Личного кода не ждут: подсказку о нём уже закрыли
    if (setup !== false) await ctx.addInitScript(([l, entry]) => { if (localStorage.getItem('sec:setup') === null) for (const [k, v] of [['setup', 'done'], ['langUi', l[0]], ['langTask', l[1]]].concat(entry || localStorage.getItem('sec:prog') ? [] : [['prog', { t: {}, l: {} }], ['codeHint', 0]])) localStorage.setItem('sec:' + k, JSON.stringify(v)); }, [Array.isArray(setup) ? setup : ['ru', 'ru'], setup === 'entry' || !!(setup && setup.entry)]);
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    watch(page, label);
    return { ctx, page };
  }
  const N_TYPES = await (async () => { const s = await mkSite(); const { ctx, page } = await open('счёт', 393, 852); await page.goto(s.url); const r = await page.evaluate(() => ({ types: window.__app.TYPES.map((t) => t.id), sp: window.__app.SPLASH.length, les: window.__app.LESSONS.map((l) => l.id) })); await ctx.close(); return r; })();
  const TYPES = N_TYPES.types, SCENES = N_TYPES.sp, LESSONS = N_TYPES.les;
  const jobs = []; // {name, slow, run}: slow — следят за временем, их запускаем после остальных, чтобы нагрузка не мешала
  const job = (name, run, slow) => { if (!ONLY || ONLY.some((x) => name.includes(x))) jobs.push({ name, run, slow }); };

  // ---------- вид на устройствах ----------
  for (const [name, w, h, touch] of DEVICES) {
    if (QUICK && !['iphone15', 'ipadpro11', 'ipadpro11-land'].includes(name)) continue;
    for (const dark of [false, true]) {
      if (dark && !['iphone15', 'ipadpro11', 'ipadpro11-land', 'iphone15-land'].includes(name)) continue;
      const L = `${name}${dark ? ' тёмная' : ''}`;
      job('вид ' + L, async ({ url }) => {
        const { ctx, page } = await open(L, w, h, { mobile: touch, colorScheme: dark ? 'dark' : 'light' });
        const shot = async (n) => { await page.waitForTimeout(300); return page.screenshot({ path: path.join(WORK, `${name}${dark ? '-dark' : ''}-${n}.png`) }); }; // после плавного появления
        await page.goto(url);
        await page.waitForSelector('.tiles');
        await page.waitForTimeout(150);
        await layoutOk(page, `${L} главная`, w);
        for (const s of ['tet', 'box', 'oth']) {
          await page.click(`[data-a="sec"][data-id="${s}"]`);
          await layoutOk(page, `${L} раздел ${s}`, w);
          if (s !== 'tet') await shot('2-sec-' + s);
          await page.click('.back');
        }
        await openTask(page, 'b4', 4242);
        await layoutOk(page, `${L} задание`, w);
        await shot('3-task');
        ok(await solveByTaps(page, touch, `${L} шестиугольник`, { shotBuilt: () => shot('4-built'), shotPick: () => shot('5-pick') }), `${L}: шестиугольник решён нажатиями`);
        await layoutOk(page, `${L} верно`, w);
        await page.waitForTimeout(900);
        await shot('6-done');
        await page.click('[data-a="showsol"]');
        await page.click('[data-a="snext"]');
        await page.click('[data-a="snext"]');
        await layoutOk(page, `${L} решение`, w);
        await page.waitForTimeout(900);
        await shot('7-sol');
        // 3D
        await page.click('.b3d');
        await page.waitForTimeout(500);
        const box = await page.$eval('#stg', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
        await page.mouse.move(box[0], box[1]);
        await page.mouse.down();
        await page.mouse.move(box[0] + 70, box[1] + 30, { steps: 6 });
        await page.mouse.up();
        await page.mouse.wheel(0, -160);
        await page.waitForTimeout(100);
        await layoutOk(page, `${L} 3D увеличено`, w);
        await shot('8-3d');
        // новые виды заданий: у каждого типа рисунок и условие помещаются
        for (const t of ['h3', 't6', 'b9', 'b10', 'o2', 'b8']) { await openTask(page, t, 11); await layoutOk(page, `${L} ${t}`, w); if (['h3', 'b8', 'b10'].includes(t)) await shot('9-' + t); }
        await page.click('[data-a="step1"]');
        await page.waitForTimeout(900);
        await layoutOk(page, `${L} один шаг`, w);
        await shot('10-step');
        await openTask(page, 'b11', 7);
        await layoutOk(page, `${L} найдите ошибку`, w);
        await solveErr(page, touch, `${L} найдите ошибку`, true, { shotPick: () => shot('11-err') });
        await layoutOk(page, `${L} ошибка найдена`, w);
        await page.waitForTimeout(900);
        await shot('12-err-done');
        // учебник
        await page.evaluate(() => { window.__app.show('learn'); });
        await layoutOk(page, `${L} учебник`, w);
        await shot('13-learn');
        await page.evaluate(() => { window.__app.ui.lesson = 'trace'; window.__app.show('lesson'); });
        await page.waitForSelector('#lsteps .steps');
        for (let i = 0; i < 3; i++) await page.click('[data-a="snext"]');
        await layoutOk(page, `${L} урок`, w);
        await shot('14-lesson');
        // смешанная тренировка: выбор, задание, итог
        await page.evaluate(() => { window.__app.show('mix'); });
        await layoutOk(page, `${L} тренировка`, w);
        await shot('15-mix');
        await page.click('[data-a="mixstart"]');
        await stageReady(page);
        await layoutOk(page, `${L} задание тренировки`, w);
        await shot('16-mix-task');
        await page.evaluate(() => { const m = JSON.parse(localStorage.getItem('sec:mix')); m.items.forEach((x, i) => { x.r = ['ok', 'hint', 'bad', 'ok', 'ok'][i]; }); m.k = m.items.length; localStorage.setItem('sec:mix', JSON.stringify(m)); window.__app.show('mix'); });
        await layoutOk(page, `${L} итог тренировки`, w);
        await shot('17-mix-sum');
        // главная, когда уже занимались, и прогресс
        await page.click('.back');
        await layoutOk(page, `${L} главная с «Продолжить»`, w);
        ok(await page.isVisible('.wcard.cont'), `${L}: на главной есть «Продолжить»`);
        await shot('1-home');
        await page.click('#tMe');
        await layoutOk(page, `${L} окно «Ученик»`, w);
        await shot('18-me');
        await page.click('#sheet [data-act="close"]'); await page.waitForTimeout(260); await page.click('#tSet');
        await layoutOk(page, `${L} окно «Настройки»`, w);
        await shot('19-settings');
        await ctx.close();
      });
    }
  }

  // ---------- все типы заданий: решение нажатиями ----------
  const PARTS = 4;
  for (let part = 0; part < PARTS; part++) {
    job(`типы ${part + 1}`, async ({ url }) => {
      const { ctx, page } = await open('типы', 393, 852, { mobile: true });
      await page.goto(url);
      await page.evaluate(() => { window.__app.ui.auto = false; localStorage.setItem('sec:auto', 'false'); });
      const my = TYPES.filter((t, i) => i % PARTS === part);
      for (const t of my) {
        for (const seed of QUICK ? [11] : [11, 2027]) {
          await openTask(page, t, seed);
          const shotBuilt = seed === 11 && ['t2', 'b4', 'h3', 'q3', 'o2', 'b8', 'q6', 't8'].includes(t) ? () => page.screenshot({ path: path.join(WORK, `manual-${t}.png`) }) : null;
          const r = await solveByTaps(page, true, `${t} (${seed}) без подсказки`, { shotBuilt });
          ok(r && await uiState(page) === 'done', `${t} зерно ${seed}: решено нажатиями без подсказки, «Верно»`);
        }
      }
      const pr = await page.evaluate(() => window.__app.prog().t), n = QUICK ? 1 : 2;
      ok(my.every((t) => pr[t] && pr[t].ok === n && pr[t].st === n), `часть ${part + 1}: каждый тип засчитан, серии растут`);
      await ctx.close();
    });
  }

  // ---------- версия 10: вид и плавность ----------
  const NOTERR = TYPES.filter((t) => !['t9', 'b11', 'x1'].includes(t));
  // построить решение без нажатий и отметить вершины (для проверок рисунка на всех типах)
  const autoBuild = (page, type, seed) => page.evaluate(([t, s]) => {
    const a = window.__app;
    a.ui.mix = false; a.ui.type = t; a.ui.sec = a.TYPES.find((x) => x.id === t).sec; a.show('task', { seed: s });
    for (let k = 0; k < 20; k++) { const st = a.nextStep(a.ui.task, a.ui.cons); if (!st) return false; if (st.done) { a.ui.mode = 'sec'; a.ui.pick = st.ids; a.stage.draw(); return true; } a.ui.cons.step(st); }
    return false;
  }, [type, seed]);
  // под сторонами сечения не просвечивают другие линии
  const dirty = (page) => page.evaluate(() => {
    const L = (q) => [...document.querySelectorAll('#stg svg ' + q)].map((e) => ['x1', 'y1', 'x2', 'y2'].map((k) => +e.getAttribute(k)));
    const other = [...L('line.ln'), ...L('line.ext'), ...L('line.edge')];
    return L('line.side').filter(([a, b, c, d]) => Math.hypot(c - a, d - b) > 8 && other.some(([x, y, z, w]) => {
      const n = Math.hypot(z - x, w - y); if (n < 4) return false;
      const far = (X, Y) => Math.abs((z - x) * (Y - y) - (w - y) * (X - x)) / n;
      if (far(a, b) > 0.5 || far(c, d) > 0.5) return false;
      const t = (X, Y) => ((X - x) * (z - x) + (Y - y) * (w - y)) / n;
      return Math.min(n, Math.max(t(a, b), t(c, d))) - Math.max(0, Math.min(t(a, b), t(c, d))) > 3;
    })).length;
  });
  for (const part of [0, 1]) job(`рисунок: чистое сечение и номера ${part + 1}`, async ({ url }) => {
    const [w, h] = part ? [360, 640] : [393, 852];
    const { ctx, page } = await open('рисунок', w, h, { mobile: true, reducedMotion: 'reduce' });
    await page.goto(url);
    const bad = { over: [], early: [], done: [], step: [] };
    for (const t of NOTERR) for (const seed of [11, 222]) {
      if (!ok(await autoBuild(page, t, seed), `${t}:${seed}: построено`)) continue;
      const r = await page.evaluate(() => {
        const bx = (e) => { const q = e.getBBox(), k = q.height * 0.7; return [q.x, q.y + (q.height - k) / 2, q.x + q.width, q.y + (q.height + k) / 2]; };
        const hit = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
        const q = (c) => [...window.__app.stage.svg.querySelectorAll(c)].map(bx), num = q('.num'), lb = q('.lb');
        return { n: num.length, pick: window.__app.ui.pick.length, over: num.some((a, i) => lb.some((b) => hit(a, b)) || num.some((b, j) => j > i && hit(a, b))), sides: document.querySelectorAll('#stg .side').length };
      });
      if (r.n !== r.pick || r.over) bad.over.push(`${t}:${seed}`);
      if (r.sides) bad.early.push(`${t}:${seed}`);
      await page.evaluate(() => doCheck());
      if (await uiState(page) !== 'done' || await dirty(page)) bad.done.push(`${t}:${seed}`);
      await page.evaluate(() => { const u = window.__app.ui; u.state = 'sol'; u.step = u.task.steps.length - 2; refresh(); });
      if (await dirty(page)) bad.step.push(`${t}:${seed}`);
    }
    ok(!bad.over.length, `${w}: номера вершин не лежат на буквах и друг на друге ${bad.over.length} ${bad.over.slice(0, 5)}`);
    ok(!bad.early.length, `${w}: до «Проверить» красных сторон нет ${bad.early.slice(0, 5)}`);
    ok(!bad.done.length, `${w}: у готового сечения стороны чисто красные ${bad.done.length} ${bad.done.slice(0, 5)}`);
    ok(!bad.step.length, `${w}: в решении — тоже ${bad.step.length} ${bad.step.slice(0, 5)}`);
    await ctx.close();
  });

  job('возврат в список', async ({ url }) => {
    const { ctx, page } = await open('возврат', 393, 852, { mobile: true });
    await page.goto(url);
    const y = () => page.evaluate(() => Math.round(window.scrollY));
    for (const [list, item, name] of [['[data-a="sec"][data-id="oth"]', '.card[data-id="h2"]', 'раздел'], ['[data-a="learn"]', '.card[data-id="figs"]', 'учебник']]) {
      await page.click(list);
      ok(await y() === 0, `${name}: открывается с начала`);
      await page.locator(item).scrollIntoViewIfNeeded();
      const y0 = await y();
      await page.click(item);
      ok(await y() === 0, `${name}: следующий экран — с начала`);
      await page.click('.back');
      ok(y0 > 100 && Math.abs(await y() - y0) <= 2, `${name}: «Назад» — на то же место (${y0} → ${await y()})`);
      await page.click('.back');
    }
    await ctx.close();
  });

  job('заготовка следующего', async ({ url }) => {
    const { ctx, page } = await open('заготовка', 393, 852, { mobile: true });
    await page.goto(url);
    const ready = (t) => page.waitForFunction((x) => { const p = window.__app.PREP && window.__app.PREP.get(x); return p && p.t; }, t, { timeout: 9000 }).then(() => true, () => false);
    await openTask(page, 'h2', 7);
    if (!ok(await ready('h2'), 'пока решают, следующее задание составлено')) { await ctx.close(); return; }
    ok(await page.evaluate(() => { const p = window.__app.PREP.get('h2').t, g = window.__app.genTask('h2', p.seed); return JSON.stringify([p.spec, p.steps]) === JSON.stringify([g.spec, g.steps]); }), 'заготовка — то же задание, что по её зерну');
    const seed = await page.evaluate(() => window.__app.PREP.get('h2').t.seed);
    await page.evaluate(() => { const u = window.__app.ui; u.state = 'done'; u.res = 'ok'; u.pick = [0, 1, 2]; refresh(); });
    await page.click('[data-a="next"]');
    ok(await page.evaluate(() => window.__app.ui.task.seed) === seed, '«Ещё задание» открывает заготовленное');
    // палец на экране — ничего не составляем
    const b = await page.$eval('#stg', (e) => { const r = e.getBoundingClientRect(); return [r.left + 20, r.bottom - 20]; });
    await page.evaluate(() => { window.__app.PREP.clear(); prepWant([{ type: 'h1', seed: 40503 }]); });
    await page.mouse.move(...b); await page.mouse.down();
    await page.waitForTimeout(900);
    ok(await page.evaluate(() => { const p = window.__app.PREP.get('h1'); return !p.it && !p.t; }), 'палец на экране — заготовка ждёт');
    await page.mouse.up();
    ok(await ready('h1'), 'отпустили — составилась');
    // недоделанная заготовка доделывается и совпадает
    ok(await page.evaluate(() => { prepWant([{ type: 'h2', seed: 99 }]); const p = window.__app.PREP.get('h2'); prepStep(p); const t = prepTake('h2', 99); return JSON.stringify(t.spec) === JSON.stringify(newTask('h2', 99).spec); }), 'нажали раньше, чем готово, — задание то же');
    await page.click('.back');
    ok(await page.evaluate(() => window.__app.PREP.size === window.__app.TYPES.filter((t) => t.sec === 'oth').length), 'в списке раздела — заготовки его типов');
    await page.click('.back');
    ok(await page.evaluate(() => window.__app.PREP.size) === 0, 'ушли из раздела — заготовки выброшены');
    // тренировка: готовится следующее по порядку, с тем же зерном
    await page.click('[data-a="mix"]'); await page.click('[data-a="mixstart"]'); await stageReady(page);
    ok(await page.evaluate(() => { const m = JSON.parse(localStorage.getItem('sec:mix')), x = m.items[1], p = window.__app.PREP.get(x.type); return !!p && p.base === x.seed && window.__app.PREP.size === 1; }), 'в тренировке готовится её следующее задание');
    await ctx.close();
  });

  for (const [name, w, h, mob] of [['узкий телефон', 360, 640, true], ['iPad', 834, 1194, false]]) job('плавный размер ' + name, async ({ url }) => {
    const { ctx, page } = await open('размер', w, h, { mobile: true, isMobile: mob });
    await page.goto(url);
    await autoBuild(page, 't2', 12);
    await page.evaluate(() => refresh());
    await page.waitForTimeout(400);
    // положение фигуры на экране по кадрам, пока меняется высота панели
    const run = (what) => page.evaluate((k) => new Promise((done) => {
      const st = window.__app.stage, out = [], t0 = performance.now(), names = () => { const r = st.svg.getBoundingClientRect(), c = [...st.svg.querySelectorAll('circle.pt.v')].map((e) => [r.left + +e.getAttribute('cx'), r.top + +e.getAttribute('cy')]); return c.slice(0, 1).concat(c.slice(-1)); };
      let miss = 0;
      out.push([st.H, names()]);
      if (k === 'check') doCheck(); else { const b = document.querySelector('[data-a="showsol"]'); b.click(); }
      // замер — после того, как кадр показан (к этому времени ResizeObserver уже отработал)
      const f = () => setTimeout(() => {
        const r = st.svg.getBoundingClientRect(); // нажатия — туда же, где нарисовано
        if (st.hits.some((x) => ![...st.svg.querySelectorAll('circle.pt')].some((e) => Math.hypot(+e.getAttribute('cx') - x.s[0], +e.getAttribute('cy') - x.s[1]) < 0.2))) miss++;
        out.push([r.height, names()]);
        if (performance.now() - t0 < 600) requestAnimationFrame(f); else done({ out, miss });
      }, 0);
      requestAnimationFrame(f);
    }), what);
    let moved = 0;
    for (const k of ['check', 'sol']) {
      const { out, miss } = await run(k), d = (a, b) => Math.max(...a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1])));
      const all = d(out[0][1], out[out.length - 1][1]), first = Math.max(d(out[0][1], out[1][1]), d(out[0][1], out[2][1]) / 2);
      moved = Math.max(moved, all);
      ok(all < 4 || first < Math.max(4, all * 0.45), `${name}, ${k === 'check' ? '«Проверить»' : 'решение'}: рисунок не прыгает (всего ${all.toFixed(0)} px, в первом кадре ${first.toFixed(0)})`);
      ok(miss === 0, `${name}: точки касания там же, где нарисованы, и в движении`);
      ok(await page.evaluate(() => { const s = window.__app.stage, a = [s.k0, ...s.off0]; s.resize(true); return a.every((x, i) => Math.abs(x - [s.k0, ...s.off0][i]) < 1e-6); }), `${name}: в конце рисунок ровно на своём месте`);
    }
    ok(moved > 8, `${name}: размер в этой проверке правда меняется (${moved.toFixed(0)} px)`);
    await ctx.close();
  });

  job('окно плавно', async ({ url }) => {
    for (const less of [false, true]) {
      const { ctx, page } = await open('окно', 393, 852, { mobile: true, reducedMotion: less ? 'reduce' : 'no-preference' });
      await page.goto(url);
      const anims = () => page.evaluate(() => document.getElementById('sheet').getAnimations().length);
      await page.evaluate(() => document.querySelector('[data-a="prog"]').click());
      const a = await anims();
      ok(less ? a === 0 : a > 0, `окно «Ученик» ${less ? 'при «уменьшении движения» — сразу' : 'появляется плавно'}`);
      await page.waitForTimeout(350);
      await page.evaluate(() => document.querySelector('#sheet [data-act="close"]').click());
      const [hid, b, pe] = [await page.isHidden('#sheet'), await anims(), await page.$eval('#sheet', (e) => getComputedStyle(e).pointerEvents)];
      ok(less ? hid : !hid && b > 0 && pe === 'none', `${less ? 'и исчезает сразу' : 'исчезает плавно и нажатий уже не ловит'}`);
      await page.waitForTimeout(350);
      ok(await page.isHidden('#sheet') && await page.isHidden('#veil'), 'закрылось');
      // закрыли и сразу открыли — остаётся открытым
      await page.evaluate(() => { const q = (s) => document.querySelector(s).click(); q('[data-a="prog"]'); q('#sheet [data-act="close"]'); q('[data-a="prog"]'); });
      await page.waitForTimeout(400);
      ok(await page.isVisible('#sheet:not(.out)') && await page.isVisible('.sh-head'), 'закрыли и сразу открыли — окно на месте');
      await ctx.close();
    }
  });

  job('подпись 3D и телефон боком', async ({ url }) => {
    for (const [w, h] of [[360, 640], [393, 852], [852, 393], [834, 1194]]) {
      const { ctx, page } = await open('подпись', w, h, { mobile: true });
      await page.goto(url);
      await openTask(page, 'h2', 7);
      await page.click('.b3d');
      await page.waitForTimeout(800);
      let over = 0;
      for (let i = 0; i < 12; i++) over += await page.evaluate(() => {
        const st = window.__app.stage; st.yaw += 0.55; st.view = viewOf(st.yaw, st.pitch); st.draw();
        const seen = [...document.querySelectorAll('.stip.on, #toast.on')].filter((e) => e.textContent).map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); });
        return [...st.svg.querySelectorAll('.lb, .pt')].some((e) => { const q = e.getBoundingClientRect(); return seen.some((r) => q.left < r.right && r.left < q.right && q.top + 4 < r.bottom && r.top < q.bottom - 4); }) ? 1 : 0;
      });
      ok(over === 0, `${w}×${h}: подпись «Поворачивайте…» не закрывает буквы (${over} из 12 поворотов)`);
      ok(await page.evaluate(() => [...document.querySelectorAll('.stip.on, #toast.on')].some((e) => /Поворачивайте/.test(e.textContent))), `${w}×${h}: и видна`);
      if (w > h) {
        const gap = await page.evaluate(() => { const r = [...document.querySelectorAll('.abtn span')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }); return Math.min(...r.slice(1).map((q, i) => q.left - r[i].right)); });
        ok(gap >= 7, `боком: подписи кнопок не слипаются (${gap.toFixed(1)} px)`);
        await page.evaluate(() => { localStorage.clear(); window.__app.show('home'); });
        const low = await page.evaluate(() => Math.max(...[...document.querySelectorAll('.tile .ts')].map((e) => e.getBoundingClientRect().bottom)));
        ok(low <= h, `боком: все плитки главной видны с названиями (${Math.round(low)} ≤ ${h})`);
      }
      await ctx.close();
    }
  });

  job('ошибки версии 9', async ({ url }) => {
    const { ctx, page } = await open('ошибки', 393, 852, { mobile: true });
    await page.goto(url);
    const st = () => page.evaluate(() => { const s = window.__app.stage; return { z: s.z || 0, dy: s.yaw - s.v0.yaw, dp: s.pitch - s.v0.pitch, zm: s.zm }; });
    const tap = (q) => page.evaluate((x) => document.querySelector(x).click(), q);
    // 3D: увеличили посреди поворота
    await openTask(page, 'b4', 4242);
    await tap('.b3d'); await page.waitForTimeout(600); await tap('.b3d'); await page.waitForTimeout(120); await tap('.bzoom [data-z="1"]'); await page.waitForTimeout(700);
    let q = await st();
    ok(q.z === 0 && Math.abs(q.dy) + Math.abs(q.dp) < 1e-9 && q.zm > 1, `вышли из 3D и сразу «+» — вид учебный, рисунок увеличен (${JSON.stringify(q)})`);
    await openTask(page, 'b4', 4242);
    await tap('.b3d'); await page.waitForTimeout(100); await tap('.bzoom [data-z="1"]'); await page.waitForTimeout(700);
    q = await st();
    ok(q.z === 1 && Math.abs(q.dy - 0.55) < 1e-9 && q.zm > 1, `вошли в 3D и сразу «+» — поворот дошёл до конца (${JSON.stringify(q)})`);
    await openTask(page, 'b4', 4242);
    await tap('.b3d'); await page.waitForTimeout(80);
    const b = await page.$eval('#stg', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.move(...b); await page.mouse.down(); await page.mouse.move(b[0] + 60, b[1], { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(700);
    q = await st();
    ok(q.z === 1 && q.dy < 0.5, `повернули пальцем, пока 3D открывается, — масштаб дошёл до конца (${JSON.stringify(q)})`);
    // «Решение» нажали один раз и передумали
    for (const t of ['t2', 't9']) {
      await openTask(page, t, 12);
      const m0 = await msgOf(page);
      await tap('[data-a="sol"]');
      ok(/Показать решение/.test(await msgOf(page)), `${t}: одно нажатие — вопрос`);
      await page.waitForTimeout(3200);
      ok(await msgOf(page) === m0 && !await page.$('.armed'), `${t}: передумал — вернулось прежнее сообщение`);
    }
    await ctx.close();
    // тема приложения и верхняя полоса телефона
    for (const sys of ['light', 'dark']) {
      const o = await open('тема', 393, 852, { mobile: true, colorScheme: sys });
      await o.page.goto(url);
      const bar = () => o.page.evaluate(() => [...document.querySelectorAll('meta[name="theme-color"]')].filter((m) => matchMedia(m.media).matches).map((m) => m.content.toLowerCase()).join());
      for (const [t, c] of [['dark', '#14161a'], ['light', '#fafaf7'], ['auto', sys === 'dark' ? '#14161a' : '#fafaf7']]) {
        await o.page.click('#tSet'); await o.page.click(`[data-theme-set="${t}"]`);
        const now = await bar();
        await o.page.reload(); await o.page.waitForSelector('.tiles');
        ok(now === c && await bar() === c, `система ${sys}, тема ${t}: верхняя полоса ${c} (${now}), и после перезапуска`);
      }
      await o.ctx.close();
    }
    const css = PAGE.slice(PAGE.indexOf('<style>') + 7, PAGE.indexOf('</style>')).replace(/\/\*[\s\S]*?\*\//g, '');
    let depth = 0, low = 0;
    for (const ch of css) { if (ch === '{') depth++; else if (ch === '}') { depth--; low = Math.min(low, depth); } }
    ok(depth === 0 && low === 0, `в стилях скобки парные (${depth}, ${low})`);
  });

  // ---------- кнопка «Назад» браузера ----------
  job('назад браузера', async ({ url }) => {
    const { ctx, page } = await open('назад', 393, 852, { mobile: true });
    await page.goto(url + '?site=other'); // «чужая» страница, с которой пришли
    const first = page.url();
    await page.goto(url);
    const at = () => page.evaluate(() => { const u = window.__app.ui; return [u.view, u.view === 'sec' ? u.sec : u.view === 'task' ? u.type : u.view === 'lesson' ? u.lesson : '', u.sheet ? 'окно' : ''].filter(Boolean).join(' '); });
    const go = async (d) => { await page.evaluate((x) => { history.go(x); }, d); await page.waitForTimeout(250); return at(); };
    const tap = async (q) => { await page.click(q); await page.waitForTimeout(150); return at(); };
    const is = (a, b, what) => ok(a === b, `${what}: ${a}` + (a === b ? '' : ` вместо «${b}»`));
    // раздел → задание с начатым построением → назад, назад, вперёд, вперёд
    await tap('[data-id="oth"]');
    await page.locator('.card[data-id="h2"]').scrollIntoViewIfNeeded();
    const y0 = await page.evaluate(() => Math.round(scrollY));
    await tap('.card[data-id="h2"]');
    await page.click('[data-a="step1"]');
    const work = () => page.evaluate(() => JSON.stringify([window.__app.ui.task.seed, window.__app.ui.cons.acts])), w0 = await work();
    is(await go(-1), 'sec oth', '«Назад» из задания — раздел');
    ok(Math.abs(await page.evaluate(() => scrollY) - y0) <= 2 && y0 > 100, 'и на том же месте списка');
    is(await go(-1), 'home', '«Назад» из раздела — главная');
    is(await go(1), 'sec oth', '«Вперёд» — раздел');
    is(await go(1), 'task h2', '«Вперёд» — задание');
    ok(await work() === w0, 'построение на месте');
    // кнопка возврата в приложении не оставляет лишних записей: дальше «Назад» — главная
    is(await tap('.back'), 'sec oth', 'кнопка приложения — раздел');
    is(await go(-1), 'home', 'потом «Назад» браузера — главная');
    // окно «Ученик»
    await tap('[data-id="tet"]');
    is(await tap('#tSet'), 'sec tet окно', 'окно открыто');
    is(await go(-1), 'sec tet', '«Назад» закрывает окно');
    await tap('#tSet'); await tap('#sheet [data-act="close"]');
    is(await go(-1), 'home', 'окно закрыли крестиком — «Назад» ведёт дальше, а не «в пустоту»');
    await tap('[data-id="tet"]');
    await page.evaluate(() => { const q = (s) => document.querySelector(s).click(); q('#tSet'); q('#sheet [data-act="close"]'); q('#tSet'); q('#sheet [data-act="close"]'); q('#tSet'); });
    await page.waitForTimeout(400);
    is(await at(), 'sec tet окно', 'быстро открывали и закрывали');
    is(await go(-1), 'sec tet', '«Назад» закрывает'); is(await go(-1), 'home', 'и дальше — главная');
    // решение поверх «Верно!»; «Ещё задание» не копит записи
    await tap('[data-id="tet"]'); await tap('.card[data-id="t1"]');
    for (let i = 0; i < 2; i++) { await solveByTaps(page, true, 'назад t1'); if (!i) await tap('[data-a="next"]'); }
    await tap('[data-a="showsol"]');
    ok(await uiState(page) === 'sol', 'решение открыто');
    is(await go(-1), 'task t1', '«Назад» из решения — то же задание');
    ok(await uiState(page) === 'done' && await page.isVisible('.res.ok'), 'решение закрылось, «Верно!» на месте');
    ok(await page.evaluate(() => { const r = window.__app.prog().t.t1; return r.ok === 2 && r.n === 2; }), 'прогресс не изменился');
    is(await go(-1), 'sec tet', 'ещё раз — раздел'); is(await go(-1), 'home', 'ещё раз — главная');
    // решение вместо ответа: возвращаться под него некуда — раздел, серия не «чинится»
    await tap('[data-id="tet"]'); await tap('.card[data-id="t2"]'); await page.click('[data-a="sol"]'); await page.click('[data-a="sol"]'); await page.waitForTimeout(150);
    is(await go(-1), 'sec tet', '«Назад» из решения вместо ответа — раздел'); await go(-1);
    // учебник → урок → тренировка: прошлый экран — урок
    await tap('[data-a="learn"]'); await tap('.card[data-id="trace"]'); await tap('[data-a="practice"]');
    is(await go(-1), 'lesson trace', 'из «Потренироваться» — урок'); is(await go(-1), 'learn', 'из урока — учебник'); is(await go(-1), 'home', 'из учебника — главная');
    // «Продолжить» с главной
    await tap('[data-a="cont"]');
    is(await go(-1), 'home', 'из «Продолжить» — главная');
    await tap('[data-a="cont"]'); await tap('.back');
    ok(/^sec/.test(await at()), 'кнопка приложения — раздел');
    is(await go(-1), 'home', 'и «Назад» — главная');
    // тренировка
    await tap('[data-a="mix"]'); await tap('[data-a="mixstart"]');
    is(await go(-1), 'mix', 'из задания тренировки — тренировка');
    ok(/^task/.test(await go(1)) && await page.evaluate(() => window.__app.ui.mix), '«Вперёд» — то же задание тренировки'); await go(-2);
    is(await at(), 'home', 'через два экрана сразу — главная');
    // перезагрузка страницы на задании: путь назад сохраняется
    await tap('[data-id="box"]'); await tap('.card[data-id="b2"]');
    await page.reload(); await stageReady(page);
    is(await go(-1), 'sec box', 'после перезагрузки «Назад» — раздел'); is(await go(-1), 'home', 'и главная');
    // с главной — из приложения, ловушек нет
    await page.goBack(); await page.waitForLoadState();
    ok(page.url() === first, `с главной «Назад» уводит из приложения (${page.url()})`);
    await ctx.close();
    // со значка на iPhone и iPad история не трогается
    const s = await open('со значка', 393, 852, { mobile: true });
    await s.ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
    await s.page.goto(url);
    const n = await s.page.evaluate(() => history.length);
    await s.page.click('[data-id="oth"]'); await s.page.click('.card'); await s.page.click('#tSet'); await s.page.click('#sheet [data-act="close"]'); await s.page.click('.back');
    ok(await s.page.evaluate(() => history.length) === n && await s.page.evaluate(() => history.state) === null, 'со значка на iPhone и iPad — как раньше, без записей в истории');
    await s.ctx.close();
  });

  job('назад после обновления', async (T) => {
    const { ctx, page } = await open('назад после обновления', 393, 852, { sw: true, mobile: true });
    await page.goto(T.url); await controlled(page);
    const at = () => page.evaluate(() => { const u = window.__app.ui; return `${u.view} ${u.view === 'task' ? u.type : u.sec} ${u.sheet ? u.sheet.kind : ''}`.trim(); });
    const go = async (d) => { await page.evaluate((x) => { history.go(x); }, d); await page.waitForTimeout(400); return at(); };
    await page.click('[data-id="oth"]'); await page.click('.card[data-id="h2"]'); await page.click('[data-a="step1"]'); await page.click('#tSet');
    await page.waitForTimeout(400);
    const seen = () => page.evaluate(() => JSON.stringify([window.__app.ui.task.seed, window.__app.ui.cons.acts])), w0 = await seen(), len = await page.evaluate(() => history.length);
    for (const n of [2, 3]) {
      ok(await update(T, page, '/', n), `обновление ${n - 1} включилось`);
      ok(await at() === 'task h2 settings' && await seen() === w0 && await page.evaluate(() => window.appUpdated), 'экран, построение и окно — на месте');
      await setVis(page, 'visible');
    }
    ok(await page.evaluate(() => history.length) === len && page.url() === T.url, 'лишних записей нет, адрес прежний');
    await page.evaluate(() => { window.__same = true; });
    const steps = [await go(-1), await go(-1), await go(-1)];
    ok(eq(steps, ['task h2', 'sec oth', 'home oth']), `«Назад» после обновления: окно, задание, раздел (${steps.join(' → ')})`);
    ok(await same(page) && await build(page) === V(3), 'без перезагрузки и на новой версии');
    await ctx.close();
  });

  // ---------- копию на устройстве стёрли — докачивается сама (repair из pages-template) ----------
  job('стёртая копия', async (T) => {
    const { ctx, page } = await open('стёртая копия', 900, 700, { sw: true });
    const more = ['img/a.txt'], NAME = 'app:/fix/:' + V(1), all = [...FILES.map((f) => (f === './' ? '/fix/' : '/fix/' + f)), '/fix/img/a.txt'].sort();
    T.files.set('/fix/img/a.txt', 'картинка');
    T.put('/fix/', 1, more);
    await page.goto(T.origin + '/fix/'); await controlled(page);
    let p = page;
    const inCopy = () => p.evaluate(async (n) => (await (await caches.open(n)).keys()).map((r) => decodeURIComponent(new URL(r.url).pathname)).sort(), NAME);
    const filled = async () => { for (let i = 0; i < 30; i++) { if (eq(await inCopy(), all)) return true; await p.waitForTimeout(200); } return false; };
    const reopen = async () => { await p.close(); p = await ctx.newPage(); watch(p, 'стёртая копия'); const r = await p.goto(T.origin + '/fix/').then(() => true, () => false); if (r) await p.evaluate(() => { window.__same = true; }); return r; };
    ok(eq(await inCopy(), all), 'копия на устройстве целая');
    await p.evaluate((n) => Promise.all([caches.open('чужая копия'), caches.delete(n)]), NAME);
    await reopen();
    ok(await build(p) === V(1), 'копию стёрли — с интернетом приложение открывается');
    ok(await filled() && await same(p), 'копия докачалась сама, без перезагрузки');
    ok((await caches_(p)).includes('чужая копия'), 'чужие копии целы');
    T.down = true; await ctx.setOffline(true);
    ok(await reopen() && await build(p) === V(1), 'и без интернета приложение снова открывается');
    await p.evaluate(async (n) => (await caches.open(n)).delete(new URL('img/a.txt', location.href).href), NAME);
    ok(await reopen(), 'пропал один файл, связи нет — приложение всё равно открывается');
    T.down = false; await ctx.setOffline(false);
    await reopen();
    ok(await filled(), 'связь появилась — файл вернулся');
    await p.evaluate(async (n) => (await caches.open(n)).delete(new URL('img/a.txt', location.href).href), NAME);
    T.putPage('/fix/', 2); T.files.set('/fix/img/a.txt', 'картинка новой версии');
    await reopen(); await p.waitForTimeout(1000);
    ok(await build(p) === V(1) && !(await inCopy()).includes('/fix/img/a.txt'), 'на сайте уже другая версия — её файлы в прежнюю копию не попадают');
    T.put('/fix/', 2, more);
    await check(p); await till(p, 'found', V(2)); await vis(p, 'hidden');
    ok(await till(p, 'build', V(2)), 'выкладка закончилась — обновилось как обычно');
    await ctx.close();
  });

  // ---------- подсказка: включена и выключена, скрещивающиеся ----------
  job('подсказка', async ({ url }) => {
    const { ctx, page } = await open('подсказка', 393, 852, { mobile: true });
    await page.goto(url);
    await openTask(page, 't2', 11);
    ok(await page.$eval('.bhint', (e) => e.getAttribute('aria-pressed')) === 'true', 'подсказка по умолчанию включена');
    ok(await solveByTaps(page, true, 't2 с подсказкой'), 't2 с подсказкой решено');
    const pr = await page.evaluate(() => window.__app.prog().t);
    ok(pr.t2 && pr.t2.ok === 1 && pr.t2.st === 0, 'с подсказкой: в «решено» идёт, серия не растёт');
    ok(/подсказкой/.test(await page.$eval('.res.ok', (e) => e.textContent)), 'с подсказкой: так и написано');
    await page.click('[data-a="next"]');
    await page.waitForSelector('.bhint');
    await page.click('.bhint');
    ok(await page.$eval('.bhint', (e) => e.getAttribute('aria-pressed')) === 'false' && await page.evaluate(() => localStorage.getItem('sec:auto')) === 'false', 'подсказка выключается и запоминается');
    // скрещивающиеся: нажатие на «пересечение» на рисунке — объяснение, точки нет
    await openTask(page, 'b4', 4242);
    const sk = await page.evaluate(() => {
      const st = window.__app.stage, c = window.__app.ui.cons;
      for (let a = 0; a < c.lines.length; a++) for (let b = a + 1; b < c.lines.length; b++) {
        const w = st.crossPoint(a, b) || st.crossPoint(b, a);
        if (!w) continue;
        if (st.hits.some((h) => Math.hypot(h.s[0] - w[0], h.s[1] - w[1]) < 34)) continue;
        const r = st.svg.getBoundingClientRect();
        return [r.left + w[0], r.top + w[1], c.pts.length];
      }
      return null;
    });
    if (ok(sk, 'на рисунке параллелепипеда есть видимое пересечение скрещивающихся рёбер')) {
      await tapXY(page, sk, true);
      const m = await msgOf(page);
      ok(/err/.test(m) && /скрещиваются/.test(m), 'скрещивающиеся: объяснение (' + m.slice(0, 60) + ')');
      ok(await page.evaluate(() => window.__app.ui.cons.pts.length) === sk[2], 'скрещивающиеся: точки не появилось');
    }
    await ctx.close();
  });

  // ---------- «Один шаг» и «Найдите ошибку» ----------
  job('один шаг и ошибка', async ({ url }) => {
    const { ctx, page } = await open('один шаг', 393, 852, { mobile: true });
    await page.goto(url);
    for (const [t, auto] of [['t2', true], ['b3', false], ['t6', false], ['h3', false]]) {
      await page.evaluate((a) => { window.__app.ui.auto = a; localStorage.setItem('sec:auto', String(a)); }, auto);
      await openTask(page, t, 21);
      let n = 0, prev = '';
      while (n < 20) {
        await page.click('[data-a="step1"]');
        n++;
        const m = await msgOf(page);
        ok(/step/.test(m) && m !== prev, `${t}: шаг ${n} сделан и объяснён (${m.slice(9, 60)})`);
        prev = m;
        if (await page.evaluate(() => window.__app.ui.mode) === 'sec') break;
      }
      const ids = await page.evaluate(() => window.__app.nextStep(window.__app.ui.task, window.__app.ui.cons).ids);
      for (const i of ids) await tapPt(page, i, true);
      await page.click('[data-a="check"]');
      await page.waitForSelector('.res.ok');
      const r = await page.evaluate((id) => window.__app.prog().t[id], t);
      ok(r && r.ok === 1 && r.st === 0, `${t}: с «Одним шагом» — решено, но серия не растёт`);
    }
    // шаг из начатого учеником построения, потом «Отменить» возвращает его построение
    await openTask(page, 'b2', 5);
    const a = await page.evaluate(() => { const c = window.__app.ui.cons, g = c.pts.map((p, i) => i).filter((i) => c.pts[i].kind === 'g'); for (const x of g) for (const y of g) if (x < y && c.common(x, y).length) return [x, y]; return null; });
    if (a) {
      await tapPt(page, a[0], true); await tapPt(page, a[1], true);
      const n0 = await page.evaluate(() => window.__app.ui.cons.acts.length);
      await page.click('[data-a="step1"]');
      const n1 = await page.evaluate(() => window.__app.ui.cons.acts.length);
      await page.click('[data-a="undo"]');
      ok(n0 === 1 && n1 > n0, '«Один шаг» продолжает построение ученика');
      ok(await page.evaluate(() => window.__app.ui.cons.acts.length) < n1, '«Отменить» убирает и шаг приложения');
    }
    // «Найдите ошибку»: верная сторона → «Неверно» и объяснение, прогресс
    for (const t of ['t9', 'b11', 'x1']) {
      for (const right of [true, false]) {
        await openTask(page, t, 33);
        ok(await page.isHidden('[data-a="check"]').catch(() => true), `${t}: «Проверить» — после выбора стороны`);
        await solveErr(page, true, `${t} ${right ? 'неверная' : 'правильная'} сторона`, right);
        const why = await page.$eval('.res', (e) => e.textContent);
        ok(/Неверн(а|ы) сторон/.test(why) && why.length > 60, `${t}: показано, что неверно и почему`);
        await page.screenshot({ path: path.join(WORK, `err-${t}-${right ? 'ok' : 'bad'}.png`) });
        const r = await page.evaluate((id) => window.__app.prog().t[id], t);
        ok(right ? r.st === 1 && r.ok === 1 : r.st === 0 && r.ok === 1 && r.n === 2, `${t}: ${right ? 'засчитано' : 'серия сброшена'}`);
      }
      await page.click('[data-a="showsol"]');
      ok(await page.isVisible('.steps'), `${t}: решение по шагам открывается`);
    }
    // «Показать ответ» — двойным нажатием
    await openTask(page, 't9', 34);
    await page.click('[data-a="sol"]');
    ok(await uiState(page) === 'work', 'одно нажатие на «Показать ответ» — только вопрос');
    await page.click('[data-a="sol"]');
    ok(await uiState(page) === 'done' && await page.$('.res.bad'), 'второе — ответ');
    await ctx.close();
  });

  // ---------- смешанная тренировка и «Продолжить» ----------
  job('тренировка', async ({ url }) => {
    const { ctx, page } = await open('тренировка', 393, 852, { mobile: true });
    await page.goto(url);
    ok(!(await page.$('.wcard.cont')), 'первый запуск: «Продолжить» нет');
    await page.click('[data-a="mix"]');
    await page.click('[data-opt="lv"][data-v="2"]'); // остаётся уровень 1
    await page.click('[data-opt="lv"][data-v="1"]');
    ok(await page.$eval('[data-opt="lv"][data-v="1"]', (e) => e.getAttribute('aria-pressed')) === 'true', 'последний уровень выключить нельзя');
    await page.click('[data-opt="fg"][data-v="oth"]');
    await page.click('[data-a="mixstart"]');
    await stageReady(page);
    const items = await page.evaluate(() => JSON.parse(localStorage.getItem('sec:mix')).items);
    const lv = await page.evaluate((it) => it.map((x) => window.__app.TYPES.find((t) => t.id === x.type).lvl), items);
    ok(items.length === 5 && lv.every((x) => x === 1) && new Set(items.map((x) => x.type)).size === 5, 'пять разных типов выбранного уровня: ' + items.map((x) => x.type).join(' '));
    // 1 — верно без подсказки; 2 — неверно; 3 — перезапуск посередине; 4, 5 — с подсказкой
    await page.evaluate(() => { window.__app.ui.auto = false; window.__app.ui.cons.auto = false; localStorage.setItem('sec:auto', 'false'); });
    ok(await solveByTaps(page, true, 'тренировка 1'), 'первое задание решено');
    await page.click('[data-a="next"]');
    await stageReady(page);
    ok(/2 из 5/.test(await page.$eval('.bt', (e) => e.textContent)), '«Следующее» — задание 2 из 5');
    await page.click('[data-a="sol"]'); await page.click('[data-a="sol"]');
    ok(await uiState(page) === 'sol', 'в задании 2 открыто решение');
    await page.reload();
    await stageReady(page);
    ok(/2 из 5/.test(await page.$eval('.bt', (e) => e.textContent)) && await uiState(page) === 'sol', 'после перезапуска — то же задание тренировки');
    await page.click('[data-a="next"]');
    await stageReady(page);
    await page.evaluate(() => { window.__app.ui.auto = true; window.__app.ui.cons.auto = true; localStorage.setItem('sec:auto', 'true'); });
    await page.click('[data-a="step1"]');
    const s3 = await page.evaluate(() => ({ seed: window.__app.ui.task.seed, n: window.__app.ui.cons.acts.length }));
    await page.click('.back'); await page.click('.back');
    ok(/задание 3 из 5/.test(await page.$eval('.wcard.cont', (e) => e.textContent)), 'на главной — «Продолжить: задание 3 из 5»');
    await page.click('.wcard.cont');
    await stageReady(page);
    ok(await page.evaluate((s) => window.__app.ui.task.seed === s.seed && window.__app.ui.cons.acts.length === s.n, s3), 'построение в тренировке сохранилось');
    for (let i = 3; i <= 5; i++) {
      ok(await solveByTaps(page, true, 'тренировка ' + i), `задание ${i} решено`);
      await page.click('[data-a="next"]');
      if (i < 5) await stageReady(page);
    }
    await page.waitForSelector('.sum');
    const rs = await page.evaluate(() => JSON.parse(localStorage.getItem('sec:mix')).items.map((x) => x.r));
    ok(rs.join() === 'ok,bad,hint,hint,hint', 'итоги заданий: ' + rs.join());
    ok(/4 из 5/.test(await page.$eval('.sum .big', (e) => e.textContent)), 'итог — 4 из 5');
    const pr = await page.evaluate(() => window.__app.prog().t);
    ok(items.every((x) => pr[x.type] && pr[x.type].n === 1), 'тренировка идёт в прогресс по типам');
    await page.click('[data-a="mixbad"]');
    await stageReady(page);
    ok(await page.evaluate((t) => { const m = JSON.parse(localStorage.getItem('sec:mix')); return m.items.length === 1 && m.items[0].type === t && m.items[0].seed !== undefined; }, items[1].type), '«Повторить ошибки» — новое задание того же типа');
    // «Продолжить» обычного задания: то же построение; освоенный тип — предлагает следующий
    await page.evaluate(() => { localStorage.removeItem('sec:mix'); });
    await openTask(page, 't2', 5);
    await page.click('[data-a="step1"]');
    await page.click('.back'); await page.click('.back');
    ok(/Продолжить/.test(await page.$eval('.wcard.cont', (e) => e.textContent)) && /Четырёхугольник/.test(await page.$eval('.wcard.cont', (e) => e.textContent)), 'на главной — «Продолжить: Четырёхугольник»');
    await page.click('.wcard.cont');
    await stageReady(page);
    ok(await page.evaluate(() => window.__app.ui.task.seed === 5 && window.__app.ui.cons.acts.length >= 1), '«Продолжить» возвращает к начатому построению');
    await page.evaluate(() => { const p = window.__app.prog(); p.t.t2 = { n: 3, ok: 3, st: 3, m: 1, ts: 1 }; window.__app.ui.cons.replay([]); window.__app.ui.pick = []; window.__app.show('home'); localStorage.removeItem('sec:cur'); window.__app.show('home'); });
    ok(/Дальше/.test(await page.$eval('.wcard.cont', (e) => e.textContent)), 'тип освоен — предлагается следующий');
    await ctx.close();
  });

  // ---------- прогресс и построение прежней версии ----------
  job('прежняя версия', async ({ url }) => {
    const { ctx, page } = await open('прежняя версия', 393, 852, { mobile: true, setup: false });
    await page.goto(url + 'icon-192.png'); // тот же адрес, но без приложения: иначе оно перезапишет данные при уходе со страницы
    const code0 = await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('sec:prog', JSON.stringify({ t: { t1: { n: 4, ok: 3, st: 3, m: 1, ts: 1765900000000 }, b4: { n: 2, ok: 1, st: 1, m: 0, ts: 1765900000001 }, q3: { n: 1, ok: 0, st: 0, m: 0, ts: 1765900000002 } }, l: { how: 1, trace: 1 } }));
      // так записывала задание прежняя версия: полей esel, res, mix не было
      localStorage.setItem('sec:cur', JSON.stringify({ type: 'b3', seed: 31, acts: [], pick: [], mode: 'line', state: 'work', step: 0, why: null, hu: false }));
      localStorage.setItem('sec:ui', JSON.stringify({ view: 'task', sec: 'box', type: 'b3', lesson: null }));
      return 1;
    });
    ok(code0, 'записаны данные прежней версии');
    await page.goto(url);
    await stageReady(page);
    ok(await page.evaluate(() => window.__app.ui.type === 'b3' && window.__app.ui.task.seed === 31 && window.__app.ui.state === 'work'), 'открылось то же задание');
    const p = await page.evaluate(() => window.__app.prog());
    ok(p.t.t1.m === 1 && p.t.b4.st === 1 && p.t.q3.n === 1 && p.l.how && p.l.trace, 'прогресс прежней версии цел');
    ok(await solveByTaps(page, true, 'задание прежней версии'), 'и решается');
    await ctx.close();
  });

  // ---------- построение: отказы, неверный ответ, 3D, сохранение ----------
  job('построение', async ({ url }) => {
    const { ctx, page } = await open('построение', 834, 1194, { mobile: true });
    await page.goto(url);
    await openTask(page, 't2', 5);
    const id = (n) => page.evaluate((nn) => window.__app.ui.cons.pts.findIndex((p) => p.name === nn), n);
    // ищем две точки условия без общей грани
    const pair = await page.evaluate(() => {
      const c = window.__app.ui.cons, g = c.pts.map((p, i) => i).filter((i) => c.pts[i].kind === 'g');
      for (const a of g) for (const b of g) if (a < b && !c.common(a, b).length) return [a, b];
      return null;
    });
    if (ok(pair, 'есть точки разных граней')) {
      await tapPt(page, pair[0], true);
      await tapPt(page, pair[1], true);
      const m = await msgOf(page);
      ok(/err/.test(m) && /не лежат в плоскости одной грани/.test(m), 'точки разных граней не соединяются, объяснение показано');
      ok(await page.evaluate(() => window.__app.ui.cons.acts.length) === 0, 'отказ не добавил прямую');
    }
    await tapPt(page, await id('A'), true);
    await tapPt(page, await id('B'), true);
    ok(/уже на рисунке/.test(await msgOf(page)), 'A и B — «это ребро»');
    // неверный ответ → решение
    await page.click('[data-mode="sec"]');
    const gs = await page.evaluate(() => window.__app.ui.cons.pts.map((p, i) => i).filter((i) => window.__app.ui.cons.pts[i].kind === 'g'));
    for (const g of gs) await tapPt(page, g, true);
    await page.click('[data-a="check"]');
    await page.waitForSelector('.why');
    ok(await page.isVisible('.steps') && /Неверно/.test(await page.$eval('.why', (e) => e.textContent)), 'неверно → сразу решение по шагам');
    const r1 = await page.evaluate(() => window.__app.prog().t.t2);
    ok(r1 && r1.st === 0 && r1.ok === 0 && r1.n === 1, 'неверная проверка: серия 0, попытка засчитана');
    const nst = await page.evaluate(() => window.__app.ui.task.steps.length);
    for (let i = 1; i < nst - 1; i++) await page.click('[data-a="snext"]');
    ok(await page.$eval('.stx', (e) => /Сечение —/.test(e.textContent)), 'последний шаг называет сечение');
    ok(await page.isDisabled('[data-a="snext"]'), 'на последнем шаге «Дальше» неактивна');
    await page.screenshot({ path: path.join(WORK, 'wrong-solution.png') });
    // «Решение» — два нажатия, задание не засчитано
    await page.click('[data-a="next"]');
    await page.waitForSelector('[data-a="sol"]');
    await page.click('[data-a="sol"]');
    ok(await uiState(page) === 'work', 'одно нажатие на «Решение» — только вопрос');
    await page.click('[data-a="sol"]');
    ok(await uiState(page) === 'sol', 'второе нажатие — решение');
    // построение в повёрнутом виде
    await openTask(page, 'b2', 77);
    await page.click('.b3d');
    await page.waitForTimeout(500);
    const y0 = await page.evaluate(() => window.__app.stage.yaw);
    const box = await page.$eval('#stg', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.move(box[0], box[1]);
    await page.mouse.down();
    await page.mouse.move(box[0] - 120, box[1] + 40, { steps: 8 });
    await page.mouse.up();
    const y1 = await page.evaluate(() => window.__app.stage.yaw);
    ok(Math.abs(y1 - y0) > 0.5, 'в режиме 3D фигура поворачивается перетаскиванием');
    // увеличение двумя пальцами (события касания — от самой проверки) и колёсиком
    const span = () => page.evaluate(() => { const s = window.__app.stage, a = s.where(0), b = s.where(6); return Math.hypot(a[0] - b[0], a[1] - b[1]); });
    const s0 = await span();
    await page.evaluate(([x, y]) => {
      const svg = window.__app.stage.svg;
      const ev = (t, pid, dx) => svg.dispatchEvent(new PointerEvent(t, { pointerId: pid, pointerType: 'touch', isPrimary: pid === 11, bubbles: true, clientX: x + dx, clientY: y }));
      ev('pointerdown', 11, -40); ev('pointerdown', 12, 40);
      for (let k = 1; k <= 6; k++) { ev('pointermove', 11, -40 - 3 * k); ev('pointermove', 12, 40 + 3 * k); }
      ev('pointerup', 11, -58); ev('pointerup', 12, 58);
    }, box);
    await page.waitForTimeout(80);
    const s1 = await span(), z1 = await page.evaluate(() => window.__app.stage.zm);
    ok(z1 > 1.35 && s1 > s0 * 1.35, `двумя пальцами фигура увеличивается (×${z1.toFixed(2)})`);
    ok(await page.evaluate(() => window.__app.ui.cons.acts.length) === 0 && Math.abs(await page.evaluate(() => window.__app.stage.yaw) - y1) < 1e-9, 'жест двумя пальцами не проводит прямых и не поворачивает');
    await page.mouse.move(box[0], box[1]);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(80);
    const z2 = await page.evaluate(() => window.__app.stage.zm);
    ok(z2 < z1 && z2 > 1, 'колёсиком — уменьшается');
    for (let k = 0; k < 12; k++) await page.mouse.wheel(0, -400);
    await page.waitForTimeout(80);
    ok(await page.evaluate(() => window.__app.stage.zm) <= 4 + 1e-9, 'увеличение не больше ×4');
    for (let k = 0; k < 12; k++) await page.mouse.wheel(0, 400);
    await page.waitForTimeout(80);
    ok(Math.abs(await page.evaluate(() => window.__app.stage.zm) - 0.6) < 1e-9, 'уменьшение не меньше ×0,6');
    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(80);
    ok(await solveByTaps(page, true, 'b2 в 3D'), 'в повёрнутом и увеличенном виде задание решается нажатиями');
    await page.click('.b3d');
    await page.waitForTimeout(600);
    const v = await page.evaluate(() => { const s = window.__app.stage; return [s.yaw, s.pitch, s.fig.def.view.yaw, s.fig.def.view.pitch, s.zm, s.pan[0], s.pan[1]]; });
    ok(Math.abs(v[0] - v[2]) < 1e-6 && Math.abs(v[1] - v[3]) < 1e-6, '«3D» ещё раз — вид как в учебнике');
    ok(Math.abs(v[4] - 1) < 1e-9 && !v[5] && !v[6], '«3D» ещё раз — обычный масштаб');
    // без 3D: увеличение кнопками и колёсиком, сдвиг одним пальцем, рисунок не крутится
    const zm = () => page.evaluate(() => window.__app.stage.zm);
    await page.click('.bzoom [data-z="1"]');
    await page.waitForTimeout(60);
    ok(Math.abs(await zm() - 1.4) < 1e-9, 'без «3D»: «+» увеличивает');
    await page.click('.bzoom [data-z="-1"]');
    await page.waitForTimeout(60);
    ok(await zm() === 1, 'без «3D»: «−» возвращает обычный масштаб');
    await page.mouse.move(box[0], box[1]);
    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(80);
    ok(await zm() > 1.3, 'без «3D»: колёсико увеличивает');
    const pan0 = await page.evaluate(() => window.__app.stage.pan.slice());
    await page.mouse.move(box[0], box[1]);
    await page.mouse.down();
    await page.mouse.move(box[0] - 60, box[1] - 30, { steps: 5 });
    await page.mouse.up();
    const pv = await page.evaluate(() => [window.__app.stage.pan.slice(), window.__app.stage.yaw]);
    ok(Math.abs(pv[0][0] - pan0[0] + 60) < 1.5 && Math.abs(pv[0][1] - pan0[1] + 30) < 1.5 && pv[1] === v[2], 'без «3D»: увеличенный рисунок сдвигается пальцем и не крутится');
    for (let k = 0; k < 8 && !(await page.$eval('.bzoom [data-z="1"]', (e) => e.disabled)); k++) await page.click('.bzoom [data-z="1"]');
    ok(await zm() === 4 && await page.$eval('.bzoom [data-z="1"]', (e) => e.disabled), 'на ×4 «+» неактивна');
    for (let k = 0; k < 4; k++) await page.click('.bzoom [data-z="-1"]');
    await page.waitForTimeout(60);
    await openTask(page, 'b2', 78);
    ok(await zm() === 1, 'новое задание — обычный масштаб');
    await page.click('.bzoom [data-z="-1"]');
    await page.waitForTimeout(60);
    ok(await solveByTaps(page, true, 'b2 уменьшено без 3D'), 'в уменьшенном виде без 3D задание решается нажатиями');
    // без 3D перетаскивание не поворачивает
    await page.mouse.move(box[0], box[1]);
    await page.mouse.down();
    await page.mouse.move(box[0] - 120, box[1], { steps: 5 });
    await page.mouse.up();
    ok(Math.abs(await page.evaluate(() => window.__app.stage.yaw) - v[2]) < 1e-9, 'без «3D» рисунок не крутится');
    // сохранение построения при перезапуске
    await openTask(page, 'b3', 31);
    const m0 = await page.evaluate(() => { const c = window.__app.ui.cons, g = c.pts.map((p, i) => i).filter((i) => c.pts[i].kind === 'g'); for (const x of g) for (const y of g) if (x < y && c.common(x, y).length) return [x, y]; return null; });
    await tapPt(page, m0[0], true);
    await tapPt(page, m0[1], true);
    ok(await page.evaluate(() => window.__app.ui.cons.acts.length) === 1, 'проведена прямая');
    const before = await page.evaluate(() => ({ seed: window.__app.ui.task.seed, n: window.__app.ui.cons.pts.length }));
    await page.reload();
    await stageReady(page);
    const after = await page.evaluate(() => ({ seed: window.__app.ui.task.seed, n: window.__app.ui.cons.pts.length, a: window.__app.ui.cons.acts.length }));
    ok(after.seed === before.seed && after.n === before.n && after.a === 1, 'после перезапуска — то же задание и то же построение');
    await page.click('[data-a="undo"]');
    ok(await page.evaluate(() => window.__app.ui.cons.acts.length) === 0, '«Отменить» убирает прямую');
    // «Очистить» — двойным нажатием, когда построено больше одного действия
    await page.click('[data-a="step1"]'); await page.click('[data-a="step1"]');
    await page.click('[data-a="clear"]');
    ok(await page.evaluate(() => window.__app.ui.cons.acts.length) >= 2, 'одно нажатие на «Очистить» — только вопрос');
    await page.click('[data-a="clear"]');
    ok(await page.evaluate(() => window.__app.ui.cons.acts.length) === 0, 'второе — рисунок чистый');
    await ctx.close();
  });

  // ---------- учебник целиком ----------
  job('учебник', async ({ url }) => {
    const { ctx, page } = await open('учебник', 393, 852, { mobile: true });
    await page.goto(url);
    await page.click('[data-a="learn"]');
    const n = LESSONS.length;
    ok((await page.$$('.card[data-a="lesson"]')).length === n, 'в учебнике все уроки');
    for (let i = 0; i < n; i++) {
      await page.click(`.card[data-id="${LESSONS[i]}"]`);
      await page.waitForSelector('.lh');
      await layoutOk(page, `урок ${LESSONS[i]}`, 393);
      if (await page.$('#lsteps')) {
        const y0 = await page.evaluate(() => document.querySelector('#lsteps').getBoundingClientRect().height);
        while (!(await page.isDisabled('#lsteps [data-a="snext"]'))) await page.click('#lsteps [data-a="snext"]');
        ok(Math.abs(await page.evaluate(() => document.querySelector('#lsteps').getBoundingClientRect().height) - y0) < 2, `урок ${LESSONS[i]}: кнопки шагов не прыгают`);
      }
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(WORK, `lesson-${i + 1}.png`), fullPage: true });
      await page.click('.back');
    }
    const done = await page.evaluate(() => Object.keys(window.__app.prog().l).length);
    ok(done === n, `учебник: пройдены все уроки (${done} из ${n})`);
    ok((await page.$$eval('.card .mast', (e) => e.length)) === n, 'в списке уроков у всех ✓');
    await page.click('.card[data-id="par"]');
    await page.click('[data-a="practice"]');
    await stageReady(page);
    ok(await page.evaluate(() => window.__app.ui.type) === 'b2', '«Потренироваться» открывает задание нужного типа');
    await ctx.close();
  });

  // ---------- код прогресса: сохранить на одном устройстве, загрузить на другом ----------
  job('код прогресса', async ({ url }) => {
    const a = await open('код', 393, 852), p1 = a.page;
    await p1.goto(url);
    await openTask(p1, 't1', 3);
    await solveByTaps(p1, false, 'код t1');
    await openTask(p1, 'h3', 3);
    await solveByTaps(p1, false, 'код h3');
    await p1.click('.back'); if (await p1.isVisible('.back')) await p1.click('.back');
    await p1.click('#tSet');
    ok((await p1.textContent('#sheet')).includes(`Версия ${VER}`), `человек видит «Версия ${VER}»`);
    await p1.evaluate(() => { navigator.share = undefined; });
    await p1.click('[data-page="move"]'); await p1.click('[data-act="share"]');
    const code = await p1.inputValue('#outCode');
    ok(/^SEC1\./.test(code), 'код прогресса показан');
    await p1.screenshot({ path: path.join(WORK, 'code-save.png') });
    await a.ctx.close();
    const b = await open('код 2', 834, 1194), p2 = b.page;
    await p2.goto(url);
    await p2.click('#tSet'); await p2.click('[data-page="move"]'); await p2.click('[data-act="paste"]');
    await p2.fill('#inCode', 'не код'); await p2.click('[data-act="readcode"]');
    ok(await p2.isVisible('#sheet .fb.no'), 'не код — понятная ошибка');
    await p2.fill('#inCode', code); await p2.click('[data-act="readcode"]');
    ok(/2 задания, верно 2/.test(await p2.textContent('#sheet')), 'перед загрузкой показано, что в коде и что на устройстве');
    await p2.screenshot({ path: path.join(WORK, 'code-load.png') });
    await p2.click('[data-act="merge"]');
    ok(await p2.evaluate(() => window.__app.prog().t.t1.ok === 1 && window.__app.prog().t.h3.ok === 1), 'прогресс загружен и объединён');
    ok(await p2.evaluate(() => (JSON.parse(localStorage.getItem('sec:bak')) || []).length > 0), 'перед загрузкой сохранена копия прежнего прогресса');
    await b.ctx.close();
  });

  // ---------- список файлов и номер версии ----------
  job('файлы и версия', async () => {
    const repo = (git('ls-files', '-co', '--exclude-standard', '-z') || '').split('\0').filter((f) => f && fs.existsSync(path.join(ROOT, f)) && !NOT_SITE.some((rx) => rx.test(f)));
    const lost = repo.filter((f) => !FILES.includes(f === 'index.html' ? './' : f)), extra = FILES.filter((f) => f !== './' && !repo.includes(f));
    ok(lost.length === 0, 'все файлы сайта есть в списке FILES в sw.js' + (lost.length ? ' — нет: ' + lost.join(', ') : ''));
    ok(extra.length === 0, 'в списке FILES нет лишнего' + (extra.length ? ' — лишние: ' + extra.join(', ') : ''));
    const mark = (PAGE.match(RX_META) || [])[2];
    ok(mark && mark === (SW.match(RX_BUILD) || [])[2], `метка в index.html и sw.js одна и та же (${mark})`);
    // номер версии: целое число, +1 в каждом PR, который меняет приложение
    ok(/^[1-9]\d*$/.test((PAGE.match(RX_VER) || [])[1] || ''), `номер версии — целое число (${VER})`);
    const base = git('merge-base', 'origin/main', 'HEAD');
    if (!base) { console.log('  – версия: сравнить с main не с чем (нет origin/main)'); return; }
    // до версии 9 номер лежал в скрипте
    const verOf = (html) => Number(((html || '').match(RX_VER) || (html || '').match(/^const VERSION = (\d+);$/m) || [])[1]) || 0;
    const bare = (t) => (t || '').replace(RX_META, '$1').replace(RX_BUILD, '$1').replace(/<meta name="app-version"[^>]*>\n?/, '').trimEnd();
    const names = (git('diff', '--name-only', base) || '').split('\n').concat(repo.filter((f) => git('cat-file', '-e', base + ':' + f) === null));
    const changed = names.some((f) => (f === 'index.html' || f === 'sw.js'
      ? bare(git('show', base + ':' + f)) !== bare(fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '')
      : f && !NOT_SITE.some((rx) => rx.test(f))));
    const was = verOf(git('show', base + ':index.html')), main = verOf(git('show', 'origin/main:index.html'));
    if (!changed) ok(VER === was, `приложение не менялось — номер прежний (${was})`);
    else ok(VER === main + 1, `приложение изменилось — номер на 1 больше, чем в main (${main} → ${main + 1})`);
  });

  // ---------- старые сохранения: каждый образец из tools/saves.json открывается, ничего не теряется ----------
  job('старые сохранения', async ({ url }) => {
    await Promise.all(SAVES.map(async (s) => {
      const { ctx, page } = await open('старые сохранения', 393, 852, { mobile: true, setup: false });
      // ключи — sec:…; поменяли их в приложении — прогресс у людей пропадёт, и проверка это покажет
      await ctx.addInitScript((d) => { if (!localStorage.length) for (const k in d) localStorage.setItem('sec:' + k, JSON.stringify(d[k])); }, s['данные']);
      await page.goto(url);
      for (const sel of s['нажать'] || []) await page.click(sel);
      const bad = [];
      for (const [sel, want] of Object.entries(s['видно'])) {
        const got = await page.evaluate((q) => { const el = document.querySelector(q); return el && el.textContent.trim(); }, sel);
        if (got !== want) bad.push(`${sel}: «${got}» вместо «${want}»`);
      }
      const d = s['данные'];
      // приложение записывает прогресс заново — ни один счётчик не изменился
      const r = await page.evaluate(() => { const u = window.__app.ui; saveDb(); const g = (k) => JSON.parse(localStorage.getItem('sec:' + k)), db = g('db'), x = db.profiles[db.cur]; return { prog: Object.assign({ t: x.t, l: x.l }, x.cloud && { cloud: x.cloud }, x.imp && { imp: x.imp }), keep: g('prog'), mix: g('mix'), cur: g('cur'), acts: u.cons && u.cons.acts, theme: g('theme'), auto: u.auto }; });
      const sort = (o) => JSON.stringify(o, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
      const strip = (p) => { const q = JSON.parse(JSON.stringify(p)); if (q.cloud) for (const k of ['err', 'at', 'acc', 'home']) delete q.cloud[k]; return q; }; // аккаунт — «Самостоятельно», его проверяет «обновление с версии 11»
      if (sort(strip(r.prog)) !== sort(strip(d.prog))) bad.push('прогресс изменился: ' + sort(r.prog));
      if (sort(r.keep) !== sort(d.prog)) bad.push('прежняя запись прогресса тронута');
      if (d.mix && sort(r.mix) !== sort(d.mix)) bad.push('тренировка изменилась');
      if (d.cur && (r.cur.seed !== d.cur.seed || r.cur.state !== d.cur.state || !eq(r.acts, d.cur.acts))) bad.push('задание или построение не то: ' + sort(r.cur));
      if (d.theme && r.theme !== d.theme) bad.push('тема не та');
      if (d.auto === false && r.auto) bad.push('выбор «Подсказки» потерян');
      ok(bad.length === 0, s['что'] + (bad.length ? ' — ' + bad.join('; ') : ''));
      await ctx.close();
    }));
  });

  // ---------- обновление само по себе: busy и экран подменяем, страницу удлиняем, чтобы было что прокручивать ----------
  job('обновление в фоне', async (T) => {
    const { ctx, page: page0 } = await open('обновление', 393, 852, { sw: true });
    await ctx.addInitScript(() => {
      window.__busy = false; window.__screen = { tab: 'первая' }; window.__restored = null;
      const fix = (k, v) => Object.defineProperty(window, k, { get: () => v, set() {} });
      fix('appBusy', () => window.__busy);
      fix('appScreen', { save: () => window.__screen, restore: (s) => { window.__restored = s; } });
      new MutationObserver((_, o) => {
        if (!document.body) return;
        window.__early = window.appUpdated; // каким был признак, пока на экране ещё ничего нет
        document.body.style.minHeight = '4000px'; o.disconnect();
      }).observe(document, { childList: true, subtree: true });
    });
    await page0.close();
    const go = async (addr) => { const page = await ctx.newPage(); watch(page, 'обновление'); await page.goto(T.origin + addr); await controlled(page); return page; };
    const updated = async (page, v) => eq(await page.evaluate(() => [window.__early, window.appUpdated]), [v, v]); // и до первого экрана, и потом
    const saved = (page) => page.evaluate(() => Object.keys(localStorage).sort());

    T.put('/one/', 1);
    let page = await go('/one/?class=7#part');
    ok(eq([await page.evaluate(() => window.__upd.on), await found(page), await caches_(page)], [true, '', ['app:/one/:' + V(1)]]), 'первый запуск — копия на устройстве, имя из адреса приложения');
    ok(await updated(page, false), 'обычный запуск — appUpdated: false');
    await vis(page, 'hidden'); await vis(page, 'visible');
    ok(await same(page), 'та же версия — свернули и вернулись, ничего не происходит');
    await page.evaluate(() => { window.scrollTo(0, 777); window.__screen = { tab: 'третья' }; });
    await page.waitForTimeout(300);
    const keys = await saved(page), before = await page.screenshot();
    T.put('/one/', 2);
    await check(page);
    ok(await till(page, 'found', V(2)), 'новая версия скачалась');
    await page.waitForTimeout(500);
    ok(await same(page) && await build(page) === V(1) && before.equals(await page.screenshot()), 'на экране ничего не изменилось, перезагрузки нет');
    await vis(page, 'hidden');
    ok(await till(page, 'build', V(2)), 'свернули — включилась новая версия');
    ok(await page.evaluate(() => Math.round(window.scrollY)) === 777, 'прокрутка на месте');
    ok(eq(await page.evaluate(() => window.__restored), { tab: 'третья' }), 'свой экран вернулся (appScreen)');
    ok(await updated(page, true), 'appUpdated: true, и готов до первого экрана');
    const kept = await saved(page);
    ok(keys.every((k) => kept.includes(k)), 'сохранения на месте');
    ok(page.url() === T.origin + '/one/?class=7#part', 'адрес прежний, без служебной метки');
    ok(eq(await caches_(page), ['app:/one/:' + V(2)]), 'прежняя копия удалена');
    await page.reload();
    ok(await updated(page, false), 'страницу перезагрузили — appUpdated снова false');

    await page.evaluate(() => {
      window.__same = true;
      const t = document.createElement('textarea'); t.id = '__field'; document.body.prepend(t); t.focus();
    });
    T.put('/one/', 3);
    await check(page); await till(page, 'found', V(3));
    await vis(page, 'hidden');
    ok(await same(page), 'курсор в поле ввода — не обновляется, даже если свернули');
    await vis(page, 'visible');
    await page.evaluate(() => { document.activeElement.blur(); window.__busy = true; });
    await vis(page, 'hidden');
    ok(await same(page), 'appBusy вернула true — не обновляется');
    await vis(page, 'visible');
    await page.evaluate(() => { window.__busy = false; });
    await page.waitForTimeout(300);
    ok(await same(page), 'освободился, но приложение на экране — не перезагружается');
    await vis(page, 'hidden');
    ok(await till(page, 'build', V(3)), 'свернули свободным — обновилось');

    T.put('/one/', 4);
    await check(page); await till(page, 'found', V(4));
    await page.close(); page = await go('/one/');
    ok(await till(page, 'build', V(4)), 'закрыли и открыли заново — сразу новая версия');
    ok(await updated(page, false), 'и это обычный запуск — appUpdated: false');

    // только целиком и одной версии
    T.putSw('/one/', 5); // sw.js уже новый, а страницу сервер отдаёт прежнюю
    await check(page); await page.waitForTimeout(1000);
    ok(eq([await found(page), await caches_(page)], ['', ['app:/one/:' + V(4)]]), 'метки не совпали — работает прежняя версия');
    T.put('/one/', 5, ['img/проба 1.txt']); // файл из списка не скачивается
    await check(page); await page.waitForTimeout(1000);
    ok(eq([await found(page), await caches_(page)], ['', ['app:/one/:' + V(4)]]), 'один файл не скачался — работает прежняя версия');
    T.files.set('/one/img/проба 1.txt', 'картинка');
    await check(page);
    ok(await till(page, 'found', V(5)), 'всё на месте — новая версия принята');
    await vis(page, 'hidden');
    ok(await till(page, 'build', V(5)), 'и включилась');

    // два приложения на одном адресе
    T.put('/one-2/', 1); // похожее имя
    const two = await go('/one-2/'), root = await go('/');
    await page.evaluate(() => Promise.all([caches.open('чужая копия'), caches.open('frc-v1')]));
    T.put('/one/', 6);
    await check(page); await till(page, 'found', V(6)); await vis(page, 'hidden');
    ok(await till(page, 'build', V(6)), 'первое обновилось');
    ok(eq(await caches_(page), ['app:/:' + V(1), 'app:/one-2/:' + V(1), 'app:/one/:' + V(6), 'frc-v1', 'чужая копия'].sort()), 'чужие копии целы');
    T.put('/', 2);
    await check(root); await till(root, 'found', V(2)); await vis(root, 'hidden'); await till(root, 'build', V(2));
    ok(eq(await caches_(page), ['app:/:' + V(2), 'app:/one-2/:' + V(1), 'app:/one/:' + V(6), 'frc-v1', 'чужая копия'].sort()), 'приложение в корне тоже чужого не трогает');
    ok(await same(two) && await build(two) === V(1), 'второе не заметило');

    // без интернета
    for (const p of [page, two, root]) await p.close();
    T.down = true; await ctx.setOffline(true);
    for (const [addr, n] of [['/one/', 6], ['/one/index.html', 6], ['/one-2/?class=7', 1], ['/', 2]]) {
      const p = await ctx.newPage();
      watch(p, 'без интернета');
      const opened = await p.goto(T.origin + addr).then(() => true, () => false);
      ok(opened && await till(p, 'build', V(n)), `без интернета: ${addr} открывается`);
      if (addr === '/' && opened) {
        await p.click('[data-a="sec"][data-id="tet"]');
        await p.click('[data-id="t1"]');
        ok(await p.isVisible('.task .cond'), 'без интернета задания составляются');
        ok(await p.evaluate(() => fetch('icon-512.png').then((r) => r.ok, () => false)), 'значки — тоже с устройства');
      }
      if (opened) await check(p);
      await p.close();
    }
    await ctx.close();
  });

  // ---------- обновление в самом приложении: каждый экран возвращается, заставки нет ----------
  const ownScreen = (name, splash, run) => job('обновление: ' + name, async (T) => {
    const { ctx, page } = await open('обновление: ' + name, 393, 852, { sw: true, splash, mobile: true });
    await page.addInitScript(() => { // мелькала ли заставка
      window.__splashSeen = false;
      const look = () => { const el = document.getElementById('splash'); if (el && getComputedStyle(el).display !== 'none') window.__splashSeen = true; if (performance.now() < 3000) requestAnimationFrame(look); };
      look();
    });
    // всё, что видит ученик: надписи, рисунок (точки, отрезки, поворот, увеличение), окно
    const look = () => page.evaluate(() => {
      const h = (s) => { const e = document.querySelector(s); return e ? e.innerHTML : null; }, st = window.__app.stage, r = (x) => Math.round(x * 10) / 10;
      if (st) st.draw();
      const text = window.__app.ui.view === 'task' || window.__app.ui.view === 'lesson' ? [h('#app header'), h('.cond'), h('#pnl'), h('#lsteps')] : [h('#app')];
      return { text, sheet: document.getElementById('sheet').hidden ? null : h('#sheet'), y: Math.round(window.scrollY),
        st: st && { free: st.free, hits: st.hits.map((x) => [x.id, r(x.s[0]), r(x.s[1])]), cls: [...st.svg.querySelectorAll('line, path, circle, polygon')].map((e) => e.getAttribute('class')).join() } };
    });
    let n = 1;
    const release = () => { T.put('/', ++n); return V(n); };
    const next = async (what, more) => { // экран до и после обновления одинаковый
      const before = await look();
      ok(await update(T, page, '/', ++n), `${what}: обновилось`);
      const after = await look();
      for (const k of Object.keys(before)) ok(eq(before[k], after[k]), `${what}: ${{ text: 'экран тот же', sheet: 'окно то же', y: 'прокрутка та же', st: 'рисунок тот же' }[k]}${eq(before[k], after[k]) ? '' : `\n     ${JSON.stringify(before[k]).slice(0, 600)}\n     ${JSON.stringify(after[k]).slice(0, 600)}`}`);
      ok(await page.evaluate(() => !window.__splashSeen && window.__app.splashGone() && !document.getElementById('splash')), `${what}: без заставки`);
      ok(await page.evaluate(() => !document.getElementById('toast').classList.contains('on') && !document.getElementById('updbar')), `${what}: без сообщений`);
      if (more) await more();
      await page.evaluate(() => { window.__same = true; });
    };
    await page.goto(T.url);
    await controlled(page);
    await run(page, next, release);
    await ctx.close();
  });
  ownScreen('свой экран, построение', true, async (page, next, release) => {
    const v = release();
    await check(page); await till(page, 'found', v); await vis(page, 'hidden');
    ok(await same(page) && await page.evaluate(() => window.__app.busy()), 'идёт заставка — не обновляется');
    await vis(page, 'visible');
    await page.waitForFunction(() => document.getElementById('splash').classList.contains('cantap'), null, { timeout: 9000 });
    await page.touchscreen.tap(196, 426);
    await page.waitForFunction(() => window.__app.splashGone() && !document.getElementById('splash'));
    await setVis(page, 'hidden');
    ok(await till(page, 'build', v), 'заставка кончилась, свернули — обновилось');
    await page.evaluate(() => window.scrollTo(0, 300));
    await next('главная');
    await page.click('[data-a="sec"][data-id="box"]');
    await page.evaluate(() => window.scrollTo(0, 400));
    await next('раздел');
    // построение: прямая проведена, выбрана точка, рисунок повёрнут и увеличен
    await openTask(page, 'b3', 31);
    const m0 = await page.evaluate(() => { const c = window.__app.ui.cons, g = c.pts.map((p, i) => i).filter((i) => c.pts[i].kind === 'g'); for (const x of g) for (const y of g) if (x < y && c.common(x, y).length) return [x, y]; return null; });
    await tapPt(page, m0[0], true); await tapPt(page, m0[1], true);
    await page.waitForTimeout(1200);
    await next('построение с сообщением', async () => ok(await page.evaluate(() => window.__app.ui.cons.acts.length) === 1, 'прямая на месте'));
    await tapPt(page, m0[0], true);
    await page.click('.b3d'); await page.waitForTimeout(600);
    await page.click('.bzoom [data-z="1"]'); await page.waitForTimeout(4000); // подсказка про поворот погасла
    await next('выбрана точка, 3D, увеличено');
    await page.click('.b3d'); await page.waitForTimeout(600);
    await page.evaluate(() => { window.__app.ui.sel = []; });
    ok(await solveByTaps(page, true, 'после обновлений'), 'начатое задание решается дальше');
    await page.waitForTimeout(1200);
    const pr = await page.evaluate(() => JSON.stringify(window.__app.prog().t));
    await next('ответ дан', async () => ok(await page.evaluate(() => JSON.stringify(window.__app.prog().t)) === pr, 'ответ не засчитан дважды'));
    await page.click('[data-a="showsol"]'); await page.click('[data-a="snext"]'); await page.waitForTimeout(1200);
    await next('решение, шаг 2');
  });
  ownScreen('свой экран, остальное', false, async (page, next, release) => {
    await openTask(page, 'b11', 7);
    await page.evaluate(() => { window.__app.ui.esel = 1; refresh(); });
    await next('«Найдите ошибку», сторона выбрана');
    await page.evaluate(() => { window.__app.ui.lesson = 'trace'; window.__app.show('lesson'); });
    for (let i = 0; i < 2; i++) await page.click('[data-a="snext"]');
    await page.waitForTimeout(1200);
    await next('урок, шаг 2');
    await page.evaluate(() => window.__app.show('mix'));
    await page.click('[data-opt="lv"][data-v="3"]');
    await next('настройка тренировки');
    await page.click('[data-a="mixstart"]'); await stageReady(page);
    await next('задание тренировки');
    await page.click('[data-a="sol"]'); await page.click('[data-a="sol"]'); await page.waitForTimeout(300);
    await page.click('[data-a="next"]'); await stageReady(page);
    await next('середина тренировки');
    await page.evaluate(() => { const m = JSON.parse(localStorage.getItem('sec:mix')); m.items.forEach((x, i) => { x.r = ['ok', 'hint', 'bad'][i % 3]; }); m.k = m.items.length; localStorage.setItem('sec:mix', JSON.stringify(m)); window.__app.ui.mix = false; window.__app.show('mix'); });
    await next('итог тренировки');
    // окна
    await page.evaluate(() => { UI.mix = false; show('home'); });
    await page.click('#tSet');
    await page.click('[data-act="upd"]');
    await page.waitForFunction(() => document.getElementById('toast').classList.contains('on'));
    ok(await page.textContent('#toast') === 'Это последняя версия', '«проверить обновление»: последняя версия');
    await page.waitForFunction(() => !document.getElementById('toast').classList.contains('on'), null, { timeout: 6000 });
    await next('окно «Настройки»');
    await page.click('[data-page="code"]'); await next('«Настройки», «Личный код»');
    await page.click('#sheet [data-act="close"]'); await page.waitForTimeout(260); await page.click('#tMe'); await next('окно «Ученик»');
    for (const [field, v, way] of [['#inCloud', 'ABCD', []], ['#inRen', 'Имя', ['[data-act="rename"]']]]) {
      if (!await page.isVisible('#sheet:not(.out)')) await page.click('#tMe');
      for (const q of way) await page.click(q);
      await page.fill(field, v);
      await page.evaluate(() => document.activeElement.blur());
      const to = release();
      await check(page); await till(page, 'found', to); await vis(page, 'hidden');
      ok(await same(page) && await page.inputValue(field) === v, `открыто поле ${field} — не обновляется, введённое на месте`);
      await vis(page, 'visible');
      await page.click('#sheet [data-act="close"]');
      await setVis(page, 'hidden'); ok(await till(page, 'build', to), 'окно закрыли, свернули — обновилось');
      await page.waitForTimeout(300);
      await page.evaluate(() => { window.__same = true; });
    }
    // экран, которого новая версия не знает
    const r = await page.evaluate(() => {
      const out = [], v = window.__app.ui.view;
      for (const s of [null, 5, {}, { view: 'нет' }, { view: v, sheet: 'нет', st: {} }, { view: v, sheet: 'code' }, { view: 'task', seed: 1 }, { view: 'lesson', step: 99 }]) { try { window.appScreen.restore(s); const u = window.__app.ui, page = s && s.sheet === 'code'; out.push(u.view === v && (page ? !!u.sheet && u.sheet.data.page === 'code' : !u.sheet) ? 'mixnull' : 'не то: ' + JSON.stringify(s)); closeSheet(); } catch (e) { out.push(String(e)); } }
      window.__app.ui.type = 'b3'; window.__app.show('task', { seed: 31 });
      const seed = window.__app.ui.task.seed;
      for (const s of [{ view: 'task', seed, sel: [999], msg: 5, hl: 99, st: { yaw: 'x' } }, { view: 'task', seed, sel: 'x', st: { on: 1, yaw: 0, pitch: 0, zm: 99, pan: [1] } }]) { try { window.appScreen.restore(s); out.push(window.__app.ui.sel.length ? 'точка' : 'mixnull'); } catch (e) { out.push(String(e)); } }
      return out;
    });
    ok(r.every((x) => x === 'mixnull'), 'незнакомый экран пропускается ' + r.join(', '));
  });

  // ---------- у учеников стоит версия 8 с прежним самообновлением: она переходит на новую и ничего не теряет ----------
  job('обновление с версии 8', async (T) => {
    const oldPage = git('show', V8 + ':index.html'), oldSw = git('show', V8 + ':sw.js');
    if (!ok(oldPage && oldSw, `в истории есть коммит с версией 8 (${V8}); если нет — git fetch --unshallow`)) return;
    T.files.set('/', oldPage); T.files.set('/sw.js', oldSw);
    const d = SAVES[1]['данные'];
    const { ctx, page: p0 } = await open('обновление с версии 8', 393, 852, { sw: true, mobile: true, setup: false });
    await ctx.addInitScript((x) => { if (!localStorage.getItem('sec:prog')) for (const k in x) localStorage.setItem('sec:' + k, JSON.stringify(x[k])); }, d);
    let page = p0;
    await page.goto(T.url);
    await page.evaluate(() => navigator.serviceWorker.register('sw.js')); // версия 8 включала его сама только на https
    await controlled(page);
    await page.waitForFunction(() => caches.has('sec-v1'));
    await page.reload(); await stageReady(page);
    ok(await page.evaluate(() => window.__app.VERSION) === 8, 'сначала — версия 8');
    T.put('/', 2);
    await page.evaluate(() => window.__app.check()).catch(() => {});
    await page.waitForSelector('#updbar'); // идёт построение: версия 8 спрашивает
    await page.click('#updbar [data-upd="go"]');
    ok(await till(page, 'build', V(2)), 'версия 8 перешла на новую по своей кнопке «Обновить»');
    await controlled(page);
    for (let i = 0; i < 40 && (await caches_(page)).includes('sec-v1'); i++) await page.waitForTimeout(500); // браузер даёт прежнему sw.js доработать
    ok(eq(await caches_(page), ['app:/:' + V(2)]), 'копия версии 8 убрана, новая на месте: ' + (await caches_(page)).join(', '));
    ok(!/[?&]v=/.test(page.url()), 'адрес чистый');
    await stageReady(page);
    const same8 = () => page.evaluate((x) => { const p = window.__app.prog(), u = window.__app.ui; return JSON.stringify(p.t) === JSON.stringify(x.prog.t) && JSON.stringify(p.l) === JSON.stringify(x.prog.l) && u.task.seed === x.cur.seed && JSON.stringify(u.cons.acts) === JSON.stringify(x.cur.acts) && u.auto === false; }, d);
    ok(await same8(), 'прогресс, задание, построение и выбор «Подсказки» на месте');
    ok(await update(T, page, '/', 3) && await same8(), 'дальше обновляется уже в фоне, всё на месте');
    await page.close();
    T.down = true; await ctx.setOffline(true);
    page = await ctx.newPage(); watch(page, 'версия 8, без интернета');
    await page.goto(T.url);
    ok(await build(page) === V(3) && await same8(), 'без интернета открывается, всё на месте');
    await ctx.close();
  });

  // ---------- облако: два устройства одного ученика ----------
  job('облако', async ({ url }) => {
    const [CODE, CODE2, WRONG] = CODES, sync = SYNC ? null : fakeSync([CODE, CODE2]);
    let net = true, hang = false;
    const sent = [];
    const device = async (label, w, h, o) => {
      const { ctx, page } = await open(label, w, h, o);
      await ctx.unroute(SYNC_ANY);
      await ctx.route(SYNC_ANY, async (route) => {
        if (!net) { await route.abort(); return; }
        if (hang) { hang = false; return; } // запрос завис: ответа не будет
        const text = route.request().postData(), list = isList(route.request().url()); sent.push(text);
        let r;
        if (SYNC) { const x = await fetch(list ? SYNC.replace(/sync$/, 'accounts') : SYNC, { method: 'POST', body: text, headers: { Origin: 'https://example.test', 'Content-Type': 'text/plain' } }); r = { status: x.status, json: await x.json() }; } else r = sync.handle(text, list);
        await route.fulfill({ status: r.status, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: JSON.stringify(r.json) }).catch(() => {}); // страница могла закрыться
      });
      await page.goto(url);
      return page;
    };
    const home = (page) => page.evaluate(() => { window.__app.ui.mix = false; window.__app.show('home'); });
    const solve = async (page, type, k) => { // без подсказки, нажатиями
      await page.evaluate(() => { window.__app.ui.auto = false; });
      for (let i = 0; i < k; i++) { await openTask(page, type, 11 + i); await solveByTaps(page, false, `облако ${type}`); }
      await home(page);
    };
    const n = (page) => page.evaluate(() => Object.values(window.__app.prog().t).reduce((a, r) => a + r.n, 0));
    // код вводят в окне «Ученик», аккаунт — «Самостоятельно»
    const connect = async (page, code, acc = 3) => {
      if (!await page.isVisible('#sheet:not(.out)')) await page.click('#tMe');
      const idle = () => page.waitForFunction(() => !window.__app.ui.linking && !window.__app.waiting(), null, { timeout: 25000 });
      await page.fill('#inCloud', code); await page.press('#inCloud', 'Enter'); await idle();
      if (await page.isVisible(`#sheet .btn.acc[data-acc="${acc}"]`)) { await page.click(`#sheet .btn.acc[data-acc="${acc}"]`); await idle(); }
      if (await page.isVisible('[data-act="accgo"]')) { await page.click('[data-act="accgo"]'); await idle(); }
    };
    const err = (page) => page.textContent('#sheet .fb.no', { timeout: 1000 }).catch(() => '');
    const close = async (page) => { if (await page.isVisible('#sheet:not(.out)')) { await page.click('#sheet [data-act="close"]'); await page.waitForTimeout(260); } };
    const now = (page) => page.evaluate(() => window.__app.sync());
    const saved = (page) => page.waitForFunction(() => { const c = window.__app.prog().cloud; return c && !c.dirty && !c.err; }, null, { timeout: 15000 }).then(() => true, () => false);
    const [a, b] = await Promise.all([device('облако 1', 393, 852, { mobile: true }), device('облако 2', 834, 1194, { colorScheme: 'dark' })]);
    const shot = async (page, name) => {
      await page.evaluate(() => { const c = document.getElementById('cloud'); if (c) c.scrollIntoView({ block: 'center' }); });
      await layoutOk(page, 'облако ' + name, page.viewportSize().width);
      await page.screenshot({ path: path.join(WORK, `cloud-${name}.png`) });
    };
    await solve(a, 't1', 2); await a.evaluate(() => lessonDone('trace'));
    await setVis(a, 'hidden'); await setVis(a, 'visible');
    ok(sent.length === 0, 'без личного кода на сервер ничего не уходит');
    await a.click('#tMe'); await shot(a, 'нет');
    await connect(a, 'ABC'); ok(/8 букв и цифр/.test(await err(a)), 'короткий код — понятная ошибка');
    ok(await a.evaluate(() => window.__app.busy()), 'открыто поле кода — обновление ждёт');
    await connect(a, WRONG); ok(/Такого личного кода нет/.test(await err(a)), 'неизвестный код — понятная ошибка');
    ok((await a.inputValue('#inCloud')).replace('-', '') === WRONG, 'введённое на месте'); await shot(a, 'ошибка');
    net = false; await connect(a, CODE); ok(/Нет связи/.test(await err(a)) && await a.evaluate(() => !window.__app.prog().cloud), 'нет связи — код не сохранён'); net = true;
    hang = true;
    await connect(a, ' ' + CODE.toLowerCase().replace(/(.{4})/, '$1-') + ' ');
    ok(await a.evaluate((c) => window.__app.prog().cloud && window.__app.prog().cloud.code === c && window.__app.prog().cloud.acc === 3, CODE) && await n(a) === 2, 'код принят со второй попытки (первый запрос завис), прогресс на месте');
    if (!await a.isVisible('#sheet:not(.out)')) await a.click('#tMe'); await shot(a, 'подключено'); await close(a);
    await a.click('#tSet'); await a.click('[data-page="code"]'); await a.click('[data-act="codeshow"]'); await shot(a, 'код');
    ok((await a.textContent('#sheet')).replace('-', '').includes(CODE), 'код можно посмотреть'); await close(a);

    await solve(b, 't2', 1); await connect(b, CODE); if (!await b.isVisible('#sheet:not(.out)')) await b.click('#tMe'); await shot(b, 'ipad'); await close(b);
    ok(await b.evaluate(() => window.__app.prog().t.t1.n === 2 && window.__app.prog().l.trace === 1), 'на втором устройстве видны задания и урок с первого');
    await solve(b, 't1', 1);
    ok(await b.evaluate(() => window.__app.prog().t.t1.m === 1), 'серия продолжилась: 2 + 1 = тип освоен');
    await setVis(b, 'hidden'); ok(await saved(b), 'свернули — прогресс отправлен'); await setVis(b, 'visible');
    await setVis(a, 'hidden'); await setVis(a, 'visible');
    await a.waitForFunction(() => /освоено 1 из/.test(document.querySelector('.tile[data-id="tet"]').textContent), null, { timeout: 8000 }).catch(() => {});
    ok(/освоено 1 из/.test(await a.textContent('.tile[data-id="tet"]')), 'вернулись на первое — главная показывает освоенный тип');
    // без связи
    net = false;
    await solve(a, 't3', 2); const was = await n(a);
    await now(a); await a.click('#tMe');
    await a.waitForFunction(() => !!window.__app.prog().cloud.err, null, { timeout: 25000 });
    ok(await n(a) === was && /будет интернет/.test(await a.textContent('#cloud')), 'без связи прогресс на устройстве, об этом сказано: ' + await a.textContent('#cloud')); await shot(a, 'без-связи');
    await a.reload(); ok(await n(a) === was, 'перезагрузка без связи — прогресс на месте');
    net = true; await a.evaluate(() => window.dispatchEvent(new Event('online')));
    ok(await saved(a), 'связь появилась — отправилось само');
    await now(b);
    await b.waitForFunction((k) => Object.values(window.__app.prog().t).reduce((s, r) => s + r.n, 0) === k, was, { timeout: 8000 }).catch(() => {});
    ok(await n(b) === was, `итог на устройствах один: ${was} (${await n(b)})`);
    // задание под пальцами не меняется, когда приходит ответ
    await openTask(a, 't4', 11);
    const pic = () => a.evaluate(() => document.getElementById('app').innerHTML), q = await pic();
    const k0 = sent.length; await a.evaluate(() => window.dispatchEvent(new Event('online'))); await a.waitForTimeout(700);
    ok(sent.length > k0 && await pic() === q, 'ответ сервера не трогает открытое задание'); await home(a);
    // код прогресса в подключённое приложение
    const paste = async (page, code) => { await close(page); await page.click('#tSet'); await page.click('[data-page="move"]'); await page.click('[data-act="paste"]'); await page.fill('#inCode', code); await page.click('[data-act="readcode"]'); await page.click('[data-act="merge"]'); await close(page); };
    await paste(b, await a.evaluate(() => packProfile(window.__app.me()))); ok(await n(b) === was, 'код с тем же прогрессом ничего не меняет');
    await paste(b, await b.evaluate(() => packProfile({ t: { t1: { n: 3, ok: 3, st: 3, m: 1, ts: Date.now() }, q1: { n: 2, ok: 2, st: 2, m: 0, ts: Date.now() } }, l: {}, cloud: { acc: 3 } })));
    ok(await saved(b) && await n(b) === was + 2, `загрузили код при подключённом облаке — прибавилось только новое (${await n(b)})`);
    await setVis(a, 'hidden'); await setVis(a, 'visible'); await a.waitForTimeout(700);
    ok(await n(a) === was + 2, 'и дошло до первого устройства');
    // отключение — с вопросом
    await a.click('#tSet'); await a.click('[data-page="code"]'); await a.click('[data-act="codeoffask"]');
    ok(await a.evaluate(() => !!window.__app.prog().cloud), '«Отключить код» — сначала вопрос'); await a.click('[data-act="codeoff"]');
    ok(await a.evaluate(() => !window.__app.prog().cloud) && await n(a) === was + 2, 'отключили — прогресс остался'); await close(a);
    const k = sent.length; await solve(a, 't5', 1); await setVis(a, 'hidden'); await a.waitForTimeout(300); await setVis(a, 'visible');
    ok(sent.length === k, 'после отключения ничего не уходит');
    await connect(a, CODE); ok(await n(a) === was + 3, `подключили снова — не удвоилось (${await n(a)})`);
    await a.context().close(); await b.context().close();
  });
  if (!SYNC) require('./check-accounts')({ job, ok, open, layoutOk, setVis, git, WORK, CODES, SYNC_ANY, V11 });

  // ---------- заставка: каждая сцена помещается, стоит по центру, подписи читаются ----------
  const spFit = async (page, L, w, h) => {
    const r = await page.evaluate(() => {
      const sp = document.getElementById('splash');
      if (!sp) return null;
      const boxes = [...sp.querySelectorAll('#spEx *, .sp-title, .sp-sub, .sp-bar')].map((e) => e.getBoundingClientRect()).filter((b) => b.width || b.height);
      const labs = [...sp.querySelectorAll('#spEx text')].map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, e.textContent]; });
      let over = '';
      for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
        const a = labs[i], b = labs[j];
        if (Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1) over += a[4] + '/' + b[4] + ' ';
      }
      const all = sp.getBoundingClientRect();
      const ex = document.getElementById('spEx').getBoundingClientRect(), t = document.getElementById('spTitle'), sub = getComputedStyle(document.getElementById('spSub'));
      return { x0: Math.min(...boxes.map((b) => b.left)), x1: Math.max(...boxes.map((b) => b.right)), y0: Math.min(...boxes.map((b) => b.top)), y1: Math.max(...boxes.map((b) => b.bottom)),
        bg: [all.top, all.bottom, all.left, all.right], over, n: document.querySelectorAll('#spEx line, #spEx path').length,
        exH: ex.height, exW: ex.width, oneLine: [t, document.getElementById('spSub')].every((e) => e.getBoundingClientRect().height < parseFloat(getComputedStyle(e).fontSize) * 1.6),
        subFs: parseFloat(sub.fontSize), subCol: sub.color };
    });
    ok(r && r.n > 10, `${L}: рисунок построен`);
    if (!r) return;
    ok(r.x0 >= 0 && r.x1 <= w && r.y0 >= 0 && r.y1 <= h, `${L}: заставка помещается (${Math.round(r.x0)}…${Math.round(r.x1)} × ${Math.round(r.y0)}…${Math.round(r.y1)})`);
    ok(r.bg[0] <= 0 && r.bg[1] >= h && r.bg[2] <= 0 && r.bg[3] >= w, `${L}: фон заставки — на весь экран`);
    ok(!r.over, `${L}: подписи не налезают друг на друга ${r.over}`);
    const mid = (r.y0 + r.y1) / 2;
    ok(Math.abs(mid - h / 2) < h * 0.06, `${L}: заставка по центру экрана по вертикали (середина ${Math.round(mid)} из ${h})`);
    ok(r.exH >= Math.min(h * 0.36, w * 0.62) || r.exW >= w * 0.6, `${L}: рисунок крупный (${Math.round(r.exW)}×${Math.round(r.exH)})`);
    ok(r.oneLine, `${L}: название и подпись — каждая в одну строку`);
    ok(r.subFs >= 13, `${L}: подпись не мельче 13 px (${r.subFs})`);
    const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
    const bgL = lum(await page.evaluate(() => getComputedStyle(document.getElementById('splash')).backgroundColor)), fgL = lum(r.subCol);
    const cr = (Math.max(bgL, fgL) + 0.05) / (Math.min(bgL, fgL) + 0.05);
    ok(cr >= 4.5, `${L}: подпись не бледная (контраст ${cr.toFixed(1)})`);
  };
  const toEnd = (page) => page.evaluate(() => document.getAnimations().forEach((a) => { const t = a.effect && a.effect.target; if (t && t.closest && t.closest('#splash') && a.effect.getComputedTiming().iterations !== Infinity) a.finish(); }));
  for (const [name, w, h, touch] of [['iphone15', 393, 852, true], ['ipadpro11', 834, 1194, true], ['ipadpro11-land', 1194, 834, true], ['iphone15-land', 852, 393, true], ['small', 360, 640, true], ['mac', 1440, 900, false]]) {
    for (const dark of [false, true]) {
      if (dark && !['iphone15', 'ipadpro11'].includes(name)) continue;
      const L = `заставка ${name}${dark ? ' тёмная' : ''}`;
      job(L, async ({ url }) => {
        const { ctx, page } = await open(L, w, h, { splash: true, mobile: touch, colorScheme: dark ? 'dark' : 'light' });
        for (let k = 1; k <= SCENES; k++) {
          await page.goto(url + '?scene=' + k);
          await page.waitForSelector('#spEx line', { state: 'attached' });
          ok(await page.evaluate(() => getComputedStyle(document.getElementById('splash')).opacity === '1'), `${L}, сцена ${k}: заставка видна`);
          await toEnd(page);
          await page.waitForTimeout(30);
          await spFit(page, `${L}, сцена ${k}`, w, h);
          if (name === 'iphone15' || name === 'ipadpro11') await page.screenshot({ path: path.join(WORK, `splash-${name}${dark ? '-dark' : ''}-${k}.png`) });
        }
        await ctx.close();
      });
    }
  }
  // построение по времени, поворот: каждая сцена в настоящем времени до 9,9 секунды — рисунок всё время внутри экрана, «с ребра» — одной линией
  const spinScenes = QUICK ? [1, 4, 8] : Array.from({ length: SCENES }, (x, i) => i + 1);
  for (let i = 0; i < spinScenes.length; i += 3) {
    const part = spinScenes.slice(i, i + 3);
    job(`заставка поворот ${part.join(', ')}`, async ({ url }) => {
      await Promise.all(part.map(async (k) => {
        const [name, w, h] = k % 3 === 2 ? ['ipadpro11', 834, 1194] : ['iphone15', 393, 852];
        const { ctx, page } = await open('заставка поворот', w, h, { splash: true, mobile: true, colorScheme: k % 2 ? 'light' : 'dark' });
        await page.addInitScript(() => { // замер в самой странице — на каждом кадре
          const L = window.__sp = { fr: 0, out: 0, seen: {}, flat: Infinity, first: null };
          const tick = () => {
            const s = document.getElementById('spEx'), t = s && s.dataset.turn;
            if (t) {
              if (L.first === null) L.first = performance.now();
              L.seen[t] = 1; L.fr++;
              const poly = s.querySelector('g:last-of-type polygon.fill');
              if (poly) {
                const q = poly.getAttribute('points').split(' ').map((x) => x.split(',').map(Number));
                let a = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; });
                L.flat = Math.min(L.flat, Math.abs(a) / 2);
              }
              for (const e of s.querySelectorAll('g:last-of-type line')) { const b = e.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > document.getElementById('spTitle').getBoundingClientRect().top + 2) L.out++; }
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
        await page.goto(url + '?scene=' + k);
        const upto = async (t) => page.waitForTimeout(Math.max(0, t * 1000 - await page.evaluate(() => performance.now())));
        for (const t of [4, 7.35, 8.93, 9.8]) { await upto(t); await page.screenshot({ path: path.join(WORK, `spin-${k}-${name}-${t}.png`) }); }
        await page.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 6000 }).catch(() => {});
        const r = await page.evaluate(() => window.__sp);
        ok(r.seen.to && r.seen.edge && r.seen.open, `сцена ${k}: фигура повернулась (${Object.keys(r.seen).join(' ')}, кадров ${r.fr})`);
        ok(r.first > 7400 && r.first < 9000, `сцена ${k}: поворот — после готового сечения (${Math.round(r.first)} мс)`);
        ok(r.flat < 60, `сцена ${k}: сечение «с ребра» — в одну линию (${r.flat.toFixed(1)})`);
        ok(r.out === 0, `сцена ${k}: при повороте рисунок не выходит за экран и не задевает название`);
        await ctx.close();
      }));
    }, true);
  }
  // держится 10 секунд, потом уходит; под ней уже загружен первый экран
  job('заставка время', async ({ url }) => {
    await Promise.all([1, 4].map(async (k) => {
      const { ctx, page } = await open('заставка время', 393, 852, { splash: true });
      await page.goto(url + '?scene=' + k);
      ok(await page.isVisible('.tiles'), `сцена ${k}: главный экран загружается под заставкой`);
      await page.waitForTimeout(Math.max(0, 9500 - await page.evaluate(() => performance.now())));
      ok(await page.evaluate(() => !window.__app.splashGone() && !!document.getElementById('splash')), `сцена ${k}: заставка держится 10 с`);
      await page.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 4000 }).catch(() => {});
      ok(await page.evaluate(() => window.__app.splashGone() && !document.getElementById('splash')), `сцена ${k}: после 10 с заставка исчезла`);
      await page.click('[data-a="sec"][data-id="tet"]');
      ok(await page.isVisible('[data-id="t1"]'), `сцена ${k}: после заставки приложение работает`);
      await ctx.close();
    }));
  }, true);
  // пропуск касанием: до 5-й секунды касание ничего не делает, потом — «Коснитесь, чтобы начать» и касание сразу открывает приложение
  job('заставка касание', async ({ url }) => {
    await Promise.all([['iphone15', 393, 852], ['ipadpro11', 834, 1194]].map(async ([name, w, h]) => {
      const { ctx, page } = await open('заставка касание', w, h, { splash: true, mobile: true });
      await page.goto(url + '?scene=4');
      await page.waitForSelector('#spEx line', { state: 'attached' });
      await page.waitForTimeout(1500);
      const tapOp = () => page.evaluate(() => +getComputedStyle(document.getElementById('spTap')).opacity);
      ok(await tapOp() === 0, `${name}: «Коснитесь» в начале не видно`);
      await page.mouse.click(w / 2, h / 2);
      await page.waitForTimeout(300);
      ok(await page.evaluate(() => !window.__app.splashGone() && !!document.getElementById('splash')), `${name}: касание до 5-й секунды ничего не делает`);
      await page.waitForFunction(() => document.getElementById('splash').classList.contains('cantap'), null, { timeout: 6000 }).catch(() => {});
      const at = await page.evaluate(() => performance.now());
      ok(at >= 5000 && at < 6500, `${name}: «Коснитесь, чтобы начать» — с 5-й секунды (${Math.round(at)} мс)`);
      await page.waitForTimeout(900);
      ok(await tapOp() > 0.95, `${name}: надпись «Коснитесь, чтобы начать» видна`);
      await page.screenshot({ path: path.join(WORK, `splash-${name}-tap.png`) });
      await page.mouse.click(w / 2, h / 2);
      await page.waitForTimeout(700);
      ok(await page.evaluate(() => window.__app.splashGone() && !document.getElementById('splash')), `${name}: касание открывает приложение`);
      ok(await page.isVisible('.tiles'), `${name}: после касания — главный экран`);
      await ctx.close();
    }));
  }, true);
  job('заставка сцены по очереди', async ({ url }) => {
    const { ctx, page } = await open('заставка сцены', 393, 852, { splash: true });
    const seen = [];
    for (let i = 0; i < 14; i++) {
      await page.goto(url);
      await page.waitForSelector('#spEx line', { state: 'attached' });
      seen.push(await page.$eval('#spEx', (e) => e.dataset.scene));
    }
    ok(seen.every((s, i) => i === 0 || s !== seen[i - 1]), 'сцена не повторяется два раза подряд: ' + seen.join(' '));
    ok(new Set(seen).size >= 3, 'сцены меняются');
    await ctx.close();
    // «уменьшение движения»: сразу последний кадр, ничего не движется
    const b = await open('заставка без движения', 393, 852, { splash: true, reducedMotion: 'reduce' });
    await b.page.goto(url + '?scene=4');
    await b.page.waitForSelector('#spEx line', { state: 'attached' });
    await b.page.waitForTimeout(300);
    const r = await b.page.evaluate(() => ({
      run: document.getAnimations().filter((a) => { const t = a.effect && a.effect.target; return t && t.closest && t.closest('#splash') && a.playState === 'running'; }).length,
      title: getComputedStyle(document.getElementById('spTitle')).opacity,
      lines: [...document.querySelectorAll('#spEx path, #spEx line, #spEx polygon')].every((e) => getComputedStyle(e).opacity !== '0' && !e.style.strokeDasharray),
    }));
    ok(r.run === 0, '«уменьшение движения»: анимаций нет');
    ok(r.title === '1' && r.lines, '«уменьшение движения»: сразу последний кадр (всё построение, название)');
    await b.page.waitForTimeout(8500);
    ok(await b.page.evaluate(() => { const s = document.getElementById('spEx'); return !s || !s.dataset.turn; }), '«уменьшение движения»: фигура не поворачивается');
    await b.page.screenshot({ path: path.join(WORK, 'splash-reduce.png') });
    await b.ctx.close();
  });

  // ---------- языки: всё, что видно на экране, по-русски — буква в букву как в версии 10 ----------
  job('языки: тексты как в версии 10', async (T) => {
    const old = git('show', V10 + ':index.html');
    if (!ok(old, `в истории есть коммит с версией 10 (${V10}); если нет — git fetch --unshallow`)) return;
    T.files.set('/v10/', old);
    const [a, b] = await Promise.all(['v10/', ''].map(async (dir) => {
      const { ctx, page } = await open('тексты ' + (dir || 'сейчас'), 393, 852, { mobile: true, reducedMotion: 'reduce' });
      await page.goto(T.url + dir); await page.evaluate(WALK);
      const r = await page.evaluate(() => window.__walk(true));
      await ctx.close();
      return r;
    }));
    const norm = (x) => (x || '').replace(/SEC1\.[\w.-]{20,}/g, 'КОД').replace(/Версия \d+/g, 'Версия N');
    const diff = Object.keys(a).filter((k) => norm(a[k]) !== norm(b[k]));
    ok(Object.keys(a).length > 1500, `экранов и сообщений для сравнения: ${Object.keys(a).length}`);
    const at = (x, y) => { let i = 0; while (i < x.length && x[i] === y[i]) i++; return `«${x.slice(Math.max(0, i - 40), i + 80)}» → «${y.slice(Math.max(0, i - 40), i + 80)}»`; };
    ok(!diff.length, 'русский — каждая буква как в версии 10' + (diff.length ? ` — ${diff.length}: ` + diff.slice(0, 8).map((k) => k + ' ' + at(norm(a[k]), norm(b[k]))).join('\n      ') : ''));
  });

  // ---------- 49 пар языков: все типы заданий, все уроки, все окна ----------
  for (const ui of LANGS) job('языки: 49 пар, интерфейс ' + ui, async ({ url }) => {
    const { ctx, page } = await open('пары ' + ui, 393, 852, { mobile: true, reducedMotion: 'reduce' });
    await page.goto(url); await page.evaluate(WALK);
    const bad = [];
    let n = 0;
    for (const task of LANGS) {
      const r = await page.evaluate(([ui, task]) => {
        LANG.ui = ui; LANG.task = task; drawLang();
        const out = [], NAMES = /Русский|中文/g;
        const tl = [];
        window.__onSnap = (k) => document.querySelectorAll('.ct, .cg, .ldemo-h span').forEach((e) => { if (e.lang !== L10N.html(task)) tl.push(k + ': язык условия ' + e.lang); });
        const o = window.__walk(false); window.__onSnap = null;
        for (const k in o) {
          const t = o[k].replace(NAMES, '');
          if (/[{}]|undefined|NaN|\bnull\b|\[object|\[\w{4,}\]/.test(t)) out.push(k + ': дыра ' + t.match(/.{0,30}([{}]|undefined|NaN|\bnull\b|\[object|\[\w{4,}\]).{0,30}/)[0]);
          if (ui !== 'ru' && task !== 'ru' && /[а-яё]/i.test(t)) out.push(k + ': кириллица «' + t.match(/.{0,20}[а-яё]+.{0,20}/i)[0] + '»');
          if (ui !== 'zh' && task !== 'zh' && /[\u3400-\u9fff]/.test(t)) out.push(k + ': иероглифы');
        }
        return { n: Object.keys(o).length, out: out.concat(tl), html: document.documentElement.lang, title: document.title === L10N.word(ui, 'appName') };
      }, [ui, task]);
      n += r.n;
      r.out.forEach((x) => bad.push(`${ui}/${task} ${x}`));
      if (r.html !== (HTML[ui] || ui) || !r.title) bad.push(`${ui}: язык страницы ${r.html} или её название`);
    }
    ok(!bad.length, `интерфейс ${ui}, 7 языков заданий: ${n} экранов без дыр и чужих букв` + (bad.length ? ` — ${bad.length}: ` + bad.slice(0, 8).join('\n      ') : ''));
    const miss = await page.evaluate(() => L10N.missing);
    ok(!miss.length, `интерфейс ${ui}: ни одна фраза не потерялась ${miss.join(', ')}`);
    await ctx.close();
  });

  // ---------- вид на всех языках: ничего не вылезает и не обрезано ----------
  for (const [w, h, dark] of QUICK ? [[320, 568]] : [[320, 568], [360, 640, true], [393, 852], [852, 393], [834, 1194, true]]) for (const id of LANGS) {
    if (id === 'ru' && w > 360) continue; // по-русски эти размеры проверяет «вид»
    job(`языки: вид ${w}×${h} ${id}`, async ({ url }) => {
      const { ctx, page } = await open(`вид ${w} ${id}`, w, h, { mobile: true, reducedMotion: 'reduce', colorScheme: dark ? 'dark' : 'light', setup: [id, id] });
      await page.goto(url); await page.evaluate(WALK);
      const r = await page.evaluate((full) => {
        const out = [];
        window.__onSnap = (k) => {
          const say = (t) => out.push(k + ': ' + t), W = window.innerWidth;
          if (document.documentElement.scrollWidth > W) say('прокрутка вбок ' + document.documentElement.scrollWidth);
          const sheet = document.querySelector('#sheet');
          if (!sheet.hidden && sheet.scrollWidth > sheet.clientWidth) say('окно вбок ' + sheet.scrollWidth);
          for (const el of document.querySelectorAll(sheet.hidden ? '#app *' : '#sheet *')) {
            if (el.closest('svg') || !el.getClientRects().length) continue;
            const q = el.getBoundingClientRect(), t = el.textContent.trim().slice(0, 40);
            if (q.right > W + 1 || q.left < -1) say('за краем «' + t + '»');
            else if (el.matches('.btn, .seg button, .abtn, .abtn span, .chips button, .row .rn, .row .rs, .card .cn, .card .cs, .wcard .wt, .wcard b, .wcard span, .tt, .ts, .bt, .lang, .pill, .bar h1, .sh-head h2, .stat span, .stat b') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') say('не помещается «' + t + '» ' + el.scrollWidth + '>' + el.clientWidth);
          }
          const h1 = document.querySelector('.bar.home h1'); // название на главной — в одну строку и не под кнопками
          if (h1 && sheet.hidden) { const g = document.createRange(); g.selectNodeContents(h1); const q = g.getBoundingClientRect(), b = document.querySelector('.bar.home button').getBoundingClientRect(); if (q.right > b.left || q.height > 50) say('название задевает кнопки ' + Math.round(q.right) + '>' + Math.round(b.left)); }
          const tk = document.getElementById('task');
          // на самом маленьком экране длинное объяснение прокручивается (по-русски в версии 10 — до 156 px); на остальных помещается всё (по-русски на 360×640 — с точностью до 4 px, так и было)
          if (tk && document.documentElement.scrollHeight > window.innerHeight + (W === 320 ? 160 : 4)) say('задание не помещается по высоте ' + (document.documentElement.scrollHeight - window.innerHeight));
          const sg = tk && document.querySelector('#stg');
          if (sg && sg.clientHeight < 150) say('рисунок сжат ' + sg.clientHeight);
        };
        window.__walk(full); window.__onSnap = null;
        return [...new Set(out)];
      }, w === 320);
      ok(!r.length, `${w}×${h} ${id}: всё помещается` + (r.length ? ` — ${r.length}: ` + r.sort((a, b) => (+(/высоте (\d+)/.exec(b) || [0, 999])[1]) - (+(/высоте (\d+)/.exec(a) || [0, 999])[1])).slice(0, 10).join('\n      ') : ''));
      const shot = async (k, js) => { await page.evaluate(js); await page.waitForTimeout(80); await page.screenshot({ path: path.join(WORK, `lang-${w}-${id}-${k}.png`) }); };
      await shot('home', "show('home')");
      await shot('sec', "UI.sec = 'oth'; show('sec')");
      await shot('task', "UI.type = 'o2'; show('task', { seed: 5 }); document.querySelector('[data-a=step1]').click()");
      await shot('sol', "UI.state = 'sol'; UI.step = 2; UI.why = { k: 'yExtra', p: { p: 'K' } }; refresh()");
      await shot('lesson', "UI.lesson = 'trace'; show('lesson')");
      await shot('set', "setPage('')"); await shot('me', "openSheet('me')");
      ok(await page.evaluate(() => { const i = document.getElementById('inCloud'); i.value = 'WXMW-2345'; return i.scrollWidth <= i.clientWidth; }), `${w}×${h} ${id}: личный код виден целиком`);
      await ctx.close();
    });
  }

  // ---------- первый запуск ----------
  job('языки: первый запуск', async ({ url }) => {
    const cases = [['ru-RU', 'ru'], ['en-AU', 'en-GB'], ['en-US', 'en-US'], ['de-DE', 'de'], ['fr-FR', 'fr'], ['es-ES', 'es'], ['zh-CN', 'zh'], ['id-ID', 'en-GB']];
    for (const [locale, id] of cases) {
      const { ctx, page } = await open('первый запуск', 393, 852, { mobile: true, setup: false, locale, reducedMotion: 'reduce' });
      await page.goto(url);
const step = () => page.evaluate(() => { const e = document.querySelector('.start'); return e ? e.dataset.step : 'app'; }), h1 = () => page.textContent('#app h1');
      ok(await page.evaluate((x) => LANG.ui === x && LANG.task === x && LANG.first && document.querySelector('#app h1').textContent === L10N.dict[x].pickLang, id) && await step() === 'lang', `${locale}: сначала выбор языков, на языке ${id}`);
      ok(await page.evaluate(() => window.__app.busy()), `${locale}: на первом запуске обновление ждёт`);
      await page.keyboard.press('Escape');
      ok(await step() === 'lang', `${locale}: Escape его не закрывает`);
      await layoutOk(page, `${locale}: выбор языков`, 393); await page.screenshot({ path: path.join(WORK, `first-${id}-1.png`) });
      if (id === 'de') {
        await page.reload();
        ok(await step() === 'lang', 'закрыли до «Дальше» — выбор языков снова');
        await page.click('.lang[data-which="ui"][data-lang="fr"]');
        ok(await page.evaluate(() => LANG.ui === 'fr' && LANG.task === 'de' && document.querySelector('#app h1').textContent === L10N.dict.fr.pickLang && document.title === L10N.dict.fr.appName), 'язык интерфейса сменился сразу, язык заданий прежний');
      }
      await page.click('[data-act="langnext"]');
      ok(await step() === 'install' && await h1() === await page.evaluate(() => U('instTitle')), `${locale}: потом установка`);
      await layoutOk(page, `${locale}: установка`, 393); await page.screenshot({ path: path.join(WORK, `first-${id}-2.png`) });
      if (id === 'fr') { await page.reload(); ok(await step() === 'install', 'закрыли на установке — продолжили с неё'); }
      await page.click('[data-act="installnext"]');
      ok(await step() === 'code' && await page.textContent('.entry h3') === await page.evaluate(() => U('enCodeTitle')), `${locale}: потом личный код`);
      await layoutOk(page, `${locale}: личный код`, 393); await page.screenshot({ path: path.join(WORK, `first-${id}-3.png`) });
      await page.click('[data-act="nocode"]'); ok(await step() === 'name', `${locale}: кода нет — сразу имя`);
      await page.fill('#inName', 'Anna'); await page.click('[data-act="start"]');
      ok(await page.isVisible('.tiles'), `${locale}: потом главный экран`);
      ok(eq(await page.evaluate(() => ['setup', 'langUi', 'langTask'].map((k) => JSON.parse(localStorage.getItem('sec:' + k)))), ['done', id === 'de' ? 'fr' : id, id]), `${locale}: выбор запомнен`);
      await page.reload();
      ok(await page.evaluate(() => !LANG.first && document.getElementById('sheet').hidden) && await step() === 'app', `${locale}: второй раз экранов первого запуска нет`);
      await ctx.close();
    }
  });

  // ---------- смена языка посреди задания и урока ----------
  job('языки: смена посреди дела', async ({ url }) => {
    const { ctx, page } = await open('смена языка', 393, 852, { mobile: true });
    await page.goto(url);
    const state = () => page.evaluate(() => JSON.stringify([UI.view, UI.type, UI.task && UI.task.seed, UI.cons && UI.cons.acts, UI.pick, UI.sel, UI.mode, UI.state, UI.step, UI.hu, UI.lesson, prog().t, prog().l, stage && Object.assign(stage.viewState(), { W: 0, H: 0 }), UI.mix]));
    const change = async (ui, task, what) => {
      const was = await state(), y = await page.evaluate(() => window.scrollY);
      await page.click('#tSet');
      await page.click(`.lang[data-which="ui"][data-lang="${ui}"]`); await page.click(`.lang[data-which="task"][data-lang="${task}"]`);
      ok(await page.evaluate(([u, t]) => LANG.ui === u && LANG.task === t && document.querySelector('#sheet h2').textContent === L10N.dict[u].settings && document.activeElement.dataset.lang === t, [ui, task]), `${what} → ${ui}/${task}: окно настроек сменило язык сразу`);
      await page.click('#sheet .sh-x'); await page.waitForTimeout(260);
      const now = await state();
      ok(now === was, `${what} → ${ui}/${task}: всё на месте` + (now === was ? '' : `\n      ${was}\n      ${now}`));
      ok(Math.abs(await page.evaluate(() => window.scrollY) - y) < 2, `${what} → ${ui}/${task}: прокрутка та же`);
    };
    const said = (what) => page.evaluate(() => {
      const e = document.querySelector('.ct'); return e ? e.textContent === taskText(UI.task) && e.lang === L10N.html(LANG.task) : document.querySelector('.lh').textContent === lessonTitle(LESSONS.find((l) => l.id === UI.lesson));
    }).then((r) => ok(r, what + ': текст — на выбранном языке'));
    await openTask(page, 'b4', 5);
    await page.click('[data-a="step1"]');
    await change('de', 'fr', 'построение'); await said('построение');
    ok(await page.evaluate(() => { const m = document.querySelector('#pnl .msg').textContent; return m.length > 30 && !/[а-яё]/i.test(m); }), 'сообщение «Одного шага» перевелось');
    await page.click('.zbtn, [data-v3d], .v3d', { timeout: 500 }).catch(() => {});
    await change('zh', 'es', 'повёрнутый рисунок');
    ok(await solveByTaps(page, true, 'задание после смены языка'), 'задание решается дальше');
    await change('en-US', 'de', 'верный ответ');
    await openTask(page, 't4', 5);
    await page.evaluate(() => { UI.pick = [0, 1, 2]; doCheck(); UI.step = 2; refresh(); });
    await change('fr', 'zh', 'решение');
    ok(await page.evaluate(() => document.querySelector('#pnl').textContent.includes(UI.task.steps[2].text) && document.querySelector('.why').textContent.includes(U(UI.why.k, UI.why.p))), 'шаг решения и причина — на новом языке');
    await openTask(page, 'x1', 5);
    await page.evaluate(() => { UI.esel = UI.task.err.bad[0]; refresh(); });
    await change('es', 'en-GB', '«Найдите ошибку»');
    await page.evaluate(() => { UI.lesson = 'trace'; show('lesson'); UI.step = 2; lessonSteps(); stage.draw(); scrollTo(0, 150); });
    await change('de', 'de', 'урок'); await said('урок'); await change('ru', 'zh', 'урок');
    await page.evaluate(() => { mixStart(['t1', 'b2', 'x1', 'q1', 'h1']); });
    await change('en-GB', 'ru', 'тренировка');
    await page.reload();
    ok(await page.evaluate(() => LANG.ui === 'en-GB' && LANG.task === 'ru' && document.title === L10N.dict['en-GB'].appName), 'после перезапуска языки те же');
    // прямая без второй точки названа словами: в сообщении она стоит второй и не удваивает слово «прямая»
    const th = await page.evaluate(() => {
      const out = [];
      UI.type = 'b10'; UI.sec = 'box'; UI.auto = false; show('task', { seed: 1 });
      for (let k = 0; k < 4; k++) { const st = nextStep(UI.task, UI.cons); if (!st || st.done) break; UI.cons.step(st); }
      const L = UI.cons.lines, i = L.findIndex((l) => l.ref);
      for (const id of L10N.ids) { LANG.ui = id; for (let j = 0; i >= 0 && j < L.length; j++) if (!L[j].ref) { const was = L[i].pts; L[i].pts = [L[i].a]; setMsg(null); onCross(i, j); if (UI.msg && UI.msg.cls === 'err') out.push(id + ' ' + msgText(UI.msg)); L[i].pts = was; if (out.length && out[out.length - 1].startsWith(id)) break; } }
      return out;
    });
    ok(th.length === 7 && /^ru Прямые через/.test(th[0]) && /^en-GB \S+ and the line through \S+ parallel to/.test(th[1]), 'прямая, названная словами, в сообщении на 7 языках: ' + th.join(' | '));
    await page.evaluate(() => { LANG.ui = 'en-GB'; UI.auto = true; });
    // сообщение и решение переживают обновление в фоне: готовая строка, а при смене языка она убирается
    const r = await page.evaluate(() => { UI.mix = false; UI.type = 'b4'; show('task', { seed: 5 }); document.querySelector('[data-a="step1"]').click(); const s = JSON.parse(JSON.stringify(window.appScreen.save())); setMsg(null); show('task', { restore: true }); window.appScreen.restore(s); const m = document.querySelector('#pnl .msg').textContent; pickLang('ui', 'fr'); return [m, document.querySelector('#pnl .msg').textContent, U('mLineAuto')]; });
    ok(r[0].length > 30 && r[1] !== r[0] && !/ the /.test(r[1]), 'сообщение после обновления — прежнее, после смены языка — не на старом языке: ' + r.join(' | '));
    await ctx.close();
  });

  // ---------- переход с версии 10 ----------
  job('обновление с версии 10', async (T) => {
    const oldPage = git('show', V10 + ':index.html'), oldSw = git('show', V10 + ':sw.js');
    if (!ok(oldPage && oldSw, `в истории есть коммит с версией 10 (${V10}); если нет — git fetch --unshallow`)) return;
    T.files.set('/', oldPage); T.files.set('/sw.js', oldSw);
    // язык устройства — немецкий: у нынешнего ученика это ничего не меняет
    const { ctx, page } = await open('обновление с версии 10', 393, 852, { sw: true, mobile: true, setup: false, locale: 'de-DE' });
    await page.goto(T.url);
    await controlled(page);
    ok(await page.evaluate(() => +window.__app.VERSION) === 10, 'сначала — версия 10');
    await openTask(page, 'b4', 5);
    await page.evaluate(() => { const p = prog(); p.t.t1 = { n: 4, ok: 3, st: 3, m: 1, ts: 1 }; p.l.how = 1; progSave(); UI.pick = [0, 1, 2]; doCheck(); });
    const text = () => page.evaluate(() => { const c = document.getElementById('app').cloneNode(true); return c.textContent; }), db = () => page.evaluate(() => JSON.stringify(prog()));
    const was = await text(), wasDb = await db();
    ok(await update(T, page, '/', 2), 'обновилась в фоне');
    await stageReady(page);
    ok(await page.evaluate(() => +window.__app.VERSION) === VER, `теперь — версия ${VER}`);
    ok(await text() === was, 'решение и причина — те же, буква в букву');
    ok(await page.evaluate(() => JSON.stringify({ t: prog().t, l: prog().l })) === wasDb, 'прогресс тот же');
    const same = () => page.evaluate(() => LANG.ui === 'ru' && LANG.task === 'ru' && !LANG.first && document.getElementById('sheet').hidden && document.title === 'Сечения');
    ok(await same(), 'всё по-русски, экранов первого запуска нет');
    await page.reload();
    ok(await same(), 'и после перезапуска');
    await ctx.close();
    for (const [what, keys, want] of [['был прогресс', { 'sec:prog': wasDb }, ['ru', 'ru', false]], ['видели только заставку', { 'sec:splash': '2' }, ['ru', 'ru', false]], ['чужие приложения', { 'neg:db': '{}' }, ['fr', 'fr', true]]]) {
      const c = await open('запуск со значка', 393, 852, { mobile: true, setup: false, locale: 'fr-FR' });
      await c.ctx.addInitScript((d) => { if (!localStorage.length) for (const k in d) localStorage.setItem(k, d[k]); }, keys);
      await c.page.goto(T.url);
      const r = await c.page.evaluate(() => [LANG.ui, LANG.task, LANG.first]);
      ok(eq(r, want), `запуск со значка, ${what}: ${r}`);
      await c.ctx.close();
    }
  });

  // ---------- установка на экран «Домой» ----------
  job('языки: установка', async ({ url }) => {
    const { ctx, page } = await open('установка', 393, 852, { mobile: true });
    await page.goto(url);
    const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ', MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) ', AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) ', WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) ';
    const SAF = 'Version/18.0 Mobile/15E148 Safari/604.1', CHR = 'Chrome/130.0.0.0 Safari/537.36';
    for (const [what, env, steps, pre] of [
      ['iPhone, Safari', { ua: IOS + SAF }, 'iphone', null], ['iPhone, Chrome', { ua: IOS + 'CriOS/130.0 Mobile/15E148 Safari/604.1' }, 'iphone', 'openSafari'], ['iPhone, Telegram', { ua: IOS + 'Mobile/15E148' }, 'inapp', null],
      ['iPad, Safari', { ua: MAC + 'Version/18.0 Safari/605.1.15', touch: 5 }, 'ipad', null], ['Mac, Safari', { ua: MAC + 'Version/18.0 Safari/605.1.15', touch: 0 }, 'mac', null],
      ['Android, Chrome', { ua: AND + 'Chrome/130.0.0.0 Mobile Safari/537.36' }, 'android', null], ['Android, приглашение', { ua: AND + CHR, prompt: true }, 'prompt', null],
      ['Windows, Chrome', { ua: WIN + CHR }, 'chrome', null], ['Windows, Edge', { ua: WIN + CHR + ' Edg/130.0.0.0' }, 'edge', null], ['уже установлено', { ua: IOS + SAF, standalone: true }, 'installed', null],
    ]) { const r = await page.evaluate((e) => deviceOf(e), env); ok(r.steps === steps && r.pre === pre, `${what}: ${r.steps} ${r.pre}`); }
    await page.click('#tSet'); await page.click('#sheet [data-act="install"]');
    await page.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__asked = 1; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); });
    await page.click('[data-act="doinstall"]'); await page.waitForSelector('.inst-ok');
    ok(await page.evaluate(() => window.__asked === 1), 'приглашение показано, после согласия — «установлено»');
    await page.click('#sheet [data-act="setback"]');
    ok(await page.isVisible('#sheet .langs') && await page.isVisible('#sheet .inst-ok') && !await page.isVisible('#sheet [data-act="install"]'), 'в настройках вместо кнопки установки — «установлено»');
    await ctx.close();
  });

  // ---------- заставка на всех языках ----------
  job('языки: заставка', async ({ url }) => {
    for (const [w, h] of [[320, 568], [852, 393]]) for (const id of LANGS) {
      const { ctx, page } = await open('заставка ' + id, w, h, { splash: true, mobile: true, reducedMotion: 'reduce', setup: [id, id] });
      await page.goto(url + '?scene=4');
      const r = await page.evaluate(() => { const e = (i) => document.getElementById(i), q = (i) => e(i).getBoundingClientRect(); return [e('spTitle').textContent === appName(LANG.ui), e('spSub').textContent === U('splashSub'), e('spTap').textContent === U('splashTap'), ...['spTitle', 'spSub'].map((i) => { const b = q(i), f = parseFloat(getComputedStyle(e(i)).fontSize); return b.left >= 8 && b.right <= innerWidth - 8 && b.height < f * 1.9 && f >= 13 && e(i).scrollWidth <= e(i).clientWidth + 1; })]; });
      ok(r.every(Boolean), `заставка ${id} ${w}×${h}: название и подпись на своём языке, в одну строку (${r})`);
      if (w === 320) await page.screenshot({ path: path.join(WORK, `lang-320-${id}-splash.png`) });
      await ctx.close();
    }
  });

  // ---------- запуск: сначала обычные, потом те, что следят за временем ----------
  const t0 = Date.now();
  const runAll = async (list, n) => {
    const q = list.slice();
    await Promise.all(Array.from({ length: n }, async () => {
      while (q.length) {
        const j = q.shift(), t = Date.now();
        try { const site = await mkSite(); await JOB.run(j, () => j.run(site)); } catch (e) { j.bad = true; ok(false, `${j.name}: проверка прервалась — ${String(e.message).split('\n')[0]}`); }
        console.log(`${j.bad ? '!' : '·'} ${j.name} (${((Date.now() - t) / 1000).toFixed(0)} с)`);
      }
    }));
  };
  await runAll(jobs.filter((j) => !j.slow), JOBS);
  await runAll(jobs.filter((j) => j.slow), Math.min(JOBS, 3));

  ok(allErrs.length === 0, 'без ошибок JS ' + [...new Set(allErrs)].slice(0, 5).join('; '));
  await browser.close();
  servers.forEach((s) => { s.closeAllConnections(); s.close(); });
  console.log((fails ? `\nНе прошло: ${fails} (прошло ${passed})` : `\nВсё прошло (${passed} проверок)`) + `, ${Math.round((Date.now() - t0) / 1000)} с. Скриншоты — в .work/check/`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
