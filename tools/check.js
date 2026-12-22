// Проверка приложения в браузере: вид на телефонах, планшетах и компьютере (обе ориентации, светлая и тёмная тема);
// каждый тип задания решается настоящими нажатиями по рисунку (как ученик: прямые, параллельные, вершины сечения, «Проверить»);
// «Один шаг», «Найдите ошибку», смешанная тренировка, «Продолжить»; неверный ответ → решение по шагам; отказ соединять точки
// разных граней; 3D-поворот и построение в повёрнутом виде; сохранение построения при перезапуске, прогресс прежней версии;
// учебник целиком; код прогресса; заставка (все сцены, поворот в конце); самообновление и работа без интернета.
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

const ROOT = path.resolve(__dirname, '..');
const WORK = path.join(ROOT, '.work', 'check');
fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const ARG = (k) => { const a = process.argv.find((x) => x.startsWith(k + '=')); return a ? a.slice(k.length + 1) : null; };
const QUICK = process.argv.includes('quick');
const VERBOSE = process.argv.includes('-v');
const ONLY = ARG('only') ? ARG('only').split(',') : null;
const JOBS = +ARG('jobs') || Math.max(1, Math.min(4, os.cpus().length));

// копия сайта в памяти: у каждой проверки своя, в ней меняем метку, чтобы изобразить «вышла новая версия»
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FILES = {};
for (const f of ['sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) FILES['/' + f] = fs.readFileSync(path.join(ROOT, f));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const servers = [];
async function mkSite() {
  let html = '';
  const put = (build) => { html = SRC.replace(/(name="app-build" content=")[^"]*/, '$1' + build); };
  put('2026-01-01·aaaaaaaa');
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]);
    const body = p === '/' || p === '/index.html' ? html : FILES[p];
    if (body === undefined) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': p === '/' ? MIME['.html'] : MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  servers.push(server);
  return { url: `http://127.0.0.1:${server.address().port}/`, put };
}

let fails = 0, passed = 0;
const JOB = new AsyncLocalStorage(); // какая проверка сейчас идёт
const ok = (cond, what) => { if (!cond) { console.log('  ✗ ' + what); fails++; if (JOB.getStore()) JOB.getStore().bad = true; } else { passed++; if (VERBOSE) console.log('  ✓ ' + what); } return !!cond; };

const DEVICES = [
  ['iphone15', 393, 852, true], ['ipadpro11', 834, 1194, true], ['ipadpro11-land', 1194, 834, true],
  ['iphone15-land', 852, 393, true], ['ipadmini', 744, 1133, true], ['small', 360, 640, true], ['desktop', 1440, 900, false],
];

