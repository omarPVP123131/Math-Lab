// Uso sin conexión: tras una visita con red, la aplicación arranca y verifica respuestas sin ella.
import { test, expect } from '@playwright/test';
import { checkButton, feedback, openExercise, typeAnswer } from './helpers';

test('funciona sin conexión desde la primera visita', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'escritorio', 'El service worker se prueba una sola vez.');
  await openExercise(page, 'c-ops/1/1');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 30_000 });
  await expect(page.locator('.toast')).toContainText('disponible sin conexión');

  await context.setOffline(true);
  await page.reload();
  await openExercise(page, 's-ext/2/1');
  await typeAnswer(page, '{-5,0}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Las fuentes de KaTeX vienen de la caché: ninguna ha fallado.
  const failed = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'error').map(f => f.family); });
  expect(failed).toEqual([]);
});
