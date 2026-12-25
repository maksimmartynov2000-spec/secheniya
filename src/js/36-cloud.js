// ===== Прогресс в облаке =====
// По желанию: ученик вводит личный код при входе или в окне «Ученик» — прогресс этого профиля сохраняется на сервере и складывается
// с другими его устройствами. Без кода, без связи и при любой ошибке сервера всё работает на устройстве, как раньше.
// На сервер уходят только личный код, номер аккаунта, случайный номер устройства и счётчики: ни имени, ни заданий.
// Перенесено из Fractions (версия 8); своё здесь — срезы, номера тем и счёт устройства.
//
// p.t и p.l — всегда общий итог, который видит ученик. Рядом — p.cloud:
//   { code, acc, home, dev, own, base, paste, at, err, dirty }
//   acc   — аккаунт (35-accounts.js); home — аккаунт, куда ушёл прогресс, сделанный до подключения (для возврата копий), 0 — неизвестно
//   own   — всё, что сделано на этом устройстве после подключения (весь счёт, а не прибавка: повторять запрос безопасно)
//   base  — прогресс до подключения, paste — прогресс из загруженного кода SEC1; уходят, пока сервер не ответит «ok»
//   at — когда сохранено (мс), err — последняя ошибка, dirty — есть неотправленное
// Ответ сервера { own, rest } только поднимает итог (progMerge — по максимуму), уменьшить его он не может.
//
// Срез для сервера: { номер темы: [n, ok, st, m, t] }: m — день освоения (0 — не освоено), t — минуты; счёт от 1 января 2026.
// Урок — тоже тема: n > 0 — пройден. Дней (d) и миксов (x) в «Сечениях» нет — уходят пустыми.
const CLOUD_URL = 'https://trainer-sync.math-trainers.workers.dev/v1/sync';
const CLOUD_ACC_URL = CLOUD_URL.replace(/sync$/, 'accounts');
const CLOUD_APP = APP.id;
const CLOUD_EPOCH = Date.UTC(2026, 0, 1);
// Постоянные номера (до 99): по ним сервер узнаёт тип и урок. Не менять и не занимать заново, даже если тип или урок убрали.
// Новый тип — следующий свободный с 38, новый урок — с 74 (проверяет tests/cloud.js).
const CLOUD_TYPE = {
  t1: 1, t2: 2, t3: 3, t4: 4, t5: 5, t6: 6, t7: 7, t8: 8, t9: 9,
  b1: 10, b2: 11, b3: 12, b4: 13, b5: 14, b6: 15, b7: 16, b8: 17, b9: 18, b10: 19, b11: 20,
  r1: 21, r2: 22, r3: 23, r4: 24, r5: 25, q1: 26, q2: 27, q3: 28, q4: 29, q5: 30, q6: 31,
  h1: 32, h2: 33, h3: 34, o1: 35, o2: 36, x1: 37,
};
const CLOUD_LESSON = { how: 61, sec: 62, corner: 63, par: 64, trace: 65, ext: 66, face: 67, faces: 68, many: 69, parpl: 70, parln: 71, figs: 72, check: 73 };
const CLOUD_NUM = Object.create(null); // номер → ['t' | 'l', id]
for (const id in CLOUD_TYPE) CLOUD_NUM[CLOUD_TYPE[id]] = ['t', id];
for (const id in CLOUD_LESSON) CLOUD_NUM[CLOUD_LESSON[id]] = ['l', id];

// ---------- время: день — по часам устройства ----------
const cloudDay = (ms) => { const d = new Date(ms); return Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - CLOUD_EPOCH) / 864e5)); };
const cloudMin = (ms) => Math.max(0, Math.floor((ms - CLOUD_EPOCH) / 60000));