async function layoutOk(page, label, w) {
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

(async () => {
  const browser = await chromium.launch();
  const allErrs = [];
  const watch = (page, label) => {
    page.on('pageerror', (e) => allErrs.push(label + ': ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|ERR_INTERNET_DISCONNECTED/.test(m.text())) allErrs.push(label + ': ' + m.text()); });
  };
  // заставка держится 10 секунд: в обычных проверках её нет (window.__noSplash), её проверяют отдельно (splash: true)
  async function open(label, w, h, o) {
    const { splash, mobile, ...rest } = o || {};
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!mobile, isMobile: !!mobile && w < 600, ...rest });
    if (!splash) await ctx.addInitScript(() => { window.__noSplash = true; });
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
        await page.click('[data-a="prog"]');
        await page.click('[data-a="save"]');
        await layoutOk(page, `${L} окно прогресса`, w);
        await shot('18-progress');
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
    const { ctx, page } = await open('прежняя версия', 393, 852, { mobile: true });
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
    await p1.click('[data-a="prog"]');
    await p1.click('[data-a="save"]');
    ok(/^Версия \d+ ·/.test(await p1.$eval('#sheet .ver', (e) => e.textContent)), 'версия показана числом');
    const code = await p1.$eval('#sheet .code', (e) => e.value);
    ok(/^SEC1\./.test(code), 'код прогресса показан');
    await p1.screenshot({ path: path.join(WORK, 'code-save.png') });
    await a.ctx.close();
    const b = await open('код 2', 834, 1194), p2 = b.page;
    await p2.goto(url);
    await p2.click('[data-a="prog"]');
    await p2.click('[data-a="load"]');
    await p2.fill('#codein', 'не код');
    await p2.click('[data-a="parse"]');
    ok(await p2.isVisible('#sheet .msg.err'), 'не код — понятная ошибка');
    await p2.fill('#codein', code);
    await p2.click('[data-a="parse"]');
    const d = await p2.$eval('#sheet', (e) => e.textContent);
    ok(/Треугольник у вершины: решено 0 → 1/.test(d) && /5 сторон и больше: решено 0 → 1/.test(d), 'перед загрузкой показано, что изменится');
    await p2.screenshot({ path: path.join(WORK, 'code-load.png') });
    await p2.click('[data-a="merge"]');
    ok(await p2.evaluate(() => window.__app.prog().t.t1.ok === 1 && window.__app.prog().t.h3.ok === 1), 'прогресс загружен и объединён');
    ok(await p2.evaluate(() => !!localStorage.getItem('sec:prog-backup')), 'перед загрузкой сохранена копия прежнего прогресса');
    await b.ctx.close();
  });

  // ---------- самообновление ----------
  job('самообновление', async ({ url, put }) => {
    const { ctx, page } = await open('обновление', 393, 852);
    await page.goto(url);
    await page.waitForTimeout(1800);
    ok(await page.evaluate(() => window.__app.on && window.__app.found === null), 'та же сборка — ничего не происходит');
    put('2026-01-02·bbbbbbbb');
    await page.evaluate(() => window.__app.check());
    await page.waitForFunction(() => window.__app && window.__app.build === '2026-01-02·bbbbbbbb', null, { timeout: 8000 }).catch(() => {});
    ok(await page.evaluate(() => window.__app.build) === '2026-01-02·bbbbbbbb', 'новая сборка, на главной — обновилось само');
    ok(!/[?&]v=/.test(page.url()), 'адрес после обновления чистый');
    await openTask(page, 't2', 9);
    const a = await page.evaluate(() => { const c = window.__app.ui.cons; const g = c.pts.map((p, i) => i).filter((i) => c.pts[i].kind === 'g'); for (const x of g) for (const y of g) if (x < y && c.common(x, y).length) return [x, y]; return null; });
    await tapPt(page, a[0], false);
    await tapPt(page, a[1], false);
    const seed = await page.evaluate(() => window.__app.ui.task.seed);
    put('2026-01-03·cccccccc');
    await page.evaluate(() => window.__app.check());
    await page.waitForTimeout(900);
    ok(await page.evaluate(() => window.__app.build) === '2026-01-02·bbbbbbbb', 'идёт построение — не перезагрузилось');
    ok(await page.isVisible('#updbar'), 'показана плашка «Обновить»');
    await page.screenshot({ path: path.join(WORK, 'updbar.png') });
    await page.click('#updbar [data-upd="go"]');
    await page.waitForFunction(() => window.__app && window.__app.build === '2026-01-03·cccccccc', null, { timeout: 8000 }).catch(() => {});
    ok(await page.evaluate(() => window.__app.build) === '2026-01-03·cccccccc', 'кнопка «Обновить» — обновилось');
    await stageReady(page);
    ok(await page.evaluate((s) => window.__app.ui.task.seed === s && window.__app.ui.cons.acts.length === 1, seed), 'после обновления — то же задание и построение');
    await ctx.close();
  });

  // ---------- без интернета (service worker работает только на https или localhost) ----------
  job('без интернета', async ({ url }) => {
    const { ctx, page } = await open('офлайн', 393, 852);
    await page.goto(url.replace('127.0.0.1', 'localhost'));
    await page.evaluate(() => navigator.serviceWorker.register('sw.js'));
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForTimeout(500);
    await ctx.setOffline(true);
    await page.reload();
    ok(await page.isVisible('.tiles'), 'без интернета приложение открывается');
    await page.click('[data-a="sec"][data-id="tet"]');
    await page.click('[data-id="t1"]');
    ok(await page.isVisible('.task .cond'), 'без интернета задания составляются');
    await ctx.close();
  });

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
  servers.forEach((s) => s.close());
  console.log((fails ? `\nНе прошло: ${fails} (прошло ${passed})` : `\nВсё прошло (${passed} проверок)`) + `, ${Math.round((Date.now() - t0) / 1000)} с. Скриншоты — в .work/check/`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
