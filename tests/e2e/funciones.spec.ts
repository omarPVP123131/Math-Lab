// Funciones (0.7.0): diagramas sagitales, rango con letras, intervalos y clasificación.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';

test('preimagen con intervalos: cierres mal, después correcta, y solución', async ({ page }) => {
  await openExercise(page, 'f-img/3/2'); // h⁻¹([-3, 0)) = [1, 2) ∪ (4, 5]
  await typeAnswer(page, '[1,2]\\cup [4,5]');
  await expect(page.locator('.field-status')).toContainText('Escritura correcta');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('corchete');

  await typeAnswer(page, '[1,2)\\cup (4,5]');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);

  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.steps .step').filter({ hasText: 'Sacando raíz cuadrada' })).toBeVisible();
  await expect(page.locator('.final')).toBeVisible();
});

test('un intervalo mal escrito se señala antes de verificar', async ({ page }) => {
  await openExercise(page, 'f-range/3/1');
  await typeAnswer(page, '[4,\\infty ]');
  await expect(page.locator('.field-status')).toContainText('paréntesis');
});

test('clasificar con el diagrama sagital', async ({ page }) => {
  await openExercise(page, 'f-class/1/1');
  const fig = page.locator('.ex-figure svg.sagittal');
  await expect(fig).toHaveAttribute('aria-label', /Diagrama sagital de la función h, de A = \{1, 2, 3, 4\} en B = \{p, q\}\. Flechas: 1 a q; 2 a p/);
  await page.getByRole('button', { name: 'Inyectiva, pero no sobreyectiva' }).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await page.getByRole('button', { name: 'Sobreyectiva, pero no inyectiva' }).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.steps svg.sagittal')).toHaveAttribute('aria-label', /Resaltados: en B, \{p, q\}/);
});

test('rango con letras y teclado de letras', async ({ page }) => {
  await openExercise(page, 'f-range/1/1');
  await page.getByRole('button', { name: /Teclado/ }).click();
  await expect(page.getByRole('tab', { name: 'Letras' })).toHaveAttribute('aria-selected', 'true');
  await typeAnswer(page, '{s,q,r}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('el teclado propio escribe intervalos', async ({ page }) => {
  await openExercise(page, 'f-range/3/2'); // rango ℝ ∖ {3}
  const ex = makeExercise('f-range', 3, 2);
  expect(ex.answerTex).toBe('\\mathbb{R}\\setminus\\{3\\}');
  await page.getByRole('button', { name: /Teclado/ }).click();
  await expect(page.getByRole('tab', { name: 'Intervalos' })).toHaveAttribute('aria-selected', 'true');
  await page.locator('math-field').first().evaluate((mf: HTMLElement) => mf.focus());
  const kb = page.getByRole('region', { name: 'Teclado matemático' });
  for (const k of ['Paréntesis izquierdo (excluye el extremo)', 'Menos', 'Infinito', 'Coma', '3', 'Paréntesis derecho (excluye el extremo)', 'Unión de intervalos',
    'Paréntesis izquierdo (excluye el extremo)', '3', 'Coma', 'Infinito', 'Paréntesis derecho (excluye el extremo)']) {
    await kb.getByRole('button', { name: k, exact: true }).click();
  }
  await kb.getByRole('button', { name: 'Verificar respuesta' }).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en funciones (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['f-class/1/1', 'f-range/2/3', 'f-img/3/2']) {
      await openExercise(page, id);
      await page.getByRole('button', { name: /Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      // Arriba del todo: a media página, axe cuenta como tapado por la barra superior fija (y sus
      // enlaces y botones) cualquier control que quede debajo de ella.
      await page.evaluate(() => scrollTo(0, 0));
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}

test('funciones sin conexión', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'escritorio', 'El service worker se prueba una sola vez.');
  await openExercise(page, 'f-class/2/1');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 30_000 });
  await context.setOffline(true);
  await page.reload();
  await openExercise(page, 'f-img/3/3'); // h⁻¹([-1, ∞)) = [-4, ∞)
  await typeAnswer(page, '[-4,\\infty )');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await openExercise(page, 'f-class/1/1');
  await expect(page.locator('.ex-figure svg.sagittal')).toBeVisible();
});
