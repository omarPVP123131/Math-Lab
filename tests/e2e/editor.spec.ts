// Carga diferida del editor (MathLive): el enunciado aparece antes que el editor y, si este no
// llega a cargarse, se puede responder en texto plano.
import { test, expect } from '@playwright/test';
import { checkButton, feedback } from './helpers';

// Sin service worker: así las peticiones a la CDN pasan por page.route.
test.use({ serviceWorkers: 'block' });
const MATHLIVE = /mathlive@[^/]+\/mathlive\.min\.js$/;

test('muestra el enunciado sin esperar al editor', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(r => (release = r));
  await page.route(MATHLIVE, async route => { await gate; await route.continue(); });

  // Sin esperar al evento load, que aguarda también a la descarga retenida.
  await page.goto('/#s-ops/1/5', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.display')).toBeVisible();
  const loading = page.locator('.field-loading');
  await expect(loading).toHaveText('Cargando el editor…');
  await expect(page.locator('math-field')).toHaveCount(0);

  release();
  await expect(loading).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator('math-field')).toHaveCount(1);
  await expect(page.locator('#fld-main')).toHaveCount(1);
});

test('sin editor se responde en texto plano', async ({ page }) => {
  await page.route(MATHLIVE, route => route.abort());
  await page.goto('/#s-ops/1/5');
  const input = page.getByRole('textbox', { name: /Resultado|Respuesta|Conjunto/ });
  await expect(input).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.plain-note')).toContainText('sqrt(3)');
  await expect(page.getByText('No se pudo cargar el editor matemático')).toBeVisible();
  await expect(page.locator('.kb-toggle')).toBeHidden();

  await input.fill('{1}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await input.fill('{6}');
  await expect(page.locator('.field-status')).toContainText('Escritura correcta');
  await input.press('Enter');
  await expect(feedback(page)).toHaveClass(/correct/);

  // Los ejercicios siguientes también usan texto plano, con números complejos incluidos.
  await page.goto('/#c-eq/1/77');
  const z = page.locator('input.plain-field');
  await expect(z).toBeVisible({ timeout: 20_000 });
  await z.fill('-1+i, -1-i');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});
