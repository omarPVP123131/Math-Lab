// Teorema del binomio (0.12.0): desarrollo exigido sin paréntesis, trampas de signo y de «potencia de
// la suma», exponentes de varias cifras en texto plano, pares (n, k) y accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { Difficulty } from '../../src/domain/types';

async function setLatex(page: Page, latex: string) {
  await page.locator('math-field').first().evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

function seedWhere(id: string, d: Difficulty, pred: (e: ReturnType<typeof makeExercise>) => boolean): number {
  for (let s = 1; s < 500; s++) if (pred(makeExercise(id, d, s))) return s;
  throw new Error(`sin semilla para ${id}/${d}`);
}

test('desarrollo: sin desarrollar no vale, la trampa de signos se explica y el desarrollo sí', async ({ page }) => {
  const s = seedWhere('bn-expand', 1, e => e.answer.kind === 'poly' && /Desarrolla \$\\left\(/.test(e.prompt) && !!e.answer.traps?.some(t => /signos/.test(t.message)));
  const ex = makeExercise('bn-expand', 1, s);
  if (ex.answer.kind !== 'poly') throw new Error('tipo');
  const bin = /\$([^$]+)\$/.exec(ex.prompt)![1];
  await openExercise(page, `bn-expand/1/${s}`);
  await setLatex(page, bin);
  await checkButton(page).click();
  await expect(feedback(page)).not.toHaveClass(/correct/);
  await expect(feedback(page)).toContainText('desarrollada');
  await setLatex(page, ex.answer.traps!.find(t => /signos/.test(t.message))!.value.tex('x'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('signos');
  await setLatex(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('coeficiente de un término: la respuesta exacta se acepta', async ({ page }) => {
  const s = seedWhere('bn-term', 2, e => /coeficiente de \$x/.test(e.prompt) && e.answer.kind === 'number');
  const ex = makeExercise('bn-term', 2, s);
  await openExercise(page, `bn-term/2/${s}`);
  await expect(page.locator('.statement .katex').first()).toBeVisible();
  await setLatex(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('valor exacto con el binomio: la suma de potencias es una trampa', async ({ page }) => {
  const s = seedWhere('bn-expand', 2, e => /valor exacto de \$\d+\^/.test(e.prompt) && e.answer.kind === 'number' && !!e.answer.traps?.length);
  const ex = makeExercise('bn-expand', 2, s);
  if (ex.answer.kind !== 'number') throw new Error('tipo');
  await openExercise(page, `bn-expand/2/${s}`);
  await setLatex(page, ex.answer.traps![0].value.tex());
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await setLatex(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('razón de tres números combinatorios: el par n, k', async ({ page }) => {
  const s = seedWhere('bn-coef', 3, e => /en la razón/.test(e.prompt));
  const ex = makeExercise('bn-coef', 3, s);
  if (ex.answer.kind !== 'sequence') throw new Error('tipo');
  await openExercise(page, `bn-coef/3/${s}`);
  await setLatex(page, ex.answer.values.map(v => v.tex()).join(','));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('resto con el binomio', async ({ page }) => {
  const s = seedWhere('bn-problems', 1, e => /resto de dividir/.test(e.prompt));
  const ex = makeExercise('bn-problems', 1, s);
  await openExercise(page, `bn-problems/1/${s}`);
  await setLatex(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en el teorema del binomio (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['bn-coef/3/1', 'bn-term/3/1', 'bn-expand/2/1', 'bn-expand/3/1', 'bn-problems/3/1']) {
      await openExercise(page, id);
      await page.getByRole('button', { name: /Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      await page.evaluate(() => scrollTo(0, 0));
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}
