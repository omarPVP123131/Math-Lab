// Adaptación a pantallas: sin desplazamiento horizontal en ningún ancho y objetivos táctiles suficientes.
import { test, expect } from '@playwright/test';
import { openExercise } from './helpers';

const EXERCISES = ['s-comp/3/2', 'c-roots/2/11', 's-rel/3/1', 'c-polar/3/7', 's-cart/3/4', 's-vshade/3/4', 's-vcount/3/5', 'pl-trace/2/5', 'pc-switch/3/4', 'pl-complete/3/9', 'pf-rec/3/2', 'pf-complete/2/3', 'pa-param/2/1', 'pa-str/3/4', 'pm-trace/3/1', 'pm-cond/3/1', 'pp-alias/3/2', 'pp-fn/3/1', 'ps-array/3/1', 'ps-class/2/1', 'po-binary/3/1', 'po-complete/2/1'];

test('sin desplazamiento horizontal de 320 a 1366 px', async ({ page }, info) => {
  test.skip(info.project.name !== 'escritorio', 'Los anchos se recorren en un solo proyecto.');
  test.setTimeout(180_000);
  for (const width of [320, 360, 390, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    for (const id of EXERCISES) {
      await openExercise(page, id);
      await page.getByRole('button', { name: /^Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${id} a ${width} px`).toBeLessThanOrEqual(0);
    }
  }
});

test('objetivos táctiles de al menos 44 px en móvil', async ({ page }, info) => {
  test.skip(info.project.name !== 'movil');
  await openExercise(page, 's-ext/2/1');
  await page.getByRole('button', { name: /^Teclado/ }).click();
  const small = await page.evaluate(() => {
    const sel = 'button, a[href], input, select, summary';
    return [...document.querySelectorAll<HTMLElement>(sel)]
      .filter(el => !el.closest('[inert], [hidden], .side:not(.open), .skip-link') && el.getClientRects().length)
      .map(el => { const r = el.getBoundingClientRect(); return { name: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40), w: Math.round(r.width), h: Math.round(r.height) }; })
      .filter(x => x.w < 44 || x.h < 44);
  });
  expect(small).toEqual([]);
});

test('el panel de temas cabe en la pantalla y se desplaza hasta el último tema', async ({ page }, info) => {
  test.skip(info.project.name !== 'movil');
  await openExercise(page, 'r-props/1/2');
  await page.locator('.menu-btn').click();
  const side = page.locator('.side');
  // Solo el tema actual queda desplegado; los demás se ven como encabezados.
  await expect(page.locator('.grp[open]')).toHaveCount(1);
  await expect(page.locator('.grp[open] summary')).toContainText('Relaciones');
  await page.evaluate(() => document.querySelectorAll('.grp').forEach(d => ((d as HTMLDetailsElement).open = true)));
  const m = await side.evaluate(el => ({ h: el.getBoundingClientRect().height, vh: innerHeight, sh: el.scrollHeight, ch: el.clientHeight }));
  expect(m.h).toBeLessThanOrEqual(m.vh);
  expect(m.sh).toBeGreaterThan(m.ch);
  await side.hover();
  await page.mouse.wheel(0, 9000);
  const last = page.locator('.side .type').last();
  await expect(last).toBeInViewport();
  await last.click();
  await expect(page).toHaveURL(/#po-/); // «Búsqueda y ordenamiento» (Programación 1) es el último tema
});

test('las listas de la solución se reparten en líneas en móvil', async ({ page }, info) => {
  test.skip(info.project.name !== 'movil');
  await openExercise(page, 'r-close/2/3');
  await page.getByRole('button', { name: /^Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const sm = page.locator('.steps .step').nth(1).locator('.sm');
  await expect(sm.locator('.tex-item')).toHaveCount(3);
  expect(await sm.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});
