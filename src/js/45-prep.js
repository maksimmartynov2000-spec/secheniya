// ===== Заготовка следующего задания =====
// Некоторые задания составляются долго (шестиугольная призма на слабом телефоне — до секунды). Поэтому, пока ученик решает,
// следующее составляется заранее — по одной попытке за раз (genSteps), в паузах между касаниями и анимациями.
// Сами задания те же: по одному зерну заготовка и genTask дают одно и то же (tests/core.js).
// Ушёл на другой экран — ненужное выбрасывается. Нажал раньше, чем готово, — составление продолжается с того же места.
const PREP = new Map(); // тип → { base, fixed, k, it, t }
const PREP_MS = 5, PREP_GAP = 30, PREP_QUIET = 350; // работаем по 5 мс с перерывами; после касания ждём
let prepTm = 0, prepTouch = 0, prepDown = false;

const prepNew = (type, seed) => ({ type, base: seed === undefined ? rndSeed() : seed, fixed: seed !== undefined, k: 0, it: null, t: null });
// одна попытка; true — задание готово (или зёрна кончились)
function prepStep(p) {
  if (p.t || p.k >= 20) return true;
  const seed = (p.base + p.k * 7919) >>> 0;
  if (!p.it) p.it = genSteps(p.type, seed);
  const x = p.it.next();
  if (!x.done) return false;
  p.it = null;
  if (x.value) { p.t = x.value; p.t.seed = seed; } else p.k++;
  return !!p.t || p.k >= 20;
}
// какие задания понадобятся: [{type, seed}] (seed — если уже известно); остальные заготовки выбрасываем
function prepWant(list) {
  const old = new Map(PREP);
  PREP.clear();
  list.forEach(({ type, seed }) => {
    const p = old.get(type);
    PREP.set(type, p && (seed === undefined ? !p.fixed : p.fixed && p.base === seed) ? p : prepNew(type, seed));
  });
  clearTimeout(prepTm);
  if (PREP.size) prepTm = setTimeout(prepTick, PREP_QUIET);
}
function prepTake(type, seed) {
  const p = PREP.get(type);
  if (!p || (seed === undefined ? p.fixed : !p.fixed || p.base !== seed)) return null;
  PREP.delete(type);
  while (!prepStep(p));
  return p.t;
}
const prepBusy = () => prepDown || performance.now() - prepTouch < PREP_QUIET || document.visibilityState !== 'visible' || !splashGone || !!(stage && stage.moving());
function prepTick() {
  const p = [...PREP.values()].find((x) => !x.t && x.k < 20);
  if (!p) return;
  if (prepBusy()) { prepTm = setTimeout(prepTick, 200); return; }
  const t0 = performance.now();
  while (!prepStep(p) && performance.now() - t0 < PREP_MS);
  prepTm = setTimeout(prepTick, PREP_GAP);
}
function prepStart() {
  const on = (names, fn) => names.forEach((n) => window.addEventListener(n, fn, { capture: true, passive: true }));
  on(['pointerdown'], () => { prepDown = true; prepTouch = performance.now(); });
  on(['pointerup', 'pointercancel'], () => { prepDown = false; prepTouch = performance.now(); });
  on(['pointermove', 'wheel', 'scroll', 'keydown'], () => { prepTouch = performance.now(); });
}
