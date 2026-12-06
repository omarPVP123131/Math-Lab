// Flujo completo de práctica sobre la compilación de producción: abrir, responder, pistas,
// solución, reproducibilidad por enlace y persistencia del progreso.
import { test, expect } from '@playwright/test';
import { checkButton, feedback, openExercise, typeAnswer } from './helpers';

test('resuelve un ejercicio de conjuntos escribiendo con el teclado y muestra la solución', async ({ page }) => {
  await openExercise(page, 's-ext/3/1');
  await expect(page.locator('.display')).toContainText('x');
  await typeAnswer(page, '{-5,0}');
  await expect(page.locator('.field-status')).toContainText('Escritura correcta');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await expect(feedback(page)).toContainText('Correcto');

  await page.getByRole('button', { name: /^Solución/ }).click();
  const solution = page.getByRole('region', { name: 'Solución paso a paso' });
  await expect(solution).toBeVisible();
  await solution.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(solution.locator('.final')).toBeVisible();
  await expect(solution.locator('.final')).toContainText('5');
});

test('números complejos: una respuesta incorrecta y después la correcta', async ({ page }) => {
  await openExercise(page, 'c-eq/2/77');
  await typeAnswer(page, '1');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);

  await typeAnswer(page, '-1+i,-1-i');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('opción múltiple: elegir una opción la verifica', async ({ page }) => {
  await openExercise(page, 's-comp/3/1');
  const options = page.locator('.choice');
  await expect(options).toHaveCount(4);
  await options.filter({ hasText: 'c)' }).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await expect(options.filter({ hasText: 'c)' })).toHaveAttribute('aria-pressed', 'true');
});

test('ejercicio con varios campos (módulo y argumentos)', async ({ page }) => {
  await openExercise(page, 'c-roots/3/11');
  const fields = page.locator('math-field');
  await expect(fields).toHaveCount(2);
  await fields.nth(0).evaluate((mf: HTMLElement & { value: string }) => { mf.value = '2'; mf.dispatchEvent(new Event('input', { bubbles: true })); });
  await fields.nth(1).evaluate((mf: HTMLElement & { value: string }) => {
    mf.value = String.raw`\frac{\pi}{6},\frac{2\pi}{3},\frac{7\pi}{6},\frac{5\pi}{3}`;
    mf.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('las pistas se muestran de una en una y se agotan', async ({ page }) => {
  await openExercise(page, 's-ext/3/1');
  const hint = page.getByRole('button', { name: /^Pista/ });
  await hint.click();
  await expect(page.locator('.hint')).toHaveCount(1);
  await expect(page.locator('.hint').first()).toContainText('Pista 1 de');
  while (await hint.isEnabled()) await hint.click();
  await expect(hint).toBeDisabled();
});

test('el mismo enlace reproduce el mismo ejercicio y «Siguiente» genera otro', async ({ page }) => {
  await openExercise(page, 'c-ops/4/424242');
  const statement = await page.locator('.statement').textContent() ?? '';
  expect(statement.length).toBeGreaterThan(10);
  await page.reload();
  await expect(page.locator('math-field').first()).toBeVisible();
  await expect(page.locator('.statement')).toHaveText(statement);

  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page).not.toHaveURL(/424242/);
  await expect(page).toHaveURL(/#c-ops\/4\/\d+$/);
});

test('un enlace no válido abre otro ejercicio y lo indica', async ({ page }) => {
  await page.goto('/#tipo-inexistente/9/abc');
  // Puede coincidir con el aviso de «disponible sin conexión»: se busca el aviso por su texto.
  await expect(page.locator('.toast').filter({ hasText: 'no corresponde a ningún tipo' })).toBeVisible();
  await expect(page).toHaveURL(/#[a-z]+-[a-z]+\/[123]\/\d+$/);
});

test('el progreso se conserva al recargar', async ({ page }) => {
  await openExercise(page, 's-comp/3/1');
  await page.locator('.choice').filter({ hasText: 'c)' }).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.reload();
  await expect(page.locator('.progress-chip')).toHaveAttribute('aria-label', /Progreso: 1 resueltos/);
});

test('cuatro niveles: botones, atajos Alt+1 a Alt+4 y la dirección', async ({ page }) => {
  await openExercise(page, 's-ops/2/5');
  const levels = page.locator('.seg button[data-d]');
  await expect(levels).toHaveText(['Básico', 'Normal', 'Intermedio', 'Difícil']);
  await expect(levels.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(levels.nth(0)).toHaveAttribute('title', /casos más directos/);
  await page.keyboard.press('Alt+Digit4');
  await expect(page).toHaveURL(/#s-ops\/4\/\d+$/);
  await expect(levels.nth(3)).toHaveAttribute('aria-pressed', 'true');
  await levels.nth(0).click();
  await expect(page).toHaveURL(/#s-ops\/1\/\d+$/);
  await expect(page.locator('math-field').first()).toBeVisible();
  // Los cuatro botones caben en la cabecera del ejercicio.
  const box = await page.locator('.seg:has(button[data-d])').boundingBox();
  const vw = page.viewportSize()!.width;
  expect(box && box.x >= 0 && box.x + box.width <= vw).toBeTruthy();
});
