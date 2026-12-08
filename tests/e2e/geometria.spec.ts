// Geometría analítica (0.41.0): la materia con sus 8 temas, respuestas de tipo vector, ecuación y
// paramétricas escritas como lo haría un alumno, la capa «xyz» del teclado, las gráficas de la
// solución y sin infracciones de accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';

async function setField(page: Page, latex: string, index = 0) {
  await page.locator('math-field').nth(index).evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

test('la página de Geometría analítica muestra sus 11 temas en 5 unidades', async ({ page }) => {
  await page.goto('/#materia/geometria');
  await expect(page.locator('.home-title')).toHaveText('Geometría analítica', { timeout: 20_000 });
  await expect(page.locator('.home')).not.toContainText('Próximamente');
  await expect(page.locator('.topic-card')).toHaveCount(11);
  await expect(page.locator('.topic-card').first()).toContainText('La recta');
  await expect(page.locator('.topic-card').last()).toContainText('Coordenadas cilíndricas y esféricas');
  await page.getByRole('list', { name: 'Tipos de ejercicio de El plano' }).getByRole('button', { name: /Ecuaciones del plano/ }).click();
  await expect(page).toHaveURL(/#gq-plane\/1\/\d+$/);
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
});

test('magnitud de un vector: sin la raíz es un error con su mensaje; con √17 es correcto', async ({ page }) => {
  // u = (3, 2, −2): ‖u‖ = √17.
  await openExercise(page, 'gv-ops/1/5');
  await expect(page.locator('.card').first()).toContainText('magnitud');
  await setField(page, '17');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('raíz cuadrada');
  await setField(page, '\\sqrt{17}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('recta en el espacio: el teclado abre la capa xyz y acepta cualquier forma equivalente', async ({ page }) => {
  // A(0, 2, 0), B(−4, 4, −1): director (−4, 2, −1).
  await openExercise(page, 'gs-line/1/3');
  await page.getByRole('button', { name: /Teclado/ }).first().click();
  await expect(page.getByRole('tab', { name: /Geometría analítica/ })).toHaveAttribute('aria-selected', 'true');
  // Un múltiplo del director, con los unitarios.
  await setField(page, '8\\hat{i}-4\\hat{j}+2\\hat{k}', 0);
  await setField(page, '\\vec{r}(t)=(0,2,0)+t(-4,2,-1)', 1);
  await setField(page, 'x=-4t, y=2+2t, z=-t', 2);
  await setField(page, '\\frac{x}{-4}=\\frac{y-2}{2}=\\frac{z}{-1}', 3);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('la solución trae la gráfica en 3D y la respuesta resumida', async ({ page }) => {
  await openExercise(page, 'gq-pos/2/4');
  await page.getByRole('button', { name: /^Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution-slot svg.plot.plot3')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('.solution-slot')).toContainText('Distancia');
});

for (const id of ['gr-tri/4/1', 'gq-plane/4/1']) {
  test(`${id}: sin infracciones de accesibilidad, con la solución abierta`, async ({ page }) => {
    await openExercise(page, id);
    await page.getByRole('button', { name: /^Solución/ }).click();
    await page.getByRole('button', { name: 'Mostrar todo' }).click();
    await expect(page.locator('.solution-slot svg.plot')).toBeVisible({ timeout: 10_000 });
    await axe(page);
  });
}
