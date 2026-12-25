// Проверка языков без браузера: словари полны, чужих букв нет, общие файлы ничего не знают про сечения; условия, шаги решения, «Один шаг»,
// «Найдите ошибку» и уроки — на всех языках и во всех 49 парах без дыр; имена точек в переводе те же, что в русском; русские тексты — буква в букву
// как в версии 10; docs/phrases.md свежая. Запуск: node tests/lang.js [заданий каждого типа, обычно 8]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const load = require('./load');
const G = load(), L = G.L10N, IDS = L.ids;
let fails = 0;
const ok = (cond, what) => { if (!cond) fails++; console.log((cond ? '  ✓ ' : '  ✗ ') + what); };
const list = (a) => (a.length ? ` — ${a.length}: ` + a.slice(0, 8).join('\n      ') : '');
const SRC = path.join(__dirname, '..', 'src', 'js');
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const forms = (v) => (typeof v === 'string' ? [v] : Object.values(v));
const holes = (v) => [...new Set(forms(v).join(' ').match(/\{\w+\}|\[(?:share|plus|dotsv?)\]/g) || [])].sort().join(' ');
const bare = (v) => holes(v).split(' ').filter((x) => !/^\{(b[A-Z]\w+|kErr|pLoad|app)\}$/.test(x)).join(' ');
const lang = (ui, task) => { G.LANG.ui = ui; G.LANG.task = task; };

