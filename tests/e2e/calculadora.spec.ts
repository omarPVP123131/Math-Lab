// Calculadora y formulario (0.51.0): la página #calculadora, el diálogo desde el ejercicio (Alt+C) y el
// formulario del tema (Alt+F).
import { test, expect } from '@playwright/test';
import { axe, openExercise } from './helpers';

test('la página: resultados exactos, historial, variables, modo y herramientas', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/#calculadora');
  await expect(page.getByRole('heading', { name: 'Calculadora', level: 2 })).toBeVisible({ timeout: 20_000 });
  await expect(page).toHaveTitle(/Calculadora/);
  const input = page.getByLabel('Operación', { exact: true });
  const result = page.locator('.calc-page .calc-result');

  await input.fill('1/(1+sqrt(2))');
  await input.press('Enter');
  await expect(result).toContainText('1/(1+sqrt(2))');
  await expect(result.locator('.calc-approx')).toContainText('0.4142135624');
  await expect(result.getByRole('button', { name: 'Copiar el resultado: -1 + sqrt(2)' })).toBeVisible();

  // Variables y grados: a = 2/3, sen(30) + 3a = 5/2
  await input.fill('a = 2/3'); await input.press('Enter');
  await input.fill('sen(30) + 3a'); await input.press('Enter');
  await expect(result.getByRole('button', { name: 'Copiar el resultado: 5/2' })).toBeVisible();
  await expect(page.locator('.calc-page .calc-vars')).toContainText('Variables');
  // En radianes se recalcula todo el historial (sen 30 rad no es 1/2)
  await page.locator('.calc-page .calc-mode').getByRole('button', { name: 'RAD' }).click();
  await expect(result.getByRole('button', { name: /Copiar el resultado: 1\.01/ })).toBeVisible();
  await page.locator('.calc-page .calc-mode').getByRole('button', { name: 'DEG' }).click();

  // Errores con un mensaje que explica qué hacer
  await input.fill('1,5'); await input.press('Enter');
  await expect(result.getByRole('alert')).toContainText('usa punto');

  // Historial: volver a escribir una operación
  await page.locator('.calc-page .calc-hist').getByRole('button', { name: 'a = 2/3' }).click();
  await expect(input).toHaveValue('a = 2/3');
  await expect(input).toBeFocused();

  // Botonera
  await input.fill('');
  await page.locator('.calc-page .calc-keys').getByRole('button', { name: 'raíz cuadrada' }).click();
  await input.press('End');
  await page.keyboard.type('50)');
  await input.press('Enter');
  await expect(result.getByRole('button', { name: 'Copiar el resultado: 5sqrt(2)' })).toBeVisible();

  // Herramientas: sistema de ecuaciones y bases
  const tools = page.locator('.calc-page .calc-card').nth(1);
  await tools.getByRole('group', { name: 'Materia' }).getByRole('button', { name: 'Geometría' }).click();
  await tools.getByRole('button', { name: 'Sistema de ecuaciones lineales' }).click();
  await tools.getByLabel('Ecuaciones (una por línea)').fill('x + y + z = 6\n2x - y + z = 3\nx + 2y - z = 2');
  await tools.getByRole('button', { name: 'Calcular' }).click();
  await expect(tools.locator('.calc-out')).toContainText('Solución única');
  await tools.getByRole('group', { name: 'Materia' }).getByRole('button', { name: 'Programación 1', exact: true }).click();
  await tools.getByRole('button', { name: 'Bases y desbordamiento' }).click();
  await expect(tools.locator('.calc-out')).toContainText('se desborda');
  // Programación 2: cómo queda una lista enlazada después de una operación.
  await tools.getByRole('group', { name: 'Materia' }).getByRole('button', { name: 'Programación 2' }).click();
  await tools.getByRole('button', { name: 'Operaciones en una lista enlazada' }).click();
  await tools.getByRole('button', { name: 'Calcular' }).click();
  await expect(tools.locator('.calc-out')).toContainText('4 → 3 → 5 → 8 → NULL');

  // El historial se guarda
  await page.reload();
  await expect(page.locator('.calc-page .calc-result')).toContainText('sqrt(50)', { timeout: 20_000 });

  // La página y el diálogo comparten el historial sin pisarse
  await openExercise(page, 'c-eq/2/77');
  await page.getByRole('button', { name: 'Calculadora', exact: true }).click();
  const dlg = page.getByRole('dialog', { name: 'Calculadora' });
  await expect(dlg.locator('.calc-result')).toContainText('sqrt(50)');
  await dlg.getByLabel('Operación', { exact: true }).fill('7*6');
  await dlg.getByLabel('Operación', { exact: true }).press('Enter');
  await dlg.getByRole('link', { name: 'Página completa' }).click();
  await expect(page.locator('.calc-page .calc-result')).toContainText('7*6');
  await expect(page.locator('.calc-page .calc-hist')).toContainText('sqrt(50)');
});

