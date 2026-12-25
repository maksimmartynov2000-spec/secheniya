// ===================== Своё у этого тренажёра =====================
// Файлы 35, 36, 41–44 и 46 (аккаунты, облако, вход, окна «Ученик» и «Настройки») берут отсюда всё, чем тренажёры отличаются.
const APP = {
  key: 'sec:',               // начало ключей в localStorage; менять нельзя — прогресс у людей пропадёт
  id: 'sec',                 // имя приложения на сервере прогресса; менять нельзя
  code: 'SEC1.',             // начало кода прогресса (30-store.js)
  get name() { return appName(LANG.ui); }, // у «Сечений» название своё на каждом языке
  langs: true,
  lead: () => U('splashSub'),
  master: 3,                 // верных подряд до «освоено»
  dbv: 1,
  topics: () => TYPES.length,
  // пример на экране входа: чертёж рисует mountMinis (50-ui.js), условие — на языке заданий
  demo: () => {
    const t = miniTask('t2');
    return '<div class="tpic" data-mini="t2"></div><p lang="' + taskLang() + '">' + esc(taskText(t)) + (LANG.task === 'zh' ? '' : ' ') + esc(givenText(t.fig, t.given)) + '</p>';
  },
};
