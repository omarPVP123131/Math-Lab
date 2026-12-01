// Diálogo de notación: símbolos del ejercicio, cambio de tema, teclado y accesibilidad.
import { test, expect } from '@playwright/test';
import { axe, openExercise } from './helpers';

test('muestra la notación del ejercicio y del tema', async ({ page }) => {
  await openExercise(page, 's-ops/2/5');
  const open = page.getByRole('button', { name: 'Notación y abreviaturas' });
  await open.click();
  const dialog = page.getByRole('dialog', { name: 'Notación' });
  await expect(dialog).toBeVisible();

  const here = dialog.getByRole('region', { name: 'En este ejercicio' });
  await expect(here.getByRole('button', { name: 'Unión', exact: true })).toBeVisible();
  await expect(here.getByRole('button', { name: 'Unidad imaginaria', exact: true })).toHaveCount(0);
  await here.getByRole('button', { name: 'Diferencia simétrica', exact: true }).click();
  await expect(dialog.locator('#nt-symdiff')).toBeFocused();
  await expect(dialog.locator('#nt-symdiff')).toContainText('exactamente uno');

  await expect(dialog.getByRole('heading', { name: 'Símbolos con varios significados' })).toBeVisible();
  await expect(dialog.getByRole('table')).toContainText('universo');

  // Otro tema: sin «En este ejercicio», con sus propios símbolos.
  await dialog.getByRole('group', { name: 'Tema' }).getByRole('button', { name: 'Números complejos' }).click();
  await expect(dialog.getByRole('group', { name: 'Tema' }).getByRole('button', { name: 'Números complejos' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.getByRole('region', { name: 'En este ejercicio' })).toHaveCount(0);
  await expect(dialog.locator('#nt-conjugate')).toContainText('Conjugado');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
});

test('se abre con Alt+G en el tema del ejercicio', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Atajo de teclado físico');
  await openExercise(page, 'c-eq/1/77');
  await page.keyboard.press('Alt+KeyG');
  const dialog = page.getByRole('dialog', { name: 'Notación' });
  await expect(dialog.getByRole('group', { name: 'Tema' }).getByRole('button', { name: 'Números complejos' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.getByRole('region', { name: 'En este ejercicio' }).getByRole('button', { name: 'Discriminante', exact: true })).toBeVisible();
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    await openExercise(page, 'c-roots/2/11');
    await page.getByRole('button', { name: 'Notación y abreviaturas' }).click();
    await expect(page.getByRole('dialog', { name: 'Notación' })).toBeVisible();
    const v = await axe(page);
    expect(v, JSON.stringify(v, null, 1)).toEqual([]);
  });
}
