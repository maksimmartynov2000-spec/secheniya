// Прогресс в облаке: номера тем, сложение устройств, повторы и потерянные ответы, коды SEC1, личный код, прежние сохранения.
// Сервер — упрощённый (tests/fake-sync.js), к настоящему проверка не обращается. Запуск: node tests/cloud.js
const { webcrypto } = require('crypto');
const load = require('./load');
const { fakeSync } = require('./fake-sync');
const G = load({ crypto: webcrypto, setTimeout: () => 0, clearTimeout() {} });
let fails = 0, passed = 0;
const ok = (c, what) => { if (c) passed++; else fails++; if (!c || process.argv.includes('-v')) console.log((c ? '  ✓ ' : '  ✗ ') + what); return c; };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const int = (n) => Math.floor(rnd() * n);
const CODE = 'ABCD2345';
const plain = (x) => JSON.parse(JSON.stringify(x));
const fresh = () => ({ t: {}, l: {} });
const sum = (p, f) => Object.values(p.t).reduce((a, r) => a + r[f], 0);
const n = (p) => sum(p, 'n');
const IDS = G.TYPES.map((t) => t.id), LES = G.LESSONS.map((l) => l.id);
const solve = (p, k, id, res) => { for (let i = 0; i < k; i++) G.recordResult(p, id || IDS[int(IDS.length)], res || ['ok', 'ok', 'ok', 'hint', 'bad'][int(5)]); };
// отправить; lost — ответ потерялся в пути; mid — что ученик сделал, пока запрос шёл
const send = (S, p, { lost, mid } = {}) => { const c = p.cloud, sent = G.cloudMark(c), r = S.handle(G.cloudBody(c)); if (mid) mid(); if (!lost && r.json.ok) G.cloudApply(p, c, sent, r.json); return r; };
const link = (S, p) => { p.cloud = G.newCloud(p, CODE); delete p.off; delete p.left; return send(S, p); };
const reload = (p) => G.sanitizeProg(plain(p));
const paste = (p, from) => { const src = G.progParse(G.progCode(from)); G.progRaise(p, src); G.cloudPaste(p, src); };

{ // номера: у каждого типа и урока свой, до 99; выданные номера не меняются никогда
  const was = 't1:1 t2:2 t3:3 t4:4 t5:5 t6:6 t7:7 t8:8 t9:9 b1:10 b2:11 b3:12 b4:13 b5:14 b6:15 b7:16 b8:17 b9:18 b10:19 b11:20 r1:21 r2:22 r3:23 r4:24 r5:25 q1:26 q2:27 q3:28 q4:29 q5:30 q6:31 h1:32 h2:33 h3:34 o1:35 o2:36 x1:37';
  const wasL = 'how:61 sec:62 corner:63 par:64 trace:65 ext:66 face:67 faces:68 many:69 parpl:70 parln:71 figs:72 check:73';
  const same = (s, map) => s.split(' ').every((x) => { const [id, k] = x.split(':'); return map[id] === +k; });
  ok(same(was, G.CLOUD_TYPE) && same(wasL, G.CLOUD_LESSON), 'выданные номера типов и уроков не изменились');
  ok(IDS.every((id) => G.CLOUD_TYPE[id]) && LES.every((id) => G.CLOUD_LESSON[id]), 'номер есть у каждого типа и урока');
  const all = Object.values(G.CLOUD_TYPE).concat(Object.values(G.CLOUD_LESSON));
  ok(new Set(all).size === all.length && all.every((k) => Number.isInteger(k) && k >= 1 && k <= 99), 'номера не повторяются, от 1 до 99');
}
// личный код
ok(G.normCloudCode(' abcd-2345 ') === CODE && G.normCloudCode('авсd 2345') === CODE && G.normCloudCode('КМНР-234А') === 'KMHP234A', 'личный код: дефис, пробелы, русские буквы');
ok(['', 'ABCD', 'ABCD0345', 'ABCDO345', 'ABCD23456', null, 5].every((x) => G.normCloudCode(x) === null), 'неверный личный код не проходит');
ok(G.showCloudCode(CODE) === 'ABCD-2345', 'вид личного кода');

