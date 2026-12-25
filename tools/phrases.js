// Таблица всех фраз на семи языках: docs/phrases.md. Запуск: node tools/phrases.js  (tests/lang.js проверяет, что она свежая)
const fs = require('fs');
const path = require('path');
const load = require('../tests/load');
const FILE = path.join(__dirname, '..', 'docs', 'phrases.md');
function table() {
  const { L10N } = load(), src = (f) => fs.readFileSync(path.join(__dirname, '..', 'src', 'js', f), 'utf8');
  const cell = (v) => (v === undefined ? '' : typeof v === 'string' ? v : Object.entries(v).map(([k, x]) => k + ': ' + x).join('<br>')).replace(/\|/g, '\\|').replace(/<(\/?)b>/g, '**').replace(/[\u00a0\u202f]/g, ' ');
  const part = (title, note, keys) => '## ' + title + '\n\n' + note + '\n\n| Ключ | ' + L10N.list.map((l) => l.name).join(' | ') + ' |\n|' + '---|'.repeat(L10N.list.length + 1) + '\n'
    + keys.map((k) => '| `' + k + '` | ' + L10N.ids.map((id) => cell(L10N.dict[id][k])).join(' | ') + ' |').join('\n') + '\n';
  const all = Object.keys(L10N.dict.ru), inFile = (f) => { const s = src(f); return (k) => new RegExp('^\\s+' + k + ': \\[', 'm').test(s); };
  const acc = all.filter((k) => new RegExp('\\b' + k + ': ').test(src('04-words-accounts.js')));
  const is5 = inFile('05-words.js'), is6 = inFile('06-words-steps.js');
  const lesson = all.filter((k) => /^[lh]_/.test(k)), steps = all.filter(is6), own = all.filter((k) => is5(k));
  const task = own.filter((k) => /^([tg][A-Z]|of_|ofs_|name_)/.test(k));
  const text = L10N.list.map((l) => '### ' + l.name + '\n\n' + lesson.filter((k) => k[0] === 'l').map((k) => '#### ' + L10N.dict[l.id][k] + '\n\n'
    + L10N.dict[l.id]['h_' + k.slice(2)].replace(/<\/p>\n?/g, '\n\n').replace(/<p>/g, '').replace(/<(\/?)b>/g, '**').replace(/[\u00a0\u202f]/g, ' ').trim()).join('\n\n') + '\n').join('\n');
  return '# Фразы «Сечений» на семи языках\n\nСобрано командой `node tools/phrases.js` из `src/js/04-words-shared.js`, `04-words-accounts.js`, `05-words.js`, `06-words-steps.js` и `07-words-lessons.js` — руками не править.\n'
    + 'В фигурных скобках — подстановки; `one / few / many / other` — формы слова по числу; `[share]`, `[plus]`, `[dots]`, `[dotsv]` — значки в инструкциях.\n\n'
    + part('Условие задания', 'Показываются на языке заданий.', task) + '\n'
    + part('Экраны', 'На языке интерфейса.', own.filter((k) => !task.includes(k))) + '\n'
    + part('Шаги решения, «Один шаг», «Найдите ошибку»', 'На языке интерфейса.', steps) + '\n'
    + part('Аккаунты, вход, «Ученик» и «Настройки»', 'На языке интерфейса; файл `04-words-accounts.js` переносится в другие тренажёры без правок.', acc) + '\n'
    + part('Общие для тренажёров', 'На языке интерфейса; файл `04-words-shared.js` переносится в другие тренажёры без правок.', all.filter((k) => !own.includes(k) && !acc.includes(k) && !steps.includes(k) && !lesson.includes(k))) + '\n'
    + '## Учебник\n\nНа языке интерфейса. Условие примера в уроке — на языке заданий.\n\n' + text;
}
module.exports = { table, FILE };
if (require.main === module) { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, table()); console.log('docs/phrases.md'); }
