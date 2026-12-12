// Introducción a la programación (0.55.0): pestaña de pseudocódigo en los listados, respuesta
// corta de texto (orden de líneas y números en otra base) y lectura de datos del teclado.
// Unidad 2 (0.56.0): valores finales por partes, condiciones verdaderas o falsas y la trampa de evaluar
// de izquierda a derecha.
// Unidad 3 (0.57.0): el diagrama de flujo se dibuja y se resalta el camino, la rama equivocada se explica y el
// pseudocódigo con huecos es un bloque de código.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { ProofPart } from '../../src/domain/types';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };

test('la página de la Introducción muestra sus temas por unidad y abre un ejercicio', async ({ page }) => {
  await page.goto('/#materia/introduccion-programacion');
  await expect(page.locator('.home-title')).toHaveText('Introducción a la programación', { timeout: 20_000 });
  await expect(page.locator('.unit-title')).toHaveText(['Cómo piensa una computadora', 'Variables y expresiones', 'Diagramas de flujo y decisiones']);
  await expect(page.locator('.topic-card')).toHaveCount(6);
  await axe(page);
});

test('ordenar los pasos: un orden equivocado se explica y uno válido se acepta', async ({ page }) => {
  const id = 'ia-order/2/1';
  const a = exOf(id).answer;
  if (a.kind !== 'token') throw new Error('se esperaba respuesta de texto');
  await openExercise(page, id);
  const field = page.locator('input.token-field');
  const wrong = a.accept[0].split('').reverse().join(' ');
  await field.fill(wrong);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Incorrecto');
  await field.fill(a.accept[0].split('').join(', ').toLowerCase());
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
  await axe(page);
});

test('seguir un algoritmo: el pseudocódigo es la primera pestaña y la salida se califica', async ({ page }) => {
  const id = 'ia-follow/2/3';
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba salida');
  await openExercise(page, id);
  await expect(page.getByRole('tab', { name: 'Pseudocódigo' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('Algoritmo');
  await page.locator('textarea.output-field').fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
});

test('sistemas numéricos: acepta el prefijo y las minúsculas en hexadecimal', async ({ page }) => {
  let id = '';
  for (let s = 1; s < 200 && !id; s++) {
    const a = makeExercise('in-base', 3, s).answer;
    if (a.kind === 'token' && a.form === 'base' && a.base === 16) id = `in-base/3/${s}`;
  }
  expect(id).not.toBe('');
  const a = exOf(id).answer;
  if (a.kind !== 'token') throw new Error('se esperaba respuesta de texto');
  await openExercise(page, id);
  await page.locator('input.token-field').fill('0x' + a.accept[0].toLowerCase());
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
});

const partsOf = (id: string): ProofPart[] => { const a = exOf(id).answer; if (a.kind !== 'proof') throw new Error('se esperaba respuesta por partes'); return a.parts; };

async function setKey(page: Page, key: string, latex: string) {
  await page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, v) => {
    mf.focus(); mf.value = v; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, latex);
}

test('seguir las asignaciones: un valor equivocado se marca y los valores finales se aceptan', async ({ page }) => {
  const id = 'iv-trace/3/5';
  const parts = partsOf(id);
  expect(parts.length).toBeGreaterThanOrEqual(2);
  await openExercise(page, id);
  await expect(page.getByRole('tab', { name: 'Pseudocódigo' })).toHaveAttribute('aria-selected', 'true');
  for (const [i, p] of parts.entries()) await setKey(page, p.key, i === 0 ? String(Number(p.answerTex) + 1) : p.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).not.toContainText('Correcto');
  await setKey(page, parts[0].key, parts[0].answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
  await axe(page);
});

test('condiciones lógicas: verdadera o falsa en cada parte', async ({ page }) => {
  const id = 'io-logic/2/5';
  await openExercise(page, id);
  for (const p of partsOf(id)) {
    if (p.spec.kind !== 'choice') throw new Error('se esperaba verdadera o falsa');
    await page.locator(`button.choice[data-part="${p.key}"][data-choice="${p.spec.correct}"]`).click();
  }
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
  await axe(page);
});

test('evaluar una expresión: la trampa de izquierda a derecha se explica', async ({ page }) => {
  const id = 'io-eval/4/7';
  const a = exOf(id).answer;
  if (a.kind !== 'number' || !a.traps?.length) throw new Error('se esperaba un número con trampa');
  await openExercise(page, id);
  await typeAnswer(page, a.traps[0].value.toString());
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('izquierda a derecha');
  await typeAnswer(page, exOf(id).answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
});

test('leer un diagrama de flujo: el diagrama se dibuja, la salida se califica y la solución resalta el camino', async ({ page }) => {
  const id = 'fc-read/2/3';
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba salida');
  await openExercise(page, id);
  const svg = page.locator('.statement svg.flowchart');
  await expect(svg).toBeVisible();
  await expect(svg.locator('title')).toContainText('Diagrama de flujo');
  await expect(svg.locator('.fc-if')).not.toHaveCount(0);
  await page.locator('textarea.output-field').fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
  await page.getByRole('button', { name: /Solución/ }).click();
  await expect(page.locator('.solution-slot svg.flowchart .fc-shape.on').first()).toBeAttached();
  await axe(page);
});

test('qué escribe: seguir la rama equivocada se explica', async ({ page }) => {
  let id = '';
  for (let s = 1; s < 100 && !id; s++) { const a = makeExercise('id-output', 1, s).answer; if (a.kind === 'output' && a.traps?.length) id = `id-output/1/${s}`; }
  expect(id).not.toBe('');
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  await page.locator('textarea.output-field').fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Revisa la condición');
  await page.locator('textarea.output-field').fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
});

test('del diagrama al pseudocódigo: los huecos en un bloque de código y dos partes', async ({ page }) => {
  const id = 'fc-convert/4/11';
  await openExercise(page, id);
  const lines = page.locator('ul.given.lines');
  await expect(lines).toBeVisible();
  await expect(lines.locator('li')).toHaveCount(exOf(id).given!.length);
  await expect(page.locator('.statement svg.flowchart')).toBeVisible();
  for (const p of partsOf(id)) {
    if (p.spec.kind !== 'choice') throw new Error('se esperaba opción');
    await page.locator(`button.choice[data-part="${p.key}"][data-choice="${p.spec.correct}"]`).click();
  }
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
  await axe(page);
});
