// Genera public/og-image.jpg (1200×630), la imagen de vista previa al compartir enlaces.
// Las fórmulas se componen con KaTeX (misma versión que la aplicación) y la captura se hace con Playwright.
// Uso: npx playwright install chromium && node scripts/og-image.mjs
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import katex from 'katex';

const root = resolve(import.meta.dirname, '..');
const tex = s => katex.renderToString(s, { throwOnError: true, displayMode: false });
const icon = readFileSync(join(root, 'public/icon.svg'), 'utf8');
const katexCss = pathToFileURL(join(root, 'node_modules/katex/dist/katex.min.css')).href;

const formulas = [
  String.raw`(1+i)^{8} = 16`,
  String.raw`\{x \in \mathbb{Z} \mid x^{2} + 5x = 0\}`,
  String.raw`A \cup (A \cap B) = A`,
  String.raw`z^{3} = 8i \;\Rightarrow\; z_0 = 2\operatorname{cis}\tfrac{\pi}{6}`,
];

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><link rel="stylesheet" href="${katexCss}">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; font-family: Inter, "Segoe UI", system-ui, -apple-system, Roboto, sans-serif;
    background: radial-gradient(1200px 600px at 100% 0%, #7c3aed 0%, transparent 60%), linear-gradient(135deg, #312e81 0%, #4f46e5 55%, #6d28d9 100%); color: #fff; }
  .wrap { display: grid; grid-template-columns: 1fr 520px; gap: 36px; align-items: center; height: 100%; padding: 56px 64px; }
  .brand { display: flex; align-items: center; gap: 22px; }
  .brand svg { flex: none; width: 84px; height: 84px; filter: drop-shadow(0 8px 24px rgba(0,0,0,.25)); }
  h1 { font-size: 64px; font-weight: 800; letter-spacing: -1px; white-space: nowrap; }
  .lead { margin-top: 30px; font-size: 29px; line-height: 1.32; font-weight: 600; white-space: nowrap; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 30px; }
  .chip { font-size: 19px; font-weight: 600; padding: 10px 18px; border-radius: 999px; background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.28); }
  .foot { margin-top: 30px; font-size: 19px; opacity: .85; }
  .card { background: #fff; color: #1b2232; border-radius: 28px; padding: 34px 36px; box-shadow: 0 30px 80px rgba(17, 12, 60, .45); display: grid; gap: 22px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 25px; padding-bottom: 20px; border-bottom: 1px solid #e3e6ee; white-space: nowrap; }
  .row:last-child { border-bottom: 0; padding-bottom: 0; }
  .ok { flex: none; color: #047857; font: 700 18px/1 Inter, system-ui, sans-serif; vertical-align: middle; background: #ecfdf5; border-radius: 999px; padding: 6px 10px; }
</style></head><body><div class="wrap">
  <div>
    <div class="brand">${icon}<h1>Math Lab</h1></div>
    <p class="lead">Ejercicios de álgebra superior<br>con verificación exacta<br>y soluciones paso a paso</p>
    <div class="chips"><span class="chip">Números complejos</span><span class="chip">Álgebra de conjuntos</span><span class="chip">Sin conexión</span></div>
    <p class="foot">Gratuito · En el navegador · Código abierto</p>
  </div>
  <div class="card">${formulas.map((f, i) => `<div class="row">${i === 1 ? tex(f + ' = \\{-5,\\, 0\\}') : tex(f)}${i === 0 || i === 2 ? '<span class="ok">Correcto</span>' : ''}</div>`).join('')}</div>
</div></body></html>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const file = join(dir, 'og.html');
writeFileSync(file, html);

const { chromium } = await import('@playwright/test');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(file).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(root, 'public/og-image.jpg'), type: 'jpeg', quality: 90 });
await browser.close();
console.log('public/og-image.jpg generado');
