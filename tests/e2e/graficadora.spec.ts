// Graficadora (0.42.0): objetos escritos con sintaxis de GeoGebra, valores calculados, enlace para
// compartir y comandos para GeoGebra; ejercicios en los que se grafica (arrastrando o escribiendo los
// puntos) y la gráfica de una solución abierta en la graficadora. Sin infracciones de accesibilidad.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';

test('la graficadora dibuja lo escrito, calcula valores y lo guarda en el enlace', async ({ page }) => {
  // Objetos: A = (1, 2), B = (4, 6), d = Distance(A, B) (en base64url, como lo escribe «Copiar enlace»).
  await page.goto('/#graficadora?e=QSA9ICgxLCAyKQpCID0gKDQsIDYpCmQgPSBEaXN0YW5jZShBLCBCKQ');
  await expect(page.locator('.home-title')).toHaveText('Graficadora', { timeout: 20_000 });
  await expect(page.locator('.gx-input')).toHaveCount(4);
  await expect(page.locator('.gx-row').nth(2)).toContainText('5');
  // Un objeto nuevo en el renglón vacío.
  await page.locator('.gx-input').last().fill('f(x) = x^2 - 3');
  await expect(page.locator('.gx-canvas svg path').first()).toBeVisible();
  await expect(page.locator('.gx-err:visible')).toHaveCount(0);
  // Un error de sintaxis se explica en su renglón.
  await page.locator('.gx-input').last().fill('Line(A');
  await expect(page.locator('.gx-err:visible').first()).not.toBeEmpty();
  // Los comandos para GeoGebra llevan los objetos.
  await page.getByText('Ver los comandos para GeoGebra').click();
  await expect(page.locator('.gx-cmds')).toHaveValue(/Execute\(\{.*A = \(1, 2\)/s);
});

test('los ejemplos de Cálculo abren con sus objetos y la página es accesible', async ({ page }) => {
  await page.goto('/#graficadora');
  await expect(page.locator('.home-title')).toHaveText('Graficadora', { timeout: 20_000 });
  await page.getByRole('combobox', { name: 'Abrir un ejemplo' }).selectOption({ label: 'Sumas de Riemann' });
  await expect(page.locator('.gx-input').first()).toHaveValue('f(x) = x^2 / 4 + 1');
  await expect(page.locator('.gx-range').first()).toBeVisible();
  await axe(page);
});

test('graficar una recta: un punto fuera es medio crédito; con los dos puntos es correcto', async ({ page }) => {
  await openExercise(page, 'gg-line/1/3');
  const field = page.locator('input.gi-field');
  await expect(page.locator('.graph-input .grapher svg').first()).toBeVisible({ timeout: 20_000 });
  // La recta pasa por (−4, −2) y (4, 2).
  const sol = 'P = (-4, -2); Q = (4, 2)';
  await field.fill('P = (-4, -2); Q = (4, 3)');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('pasa por');
  await field.fill(sol);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('los puntos se mueven con las flechas y la escritura se actualiza', async ({ page }) => {
  await openExercise(page, 'cg-deriv/1/1');
  const field = page.locator('input.gi-field');
  await expect(page.locator('.graph-input .grapher svg').first()).toBeVisible({ timeout: 20_000 });
  const before = await field.inputValue();
  await page.locator('.graph-input .gr-drag').first().focus();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(field).not.toHaveValue(before);
  await expect(field).toHaveValue(/P_1 = \(-2, 2\)/);
  await axe(page);
});

test('la gráfica de una solución se abre en la graficadora con sus objetos', async ({ page, context }) => {
  await openExercise(page, 'cg-ext/2/1');
  await page.getByRole('button', { name: /^Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const link = page.locator('.solution-slot a.plot-open').first();
  await expect(link).toBeVisible({ timeout: 10_000 });
  const [tab] = await Promise.all([context.waitForEvent('page'), link.click()]);
  await expect(tab.locator('.home-title')).toHaveText('Graficadora', { timeout: 20_000 });
  await expect(tab.locator('.gx-input').first()).toHaveValue(/^f\(x\) = /);
});

test('leer la ecuación de una gráfica: el enunciado trae la gráfica', async ({ page }) => {
  await openExercise(page, 'gg-read/2/2');
  await expect(page.locator('.statement svg.plot, .ex-figure svg.plot').first()).toBeVisible({ timeout: 20_000 });
  await axe(page);
});
