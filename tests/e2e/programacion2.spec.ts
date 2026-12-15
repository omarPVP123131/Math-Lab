// Programación 2, Unidad 1 (0.60.0): memoria dinámica y listas enlazadas. La página de la materia, el estado de
// la memoria como opción múltiple, el diagrama de cajas y flechas (en la solución y en el rastreo paso a paso),
// la salida de una lista con la trampa explicada y funciones sobre listas escritas en C y en Python.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };

test('la página de Programación 2 muestra sus dos temas', async ({ page }) => {
  await page.goto('/#materia/programacion-2');
  await expect(page.locator('.home-title')).toHaveText('Programación 2', { timeout: 20_000 });
  await expect(page.locator('.topic-card')).toHaveCount(2);
  await expect(page.locator('.subj-badge')).toHaveText('2 temas · 6 tipos');
  await axe(page);
});

test('estado de la memoria: la opción correcta se acepta y la solución dibuja los nodos', async ({ page }) => {
  const id = 'dm-state/2/3';
  const a = exOf(id).answer;
  if (a.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, id);
  const wrong = a.options.find(o => o.id !== a.correct)!;
  await page.locator(`.choice[data-choice="${wrong.id}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await page.locator(`.choice[data-choice="${a.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  // Dos nodos sin apuntador (fugas): cajas punteadas con la etiqueta «fuga».
  const diagram = page.locator('.solution .sv-heap svg.hp-svg').first();
  await expect(diagram).toBeVisible();
  await expect(diagram.locator('rect.hp-node')).toHaveCount(3);
  await expect(diagram.locator('rect.hp-node.lost')).toHaveCount(2);
  await expect(diagram).toHaveAttribute('aria-label', /fuga|sin apuntador/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('operaciones con listas: la salida con la trampa explicada y luego la correcta', async ({ page }) => {
  const id = 'll-ops/2/3';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampas');
  await openExercise(page, id);
  const field = page.locator('textarea.output-field');
  await field.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('insertarInicio');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('rastreo paso a paso: el montón aparece con sus nodos y flechas', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'dm-trace/3/2';
  const exec = exOf(id).steps.find(s => s.exec)!.exec!;
  await openExercise(page, id);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const st = page.getByRole('group', { name: 'Rastreo paso a paso' });
  await expect(st).toBeVisible();
  await expect(st).toContainText('No hay nodos en el montón.');
  const k = exec.frames.findIndex(f => (f.heap?.nodes.length ?? 0) >= 3);
  expect(k).toBeGreaterThan(0);
  for (let i = 0; i < k; i++) await st.getByRole('button', { name: 'Avanzar una instrucción' }).click();
  await expect(st.locator('svg.hp-svg rect.hp-node')).toHaveCount(3);
  await expect(st.locator('svg.hp-svg .hp-arrow').first()).toBeAttached();
  // Al final todo está liberado: los apuntadores quedan colgantes.
  await st.getByRole('button', { name: 'Ir al final del rastreo' }).click();
  await expect(st.locator('.hp-dang').first()).toBeVisible();
});

test('escribir funciones con listas: longitud en C y en Python, calificada con casos de prueba', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'll-write/1/5';
  const a = exOf(id).answer;
  if (a.kind !== 'code' || a.fn !== 'longitud') throw new Error('se esperaba la función longitud');
  await openExercise(page, id);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.c);
  // Olvidar avanzar al nodo siguiente no termina: las pruebas lo detectan sin colgar la página.
  await ta.fill(a.starter.c.replace('int longitud(struct Nodo *cab) {\n    \n}', 'int longitud(struct Nodo *cab) {\n    int n = 0;\n    struct Nodo *p = cab;\n    while (p != NULL) {\n        n++;\n    }\n    return n;\n}'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/, { timeout: 20_000 });
  await ta.fill(a.starter.c.replace('int longitud(struct Nodo *cab) {\n    \n}', 'int longitud(struct Nodo *cab) {\n    int n = 0;\n    for (struct Nodo *p = cab; p != NULL; p = p->sig) {\n        n++;\n    }\n    return n;\n}'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await expect(ta).toHaveValue(a.starter.py!);
  await ta.fill(a.starter.py!.replace('def longitud(cab):\n    \n', 'def longitud(cab):\n    n = 0\n    p = cab\n    while p is not None:\n        n += 1\n        p = p.sig\n    return n\n'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});
