// Cálculo · Aplicaciones de la derivada (0.18.0): listas de números reales exactos (puntos críticos,
// dimensiones óptimas) con calificación parcial, el grupo «Números reales» del teclado, que cambia con
// cada campo, la recta tangente como función y la ausencia de infracciones de accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { ProofPart } from '../../src/domain/types';
import { parseReals } from '../../src/core/real/reals';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)); };
const partsOf = (id: string): ProofPart[] => { const a = exOf(id).answer; if (a.kind !== 'proof') throw new Error('se esperaba respuesta por partes'); return a.parts; };

async function setKey(page: Page, key: string, latex: string) {
  await page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

/** Rellena todas las partes con la respuesta oficial, salvo las indicadas en `except`. */
async function fillAll(page: Page, id: string, except: Record<string, string> = {}) {
  for (const p of partsOf(id)) {
    if (p.spec.kind === 'choice') await page.locator(`button.choice[data-part="${p.key}"][data-choice="${p.spec.correct}"]`).click();
    else await setKey(page, p.key, except[p.key] ?? p.answerTex);
  }
}

test('la página de Cálculo abre «Aplicaciones de la derivada»', async ({ page }) => {
  await page.goto('/#materia/calculo');
  await expect(page.locator('.home-title')).toHaveText('Cálculo', { timeout: 20_000 });
  await page.getByRole('list', { name: 'Tipos de ejercicio de Aplicaciones de la derivada' }).getByRole('button', { name: /Recta tangente/ }).click();
  await expect(page).toHaveURL(/#app-tan\/1\/\d+$/);
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('navigation', { name: 'Ruta del ejercicio' })).toContainText('Aplicaciones de la derivada');
});

test('puntos críticos: orden indiferente, falta un valor → parcial, y todo correcto', async ({ page }) => {
  const id = 'app-crit/1/1';
  expect(exOf(id).display).toBe('f(x) = -2x^{3} + 6x^{2} + 48x + 3');
  await openExercise(page, id);
  // Solo uno de los dos puntos críticos (−2 y 4).
  await fillAll(page, id, { crit: '4' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText(/[Ff]alta/);
  // En otro orden y sin «x =»: correcto.
  await setKey(page, 'crit', '4, -2');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('un punto crítico que no es extremo: «ninguno» es la respuesta', async ({ page }) => {
  const id = 'app-crit/3/1';
  const min = partsOf(id).find(p => p.key === 'min')!;
  expect(min.answerTex).toBe('\\text{ninguno}');
  await openExercise(page, id);
  await fillAll(page, id, { min: '\\varnothing' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /^Solución/ }).click();
  await expect(page.locator('.solution-slot')).toContainText('no cambia de signo');
});

test('optimización: el decimal aproximado pide el valor exacto; con unidades es correcto', async ({ page }) => {
  const id = 'app-opt/2/1';
  const x = partsOf(id).find(p => p.key === 'x')!;
  await openExercise(page, id);
  const approx = parseReals(x.answerTex)[0].value.toFixed(3);
  await fillAll(page, id, { x: approx });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await setKey(page, 'x', x.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('el teclado abre «Números reales» y cambia a intervalos en el campo de intervalo', async ({ page }) => {
  await openExercise(page, 'app-crit/1/1');
  await page.locator('math-field[data-key="crit"]').focus();
  await page.getByRole('button', { name: /Teclado/ }).first().click();
  const kb = page.getByRole('region', { name: 'Teclado matemático' });
  await expect(kb).toBeVisible();
  await expect(kb.getByRole('tab', { name: 'Números reales' })).toHaveAttribute('aria-selected', 'true');
  await expect(kb.getByRole('button', { name: 'Raíz cúbica' })).toBeVisible();
  await expect(kb.getByRole('button', { name: 'Ninguno' })).toBeVisible();
  await expect(kb.getByRole('button', { name: 'Más-menos (dos valores)' })).toBeVisible();
  await page.locator('math-field[data-key="inc"]').focus();
  await expect(kb.getByRole('tab', { name: 'Números reales' })).toHaveAttribute('aria-selected', 'false');
  await page.getByRole('button', { name: 'Cerrar teclado' }).click();
});

test('recta tangente y normal: la tangente en lugar de la normal se marca como error', async ({ page }) => {
  const id = 'app-tan/3/1';
  const [tan] = partsOf(id);
  await openExercise(page, id);
  await fillAll(page, id, { norm: tan.answerTex });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await fillAll(page, id);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const id of ['app-crit/3/1', 'app-opt/3/2', 'app-tan/2/1']) {
  test(`sin infracciones de axe con la solución abierta (${id})`, async ({ page }) => {
    test.setTimeout(90_000);
    await openExercise(page, id);
    await page.getByRole('button', { name: /^Solución/ }).click();
    const all = page.getByRole('button', { name: 'Mostrar todo' });
    if (await all.count()) await all.click();
    await expect(page.locator('.solution-slot .katex').first()).toBeVisible();
    await page.evaluate(() => scrollTo(0, 0));
    expect(await axe(page)).toEqual([]);
  });
}
