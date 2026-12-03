// Cálculo · Técnicas de integración (0.20.0): sustitución (indefinida y definida con cambio de límites),
// integración por partes (con el método tabular y con la integral que reaparece) e integrales de
// potencias de tangente y secante. Se usan los ejercicios 3, 5, 6, 7 y 9 del segundo parcial, que salen
// tal cual con estas semillas, y se revisa la accesibilidad con la solución abierta.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { AnswerSpec, ProofPart } from '../../src/domain/types';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)); };
const partsOf = (id: string): ProofPart[] => { const a = exOf(id).answer; if (a.kind !== 'proof') throw new Error('se esperaba respuesta por partes'); return a.parts; };
type Choice = Extract<AnswerSpec, { kind: 'choice' }>;

/** Respuesta oficial de una parte, como la escribiría el alumno. */
const official = (p: ProofPart) => (p.spec.kind === 'fx' ? p.spec.target : p.spec.kind === 'reals' ? p.spec.targets.join(', ') : '');

async function setKey(page: Page, key: string, latex: string) {
  await page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

/** Rellena todas las partes con la respuesta oficial; `except` cambia el texto (o la opción) de algunas. */
async function fillAll(page: Page, id: string, except: Record<string, string> = {}) {
  for (const p of partsOf(id)) {
    if (p.spec.kind === 'choice') await page.locator(`button.choice[data-part="${p.key}"][data-choice="${except[p.key] ?? p.spec.correct}"]`).click();
    else await setKey(page, p.key, except[p.key] ?? official(p));
  }
}

test('la página de Cálculo abre «Técnicas de integración»', async ({ page }) => {
  await page.goto('/#materia/calculo');
  await expect(page.locator('.home-title')).toHaveText('Cálculo', { timeout: 20_000 });
  await expect(page.locator('.topic-card').last()).toContainText('Técnicas de integración');
  await page.getByRole('list', { name: 'Tipos de ejercicio de Técnicas de integración' }).getByRole('button', { name: /Integración por partes/ }).click();
  await expect(page).toHaveURL(/#tec-parts\/1\/\d+$/);
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('navigation', { name: 'Ruta del ejercicio' })).toContainText('Técnicas de integración');
});

test('examen 3: sin el factor ⅓ de du tiene su mensaje; la respuesta del examen es correcta', async ({ page }) => {
  const id = 'tec-sub/1/4746';
  expect(exOf(id).display).toBe(String.raw`\int \frac{x^{2}}{\left(2 + x^{3}\right)^{3}}\,dx`);
  await openExercise(page, id);
  await fillAll(page, id, { u: '2+x^3', F: String.raw`-\frac{1}{2(2+x^3)^2}` });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(page.getByText('Falta el factor de', { exact: false }).first()).toBeVisible();
  await setKey(page, 'F', String.raw`-\frac{1}{6(2+x^3)^2}+C`);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('examen 7: los límites en x en lugar de u(a), u(b) se marcan; 9 − 5√5/3 es correcto', async ({ page }) => {
  const id = 'tec-sub/3/385';
  expect(exOf(id).display).toBe(String.raw`\int_{0}^{2} x\sqrt{5 + x^{2}}\,dx`);
  await openExercise(page, id);
  await fillAll(page, id, { ulim: '0, 2', val: String.raw`9-\frac{5\sqrt{5}}{3}` });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(page.getByText('Esos son los límites en', { exact: false }).first()).toBeVisible();
  await setKey(page, 'ulim', '5, 9');
  await setKey(page, 'val', String.raw`\frac{27-5\sqrt5}{3}`);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('examen 5: tabular; elegir u = e^{2x} es parcial y la forma del examen es correcta', async ({ page }) => {
  const id = 'tec-parts/3/131';
  expect(exOf(id).display).toBe(String.raw`\int x^{4}e^{2x}\,dx`);
  const choice = partsOf(id).find(p => p.key === 'u')!.spec as Choice;
  const wrong = choice.options.find(o => o.label.includes('u = e^{2x}'))!.id;
  await openExercise(page, id);
  await fillAll(page, id, { u: wrong, F: String.raw`e^{2x}\left(\frac{x^4}{2}-x^3+\frac{3x^2}{2}-\frac{3x}{2}+\frac{3}{4}\right)+C` });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await page.locator(`button.choice[data-part="u"][data-choice="${choice.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /^Solución/ }).click();
  const all = page.getByRole('button', { name: 'Mostrar todo' });
  if (await all.count()) await all.click();
  await expect(page.locator('.solution-slot')).toContainText('método tabular');
});

test('examen 6 y 9: ∫tan⁴x dx necesita la identidad; ∫tan⁴x sec²x dx es una sustitución directa', async ({ page }) => {
  const six = 'tec-trig/2/56', nine = 'tec-trig/1/8';
  expect(exOf(six).display).toBe(String.raw`\int \tan^{4}x\,dx`);
  expect(exOf(nine).display).toBe(String.raw`\int \tan^{4}x\sec^{2}x\,dx`);
  // tan⁵x/5 (la respuesta del 9) no sirve para el 6.
  await openExercise(page, six);
  await fillAll(page, six, { F: String.raw`\frac{\tan^5 x}{5}` });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await setKey(page, 'F', String.raw`\frac{\tan^3x}{3}-\tan x+x+C`);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await openExercise(page, nine);
  await fillAll(page, nine, { F: String.raw`\frac{\tan^5x}{5}+C` });
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

for (const id of ['tec-sub/3/385', 'tec-parts/3/131', 'tec-parts/3/1', 'tec-trig/3/5']) {
  test(`sin infracciones de axe con la solución abierta (${id})`, async ({ page }) => {
    test.setTimeout(90_000);
    await openExercise(page, id);
    await page.getByRole('button', { name: /^Solución/ }).click();
    const all = page.getByRole('button', { name: 'Mostrar todo' });
    if (await all.count()) await all.click();
    await expect(page.locator('.solution-slot .katex').first()).toBeVisible();
    await page.evaluate(() => scrollTo(0, 0));
    expect(await axe(page)).toEqual([]);
  });
}
