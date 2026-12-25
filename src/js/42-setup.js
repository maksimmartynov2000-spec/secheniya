// ===================== Первый запуск, настройки, установка на экран =====================
// Образец — raskrytie-skobok (версия 9). Окна (UI.sheet): 'lang' — первый запуск, 'install1' — установка сразу после него (оба на весь экран,
// закрываются только своей кнопкой), 'settings' — языки, 'install' — установка из настроек. Рисует их renderSheet (50-ui.js) через setupHtml.
function icon(name) {
  const I = {
    dots: '<circle cx="6" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18" cy="12" r="1.9"/>',
    dotsv: '<circle cx="12" cy="6" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18" r="1.9"/>',
    share: '<path class="l" d="M12 15V4M8 7.5 12 3.5l4 4M7.5 10.5H6v10h12v-10h-1.5"/>',
    plus: '<path class="l" d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM12 8.5v7M8.500 12h7"/>',
    phone: '<rect class="l" x="6.500" y="2.500" width="11" height="19" rx="2.500"/><rect x="9" y="6" width="6" height="6" rx="1.600"/><path class="l" d="M10.500 18.500h3"/>',
    tablet: '<rect class="l" x="3.500" y="2.500" width="17" height="19" rx="2.500"/><rect x="8.500" y="7" width="7" height="7" rx="1.800"/>',
    computer: '<rect class="l" x="3" y="4" width="18" height="12" rx="2"/><path class="l" d="M1.500 20h21"/><rect x="9.500" y="7.500" width="5" height="5" rx="1.300"/>',
    away: '<path class="l" d="M10 5H5v14h14v-5M13.500 4.500h6v6M19 5l-8 8"/>',
    ok: '<path class="l" d="M4.500 12.500l5 5 10-11"/>',
  };
  return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + I[name] + '</svg>';
}
// Какое устройство и что ему показать. Определяем только то, что видно надёжно; iPad выдаёт себя за Mac — различаем по касанию.
function deviceOf(env) {
  const ua = env.ua, r = { type: 'computer', steps: 'chrome', pre: null };
  const ios = /iPhone|iPod/.test(ua), pad = /iPad/.test(ua) || (/Macintosh/.test(ua) && env.touch > 1), android = /Android/.test(ua);
  if (ios || pad) { r.type = ios ? 'phone' : 'tablet'; r.steps = ios ? 'iphone' : 'ipad'; }
  else if (android) { r.type = 'phone'; r.steps = 'android'; }
  else if (/Macintosh/.test(ua) && !/Chrome|Firefox/.test(ua)) r.steps = 'mac';
  else if (/Edg\//.test(ua)) r.steps = 'edge';
  if (env.standalone) { r.steps = 'installed'; return r; }
  // внутри другого приложения: своё имя в строке браузера, признак Android WebView или iOS без «Safari»
  if (env.telegram || /Telegram|Instagram|FBAN|FBAV|FB_IAB|MicroMessenger|Snapchat|BytedanceWebview|musical_ly|TikTok|VKAndroidApp|GSA\/|\bLine\//i.test(ua)
    || (android && /; wv\)/.test(ua)) || ((ios || pad) && !/Safari\//.test(ua))) { r.steps = 'inapp'; return r; }
  if (env.prompt) { r.steps = 'prompt'; return r; }
  if (ios || pad) { if (/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|YaBrowser/.test(ua)) r.pre = 'openSafari'; }
  else if (android) { if (!/Chrome\//.test(ua) || /SamsungBrowser|OPR\/|EdgA|YaBrowser|Firefox/.test(ua)) r.pre = 'openChrome'; }
  else if (r.steps === 'chrome' && (!/Chrome\//.test(ua) || /OPR\/|YaBrowser/.test(ua))) r.pre = 'openChromeEdge';
  return r;
}
const INST = { prompt: null, done: false }; // приглашение браузера поставить приложение (Android, Chrome, Edge)
const myDevice = () => deviceOf({
  ua: navigator.userAgent, touch: navigator.maxTouchPoints || 0, prompt: !!INST.prompt, telegram: !!(window.TelegramWebviewProxy || window.TelegramWebview),
  standalone: !!(INST.done || navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)),
});
const STEPS = { iphone: ['ios1', 'ios2', 'ios3'], ipad: ['ipad1', 'ipad2', 'ios3'], android: ['and1', 'and2', 'and3'], chrome: ['chr1', 'chr2', 'and3'], edge: ['edg1', 'edg2', 'and3'], mac: ['mac1', 'mac2'], inapp: ['inApp1', 'inApp2'] };
const stepText = (key) => U(key).replace(/\[(\w+)\]/g, (m, n) => icon(n));
const installedLine = () => '<p class="inst-ok">' + icon('ok') + ' ' + U('installed') + '</p>';
function installHtml(d) {
  if (d.steps === 'installed') return installedLine();
  let h = '<div class="inst-pic">' + icon(d.steps === 'inapp' ? 'away' : d.type) + '</div><p>' + U(d.steps === 'inapp' ? 'instInApp' : 'instWhy') + '</p>';
  if (d.steps === 'prompt') return h + '<button type="button" class="btn wide" data-a="doinstall">' + U('install') + '</button>';
  h += '<ol class="steps">' + (d.pre ? [d.pre] : []).concat(STEPS[d.steps]).map((k) => '<li><span>' + stepText(k) + '</span></li>').join('') + '</ol>';
  if (d.steps === 'inapp') h += '<button type="button" class="btn sec wide" data-a="copylink">' + U('copyLink') + '</button><p class="small">' + U('inApp3') + '</p>';
  if (d.steps === 'mac') h += '<p class="small">' + U('macNote') + '</p>';
  return h;
}
const langGroup = (which, title, note) => '<div class="lg" role="group" aria-label="' + esc(U(title)) + '"><h3>' + U(title) + '</h3><p class="small">' + U(note) + '</p><div class="langs">' + window.L10N.list.map((l) => {
  const on = LANG[which] === l.id;
  return '<button type="button" class="lang" lang="' + l.html + '" data-lang="' + l.id + '" data-which="' + which + '" aria-pressed="' + on + '">' + l.name + '</button>';
}).join('') + '</div></div>';
const sheetHead = (t) => '<div class="shead"><h2>' + t + '</h2><button type="button" class="ib x" data-a="close" aria-label="' + U('closeX') + '">✕</button></div>';
function setupHtml(kind) {
  const langs = () => langGroup('task', 'taskLang', 'taskNote') + langGroup('ui', 'uiLang', 'uiNote');
  const foot = (a, text, cls) => '<div class="sheet-foot"><button type="button" class="btn wide ' + cls + '" data-a="' + a + '">' + text + '</button></div>';
  if (kind === 'lang') return '<h1>' + U('pickLang') + '</h1>' + langs() + foot('langnext', U('goOn'), '');
  if (kind === 'install1') return '<h1>' + U('instTitle') + '</h1>' + installHtml(myDevice()) + foot('close', U('later'), 'sec');
  if (kind === 'install') return sheetHead(U('instTitle')) + installHtml(myDevice()) + foot('settings', U('back'), 'sec');
  return sheetHead(U('settings')) + langs()
    + (myDevice().steps === 'installed' ? installedLine() : '<button type="button" class="btn sec wide" data-a="install">' + icon('phone') + ' ' + U('installRow') + '</button>');
}
const SETUP = ['lang', 'install1', 'settings', 'install'];
const setupFull = (kind) => kind === 'lang' || kind === 'install1';

// Подписи, которые стоят в самой странице, а не рисуются show(): вызывается при запуске и при смене языка
function drawLang() {
  document.documentElement.lang = window.L10N.html(LANG.ui);
  drawName();
  const sp = document.getElementById('splash');
  if (!sp) return;
  sp.setAttribute('aria-label', U('splashLoading'));
  document.getElementById('spTap').textContent = U('splashTap');
  document.getElementById('spSub').textContent = U('splashSub');
}
// Сменили язык: экран перерисовывается на месте — то же задание, построение, поворот рисунка, шаг урока и прокрутка
function pickLang(which, id) {
  if (LANG[which] === id) return;
  const y = window.scrollY, sheet = $('#sheet'), step = UI.step, view = stage && stage.fig ? stage.viewState() : null;
  LANG.choose(which, id);
  drawLang();
  if (UI.msg && typeof UI.msg.text === 'string') setMsg(null); // сообщение вернулось после обновления готовым текстом — на другом языке его нет
  UI.fresh = null;
  show(UI.view, { keepScroll: true, restore: true });
  if (UI.view === 'lesson' && LT) { UI.step = step; lessonSteps(); }
  if (stage && view) stage.setView(view);
  if (UI.sheet) { sheet.setAttribute('aria-label', U('settings')); renderSheet(); }
  window.scrollTo(0, y);
  const b = $('.lang[data-which="' + which + '"][aria-pressed="true"]');
  if (b) b.focus({ preventScroll: true });
}
const SETUP_ACT = ['langnext', 'install', 'settings', 'doinstall', 'copylink'];
function setupAct(act, b) {
  if (act === 'langnext') { LANG.done(); if (myDevice().steps === 'installed') closeSheet(); else openSheet('install1', true); } // дальше сам не показывается, даже если закрыть приложение на установке
  if (act === 'install' || act === 'settings') openSheet(act, !!UI.sheet);
  if (act === 'doinstall' && INST.prompt) {
    const p = INST.prompt;
    INST.prompt = null; p.prompt();
    p.userChoice.then((c) => { if (c && c.outcome === 'accepted') INST.done = true; canInstall(); });
  }
  if (act === 'copylink') copyText(location.origin + location.pathname).then((ok) => { if (ok) b.textContent = U('linkCopied'); else toast(U('copyFail')); });
}
function canInstall() { if (UI.sheet && UI.sheet !== 'lang' && SETUP.includes(UI.sheet)) renderSheet(); }
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); INST.prompt = e; canInstall(); });
window.addEventListener('appinstalled', () => { INST.prompt = null; INST.done = true; canInstall(); });
