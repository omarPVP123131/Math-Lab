// Cálculo · Dominio y límites (0.16.0): la materia ya tiene temas, dominios escritos como uniones de
// intervalos, límites con trampas (0/0 no es 0), la tabla de signos en la solución y sin
// infracciones de accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)); };

async function setField(page: Page, latex: string) {
  await page.locator('math-field').first().evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

test('la página de Cálculo muestra «Dominio y límites» y abre sus ejercicios', async ({ page }) => {
  await page.goto('/#materia/calculo');
  await expect(page.locator('.home-title')).toHaveText('Cálculo', { timeout: 20_000 });
  await expect(page.locator('.home')).not.toContainText('Próximamente');
  await expect(page.locator('.topic-card')).toHaveCount(5);
  await expect(page.locator('.topic-card').first()).toContainText('Dominio y límites');
  await expect(page.locator('.topic-card').nth(1)).toContainText('Reglas de derivación');
  await page.getByRole('list', { name: 'Tipos de ejercicio de Dominio y límites' }).getByRole('button', { name: /Derivada por definición/ }).click();
  await expect(page).toHaveURL(/#lim-def\/1\/\d+$/);
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  const crumbs = page.getByRole('navigation', { name: 'Ruta del ejercicio' });
  await expect(crumbs.getByRole('link', { name: 'Cálculo' })).toBeVisible();
  await expect(crumbs).toContainText('Dominio y límites');
});

test('dominio: unión de intervalos, aviso si falta quitar el cero del denominador', async ({ page }) => {
  // Un ejercicio de nivel 1 con el cero del denominador dentro de la región del radicando.
  let id = '';
  for (let s = 1; s < 80 && !id; s++) { const ex = exOf(`lim-dom/2/${s}`); if (ex.answerTex.includes('\\cup') && ex.display!.includes('\\sqrt{') && ex.display!.indexOf('sqrt') < ex.display!.indexOf('}{')) id = `lim-dom/2/${s}`; }
  expect(id).not.toBe('');
  const ex = exOf(id);
  await openExercise(page, id);
  // Solo la condición del radicando: sobra el cero del denominador.
  const half = ex.answerTex.replace(/^\\operatorname\{Dom\} f = /, '');
  await setField(page, ex.steps[1].math!.split('\\Longrightarrow\\;').pop()!.trim());
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('no pertenecen al conjunto');
  await setField(page, half);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('límite 0/0: responder 0 explica la indeterminación; la solución muestra Ruffini', async ({ page }) => {
  const id = 'lim-fact/2/4';
  await openExercise(page, id);
  await setField(page, '0');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('indeterminación');
  const v = exOf(id).answer;
  await setField(page, v.kind === 'number' ? v.value.tex() : '');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /^Solución/ }).click();
  await expect(page.locator('.solution-slot')).toContainText('teorema del factor');
});

test('radicales: el error del conjugado (s en lugar de 2s) tiene su propio mensaje', async ({ page }) => {
  const id = 'lim-rad/2/2';
  const ex = exOf(id);
  const trap = ex.answer.kind === 'number' ? ex.answer.traps!.find(t => t.message.includes('Revisa el conjugado'))! : null;
  expect(trap).toBeTruthy();
  await openExercise(page, id);
  await setField(page, trap!.value.tex());
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Revisa el conjugado');
});

for (const id of ['lim-dom/3/5', 'lim-def/4/1']) {
  test(`sin infracciones de axe con la solución abierta (${id})`, async ({ page }) => {
    await openExercise(page, id);
    await page.getByRole('button', { name: /^Solución/ }).click();
    const all = page.getByRole('button', { name: 'Mostrar todo' });
    if (await all.count()) await all.click();
    await expect(page.locator('.solution-slot .katex').first()).toBeVisible();
    await page.evaluate(() => scrollTo(0, 0));
    expect(await axe(page)).toEqual([]);
  });
}
