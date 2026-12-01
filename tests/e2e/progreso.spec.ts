// Progreso: tipos para repasar, repaso mixto, exportación e importación del progreso.
import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { axe, openExercise } from './helpers';

const now = Date.now();
const STATS = {
  attempted: 9, solved: 3, streak: 0, best: 2,
  perType: {
    's-ops': { a: 4, s: 1, h: 3 },   // 25 %
    'c-eq': { a: 3, s: 1 },          // 33 %
    'c-ops': { a: 2, s: 1 },         // 50 %
  },
  history: [{ id: 's-ops/1/5', type: 's-ops', difficulty: 1, result: 'attempted', tries: 2, hints: 3, at: now - 60_000 }],
};

async function seed(page: Page, stats: unknown = STATS) {
  await page.addInitScript(s => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem('math-lab:stats:v1', s); sessionStorage.setItem('seeded', '1'); }
  }, JSON.stringify(stats));
}
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Progreso' });
async function openProgress(page: Page) {
  await page.locator('.progress-chip').click();
  await expect(dialog(page)).toBeVisible();
}

test('muestra los tipos para repasar y abre uno', async ({ page }) => {
  await seed(page);
  await openExercise(page, 's-card/1/1');
  await openProgress(page);
  const review = dialog(page).getByRole('region', { name: 'Para repasar' });
  const items = review.getByRole('listitem');
  await expect(items).toHaveCount(3);
  await expect(items.first()).toContainText('25 % de precisión (1 de 4) · 3 pistas');
  await expect(dialog(page).locator('.pg-table')).toContainText('Pistas');
  expect(await axe(page)).toEqual([]);
  await items.first().getByRole('button', { name: /^Practicar / }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL(/#s-ops\/1\/\d+$/);
});

test('el repaso mixto propone solo tipos con fallos', async ({ page }) => {
  await seed(page);
  await openExercise(page, 's-card/1/1');
  await openProgress(page);
  await dialog(page).getByRole('button', { name: 'Repaso mixto' }).click();
  await expect(page.locator('#mix-select')).toHaveValue('review');
  for (let i = 0; i < 4; i++) {
    await expect(page).toHaveURL(/#(s-ops|c-eq|c-ops)\/1\/\d+$/);
    await page.getByRole('button', { name: /Nuevo|Siguiente/ }).first().click();
  }
});

test('sin tipos para repasar, el repaso no se activa', async ({ page }, info) => {
  await openExercise(page, 's-card/1/1');
  // En móvil el selector está en el panel lateral, cerrado al cargar.
  if (info.project.name === 'movil') await page.locator('.menu-btn').click();
  await page.locator('#mix-select').selectOption('review');
  await expect(page.getByText('Aún no hay tipos para repasar')).toBeVisible();
  await expect(page.locator('#mix-select')).toHaveValue('off');
});

test('exporta e importa el progreso', async ({ page }) => {
  await seed(page);
  await openExercise(page, 's-card/1/1');
  await openProgress(page);

  const [download] = await Promise.all([page.waitForEvent('download'), dialog(page).getByRole('button', { name: 'Exportar' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^math-lab-progreso-\d{4}-\d{2}-\d{2}\.json$/);
  const file = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(file).toMatchObject({ app: 'math-lab', format: 1, stats: { attempted: 9, solved: 3, perType: { 's-ops': { a: 4, s: 1, h: 3 } } } });

  // Importar un archivo distinto: se pide confirmación y se sustituye el progreso.
  const other = { ...file, stats: { ...file.stats, attempted: 20, solved: 18, perType: { 'c-roots': { a: 20, s: 18 } }, history: [] } };
  let message = '';
  page.once('dialog', d => { message = d.message(); void d.accept(); });
  await dialog(page).locator('input[type=file]').setInputFiles({ name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(other)) });
  await expect(page.getByText('Progreso importado')).toBeVisible();
  expect(message).toContain('18 ejercicios resueltos de 20 intentados');
  await expect(dialog(page).locator('.pg-summary')).toContainText('18');
  await expect(dialog(page).getByRole('region', { name: 'Para repasar' })).toBeHidden();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('math-lab:stats:v1')!));
  expect(stored.solved).toBe(18);

  // Al cancelar no cambia nada.
  page.once('dialog', d => void d.dismiss());
  await dialog(page).locator('input[type=file]').setInputFiles({ name: 'q.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await page.waitForTimeout(300);
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('math-lab:stats:v1')!))).solved).toBe(18);

  // Archivo no válido: aviso y sin cambios.
  await dialog(page).locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hola":1}') });
  await expect(page.getByText('No se pudo importar: El archivo no contiene progreso de Math Lab.')).toBeVisible();
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('math-lab:stats:v1')!))).solved).toBe(18);
});

test('las pistas se registran en las estadísticas', async ({ page }) => {
  await openExercise(page, 's-ops/1/5');
  await page.getByRole('button', { name: /Pista/ }).first().click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('math-lab:stats:v1') ?? '{}'));
  expect(stored.perType?.['s-ops']).toMatchObject({ a: 0, s: 0, h: 1 });
});
