// Programación 2, Unidad 1 (0.60.0): memoria dinámica y listas enlazadas. La página de la materia, el estado de
// la memoria como opción múltiple, el diagrama de cajas y flechas (en la solución y en el rastreo paso a paso),
// la salida de una lista con la trampa explicada y funciones sobre listas escritas en C y en Python.
// Unidad 2 (0.61.0): pilas y colas. Completar la línea con las opciones en el lenguaje de la pestaña, la salida de
// una cola enlazada con su diagrama, pop en C y en Python, y las aplicaciones (símbolos balanceados, posfija y
// simulación de una fila).
// Unidad 3 (0.62.0): recursión. La tabla de llamadas con las listas que regresan, completar la recursión con la
// opción de Rust (&nodo.sig), una solución con ciclo marcada como no recursiva y el orden de la vuelta atrás.
// Unidad 4 (0.64.0): árboles. El diagrama del árbol en la solución y en el rastreo (el nodo de la llamada actual,
// las llamadas que esperan y el orden de visita), la trampa del predecesor al eliminar, completar un recorrido con
// la opción de Rust y quitar las hojas sin liberarlas (fuga).
// Unidad 5 (0.65.0): archivos de texto. Los archivos del enunciado, la trampa de leer antes de cerrar, el rastreo
// con el búfer y el renglón que sigue al leer, el contenido final de salida.txt y el error de leer antes de cerrar.
// 0.66.0: archivos binarios (solo C y C++). Los registros con sus bytes en el enunciado y en el rastreo, la trampa
// de escribir sin regresar, la nota en la pestaña de Java y un error de fb-errors.
// 0.67.0: escribir una función con archivos (fa-write), calificada con casos de prueba que crean los archivos: el
// error de > en lugar de >= en C, la solución en C y en Python (with con dos archivos) y la tabla de las pruebas.
// 0.68.0: clases y objetos. La nota de la pestaña de C (C no tiene clases), la trampa de tomar una referencia como
// otro objeto, la tabla de objetos y el rastreo, el equivalente en C del rastreo básico y el programa corregido de
// un error (falta this).
// 0.69.0: encapsulamiento. La nota de C (no hay private), la trampa del setter que guarda cualquier valor, las
// opciones de «completar» escritas en Rust y el error de usar el atributo privado fuera de la clase.
// 0.71.0: herencia: la nota de Rust (no tiene herencia), la trampa del enlace dinámico en el rastreo difícil, las
// opciones de la llamada a la base en Python y el método redefinido que se llama a sí mismo, con el corregido.
// 0.72.0: polimorfismo: el arreglo de referencias en Java, la trampa de la versión de la variable, la tabla de
// versiones de pv-version y pv-cpp solo en C++ (nota de Java), con la trampa de no ver la copia.
// 0.70.0: escribir una clase (en-write): el editor sin pestaña de C, un error de cálculo con la llamada que falla, el
// atributo público (casi correcto) y la solución en C++ y en Rust.
// 0.73.0: escribir una clase hija (pv-write): el editor solo con C++, Java y Python, la base sin virtual, el método
// redefinido que se llama a sí mismo y la solución en Java y en Python.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };

