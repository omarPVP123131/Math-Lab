// Adaptación a pantallas: sin desplazamiento horizontal en ningún ancho y objetivos táctiles suficientes.
import { test, expect } from '@playwright/test';
import { openExercise } from './helpers';

const EXERCISES = ['s-comp/4/2', 'c-roots/3/11', 's-rel/4/1', 'c-polar/4/7', 's-cart/4/4', 's-vshade/4/4', 's-vcount/4/5', 'pl-trace/3/5', 'pc-switch/4/4', 'pl-complete/4/9', 'pf-rec/4/2', 'pf-complete/3/3', 'pa-param/3/1', 'pa-str/4/4', 'pm-trace/4/1', 'pm-cond/4/1', 'pp-alias/4/2', 'pp-fn/4/1', 'ps-array/4/1', 'ps-class/3/1', 'po-binary/4/1', 'po-complete/3/1'];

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
  await openExercise(page, 's-ext/3/1');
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
  await openExercise(page, 'r-props/2/2');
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
  // El panel muestra solo la materia actual (Álgebra superior).
  const last = page.locator('.side .type:visible').last();
  await expect(last).toBeInViewport();
  await last.click();
  await expect(page).toHaveURL(/#po-fta\//); // «Polinomios» es el último tema de Álgebra superior
});

test('las listas de la solución se reparten en líneas en móvil', async ({ page }, info) => {
  test.skip(info.project.name !== 'movil');
  await openExercise(page, 'r-close/3/3');
  await page.getByRole('button', { name: /^Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const sm = page.locator('.steps .step').nth(1).locator('.sm');
  await expect(sm.locator('.tex-item')).toHaveCount(3);
  expect(await sm.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});

test('apariencia (0.89.0): avisos arriba en el teléfono, calculadora en filas completas, botonera de notas alineada', async ({ page }, info) => {
  test.skip(info.project.name !== 'movil');
  await openExercise(page, 'ml-name/2/3');
  // Los avisos van bajo la barra superior, no sobre «Pista», «Solución» y «Siguiente»; un toque los cierra.
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  const aviso = page.locator('.toast.in').filter({ hasText: 'Sin conexión' });
  await expect(aviso).toBeVisible();
  const [top, barra] = await Promise.all([aviso.boundingBox(), page.locator('.top').boundingBox()]);
  expect(top!.y).toBeGreaterThanOrEqual(barra!.y + barra!.height);
  expect(top!.y + top!.height).toBeLessThan(page.viewportSize()!.height / 2);
  await aviso.click();
  await expect(aviso).toHaveCount(0);
  // La fila de la octava, cuando baja a su renglón, empieza donde las de arriba; botones de 44 px.
  const pad = page.locator('.notes-pad');
  await pad.scrollIntoViewIfNeeded();
  const lefts = await pad.evaluate(el => {
    const first = el.querySelector<HTMLElement>('.np-note')!.getBoundingClientRect();
    const oct = el.querySelector<HTMLElement>('.np-oct')!.getBoundingClientRect();
    const minH = Math.min(...[...el.querySelectorAll<HTMLElement>('.np-note, .np-acc')].filter(b => b.getClientRects().length).map(b => b.getBoundingClientRect().height));
    return { first: Math.round(first.left), oct: Math.round(oct.left), wrapped: oct.top > first.bottom + 30, minH };
  });
  if (lefts.wrapped) expect(lefts.oct).toBe(lefts.first);
  expect(lefts.minH).toBeGreaterThanOrEqual(44);
  // Calculadora: cinco columnas, sin una tecla sola en la última fila.
  await page.goto('/#calculadora');
  const filas = await page.locator('.calc-page .calc-keys').evaluate(el => {
    const tops = [...el.children].map(k => Math.round((k as HTMLElement).getBoundingClientRect().top));
    const porFila = new Map<number, number>();
    for (const t of tops) porFila.set(t, (porFila.get(t) ?? 0) + 1);
    return [...porFila.values()];
  });
  expect(new Set(filas).size).toBe(1);
  expect(filas[0]).toBe(5);
  await expect(page.locator('.calc-page .calc-in')).toHaveAttribute('placeholder', 'Ej.: sqrt(12) + 1/3');
});
