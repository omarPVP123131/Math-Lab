// Progresión geométrica (0.10.0): expresiones con potencias de n, trampas, listas y accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { Difficulty } from '../../src/domain/types';
import { ExpSum } from '../../src/core/numbers/expsum';

/** Escribe LaTeX directamente en el editor (las potencias con fracciones son incómodas de teclear). */
async function setLatex(page: Page, latex: string) {
  await page.locator('math-field').first().evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

/** Primera semilla cuyo ejercicio cumple la condición (los generadores son deterministas). */
function seedWhere(id: string, d: Difficulty, pred: (e: ReturnType<typeof makeExercise>) => boolean): number {
  for (let s = 1; s < 500; s++) if (pred(makeExercise(id, d, s))) return s;
  throw new Error(`sin semilla para ${id}/${d}`);
}

test('término general: trampa del exponente n, contraejemplo y forma equivalente', async ({ page }) => {
  const s = seedWhere('pg-term', 2, e => e.answer.kind === 'nexpr' && e.answer.seq === 'a');
  const ex = makeExercise('pg-term', 2, s);
  if (ex.answer.kind !== 'nexpr' || !(ex.answer.target instanceof ExpSum)) throw new Error('tipo');
  const [{ c, r }] = ex.answer.target.terms; // aₙ = c·rⁿ
  const a1 = c.mul(r);
  await openExercise(page, `pg-term/2/${s}`);
  await setLatex(page, `${a1.tex()}\\cdot \\left(${r.tex()}\\right)^{n}`);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('el exponente es');
  await typeAnswer(page, '5n');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('tu expresión da');
  // c·rⁿ es la misma expresión que a₁·rⁿ⁻¹ escrita de otra forma.
  await setLatex(page, `${c.tex()}\\cdot \\left(${r.tex()}\\right)^{n}`);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('suma infinita con decimal periódico: fracción exacta', async ({ page }) => {
  const s = seedWhere('pg-infinite', 2, e => /decimal periódico/.test(e.prompt));
  const ex = makeExercise('pg-infinite', 2, s);
  if (ex.answer.kind !== 'number') throw new Error('tipo');
  await openExercise(page, `pg-infinite/2/${s}`);
  await expect(page.locator('.prompt .katex').first()).toBeVisible();
  await typeAnswer(page, ex.answer.value.toString());
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('problema mixto: lista en orden; en otro orden es parcial', async ({ page }) => {
  const s = seedWhere('pg-means', 3, e => /progresión aritmética creciente/.test(e.prompt));
  const ex = makeExercise('pg-means', 3, s);
  if (ex.answer.kind !== 'sequence') throw new Error('tipo');
  const v = ex.answer.values.map(x => x.toString());
  await openExercise(page, `pg-means/3/${s}`);
  await typeAnswer(page, [...v].reverse().join(', '));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await typeAnswer(page, v.join(', '));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en la progresión geométrica (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['pg-term/3/1', 'pg-sum/2/1', 'pg-infinite/2/1', 'pg-infinite/3/1', 'pg-means/2/1']) {
      await openExercise(page, id);
      await page.getByRole('button', { name: /Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      await page.evaluate(() => scrollTo(0, 0));
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}
