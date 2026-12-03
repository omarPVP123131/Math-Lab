// Polinomios (0.14.0): respuestas por partes (cociente y residuo, parámetros y raíces), listas de
// raíces exactas con ± y aviso de raíces repetidas, tecla de variable x, sin conexión y sin
// infracciones de accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { ProofPart } from '../../src/domain/types';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)); };
const partsOf = (id: string) => (exOf(id).answer as { parts: ProofPart[] }).parts;
const part = (page: Page, title: string) => page.locator('fieldset.proof-part').filter({ has: page.locator('legend', { hasText: title }) });

async function setField(field: ReturnType<Page['locator']>, latex: string) {
  await field.evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}
/** Rellena las partes con las respuestas oficiales, salvo las indicadas. */
async function fill(page: Page, id: string, override: Record<string, string> = {}) {
  for (const p of partsOf(id)) await setField(part(page, p.title).locator('math-field'), override[p.key] ?? p.answerTex);
}

test('división por partes: crédito parcial y «todas las partes» sin hablar de demostración', async ({ page }) => {
  const id = 'po-div/1/3';
  await openExercise(page, id);
  await expect(page.locator('fieldset.proof-part')).toHaveCount(2);
  await fill(page, id, { r: '12345' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('1 de 2 partes');
  await expect(feedback(page)).toContainText('Residuo');
  await fill(page, id);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await expect(feedback(page)).toContainText('Todas las partes son correctas');
  await expect(feedback(page)).not.toContainText('demostración');
});

test('raíces: lista exacta con radicales, aviso si se repite una raíz', async ({ page }) => {
  let s = 1;
  while (!exOf(`po-roots/2/${s}`).answerTex.includes('sqrt')) s++;
  const id = `po-roots/2/${s}`, ex = exOf(id);
  await openExercise(page, id);
  const field = page.locator('math-field').first();
  const first = ex.answerTex.split(',\\ ')[0];
  await setField(field, `${ex.answerTex},\\ ${first}`);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('Repetiste');
  await setField(field, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('Cardano-Vieta con raíces en progresión: un número y una lista en la misma respuesta', async ({ page }) => {
  let s = 1;
  while (!(exOf(`po-vieta/3/${s}`).answer.kind === 'proof' && partsOf(`po-vieta/3/${s}`).some(p => p.key === 'roots'))) s++;
  const id = `po-vieta/3/${s}`;
  await openExercise(page, id);
  await fill(page, id);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('la tecla de variable escribe x en polinomios y en el desarrollo del binomio', async ({ page }) => {
  for (const id of ['po-div/2/1', 'bn-expand/1/1']) {
    await openExercise(page, id);
    await page.getByRole('button', { name: /Teclado/ }).first().click();
    await expect(page.getByRole('button', { name: 'Variable x' })).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar teclado' }).click();
  }
});

test('cada parte muestra su enunciado solo si añade algo a la etiqueta', async ({ page }) => {
  // «El residuo $R$.» repite la etiqueta «Residuo $R$»; «El residuo $R(x)$, de grado menor que el divisor.» no.
  await openExercise(page, 'po-div/1/3');
  await expect(part(page, 'Residuo').locator('.pp-q')).toHaveCount(0);
  await expect(part(page, 'Cociente').locator('.pp-q')).toContainText('desarrollado');
  await openExercise(page, 'po-div/2/1');
  await expect(part(page, 'Residuo').locator('.pp-q')).toContainText('grado menor');
  // En las demostraciones el enunciado de cada parte se muestra siempre.
  await openExercise(page, 'in-sum/2/3');
  await expect(page.locator('fieldset.proof-part .pp-q')).toHaveCount(4);
});

test('un residuo incorrecto sugiere comprobarlo con el teorema del residuo', async ({ page }) => {
  const id = 'po-div/1/3';
  await openExercise(page, id);
  await fill(page, id, { r: '12345' });
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('teorema del residuo');
});

test('en escritorio, el panel lateral muestra el tipo actual aunque esté al final', async ({ page }, info) => {
  test.skip(info.project.name !== 'escritorio', 'En el móvil el panel es un cajón que ya se desplaza al tipo actual.');
  await openExercise(page, 'po-fta/1/1');
  await expect(page.locator('.side .type.active')).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(0); // solo se desplaza el panel, no la página
});

test('polinomios sin conexión', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'escritorio', 'El service worker se prueba una sola vez.');
  await openExercise(page, 'c-ops/1/1');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 30_000 });
  await context.setOffline(true);
  await page.reload();
  const id = 'po-rem/3/2';
  await openExercise(page, id);
  const ex = exOf(id);
  if (ex.answer.kind === 'proof') await fill(page, id);
  else await setField(page.locator('math-field').first(), ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en polinomios (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    // Varios ejercicios con la solución completa, cada uno con su análisis de axe: rozaba los 30 s por defecto.
    test.setTimeout(90_000);
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['po-div/3/1', 'po-rem/3/1', 'po-roots/3/1', 'po-vieta/2/1', 'po-fta/3/1']) {
      await openExercise(page, id);
      const ex = exOf(id);
      if (ex.answer.kind === 'proof') await fill(page, id, { [partsOf(id)[0].key]: '0' });
      else await setField(page.locator('math-field').first(), '0');
      await checkButton(page).click();
      await expect(feedback(page)).toBeVisible();
      await page.getByRole('button', { name: /Solución/ }).click();
      const all = page.getByRole('button', { name: 'Mostrar todo' });
      if (await all.count()) await all.click();
      await page.evaluate(() => scrollTo(0, 0));
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}