// ---------- срезы ----------
const emptySlice = () => ({});
function sliceOf(p) {
  const s = {};
  for (const id of Object.keys(p.t)) {
    const r = p.t[id], k = CLOUD_TYPE[id];
    // когда освоено, на устройстве не хранится — берём день последнего ответа
    if (k && r.n > 0) s[k] = [r.n, r.ok, r.st, r.m ? cloudDay(r.ts) : 0, cloudMin(r.ts)];
  }
  for (const id of Object.keys(p.l)) if (p.l[id] && CLOUD_LESSON[id]) s[CLOUD_LESSON[id]] = [1, 1, 0, 0, 0];
  return s;
}
// срез → прогресс (для progMerge)
function sliceProg(s) {
  const p = { t: {}, l: {} };
  for (const k of Object.keys(s)) {
    const [n, ok, st, m, t] = s[k], [kind, id] = CLOUD_NUM[k];
    if (kind === 'l') p.l[id] = 1;
    else p.t[id] = { n, ok, st, m: m ? 1 : 0, ts: t ? CLOUD_EPOCH + t * 60000 : 0 };
  }
  return p;
}
// срез из хранилища: оставить только понятное
function cleanSlice(raw) {
  const s = {}, int = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  if (!raw || typeof raw !== 'object') return s;
  for (const k of Object.keys(raw)) {
    const r = raw[k];
    if (CLOUD_NUM[k] && Array.isArray(r) && int(r[0])) s[k] = [int(r[0]), Math.min(int(r[1]), int(r[0])), int(r[2]), int(r[3]), int(r[4])];
  }
  return s;
}
// соединить два среза: num — как соединять счётчики; later(a, b) — правда, если серию брать из b
function joinSlices(a, b, num, later) {
  const s = Object.assign({}, a);
  for (const k of Object.keys(b)) {
    const p = a[k], q = b[k];
    s[k] = p ? [num(p[0], q[0]), num(p[1], q[1]), (later(p, q) ? q : p)[2], p[3] && q[3] ? Math.min(p[3], q[3]) : p[3] || q[3], Math.max(p[4], q[4])] : q;
  }
  return s;
}
const sliceNewer = (p, q) => q[4] > p[4];                                       // при равном времени верим первому — этому устройству
const sliceMore = (p, q) => q[0] > p[0] || (q[0] === p[0] && q[4] > p[4]);      // счёт устройства только растёт
const maxSlices = (a, b) => (a && b ? joinSlices(a, b, Math.max, sliceNewer) : a || b);
const addSlices = (a, b) => joinSlices(a, b, (x, y) => x + y, sliceNewer);

