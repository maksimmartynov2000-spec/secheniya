// Проверки аккаунтов, входа по коду, окон «Ученик» и «Настройки». Разделы — те же, что в Fractions (образец версии 12), подогнаны под «Сечения».
// Подключает tools/check.js. Сервер — упрощённый (tests/fake-sync.js); прежний сервер, без аккаунтов, — sync.old.
const fs = require('fs');
const path = require('path');
const { fakeSync } = require('../tests/fake-sync');

module.exports = ({ job, ok, open, layoutOk, setVis, git, WORK, CODES, SYNC_ANY, V11 }) => {
const isList = (u) => /\/accounts$/.test(u); // /v1/sync и /v1/accounts
const again = async (T, page) => { await page.goto(T.url); await page.waitForFunction(() => window.__app.splashGone()); };
const rect = (page, s) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }, s);
const still = (page) => page.evaluate(async () => { await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))); await new Promise((r) => setTimeout(r, 60)); }); // анимации закончились
const openSet = async (page, name) => { if (await page.isVisible('#sheet:not(.out)')) { await page.click('#sheet [data-act="close"]'); await page.waitForTimeout(260); } await page.click('#tSet'); if (name) await page.click(`[data-act="setpage"][data-page="${name}"]`); };
const openPaste = async (page) => { await openSet(page, 'move'); await page.click('[data-act="paste"]'); };
const step = (page) => page.evaluate(() => { const e = document.querySelector('.start'); return e ? e.dataset.step : 'app'; });
const login = async (page, code) => { await page.fill('#inLogin', code); await page.press('#inLogin', 'Enter'); await page.waitForFunction(() => !window.__app.waiting(), null, { timeout: 40000 }); };
// чистое устройство: языки уже выбраны, профиля нет — сразу вход
const fresh = async (opt) => {
  const { viewport = { width: 393, height: 852 }, ...rest } = opt || {};
  const r = await open('аккаунты', viewport.width, viewport.height, Object.assign({ setup: 'entry' }, rest));
  await r.page.close();
  return r;
};
const accPage = async (T, sync, opt, st = {}) => {
  const { ctx } = await fresh(opt);
  await ctx.route(SYNC_ANY, async (route) => {
    const url = route.request().url(), text = route.request().postData(); (st.sent = st.sent || []).push([isList(url), text]);
    if (st.net === false) { await route.abort(); return; }
    const r = sync.handle(text, isList(url));
    if (st.slow) await new Promise((f) => setTimeout(f, st.slow));
    await route.fulfill({ status: r.status, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: JSON.stringify(r.json) }).catch(() => {});
  });
  const page = await ctx.newPage(); page.st = st; page.setDefaultTimeout(15000);
  page.errs = []; page.on('pageerror', (e) => page.errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await again(T, page);
  page.start = async (name) => { if (await page.isVisible('[data-act="nocode"]')) await page.click('[data-act="nocode"]'); await page.fill('#inName', name); await page.click('[data-act="start"]'); };
  // k верных ответов: сами нажатия по чертежу проверяют другие разделы
  page.solve = (n, k) => page.evaluate(([i, c]) => { for (let x = 0; x < c; x++) progResult(TYPES[i - 1].id, 'ok'); UI.mix = false; show('home'); }, [n, k]);
  page.idle = () => page.waitForFunction(() => !window.__app.ui.linking, null, { timeout: 40000 });
  page.code = async (c) => { if (!await page.isVisible('#inCloud')) { if (await page.isVisible('#sheet:not(.out)')) { await page.click('#sheet [data-act="close"]'); await page.waitForTimeout(260); } await page.click('#tMe'); } await page.fill('#inCloud', c); await page.press('#inCloud', 'Enter'); await page.idle(); };
  page.pick = async (a) => { await page.click(`[data-acc="${a}"]`); await page.idle(); };
  page.sw = async (a) => { if (!await page.isVisible('#sheet:not(.out)')) await page.click('#tMe'); await page.click(`[data-act="meacc"][data-acc="${a}"]`); await page.waitForFunction(() => !window.__app.waiting(), null, { timeout: 40000 }); await page.waitForTimeout(260); };
  page.rows = () => page.evaluate(() => [...document.querySelectorAll('[data-act="meacc"]')].map((b) => [...b.children].map((x) => x.textContent).join(': ')).join(' | '));
  page.act = async (a) => { await page.click(`#sheet [data-act="${a}"]`); await page.idle(); if (a === 'close') await page.waitForTimeout(260); };
  page.list = () => page.evaluate(() => Object.values(window.__app.db().profiles).map((p) => p.name + (p.cloud ? p.cloud.acc : '-') + ':' + Object.values(p.t).reduce((s, r) => s + r.n, 0)).sort().join(' '));
  page.who = () => page.evaluate(() => { const w = document.querySelector('#whoNow'); return w ? [...w.children].map((x) => x.textContent).join('') : ''; });
  page.saved = () => page.waitForFunction(() => Object.values(window.__app.db().profiles).every((p) => !p.cloud || (!p.cloud.dirty && !p.cloud.err)), null, { timeout: 15000 }).then(() => true, () => false);
  return page;
};
const accSrv = () => fakeSync(CODES.slice(0, 2));

job('аккаунты: окно «Ученик»', async (T) => {
  const [CODE] = CODES, sync = accSrv(), a = await accPage(T, sync);
  const list = (n) => (page) => page.waitForFunction((k) => document.querySelectorAll('[data-act="meacc"]').length === k && !/…/.test(document.querySelector('#cloud .plist').textContent), n, { timeout: 8000 }).catch(() => {});
  await a.start('Аня'); await a.solve(1, 3);
  ok(await a.who() === '', 'без кода на главном экране ничего лишнего');
  await a.click('#tMe'); ok(await a.isVisible('#inCloud') && await a.locator('#others').count() === 0 && await a.locator('[data-act="meacc"]').count() === 0, 'без кода: поле для кода, других учеников нет — блока нет');
  await a.code(CODE);
  ok(await a.locator('.accs .acc').count() === 3 && (await a.locator('.accs').textContent()).split('Пока пусто').length === 4 && a.st.sent.every(([l]) => l), 'после кода — три аккаунта, все пусты; прогресс ещё не ушёл');
  await a.act('close'); ok(await a.list() === 'Аня-:3', 'закрыли окно посреди выбора — ничего не изменилось');
  await a.code(CODE); await a.pick(1); ok(/добавится в аккаунт «На уроке»/.test(await a.textContent('#sheet')), 'в профиле есть прогресс — сказано, что с ним станет');
  a.st.net = false; await a.act('accgo'); ok(/Нет связи/.test(await a.textContent('#sheet .fb.no')) && await a.list() === 'Аня-:3', 'связь оборвалась — понятный текст, профиль прежний'); a.st.net = true;
  await a.act('accgo'); ok(await a.who() === 'АняНа уроке' && await a.list() === 'Аня1:3', 'подключили');
  // три строки
  await a.click('#tMe'); await list(3)(a); await a.saved();
  ok(await a.rows() === 'На уроке: сейчас | Домашка: пока пусто | Самостоятельно: пока пусто', 'три аккаунта: текущий и пустые: ' + await a.rows());
  await a.sw(1); ok(await a.isVisible('#sheet:not(.out)') && await a.list() === 'Аня1:3', 'касание текущего ничего не делает');
  // без связи новый аккаунт не открыть, прежний на месте
  a.st.net = false; await a.sw(2); ok(/Нет связи/.test(await a.textContent('#cloud .fb.no')) && await a.list() === 'Аня1:3' && await a.evaluate(() => !window.__app.waiting()), 'нет связи — понятный текст, ничего не изменилось'); a.st.net = true;
  const k = a.st.sent.length; await a.sw(2); ok(await a.list() === 'Аня1:3 Аня2:0' && await a.who() === 'АняДомашка' && await a.isHidden('#sheet'), '«Домашка» открылась сразу: отдельный профиль, то же имя, прогресс не перенёсся');
  ok(a.st.sent.slice(k).every(([, x]) => !x.includes('"base"') || JSON.parse(x).acc !== 2), 'прогресс «На уроке» в «Домашку» не уходил');
  await a.solve(2, 2);
  a.st.net = false; await a.sw(1); ok(await a.who() === 'АняНа уроке', 'без связи открытый раньше аккаунт переключается'); await a.click('#tMe'); await list(3)(a);
  ok(/Домашка: 2 задания/.test(await a.rows()), 'у другого аккаунта — число заданий'); a.st.net = true; await a.act('close'); await a.evaluate(() => window.dispatchEvent(new Event('online')));
  // имя — у всех аккаунтов кода
  await a.click('#tMe'); await a.act('rename'); ok(await a.evaluate(() => window.__app.busy() && document.activeElement.id === 'inRen'), 'меняют имя — обновление ждёт');
  await a.fill('#inRen', 'Анна'); await a.press('#inRen', 'Enter'); ok(await a.list() === 'Анна1:3 Анна2:2', 'имя поменялось у всех аккаунтов кода'); await a.act('close');
  // посреди микса
  await a.evaluate(() => { mixStart(['t1', 'b2', 'q1']); const m = own.get('mix'); m.items[0].r = 'ok'; m.k = 1; own.set('mix', m); own.set('last', 't1'); progResult('t1', 'ok'); UI.mix = false; show('home'); });
  await a.sw(2); ok(await a.list() === 'Анна1:4 Анна2:2' && await a.evaluate(() => !window.__app.me().run), 'посреди тренировки: в другом аккаунте её нет');
  await a.sw(1); ok(await a.isVisible('[data-a="mixgo"]') && await a.evaluate(() => window.__app.me().run.k === 1), 'вернулись — тренировка продолжается с того же места');
  // ответ пришёл, когда уже переключились
  a.st.slow = 1500; await a.click('#tMe'); await a.click('[data-act="meacc"][data-acc="3"]'); await a.waitForTimeout(100); await a.click('[data-act="meacc"][data-acc="2"]');
  ok(await a.who() === 'АннаДомашка', 'не дождались одного аккаунта — открыли другой'); await a.waitForTimeout(3600); ok(await a.who() === 'АннаДомашка' && await a.list() === 'Анна1:4 Анна2:2', 'опоздавший ответ ничего не открыл и не добавил');
  await a.solve(3, 1); await setVis(a, 'hidden'); await setVis(a, 'visible'); await a.sw(1); await a.waitForTimeout(2200); a.st.slow = 0; await a.saved();
  ok(await a.who() === 'АннаНа уроке' && await a.list() === 'Анна1:4 Анна2:3', 'сохранение «Домашки» пришло уже на «На уроке» — ничего не смешалось');
  // тот же код в «Настройках»
  await openSet(a, 'code'); await a.act('codeother'); await a.fill('#inCloud', CODE); await a.press('#inCloud', 'Enter'); ok(/уже введён/.test(await a.textContent('#sheet .fb.no')), 'тот же код второй раз — подсказка, где переключать'); await a.act('close');
  // код прогресса
  await a.sw(2); await a.evaluate(() => { navigator.share = undefined; }); await openSet(a, 'move'); await a.act('share'); const text = await a.inputValue('#outCode'); await a.act('close');
  const inside = JSON.parse(Buffer.from(text.split('.')[1], 'base64url').toString());
  ok(/^SEC1\./.test(text) && inside.a === 2 && Object.keys(inside).pop() === 'a' && inside.w === 'Анна' && !JSON.stringify(inside).includes(CODE), 'в коде прогресса — имя и номер аккаунта (последним), личного кода нет');
  await openPaste(a); await a.fill('#inCode', text); await a.act('readcode');
  ok(await a.locator('[data-act="merge"]').count() === 1 && /«Анна · Домашка»/.test(await a.textContent('[data-act="merge"]')), 'код из «Домашки» предлагают объединить только с «Домашкой»');
  await a.act('merge'); await a.saved(); ok(await a.list() === 'Анна1:4 Анна2:3', 'вставили — не удвоилось');
  // новое устройство
  const b = await accPage(T, sync, { viewport: { width: 834, height: 1194 }, colorScheme: 'dark' });
  await b.start('Аня'); await b.code(CODE); ok(/\(2\)/.test(await b.textContent('[data-act="accall"]')), 'новое устройство: «Получить все сразу (2)»');
  await b.act('accall'); ok(await b.list() === 'Аня1:4 Аня2:3' && await b.who() === 'АняНа уроке', 'код ввели один раз — оба профиля с прогрессом');
  await b.solve(4, 2); await setVis(b, 'hidden'); await b.saved(); await setVis(b, 'visible');
  await a.sw(1); await a.waitForTimeout(700); await a.saved(); ok(await a.list() === 'Анна1:6 Анна2:3', 'решённое на втором устройстве пришло в тот же аккаунт и только в него');
  // другой ученик
  await openSet(a, 'add'); await a.fill('#inNew', 'Ваня'); await a.press('#inNew', 'Enter'); await a.click('#tMe');
  ok(await a.locator('#others [data-act="switch"]').count() === 1 && await a.textContent('#others .who') === 'АннаНа урокеДомашка', 'другие ученики: два аккаунта Анны — одной строкой');
  await a.click('#others [data-act="switch"]'); await a.click('#tMe'); ok(await a.textContent('#others .who') === 'Ваня' && /^На уроке: |сейчас/.test(await a.rows()), 'и обратно: Ваня — в других учениках');
  await a.act('close');
  // отключение: у всех аккаунтов кода, прогресс и недосланное не теряются
  await openSet(a, 'code'); await a.act('codeoffask'); await a.act('codekeep'); ok(await a.evaluate(() => !!window.__app.me().cloud), 'передумали — код на месте');
  await a.act('codeoffask'); await a.act('codeoff'); await a.act('close'); ok(/Анна-:3 Анна-:6/.test(await a.list()), 'отключили — прогресс обоих аккаунтов остался на устройстве');
  await a.solve(6, 1); const cur = await a.evaluate(() => window.__app.me().left), other = 3 - cur;
  await a.code(CODE); await a.pick(cur); await a.act('accgo'); if (await a.isVisible('#sheet:not(.out)')) await a.act('close'); await a.saved();
  ok(await a.evaluate(() => Object.values(window.__app.db().profiles).length) === 3, 'подключили снова — тот же профиль, лишних нет');
  await a.click('#tMe'); await a.sw(other); await a.saved(); ok(await a.evaluate(() => Object.values(window.__app.db().profiles).length) === 3 && await a.evaluate(() => Object.values(window.__app.db().profiles).reduce((s, p) => s + Object.values(p.t).reduce((x, r) => x + r.n, 0), 0)) === 10, 'второй аккаунт — тоже прежний профиль; ничего не потеряно и не удвоено: ' + await a.list());
  ok(a.st.sent.concat(b.st.sent).every(([, x]) => !/Аня|Анна|Домашка|уроке/.test(x)), 'имя и название аккаунта на сервер не уходят');
  ok(a.errs.concat(b.errs).length === 0, 'без ошибок JS ' + a.errs.concat(b.errs).join('; '));
  for (const p of [a, b]) await p.context().close();
});

job('аккаунты: вход по коду', async (T) => {
  const [CODE] = CODES, sync = accSrv(), a = await accPage(T, sync);
  ok(await step(a) === 'code' && await a.isHidden('#inName'), 'новый ученик: сначала личный код');
  await a.press('#inLogin', 'Enter'); ok(/Введите код/.test(await a.textContent('.fb.no')) && a.st.sent === undefined, 'пустое поле — подсказка, запроса нет');
  await login(a, 'abc-1'); ok(/8 букв и цифр/.test(await a.textContent('.fb.no')) && await a.inputValue('#inLogin') === 'abc-1' && a.st.sent === undefined, 'не код — понятный текст, введённое на месте');
  // закрыли посреди входа — на каждом шаге
  await a.fill('#inLogin', 'abcd'); await again(T, a); ok(await a.inputValue('#inLogin') === 'abcd', 'закрыли, пока набирали код, — набранное на месте');
  await login(a, CODE.toLowerCase()); ok(await step(a) === 'acc' && await a.locator('.accs .acc').count() === 3 && await a.evaluate(() => window.__app.db().cur === null), 'код принят — выбор из трёх аккаунтов');
  await again(T, a); ok(await step(a) === 'acc', 'закрыли на выборе аккаунта — выбор на месте');
  await a.click('[data-act="loginback"]'); ok(await a.inputValue('#inLogin') === CODE.toLowerCase(), '«Другой код» — назад к коду, он не стёрт'); await login(a, CODE);
  await a.click('[data-acc="2"]'); ok(await step(a) === 'name' && /Домашка/.test(await a.textContent('.entry .who')), 'потом имя, выбранный аккаунт виден');
  await a.fill('#inName', 'Ан'); await again(T, a); ok(await step(a) === 'name' && await a.inputValue('#inName') === 'Ан' && /Домашка/.test(await a.textContent('.entry .who')), 'закрыли на имени — имя и аккаунт на месте');
  await a.fill('#inName', ''); await a.click('[data-act="start"]'); ok(await step(a) === 'name', 'без имени не пускает');
  await a.fill('#inName', 'Аня'); await a.press('#inName', 'Enter'); ok(await a.who() === 'АняДомашка' && await a.list() === 'Аня2:0' && await a.isHidden('#codeHint') && await a.evaluate(() => localStorage.getItem('sec:entry')) === null, 'главный экран: имя и аккаунт, подсказки о коде нет');
  await a.solve(1, 4); await setVis(a, 'hidden'); await a.saved(); await setVis(a, 'visible');
  await again(T, a); ok(await step(a) === 'app' && await a.who() === 'АняДомашка', 'дальше код не спрашивает');
  // второе устройство: прогресс приходит сам; связь пропала на имени
  const b = await accPage(T, sync); await login(b, CODE);
  ok(/4 задания/.test(await b.textContent('[data-acc="2"]')) && await b.locator('[data-act="loginall"]').count() === 0, 'новое устройство: видно, сколько сделано');
  await b.click('[data-acc="2"]'); b.st.net = false; await b.start('Аня'); ok(await b.who() === 'АняДомашка', 'связь пропала на имени — войти всё равно можно');
  await b.waitForFunction(() => /появится сам/.test(document.getElementById('toast').textContent), null, { timeout: 5000 }).catch(() => {}); ok(/появится сам/.test(await b.textContent('#toast')), 'и сказано, что прогресс загрузится сам');
  await b.solve(2, 3); b.st.net = true; await b.evaluate(() => window.dispatchEvent(new Event('online'))); await b.saved();
  ok(await b.list() === 'Аня2:7', 'связь вернулась: прежний прогресс пришёл, новый сложился, не удвоился');
  // все аккаунты сразу
  await b.sw(1); await b.solve(3, 2); await setVis(b, 'hidden'); await b.saved(); await setVis(b, 'visible');
  const c = await accPage(T, sync); await login(c, CODE); await c.click('[data-act="loginall"]');
  ok(/На урокеДомашка/.test(await c.textContent('.entry .who')), '«Получить все сразу»: оба аккаунта названы'); await c.start('Аня'); await c.saved();
  await c.waitForFunction(() => Object.values(window.__app.db().profiles).every((p) => Object.keys(p.t).length), null, { timeout: 5000 }).catch(() => {});
  ok(await c.list() === 'Аня1:2 Аня2:7' && await c.who() === 'АняНа уроке', 'все непустые — отдельными профилями с прогрессом');
  // связь пропала сразу после кода: выбрать аккаунты и войти можно, прогресс придёт потом
  const d = await accPage(T, sync); await login(d, CODE); d.st.net = false; await d.click('[data-act="loginall"]'); await d.start('Аня');
  ok(await step(d) === 'app' && await d.list() === 'Аня1:0 Аня2:0', 'связь пропала на выборе аккаунта — вошли, оба аккаунта открыты'); d.st.net = true; await d.evaluate(() => window.dispatchEvent(new Event('online'))); await d.saved();
  await d.waitForFunction(() => Object.values(window.__app.db().profiles).every((p) => Object.keys(p.t).length), null, { timeout: 8000 }).catch(() => {}); ok(await d.list() === 'Аня1:2 Аня2:7', 'связь вернулась — прогресс обоих пришёл');
  await d.context().close();
  const errs = [a, b, c, d].flatMap((p) => p.errs); ok(!errs.length, 'без ошибок JS ' + errs.join('; '));
  for (const p of [a, b, c]) await p.context().close();
});

job('аккаунты: вход без кода', async (T) => {
  const [CODE, CODE2] = CODES, sync = accSrv();
  const d = await accPage(T, sync); await d.click('[data-act="nocode"]');
  ok(/только на этом устройстве/.test(await d.textContent('.entry')), 'без кода: сказано, что прогресс только здесь'); await d.start('Оля');
  ok(await d.isHidden('#codeHint') && d.st.sent === undefined, 'сказал «нет кода» — подсказки нет, запросов нет'); await d.solve(1, 2);
  await d.code(CODE2); await d.pick(1); await d.act('accgo'); await d.saved(); { const r = sync.handle(JSON.stringify({ code: CODE2, app: 'sec' }), true).json.acc; ok(await d.list() === 'Оля1:2' && r[1].n === 2 && !r[2] && !r[3], 'код позже: накопленное перешло в выбранный аккаунт, не удвоилось ' + JSON.stringify(r) + await d.list()); }
  // код прогресса и личный код не путаются
  await d.evaluate(() => { navigator.share = undefined; }); await openSet(d, 'move'); await d.act('share'); const text = await d.inputValue('#outCode');
  const e = await accPage(T, sync); await e.fill('#inLogin', text); await e.click('[data-act="login"]');
  ok(/В коде: Оля/.test(await e.textContent('#sheet')) && e.st.sent === undefined, 'код прогресса в поле личного — приложение открывает его как код прогресса'); await e.click('[data-act="close"]');
  await e.click('[data-act="nocode"]'); await e.click('[data-act="paste"]'); await e.fill('#inCode', CODE); await e.click('[data-act="readcode"]'); ok(/Это личный код/.test(await e.textContent('#sheet .fb.no')), 'личный код в поле кода прогресса — понятная подсказка');
  await e.fill('#inCode', text); await e.click('[data-act="readcode"]'); await e.click('[data-act="addcode"]'); ok(/^Оля-:2$/.test(await e.list()) && await e.evaluate(() => localStorage.getItem('sec:entry')) === null, 'вход по коду прогресса работает');
  const errs = [d, e].flatMap((p) => p.errs); ok(!errs.length, 'без ошибок JS ' + errs.join('; '));
  for (const p of [d, e]) await p.context().close();
});

job('аккаунты: вход, ошибки сервера', async (T) => {
  const CODE = CODES[0], st = {}, ctx = (await fresh({})).ctx;
  const sync = fakeSync([CODE]); let mode = '';
  await ctx.route(SYNC_ANY, async (route) => {
    const text = route.request().postData(), url = route.request().url(); st.n = (st.n || 0) + 1;
    if (mode === 'net') { await route.abort(); return; }
    if (mode === 'hang') { st.held = route; return; }
    const head = { status: 500, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json' };
    if (mode === 'html') { await route.fulfill(Object.assign(head, { contentType: 'text/html', body: '<h1>502</h1>' })); return; }
    if (mode) { await route.fulfill(Object.assign(head, { body: JSON.stringify({ ok: 0, error: mode }) })); return; }
    const r = sync.handle(text, isList(url)); await route.fulfill(Object.assign(head, { status: r.status, body: JSON.stringify(r.json) }));
  });
  const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await again(T, page);
  for (const [m, re] of [['net', /Нет связи с сервером/], ['html', /Нет связи с сервером/], ['busy', /не отвечает/], ['app', /не отвечает/], ['often', /Слишком много попыток/], ['off', /отключён/], ['code', /Такого личного кода нет/]]) {
    mode = m; await login(page, 'ABCD-2345');
    ok(re.test(await page.textContent('.fb.no')) && await page.inputValue('#inLogin') === 'ABCD-2345' && await page.isEnabled('[data-act="login"]') && await page.isEnabled('[data-act="nocode"]'), `ошибка «${m}»: понятный текст, код на месте, обе кнопки работают`);
  }
  // сервер завис: ждать не обязательно
  mode = 'hang'; await page.fill('#inLogin', CODE); await page.click('[data-act="login"]');
  ok(/Проверяю/.test(await page.textContent('[data-act="login"]')) && await page.evaluate(() => window.__app.busy()), 'идёт проверка — видно, обновление ждёт');
  await page.click('[data-act="nocode"]'); ok(await step(page) === 'name', 'сервер завис — «У меня нет кода» работает');
  const r = sync.handle(JSON.stringify({ code: CODE, app: 'sec' }), true); await st.held.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: JSON.stringify(r.json) }); await page.waitForTimeout(300);
  ok(await step(page) === 'name' && await page.locator('.entry .who').count() === 0, 'опоздавший ответ экран не меняет');
  await page.fill('#inName', 'Аня'); await page.click('[data-act="start"]');
  ok(await step(page) === 'app' && await page.isVisible('#codeHint'), 'вошли без кода; код был набран, но не сработал — на главном напоминание');
  mode = ''; await page.click('[data-act="hintgo"]'); ok(await page.evaluate(() => document.activeElement.id === 'inCloud'), 'оно ведёт прямо к вводу кода');
  await page.fill('#inCloud', CODE); await page.press('#inCloud', 'Enter'); await page.click('[data-acc="1"]'); await page.waitForFunction(() => !window.__app.ui.linking);
  ok(await page.evaluate(() => window.__app.me().cloud.acc === 1) && await page.isHidden('#codeHint'), 'код введён позже — подключено, напоминания нет');
  ok(!errs.length, 'без ошибок JS ' + errs.join('; ')); await ctx.close();
  // сервер ещё без аккаунтов: выбора нет
  const old = fakeSync([CODE]); old.old = true; const o = await accPage(T, old); await login(o, CODE);
  ok(await step(o) === 'name' && /Самостоятельно/.test(await o.textContent('.entry .who')), 'прежний сервер — сразу имя, «Самостоятельно»'); await o.start('Аня'); await o.saved(); ok(await o.list() === 'Аня3:0', 'и вход работает');
  await o.context().close();
});

