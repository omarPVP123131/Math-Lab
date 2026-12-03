// Inducción matemática (0.13.0): demostraciones por partes. Cada parte se califica por separado
// (crédito parcial), elegir una opción no envía la respuesta, una parte vacía no cuenta como intento,
// el teclado escribe en k, funciona sin conexión y sin infracciones de accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { ProofPart } from '../../src/domain/types';

const partsOf = (id: string) => {
  const [t, d, s] = id.split('/');
  return (makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)).answer as { parts: ProofPart[] }).parts;
};
const part = (page: Page, title: string) => page.locator('fieldset.proof-part').filter({ has: page.locator('legend', { hasText: title }) });

async function setPart(page: Page, title: string, latex: string) {
  await part(page, title).locator('math-field').evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

/** Rellena la demostración con las respuestas oficiales, salvo las partes indicadas. */
async function fill(page: Page, id: string, override: Record<string, string> = {}) {
  for (const p of partsOf(id)) {
    const v = override[p.key] ?? (p.spec.kind === 'choice' ? p.spec.correct : p.answerTex);
    if (p.spec.kind === 'choice') await part(page, p.title).locator(`[data-choice="${v}"]`).click();
    else await setPart(page, p.title, v);
  }
}

test('demostración por partes: crédito parcial, explicación por parte y demostración completa', async ({ page }) => {
  const id = 'in-sum/2/3';
  await openExercise(page, id);
  await expect(page.locator('fieldset.proof-part')).toHaveCount(4);
  await fill(page, id, { step: '0' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('3 de 4 partes');
  await expect(feedback(page)).toContainText('Paso inductivo');
  await fill(page, id);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await expect(feedback(page)).toContainText('demostración está completa');
});

test('elegir una opción no envía; una parte vacía se pide sin calificar', async ({ page }) => {
  const id = 'in-div/1/2';
  await openExercise(page, id);
  const hyp = partsOf(id).find(p => p.key === 'hyp')!;
  const btn = part(page, hyp.title).locator('.choice').first();
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await expect(feedback(page)).toBeHidden();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/error/);
  await expect(feedback(page)).toContainText('Falta completar');
});

test('desigualdad: n0 y la diferencia del paso; el teclado escribe en k', async ({ page }) => {
  const id = 'in-ineq/2/5';
  await openExercise(page, id);
  await page.getByRole('button', { name: /Teclado/ }).first().click();
  await expect(page.getByRole('button', { name: 'Variable k' })).toBeVisible();
  await page.keyboard.press('Escape');
  await fill(page, id);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('recurrencia de segundo orden: inducción fuerte', async ({ page }) => {
  let s = 1;
  while (!/fuerte/.test(JSON.stringify(makeExercise('in-rec', 3, s).steps))) s++;
  const id = `in-rec/3/${s}`;
  await openExercise(page, id);
  await expect(part(page, 'Hipótesis de inducción')).toContainText('para todos los enteros');
  await fill(page, id);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('inducción sin conexión', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'escritorio', 'El service worker se prueba una sola vez.');
  await openExercise(page, 'c-ops/1/1');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 30_000 });
  await context.setOffline(true);
  await page.reload();
  const id = 'in-rec/1/4';
  await openExercise(page, id);
  await fill(page, id);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en inducción (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    // Varios ejercicios con la solución completa, cada uno con su análisis de axe: rozaba los 30 s por defecto.
    test.setTimeout(90_000);
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['in-sum/3/1', 'in-div/3/1', 'in-ineq/3/1', 'in-rec/3/2']) {
      await openExercise(page, id);
      await fill(page, id, { step: '1' });
      await checkButton(page).click();
      await expect(feedback(page)).toHaveClass(/partial/);
      await page.getByRole('button', { name: /Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      await page.evaluate(() => scrollTo(0, 0));
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}
