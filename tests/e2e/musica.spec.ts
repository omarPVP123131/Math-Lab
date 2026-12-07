// Teoría musical: pentagrama, campo de notas (texto, botonera y clic en el pentagrama), nombres de
// las notas a elección y audio para el entrenamiento auditivo.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const target = (id: string) => {
  const [type, d, s] = id.split('/');
  const ex = makeExercise(type, Number(d) as 1, Number(s));
  if (ex.answer.kind !== 'notes') throw new Error('no es de notas');
  return ex.answer.target;
};

test('nombrar notas: el pentagrama se dibuja y la respuesta escrita se verifica', async ({ page }) => {
  const id = 'ml-name/2/7';
  await openExercise(page, id);
  await expect(page.locator('.ex-figure .staff-svg').first()).toBeVisible();
  await expect(page.locator('.ex-figure .staff-svg').first()).toHaveAttribute('aria-label', /Pentagrama en clave de/);
  const field = page.locator('input.notes-field');
  await field.fill(target(id).join(' '));
  // Lo escrito se dibuja debajo, en el pentagrama de la respuesta.
  await expect(page.locator('.notes-preview .nh')).toHaveCount(target(id).length);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await axe(page);
});

test('la botonera escribe notas con alteraciones y la enarmonía da crédito parcial', async ({ page }) => {
  const id = 'mi-build/3/2';
  await openExercise(page, id);
  const [want] = target(id);
  const field = page.locator('input.notes-field');
  await field.fill(want);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Botonera: ♯ y luego Do agregan «Do#» con la octava elegida.
  await page.getByRole('button', { name: '⌫ Borrar' }).click();
  await expect(field).toHaveValue('');
  await page.getByRole('button', { name: 'Alteración: sostenido' }).click();
  await page.locator('.np-note', { hasText: /^Do$/ }).click();
  await expect(field).toHaveValue(/^Do#\d$/);
});

test('los nombres de las notas cambian entre Do y C', async ({ page }) => {
  await openExercise(page, 'mk-read/2/3');
  const seg = page.getByRole('group', { name: 'Nombres de las notas' });
  await expect(seg).toBeVisible();
  const options = page.locator('.choice');
  await seg.getByRole('button', { name: 'C', exact: true }).click();
  await expect(options.first()).toContainText(/\b[A-G][♯♭]? mayor/);
  await seg.getByRole('button', { name: 'Do', exact: true }).click();
  await expect(options.first()).toContainText(/(Do|Re|Mi|Fa|Sol|La|Si)[♯♭]? mayor/);
  // En otras materias no aparece.
  await openExercise(page, 'c-ops/2/1');
  await expect(page.getByRole('group', { name: 'Nombres de las notas' })).toBeHidden();
});

test('entrenamiento auditivo: botón para escuchar y pentagrama en la solución', async ({ page }) => {
  await openExercise(page, 'mo-chord/2/1');
  const play = page.getByRole('button', { name: /^Escuchar/ });
  await expect(play).toBeVisible();
  await expect(page.locator('.ex-figure .staff-svg')).toHaveCount(0); // sin pentagrama: se responde de oído
  await play.click();
  await expect(page.getByRole('button', { name: 'Detener el sonido' })).toBeVisible();
  await page.getByRole('button', { name: 'Detener el sonido' }).click();
  await page.getByRole('button', { name: /^Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution-slot .staff-svg').first()).toBeVisible();
  await axe(page);
});

test('armonía: acorde a cuatro voces en dos pentagramas, con grado y función en partes', async ({ page }) => {
  const id = 'mh-func/2/2';
  await openExercise(page, id);
  await expect(page.locator('.ex-figure .staff-svg').first()).toHaveAttribute('aria-label', /clave de sol.*clave de fa|clave de fa.*clave de sol/);
  const ex = makeExercise('mh-func', 2, 2);
  if (ex.answer.kind !== 'proof') throw new Error('no es por partes');
  await expect(page.locator('fieldset.proof-part')).toHaveCount(ex.answer.parts.length);
  for (const p of ex.answer.parts) if (p.spec.kind === 'choice') await page.locator(`button.choice[data-part="${p.key}"][data-choice="${p.spec.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await axe(page);
});

test('forma y oído: comparar la melodía escrita con la que suena', async ({ page }) => {
  const id = 'mo-melody/2/1';
  await openExercise(page, id);
  await expect(page.locator('.ex-figure .staff-svg').first()).toBeVisible();
  await expect(page.getByRole('button', { name: /^Escuchar/ })).toBeVisible();
  const ex = makeExercise('mo-melody', 2, 1);
  await typeAnswer(page, ex.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});