// ---------- словари ----------
const ru = L.dict.ru, keys = Object.keys(ru), bad = { miss: [], holes: [], forms: [], alien: [], marks: [] };
const LATIN = ['name_', 'w', 'gE', 'parItem', 'gAll', 'dLine', 'dSolved'];
for (const id of IDS) {
  const d = L.dict[id];
  for (const k of keys) {
    if (d[k] === undefined) { bad.miss.push(id + ' ' + k); continue; }
    // названия кнопок в русском тексте склоняются и стоят словами («Одного шага»), в переводе — подстановкой: лишнее из NAMED — не ошибка
    if (holes(d[k]) !== holes(ru[k]) && bare(d[k]) !== bare(ru[k])) bad.holes.push(`${id} ${k}: ${holes(d[k])} вместо ${holes(ru[k])}`);
    if (typeof d[k] !== 'string') for (const n of [0, 1, 2, 5, 11, 21, 22, 100]) if (d[k][L.rules[id].plural(n)] === undefined) bad.forms.push(`${id} ${k} (${n})`);
    if (typeof d[k] !== typeof ru[k]) bad.forms.push(id + ' ' + k);
    const text = forms(d[k]).join(' ');
    if ((id !== 'ru' && /[а-яё]/i.test(text)) || (id !== 'zh' && /[\u3400-\u9fff]/.test(text)) || (id === 'zh' && !/[\u3400-\u9fff]/.test(text) && !LATIN.some((x) => k.startsWith(x)) && !/^[{}\w%/：\s]*$/.test(text))) bad.alien.push(id + ' ' + k);
    if (/'|"/.test(text.replace(/<[^>]*>/g, '')) || (id === 'fr' && / [:;?!»]/.test(text)) || / {2}|^\s|\s$/.test(text) || (id === 'zh' && /[\u3400-\u9fff][,;:?!]/.test(text))) bad.marks.push(id + ' ' + k);
    if ((id === 'fr' && /[«]\S/.test(text.replace(/«\u00a0/g, ''))) || (id !== 'fr' && id !== 'ru' && id !== 'es' && /[«»]/.test(text))) bad.marks.push(id + ' ' + k + ' (кавычки)');
  }
  for (const k of Object.keys(d)) if (ru[k] === undefined) bad.miss.push('ru ' + k);
}
ok(keys.length > 300 && !bad.miss.length, `все фразы (${keys.length}) есть на всех ${IDS.length} языках` + list(bad.miss));
ok(!bad.holes.length, 'подстановки и значки те же, что в русском' + list(bad.holes));
ok(!bad.forms.length, 'формы слова по числу есть для любого числа' + list(bad.forms));
ok(!bad.alien.length, 'кириллица только в русском, иероглифы только в китайском' + list(bad.alien));
ok(!bad.marks.length, 'кавычки и апострофы типографские, во французском пробелы перед знаками неразрывные' + list(bad.marks));

// имя прямой словами («the line through B parallel to A₁C₁») встаёт в те же фразы, что и «KL»: артикль и слово «прямая» не должны удваиваться
const twice = [];
for (const id of IDS.filter((x) => x !== 'ru')) for (const k of ['mSkew', 'mParal', 'mCross', 'mCrossF']) {
  const t = L.say(id, id, k, { a: L.say(id, id, 'lThru', { a: 'B', b: 'A₁C₁' }), b: 'KL', f: 'ABC', p: 'N' });
  if (/lines? the line|Geraden? die Gerade|droites? la droite|rectas? la recta|直线过/i.test(t)) twice.push(id + ' ' + t);
}
ok(!twice.length, 'прямая, названная словами, не ломает фразу' + list(twice));

// каждый ключ из кода есть в словаре, каждая своя фраза где-то нужна (общие для тренажёров могут быть лишними)
const code = fs.readdirSync(SRC).filter((f) => !/^0[2-7]-words|^02|^05-words/.test(f)).map(read).join('\n');
const used = [...code.matchAll(/\b(?:U|T|say|accSay)\('(\w+)'/g)].map((m) => m[1]).filter((k) => !/_$|^(poly|lvl|mxL|acc)$/.test(k) && k !== 'splash'); // splash — в общем drawLang, у «Сечений» он свой
ok(!used.filter((k) => ru[k] === undefined).length, 'все ключи из кода есть в словаре' + list(used.filter((k) => ru[k] === undefined)));
const own = [...(read('05-words.js') + read('06-words-steps.js')).matchAll(/^ {2}(\w+): \[/gm)].map((m) => m[1]);
const dead = own.filter((k) => !/^(fig|short|of|ofs|name)_|^(poly|lvl|mxL)\d$/.test(k) && !code.includes("'" + k + "'"));
ok(own.length > 220 && !dead.length, `лишних своих фраз нет (${own.length})` + list(dead));
// ключ не записан в двух файлах; у фраз аккаунтов и окон свои приставки, и каждая нужна
const keysOf = (f) => { const x = { ids: IDS, dict: {}, add: (id, d) => { x.dict[id] = Object.assign(x.dict[id] || {}, d); } }; new Function('window', read(f))({ L10N: x }); return Object.keys(x.dict.ru); };
const accK = keysOf('04-words-accounts.js'), sharedK = keysOf('04-words-shared.js'), twiceK = accK.filter((k) => own.includes(k) || sharedK.includes(k));
const SPARE = ['accReport']; // отчёта для репетитора в «Сечениях» нет
ok(!twiceK.length && accK.every((k) => /^(acc|en|me|set|whyMove)/.test(k)), 'фразы аккаунтов не повторяют другие ключи' + list(twiceK));
const deadK = accK.filter((k) => !/^acc\d$/.test(k) && !SPARE.includes(k) && !code.includes("'" + k + "'"));
ok(!deadK.length, 'каждая фраза аккаунтов нужна' + list(deadK));
const shared = read('04-words-accounts.js').split('(function (L) {')[1] + read('04-words-shared.js').split('(function (L) {')[1] + read('02-l10n.js').split('window.L10N =')[1];
ok(!/сечени|cross-section|Schnittfigur|截面|SEC1/i.test(shared), 'в общих файлах нет ни слова про сечения');
const det = [[['ru-RU'], 'ru'], [['en-AU'], 'en-GB'], [['en-US'], 'en-US'], [['de-CH'], 'de'], [['fr-CA'], 'fr'], [['es-419'], 'es'], [['zh-TW'], 'zh'], [['id-ID', 'en-US'], 'en-US'], [['id-ID'], 'en-GB'], [[], 'en-GB']];
ok(det.every(([a, b]) => L.detect(a) === b), 'язык устройства определяется, незнакомый — English (UK)');

// ---------- задания на всех языках ----------
// имена точек, рёбер и граней в тексте — в порядке появления не сверяем (порядок слов разный), только набор
const names = (s) => [...new Set((s.replace(/\bA (?=vertex|face)|\bC’est/g, '').replace(/\bSABCD\b|S-ABCD/g, 'SABCD').replace(/ABC(DEF|D)?-A₁/g, (m) => m.replace('-', '')).replace(/D-ABC/g, 'DABC').match(/(?:[A-Z]₁?)+(?![a-zà-ÿ])/g) || []))].filter((x) => x !== 'I').sort().join(' ');
const broken = (id, s) => /[{}]|undefined|NaN|null|\[object|\[\w{4,}\]| {2}|\s[.,]|\.\./.test(s) || !s.trim() || (id !== 'ru' && /[а-яё]/i.test(s)) || (id !== 'zh' && /[\u3400-\u9fff]/.test(s)) || (id === 'zh' && /[。，；：] |[\u3400-\u9fff] [\u3400-\u9fff]|[A-Z₀-₉] [\u3400-\u9fff]/.test(s))
  || (id === 'fr' && /(^|[\s(«])([Ll][ea]|[Dd]e|[Qq]ue|[Nn]e|[Ss]e|[Jj]e) [aeéèêiouyh]/.test(s)) || (id === 'es' && /\s(y h?i|o h?o)[a-z]/i.test(s)); // стыки: «le hexagone», «y iguales»
const N = +(process.argv[2] || 8), wrong = [];
let n = 0;
// всё, что приложение говорит про задание: [кто, функция]
function says(t) {
  const out = [['условие', 'task', () => G.taskText(t)], ['дано', 'task', () => G.givenText(t.fig, t.given)]];
  t.steps.forEach((s, i) => out.push(['шаг ' + i, 'ui', () => s.text]));
  if (t.err) out.push(['ошибка', 'ui', () => t.err.why]);
  else {
    const c = new G.Cons(t.fig, t.given, G.frameOf(t), t.cond);
    c.auto = t.seed % 2 === 0; // с подсказкой и без неё: без неё пересечения — отдельными шагами
    for (let k = 0; k < 30; k++) {
      const st = G.nextStep(t, c);
      if (!st) break;
      if (st.done) { out.push(['все вершины', 'ui', () => st.text]); break; }
      const r = c.step(st);
      if (!r.ok) break;
      const first = G.stepSay(t, c, st, r); // слова зависят только от хода: потом построение меняется, а в приложении сообщение уже другое
      const by = {};
      IDS.forEach((id) => { G.LANG.ui = id; by[id] = G.stepSay(t, c, st, r); });
      G.LANG.ui = 'ru';
      if (by.ru !== first) wrong.push('«Один шаг» считается по-разному');
      out.push(['один шаг ' + k, 'ui', () => by[G.LANG.ui]]);
    }
  }
  return out;
}
const old = [];
function every(t, what) {
  lang('ru', 'ru');
  const all = says(t), base = all.map((x) => x[2]());
  old.push([what, base]);
  for (const id of IDS) {
    lang(id, id);
    all.forEach(([k, , f], i) => {
      const s = f();
      n++;
      if (broken(id, s)) wrong.push(`${id} ${what}, ${k}: ${s}`);
      if (id !== 'ru' && s === base[i]) wrong.push(`${id} ${what}, ${k}: не переведено — ${s}`);
      if (names(s) !== names(base[i])) wrong.push(`${id} ${what}, ${k}: имена ${names(s)} вместо ${names(base[i])} — ${s}`);
      if (id !== 'ru' && s.length > 2.3 * base[i].length + 20) wrong.push(`${id} ${what}, ${k}: слишком длинно (${s.length} против ${base[i].length})`);
    });
  }
  // 49 пар: условие зависит только от языка заданий, объяснения — только от языка интерфейса
  const one = {};
  for (const ui of IDS) for (const task of IDS) {
    lang(ui, task);
    all.forEach(([k, side, f], i) => { const key = i + ' ' + (side === 'ui' ? ui : task), s = f(); if (one[key] === undefined) one[key] = s; else if (one[key] !== s) wrong.push(`${ui}/${task} ${what}, ${k}: зависит от другого языка`); });
  }
  lang('ru', 'ru');
}
const SEEDS = [];
for (const Ty of G.TYPES) for (let i = 0, s = 1; i < N && s < N * 6; s++) {
  const t = G.genTask(Ty.id, s * 7919);
  if (!t) continue;
  t.seed = s; i++;
  SEEDS.push([Ty.id, s]);
  every(t, Ty.id + ' ' + s);
}
G.LESSONS.filter((l) => l.demo).forEach((l) => { const t = G.buildTask(l.demo); t.seed = 1; every(t, 'урок ' + l.id); });
ok(!wrong.length, `задания и решения: ${n} текстов на 7 языках и во всех 49 парах — без дыр, имена точек те же` + list([...new Set(wrong)]));

// ---------- уроки, названия ----------
const lw = [], count = (s, r) => (s.match(r) || []).length;
G.LESSONS.forEach((l) => {
  lang('ru', 'ru');
  const r = G.lessonHtml(l);
  for (const id of IDS) for (const task of IDS) {
    lang(id, task);
    const h = G.lessonHtml(l), t = G.lessonTitle(l);
    if (broken(id, h.replace(/\n/g, '').replace(/<[^>]*>/g, '')) || broken(id, t)) lw.push(`${id} ${l.id}: дыра или чужие буквы`);
    if (count(h, /<p>/g) !== count(r, /<p>/g) || count(h, /<\/p>/g) !== count(r, /<\/p>/g) || count(h, /<b>/g) !== count(h, /<\/b>/g)) lw.push(`${id} ${l.id}: абзацы не те`);
    if (Math.abs(count(h, /<b>/g) - count(r, /<b>/g)) > 1) lw.push(`${id} ${l.id}: выделений ${count(h, /<b>/g)} вместо ${count(r, /<b>/g)}`);
  }
});
for (const id of IDS) {
  lang(id, id);
  for (const Ty of G.TYPES) if (broken(id, G.kindName(Ty))) lw.push(`${id} ${Ty.id}: ${G.kindName(Ty)}`);
}
lang('ru', 'ru');
ok(!lw.length, 'уроки и названия типов на всех языках: абзацы те же, без дыр' + list([...new Set(lw)]));

// ---------- русский — буква в букву как в версии 10 ----------
const V10 = '35bafc8';
const git = (...a) => { try { return execFileSync('git', a, { cwd: path.join(__dirname, '..'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }); } catch (e) { return null; } };
const ls = git('ls-tree', '--name-only', V10, 'src/js/');
if (!ls) console.log('  – версии 10 в истории нет (неполная копия репозитория) — сверка с ней пропущена');
else {
  const O = load(null, { list: ls.trim().split('\n').map((f) => path.basename(f)), read: (f) => git('show', `${V10}:src/js/${f}`), names: ['TYPES', 'SECTIONS', 'LESSONS', 'FIG_DEF', 'LVL_NAME', 'genTask', 'buildTask', 'taskText', 'givenText', 'Cons', 'frameOf', 'nextStep', 'stepSay', 'progDiff', 'progParse', 'cloudErr'] });
  const G2 = Object.assign({}, O), diff = [], was = new Map(old);
  let m = 0;
  const cmp = (what, a, b) => { m++; if (a !== b) diff.push(`${what}: «${b}» вместо «${a}»`); };
  const oldSays = (t) => {
    const out = [G2.taskText(t), G2.givenText(t.fig, t.given), ...t.steps.map((s) => s.text)];
    if (t.err) return out.concat(t.err.why);
    const c = new G2.Cons(t.fig, t.given, G2.frameOf(t), t.cond);
    c.auto = t.seed % 2 === 0;
    for (let k = 0; k < 30; k++) { const st = G2.nextStep(t, c); if (!st) break; if (st.done) { out.push(st.text); break; } const r = c.step(st); if (!r.ok) break; out.push(G2.stepSay(t, c, st, r)); }
    return out;
  };
  for (const [id, s] of SEEDS) { const t = G2.genTask(id, s * 7919); t.seed = s; const a = oldSays(t), b = was.get(id + ' ' + s); cmp(id + ' ' + s + ' (число текстов)', a.length, b.length); a.forEach((x, i) => cmp(id + ' ' + s, x, b[i])); }
  G2.LESSONS.forEach((l, i) => {
    cmp('урок', l.title, G.lessonTitle(G.LESSONS[i])); cmp('урок ' + l.id, l.html, G.lessonHtml(G.LESSONS[i]));
    if (l.demo) { const t = G2.buildTask(l.demo); t.seed = 1; const b = was.get('урок ' + l.id); oldSays(t).forEach((x, k) => cmp('урок ' + l.id, x, b[k])); }
  });
  G2.TYPES.forEach((t, i) => { cmp('тип', t.id + t.sec + t.fig + t.lvl, G.TYPES[i].id + G.TYPES[i].sec + G.TYPES[i].fig + G.TYPES[i].lvl); cmp('тип ' + t.id, t.short || t.name, ru[G.TYPES[i].k]); });
  for (const k in G2.FIG_DEF) { cmp(k, G2.FIG_DEF[k].title, ru['fig_' + k]); cmp(k, G2.FIG_DEF[k].short, ru['short_' + k]); cmp(k, G2.FIG_DEF[k].of, ru['of_' + k]); }
  for (const k in G2.LVL_NAME) cmp('уровень', G2.LVL_NAME[k], ru['lvl' + k]);
  ['', 'SEC1.abc.000000', 'SEC1.e30.' + 'x'].forEach((c) => cmp('код', G2.progParse(c).err, G.progParse(c).err));
  ok(!diff.length && m > 200 * N, `русские тексты — буква в букву как в версии 10 (${m} сравнений)` + list(diff));
}
ok(!L.missing.length, 'ни одна фраза не потерялась' + list([...L.missing]));

// ---------- таблица фраз ----------
const P = require('../tools/phrases');
ok(fs.existsSync(P.FILE) && fs.readFileSync(P.FILE, 'utf8') === P.table(), 'docs/phrases.md свежая (обновить: node tools/phrases.js)');

console.log(fails ? `\nНе прошло: ${fails}` : '\nВсё прошло');
process.exit(fails ? 1 : 0);
