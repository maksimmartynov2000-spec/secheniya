// Рисует значки приложения из одного SVG: icon-512.png, icon-192.png, apple-touch-icon.png
// и icon-maskable-512.png (рисунок в «безопасной зоне» — Android обрезает такой значок кругом).
// Запуск: node tools/icons.js   (нужен Playwright). Значки лежат в репозитории; перерисовывать — только если меняется рисунок.
// Рисунок: лист в клетку, куб графитом (невидимые рёбра пунктиром) и красное сечение-шестиугольник через середины рёбер
// (стороны на невидимых гранях — тоже пунктиром).
const { chromium } = require('playwright');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const grid = [];
for (let x = 0; x <= 512; x += 32) grid.push(`<path d="M${x} 0V512M0 ${x}H512"/>`);
const svg = (scale) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#FAFAF7"/>
  <g stroke="#2457C5" stroke-opacity=".13" stroke-width="2">${grid.join('')}</g>
  <g transform="translate(256 256) scale(${scale}) translate(-265 -260)" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <g stroke="#5D636D" stroke-width="7" stroke-dasharray="18 14" stroke-linecap="butt">
      <path d="M200 330L130 390M200 330H400M200 330V130"/>
    </g>
    <path d="M230 390L365 360L400 230L300 130L165 160L130 290Z" fill="#E24A2C" fill-opacity=".22"/>
    <g stroke="#1D2026" stroke-width="12">
      <path d="M130 390H330V190H130Z"/>
      <path d="M130 190L200 130H400L330 190M400 130V330L330 390"/>
    </g>
    <path d="M130 290L230 390M365 360L400 230M300 130L165 160" stroke="#D2381F" stroke-width="12"/>
    <path d="M230 390L365 360M400 230L300 130M165 160L130 290" stroke="#D2381F" stroke-width="8" stroke-dasharray="20 14" stroke-linecap="butt"/>
    <g fill="#D2381F">
      <circle cx="230" cy="390" r="15"/><circle cx="400" cy="230" r="15"/><circle cx="165" cy="160" r="15"/>
    </g>
  </g>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  for (const [name, size, scale] of [['icon-512.png', 512, 1], ['icon-192.png', 192, 1], ['apple-touch-icon.png', 180, 1], ['icon-maskable-512.png', 512, 0.74]]) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg(scale)}`);
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(ROOT, name), clip: { x: 0, y: 0, width: size, height: size } });
    await page.close();
    console.log('  ✓ ' + name);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
