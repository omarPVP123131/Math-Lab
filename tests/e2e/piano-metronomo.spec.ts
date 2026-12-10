// Piano, intervalos y metrónomo (0.50.0): la página #instrumentos y el piano del campo de notas.
import { test, expect } from '@playwright/test';
import { axe, openExercise } from './helpers';

test('la página de instrumentos: piano, intervalos y metrónomo accesibles', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/#instrumentos');
  await expect(page.getByRole('heading', { name: 'Piano, intervalos y metrónomo' })).toBeVisible({ timeout: 20_000 });
  await expect(page).toHaveTitle(/Piano y metrónomo/);
  // Piano: la tecla dice su nombre, y la nota aparece escrita con su frecuencia.
  const piano = page.getByRole('group', { name: 'Piano', exact: true });
  await piano.getByRole('button', { name: 'La4' }).click();
  await expect(page.locator('.ins-last')).toContainText('La4 (A4)');
  await expect(page.locator('.ins-last')).toContainText('440.00 Hz');
  await piano.getByRole('button', { name: 'Do♯4 o Re♭4' }).click();
  await expect(page.locator('.ins-last')).toContainText('Do♯4 (C♯4), que también se escribe Re♭4 (D♭4)');
  await expect(page.locator('.ins-staff').first().locator('svg')).toHaveCount(1);
  // Con el teclado: las flechas mueven el foco entre teclas y las letras tocan.
  await piano.getByRole('button', { name: 'Do♯4 o Re♭4' }).press('ArrowRight');
  await expect(piano.getByRole('button', { name: 'Re4' })).toBeFocused();
  await page.keyboard.press('h');
  await expect(page.locator('.ins-last')).toContainText('La4 (A4)');
  // Intervalos: dos teclas.
  const ivp = page.getByRole('group', { name: 'Piano de intervalos' });
  await ivp.getByRole('button', { name: 'Do4' }).click();
  await expect(page.locator('.ins-result')).toContainText('Primera nota: Do4');
  await ivp.getByRole('button', { name: 'Sol4' }).click();
  await expect(page.locator('.ins-big')).toHaveText('quinta justa (5J)');
  await expect(page.locator('.ins-result')).toContainText('7 semitonos');
  await expect(page.locator('.ins-result')).toContainText('cuarta justa (4J)');
  // Con bemoles, Do–Mi♭ es tercera menor.
  await page.getByRole('group', { name: 'Escritura de las teclas negras' }).nth(1).getByRole('button', { name: 'Negras con ♭' }).click();
  await ivp.getByRole('button', { name: 'Do4' }).click();
  await ivp.getByRole('button', { name: 'Re♯4 o Mi♭4' }).click();
  await expect(page.locator('.ins-big')).toHaveText('tercera menor (3m)');
  // Construir: sexta mayor descendente desde Mi4 = Sol3.
  await page.getByLabel('Nota', { exact: true }).selectOption('E');
  await page.getByLabel('Intervalo', { exact: true }).selectOption('6M');
  await page.getByLabel('Dirección').selectOption('down');
  await page.getByRole('button', { name: 'Construir y escuchar' }).click();
  await expect(page.locator('.ins-big')).toHaveText('sexta mayor (6M)');
  await expect(page.locator('.ins-result')).toContainText('De Mi4 (E4) a Sol3 (G3) (descendente)');
  // Metrónomo: tempo, nombre del tempo, compás e inicio.
  await page.getByLabel('Pulsos por minuto', { exact: true }).fill('132');
  await page.getByLabel('Pulsos por minuto', { exact: true }).press('Tab');
  await expect(page.locator('.ins-term')).toHaveText('Allegro: rápido, alegre');
  await page.getByLabel('Compás').selectOption('6/8');
  await expect(page.locator('.ins-dot')).toHaveCount(6);
  await expect(page.locator('.ins-unit')).toHaveText('Pulso: corchea');
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await expect(page.getByRole('button', { name: 'Detener' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.ins-dot.on')).toHaveCount(1, { timeout: 5000 });
  await page.getByRole('button', { name: 'Detener' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar' })).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Al salir de la página, el metrónomo se detiene (y la página se oculta).
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await page.goto('/#materia/teoria-musical');
  await expect(page.getByRole('link', { name: /Abrir los instrumentos/ })).toBeVisible();
});

test('campo de notas: escribir tocando el piano, con la alteración elegida y negras con ♭', async ({ page }) => {
  test.setTimeout(90_000);
  await openExercise(page, 'mi-build/2/3');
  const toggle = page.getByRole('button', { name: /Piano/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const piano = page.getByRole('group', { name: /Teclado de piano/ });
  const field = page.locator('input.notes-field');
  const low = Number(await piano.locator('.pn-k').first().getAttribute('data-m'));
  const oct = low / 12 - 1;
  await piano.locator(`[data-m="${low}"]`).click();
  await piano.locator(`[data-m="${low + 6}"]`).click();
  await expect(field).toHaveValue(new RegExp(`^(Do${oct} Fa#${oct}|C${oct} F#${oct})$`));
  await page.getByRole('button', { name: 'Alteración: bemol' }).click();
  await piano.locator(`[data-m="${low + 11}"]`).click();
  await expect(field).toHaveValue(new RegExp(`(Dob|Cb)${oct + 1}$`));
  await page.getByRole('button', { name: 'Negras con bemol' }).click();
  await piano.locator(`[data-m="${low + 10}"]`).click();
  await expect(field).toHaveValue(new RegExp(`(Sib|Bb)${oct}$`));
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // La preferencia se recuerda: en otro ejercicio con notas el piano ya está abierto.
  await openExercise(page, 'mi-build/2/4');
  await expect(page.getByRole('button', { name: /Piano/ })).toHaveAttribute('aria-expanded', 'true');
});

test.describe('móvil', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('los instrumentos caben en 390 px', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/#instrumentos');
    await expect(page.getByRole('heading', { name: 'Piano, intervalos y metrónomo' })).toBeVisible({ timeout: 20_000 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(over).toBeLessThanOrEqual(0);
    await axe(page);
  });
});
