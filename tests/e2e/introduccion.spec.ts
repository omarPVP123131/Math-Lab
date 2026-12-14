// Introducción a la programación (0.55.0): pestaña de pseudocódigo en los listados, respuesta
// corta de texto (orden de líneas y números en otra base) y lectura de datos del teclado.
// Unidad 2 (0.56.0): valores finales por partes, condiciones verdaderas o falsas y la trampa de evaluar
// de izquierda a derecha.
// Unidad 3 (0.57.0): el diagrama de flujo se dibuja y se resalta el camino, la rama equivocada se explica y el
// pseudocódigo con huecos es un bloque de código.
// Unidad 4 (0.58.0): cuántas vueltas con la trampa explicada y la tabla de rastreo, completar un acumulador
// (opción múltiple sobre el pseudocódigo con hueco) y qué escribe un algoritmo con subprocesos (paso por valor).
// Unidad 5 (0.59.0): la línea que falta, con las opciones en el lenguaje de la pestaña, y la traducción y los
// primeros programas con la plantilla guiada en el editor.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';
import type { ProofPart } from '../../src/domain/types';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };

test('la página de la Introducción muestra sus temas por unidad y abre un ejercicio', async ({ page }) => {
  await page.goto('/#materia/introduccion-programacion');
  await expect(page.locator('.home-title')).toHaveText('Introducción a la programación', { timeout: 20_000 });
  await expect(page.locator('.unit-title')).toHaveText(['Cómo piensa una computadora', 'Variables y expresiones', 'Diagramas de flujo y decisiones', 'Ciclos y subprocesos', 'Del pseudocódigo al lenguaje']);
  await expect(page.locator('.topic-card')).toHaveCount(10);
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

test('cuántas vueltas: una vuelta de más se explica y la solución rastrea el ciclo', async ({ page }) => {
  let id = '';
  for (let s = 1; s < 100 && !id; s++) { const a = makeExercise('ir-count', 2, s).answer; if (a.kind === 'number' && a.traps?.length) id = `ir-count/2/${s}`; }
  expect(id).not.toBe('');
  const ex = exOf(id), a = ex.answer;
  if (a.kind !== 'number' || !a.traps?.length) throw new Error('se esperaba un número con trampa');
  await openExercise(page, id);
  await typeAnswer(page, a.traps[0].value.toString());
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText(a.traps[0].message.replace(/`/g, '').slice(0, 12));
  await typeAnswer(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
  if (!(await page.locator('.solution').isVisible())) await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').first()).toBeVisible();
  await axe(page);
});

test('contadores y acumuladores: el hueco en el pseudocódigo y la opción correcta', async ({ page }) => {
  const id = 'ir-acc/1/4';
  const ex = exOf(id), a = ex.answer;
  if (a.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, id);
  const lines = page.locator('ul.given.lines');
  await expect(lines).toBeVisible();
  await expect(lines).toContainText('________');
  await page.locator(`button.choice[data-choice="${a.options.find(o => o.id !== a.correct)!.id}"]`).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await page.locator(`button.choice[data-choice="${a.correct}"]`).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('subprocesos: creer que el parámetro cambia la variable original se explica', async ({ page }) => {
  let id = '';
  for (let s = 1; s < 200 && !id; s++) { const a = makeExercise('is-call', 4, s).answer; if (a.kind === 'output' && a.traps?.some(t => t.message.includes('copia'))) id = `is-call/4/${s}`; }
  expect(id).not.toBe('');
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba salida');
  const trap = a.traps!.find(t => t.message.includes('copia'))!;
  await openExercise(page, id);
  await page.locator('textarea.output-field').fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('copia');
  await page.locator('textarea.output-field').fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
  if (!(await page.locator('.solution').isVisible())) await page.getByRole('button', { name: /Solución/ }).click();
  await expect(page.locator('.solution')).toContainText('Llamada');
});

test('traducción: las opciones siguen al lenguaje de la pestaña y la correcta es la misma', async ({ page }) => {
  const id = 'it-line/3/2';
  const a = exOf(id).answer;
  if (a.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  const right = a.options.find(o => o.id === a.correct)!;
  await openExercise(page, id);
  const tabs = page.getByRole('tablist', { name: 'Lenguaje del programa' });
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('__________');
  const button = page.locator(`button.choice[data-choice="${a.correct}"]`);
  await expect(button).toContainText(right.langLabel!.py!.replace(/`/g, ''));
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(button).toContainText(right.langLabel!.rs!.replace(/`/g, ''));
  await button.click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('traducir una función: la plantilla trae lo que falta como comentarios y se califica con pruebas', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'it-write/2/3';
  const ex = exOf(id), a = ex.answer;
  if (a.kind !== 'code') throw new Error('se esperaba código');
  const sol = ex.steps.find(st => st.code)!.code!;
  await openExercise(page, id);
  await expect(page.locator('ul.given')).toContainText('Funcion resultado');
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.c);
  await expect(ta).toHaveValue(/\/\/ Si /);
  await checkButton(page).click();
  await expect(feedback(page)).not.toHaveClass(/correct/);
  await ta.fill(sol.c);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('primeros programas: los pasos en la plantilla, en el lenguaje elegido', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'ip-dec/1/2';
  const ex = exOf(id), a = ex.answer;
  if (a.kind !== 'code') throw new Error('se esperaba código');
  const sol = ex.steps.find(st => st.code)!.code!;
  await openExercise(page, id);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(/\/\/ 1\. /);
  await page.getByRole('tablist', { name: 'Lenguaje de tu código' }).getByRole('tab', { name: 'Python' }).click();
  await expect(ta).toHaveValue(a.starter.py!);
  await expect(ta).toHaveValue(/# 1\. /);
  await ta.fill(sol.py!);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});