job('аккаунты: прежний сервер', async (T) => {
  const sync = fakeSync(CODES.slice(0, 2)), a = await accPage(T, sync); sync.old = true;
  
  await a.start('Аня'); await a.solve(1, 2); await a.code(CODES[0]);
  ok(await a.locator('.accs').count() === 0 && await a.list() === 'Аня3:2', 'выбора нет, профиль подключён сразу — в «Самостоятельно»');
  await a.sw(1); ok(/пока недоступен/.test(await a.textContent('#cloud .fb.no')) && await a.list() === 'Аня3:2', 'касание «На уроке» — понятный отказ, ничего не открылось');
  ok(a.st.sent.filter(([l]) => !l).every(([, t]) => !('acc' in JSON.parse(t))), 'поле acc прежнему серверу не уходит');
  sync.old = false; await a.sw(1); ok(await a.list() === 'Аня1:0 Аня3:2', 'сервер обновили — аккаунт открылся, прогресс в «Самостоятельно» на месте');
  ok(a.errs.length === 0, 'без ошибок JS ' + a.errs.join('; ')); await a.context().close();
});

for (const [w, h] of [[320, 568], [393, 852], [852, 393], [834, 1194]]) for (const scheme of ['light', 'dark']) {
  job(`аккаунты: вход, вид ${w}×${h} ${scheme}`, async (T) => {
    const sync = accSrv(), L = `вход ${w}×${h} ${scheme}`;
    const a = await accPage(T, sync, { viewport: { width: w, height: h }, colorScheme: scheme });
    const shot = async (name) => { await still(a); await layoutOk(a, L + ' ' + name, w); await a.screenshot({ path: path.join(WORK, `entry-${w}-${scheme}-${name}.png`) }); };
    // клавиатура закрывает низ: поле, текст ошибки и кнопка должны помещаться в то, что осталось (на iPhone SE первого поколения — около 300 px)
    const keyb = async (name, field, act) => {
      if (w !== 320) return;
      await a.setViewportSize({ width: w, height: 300 }); await a.focus(field); await a.keyboard.press('End'); await a.keyboard.type('A'); await a.evaluate((q) => document.querySelector(q).scrollIntoView({ block: 'center' }), act); await still(a);
      const [i, b, bar] = [await rect(a, field), await rect(a, `[data-act="${act.match(/"(.+)"/)[1]}"]`), await rect(a, '.bar')];
      ok(i.top >= bar.bottom && b.bottom <= 300, `${L} ${name}: с открытой клавиатурой видны и поле, и кнопка`);
      await a.screenshot({ path: path.join(WORK, `entry-${w}-${scheme}-${name}-клавиатура.png`) }); await a.keyboard.press('Backspace'); await a.setViewportSize({ width: w, height: h });
    };
    await shot('код'); await keyb('код', '#inLogin', '[data-act="login"]');
    await login(a, 'ABCD'); await shot('ошибка'); a.st.net = false; await login(a, CODES[0]); await shot('нет связи'); await keyb('нет связи', '#inLogin', '[data-act="login"]'); a.st.net = true;
    await a.click('[data-act="nocode"]'); await shot('имя без кода'); await keyb('имя', '#inName', '[data-act="start"]'); await a.click('[data-act="loginback"]');
    // два непустых аккаунта
    const z = await accPage(T, sync); await login(z, CODES[0]); await z.click('[data-acc="1"]'); await z.start('Аня'); await z.solve(1, 2); await z.sw(2); await z.solve(1, 1); await setVis(z, 'hidden'); await z.saved(); await z.context().close();
    await login(a, CODES[0]); await shot('аккаунты'); await a.click('[data-act="loginall"]'); await shot('имя с кодом');
    ok(!a.errs.length, L + ': без ошибок JS ' + a.errs.join('; ')); await a.context().close();
  });
}

