// Inicio de sesión simulado (0.10.0): credenciales de demostración, error, ruta conservada y salida.
import { test, expect } from '@playwright/test';
import { axe } from './helpers';
import { AREA_ORDER, AREA_TOPICS } from '../../src/domain/types';

test.use({ storageState: { cookies: [], origins: [] } });

test('acceso: error con contraseña incorrecta, entrada, ruta conservada y cierre de sesión', async ({ page }) => {
  await page.goto('/#pa-term/2/1');
  await expect(page.getByRole('heading', { name: 'Math Lab', level: 1 })).toBeVisible();
  await expect(page.getByLabel('Usuario')).toBeFocused();
  await page.getByLabel('Usuario').fill('OI');
  await page.getByLabel('Contraseña').fill('CUX');
  // Mostrar y ocultar lo escrito en la contraseña.
  const eye = page.getByRole('button', { name: 'Mostrar lo escrito' });
  await eye.click();
  await expect(page.getByLabel('Contraseña')).toHaveAttribute('type', 'text');
  await expect(eye).toHaveAttribute('aria-pressed', 'true');
  await eye.click();
  await expect(page.getByLabel('Contraseña')).toHaveAttribute('type', 'password');
  // Las materias con su número de temas (antes, los 82 temas uno por uno).
  const materias = page.getByRole('list', { name: 'Materias disponibles' }).getByRole('listitem');
  await expect(materias).toHaveCount(AREA_ORDER.length);
  await expect(materias.first()).toHaveText(`Álgebra superior · ${AREA_TOPICS.algebra.length} temas`);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Usuario o contraseña incorrectos.');
  await expect(page.getByLabel('Contraseña')).toHaveValue('');
  await expect(page.getByLabel('Contraseña')).toBeFocused();
  await page.getByLabel('Usuario').fill('oi'); // el usuario no distingue mayúsculas
  await page.getByLabel('Contraseña').fill('cux');
  await page.getByLabel('Contraseña').press('Enter');
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  await expect(page).toHaveURL(/#pa-term\/2\/1/);
  await page.reload(); // la sesión se conserva
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByLabel('Usuario')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('math-lab:session:v1'))).toBeNull();
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en la pantalla de acceso (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    await page.goto('/');
    await page.getByRole('button', { name: 'Entrar' }).click(); // también con el mensaje de error visible
    await expect(page.getByRole('alert')).not.toBeEmpty();
    expect(await axe(page)).toEqual([]);
  });
}
