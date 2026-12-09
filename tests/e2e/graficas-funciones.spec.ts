// Álgebra superior · gráficas de funciones y relaciones (0.48.0): dominio y rango leídos en la gráfica, con
// puntos huecos, flechas y asíntotas (f-gread); valores, desigualdades y f(f(a)) (f-gvals); la prueba de la recta
// vertical y la horizontal (f-vline). Los mensajes de los errores típicos y la accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { ProofPart } from '../../src/domain/types';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)); };
const partsOf = (id: string): ProofPart[] => { const a = exOf(id).answer; if (a.kind !== 'proof') throw new Error('se esperaba respuesta por partes'); return a.parts; };
async function setKey(page: Page, key: string, latex: string) {
  await page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}
async function fillAll(page: Page, id: string, except: Record<string, string> = {}) {
  for (const p of partsOf(id)) {
    const v = except[p.key] ?? (p.spec.kind === 'choice' ? p.spec.correct : p.answerTex);
    if (p.spec.kind === 'choice') await page.locator(`button.choice[data-part="${p.key}"][data-choice="${v}"]`).click();
    else await setKey(page, p.key, v);
  }
}

test('dominio y rango con hueco y asíntotas: el corchete en el hueco da su mensaje; con todo bien, correcto', async ({ page }) => {
  const id = 'f-gread/4/6';
  // Segmento de (−6, −3) relleno a (−3, 5) hueco y una rama de hipérbola con asíntotas x = −2, y = −3.
  expect(partsOf(id).map(p => p.answerTex)).toEqual(['[-6,\\ -3) \\cup (-2,\\ \\infty)', '[-3,\\ \\infty)']);
  await openExercise(page, id);
  const fig = page.locator('.exercise svg.plot').first();
  await expect(fig).toBeVisible({ timeout: 20_000 });
  await expect(fig.locator('.gp-pt.open')).toHaveCount(1);
  await fillAll(page, id, { dom: '[-6,-3]\\cup(-2,\\infty)' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('revise cuáles pertenecen');
  await setKey(page, 'dom', '[-6,-3)\\cup(-2,\\infty)');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('f(f(a)): quedarse en f(a) da su mensaje; con todo bien, correcto', async ({ page }) => {
  const id = 'f-gvals/4/1';
  expect(partsOf(id).map(p => p.answerTex)).toEqual(['(-\\infty,\\ -6) \\cup (-4,\\ 0)', '(-\\infty,\\ 0]', '-2']);
  await openExercise(page, id);
  await fillAll(page, id, { ff: '-5' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('falta aplicar');
  await setKey(page, 'ff', '-2');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('recta vertical: si no es función, la inyectividad «no aplica»; con todo bien, correcto', async ({ page }) => {
  const id = 'f-vline/4/1';
  expect(partsOf(id).map(p => p.answerTex)).toEqual(['no', '[-1,\\ 1]', 'na', '[2,\\ 4)']);
  await openExercise(page, id);
  await fillAll(page, id, { iny: 'no' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await page.locator('button.choice[data-part="iny"][data-choice="na"]').click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const id of ['f-gread/4/6', 'f-gvals/4/1', 'f-vline/4/1']) {
  test(`sin infracciones de axe con la solución abierta (${id})`, async ({ page }) => {
    test.setTimeout(90_000);
    await openExercise(page, id);
    await page.getByRole('button', { name: /^Solución/ }).click();
    const all = page.getByRole('button', { name: 'Mostrar todo' });
    if (await all.count()) await all.click();
    await expect(page.locator('.solution-slot svg.plot').first()).toBeVisible();
    await page.evaluate(() => scrollTo(0, 0));
    expect(await axe(page)).toEqual([]);
  });
}
