// ===== Прогресс в облаке =====
// По желанию: ученик вводит личный код в окне «Прогресс» — прогресс сохраняется на сервере и складывается с другими
// его устройствами. Без кода, без связи и при любой ошибке сервера всё работает на устройстве, как раньше.
// На сервер уходят только личный код, случайный номер устройства и счётчики. Перенесено из тренажёра Fractions.
//
// Прогресс p = { t, l, cloud?, imp? } лежит в sec:prog целиком: ответ и его учёт для облака записываются вместе.
// p.t и p.l — всегда общий итог, который видит ученик. Рядом — p.cloud:
//   { code, dev, own, base, paste, at, err, dirty }
//   own   — всё, что сделано на этом устройстве после подключения (весь счёт, а не прибавка: повторять запрос безопасно)
//   base  — прогресс до подключения, paste — прогресс из загруженного кода SEC1; уходят, пока сервер не ответит «ok»
//   at — когда сохранено (мс), err — последняя ошибка, dirty — есть неотправленное
// p.imp — правда, если загружали код SEC1 или подключались раньше.
// Ответ сервера { own, rest } только поднимает итог (progMerge — по максимуму), уменьшить его он не может.
//
// Срез для сервера: { номер темы: [n, ok, st, m, t] }: m — день освоения (0 — не освоено), t — минуты; счёт от 1 января 2026.
// Урок — тоже тема: n > 0 — пройден. Дней (d) и миксов (x) в «Сечениях» нет — уходят пустыми.
const CLOUD_URL = 'https://trainer-sync.math-trainers.workers.dev/v1/sync';
const CLOUD_APP = 'sec';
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
// поднять итог p до src: сам объект p остаётся тем же
function progRaise(p, src) { const m = progMerge(p, src); p.t = m.t; p.l = m.l; }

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
// Если в прогрессе уже есть чужой код SEC1 или прежнее подключение (p.imp), часть его могла уже попасть на сервер.
// Тогда он уходит как paste: сервер поднимет итог до него, но не удвоит.
function newCloud(p, code) {
  const c = { code, dev: newDevice(), own: {}, base: null, paste: null, at: 0, err: '', dirty: true };
  c[p.imp || p.cloud ? 'paste' : 'base'] = sliceOf(p);
  return c;
}
function sanitizeCloud(c) {
  if (!c || typeof c !== 'object' || !normCloudCode(c.code) || !/^[a-z0-9]{8,32}$/.test(c.dev)) return null;
  return {
    code: normCloudCode(c.code), dev: c.dev, own: cleanSlice(c.own), base: c.base ? cleanSlice(c.base) : null, paste: c.paste ? cleanSlice(c.paste) : null,
    at: Number.isFinite(c.at) ? c.at : 0, err: typeof c.err === 'string' ? c.err : '', dirty: !!c.dirty,
  };
}
function cloudDrop(p) { delete p.cloud; p.imp = true; }

// ---------- счёт этого устройства (вызывают recordResult и recordLesson, когда общий итог уже обновлён) ----------
function cloudAnswer(p, id, correct, mastered) {
  const c = p.cloud, k = CLOUD_TYPE[id];
  if (!c || !k) return;
  const r = p.t[id], o = c.own[k] || (c.own[k] = [0, 0, 0, 0, 0]);
  o[0]++;
  if (correct) o[1]++;
  o[2] = r.st; o[4] = cloudMin(r.ts); // серия — та, что видит ученик
  if (mastered) o[3] = cloudDay(r.ts);
  c.dirty = true;
}
function cloudLesson(p, id) {
  const c = p.cloud, k = CLOUD_LESSON[id];
  if (!c || !k) return;
  c.own[k] = [1, 1, 0, 0, cloudMin(Date.now())];
  c.dirty = true;
}
function cloudPaste(p, src) { // загрузили код SEC1
  p.imp = true;
  if (p.cloud) { p.cloud.paste = maxSlices(p.cloud.paste, sliceOf(src)); p.cloud.dirty = true; }
}

