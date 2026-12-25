// ===================== Окна =====================
// Опора общих файлов 41–46: те дополняют SHEETS, ACTS и ENTER, поэтому этот файл стоит раньше них, а не рядом с экранами (50-ui.js).
// SHEETS: вид окна → содержимое (профиль, данные); ACTS: что делают кнопки (data-act); ENTER: какую кнопку нажимает Enter в поле.
const SHEETS = {
  copy: (p, d) => sheetHead(U('share'), 'copyback') + '<p class="small">' + U('copyNote') + '</p><textarea class="text" id="outCode" readonly>' + esc(d.text) + '</textarea><button type="button" class="btn primary wide" data-act="copy">' + U('copy') + '</button>',
};
const ACTS = {
  close: () => closeSheet(),
  share: async (b, p) => { // код прогресса — для другого устройства или репетитора
    const text = progCode(p);
    if (navigator.share) {
      UI.sharing = true; // пока открыто «Поделиться», обновление ждёт
      try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } finally { UI.sharing = false; }
    }
    openSheet('copy', { text });
  },
  copy: () => copyText(UI.sheet.data.text, $('#outCode')).then((ok) => toast(U(ok ? 'copied' : 'copyFail'))),
  copyback: () => setPage('move'),
};
const ENTER = {};
// back — кнопка «Назад» (data-act)
const sheetHead = (title, back) => '<div class="sh-head">' + (back ? '<button type="button" class="sh-x" data-act="' + back + '" aria-label="' + U('back') + '">‹</button>' : '') + '<h2>' + title + '</h2><button type="button" class="sh-x" data-act="close" aria-label="' + U('closeX') + '">✕</button></div>';
// аккаунт профиля (35-accounts.js); без облака — ничего
const accPill = (p) => (accOf(p) ? '<span class="pill a' + accOf(p) + '">' + accName(p) + '</span>' : '');

let sheetTm = 0, sheetQuiet = false; // sheetQuiet — открыть без плавного появления (возврат после обновления в фоне)
function openSheet(kind, data) {
  const quiet = sheetQuiet || !!UI.sheet; // окно поверх окна только меняет содержимое
  UI.sheet = { kind, data: data || {} };
  const sh = $('#sheet');
  clearTimeout(sheetTm);
  [sh, $('#veil')].forEach((e) => { e.classList.remove('out'); e.classList.toggle('quiet', quiet); e.hidden = false; });
  document.body.classList.add('noscroll');
  drawSheet();
  sh.scrollTop = 0;
  navSync();
}
function closeSheet() {
  if (!UI.sheet) return;
  UI.sheet = null;
  document.body.classList.remove('noscroll');
  if (['home', 'sec', 'learn', 'mix'].includes(UI.view)) show(UI.view, { keepScroll: true });
  navSync();
  const els = [$('#sheet'), $('#veil')], hide = () => { els.forEach((e) => { e.hidden = true; e.classList.remove('out'); }); els[0].innerHTML = ''; };
  clearTimeout(sheetTm);
  if (lessMotion()) { hide(); return; }
  els.forEach((e) => { e.classList.remove('quiet'); e.classList.add('out'); }); // уходит плавно, нажатия уже не ловит
  sheetTm = setTimeout(hide, 180);
}
function drawSheet() {
  const el = $('#sheet'), s = UI.sheet;
  el.innerHTML = SHEETS[s.kind] ? SHEETS[s.kind](me(), s.data) : '';
  const h = el.querySelector('h2');
  el.setAttribute('aria-label', h ? h.textContent : APP.name);
}
function refreshSheet() { if (UI.sheet) { const el = $('#sheet'), y = el.scrollTop; drawSheet(); el.scrollTop = y; } }
