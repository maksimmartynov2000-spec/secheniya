// ===== Хранение и прогресс =====
// Ключи sec:… в localStorage (на github.io у всех приложений владельца один адрес).
// Прогресс по типу: n — попыток, ok — решено верно, st — серия верных подряд (с первой проверки, без «Решения»),
// m — освоено (серия дошла до MASTER_N), ts — время последнего изменения.
// sec:prog = { t: {тип: запись}, l: {урок: 1}, cloud: подключение к облаку (36-cloud.js; нет — не подключён),
//              imp: правда, если загружали код SEC1 или подключались к облаку раньше }

const KEY = 'sec:';
const MASTER_N = 3;
let saveFail = false;
const store = {
  get(k, def) { try { const v = localStorage.getItem(KEY + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (e) { saveFail = true; return false; } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch (e) { /* нет хранилища */ } },
};

function progLoad() {
  const p = store.get('prog', null);
  return sanitizeProg(p) || { t: {}, l: {} };
}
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
  if (p.imp) out.imp = true;
  return out;
}
let PROG = null;
const prog = () => (PROG || (PROG = progLoad()));
const progSave = () => { saveFail = !store.set('prog', prog()); };
// копия прогресса перед загрузкой кода и подключением облака
const progBackup = () => store.set('prog-backup', { t: prog().t, l: prog().l });
const tp = (id) => prog().t[id] || { n: 0, ok: 0, st: 0, m: 0, ts: 0 };

// результат задания: 'ok' — верно с первой проверки без решения; 'bad' — неверно или открыто решение
function progResult(id, res) {
  const r = recordResult(prog(), id, res);
  progSave();
  cloudLater();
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
function lessonDone(id) { if (!prog().l[id]) { recordLesson(prog(), id); progSave(); cloudLater(); } }

// ---- код прогресса: SEC1.<base64url JSON>.<контрольная сумма> ----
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
  p = p || prog();
  const t = {};
  Object.keys(p.t).forEach((id) => { const r = p.t[id]; if (r.n || r.m) t[id] = [r.n, r.ok, r.st, r.m, Math.round(r.ts / 1000)]; });
  const body = b64e(JSON.stringify({ v: 1, t, l: Object.keys(p.l) }));
  return 'SEC1.' + body + '.' + fnv(body);
}
// разбор кода → прогресс или {err}
function progParse(code) {
  const s = String(code || '').replace(/\s+/g, '');
  const m = s.match(/SEC1\.([A-Za-z0-9_-]+)\.([0-9a-f]{6})/);
  if (!m) return { err: 'Это не код прогресса «Сечений». Код начинается с SEC1.' };
  if (fnv(m[1]) !== m[2]) return { err: 'Код скопирован не целиком или с ошибкой. Скопируйте его ещё раз.' };
  let j;
  try { j = JSON.parse(b64d(m[1])); } catch (e) { return { err: 'Код повреждён.' }; }
  const p = { t: {}, l: {} };
  if (j && j.t) Object.keys(j.t).forEach((id) => { const a = j.t[id]; if (Array.isArray(a)) p.t[id] = { n: a[0], ok: a[1], st: a[2], m: a[3], ts: (a[4] || 0) * 1000 }; });
  if (j && Array.isArray(j.l)) j.l.forEach((id) => { p.l[id] = 1; });
  return sanitizeProg(p) || { err: 'Код повреждён.' };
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
// что изменится при объединении — строки для показа
function progDiff(a, b) {
  const m = progMerge(a, b), out = [];
  TYPES.forEach((T) => {
    const x = a.t[T.id] || { n: 0, ok: 0, m: 0 }, y = m.t[T.id];
    if (!y) return;
    const parts = [];
    if (y.ok !== x.ok) parts.push(`решено ${x.ok} → ${y.ok}`);
    if (y.m && !x.m) parts.push('освоено');
    if (parts.length) out.push(`${SECTIONS.find((s) => s.id === T.sec).title} · ${T.name}: ${parts.join(', ')}`);
  });
  const nl = Object.keys(m.l).filter((id) => !a.l[id]).length;
  if (nl) out.push(`Учебник: пройдено уроков +${nl}`);
  return { merged: m, lines: out };
}
