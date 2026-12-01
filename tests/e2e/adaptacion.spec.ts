// Adaptación a pantallas: sin desplazamiento horizontal en ningún ancho y objetivos táctiles suficientes.
import { test, expect } from '@playwright/test';
import { openExercise } from './helpers';

const EXERCISES = ['s-comp/3/2', 'c-roots/2/11', 's-rel/3/1', 'c-polar/3/7', 's-cart/3/4', 's-vshade/3/4', 's-vcount/3/5'];

test('sin desplazamiento horizontal de 320 a 1366 px', async ({ page }, info) => {
  test.skip(info.project.name !== 'escritorio', 'Los anchos se recorren en un solo proyecto.');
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