test('la página de Programación 2 muestra sus catorce temas', async ({ page }) => {
  await page.goto('/#materia/programacion-2');
  await expect(page.locator('.home-title')).toHaveText('Programación 2', { timeout: 20_000 });
  await expect(page.locator('.topic-card')).toHaveCount(14);
  await expect(page.locator('.topic-card').nth(13)).toContainText('Polimorfismo');
  await expect(page.locator('.topic-card').nth(12)).toContainText('Herencia');
  await expect(page.locator('.topic-card').nth(11)).toContainText('Encapsulamiento');
  await expect(page.locator('.topic-card').nth(9)).toContainText('Archivos binarios');
  await expect(page.locator('.topic-card').nth(10)).toContainText('Clases y objetos');
  await expect(page.locator('.subj-badge')).toHaveText('14 temas · 46 tipos');
  await expect(page.locator('.topic-card').nth(8)).toContainText('Archivos de texto');
  await expect(page.locator('.topic-card').nth(7)).toContainText('Árboles binarios de búsqueda');
  await expect(page.locator('.topic-card').nth(2)).toContainText('Pilas y colas');
  await expect(page.locator('.topic-card').nth(4)).toContainText('Recursión en listas');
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

test('recursión en listas: la trampa de eliminar una sola vez y la tabla con las listas que regresan', async ({ page }) => {
  const id = 'rl-trace/3/12';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  const field = page.locator('textarea.output-field');
  await field.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('primera aparición');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  const tabs = page.getByRole('tablist', { name: 'Lenguaje del programa' });
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(page.getByRole('tabpanel').first()).toContainText('nodo.sig.take()');
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .st-table').first()).toContainText('2 → 1 → NULL');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('completar la recursión: el paso de la suma, con la opción de Rust que presta el resto', async ({ page }) => {
  const id = 'rl-line/1/1';
  const a = exOf(id).answer;
  if (a.kind !== 'choice' || a.correct !== 'a') throw new Error('se esperaba la opción a');
  await openExercise(page, id);
  const right = page.locator('button.choice[data-choice="a"]');
  await expect(right).toHaveText('cab->dato + suma(cab->sig)');
  const tabs = page.getByRole('tablist', { name: 'Lenguaje del programa' });
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(right).toHaveText('nodo.dato + suma(&nodo.sig)');
  await expect(page.getByRole('tabpanel').first()).toContainText('let Some(nodo) = cab else');
  await page.locator('button.choice[data-choice="b"]').click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await right.click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('escribir recursión: con un ciclo pasa las pruebas pero se pide recursión; la recursiva es correcta', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'rl-write/1/3';
  const a = exOf(id).answer;
  if (a.kind !== 'code' || a.fn !== 'longitud') throw new Error('se esperaba la función longitud');
  await openExercise(page, id);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.c);
  const head = 'int longitud(struct Nodo *cab) {\n    \n}';
  await ta.fill(a.starter.c.replace(head, 'int longitud(struct Nodo *cab) {\n    int n = 0;\n    while (cab != NULL) {\n        n++;\n        cab = cab->sig;\n    }\n    return n;\n}'));
  await checkButton(page).click();
  await expect(feedback(page)).not.toHaveClass(/correct/, { timeout: 20_000 });
  await expect(feedback(page)).toContainText('recursiva');
  await ta.fill(a.starter.c.replace(head, 'int longitud(struct Nodo *cab) {\n    if (cab == NULL) {\n        return 0;\n    }\n    return 1 + longitud(cab->sig);\n}'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
});

test('vuelta atrás: los subconjuntos en el orden contrario se explican y el orden correcto se acepta', async ({ page }) => {
  const id = 'dv-back/2/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  const field = page.locator('textarea.output-field');
  await field.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('no incluir');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('árbol de búsqueda: la trampa del predecesor, el árbol en la solución y en el rastreo paso a paso', async ({ page }) => {
  const id = 'bs-trace/4/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  const field = page.locator('textarea.output-field');
  await field.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('predecesor');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  // El árbol después de las inserciones y después de cada eliminación.
  await expect(page.locator('.solution svg.hp-svg.hp-tree')).toHaveCount(3);
  await expect(page.locator('.solution svg.hp-tree').first()).toHaveAttribute('aria-label', /19/);
  // En el rastreo, un recorrido marca el nodo de la llamada actual, las que esperan y el orden de visita.
  const st = page.locator('.stepper').last();
  const range = st.locator('input[type=range]');
  const max = Number(await range.getAttribute('max'));
  await range.fill(String(Math.round(max * 0.55)));
  const tree = st.locator('svg.hp-tree');
  await expect(tree).toHaveCount(1);
  await expect(tree.locator('.hp-tn.cur')).toHaveCount(1);
  await expect(tree.locator('.hp-tn.path').first()).toBeVisible();
  await expect(tree.locator('.hp-ordn').first()).toHaveText('1');
  await expect(st.locator('.hp-legend')).toContainText('orden de visita');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('completar un recorrido: inorden con la opción de Rust que presta el subárbol', async ({ page }) => {
  const id = 'bt-line/1/6';
  const a = exOf(id).answer;
  if (a.kind !== 'choice' || a.correct !== 'a') throw new Error('se esperaba la opción a');
  await openExercise(page, id);
  const right = page.locator('button.choice[data-choice="a"]');
  await expect(right).toHaveText('inorden(raiz->der)');
  const tabs = page.getByRole('tablist', { name: 'Lenguaje del programa' });
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(right).toHaveText('inorden(&nodo.der)');
  await expect(page.getByRole('tabpanel').first()).toContainText('fn inorden(raiz: &Option<Box<Nodo>>)');
  await page.locator('button.choice[data-choice="b"]').click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await right.click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('quitar las hojas: sin liberarlas hay fuga; liberándolas es correcto', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'bt-write/4/4';
  const a = exOf(id).answer;
  if (a.kind !== 'code' || a.fn !== 'quitarHojas') throw new Error('se esperaba la función quitarHojas');
  await openExercise(page, id);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.c);
  const head = 'struct Nodo *quitarHojas(struct Nodo *raiz) {\n    \n}';
  const body = (free: string) => `struct Nodo *quitarHojas(struct Nodo *raiz) {\n    if (raiz == NULL) {\n        return NULL;\n    }\n    if (raiz->izq == NULL && raiz->der == NULL) {\n${free}        return NULL;\n    }\n    raiz->izq = quitarHojas(raiz->izq);\n    raiz->der = quitarHojas(raiz->der);\n    return raiz;\n}`;
  await ta.fill(a.starter.c.replace(head, body('')));
  await checkButton(page).click();
  await expect(feedback(page)).not.toHaveClass(/correct/, { timeout: 20_000 });
  await expect(feedback(page)).toContainText('fuga');
  await ta.fill(a.starter.c.replace(head, body('        free(raiz);\n')));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
});

test('archivos: los archivos del enunciado, la trampa de leer antes de cerrar y el búfer en el rastreo', async ({ page }) => {
  const id = 'fa-trace/4/2';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || (a.traps?.length ?? 0) < 2) throw new Error('se esperaba salida con dos trampas');
  await openExercise(page, id);
  const fig = page.locator('.statement .sv-files');
  await expect(fig.locator('.fv-file')).toHaveCount(2);
  await expect(fig.locator('.fv-file').first()).toContainText('datos.txt');
  const field = page.locator('textarea.output-field');
  await field.fill(a.traps!.find(t => /búfer/.test(t.message))!.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('búfer');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const st = page.locator('.stepper').last();
  const range = st.locator('input[type=range]');
  // Paso 13: se escribió el tercer renglón; sigue en el búfer y datos.txt va en su cuarto renglón.
  await range.fill('12');
  const files = st.locator('.stp-files');
  await expect(files.locator('.fv-file')).toHaveCount(2);
  await expect(files.locator('.fv-file').first().locator('.fv-ln.next')).toContainText('4');
  await expect(files.locator('.fv-tag.fv-r')).toContainText('ent');
  await expect(files.locator('.fv-pend .fv-ln')).toHaveCount(3);
  await expect(files).toContainText('vacío en el disco');
  // Al final, lo escrito ya está en el disco y no hay archivos abiertos.
  await range.fill(String(Number(await range.getAttribute('max'))));
  await expect(files.locator('.fv-pend')).toHaveCount(0);
  await expect(files.locator('.fv-tag.fv-closed')).toHaveCount(2);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('archivos: el contenido final de salida.txt y el error de leer antes de cerrar', async ({ page }) => {
  const id = 'fa-file/2/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba salida');
  await openExercise(page, id);
  await expect(page.locator('textarea.output-field')).toHaveAttribute('aria-label', 'Contenido de salida.txt');
  await page.locator('textarea.output-field').fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  const eid = 'fa-errors/3/2';
  const e = exOf(eid).answer;
  if (e.kind !== 'choice' || !/búfer/.test(e.options.find(o => o.id === e.correct)!.label)) throw new Error('se esperaba el error del búfer');
  await openExercise(page, eid);
  await expect(page.locator('.choice')).toHaveCount(4);
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await expect(page.locator('.solution')).toContainText('solo ve los renglones que ya estaban');
  await axe(page);
});

test('escribir funciones con archivos: los aprobados en C y en Python, calificados con casos de prueba', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'fa-write/3/2';
  const a = exOf(id).answer;
  if (a.kind !== 'code' || a.fn !== 'aprobados' || !a.io) throw new Error('se esperaba la función aprobados');
  await openExercise(page, id);
  await expect(page.locator('.statement')).toContainText('datos.txt');
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.c);
  const head = 'int aprobados(int minimo) {\n    \n}';
  const body = (cmp: string) => `int aprobados(int minimo) {\n    int nota, n = 0;\n    char nombre[20];\n    FILE *ent = fopen("datos.txt", "r");\n    FILE *sal = fopen("aprobados.txt", "w");\n    while (fscanf(ent, "%s %d", nombre, &nota) == 2) {\n        if (nota ${cmp} minimo) {\n            fprintf(sal, "%s\\n", nombre);\n            n++;\n        }\n    }\n    fclose(ent);\n    fclose(sal);\n    return n;\n}`;
  await ta.fill(a.starter.c.replace(head, body('>')));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/, { timeout: 20_000 });
  await expect(feedback(page)).toContainText('datos.txt');
  await ta.fill(a.starter.c.replace(head, body('>=')));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await expect(ta).toHaveValue(a.starter.py!);
  await ta.fill('def aprobados(minimo):\n    n = 0\n    with open("datos.txt") as ent, open("aprobados.txt", "w") as sal:\n        for linea in ent:\n            campos = linea.split()\n            nombre = campos[0]\n            nota = int(campos[1])\n            if nota >= minimo:\n                print(nombre, file=sal)\n                n += 1\n    return n\n');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').last()).toContainText('datos.txt al empezar');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('archivos binarios: registros con sus bytes, la trampa de no regresar y la nota de Java', async ({ page }) => {
  const id = 'fb-trace/3/2';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.some(t => /sin regresar/.test(t.message))) throw new Error('se esperaba la trampa de no regresar');
  await openExercise(page, id);
  const fig = page.locator('.statement .sv-files');
  await expect(fig.locator('.fv-binf')).toHaveCount(1);
  await expect(fig.locator('.fv-recs tbody tr')).toHaveCount(4);
  await expect(fig).toContainText('binario · 32 bytes');
  // Java no tiene versión: la pestaña dice por qué y muestra el programa en C.
  await page.locator('.statement [role=tab][data-lang=java]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('byte por byte');
  const field = page.locator('textarea.output-field');
  await field.fill(a.traps!.find(t => /sin regresar/.test(t.message))!.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('sin regresar');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const st = page.locator('.stepper').last();
  // Paso 8: fwrite reemplazó el registro 1 (en su lugar) y la posición quedó en el registro 2.
  await st.locator('input[type=range]').fill('7');
  const files = st.locator('.stp-files');
  await expect(files.locator('.fv-tag.fv-u')).toContainText('f');
  await expect(files.locator('.fv-recs td.ch')).toHaveCount(1);
  await expect(files.locator('.fv-recs tr.next')).toHaveCount(1);
  await expect(files).toContainText('posición 24: el registro 3');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  const eid = 'fb-errors/4/2';
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await expect(page.locator('.choice')).toHaveCount(4);
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('clases y objetos: la nota de C, la trampa de la referencia, los objetos y el programa corregido', async ({ page }) => {
  const id = 'cl-trace/3/2';
  const a = exOf(id).answer;
  const trap = a.kind === 'output' ? a.traps?.find(t => /otro objeto/.test(t.message)) : undefined;
  if (a.kind !== 'output' || !trap) throw new Error('se esperaba la trampa de la referencia');
  await openExercise(page, id);
  // C no tiene clases: la pestaña lo dice y muestra el programa en C++.
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('C no tiene clases');
  await expect(page.locator('.statement')).toContainText('Contador &r = b;');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('no crean un objeto');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('Los objetos después de cada instrucción');
  await expect(page.locator('.solution table').filter({ hasText: '→ b' }).first()).toBeVisible();
  await expect(page.locator('.stepper').last()).toBeVisible();
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Básico: la pestaña de C muestra el equivalente con una estructura y funciones.
  await openExercise(page, 'cl-trace/1/1');
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement')).toContainText('iniciarRect(&a, 7, 2);');
  await expect(page.locator('.statement .code-note').first()).toBeHidden();
  // Un error: falta this en el constructor; la solución muestra el programa corregido.
  const eid = 'cl-errors/3/1';
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await expect(page.locator('.choice')).toHaveCount(4);
  await expect(page.locator('.statement')).toContainText('El programa debería imprimir estos renglones');
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('El programa corregido');
  await page.locator('.solution [role=tab][data-lang=cpp]').first().click();
  await expect(page.locator('.solution .st-code').first()).toContainText('this->');
});

test('encapsulamiento: la nota de C, la trampa del setter, las opciones en Rust y el atributo privado fuera de la clase', async ({ page }) => {
  // Rastreo normal: la pestaña de C muestra el equivalente con una estructura y la nota de que no hay private.
  const id = 'en-trace/2/1';
  const a = exOf(id).answer;
  const trap = a.kind === 'output' ? a.traps?.find(t => /cualquier valor/.test(t.message)) : undefined;
  if (a.kind !== 'output' || !trap) throw new Error('se esperaba la trampa del setter');
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement')).toContainText('C no tiene private');
  await page.locator('.statement [role=tab][data-lang=cpp]').first().click();
  await expect(page.locator('.statement')).toContainText('private:');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('solo si es válido');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Completar: las opciones siguen a la pestaña (en Rust, self.set_...).
  const lid = 'en-line/2/2';
  const l = exOf(lid).answer;
  if (l.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  const right = l.options.find(o => o.id === l.correct)!;
  await openExercise(page, lid);
  const tabs = page.getByRole('tablist', { name: 'Lenguaje del programa' });
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('mod ');
  const button = page.locator(`button.choice[data-choice="${l.correct}"]`);
  await expect(button).toContainText(right.langLabel!.rs!.replace(/`/g, ''));
  await button.click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Error: el atributo privado fuera de la clase; la pestaña de C lo explica y la solución muestra el corregido.
  const eid = 'en-errors/3/1';
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('no tiene clases ni private');
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('no se puede usar');
  await expect(page.locator('.solution')).toContainText('El programa corregido');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('escribir una clase: sin C, calificada con pruebas que crean objetos, en C++ y en Rust', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'en-write/2/1';
  const ex = exOf(id);
  const a = ex.answer;
  if (a.kind !== 'code' || !a.cls || a.cls.name !== 'Cuenta') throw new Error('se esperaba la clase Cuenta');
  const sol = ex.steps[1].code!;
  await openExercise(page, id);
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  await expect(tabs.getByRole('tab', { name: 'C', exact: true })).toHaveCount(0);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.cpp);
  // Retirar sumando: la primera llamada que regresa otra cosa.
  await ta.fill(sol.cpp.replace('saldo - m', 'saldo + m'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/, { timeout: 20_000 });
  await expect(feedback(page)).toContainText('debe regresar');
  // El atributo público pasa las pruebas, pero no está encapsulado.
  await ta.fill(sol.cpp.replace('private:', 'public:'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/, { timeout: 20_000 });
  await expect(feedback(page)).toContainText('es público');
  await ta.fill(sol.cpp);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(ta).toHaveValue(a.starter.rs!);
  await ta.fill(sol.rs!);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

/** La primera semilla del tipo y nivel cuyo ejercicio cumple la condición. */
const seedWhere = (t: string, d: number, pred: (e: ReturnType<typeof exOf>) => boolean) => {
  for (let s = 1; s < 200; s++) if (pred(exOf(`${t}/${d}/${s}`))) return `${t}/${d}/${s}`;
  throw new Error(`ninguna semilla de ${t}/${d}`);
};

test('herencia: la nota de Rust, la trampa del enlace dinámico, super en Python y el método que se llama a sí mismo', async ({ page }) => {
  const id = seedWhere('he-trace', 4, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /enlace dinámico/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /enlace dinámico/.test(t.message))!;
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('Rust no tiene herencia');
  await page.locator('.statement [role=tab][data-lang=cpp]').first().click();
  await expect(page.locator('.statement')).toContainText(' : public ');
  await expect(page.locator('.statement')).toContainText('override');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('enlace dinámico');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('hereda de');
  await expect(page.locator('.stepper').last()).toBeVisible();
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Completar: la llamada a la versión de la base, escrita en Python con super().
  const lid = seedWhere('he-line', 1, ({ answer: x }) => x.kind === 'choice' && /super\(\)\./.test(x.options.find(o => o.id === x.correct)?.langLabel?.py ?? ''));
  const l = exOf(lid).answer;
  if (l.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, lid);
  await page.getByRole('tablist', { name: 'Lenguaje del programa' }).getByRole('tab', { name: 'Python' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('super().__init__(');
  const button = page.locator(`button.choice[data-choice="${l.correct}"]`);
  await expect(button).toContainText(l.options.find(o => o.id === l.correct)!.langLabel!.py!.replace(/`/g, ''));
  await button.click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Error: el método redefinido se llama a sí mismo; la solución lo explica y muestra el corregido.
  const eid = seedWhere('he-errors', 3, ({ answer: x }) => x.kind === 'choice' && /a sí mismo/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('sin fin');
  await expect(page.locator('.solution')).toContainText('El programa corregido');
});

test('polimorfismo: el arreglo de la base, la versión de cada llamada y pv-cpp solo en C++', async ({ page }) => {
  const id = seedWhere('pv-trace', 3, e => e.answer.kind === 'output' && /\[\] \w+ = \{/.test(e.code?.java ?? ''));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /enlace dinámico/.test(t.message))!;
  await openExercise(page, id);
  await page.getByRole('tablist', { name: 'Lenguaje del programa' }).getByRole('tab', { name: 'Java' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('[] ');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('clase con que se declaró');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // ¿Qué versión se ejecuta? La solución trae la tabla de las llamadas.
  const vid = seedWhere('pv-version', 2, () => true);
  const v = exOf(vid).answer;
  if (v.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, vid);
  await page.locator(`.choice[data-choice="${v.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('con la clase de la versión que se ejecuta');
  // pv-cpp: la pestaña de Java explica por qué es de C++; la copia que pierde la parte de la hija.
  const cid = seedWhere('pv-cpp', 2, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /por valor/.test(t.message)));
  const c = exOf(cid).answer;
  if (c.kind !== 'output') throw new Error('se esperaba la salida');
  await openExercise(page, cid);
  await page.locator('.statement [role=tab][data-lang=java]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('Este ejercicio es de C++');
  await page.locator('.statement [role=tab][data-lang=cpp]').first().click();
  await expect(page.locator('.statement')).toContainText('Copia(');
  await page.locator('textarea.output-field').fill(c.traps!.find(t => /por valor/.test(t.message))!.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('por valor');
});

test('escribir una clase hija: sin C ni Rust, la base sin virtual, el método que se llama a sí mismo y la solución', async ({ page }) => {
  test.setTimeout(90_000);
  const id = seedWhere('pv-write', 3, e => e.answer.kind === 'code' && e.answer.cls?.name === 'Becario');
  const ex = exOf(id);
  const a = ex.answer;
  if (a.kind !== 'code' || !a.cls?.base) throw new Error('se esperaba una clase hija');
  const sol = ex.steps[2].code!;
  await openExercise(page, id);
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  await expect(tabs.getByRole('tab')).toHaveText(['C++', 'Java', 'Python']);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.cpp);
  // Sin virtual en la base, con un apuntador a Empleado se usaría la versión de Empleado.
  await ta.fill(sol.cpp.replace('virtual void trabaja', 'void trabaja').replace(' override', ''));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/error/, { timeout: 20_000 });
  await expect(feedback(page)).toContainText(/debe ser .?virtual/);
  // El método redefinido que se llama a sí mismo en lugar de a la versión de la base.
  await ta.fill(sol.cpp.replace('Empleado::trabaja(h);', 'trabaja(h);'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/, { timeout: 20_000 });
  await expect(feedback(page)).toContainText('Empleado::trabaja');
  await tabs.getByRole('tab', { name: 'Java' }).click();
  await expect(ta).toHaveValue(a.starter.java!);
  await ta.fill(sol.java!);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await ta.fill(sol.py!);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/, { timeout: 20_000 });
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('la tabla de la memoria cabe en un teléfono: un apuntador por renglón', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const id = 'dm-state/4/1';
  await openExercise(page, id);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const box = page.locator('.solution .st-table').filter({ has: page.locator('table.wrap') }).first();
  await expect(box).toBeVisible();
  // Una celda con tres apuntadores: tres renglones.
  await expect(box.locator('td:not(.c0)').filter({ has: page.locator('p') }).last().locator('p')).toHaveCount(3);
  const fits = await box.evaluate(el => el.scrollWidth <= el.clientWidth + 1);
  expect(fits).toBe(true);
});
