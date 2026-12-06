// Cálculo · Reglas de derivación (0.17.0): respuestas que son funciones de x (comparadas en puntos
// del dominio), trampas con mensaje propio, el teclado de funciones, el ejercicio de dominio y
// derivada por partes y sin infracciones de accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { AnswerSpec } from '../../src/domain/types';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)); };
type Fx = Extract<AnswerSpec, { kind: 'fx' }>;

async function setField(page: Page, latex: string, index = 0) {
  await page.locator('math-field').nth(index).evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

test('la página de Cálculo abre «Reglas de derivación»', async ({ page }) => {
  await page.goto('/#materia/calculo');
  await expect(page.locator('.home-title')).toHaveText('Cálculo', { timeout: 20_000 });
  await page.getByRole('list', { name: 'Tipos de ejercicio de Reglas de derivación' }).getByRole('button', { name: /Regla del producto/ }).click();
  await expect(page).toHaveURL(/#der-prod\/1\/\d+$/);
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('navigation', { name: 'Ruta del ejercicio' })).toContainText('Reglas de derivación');
});

test('regla del producto: (uv)\' = u\'v\' tiene su mensaje; una forma equivalente es correcta', async ({ page }) => {
  const id = 'der-prod/2/2';
  const spec = exOf(id).answer as Fx;
  const trap = spec.traps!.find(t => t.message.includes('producto de las derivadas'))!;
  await openExercise(page, id);
  await setField(page, trap.value);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('producto de las derivadas');
  // f(x) = 4x³e^{3x}: f'(x) = 12x²e^{3x} + 12x³e^{3x}, desarrollado en lugar de factorizado.
  expect(exOf(id).display).toBe('f(x) = 4x^{3}e^{3x}');
  await setField(page, '12x^2e^{3x}+12x^3e^{3x}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('una respuesta incorrecta recibe un contraejemplo concreto', async ({ page }) => {
  await openExercise(page, 'der-cad/2/2');
  await setField(page, '20x(2x^2-3)^3');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('tu expresión vale');
});

test('el teclado abre el grupo de funciones con ln, e y raíz n-ésima', async ({ page }) => {
  await openExercise(page, 'der-coc/2/1');
  await page.getByRole('button', { name: /Teclado/ }).first().click();
  const kb = page.getByRole('region', { name: 'Teclado matemático' });
  await expect(kb).toBeVisible();
  await expect(kb.getByRole('tab', { name: 'Funciones (Cálculo)' })).toHaveAttribute('aria-selected', 'true');
  await expect(kb.getByRole('button', { name: 'Logaritmo natural' })).toBeVisible();
  await expect(kb.getByRole('button', { name: 'Exponencial' })).toBeVisible();
  await expect(kb.getByRole('button', { name: 'Raíz n-ésima' })).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar teclado' }).click();
});

test('logaritmo: dominio y derivada se califican por separado', async ({ page }) => {
  const id = 'der-log/4/1';
  const ex = exOf(id);
  if (ex.answer.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  const [dom, der] = ex.answer.parts;
  await openExercise(page, id);
  await setField(page, '(4,\\infty)', 0);
  await setField(page, (der.spec as Fx).target, 1);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('Dominio');
  await setField(page, dom.answerTex, 0);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /^Solución/ }).click();
  await expect(page.locator('.solution-slot')).toContainText('propiedades del logaritmo');
});

for (const id of ['der-log/4/1', 'der-coc/4/1']) {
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
