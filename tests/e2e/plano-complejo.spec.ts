// Álgebra superior · plano complejo (0.45.0): ubicar complejos (cuadrícula cartesiana), ubicarlos en forma polar y
// dibujar las raíces n-ésimas en la cuadrícula polar; coordenadas polares escritas, flechas y accesibilidad.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';

test('raíces n-ésimas: en cualquier orden y en polares; una repetida es medio crédito', async ({ page }) => {
  // z³ = i: raíces de módulo 1 en 30°, 150° y 270°.
  await openExercise(page, 'c-rootsg/1/1');
  const field = page.locator('input.gi-field');
  await expect(page.locator('.graph-input .grapher svg').first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.graph-input .gr-axname').first()).toHaveText('Re');
  await field.fill('Z_0 = (1; 150°); Z_1 = (1; 150°); Z_2 = (0, -1)');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('2 de los 3 puntos');
  await field.fill('Z_0 = (0, -1); Z_1 = (1; 150°); Z_2 = (1; pi/6)');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await axe(page);
});

test('forma polar: las flechas cambian el radio y el ángulo, y se escribe en polares', async ({ page }) => {
  await openExercise(page, 'c-polarg/1/1');
  const field = page.locator('input.gi-field');
  await expect(page.locator('.graph-input .grapher svg').first()).toBeVisible({ timeout: 20_000 });
  // A empieza en (3; 195°): ↓ la acerca al origen y → la gira 15° en sentido horario.
  await page.locator('.graph-input .gr-drag').first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(field).toHaveValue(/A = \(2; 195°\)/);
  for (let k = 0; k < 5; k++) await page.keyboard.press('ArrowRight');
  await expect(field).toHaveValue(/A = \(2; 120°\)/);
  await field.fill('A = (2; 120°); B = (1; -30°); C = (2; 240°)');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('plano complejo: z ± w e iz con z y w dibujados; la solución se dibuja', async ({ page }) => {
  await openExercise(page, 'c-plane/2/1');
  const field = page.locator('input.gi-field');
  await expect(page.locator('.graph-input .grapher svg').first()).toBeVisible({ timeout: 20_000 });
  await field.fill('A = (3, -5); B = (5, -1); C = (-3, -4)');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await field.fill('A = (3, -5); B = (5, -1); C = (3, 4)');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await axe(page);
});