test('desde un ejercicio: calculadora con las herramientas de su materia y formulario del tema', async ({ page }) => {
  await openExercise(page, 'gs-line/1/3');
  const calcBtn = page.getByRole('button', { name: 'Calculadora', exact: true });
  await calcBtn.click();
  const dlg = page.getByRole('dialog', { name: 'Calculadora' });
  await expect(dlg).toBeVisible();
  await expect(dlg.getByRole('group', { name: 'Materia' }).getByRole('button', { name: 'Geometría' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dlg.getByLabel('Operación', { exact: true })).toBeFocused();
  await dlg.getByLabel('Operación', { exact: true }).fill('(1,2,3)x(4,5,6)');
  await dlg.getByLabel('Operación', { exact: true }).press('Enter');
  await expect(dlg.getByRole('button', { name: 'Copiar el resultado: (-3, 6, -3)' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(calcBtn).toBeFocused();

  const fmBtn = page.getByRole('button', { name: 'Formulario del tema' });
  await fmBtn.click();
  const fm = page.getByRole('dialog', { name: 'Formulario' });
  await expect(fm.getByLabel('Tema')).toHaveValue('line3d');
  await expect(fm.getByRole('heading', { name: 'Simétricas' })).toBeVisible();
  await fm.getByRole('group', { name: 'Materia' }).getByRole('button', { name: 'Música' }).click();
  await fm.getByLabel('Tema').selectOption('keys');
  await expect(fm.getByRole('heading', { name: 'Orden de las alteraciones' })).toBeVisible();
  await expect(fm).toContainText('Fa Do Sol Re La Mi Si');
  await page.keyboard.press('Escape');
  await expect(fmBtn).toBeFocused();
});

test('atajos Alt+C y Alt+F', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Atajo de teclado físico');
  await openExercise(page, 'c-eq/2/77');
  await page.keyboard.press('Alt+KeyF');
  const fm = page.getByRole('dialog', { name: 'Formulario' });
  await expect(fm.getByLabel('Tema')).toHaveValue('complex');
  await expect(fm.getByRole('heading', { name: 'De Moivre' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Alt+KeyC');
  const dlg = page.getByRole('dialog', { name: 'Calculadora' });
  await expect(dlg.getByRole('group', { name: 'Materia' }).getByRole('button', { name: 'Álgebra' })).toHaveAttribute('aria-pressed', 'true');
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    await page.goto('/#calculadora');
    const input = page.getByLabel('Operación', { exact: true });
    await expect(input).toBeVisible({ timeout: 20_000 });
    await input.fill('sqrt(-4)'); await input.press('Enter');
    await input.fill('x+1'); await input.press('Enter');
    await expect(page.locator('.calc-page .calc-hist li')).toHaveCount(1);
    let v = await axe(page);
    expect(v, JSON.stringify(v, null, 1)).toEqual([]);
    await openExercise(page, 'c-roots/3/11');
    await page.getByRole('button', { name: 'Formulario del tema' }).click();
    await expect(page.getByRole('dialog', { name: 'Formulario' })).toBeVisible();
    v = await axe(page);
    expect(v, JSON.stringify(v, null, 1)).toEqual([]);
  });
}