{ // без облака запись результата — как в версии 8
  const p = fresh();
  for (const r of ['ok', 'hint', 'ok', 'bad', 'ok', 'ok', 'ok', 'bad']) G.recordResult(p, 'b4', r);
  const r = p.t.b4;
  ok(r.n === 8 && r.ok === 6 && r.st === 0 && r.m === 1 && !p.cloud, 'без облака счёт прежний: подсказка не меняет серию, ошибка обнуляет, освоение остаётся');
}
{ // два устройства, уроки
  const S = fakeSync([CODE]), a = fresh(), b = fresh();
  solve(a, 10); G.recordLesson(a, 'trace'); link(S, a); ok(n(a) === 10 && a.l.trace, 'подключение: прогресс до него на месте');
  link(S, b); ok(n(b) === 10 && b.l.trace === 1, 'второе устройство получило задания и уроки');
  solve(a, 5); solve(b, 7); G.recordLesson(b, 'par'); send(S, a); send(S, b); send(S, a);
  ok(n(a) === 22 && n(b) === 22 && a.l.par === 1 && sum(a, 'ok') === sum(b, 'ok'), `10 + 5 + 7 = 22 на обоих (${n(a)}, ${n(b)})`);
  for (let i = 0; i < 3; i++) { send(S, a); send(S, b); }
  ok(n(a) === 22 && n(b) === 22, 'повторы ничего не прибавляют');
  const j = JSON.parse(S.requests[S.requests.length - 1]);
  ok(Object.keys(j).every((k) => ['code', 'app', 'device', 'own', 'base', 'paste'].includes(k)) && j.app === 'sec', 'на сервер уходят только код, номер устройства и счётчики');
  ok(!Buffer.from(G.progCode(a).split('.')[1], 'base64url').toString().includes(CODE), 'в коде SEC1 нет личного кода');
}
{ // серия и освоение на двух устройствах: 2 верных на одном, 1 на другом
  const S = fakeSync([CODE]), a = fresh(), b = fresh();
  link(S, a); solve(a, 2, 't3', 'ok'); send(S, a); link(S, b);
  solve(b, 1, 't3', 'ok');
  ok(b.t.t3.m === 1 && b.cloud.own[3][3] > 300, 'серия продолжается на другом устройстве, тип освоен');
  send(S, b); send(S, a); ok(a.t.t3.m === 1 && a.t.t3.n === 3, 'освоение дошло до первого');
  solve(a, 1, 't3', 'bad'); send(S, a); ok(a.t.t3.st === 0 && a.t.t3.m === 1, 'ошибка сбрасывает серию, освоение остаётся');
}
{ // ответ, пока запрос идёт
  const S = fakeSync([CODE]), a = fresh(); solve(a, 3); link(S, a); solve(a, 2);
  send(S, a, { mid: () => solve(a, 4) });
  ok(n(a) === 9 && a.cloud.dirty, 'решённое во время запроса не пропало и ждёт отправки');
  send(S, a); ok(n(a) === 9 && !a.cloud.dirty, 'и отправлено');
}
{ // отключился, порешал, подключился снова — без удвоения
  const S = fakeSync([CODE]), a = fresh(); solve(a, 20); link(S, a); solve(a, 10); send(S, a);
  G.cloudDrop(a); solve(a, 5); link(S, a); send(S, a);
  ok(n(a) === 35, `переподключение: 35 (${n(a)})`);
  solve(a, 4); link(S, a); ok(n(a) === 39, `подключение поверх, с неотправленным: 39 (${n(a)})`);
}
{ // SEC1: ученик загрузил код с первого устройства на второе, потом подключился
  const S = fakeSync([CODE]), a = fresh(); solve(a, 20); link(S, a); solve(a, 10); send(S, a);
  const b = fresh(); paste(b, a); link(S, b); ok(n(b) === 30, `код SEC1, потом облако: 30, не удвоилось (${n(b)})`);
  solve(b, 5); send(S, b); send(S, a); paste(a, b); send(S, a); send(S, b);
  ok(n(a) === 35 && n(b) === 35, `код SEC1 при подключённом облаке: 35 (${n(a)}, ${n(b)})`);
}
{ // отказ сервера ничего не меняет
  const S = fakeSync([CODE]), a = fresh(); solve(a, 5); link(S, a); solve(a, 5);
  S.users.get(CODE).off = true; const was = JSON.stringify(a); send(S, a); ok(JSON.stringify(a) === was, 'код отключён — прогресс на устройстве тот же');
  S.users.get(CODE).off = false; send(S, a); ok(n(a) === 10, 'включили — дошло');
}
{ // мусор в ответе и в хранилище
  const a = fresh(); solve(a, 5); a.cloud = G.newCloud(a, CODE); solve(a, 5);
  const t = JSON.stringify([a.t, a.l]);
  for (const x of [{}, { t: 5 }, { t: { 1: 'x', 98: [5, 5, 5, 5, 5], constructor: [1, 1, 1, 1, 1] }, d: { q: [1] } }, { t: { 1: [NaN, -5] } }]) G.cloudApply(a, a.cloud, G.cloudMark(a.cloud), { ok: 1, own: x, rest: x });
  ok(JSON.stringify([a.t, a.l]) === t, 'непонятный ответ сервера не портит прогресс');
  const p = plain(a); p.cloud = { code: 'x' }; ok(!G.sanitizeProg(p).cloud && n(G.sanitizeProg(p)) === 10, 'испорченное подключение отбрасывается, прогресс остаётся');
}
{ // сохранение версии 8 читается без изменений
  const old = { t: { t1: { n: 5, ok: 4, st: 3, m: 1, ts: 1798000000000 }, h3: { n: 2, ok: 0, st: 0, m: 0, ts: 0 } }, l: { sec: 1 } };
  ok(JSON.stringify(G.sanitizeProg(plain(old))) === JSON.stringify(old), 'сохранение версии 8 читается без изменений');
  const S = fakeSync([CODE]), a = G.sanitizeProg(plain(old)), b = fresh(); link(S, a); link(S, b);
  ok(JSON.stringify(a.t) === JSON.stringify(old.t) && b.t.t1.m === 1 && b.t.t1.st === 3 && b.t.h3.n === 2 && b.l.sec === 1, 'и целиком переходит на другое устройство');
}
{ // размер запроса: сервер принимает 32 КБ, отвечает не больше 16
  const a = fresh();
  for (const id of IDS) a.t[id] = { n: 99999, ok: 99999, st: 99999, m: 1, ts: Date.now() };
  for (const id of LES) a.l[id] = 1;
  a.cloud = G.newCloud(a, CODE); a.cloud.own = G.sliceOf(a); a.cloud.paste = G.sliceOf(a);
  const t = G.cloudBody(a.cloud).length; ok(t < 16000, `самый большой запрос — ${t} знаков`);
}
// случайная жизнь: 3 устройства, потерянные запросы и ответы, перезагрузки, уроки, переподключения
let runs = 0;
for (let k = 0; k < 300; k++) {
  const S = fakeSync([CODE]), dev = [0, 1, 2].map(fresh), les = new Set();
  let total = int(30);
  solve(dev[0], total);
  for (const i of [0, 1, 2]) link(S, dev[i]);
  for (let step = 0; step < 25; step++) {
    const i = int(3), a = dev[i], what = int(11);
    if (what < 5) { const q = 1 + int(6); solve(a, q); total += q; }
    else if (what < 7) send(S, a, { lost: rnd() < 0.4 });
    else if (what === 7) { const q = int(3); send(S, a, { mid: () => solve(a, q) }); total += q; }
    else if (what === 8) dev[i] = reload(a);
    else if (what === 9) { const id = LES[int(LES.length)]; if (!a.l[id]) G.recordLesson(a, id); les.add(id); }
    else { send(S, a); link(S, a); }
  }
  for (let r = 0; r < 2; r++) dev.forEach((a) => send(S, a));
  if (dev.every((a) => n(a) === total && Object.keys(a.l).length === les.size && !a.cloud.dirty)) runs++;
  else if (fails < 3) ok(false, `случай ${k}: должно быть ${total}, а на устройствах ${dev.map(n).join(', ')}`);
}
ok(runs === 300, `300 случайных историй на трёх устройствах: сошлось ${runs}`);
console.log(fails ? `\nНе прошло: ${fails} (прошло ${passed})` : `\nВсё прошло (${passed} проверок)`);
process.exit(fails ? 1 : 0);