for (const [w, h] of [[320, 568], [393, 852], [852, 393]]) for (const scheme of ['light', 'dark']) {
  job(`аккаунты: вид ${w}×${h} ${scheme}`, async (T) => {
    const sync = accSrv(), L = `аккаунты ${w}×${h} ${scheme}`, a = await accPage(T, sync, { viewport: { width: w, height: h }, colorScheme: scheme });
    const shot = async (page, name) => { await still(page); await layoutOk(page, L + ' ' + name, w); await page.screenshot({ path: path.join(WORK, `acc-${w}-${scheme}-${name}.png`) }); };
    const tight = async (name) => ok(await a.evaluate(() => { const s = document.getElementById('sheet'), r = s.getBoundingClientRect().right; return s.scrollWidth <= s.clientWidth && [...s.querySelectorAll('.card *')].every((e) => e.getBoundingClientRect().right <= e.closest('.card').getBoundingClientRect().right + 0.5 && e.scrollWidth <= e.clientWidth + 1 || /^(INPUT|B|SPAN)$/.test(e.tagName) && e.getBoundingClientRect().right <= r - 16); }), `${L} ${name}: ничего не вылезает за карточку`);
    const long = 'Александра-Константина Оченьдлиннаяфамилия';
    await a.start(long); await a.solve(1, 2); await a.click('#tMe'); await shot(a, 'без кода'); await a.code(CODES[0]); await shot(a, 'пусто');
    await a.pick(3); await shot(a, 'добавится'); await a.act('accgo'); await a.evaluate(() => { document.getElementById('toast').hidden = true; }); await shot(a, 'главный');
    await a.sw(2); await a.solve(2, 1); await a.evaluate(() => { document.getElementById('toast').hidden = true; });
    await a.evaluate(() => window.dispatchEvent(new Event('online'))); await a.saved();
    await a.click('#tMe'); await a.waitForTimeout(400); await tight('ученик'); await shot(a, 'ученик'); await a.act('rename'); await shot(a, 'имя'); await a.act('close');
    a.st.net = false; await a.sw(1); await a.evaluate(() => document.querySelector('#sheet .fb.no').scrollIntoView({ block: 'center' })); await shot(a, 'нет связи'); a.st.net = true;
    for (const s of ['', 'code', 'move', 'copies', 'add']) { await openSet(a, s); await tight('настройки ' + s); await shot(a, 'настройки ' + s); }
    await openSet(a, 'code'); await a.act('codeoffask'); await shot(a, 'отключить'); await openSet(a, 'add'); await a.fill('#inNew', 'Ваня'); await a.act('addok'); await a.click('#tMe'); await a.evaluate(() => document.getElementById('others').scrollIntoView({ block: 'end' })); await shot(a, 'другие');
    await a.click('#others [data-act="switch"]'); await a.evaluate(() => { const p = window.__app.me(); p.name = 'Аня'; }); await a.click('#tMe'); await a.waitForTimeout(400); await shot(a, 'обычное');
    if (w === 393) ok(await a.evaluate(() => { const e = document.getElementById('sheet'); return e.scrollHeight <= e.clientHeight; }) && await a.locator('#others').count() === 1, `${L}: окно «Ученик» целиком, без прокрутки, даже с другим учеником`);
    const b = await accPage(T, sync, { viewport: { width: w, height: h }, colorScheme: scheme });
    await b.start('Аня'); await b.code(CODES[0]); await b.evaluate(() => { document.getElementById('sheet').scrollTop = 9999; }); await shot(b, 'все'); await b.pick(3); await shot(b, 'ещё');
    // контраст названий аккаунтов на своей подложке
    const low = await a.evaluate(() => {
      const over = ([r, g, b, a = 1], p) => [r, g, b].map((v, i) => v * a + p[i] * (1 - a)), rgb = (s) => s.match(/[\d.]+/g).map(Number), lum = (c) => { const [r, g, x] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * x; };
      return [1, 2, 3].map((n) => { const e = document.createElement('span'); e.className = 'pill a' + n; e.textContent = 'x'; document.querySelector('#app main').appendChild(e); const s = getComputedStyle(e), [p, q] = [lum(rgb(s.color).slice(0, 3)), lum(over(rgb(s.backgroundColor), rgb(getComputedStyle(document.body).backgroundColor)))]; e.remove(); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); }).filter((x) => x < 4.5);
    });
    ok(!low.length, `${L}: названия аккаунтов читаются (контраст ≥ 4,5) ${low.join(', ')}`);
    ok(a.errs.concat(b.errs).length === 0, `${L}: без ошибок JS ${a.errs.concat(b.errs).join('; ')}`);
    await a.context().close(); await b.context().close();
  });
}

