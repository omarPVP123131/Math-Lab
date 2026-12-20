// Programación 3, Unidad 1 (0.74.0): clases abstractas e interfaces. La página de la materia, el rastreo con la
// interfaz en Rust (trait, &dyn) y la trampa de la variable que no cambia de objeto, de qué clases hay objetos (con
// la tabla de la solución y la nota de Rust) y el error de crear un objeto de la interfaz, con el corregido.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };
/** La primera semilla del tipo y nivel cuyo ejercicio cumple la condición. */
const seedWhere = (t: string, d: number, pred: (e: ReturnType<typeof exOf>) => boolean) => {
  for (let s = 1; s < 200; s++) if (pred(exOf(`${t}/${d}/${s}`))) return `${t}/${d}/${s}`;
  throw new Error(`ninguna semilla de ${t}/${d}`);
};

test('la página de Programación 3 muestra su primer tema', async ({ page }) => {
  await page.goto('/#materia/programacion-3');
  await expect(page.locator('.home-title')).toHaveText('Programación 3', { timeout: 20_000 });
  await expect(page.locator('.topic-card')).toHaveCount(1);
  await expect(page.locator('.topic-card').first()).toContainText('Clases abstractas e interfaces');
  await expect(page.locator('.subj-badge')).toHaveText('1 tema · 3 tipos');
  await axe(page);
});

test('interfaces: trait en Rust, la trampa de la variable y la solución', async ({ page }) => {
  const id = seedWhere('ab-trace', 2, e => e.answer.kind === 'output' && !!e.code?.rs && !!e.answer.traps?.some(t => /primer objeto/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /primer objeto/.test(t.message))!;
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement')).toContainText('&dyn ');
  await expect(page.locator('.statement')).toContainText('trait ');
  await page.locator('.statement [role=tab][data-lang=java]').first().click();
  await expect(page.locator('.statement')).toContainText('interface ');
  await expect(page.locator('.statement')).toContainText(' implements ');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('primer objeto');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('virtuales puros');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('de qué clases hay objetos: la opción correcta, la tabla y la nota de Rust; el error de crear la interfaz', async ({ page }) => {
  const id = 'ab-can/3/2';
  const a = exOf(id).answer;
  if (a.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('Rust');
  await page.locator('.statement [role=tab][data-lang=cpp]').first().click();
  await expect(page.locator('.statement')).toContainText('= 0;');
  const wrong = a.options.find(o => o.id !== a.correct)!;
  await page.locator(`.choice[data-choice="${wrong.id}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await page.locator(`.choice[data-choice="${a.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .st-table').first()).toContainText('¿Objetos?');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Error: crea un objeto de la interfaz; la solución lo explica y muestra el corregido.
  const eid = seedWhere('ab-errors', 2, ({ answer: x }) => x.kind === 'choice' && /^Crea un objeto/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('no se pueden crear objetos');
  await expect(page.locator('.solution')).toContainText('El programa corregido');
});
