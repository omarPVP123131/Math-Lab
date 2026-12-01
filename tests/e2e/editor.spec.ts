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

test('la carga no desplaza el contenido (también sin dirección de ejercicio)', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver(l => l.getEntries().forEach(e => { w.__cls += (e as unknown as { value: number }).value; }))
      .observe({ type: 'layout-shift', buffered: true });
  });
  // Sin hash: la dirección se completa y el ejercicio se abre en la misma tarea, sin esperar a
  // hashchange (antes se pintaba la página sin ejercicio y luego se insertaba, desplazándolo todo).
  await page.goto('/');
  await expect(page.locator('math-field')).toHaveCount(1, { timeout: 20_000 });
  await expect(page).toHaveURL(/#[a-z]+-[a-z]+\/[123]\/\d+$/);
  // about:blank y la página: completar la dirección no añade una entrada (antes había una tercera).
  expect(await page.evaluate(() => history.length)).toBe(2);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.05);
});
