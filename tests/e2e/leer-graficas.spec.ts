// Cálculo · leer gráficas (0.44.0): con la gráfica de f′, crecimiento, extremos, concavidad e inflexión de f
// (cg-sign), e integrales definidas con áreas de figuras leídas en la gráfica de f, con π (cg-int). Los mensajes
// de los errores típicos y la ausencia de infracciones de accesibilidad.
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
  for (const p of partsOf(id)) await setKey(page, p.key, except[p.key] ?? p.answerTex);
}

test('gráfica de f′: los ceros de f′ como inflexiones dan su mensaje; con todo bien, correcto', async ({ page }) => {
  const id = 'cg-sign/4/1';
  // f′ poligonal: ceros en −1, 3/2, 5/2 y 7/2; picos y valles (inflexiones de f) en −3, 0, 2 y 3.
  expect(partsOf(id).find(p => p.key === 'infl')!.answerTex).toBe('x = -3,\\ x = 0,\\ x = 2,\\ x = 3');
  await openExercise(page, id);
  await expect(page.locator('.exercise svg.plot').first()).toBeVisible({ timeout: 20_000 });
  await fillAll(page, id, { infl: '-1, \\frac{3}{2}, \\frac{5}{2}, \\frac{7}{2}' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('no son los ceros');
  await setKey(page, 'infl', '0, 3, -3, 2');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('integral a partir de la gráfica: el área total no es la integral; con π escrito a mano, correcto', async ({ page }) => {
  const id = 'cg-int/4/1';
  // Segmentos y un semicírculo de radio 1 debajo del eje: ∫ = −4 − π/2, área total = 11/2 + π/2.
  expect(partsOf(id).map(p => p.answerTex)).toEqual(['-4 - \\frac{\\pi}{2}', '\\frac{11}{2} + \\frac{\\pi}{2}', '-\\pi']);
  await openExercise(page, id);
  await fillAll(page, id, { int: '\\frac{11}{2}+\\frac{\\pi}{2}' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('área total');
  await setKey(page, 'int', '-\\frac{8+\\pi}{2}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const id of ['cg-sign/4/1', 'cg-int/4/1']) {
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
