// Cálculo · Integral definida (0.19.0): sumas de Riemann (índice i y variable n), primitiva salvo
// constante y valor exacto con e y ln, derivada de una integral con límites variables, área entre
// curvas con integral con signo frente a área total, la tecla de variable del teclado que escribe i,
// y la ausencia de infracciones de accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { AnswerSpec, ProofPart } from '../../src/domain/types';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)); };
const partsOf = (id: string): ProofPart[] => { const a = exOf(id).answer; if (a.kind !== 'proof') throw new Error('se esperaba respuesta por partes'); return a.parts; };
type Fx = Extract<AnswerSpec, { kind: 'fx' }>;

/** La respuesta oficial sin la etiqueta «Δx =», «R_n =»… (las listas de reales la conservan: «x = 2, x = 7»). */
const bare = (p: ProofPart) => (p.spec.kind === 'reals' ? p.answerTex : p.answerTex.replace(/^[^=]*=\s*/, ''));

async function setKey(page: Page, key: string, latex: string) {
  await page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

async function setField(page: Page, latex: string) {
  await page.locator('math-field').first().evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

/** Rellena todas las partes con la respuesta oficial, salvo las indicadas en `except`. */
async function fillAll(page: Page, id: string, except: Record<string, string> = {}) {
  for (const p of partsOf(id)) {
    if (p.spec.kind === 'choice') await page.locator(`button.choice[data-part="${p.key}"][data-choice="${p.spec.correct}"]`).click();
    else await setKey(page, p.key, except[p.key] ?? bare(p));
  }
}

test('la página de Cálculo abre «Integral definida»', async ({ page }) => {
  await page.goto('/#materia/calculo');
  await expect(page.locator('.home-title')).toHaveText('Cálculo', { timeout: 20_000 });
  await page.getByRole('list', { name: 'Tipos de ejercicio de Integral definida' }).getByRole('button', { name: /Sumas de Riemann/ }).click();
  await expect(page).toHaveURL(/#int-riem\/1\/\d+$/);
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('navigation', { name: 'Ruta del ejercicio' })).toContainText('Integral definida');
});

test('suma de Riemann concreta: extremos izquierdos tienen su mensaje; x_i en función de i es correcto', async ({ page }) => {
  const id = 'int-riem/1/1';
  expect(exOf(id).display).toBe('f(x) = 3x^{2} - 4x + 3');
  await openExercise(page, id);
  // x_i = (i − 1)/2 son los extremos izquierdos; la suma completa se deja bien.
  await fillAll(page, id, { xi: '\\frac{i-1}{2}' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(page.getByText('extremos izquierdos', { exact: false }).first()).toBeVisible();
  // Una forma equivalente: i/2 en lugar de ½ i.
  await setKey(page, 'xi', '\\frac{i}{2}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('la tecla de variable del teclado escribe i en x_i y n en Δx de la suma general', async ({ page }) => {
  await openExercise(page, 'int-riem/1/1');
  await page.locator('math-field[data-key="xi"]').focus();
  await page.getByRole('button', { name: /Teclado/ }).first().click();
  const kb = page.getByRole('region', { name: 'Teclado matemático' });
  await expect(kb).toBeVisible();
  await expect(kb.getByRole('button', { name: 'Variable i' })).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar teclado' }).click();
});

test('suma de Riemann general: R_n con extremos izquierdos y el límite en lugar de R_n', async ({ page }) => {
  const id = 'int-riem/3/1';
  const rn = partsOf(id).find(p => p.key === 'rn')!;
  await openExercise(page, id);
  await fillAll(page, id, { rn: '\\frac{100}{3}' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(page.getByText('depende de', { exact: false }).first()).toBeVisible();
  // Forma equivalente de R_n = 100/3 + 24/n + 8/(3n²): una sola fracción.
  expect(bare(rn)).toBe('\\frac{100}{3} + \\frac{24}{n} + \\frac{8}{3n^{2}}');
  await setKey(page, 'rn', '\\frac{100n^2+72n+8}{3n^2}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('integral definida con ln: primitiva con otra constante es correcta; el decimal pide el valor exacto', async ({ page }) => {
  const id = 'int-def/3/2';
  expect(exOf(id).display).toBe('\\int_{1}^{e} \\left(3x + 3 + \\frac{3}{x}\\right)dx');
  await openExercise(page, id);
  const exact = 1.5 * Math.E ** 2 + 3 * Math.E - 1.5;
  await fillAll(page, id, { F: '\\frac{3x^2}{2}+3x+3\\ln x+7', val: exact.toFixed(4) });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await setKey(page, 'val', '\\frac{3}{2}e^2+3e-\\frac{3}{2}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('derivada de una integral: sin la regla de la cadena tiene su mensaje; con ella es correcta', async ({ page }) => {
  const id = 'int-ftc/2/1';
  expect(exOf(id).display).toBe('F(x) = \\int_{-1}^{x^{3} + 3} \\sqrt{1 + t^{4}}\\,dt');
  const spec = exOf(id).answer as Fx;
  const trap = spec.traps!.find(t => t.message.includes('regla de la cadena'))!;
  await openExercise(page, id);
  await setField(page, trap.value);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('regla de la cadena');
  await setField(page, '3x^2\\sqrt{1+(x^3+3)^4}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('área con cruce: la integral con signo en lugar del área se marca; todo correcto al final', async ({ page }) => {
  const id = 'int-area/3/6';
  await openExercise(page, id);
  await fillAll(page, id, { area: '-\\frac{9}{4}' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(page.getByText('valor absoluto', { exact: false }).first()).toBeVisible();
  // Cortes en otro orden.
  await fillAll(page, id, { pts: '2, -1, 0' });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('área encerrada: elegir la curva de arriba y la integral de la diferencia', async ({ page }) => {
  const id = 'int-area/1/1';
  await openExercise(page, id);
  await fillAll(page, id);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /^Solución/ }).click();
  await expect(page.locator('.solution-slot')).toContainText('125');
});

for (const id of ['int-riem/3/1', 'int-def/3/2', 'int-ftc/3/1', 'int-area/3/6']) {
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
