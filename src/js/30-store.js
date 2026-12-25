// ===== Хранение и прогресс =====
// Ключи sec:… в localStorage (на github.io у всех приложений владельца один адрес).
// sec:db = { v, cur, profiles: { id: профиль } }; sec:bak — три последние копии sec:db (раз в день и перед важными изменениями).
// Профиль = { id, who, t: {тип: запись}, l: {урок: 1}, cloud, left, off, imp }:
//   who — имя ('' — имени не спрашивали: до версии 12 его не было, на экране — «Ученик» на языке интерфейса);
//   cloud — подключение к облаку (36-cloud.js; нет — не подключён); left — аккаунт, из которого прогресс (есть, только если сейчас не подключён);
//   off — отключённое подключение: счёт устройства продолжается; imp — загружали код SEC1 или подключались раньше.
// Запись по типу: n — попыток, ok — решено верно, st — серия верных подряд (с первой проверки, без «Решения»),
//   m — освоено (серия дошла до MASTER_N), ts — время последнего изменения (мс).
// До версии 12 прогресс был один на устройство, в sec:prog. При первом запуске он становится профилем FIRST_ID; сам ключ остаётся как был.
// Начатое задание, тренировка, её настройки и последний тип — у каждого профиля свои (own).

const CODE_PREFIX = APP.code;
const MASTER_N = APP.master;
const FIRST_ID = 'p0'; // профиль из сохранений до версии 12: его ключи — прежние (sec:cur, sec:mix…), у остальных — с номером профиля
let saveFail = false;
const store = {
  get(k, def) { try { const v = localStorage.getItem(APP.key + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(APP.key + k, JSON.stringify(v)); return true; } catch (e) { saveFail = true; return false; } },
  del(k) { try { localStorage.removeItem(APP.key + k); } catch (e) { /* нет хранилища */ } },
};

function sanitizeProg(p) {
  if (!p || typeof p !== 'object') return null;
  const out = { t: {}, l: {} };
  const num = (x) => (Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
  if (p.t && typeof p.t === 'object') {
    for (const id of Object.keys(p.t)) {
      if (!TYPE[id]) continue;
      const r = p.t[id] || {};
      out.t[id] = { n: num(r.n), ok: num(r.ok), st: num(r.st), m: r.m ? 1 : 0, ts: num(r.ts) };
      if (out.t[id].ok > out.t[id].n) out.t[id].n = out.t[id].ok;
    }
  }
  if (p.l && typeof p.l === 'object') for (const id of Object.keys(p.l)) if (p.l[id]) out.l[id] = 1;
  const cloud = sanitizeCloud(p.cloud);
  if (cloud) out.cloud = cloud;
  else if (ACCS.includes(p.left)) out.left = p.left;
  const off = cloud ? null : sanitizeOff(p.off);
  if (off) out.off = off;
  if (p.imp) out.imp = true;
  return out;
}

// ---------- профили ----------
// Общие файлы (41–46) спрашивают у профиля name, topics, days и run — здесь это вычисляется и в хранилище не попадает.
const PROFILE = {
  get name() { return this.who || U('noName'); },
  set name(n) { n = String(n || '').trim().slice(0, 40); this.who = n === U('noName') ? '' : n; },
  get topics() { const o = {}; for (const id of Object.keys(this.t)) { const r = this.t[id]; o[id] = { n: r.n, ok: r.ok, m: r.m, t: cloudMin(r.ts) }; } return o; },
  get days() { const ts = Math.max(0, ...Object.values(this.t).map((r) => r.ts)); return ts ? { [dayKey(new Date(ts))]: 1 } : {}; }, // известен только последний день
  get run() { const m = store.get(ownKey(this, 'mix'), null); return m && Array.isArray(m.items) && m.k < m.items.length ? m : null; },
};
function newProfile(name) {
  const p = Object.create(PROFILE);
  p.id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  p.name = name; p.t = {}; p.l = {};
  return p;
}
function sanitizeProfile(raw) {
  const p = Object.assign(newProfile(raw && typeof raw.who === 'string' ? raw.who : ''), sanitizeProg(raw));
  if (raw && typeof raw.id === 'string') p.id = raw.id;
  return p;
}
let DB = { v: APP.dbv, cur: null, profiles: {} };
function loadDb() {
  const raw = store.get('db', null), db = { v: APP.dbv, cur: null, profiles: {} };
  if (raw && raw.profiles) {
    for (const id of Object.keys(raw.profiles)) { const p = sanitizeProfile(raw.profiles[id]); db.profiles[p.id] = p; }
    db.cur = db.profiles[raw.cur] ? raw.cur : Object.keys(db.profiles)[0] || null;
  }
  DB = db;
  if (!db.cur) fromOld();
  return db;
}
// Приложением уже пользовались до версии 12 — ничего не спрашиваем: всё сохранённое становится первым профилем
function fromOld() {
  if (!store.get('prog', null)) {
    if (LANG.first) { store.del('ui'); return; } // версию 11 закрыли на выборе языков: дальше — обычный вход
    if (store.get('entry', null) || !['ui', 'cur', 'mix', 'last'].some((k) => store.get(k, null) !== null)) return;
  }
  if (LANG.first) LANG.done();
  const p = sanitizeProfile(store.get('prog', null));
  p.id = FIRST_ID;
  DB.profiles[p.id] = p; DB.cur = p.id;
  saveDb();
}
function saveDb() { saveFail = !store.set('db', DB); }
const me = () => (DB.cur ? DB.profiles[DB.cur] : null);
function addProfile(name) { const p = newProfile(name); DB.profiles[p.id] = p; DB.cur = p.id; saveDb(); return p; }
const profileList = () => Object.values(DB.profiles).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
function totals(p) {
  let n = 0, ok = 0, m = 0;
  for (const r of Object.values(p.t)) { n += r.n; ok += r.ok; if (r.m) m++; }
  return { n, ok, m };
}
// своё у каждого профиля: cur — открытое задание, mix — тренировка, mixopt — её настройки, last — последний тип
const ownKey = (p, k) => (p.id === FIRST_ID ? k : k + '.' + p.id);
const own = {
  get(k, def) { const p = me(); return p ? store.get(ownKey(p, k), def) : def; },
  set(k, v) { const p = me(); return !!p && store.set(ownKey(p, k), v); },
  del(k) { const p = me(); if (p) store.del(ownKey(p, k)); },
};

// ---------- копии на устройстве: раз в день и перед важными изменениями (хранятся 3 последние) ----------
// why хранится по-русски, на экране — на языке интерфейса (WHY в 46-settings.js)
function backup(why) {
  const list = store.get('bak', []);
  list.push({ at: Date.now(), why, db: DB });
  while (list.length > 3) list.shift();
  store.set('bak', list);
}
function dailyBackup() {
  const list = store.get('bak', []), last = list.length ? list[list.length - 1].at : 0;
  if (dayKey(new Date(last)) !== dayKey() && me()) backup('копия за день');
}

const prog = () => me() || { t: {}, l: {} };
const tp = (id) => prog().t[id] || { n: 0, ok: 0, st: 0, m: 0, ts: 0 };

// результат задания: 'ok' — верно с первой проверки без решения; 'bad' — неверно или открыто решение
function progResult(id, res) {
  const p = me(), r = recordResult(p, id, res);
  saveDb();
  if (p.cloud) cloudLater();
  return r;
}
function recordResult(p, id, res) {
  const r = Object.assign({ n: 0, ok: 0, st: 0, m: 0, ts: 0 }, p.t[id]), was = r.m;
  r.n++;
  // 'hint' — решено верно, но с подсказкой: в «решено» идёт, серию не меняет
  if (res === 'ok') { r.ok++; r.st++; if (r.st >= MASTER_N) r.m = 1; } else if (res === 'hint') r.ok++; else r.st = 0;
  r.ts = Date.now();
  p.t[id] = r;
  cloudAnswer(p, id, res === 'ok' || res === 'hint', !was && !!r.m);
  return r;
}
function recordLesson(p, id) { p.l[id] = 1; cloudLesson(p, id); }
function lessonDone(id) { const p = me(); if (!p.l[id]) { recordLesson(p, id); saveDb(); if (p.cloud) cloudLater(); } }

// ---- код прогресса: SEC1.<base64url JSON>.<контрольная сумма> ----
// JSON: v, t, l — как в прежних версиях; дальше, если есть: w — имя, a — номер аккаунта (последним). Прежние версии лишнее пропускают.
function fnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 6);
}
function b64e(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64d(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
function progCode(p) {
  const t = {};
  Object.keys(p.t).forEach((id) => { const r = p.t[id]; if (r.n || r.m) t[id] = [r.n, r.ok, r.st, r.m, Math.round(r.ts / 1000)]; });
  const j = { v: 1, t, l: Object.keys(p.l) };
  if (p.who) j.w = p.who;
  if (accOf(p)) j.a = accOf(p);
  const body = b64e(JSON.stringify(j));
  return CODE_PREFIX + body + '.' + fnv(body);
}
// разбор кода → прогресс или {err}
function progParse(code) {
  const s = String(code || '').replace(/\s+/g, '');
  const m = s.match(/SEC1\.([A-Za-z0-9_-]+)\.([0-9a-f]{6})/);
  if (!m) return { err: U('pcNone') };
  if (fnv(m[1]) !== m[2]) return { err: U('pcSum') };
  let j;
  try { j = JSON.parse(b64d(m[1])); } catch (e) { return { err: U('pcBad') }; }
  const p = { t: {}, l: {} };
  if (j && j.t) Object.keys(j.t).forEach((id) => { const a = j.t[id]; if (Array.isArray(a)) p.t[id] = { n: a[0], ok: a[1], st: a[2], m: a[3], ts: (a[4] || 0) * 1000 }; });
  if (j && Array.isArray(j.l)) j.l.forEach((id) => { p.l[id] = 1; });
  if (j && typeof j.w === 'string') p.who = j.w;
  if (j) p.left = j.a;
  return sanitizeProfile(p);
}
const packProfile = progCode;
// для окна «Вставить код» (46-settings.js): профиль из кода или ошибка. Имени в коде нет (до версии 12) — считаем, что это нынешний ученик
function unpackCode(text) {
  const p = progParse(text);
  if (p.err) throw new Error(p.err);
  if (!p.who && me()) p.who = me().who;
  return p;
}
// объединение: счётчики — по максимуму, «освоено» не теряется, серия — из более свежей записи
function progMerge(a, b) {
  const out = { t: {}, l: Object.assign({}, a.l, b.l) };
  new Set(Object.keys(a.t).concat(Object.keys(b.t))).forEach((id) => {
    const x = a.t[id], y = b.t[id];
    if (!x || !y) { out.t[id] = Object.assign({}, x || y); return; }
    const newer = (y.ts || 0) > (x.ts || 0) ? y : x;
    out.t[id] = { n: Math.max(x.n, y.n), ok: Math.max(x.ok, y.ok), st: newer.st, m: x.m || y.m ? 1 : 0, ts: Math.max(x.ts || 0, y.ts || 0) };
  });
  return out;
}
// поднять итог p до src: сам объект p остаётся тем же
function progRaise(p, src) { const m = progMerge(p, src); p.t = m.t; p.l = m.l; }
const mergeProfile = progRaise;
