// Programación 2, Unidad 1 (0.60.0): memoria dinámica y listas enlazadas. La página de la materia, el estado de
// la memoria como opción múltiple, el diagrama de cajas y flechas (en la solución y en el rastreo paso a paso),
// la salida de una lista con la trampa explicada y funciones sobre listas escritas en C y en Python.
// Unidad 2 (0.61.0): pilas y colas. Completar la línea con las opciones en el lenguaje de la pestaña, la salida de
// una cola enlazada con su diagrama, pop en C y en Python, y las aplicaciones (símbolos balanceados, posfija y
// simulación de una fila).
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };

test('la página de Programación 2 muestra sus cuatro temas', async ({ page }) => {
  await page.goto('/#materia/programacion-2');
  await expect(page.locator('.home-title')).toHaveText('Programación 2', { timeout: 20_000 });
  await expect(page.locator('.topic-card')).toHaveCount(4);
  await expect(page.locator('.subj-badge')).toHaveText('4 temas · 12 tipos');
  await expect(page.locator('.topic-card').nth(2)).toContainText('Pilas y colas');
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

test('completar la línea: encolar en una lista, con las opciones escritas en el lenguaje de la pestaña', async ({ page }) => {
  const id = 'sq-line/3/4';
  const a = exOf(id).answer;
  if (a.kind !== 'choice' || a.correct !== 'b') throw new Error('se esperaba la opción b');
  await openExercise(page, id);
  await expect(page.getByRole('tabpanel').first()).toContainText('__________;');
  const right = page.locator('button.choice[data-choice="b"]');
  await expect(right).toHaveText('p->sig = nuevo');
  const tabs = page.getByRole('tablist', { name: 'Lenguaje del programa' });
  await tabs.getByRole('tab', { name: 'Java' }).click();
  await expect(right).toHaveText('p.sig = nuevo');
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await expect(page.getByRole('tabpanel').first()).toContainText('def encolar(cola, x):');
  await expect(right).toHaveText('p.sig = nuevo');
  await page.locator('button.choice[data-choice="a"]').click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await right.click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('rastrear una cola enlazada: la trampa de la pila se explica y la solución dibuja los nodos', async ({ page }) => {
  const id = 'sq-trace/3/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  const field = page.locator('textarea.output-field');
  await field.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('pila');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .sv-heap svg.hp-svg rect.hp-node').first()).toBeVisible();
});

test('escribir pop: en C se libera el nodo y en Python no; las pruebas incluyen la pila vacía', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'sq-write/3/7';
  const a = exOf(id).answer;
  if (a.kind !== 'code' || a.fn !== 'pop') throw new Error('se esperaba la función pop');
  await openExercise(page, id);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.c);
  const head = 'struct Nodo *pop(struct Nodo *pila) {\n    \n}';
  // Sin revisar la pila vacía, la prueba con NULL falla.
  await ta.fill(a.starter.c.replace(head, 'struct Nodo *pop(struct Nodo *pila) {\n    struct Nodo *resto = pila->sig;\n    free(pila);\n    return resto;\n}'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/, { timeout: 20_000 });
  await ta.fill(a.starter.c.replace(head, 'struct Nodo *pop(struct Nodo *pila) {\n    if (pila == NULL) {\n        return NULL;\n    }\n    struct Nodo *resto = pila->sig;\n    free(pila);\n    return resto;\n}'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await ta.fill(a.starter.py!.replace('def pop(pila):\n    \n', 'def pop(pila):\n    if pila is None:\n        return None\n    return pila.sig\n'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
});

test('aplicaciones: símbolos balanceados, posfija con la trampa de los operandos y una fila por turnos', async ({ page }) => {
  test.setTimeout(90_000);
  const bal = exOf('sa-balance/3/11').answer;
  if (bal.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, 'sa-balance/3/11');
  await expect(page.locator('.statement .katex').first()).toBeVisible();
  await page.locator(`button.choice[data-choice="${bal.correct}"]`).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .st-table').first()).toContainText('error');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);

  const pf = exOf('sa-postfix/2/1');
  if (pf.answer.kind !== 'number' || !pf.answer.traps?.length) throw new Error('se esperaba un número con trampa');
  await openExercise(page, 'sa-postfix/2/1');
  await typeAnswer(page, pf.answer.traps[0].value.toString());
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('al revés');
  await typeAnswer(page, pf.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');

  const q = exOf('sa-queue/4/9');
  if (q.answer.kind !== 'number' || q.answer.traps?.length !== 2) throw new Error('se esperaban dos trampas');
  await openExercise(page, 'sa-queue/4/9');
  await expect(page.locator('.statement')).toContainText('round robin');
  await typeAnswer(page, q.answer.traps[1].value.toString());
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('acaban de llegar');
  await typeAnswer(page, q.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Correcto');
});
