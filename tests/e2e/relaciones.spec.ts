// Relaciones de equivalencia (0.8.0): grafo dirigido, propiedades, clausuras con pares y conjunto cociente.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { AnswerSpec } from '../../src/domain/types';

/** LaTeX oficial → lo que se teclearía: {(1,3),(2,3)}. */
const typed = (tex: string) => tex.replace(/\\\{/g, '{').replace(/\\\}/g, '}').replace(/\s+/g, '');

test('propiedades con el grafo: incorrecta, correcta y contraejemplos en la solución', async ({ page }) => {
  const ex = makeExercise('r-props', 1, 1);
  const a = ex.answer as Extract<AnswerSpec, { kind: 'choice' }>;
  await openExercise(page, 'r-props/1/1');
  await expect(page.locator('.ex-figure svg.digraph')).toHaveAttribute('aria-label', /^Grafo dirigido de la relación [RS] en A = \{1, 2, 3(, 4)?\}\. Flechas: /);
  const wrong = a.options.find(o => o.id !== a.correct)!;
  await page.getByRole('button', { name: wrong.label, exact: true }).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await page.getByRole('button', { name: a.options.find(o => o.id === a.correct)!.label, exact: true }).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.steps .step').filter({ hasText: 'Conclusión' })).toBeVisible();
  await expect(page.locator('.final')).toBeVisible();
});

test('completar a simétrica: un par que ya estaba, después correcta', async ({ page }) => {
  const ex = makeExercise('r-close', 1, 1);
  const a = ex.answer as Extract<AnswerSpec, { kind: 'setLiteral' }>;
  await openExercise(page, 'r-close/1/1');
  const answer = typed(ex.answerTex);
  await typeAnswer(page, answer.replace(/\}$/, `,${a.known![0]}}`));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('ya está en el enunciado');
  await typeAnswer(page, answer);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.steps svg.digraph')).toHaveAttribute('aria-label', /Resaltadas: /);
});

test('conjunto cociente: falta una clase, después correcto', async ({ page }) => {
  const ex = makeExercise('r-classes', 3, 1);
  await openExercise(page, 'r-classes/3/1');
  const answer = typed(ex.answerTex); // {{1,3,4},{2},{5}}
  await typeAnswer(page, answer.replace(/,\{[^{}]*\}\}$/, '}'));
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('falta 1 clase');
  await typeAnswer(page, answer);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en relaciones (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    // Varios ejercicios con la solución completa, cada uno con su análisis de axe: rozaba los 30 s por defecto.
    test.setTimeout(90_000);
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['r-props/1/2', 'r-close/2/2', 'r-classes/1/1', 'r-props/3/4']) {
      await openExercise(page, id);
      await page.getByRole('button', { name: /Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      // «Mostrar todo» desplaza la página; arriba ningún botón queda bajo la cabecera fija.
      await page.evaluate(() => scrollTo(0, 0));
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}

test('relaciones sin conexión', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'escritorio', 'El service worker se prueba una sola vez.');
  await openExercise(page, 'r-props/2/1');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 30_000 });
  await context.setOffline(true);
  await page.reload();
  const ex = makeExercise('r-classes', 1, 2);
  await openExercise(page, 'r-classes/1/2');
  await expect(page.locator('.ex-figure svg.digraph')).toBeVisible();
  await typeAnswer(page, typed(ex.answerTex));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});