// ---------- запрос и ответ ----------
const cloudWrap = (s) => ({ t: s, d: {}, x: [], c: null });
function cloudBody(c) {
  const b = { code: c.code, app: CLOUD_APP, device: c.dev, own: cloudWrap(c.own) };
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
async function cloudPost(text, leaving) {
  const res = await cloudOnce(text, leaving, 10000);
  // запрос иногда зависает в пути — пробуем ещё раз, дольше; повтор безопасен: сервер ничего не удваивает
  return res.error === 'net' && !leaving && navigator.onLine !== false ? cloudOnce(text, false, 20000) : res;
}
async function cloudOnce(text, leaving, ms) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const tm = setTimeout(() => ctl && ctl.abort(), ms);
  try {
    const r = await fetch(CLOUD_URL, { method: 'POST', body: text, headers: { 'Content-Type': 'text/plain' }, credentials: 'omit', referrerPolicy: 'origin', cache: 'no-store', keepalive: !!leaving, signal: ctl ? ctl.signal : undefined });
    const j = await r.json();
    if (j && j.ok && j.own && j.rest) return j;
    return { ok: 0, error: j && typeof j.error === 'string' ? j.error : 'busy' };
  } catch (e) { return { ok: 0, error: 'net' }; } finally { clearTimeout(tm); }
}

const CLOUD_ERR = {
  net: 'Нет связи с облаком. Прогресс сохранён на устройстве и отправится сам.',
  code: 'Такого личного кода нет. Проверьте код или спросите новый у репетитора.',
  off: 'Этот личный код отключён. Спросите у репетитора.',
  devices: 'К этому коду подключено слишком много устройств. Напишите репетитору.',
  often: 'Слишком много попыток подряд. Подождите минуту.',
};
const cloudErr = (e) => CLOUD_ERR[e] || 'Облако сейчас не отвечает. Прогресс сохранён на устройстве и отправится сам.';
const CLOUD_STOP = ['code', 'off', 'devices']; // само не пройдёт: пробуем только при запуске и по кнопке

// ---------- когда отправлять ----------
let cloudGoing = '';           // номер устройства, чей запрос сейчас идёт
let cloudTm = 0, cloudFails = 0;
let cloudShown = () => {};     // экран обновит 50-ui.js
async function cloudSync(how) { // how: 'force' — по кнопке и при запуске; 'leave' — приложение сворачивают
  const p = prog(), c = p.cloud;
  if (!c || (how !== 'force' && CLOUD_STOP.includes(c.err)) || (cloudGoing === c.dev && how !== 'leave')) return;
  cloudGoing = c.dev;
  const sent = cloudMark(c), before = JSON.stringify([p.t, p.l]);
  const res = await cloudPost(cloudBody(c), how === 'leave');
  if (cloudGoing === c.dev) cloudGoing = '';
  if (p.cloud !== c) return; // пока ждали, код сменили или отключили
  if (res.ok) { cloudFails = 0; cloudApply(p, c, sent, res); } else { cloudFails++; c.err = res.error; }
  progSave();
  cloudShown(before !== JSON.stringify([p.t, p.l]));
  if (c.dirty) cloudLater();
}
// после ответа — через 10 секунд; не вышло — всё реже, до 10 минут
function cloudLater() {
  if (cloudTm || !prog().cloud) return;
  cloudTm = setTimeout(() => { cloudTm = 0; cloudAuto(); }, Math.min(600000, 10000 * 2 ** Math.min(cloudFails, 6)));
}
const cloudAuto = (how) => { const c = prog().cloud; if (c && (how === 'force' || how === 'open' || c.dirty)) cloudSync(how); };
function cloudStart() {
  cloudAuto('force');
  document.addEventListener('visibilitychange', () => cloudAuto(document.visibilityState === 'visible' ? 'open' : 'leave'));
  window.addEventListener('pagehide', () => cloudAuto('leave'));
  window.addEventListener('online', () => { cloudFails = 0; cloudAuto('open'); });
}
// Подключиться к коду. Код сохраняется, только когда сервер его принял. → '' или текст ошибки
async function cloudLink(text) {
  const p = prog(), code = normCloudCode(text);
  if (!code) return 'В личном коде 8 букв и цифр, например ABCD-2345. Букв O, I, L и цифр 0, 1 в нём не бывает.';
  if (p.cloud && p.cloud.code === code) { await cloudSync('force'); return p.cloud && p.cloud.err ? cloudErr(p.cloud.err) : ''; }
  const c = newCloud(p, code), sent = cloudMark(c), was = JSON.stringify(sliceOf(p));
  const res = await cloudPost(cloudBody(c));
  if (!res.ok) return res.error === 'net' ? 'Нет связи с облаком. Код не сохранён — попробуйте, когда будет интернет.' : CLOUD_ERR[res.error] || 'Облако сейчас не отвечает. Попробуйте позже.';
  progBackup();
  const now = sliceOf(p);
  p.cloud = c;
  cloudApply(p, c, sent, res);
  if (JSON.stringify(now) !== was) { c.paste = now; c.dirty = true; cloudLater(); } // решено, пока шёл запрос
  progSave();
  return '';
}