// ---------- личный код: 8 знаков, без похожих 0/O, 1/I/L ----------
const CLOUD_CYR = { А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', Р: 'P', С: 'C', Т: 'T', У: 'Y', Х: 'X' };
function normCloudCode(text) {
  const s = [...String(text || '').toUpperCase().replace(/[\s\-–—]/g, '')].map((c) => CLOUD_CYR[c] || c).join('');
  return /^[2-9A-HJKMNP-Z]{8}$/.test(s) ? s : null;
}
const showCloudCode = (s) => s.slice(0, 4) + '-' + s.slice(4);
function newDevice() {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return [...crypto.getRandomValues(new Uint8Array(20))].map((x) => abc[x % 36]).join('');
}

// ---------- подключение ----------
// Если в профиле уже есть прогресс из чужого кода SEC1 или из прежнего подключения (p.imp), часть его могла уже попасть
// на сервер. Тогда он уходит как paste: сервер поднимет итог до него, но не удвоит.
function newCloud(p, code, acc) {
  acc = acc || ACC_OLD;
  // прежние копии профиля без подключения — из этого же аккаунта, если до сих пор прогресс уходил только в него
  const home = p.cloud ? (p.cloud.home === acc ? acc : 0) : p.left ? 0 : acc;
  const all = sliceOf(p), c = { code, acc, home, dev: newDevice(), own: emptySlice(), base: null, paste: null, at: 0, err: '', dirty: true };
  c[p.imp || p.cloud ? 'paste' : 'base'] = all;
  return c;
}
function sanitizeCloud(c) {
  if (!c || typeof c !== 'object' || !normCloudCode(c.code) || !/^[a-z0-9]{8,32}$/.test(c.dev)) return null;
  const acc = c.acc === undefined ? ACC_OLD : c.acc; // до версии 8 аккаунтов не было
  if (!ACCS.includes(acc)) return null;
  return {
    code: normCloudCode(c.code), acc, home: c.home === undefined ? acc : ACCS.includes(c.home) ? c.home : 0, dev: c.dev, own: cleanSlice(c.own), base: c.base ? cleanSlice(c.base) : null, paste: c.paste ? cleanSlice(c.paste) : null,
    at: Number.isFinite(c.at) ? c.at : 0, err: typeof c.err === 'string' ? c.err : '', dirty: !!c.dirty,
  };
}
// Отключили. Счёт устройства продолжается в p.off: подключат тем же кодом к тому же аккаунту — отправится ровно то, чего на сервере нет.
// Самого кода в p.off нет, только метка, чтобы узнать его.
const codeTag = (code) => { let h = 2166136261; for (const x of APP.id + code) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0; return h % 65536; };
function cloudDrop(p) {
  const c = Object.assign({}, p.cloud, { tag: codeTag(p.cloud.code), err: '', dirty: true });
  delete c.code; delete p.cloud;
  p.off = c; p.left = c.acc; p.imp = true;
}
function sanitizeOff(o) {
  const c = o && Number.isInteger(o.tag) ? sanitizeCloud(Object.assign({}, o, { code: 'ABCD2345' })) : null; // код здесь — заглушка для проверки вида
  if (c) { delete c.code; c.tag = o.tag; }
  return c;
}
// подключение для профиля: прежнее, если вернулись к тому же коду и аккаунту, иначе новое
const linkTo = (p, code, acc) => (!p.cloud && p.off && p.off.tag === codeTag(code) && p.off.acc === acc
  ? sanitizeCloud(Object.assign({}, p.off, { code })) : newCloud(p, code, acc));
// Копию вернули: счёт устройства в ней старее, чем на сервере, и новые ответы потерялись бы. Поэтому — как новое устройство.
// was — профили до возврата: подключение берём оттуда (копия могла быть сделана раньше него). Но прогресс из копии возвращается
// только в свой аккаунт: если с тех пор аккаунт сменили, профиль снова подключается к тому, из которого копия.
function cloudAfterRestore(was) {
  const used = new Set();
  for (const id of Object.keys(DB.profiles)) {
    const p = DB.profiles[id], mine = p.cloud, now = was[id] ? was[id].cloud : mine;
    if (mine || (was[id] && was[id].imp)) p.imp = true;
    const acc = mine ? mine.acc : p.left || (now ? now.home : 0); // чей прогресс в копии
    const code = now && (mine && mine.acc !== now.acc ? mine.code : now.code);
    delete p.cloud; delete p.off; // счёт устройства в копии старый
    if (acc) p.left = acc;
    if (!now) continue;
    p.imp = true;
    if (!acc || used.has(code + acc)) continue; // чей — неизвестно или аккаунт уже занят: остаётся на устройстве, подключить можно вручную
    used.add(code + acc);
    p.cloud = Object.assign(newCloud(p, code, acc), { home: now.code === code ? now.home : 0 });
    delete p.left;
  }
}

// ---------- счёт этого устройства (вызывают recordResult и recordLesson, когда общий итог уже обновлён) ----------
function cloudAnswer(p, id, correct, mastered) {
  const c = p.cloud || p.off, k = CLOUD_TYPE[id];
  if (!c || !k) return;
  const r = p.t[id], o = c.own[k] || (c.own[k] = [0, 0, 0, 0, 0]);
  o[0]++;
  if (correct) o[1]++;
  o[2] = r.st; o[4] = cloudMin(r.ts); // серия — та, что видит ученик
  if (mastered) o[3] = cloudDay(r.ts);
  c.dirty = true;
}
function cloudLesson(p, id) {
  const c = p.cloud || p.off, k = CLOUD_LESSON[id];
  if (!c || !k) return;
  c.own[k] = [1, 1, 0, 0, cloudMin(Date.now())];
  c.dirty = true;
}
// незаконченная тренировка и начатое задание — из прежнего аккаунта: результаты уже в счёте, остальное убираем
function closeRun(p) { ['mix', 'cur', 'last'].forEach((k) => store.del(ownKey(p, k))); }
function cloudPaste(p, src) { // загрузили код SEC1
  p.imp = true;
  if (!p.cloud && !p.left && src.left) p.left = src.left;
  const c = p.cloud || p.off;
  if (c) { c.paste = maxSlices(c.paste, sliceOf(src)); c.dirty = true; }
}

// ---------- запрос и ответ ----------
const cloudWrap = (s) => ({ t: s, d: {}, x: [], c: null });
function cloudBody(c) {
  const b = { code: c.code, app: CLOUD_APP, device: c.dev, own: cloudWrap(c.own) };
  if (c.acc !== ACC_OLD) b.acc = c.acc; // без поля — «Самостоятельно»: так запрос понимает и прежний сервер
  if (c.base) b.base = cloudWrap(c.base);
  if (c.paste) b.paste = cloudWrap(c.paste);
  return JSON.stringify(b);
}
// sent — что было в c, когда запрос уходил: пока он шёл, ученик мог решить ещё или загрузить код
const cloudMark = (c) => ({ own: JSON.stringify(c.own), base: JSON.stringify(c.base), paste: JSON.stringify(c.paste) });
function cloudApply(p, c, sent, res) {
  const same = JSON.stringify(c.own) === sent.own;
  if (JSON.stringify(c.base) === sent.base) c.base = null;
  if (JSON.stringify(c.paste) === sent.paste) c.paste = null;
  c.own = joinSlices(c.own, cleanSlice(res.own.t), Math.max, sliceMore);
  progRaise(p, sliceProg(addSlices(c.own, cleanSlice(res.rest.t))));
  c.at = Date.now(); c.err = ''; c.dirty = !same || !!c.base || !!c.paste;
}
// → { ok, own, rest } или { ok: 0, error }: ошибка сервера или 'net' — нет связи
async function cloudPost(text, leaving, list) {
  const res = await cloudOnce(text, leaving, 10000, list);
  // запрос иногда зависает в пути — пробуем ещё раз, дольше; повтор безопасен: сервер ничего не удваивает
  return res.error === 'net' && !leaving && navigator.onLine !== false ? cloudOnce(text, false, 20000, list) : res;
}
async function cloudOnce(text, leaving, ms, list) { // list — спросить, какие есть аккаунты
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const tm = setTimeout(() => ctl && ctl.abort(), ms);
  try {
    const r = await fetch(list ? CLOUD_ACC_URL : CLOUD_URL, { method: 'POST', body: text, headers: { 'Content-Type': 'text/plain' }, credentials: 'omit', referrerPolicy: 'origin', cache: 'no-store', keepalive: !!leaving, signal: ctl ? ctl.signal : undefined });
    const j = await r.json();
    if (j && j.ok && (list ? j.acc : j.own && j.rest)) return j;
    return { ok: 0, error: j && typeof j.error === 'string' ? j.error : 'busy' };
  } catch (e) { return { ok: 0, error: 'net' }; } finally { clearTimeout(tm); }
}

const CLOUD_ERR = { net: 'ceNet', code: 'ceCode', off: 'ceOff', devices: 'ceDevices', often: 'ceOften' }; // ключи словаря
const cloudErr = (e) => U(CLOUD_ERR[e] || 'ceBusy');
const CLOUD_STOP = ['code', 'off', 'devices']; // само не пройдёт: пробуем только при запуске и по кнопке

// ---------- когда отправлять ----------
const cloudGoing = new Set();  // подключения (p.cloud), чьи запросы сейчас идут
let cloudTm = 0, cloudFails = 0;
let cloudShown = () => {};     // экран обновит 50-ui.js
async function cloudSync(p, how) { // how: 'force' — по кнопке и при запуске; 'leave' — приложение сворачивают
  const c = p && p.cloud;
  if (!c || (how !== 'force' && CLOUD_STOP.includes(c.err)) || (cloudGoing.has(c) && how !== 'leave')) return;
  cloudGoing.add(c);
  const sent = cloudMark(c), before = JSON.stringify([p.t, p.l]);
  const res = await cloudPost(cloudBody(c), how === 'leave');
  cloudGoing.delete(c);
  if (DB.profiles[p.id] !== p || p.cloud !== c) return; // пока ждали, код сменили или вернули копию
  if (res.ok) { cloudFails = 0; cloudApply(p, c, sent, res); } else { cloudFails++; c.err = res.error; }
  saveDb();
  cloudShown(before !== JSON.stringify([p.t, p.l]));
  if (c.dirty) cloudLater();
}
// после ответа — через 10 секунд; не вышло — всё реже, до 10 минут
function cloudLater() {
  if (cloudTm) return;
  cloudTm = setTimeout(() => { cloudTm = 0; cloudAll(); }, Math.min(600000, 10000 * 2 ** Math.min(cloudFails, 6)));
}
const cloudAll = (how) => { for (const p of Object.values(DB.profiles)) if (p.cloud && (how === 'force' || p.cloud.dirty || (how === 'open' && p.id === DB.cur))) cloudSync(p, how); };
function cloudStart() {
  cloudAll('force');
  document.addEventListener('visibilitychange', () => cloudAll(document.visibilityState === 'visible' ? 'open' : 'leave'));
  window.addEventListener('pagehide', () => cloudAll('leave'));
  window.addEventListener('online', () => { cloudFails = 0; cloudAll('open'); });
}
// ---------- аккаунты ----------
// Какие аккаунты есть на коде → { ok: 1, list: { 1: null | {n, ok, day}, 2, 3 } }; list: null — сервер ещё без аккаунтов
// (всё, что ему пришлют, он молча запишет в 3, поэтому 1 и 2 тогда не предлагаем); { ok: 0, error }
async function cloudAccounts(code) {
  const j = await cloudPost(JSON.stringify({ code, app: CLOUD_APP }), false, true);
  if (!j.ok) return j.error === 'path' ? { ok: 1, list: null } : j;
  const list = {}, int = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  for (const a of ACCS) { const r = j.acc[a]; list[a] = r && int(r.n) ? { n: int(r.n), ok: Math.min(int(r.ok), int(r.n)), day: Number.isInteger(r.day) && r.day >= 0 ? r.day : null } : null; }
  return { ok: 1, list };
}
const hasWork = (p) => Object.values(p.t).some((r) => r.n > 0) || Object.keys(p.l).length > 0;
// отключённый профиль с прогрессом этого аккаунта: его счёт продолжится, поэтому открываем его, а не новый
const cloudBack = (code, acc) => Object.values(DB.profiles).find((x) => !x.cloud && x.off && x.off.acc === acc && x.off.tag === codeTag(code));
const cloudTwin = (code, acc, but) => Object.values(DB.profiles).find((x) => x !== but && x.cloud && x.cloud.code === code && x.cloud.acc === acc);
// Что будет, если подключить профиль к аккаунту acc кода code:
//   taken — он уже открыт в другом профиле; same — и так подключён; join — прогресс профиля добавится в аккаунт;
//   move — смена аккаунта: прежний прогресс остаётся в облаке, на устройстве появляется прогресс нового, ничего не складывается;
//   apart — отключённый профиль с прогрессом другого аккаунта: не смешиваем, acc можно открыть только отдельным профилем
function cloudPlan(p, code, acc) {
  if (cloudTwin(code, acc, p)) return 'taken';
  if (p.cloud) return p.cloud.acc !== acc ? 'move' : p.cloud.code === code ? 'same' : 'join';
  return p.left && p.left !== acc && hasWork(p) ? 'apart' : 'join';
}
// Прочитать аккаунт, ничего в него не записывая
const cloudRead = (c) => cloudPost(cloudBody(Object.assign({}, c, { own: emptySlice(), base: null, paste: null })));
const linkErr = (e) => U(e === 'net' ? 'clNet' : CLOUD_ERR[e] || 'clBusy');
const sameErr = (e) => U(e === 'net' ? 'accErrNet' : CLOUD_ERR[e] || 'accErrBusy'); // не вышло, и ничего не изменилось
const takenErr = (code, acc, but) => accSay('accErrTaken', { name: cloudTwin(code, acc, but).name, a: acc });
const isProgressCode = (text) => String(text || '').toUpperCase().includes(APP.code);

// Подключить профиль к аккаунту кода. Код сохраняется, только когда сервер его принял. → '' или текст ошибки
async function cloudLink(p, text, acc) {
  const code = normCloudCode(text);
  if (!code) return isProgressCode(text) ? U('enIsProgress') : U('clBad');
  acc = acc || ACC_OLD;
  const plan = cloudPlan(p, code, acc), was = p.cloud;
  if (plan === 'taken') return takenErr(code, acc, p);
  if (plan === 'apart') return accSay('accApart', { name: p.name, a: p.left, b: acc });
  if (plan === 'same') { await cloudSync(p, 'force'); return p.cloud && p.cloud.err ? cloudErr(p.cloud.err) : ''; }
  if (plan === 'move') return cloudMove(p, code, acc);
  // Сначала только чтение. Прогресс уходит, когда выбор уже записан на устройстве: оборвалась связь — отправится в тот же аккаунт,
  // а не останется там навсегда, пока ученик выбирает другой.
  const res = await cloudRead(newCloud(p, code, acc));
  if (!res.ok) return linkErr(res.error);
  if (DB.profiles[p.id] !== p || p.cloud !== was || cloudTwin(code, acc, p)) return U('clFail');
  backup('перед подключением облака');
  const c = linkTo(p, code, acc); // сейчас, а не до запроса: пока ждали, ученик мог ответить ещё
  p.cloud = c; delete p.left; delete p.off;
  if (hasWork(p)) { saveDb(); await cloudSync(p, 'force'); } else { c.base = c.paste = null; cloudApply(p, c, cloudMark(c), res); saveDb(); }
  return '';
}
// Сменить аккаунт. Прежний прогресс уходит с экрана, только когда сервер подтвердил, что он сохранён целиком.
async function cloudMove(p, code, acc) {
  const was = p.cloud, old = was.acc;
  for (let i = 0; cloudGoing.has(was) && i < 350; i++) await new Promise((r) => setTimeout(r, 100));
  await cloudSync(p, 'force');
  const saved = () => p.cloud === was && !was.dirty && !was.err && !was.base && !was.paste;
  if (!saved()) return CLOUD_STOP.includes(was.err) ? cloudErr(was.err) : accSay('accErrUnsaved', { a: old });
  // Номер устройства прежний: счёт у каждого аккаунта на сервере свой, а вернёмся — продолжится тот же, без новых устройств
  const c = Object.assign(newCloud(p, code, acc), { dev: was.dev, base: null, paste: null, dirty: false, home: was.code === code ? was.home : 0 });
  const res = await cloudRead(c);
  if (!res.ok) return sameErr(res.error);
  if (DB.profiles[p.id] !== p || !saved() || cloudTwin(code, acc, p)) return accSay('accErrUnsaved', { a: old });
  backup('перед сменой аккаунта');
  closeRun(p);
  p.t = {}; p.l = {};
  delete p.imp; delete p.left; delete p.off;
  p.cloud = c;
  cloudApply(p, c, cloudMark(c), res);
  saveDb();
  return '';
}
// Открыть аккаунт отдельным профилем → { p } или { err }. still — нужен ли ещё ответ: нет — {} и ничего не добавлено
async function cloudOpen(name, code, acc, still) {
  if (cloudTwin(code, acc)) return { err: takenErr(code, acc) };
  const back = cloudBack(code, acc);
  if (back) { const err = await cloudLink(back, code, acc); return err ? { err: err === linkErr('net') ? sameErr('net') : err } : { p: back }; }
  const p = newProfile(name), c = newCloud(p, code, acc);
  c.base = null; c.dirty = false;
  const res = await cloudRead(c);
  if (still && !still()) return {};
  if (!res.ok) return { err: sameErr(res.error) };
  if (cloudTwin(code, acc)) return { err: takenErr(code, acc) };
  p.cloud = c;
  cloudApply(p, c, cloudMark(c), res);
  DB.profiles[p.id] = p; saveDb();
  return { p };
}