// ---------- переход с версии 11 (коммит b5fb577) ----------
const v11 = async (T, run) => { const now = T.files.get('/'), old = git('show', V11 + ':index.html'); if (!ok(old, `в истории есть версия 11 (${V11})`)) return; T.files.set('/', old); await run(() => T.files.set('/', now)); };
const prog11 = (page) => page.evaluate(() => { const p = window.__app.prog(); return JSON.stringify([p.t, p.l, p.cloud && p.cloud.dev, p.cloud && p.cloud.code]); });
const work11 = (page) => page.evaluate(() => { progResult('t1', 'ok'); progResult('t1', 'bad'); progResult('b4', 'ok'); lessonDone('how'); });
job('обновление с версии 11 без облака', (T) => v11(T, async (update) => {
  const a = await accPage(T, accSrv(), { setup: Object.assign(['de', 'fr'], { entry: true }) });
  ok(await a.evaluate(() => +window.__app.VERSION) === 11, 'сначала — версия 11');
  await work11(a); await a.evaluate(() => { UI.lesson = 'trace'; show('lesson'); }); await a.click('[data-a="snext"]');
  const was = await prog11(a), h = await a.textContent('.lh'); update(); await again(T, a);
  ok(await prog11(a) === was && await a.evaluate(() => Object.keys(window.__app.db().profiles).length === 1 && !window.__app.me().cloud && !LANG.first && LANG.ui === 'de' && LANG.task === 'fr'), 'прогресс и языки те же, вопросов нет');
  ok(await a.textContent('.lh') === h, 'открытый урок на месте');
  await a.click('.back'); if (await a.isVisible('.back')) await a.click('.back');
  ok(await a.isVisible('#codeHint') && a.st.sent === undefined, 'на главной — подсказка про личный код, на сервер ничего не ушло');
  await layoutOk(a, 'подсказка', 393); await a.screenshot({ path: path.join(WORK, 'entry-hint.png') });
  await a.click('[data-act="hintgo"]'); await a.click('#sheet [data-act="close"]'); await a.waitForTimeout(260); ok(await a.isVisible('#codeHint'), 'посмотрел и вышел — подсказка ещё есть');
  await a.click('[data-act="hintoff"]'); ok(await a.isHidden('#codeHint'), 'закрыл — нет'); await again(T, a); ok(await a.isHidden('#codeHint'), 'и больше не появляется');
  ok(!a.errs.length, 'без ошибок JS ' + a.errs.join('; ')); await a.context().close();
}));
job('обновление с версии 11 с облаком', (T) => v11(T, async (update) => {
  const sync = accSrv(), st = {}; sync.old = true;
  const a = await accPage(T, sync, {}, st);
  await work11(a); await a.click('[data-a="prog"]'); await a.click('[data-a="cloudin"]'); await a.fill('#incloud', CODES[0]); await a.press('#incloud', 'Enter'); await a.idle(); await a.waitForFunction(() => { const c = window.__app.prog().cloud; return c && !c.dirty; });
  await a.click('[data-a="close"]'); await a.waitForTimeout(300);
  st.net = false; await a.evaluate(() => { for (let i = 0; i < 3; i++) progResult('h2', 'ok'); UI.type = 'b3'; show('task', { seed: 31 }); document.querySelector('[data-a="step1"]').click(); });
  const was = await prog11(a), acts = await a.evaluate(() => JSON.stringify(UI.cons.acts)), k = st.sent.length;
  update(); sync.old = false; await again(T, a);
  ok(await prog11(a) === was, 'обновились: числа и номер устройства прежние'); ok(await a.evaluate(() => UI.view === 'task' && UI.task.seed === 31 && JSON.stringify(UI.cons.acts)) === acts, 'начатое построение на месте');
  st.net = true; await a.evaluate(() => window.dispatchEvent(new Event('online'))); await a.saved(); await a.evaluate(() => show('home'));
  ok(await a.isHidden('#sheet') && await a.who() === 'УченикСамостоятельно' && await a.list() === 'Ученик3:6' && sync.users.get(CODES[0]).dev.size === 1, 'ничего не спросили: «Самостоятельно», неотправленное дошло, не удвоилось: ' + await a.list());
  ok(st.sent.slice(k).every(([l, t]) => !l && !('acc' in JSON.parse(t))), 'запросы такие же, как у версии 11');
  await a.click('#tMe'); await still(a); await a.screenshot({ path: path.join(WORK, 'acc-v11.png') });
  ok(!a.errs.length, 'без ошибок JS ' + a.errs.join('; ')); await a.context().close();
}));
};
