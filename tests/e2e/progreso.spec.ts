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
  history: [{ id: 's-ops/2/5', type: 's-ops', difficulty: 2, result: 'attempted', tries: 2, hints: 3, at: now - 60_000 }],
};

async function seed(page: Page, stats: unknown = STATS) {
  await page.addInitScript(s => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem('math-lab:stats:v1', s); localStorage.setItem('math-lab:levels', '4'); sessionStorage.setItem('seeded', '1'); }
  }, JSON.stringify(stats));
}
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Progreso' });
async function openProgress(page: Page) {
  await page.locator('.progress-chip').click();
  await expect(dialog(page)).toBeVisible();
}

test('muestra los tipos para repasar y abre uno', async ({ page }) => {
  await seed(page);
  await openExercise(page, 's-card/2/1');
  await openProgress(page);
  const review = dialog(page).getByRole('region', { name: 'Para repasar' });
  const items = review.getByRole('listitem');
  await expect(items).toHaveCount(3);
  await expect(items.first()).toContainText('25 % de precisión (1 de 4) · 3 pistas');
  // 0.88.0: por materia, plegable; abierta la actual (y las que tienen intentos), cerradas las demás.
  await expect(dialog(page).locator('.pg-area[open] .pg-table').first()).toContainText('Pistas');
  await expect(dialog(page).locator('.pg-area[data-area="algebra"]')).toHaveAttribute('open', '');
  await expect(dialog(page).locator('.pg-area[data-area="music"]')).not.toHaveAttribute('open');
  await expect(dialog(page).locator('.pg-area[data-area="algebra"] summary')).toContainText(/\d+ de 53 tipos resueltos · \d+ % de precisión/);
  expect(await axe(page)).toEqual([]);
  await items.first().getByRole('button', { name: /^Practicar / }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL(/#s-ops\/2\/\d+$/);
});

test('el repaso mixto propone solo tipos con fallos', async ({ page }) => {
  await seed(page);
  await openExercise(page, 's-card/2/1');
  await openProgress(page);
  await dialog(page).getByRole('button', { name: 'Repaso mixto' }).click();
  await expect(page.locator('#mix-select')).toHaveValue('review');
  for (let i = 0; i < 4; i++) {
    await expect(page).toHaveURL(/#(s-ops|c-eq|c-ops)\/2\/\d+$/);
    await page.getByRole('button', { name: /Nuevo|Siguiente/ }).first().click();
  }
});

test('sin tipos para repasar, el repaso no se activa', async ({ page }, info) => {
  await openExercise(page, 's-card/2/1');
  // En móvil el selector está en el panel lateral, cerrado al cargar.
  if (info.project.name === 'movil') await page.locator('.menu-btn').click();
  await page.locator('#mix-select').selectOption('review');
  await expect(page.getByText('Aún no hay tipos para repasar')).toBeVisible();
  await expect(page.locator('#mix-select')).toHaveValue('off');
});

test('exporta e importa el progreso', async ({ page }) => {
  await seed(page);
  await openExercise(page, 's-card/2/1');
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
  await openExercise(page, 's-ops/2/5');
  await page.getByRole('button', { name: /Pista/ }).first().click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('math-lab:stats:v1') ?? '{}'));
  expect(stored.perType?.['s-ops']).toMatchObject({ a: 0, s: 0, h: 1 });
});

test('el progreso y las preferencias de la versión de tres niveles pasan a la escala de cuatro', async ({ page }) => {
  // Datos de la 0.34: 1 Básico, 2 Intermedio, 3 Avanzado (hoy Normal, Intermedio y Difícil).
  const old = { ...STATS, history: [{ id: 's-ops/3/5', type: 's-ops', difficulty: 3, result: 'attempted', tries: 2, hints: 3, at: now - 60_000 }] };
  await page.addInitScript(([s, p]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('math-lab:stats:v1', s); localStorage.setItem('math-lab:prefs:v1', p); sessionStorage.setItem('seeded', '1');
    }
  }, [JSON.stringify(old), JSON.stringify({ difficulty: 1 })]);
  await openExercise(page, 's-card/2/1');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('math-lab:levels'))).toBe('4');
  const stored = await page.evaluate(() => ({ stats: JSON.parse(localStorage.getItem('math-lab:stats:v1')!), prefs: JSON.parse(localStorage.getItem('math-lab:prefs:v1')!) }));
  expect(stored.stats.history[0]).toMatchObject({ id: 's-ops/4/5', difficulty: 4 });
  expect(stored.prefs.difficulty).toBe(2);
  // Una segunda carga no vuelve a subir los niveles.
  await page.reload();
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('math-lab:stats:v1')!).history[0].id)).toBe('s-ops/4/5');
});

