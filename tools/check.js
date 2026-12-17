// Проверка приложения в браузере: вид на телефонах, планшетах и компьютере (обе ориентации, светлая и тёмная тема);
// каждый тип задания решается настоящими нажатиями по рисунку (как ученик: прямые, параллельные, вершины сечения, «Проверить»);
// неверный ответ → решение по шагам; отказ соединять точки разных граней; 3D-поворот и построение в повёрнутом виде;
// сохранение построения при перезапуске; учебник целиком; код прогресса (сохранить → загрузить на «другом устройстве»);
// самообновление и работа без интернета. Скриншоты — в .work/check/ (посмотреть их глазами).
// Запуск: node tools/check.js          — всё (пара минут; нужен Playwright)
//         node tools/check.js quick    — меньше устройств
//         node tools/check.js -v       — печатать и пройденные проверки
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WORK = path.join(ROOT, '.work', 'check');
fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const QUICK = process.argv.includes('quick');
const VERBOSE = process.argv.includes('-v');

// копия сайта во временной папке: в ней меняем метку, чтобы изобразить «вышла новая версия»
const SITE = path.join(ROOT, '.work', 'site');
fs.rmSync(SITE, { recursive: true, force: true });
fs.mkdirSync(SITE, { recursive: true });
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const put = (build) => fs.writeFileSync(path.join(SITE, 'index.html'), SRC.replace(/(name="app-build" content=")[^"]*/, '$1' + build));
for (const f of ['sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) fs.copyFileSync(path.join(ROOT, f), path.join(SITE, f));
const TYPES_MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const p = path.join(SITE, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(SITE) || !fs.existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES_MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(fs.readFileSync(p));
});

let fails = 0, passed = 0;
const ok = (cond, what) => { if (!cond) { console.log('  ✗ ' + what); fails++; } else { passed++; if (VERBOSE) console.log('  ✓ ' + what); } return cond; };

const DEVICES = [
  ['iphone15', 393, 852, true], ['ipadpro11', 834, 1194, true], ['ipadpro11-land', 1194, 834, true],
  ['iphone15-land', 852, 393, true], ['ipadmini', 744, 1133, true], ['small', 360, 640, true], ['desktop', 1440, 900, false],
];
const DEV = QUICK ? DEVICES.filter((d) => ['iphone15', 'ipadpro11', 'ipadpro11-land'].includes(d[0])) : DEVICES;

async function layoutOk(page, label, w) {
  const r = await page.evaluate(() => {
    const vis = (el) => !!(el.offsetParent || el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
    const sw = document.documentElement.scrollWidth;
    const small = [...document.querySelectorAll('body *')].filter((el) => {
      if (!vis(el) || el.closest('.tpic') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return false;
      return parseFloat(getComputedStyle(el).fontSize) < 15;
    }).map((el) => (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className) || el.tagName);
    const btns = [...document.querySelectorAll('button')].filter(vis).filter((b) => { const q = b.getBoundingClientRect(); return q.height < 43.5 || q.width < 43.5; })
      .map((b) => b.textContent.trim().slice(0, 20) || b.className);
    const over = [...document.querySelectorAll('.btn, .seg button, .row .rn, .tt, .bt, .back')].filter(vis).filter((b) => b.scrollWidth > b.clientWidth + 1 && !b.classList.contains('bt') && !b.classList.contains('back')).map((b) => b.textContent.trim().slice(0, 40));
    const txt = document.body.innerText;
    const junk = (txt.match(/[{}]|\bundefined\b|\bNaN\b|\bnull\b|\[object/g) || []).slice(0, 3);
    // рисунок: все точки внутри рамки рисунка
    let outside = [];
    const st = window.__app.stage;
    if (st && st.hits && st.W) {
      outside = st.hits.filter((h) => h.s[0] < 4 || h.s[0] > st.W - 4 || h.s[1] < 4 || h.s[1] > st.H - 4).map((h) => h.id);
    }
    return { sw, small, btns, over, junk, outside };
  });
  ok(r.sw <= w, `${label}: нет прокрутки вбок (${r.sw} ≤ ${w})`);
  ok(r.small.length === 0, `${label}: нет текста мельче 15px ${r.small.slice(0, 3).join(', ')}`);
  ok(r.btns.length === 0, `${label}: кнопки не меньше 44px ${r.btns.slice(0, 4).join(' | ')}`);
  ok(r.over.length === 0, `${label}: надписи помещаются ${r.over.slice(0, 2).join(' | ')}`);
  ok(r.junk.length === 0, `${label}: в тексте нет служебных знаков ${r.junk.join(' ')}`);
  ok(r.outside.length === 0, `${label}: все точки рисунка внутри рамки ${r.outside.join(',')}`);
}

// нажать на точку рисунка (как пальцем или мышью)
async function tapPt(page, id, touch) {
  const p = await page.evaluate((i) => {
    const st = window.__app.stage, w = st.where(i);
    if (!w) return null;
    const r = st.svg.getBoundingClientRect();
    return [r.left + w[0], r.top + w[1]];
  }, id);
  if (!p) throw new Error('точки нет на рисунке: ' + id);
  if (touch) await page.touchscreen.tap(p[0], p[1]); else await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(30);
}
// открыть задание нужного типа с заданным зерном
async function openTask(page, type, seed) {
  await page.evaluate(([t, s]) => { const a = window.__app; a.ui.type = t; a.ui.sec = a.TYPES.find((x) => x.id === t).sec; a.show('task', { seed: s }); }, [type, seed]);
  await page.waitForSelector('#pnl .cond');
  await page.waitForFunction(() => window.__app.stage && window.__app.stage.hits && window.__app.stage.hits.length > 0);
}
// решить открытое задание нажатиями: ходы решения → вершины по порядку → «Проверить»
async function solveByTaps(page, touch, label, o) {
  o = o || {};
  const plan = await page.evaluate(() => {
    const u = window.__app.ui, t = u.task, c = u.cons;
    const key = (P) => P.map((q) => q.n + '/' + q.d).join(',');
    const id = (P) => c.pts.findIndex((p) => key(p.P) === key(P));
    return {
      moves: t.sol.moves.map((m) => (m.how === 'thr' ? { how: 'thr', a: key(t.sol.pts[m.a].P), b: key(t.sol.pts[m.b].P) }
        : (() => { const sd = t.sec.sides.find((s) => s.f === m.ref); return { how: 'par', t: key(t.sol.pts[m.t].P), a: key(t.sec.pts[sd.i].P), b: key(t.sec.pts[sd.j].P) }; })())),
      poly: t.sec.pts.map((p) => key(p.P)),
      n0: id(t.sec.pts[0].P),
    };
  });
  const idOf0 = (k) => page.evaluate((kk) => {
    const c = window.__app.ui.cons;
    return c.pts.findIndex((p) => p.P.map((q) => q.n + '/' + q.d).join(',') === kk);
  }, k);
  // без подсказки точки на продолжении ребра нет: продлеваем ребро (две его вершины) и нажимаем на пересечение
  const idOf = async (k) => {
    let i = await idOf0(k);
    if (i >= 0 || !o.manual) return i;
    const pl = await page.evaluate((kk) => {
      const u = window.__app.ui, c = u.cons, fig = c.fig;
      const P = kk.split(',').map((s) => { const [n, d] = s.split('/'); return Number(n) / Number(d); });
      const near = (L) => { const p = L.p.map((q) => Number(q.n) / Number(q.d)), d = L.d.map((q) => Number(q.n) / Number(q.d));
        const w = [P[0] - p[0], P[1] - p[1], P[2] - p[2]], cr = [w[1] * d[2] - w[2] * d[1], w[2] * d[0] - w[0] * d[2], w[0] * d[1] - w[1] * d[0]];
        return Math.hypot(...cr) / Math.hypot(...d) < 1e-9; };
      const ei = c.lines.findIndex((L) => L.kind === 'e' && near(L));
      const li = c.lines.findIndex((L) => L.kind !== 'e' && near(L));
      if (ei < 0 || li < 0) return null;
      return { va: fig.E[ei].a, vb: fig.E[ei].b, ei, li, ext: !!c.lines[ei].ext };
    }, k);
    if (!pl) return -1;
    await page.click('[data-mode="line"]');
    if (!pl.ext) { await tapPt(page, pl.va, touch); await tapPt(page, pl.vb, touch); }
    const xy = await page.evaluate(([a, b]) => {
      const st = window.__app.stage, w = st.crossPoint(a, b) || st.crossPoint(b, a);
      if (!w) return null;
      const r = st.svg.getBoundingClientRect();
      return [r.left + w[0], r.top + w[1]];
    }, [pl.li, pl.ei]);
    if (!xy) return -1;
    if (touch) await page.touchscreen.tap(xy[0], xy[1]); else await page.mouse.click(xy[0], xy[1]);
    await page.waitForTimeout(30);
    const msg = await page.$eval('#pnl .msg', (e) => e.className);
    if (!/ok/.test(msg)) return -1;
    return idOf0(k);
  };
  for (const m of plan.moves) {
    if (m.how === 'thr') {
      await page.click('[data-mode="line"]');
      const a = await idOf(m.a), b = await idOf(m.b);
      if (a < 0 || b < 0) { ok(false, `${label}: точки хода нет на рисунке`); return false; }
      await tapPt(page, a, touch);
      await tapPt(page, b, touch);
    } else {
      await page.click('[data-mode="par"]');
      const a = await idOf(m.a), b = await idOf(m.b), t = await idOf(m.t);
      await tapPt(page, a, touch);
      await tapPt(page, b, touch);
      await tapPt(page, t, touch);
    }
    const msg = await page.$eval('#pnl .msg', (e) => e.className + '|' + e.textContent);
    if (!ok(/ok/.test(msg.split('|')[0]), `${label}: ход принят (${msg.split('|')[1].slice(0, 70)})`)) return false;
  }
  if (o.shotBuilt) await o.shotBuilt();
  await page.click('[data-mode="sec"]');
  for (const k of plan.poly) await tapPt(page, await idOf(k), touch);
  if (o.shotPick) await o.shotPick();
  await page.click('[data-a="check"]');
  await page.waitForSelector('.res.ok');
  return true;
}

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  // заставка держится 10–14 секунд: в обычных проверках её нет (window.__noSplash), её проверяют отдельно (splash: true)
  const newCtx = browser.newContext.bind(browser);
  browser.newContext = async (o = {}) => {
    const { splash, ...rest } = o;
    const c = await newCtx(rest);
    if (!splash) await c.addInitScript(() => { window.__noSplash = true; });
    return c;
  };
  put('2026-01-01·aaaaaaaa');
  const allErrs = [];
  const watch = (page, label) => {
    page.on('pageerror', (e) => allErrs.push(label + ': ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) allErrs.push(label + ': ' + m.text()); });
  };

  // ---------- вид на устройствах ----------
  for (const [name, w, h, touch] of DEV) {
    for (const dark of [false, true]) {
      if (dark && !['iphone15', 'ipadpro11', 'ipadpro11-land', 'iphone15-land'].includes(name)) continue;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch && w < 600, colorScheme: dark ? 'dark' : 'light' });
      const page = await ctx.newPage();
      const L = `${name}${dark ? ' тёмная' : ''}`;
      watch(page, L);
      const shot = (n) => page.screenshot({ path: path.join(WORK, `${name}${dark ? '-dark' : ''}-${n}.png`) });
      await page.goto(url);
      await page.waitForSelector('.tiles');
      await page.waitForTimeout(150);
      await layoutOk(page, `${L} главная`, w);
      await shot('1-home');
      await page.click('[data-a="sec"][data-id="box"]');
      await layoutOk(page, `${L} раздел`, w);
      await shot('2-sec');
      await openTask(page, 'b4', 4242);
      await layoutOk(page, `${L} задание`, w);
      await shot('3-task');
      // решить нажатиями
      const solved = await solveByTaps(page, touch, `${L} шестиугольник`, { shotBuilt: () => shot('4-built'), shotPick: () => shot('5-pick') });
      ok(solved, `${L}: шестиугольник решён нажатиями`);
      await layoutOk(page, `${L} верно`, w);
      await shot('6-done');
      await page.click('[data-a="showsol"]');
      await page.click('[data-a="snext"]');
      await page.click('[data-a="snext"]');
      await layoutOk(page, `${L} решение`, w);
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
      // учебник
      await page.evaluate(() => { window.__app.ui.lesson = 'trace'; window.__app.show('lesson'); });
      await page.waitForSelector('#lsteps .steps');
      for (let i = 0; i < 3; i++) await page.click('[data-a="snext"]');
      await layoutOk(page, `${L} урок`, w);
      await shot('9-lesson');
      // прогресс
      await page.click('[data-a="prog"]');
      await page.click('[data-a="save"]');
      await layoutOk(page, `${L} окно прогресса`, w);
      await shot('10-progress');
      await ctx.close();
    }
  }

  // ---------- все типы заданий: решение нажатиями ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    watch(page, 'типы');
    await page.goto(url);
    const types = await page.evaluate(() => window.__app.TYPES.map((t) => t.id));
    // с подсказкой (по умолчанию): решено, но серия не растёт
    await openTask(page, 't2', 11);
    ok(await page.$eval('.bhint', (e) => e.getAttribute('aria-pressed')) === 'true', 'подсказка по умолчанию включена');
    ok(await solveByTaps(page, true, 't2 с подсказкой'), 't2 с подсказкой решено');
    let pr = await page.evaluate(() => window.__app.prog().t);
    ok(pr.t2 && pr.t2.ok === 1 && pr.t2.st === 0, 'с подсказкой: в «решено» идёт, серия не растёт');
    ok(/подсказкой/.test(await page.$eval('.res.ok', (e) => e.textContent)), 'с подсказкой: так и написано');
    // выключаем подсказку — все типы решаются вручную: продлить ребро, нажать на пересечение
    await page.click('[data-a="next"]');
    await page.waitForSelector('.bhint');
    await page.click('.bhint');
    ok(await page.$eval('.bhint', (e) => e.getAttribute('aria-pressed')) === 'false' && await page.evaluate(() => localStorage.getItem('sec:auto')) === 'false', 'подсказка выключается и запоминается');
    for (const t of types) {
      for (const seed of QUICK ? [11] : [11, 2027]) {
        await openTask(page, t, seed);
        const shotBuilt = seed === 11 && ['t2', 'b4', 'r3', 'q3'].includes(t) ? () => page.screenshot({ path: path.join(WORK, `manual-${t}.png`) }) : null;
        const r = await solveByTaps(page, true, `${t} (${seed}) без подсказки`, { manual: true, shotBuilt });
        const st = await page.evaluate(() => window.__app.ui.state);
        ok(r && st === 'done', `${t} зерно ${seed}: решено нажатиями без подсказки, «Верно»`);
      }
    }
    pr = await page.evaluate(() => window.__app.prog().t);
    ok(types.every((t) => pr[t] && pr[t].ok >= 1), 'прогресс: каждый тип засчитан');
    ok(types.filter((t) => pr[t] && pr[t].st >= 1).length === types.length, 'серии растут');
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
      await page.touchscreen.tap(sk[0], sk[1]);
      await page.waitForTimeout(50);
      const m = await page.$eval('#pnl .msg', (e) => e.className + ' ' + e.textContent);
      ok(/err/.test(m) && /скрещиваются/.test(m), 'скрещивающиеся: объяснение (' + m.slice(0, 60) + ')');
      ok(await page.evaluate(() => window.__app.ui.cons.pts.length) === sk[2], 'скрещивающиеся: точки не появилось');
    }
    await ctx.close();
  }

  // ---------- построение: отказы, скрещивающиеся, неверный ответ, 3D, сохранение ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 834, height: 1194 }, hasTouch: true });
    const page = await ctx.newPage();
    watch(page, 'построение');
    await page.goto(url);
    await openTask(page, 't2', 5);
    const id = (n) => page.evaluate((nn) => window.__app.ui.cons.pts.findIndex((p) => p.name === nn), n);
    // ищем две точки условия без общей грани
    const pair = await page.evaluate(() => {
      const c = window.__app.ui.cons, g = c.pts.map((p, i) => i).filter((i) => c.pts[i].kind === 'g');
      for (const a of g) for (const b of g) if (a < b && !c.common(a, b).length) return [a, b];
      return null;
    });
    if (pair) {
      await tapPt(page, pair[0], true);
      await tapPt(page, pair[1], true);
      const m = await page.$eval('#pnl .msg', (e) => e.className + ' ' + e.textContent);
      ok(/err/.test(m) && /не лежат в плоскости одной грани/.test(m), 'точки разных граней не соединяются, объяснение показано');
      ok(await page.evaluate(() => window.__app.ui.cons.acts.length) === 0, 'отказ не добавил прямую');
    }
    // ребро
    await tapPt(page, await id('A'), true);
    await tapPt(page, await id('B'), true);
    ok(/уже на рисунке/.test(await page.$eval('#pnl .msg', (e) => e.textContent)), 'A и B — «это ребро»');
    // неверный ответ → решение
    await page.click('[data-mode="sec"]');
    const gs = await page.evaluate(() => window.__app.ui.cons.pts.map((p, i) => i).filter((i) => window.__app.ui.cons.pts[i].kind === 'g'));
    for (const g of gs) await tapPt(page, g, true);
    await page.click('[data-a="check"]');
    await page.waitForSelector('.res.bad');
    ok(await page.isVisible('.steps') && /Неверно/.test(await page.$eval('.res.bad', (e) => e.textContent)), 'неверно → сразу решение по шагам');
    const r1 = await page.evaluate(() => window.__app.prog().t.t2);
    ok(r1 && r1.st === 0 && r1.ok === 0 && r1.n === 1, 'неверная проверка: серия 0, попытка засчитана');
    const nst = await page.evaluate(() => window.__app.ui.task.steps.length);
    for (let i = 1; i < nst - 1; i++) await page.click('[data-a="snext"]');
    ok(await page.$eval('.stx', (e) => /Сечение —/.test(e.textContent)), 'последний шаг называет сечение');
    ok(await page.isDisabled('[data-a="snext"]'), 'на последнем шаге «Дальше» неактивна');
    await page.screenshot({ path: path.join(WORK, 'wrong-solution.png') });
    // «Показать решение» — два нажатия, задание не засчитано
    await page.click('[data-a="next"]');
    await page.waitForSelector('[data-a="sol"]');
    await page.click('[data-a="sol"]');
    ok(await page.evaluate(() => window.__app.ui.state) === 'work', 'одно нажатие на «Показать решение» — только вопрос');
    await page.click('[data-a="sol"]');
    ok(await page.evaluate(() => window.__app.ui.state) === 'sol', 'второе нажатие — решение');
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
      const svg = window.__app.stage.svg, r = svg.getBoundingClientRect();
      const ev = (t, id, dx) => svg.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', isPrimary: id === 11, bubbles: true, clientX: x + dx, clientY: y }));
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
    const zw = await zm();
    ok(zw > 1.3, 'без «3D»: колёсико увеличивает');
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
    const plan = await page.evaluate(() => window.__app.ui.task.sol.moves.length);
    await page.click('[data-mode="line"]');
    const m0 = await page.evaluate(() => { const t = window.__app.ui.task, c = window.__app.ui.cons, m = t.sol.moves.find((x) => x.how === 'thr'); const k = (P) => P.map((q) => q.n + '/' + q.d).join(','); return [c.pts.findIndex((p) => k(p.P) === k(t.sol.pts[m.a].P)), c.pts.findIndex((p) => k(p.P) === k(t.sol.pts[m.b].P))]; });
    await tapPt(page, m0[0], true);
    await tapPt(page, m0[1], true);
    ok(plan > 0 && await page.evaluate(() => window.__app.ui.cons.acts.length) === 1, 'проведена прямая');
    const before = await page.evaluate(() => ({ seed: window.__app.ui.task.seed, n: window.__app.ui.cons.pts.length }));
    await page.reload();
    await page.waitForSelector('#pnl .cond');
    const after = await page.evaluate(() => ({ seed: window.__app.ui.task.seed, n: window.__app.ui.cons.pts.length, a: window.__app.ui.cons.acts.length }));
    ok(after.seed === before.seed && after.n === before.n && after.a === 1, 'после перезапуска — то же задание и то же построение');
    // отменить / очистить
    await page.click('[data-a="undo"]');
    ok(await page.evaluate(() => window.__app.ui.cons.acts.length) === 0, '«Отменить» убирает прямую');
    await ctx.close();
  }

  // ---------- учебник целиком ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    watch(page, 'учебник');
    await page.goto(url);
    await page.click('[data-a="learn"]');
    const n = await page.$$eval('.row[data-a="lesson"]', (e) => e.length);
    for (let i = 0; i < n; i++) {
      await page.click(`.row[data-a="lesson"]:nth-child(${i + 1})`);
      await page.waitForSelector('.lh');
      if (await page.$('#lsteps')) {
        while (!(await page.isDisabled('#lsteps [data-a="snext"]'))) await page.click('#lsteps [data-a="snext"]');
        await page.screenshot({ path: path.join(WORK, `lesson-${i + 1}.png`), fullPage: true });
      }
      await page.click('.back');
    }
    const done = await page.evaluate(() => Object.keys(window.__app.prog().l).length);
    ok(done === n, `учебник: пройдены все уроки (${done} из ${n})`);
    ok((await page.$$eval('.row .mast', (e) => e.length)) === n, 'в списке уроков у всех ✓');
    await page.click('.row[data-a="lesson"]:nth-child(3)');
    await page.click('[data-a="practice"]');
    await page.waitForSelector('#pnl .cond');
    ok(await page.evaluate(() => window.__app.ui.type) === 'b2', '«Потренироваться» открывает задание нужного типа');
    await ctx.close();
  }

  // ---------- код прогресса: сохранить на одном устройстве, загрузить на другом ----------
  {
    const c1 = await browser.newContext({ viewport: { width: 393, height: 852 } });
    const p1 = await c1.newPage();
    watch(p1, 'код');
    await p1.goto(url);
    await openTask(p1, 't1', 3);
    await solveByTaps(p1, false, 'код t1');
    await p1.click('[data-a="prog"]');
    await p1.click('[data-a="save"]');
    const code = await p1.$eval('#sheet .code', (e) => e.value);
    ok(/^SEC1\./.test(code), 'код прогресса показан');
    await p1.screenshot({ path: path.join(WORK, 'code-save.png') });
    await c1.close();
    const c2 = await browser.newContext({ viewport: { width: 834, height: 1194 } });
    const p2 = await c2.newPage();
    watch(p2, 'код 2');
    await p2.goto(url);
    await p2.click('[data-a="prog"]');
    await p2.click('[data-a="load"]');
    await p2.fill('#codein', 'не код');
    await p2.click('[data-a="parse"]');
    ok(await p2.isVisible('#sheet .msg.err'), 'не код — понятная ошибка');
    await p2.fill('#codein', code);
    await p2.click('[data-a="parse"]');
    ok(/Треугольник у вершины: решено 0 → 1/.test(await p2.$eval('#sheet', (e) => e.textContent)), 'перед загрузкой показано, что изменится');
    await p2.screenshot({ path: path.join(WORK, 'code-load.png') });
    await p2.click('[data-a="merge"]');
    ok(await p2.evaluate(() => window.__app.prog().t.t1.ok) === 1, 'прогресс загружен и объединён');
    ok(await p2.evaluate(() => !!localStorage.getItem('sec:prog-backup')), 'перед загрузкой сохранена копия прежнего прогресса');
    await c2.close();
  }

  // ---------- самообновление ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 852 } });
    const page = await ctx.newPage();
    watch(page, 'обновление');
    put('2026-01-01·aaaaaaaa');
    await page.goto(url);
    await page.waitForTimeout(1800);
    ok(await page.evaluate(() => window.__app.on && window.__app.found === null), 'та же сборка — ничего не происходит');
    put('2026-01-02·bbbbbbbb');
    await page.evaluate(() => window.__app.check());
    await page.waitForFunction(() => window.__app && window.__app.build === '2026-01-02·bbbbbbbb', null, { timeout: 5000 }).catch(() => {});
    ok(await page.evaluate(() => window.__app.build) === '2026-01-02·bbbbbbbb', 'новая сборка, на главной — обновилось само');
    ok(!/[?&]v=/.test(page.url()), 'адрес после обновления чистый');
    await openTask(page, 't2', 9);
    const a = await page.evaluate(() => { const c = window.__app.ui.cons; const g = c.pts.map((p, i) => i).filter((i) => c.pts[i].kind === 'g'); for (const x of g) for (const y of g) if (x < y && c.common(x, y).length) return [x, y]; return null; });
    await tapPt(page, a[0], false);
    await tapPt(page, a[1], false);
    const seed = await page.evaluate(() => window.__app.ui.task.seed);
    put('2026-01-03·cccccccc');
    await page.evaluate(() => window.__app.check());
    await page.waitForTimeout(500);
    ok(await page.evaluate(() => window.__app.build) === '2026-01-02·bbbbbbbb', 'идёт построение — не перезагрузилось');
    ok(await page.isVisible('#updbar'), 'показана плашка «Обновить»');
    await page.screenshot({ path: path.join(WORK, 'updbar.png') });
    await page.click('#updbar [data-upd="go"]');
    await page.waitForFunction(() => window.__app && window.__app.build === '2026-01-03·cccccccc', null, { timeout: 5000 }).catch(() => {});
    ok(await page.evaluate(() => window.__app.build) === '2026-01-03·cccccccc', 'кнопка «Обновить» — обновилось');
    await page.waitForSelector('#pnl .cond');
    ok(await page.evaluate((s) => window.__app.ui.task.seed === s && window.__app.ui.cons.acts.length === 1, seed), 'после обновления — то же задание и построение');
    await ctx.close();
  }

  // ---------- без интернета (service worker работает только на https или localhost) ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 852 } });
    const page = await ctx.newPage();
    const lurl = url.replace('127.0.0.1', 'localhost');
    await page.goto(lurl);
    await page.evaluate(() => navigator.serviceWorker.register('sw.js'));
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForTimeout(500);
    await ctx.setOffline(true);
    await page.reload();
    ok(await page.isVisible('.tiles'), 'без интернета приложение открывается');
    await page.click('[data-a="sec"][data-id="tet"]');
    await page.click('[data-id="t1"]');
    ok(await page.isVisible('#pnl .cond'), 'без интернета задания составляются');
    await ctx.close();
  }

  // ---------- заставка ----------
  {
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
    const n = await (async () => { const c = await browser.newContext({}); const p = await c.newPage(); await p.goto(url); const k = await p.evaluate(() => window.__app.SPLASH.length); await c.close(); return k; })();
    ok(n === 6, 'сцен заставки — шесть');
    for (const [name, w, h, touch] of [['iphone15', 393, 852, true], ['ipadpro11', 834, 1194, true], ['ipadpro11-land', 1194, 834, true], ['iphone15-land', 852, 393, true], ['small', 360, 640, true], ['mac', 1440, 900, false]]) {
      for (const dark of [false, true]) {
        if (dark && !['iphone15', 'ipadpro11'].includes(name)) continue;
        const ctx = await browser.newContext({ splash: true, viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch && w < 600, colorScheme: dark ? 'dark' : 'light' });
        const page = await ctx.newPage();
        const L = `заставка ${name}${dark ? ' тёмная' : ''}`;
        watch(page, L);
        for (let k = 1; k <= n; k++) {
          await page.goto(url + '?scene=' + k);
          await page.waitForSelector('#spEx line');
          ok(await page.evaluate(() => getComputedStyle(document.getElementById('splash')).opacity === '1'), `${L}, сцена ${k}: заставка видна`);
          if (name === 'iphone15' || name === 'ipadpro11') {
            await page.waitForTimeout(4000);
            await page.screenshot({ path: path.join(WORK, `splash-${name}${dark ? '-dark' : ''}-${k}-mid.png`) });
          }
          await toEnd(page);
          await page.waitForTimeout(50);
          await spFit(page, `${L}, сцена ${k}`, w, h);
          await page.screenshot({ path: path.join(WORK, `splash-${name}${dark ? '-dark' : ''}-${k}.png`) });
        }
        await ctx.close();
      }
    }
    // держится 10 секунд, потом уходит; под ней уже загружен первый экран
    for (const [k, T] of [[1, 10], [4, 10]]) {
      const ctx = await browser.newContext({ splash: true, viewport: { width: 393, height: 852 } });
      const page = await ctx.newPage();
      watch(page, 'заставка время');
      await page.goto(url + '?scene=' + k);
      ok(await page.isVisible('.tiles'), `сцена ${k}: главный экран загружается под заставкой`);
      await page.waitForTimeout(T * 1000 - 600);
      ok(await page.evaluate(() => !window.__app.splashGone() && !!document.getElementById('splash')), `сцена ${k}: заставка держится ${T} с`);
      await page.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 4000 }).catch(() => {});
      ok(await page.evaluate(() => window.__app.splashGone() && !document.getElementById('splash')), `сцена ${k}: после ${T} с заставка исчезла`);
      await page.click('[data-a="sec"][data-id="tet"]');
      ok(await page.isVisible('[data-id="t1"]'), `сцена ${k}: после заставки приложение работает`);
      await ctx.close();
    }
    // пропуск касанием: до 5-й секунды касание ничего не делает, потом — «Коснитесь, чтобы начать» и касание сразу открывает приложение
    for (const [name, w, h] of [['iphone15', 393, 852], ['ipadpro11', 834, 1194]]) {
      const ctx = await browser.newContext({ splash: true, viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 600 });
      const page = await ctx.newPage();
      watch(page, 'заставка касание');
      await page.goto(url + '?scene=4');
      await page.waitForSelector('#spEx line');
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
    }
    // случайная сцена, но не та же, что в прошлый раз
    {
      const ctx = await browser.newContext({ splash: true, viewport: { width: 393, height: 852 } });
      const page = await ctx.newPage();
      const seen = [];
      for (let i = 0; i < 12; i++) {
        await page.goto(url);
        await page.waitForSelector('#spEx line');
        seen.push(await page.$eval('#spEx', (e) => e.dataset.scene));
      }
      ok(seen.every((s, i) => i === 0 || s !== seen[i - 1]), 'сцена не повторяется два раза подряд: ' + seen.join(' '));
      ok(new Set(seen).size >= 3, 'сцены меняются');
      await ctx.close();
    }
    // «уменьшение движения»: сразу последний кадр, ничего не движется
    {
      const ctx = await browser.newContext({ splash: true, viewport: { width: 393, height: 852 }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      watch(page, 'заставка без движения');
      await page.goto(url + '?scene=4');
      await page.waitForSelector('#spEx line');
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => ({
        run: document.getAnimations().filter((a) => { const t = a.effect && a.effect.target; return t && t.closest && t.closest('#splash') && a.playState === 'running'; }).length,
        title: getComputedStyle(document.getElementById('spTitle')).opacity,
        lines: [...document.querySelectorAll('#spEx path, #spEx line, #spEx polygon')].every((e) => getComputedStyle(e).opacity !== '0' && !e.style.strokeDasharray),
      }));
      ok(r.run === 0, '«уменьшение движения»: анимаций нет');
      ok(r.title === '1' && r.lines, '«уменьшение движения»: сразу последний кадр (всё построение, название)');
      await page.screenshot({ path: path.join(WORK, 'splash-reduce.png') });
      await ctx.close();
    }
  }

  ok(allErrs.length === 0, 'без ошибок JS ' + allErrs.slice(0, 5).join('; '));
  await browser.close();
  server.close();
  console.log(fails ? `\nНе прошло: ${fails} (прошло ${passed})` : `\nВсё прошло (${passed} проверок). Скриншоты — в .work/check/`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
