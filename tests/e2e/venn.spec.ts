// Diagramas de Venn (0.6.0): leer una región, sombrear una expresión y contar por regiones.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import { regionCode, regionLabel, rows } from '../../src/core/sets/sets';

/** Etiquetas de las casillas que forman la respuesta oficial de un ejercicio de sombrear. */
function expectedRegions(id: string) {
  const [type, d, seed] = id.split('/');
  const ex = makeExercise(type, Number(d) as 1 | 2 | 3, Number(seed));
  if (ex.answer.kind !== 'regions') throw new Error('no es de regiones');
  const { vars, shade } = ex.answer;
  return rows(vars).map(rw => ({ code: regionCode(vars, rw), label: regionLabel(vars, rw) })).filter((_, i) => shade[i]);
}
const box = (page: Page, label: string) => page.getByRole('checkbox', { name: label.charAt(0).toUpperCase() + label.slice(1), exact: true });

test('sombrear con las casillas: incorrecto, después correcto', async ({ page }) => {
  const id = 's-vshade/3/5';
  await openExercise(page, id);
  const regions = page.getByRole('group', { name: 'Regiones del diagrama' });
  await expect(regions.getByRole('checkbox')).toHaveCount(8);
  const want = expectedRegions(id);

  await box(page, want[0].label).check();
  await checkButton(page).click();
  if (want.length > 1) {
    await expect(feedback(page)).toHaveClass(/wrong/);
    await expect(feedback(page)).toContainText(/faltan? \d+ regi/);
  }
  for (const r of want.slice(1)) await box(page, r.label).check();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('sombrear con un clic en el diagrama', async ({ page, isMobile }) => {
  test.skip(isMobile, 'El toque equivale al clic; basta con probarlo en escritorio');
  await openExercise(page, 's-vshade/2/1');
  // Centro de la región «solo en A» del diagrama de dos conjuntos (coordenadas del dibujo: 88, 112).
  const svg = page.locator('.vi-diagram svg');
  await svg.scrollIntoViewIfNeeded();
  const bb = (await svg.boundingBox())!;
  await page.mouse.click(bb.x + (88 / 300) * bb.width, bb.y + (112 / 210) * bb.height);
  await expect(page.getByRole('checkbox', { name: 'Solo en A', exact: true })).toBeChecked();
  await page.mouse.click(bb.x + (88 / 300) * bb.width, bb.y + (112 / 210) * bb.height);
  await expect(page.getByRole('checkbox', { name: 'Solo en A', exact: true })).not.toBeChecked();
});

test('leer la región sombreada y escribir una expresión', async ({ page }) => {
  await openExercise(page, 's-vread/2/3');
  const fig = page.locator('.ex-figure svg');
  await expect(fig).toHaveAttribute('aria-label', /Regiones sombreadas: /);
  const ex = makeExercise('s-vread', 2, 3);
  await typeAnswer(page, ex.answerTex.replace(/\\cap/g, '\\cap ').replace(/\\cup/g, '\\cup '));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('contar con incógnitas en el diagrama', async ({ page }) => {
  await openExercise(page, 's-vcount/4/5');
  await expect(page.locator('.ex-figure svg')).toHaveAttribute('aria-label', /Contenido de las regiones: .*: x/);
  const ex = makeExercise('s-vcount', 4, 5);
  await typeAnswer(page, String(Number(ex.answerTex) + 1));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await typeAnswer(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`sin infracciones de axe en los tres tipos (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
    for (const id of ['s-vshade/4/4', 's-vread/3/5', 's-vcount/3/2']) {
      await openExercise(page, id);
      if (id.startsWith('s-vshade')) await page.getByRole('checkbox').first().check();
      const v = await axe(page);
      expect(v, `${id}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
    }
  });
}
