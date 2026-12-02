// Progresión armónica (0.11.0): fracciones con n en el denominador, trampas, listas y accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import { RatFn } from '../../src/core/numbers/ratfn';
import type { Difficulty } from '../../src/domain/types';

/** Escribe LaTeX directamente en el editor (las fracciones anidadas son incómodas de teclear). */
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

const frac = (f: RatFn, k = 1) => (k === 1 ? `\\frac{${f.num.tex()}}{${f.den.tex()}}` : `\\frac{${k}\\left(${f.num.tex()}\\right)}{${k}\\left(${f.den.tex()}\\right)}`);

test('término general como fracción: trampa, expresión no definida y forma equivalente', async ({ page }) => {
  const s = seedWhere('ph-term', 2, e => e.answer.kind === 'nexpr' && !!e.answer.traps?.length);
  const ex = makeExercise('ph-term', 2, s);
  if (ex.answer.kind !== 'nexpr' || !(ex.answer.target instanceof RatFn)) throw new Error('tipo');
  const trap = ex.answer.traps![0];
  await openExercise(page, `ph-term/2/${s}`);
  await setLatex(page, frac(trap.value as RatFn));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText(trap.message.replace(/\$[^$]*\$/g, '').trim().split(/[.:]/)[0].slice(0, 20));
  await setLatex(page, '\\frac{1}{n-3}');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('no está definida');
  // Multiplicar numerador y denominador por 2 no cambia la expresión.
  await setLatex(page, frac(ex.answer.target, 2));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('suma telescópica en n: la suma infinita no vale y S_n sí', async ({ page }) => {
  const s = seedWhere('ph-sum', 2, e => e.answer.kind === 'nexpr');
  const ex = makeExercise('ph-sum', 2, s);
  if (ex.answer.kind !== 'nexpr' || !(ex.answer.target instanceof RatFn)) throw new Error('tipo');
  const inf = ex.answer.traps!.find(t => /suma infinita/.test(t.message))!;
  await openExercise(page, `ph-sum/2/${s}`);
  await expect(page.locator('.katex-display, .display .katex').first()).toBeVisible();
  await setLatex(page, frac(inf.value as RatFn));
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('suma infinita');
  await setLatex(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('valores de x: lista de menor a mayor', async ({ page }) => {
  const s = seedWhere('ph-term', 3, e => /valores de \$x\$/.test(e.prompt));
  const ex = makeExercise('ph-term', 3, s);
  if (ex.answer.kind !== 'sequence') throw new Error('tipo');
  await openExercise(page, `ph-term/3/${s}`);
  await setLatex(page, ex.answer.values.map(v => v.tex()).join(','));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('media armónica: la media aritmética es una trampa', async ({ page }) => {
  const s = seedWhere('ph-means', 3, e => /km\/h/.test(e.prompt) && e.answer.kind === 'number' && !!e.answer.traps?.length);
  const ex = makeExercise('ph-means', 3, s);
  if (ex.answer.kind !== 'number') throw new Error('tipo');
  await openExercise(page, `ph-means/3/${s}`);
  await setLatex(page, ex.answer.traps![0].value.tex());
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await setLatex(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en la progresión armónica (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['ph-term/3/1', 'ph-term/2/1', 'ph-means/3/1', 'ph-sum/1/1', 'ph-sum/2/1', 'ph-sum/3/1']) {
      await openExercise(page, id);
      await page.getByRole('button', { name: /Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      await page.evaluate(() => scrollTo(0, 0));
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}
