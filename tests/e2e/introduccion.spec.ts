// Introducción a la programación (0.55.0): pestaña de pseudocódigo en los listados, respuesta
// corta de texto (orden de líneas y números en otra base) y lectura de datos del teclado.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };

test('la página de la Introducción muestra sus temas por unidad y abre un ejercicio', async ({ page }) => {
  await page.goto('/#materia/introduccion-programacion');
  await expect(page.locator('.home-title')).toHaveText('Introducción a la programación', { timeout: 20_000 });
  await expect(page.locator('.topic-card')).toHaveCount(2);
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
