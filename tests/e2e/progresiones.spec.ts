// Progresiones aritméticas (0.9.0): número exacto con trampas, expresión en n y lista ordenada.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';

test('el tema aparece en el menú y la búsqueda lleva a sus ejercicios', async ({ page }, info) => {
  await openExercise(page, 'pa-term/1/1');
  if (info.project.name === 'movil') await page.locator('.menu-btn').click();
  const group = page.locator('.grp').filter({ has: page.locator('summary', { hasText: 'Progresiones' }) });
  await expect(group.locator('.type')).toHaveCount(10);
  await page.getByRole('searchbox', { name: 'Buscar tipo de ejercicio' }).fill('medios aritméticos');
  await expect(page.locator('.side .type:visible')).toHaveCount(1);
  await page.getByRole('searchbox', { name: 'Buscar tipo de ejercicio' }).press('Enter');
  await expect(page).toHaveURL(/#pa-means\//);
});

test('suma: la trampa de no dividir entre 2 tiene su mensaje; después correcta', async ({ page }) => {
  expect(makeExercise('pa-sum', 1, 1).answerTex).toBe('S_{26} = -2288');
  await openExercise(page, 'pa-sum/1/1');
  await typeAnswer(page, '-4576');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('Falta dividir entre 2');
  await typeAnswer(page, '-2288');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.final')).toBeVisible();
});

test('término general: trampa, contraejemplo y forma equivalente con el teclado propio', async ({ page }) => {
  expect(makeExercise('pa-term', 2, 7).answerTex).toBe('a_n = 9n - 19');
  await openExercise(page, 'pa-term/2/7');
  await typeAnswer(page, '9n-10');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('saltos de');
  await typeAnswer(page, '5n');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('tu expresión da');
  // Con el teclado propio: «aₙ =» y una forma sin desarrollar, -10 + 9(n - 1).
  await page.getByRole('button', { name: /Teclado/ }).click();
  await expect(page.getByRole('tab', { name: 'Sucesiones' })).toHaveAttribute('aria-selected', 'true');
  const field = page.locator('math-field').first();
  await field.evaluate((mf: HTMLElement & { executeCommand(c: string): boolean }) => { mf.focus(); mf.executeCommand('selectAll'); mf.executeCommand('deleteBackward'); });
  const kb = page.getByRole('region', { name: 'Teclado matemático' });
  for (const k of ['a sub n igual', 'Menos', '1', '0', 'Más', '9', 'Paréntesis', 'Variable n', 'Menos', '1'])
    await kb.getByRole('button', { name: k, exact: true }).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('medios: en otro orden es parcial; en orden, correcto', async ({ page }) => {
  expect(makeExercise('pa-means', 1, 1).answerTex).toBe('41,\\ 43,\\ 45');
  await openExercise(page, 'pa-means/1/1');
  await typeAnswer(page, '45,43,41');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('orden');
  await typeAnswer(page, '41,43,45');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en progresiones (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['pa-term/3/1', 'pa-sum/2/6', 'pa-sum/3/1', 'pa-means/3/1']) {
      await openExercise(page, id);
      await page.getByRole('button', { name: /Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      await page.evaluate(() => scrollTo(0, 0));
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}

test('progresiones sin conexión', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'escritorio', 'El service worker se prueba una sola vez.');
  await openExercise(page, 'pa-term/1/1');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 30_000 });
  await context.setOffline(true);
  await page.reload();
  expect(makeExercise('pa-sum', 3, 1).answerTex).toBe('S_n = \\frac{7}{2}n^{2} - \\frac{23}{2}n');
  await openExercise(page, 'pa-sum/3/1');
  await typeAnswer(page, 'n(7n-23)/2');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});
