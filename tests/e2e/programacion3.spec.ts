// Programación 3, Unidad 1 (0.74.0): clases abstractas e interfaces. La página de la materia, el rastreo con la
// interfaz en Rust (trait, &dyn) y la trampa de la variable que no cambia de objeto, de qué clases hay objetos (con
// la tabla de la solución y la nota de Rust) y el error de crear un objeto de la interfaz, con el corregido.
// Unidad 2 (0.75.0): excepciones. El rastreo con finally y throw; (la trampa del finally, la nota de Rust, el paso a paso
// con su nota de la excepción que se atrapa), qué catch la atrapa (el texto de la opción en Python) y la excepción que
// nadie atrapa.
// Unidad 3 (0.76.0): genéricos. El rastreo con template / compareTo / PartialOrd y la trampa de «solo int», qué tipo toma T
// (la opción «No compila» con el programa de la solución) y cuántas versiones genera C++.
// Unidad 4 (0.77.0): listas. El rastreo en los cuatro lenguajes (y la nota de C) con la trampa de quitar el valor, cómo
// queda la lista (con la tabla de la solución) y el ciclo que se sale de la lista, con el programa corregido.
// Unidad 4, segunda parte (0.78.0): mapas y conjuntos. El rastreo de un conteo en los cuatro lenguajes (y la nota de C)
// con la trampa del orden, cómo queda el mapa y el programa que lee una clave que no está, con el corregido.
// Unidad 6 (0.80.0): complejidad. Contar operaciones (la trampa de tomar n vueltas donde son i, T(n) como polinomio, el
// orden; C sin nota) y el orden de una función recursiva.
// Unidad 7 (0.81.0): tablas hash. El rastreo con doble hash en C (sin nota) con la trampa del sondeo lineal, dónde queda
// una clave con sondeo cuadrático (la trampa de la casilla de origen) y el rehash, con las tablas de la solución.
// Unidad 8 (0.82.0): montículos. Construir de abajo hacia arriba en C (sin nota) con la trampa del ciclo al revés y el
// árbol en la solución, sacar la raíz (la trampa del hijo izquierdo) y el peor caso al construir.
// Unidad 9 (0.83.0): grafos. El recorrido en anchura en C (sin nota) con la trampa de marcar al sacar de la cola y el
// grafo sin flechas en la solución, y Dijkstra con la trampa del camino con menos aristas y los pesos dibujados.
// Unidad 10 (0.84.0): ordenamientos avanzados. Radix sort en C (sin nota) con la trampa de colocar de izquierda a derecha
// y la tabla de los grupos por dígito, y el peor caso de quicksort con la trampa del caso promedio.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };
/** La primera semilla del tipo y nivel cuyo ejercicio cumple la condición. */
const seedWhere = (t: string, d: number, pred: (e: ReturnType<typeof exOf>) => boolean) => {
  for (let s = 1; s < 200; s++) if (pred(exOf(`${t}/${d}/${s}`))) return `${t}/${d}/${s}`;
  throw new Error(`ninguna semilla de ${t}/${d}`);
};

test('la página de Programación 3 muestra sus temas', async ({ page }) => {
  await page.goto('/#materia/programacion-3');
  await expect(page.locator('.home-title')).toHaveText('Programación 3', { timeout: 20_000 });
  await expect(page.locator('.topic-card')).toHaveCount(12);
  await expect(page.locator('.topic-card').first()).toContainText('Clases abstractas e interfaces');
  await expect(page.locator('.topic-card').nth(1)).toContainText('Excepciones');
  await expect(page.locator('.topic-card').nth(2)).toContainText('Genéricos y plantillas');
  await expect(page.locator('.topic-card').nth(3)).toContainText('Colecciones: listas');
  await expect(page.locator('.topic-card').nth(4)).toContainText('Colecciones: mapas y conjuntos');
  await expect(page.locator('.topic-card').nth(5)).toContainText('Patrones de diseño');
  await expect(page.locator('.topic-card').nth(6)).toContainText('Patrón observador');
  await expect(page.locator('.topic-card').nth(7)).toContainText('Complejidad de algoritmos');
  await expect(page.locator('.topic-card').nth(8)).toContainText('Tablas hash');
  await expect(page.locator('.topic-card').nth(9)).toContainText('Montículos y colas de prioridad');
  await expect(page.locator('.topic-card').nth(10)).toContainText('Grafos');
  await expect(page.locator('.topic-card').nth(11)).toContainText('Ordenamientos avanzados');
  await expect(page.locator('.subj-badge')).toHaveText('12 temas · 36 tipos');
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

test('excepciones: finally y throw; en el rastreo, la trampa del finally y la nota de Rust', async ({ page }) => {
  const id = seedWhere('ex-trace', 4, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /sin el `finally`/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /sin el `finally`/.test(t.message))!;
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('Result');
  await page.locator('.statement [role=tab][data-lang=java]').first().click();
  await expect(page.locator('.statement')).toContainText('finally');
  await expect(page.locator('.statement')).toContainText('extends RuntimeException');
  await page.locator('.statement [role=tab][data-lang=py]').first().click();
  await expect(page.locator('.statement')).toContainText('raise');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('finally');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('lanza');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('qué catch la atrapa: el texto en Python y la excepción que nadie atrapa', async ({ page }) => {
  const id = seedWhere('ex-catch', 3, ({ answer: x }) => x.kind === 'choice' && /de `procesa`/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const a = exOf(id).answer;
  if (a.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=py]').first().click();
  await page.locator(`.choice[data-choice="${a.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .st-table').first()).toContainText('¿Por qué?');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Nadie la atrapa: la opción «Ninguno» es la correcta.
  const nid = seedWhere('ex-catch', 1, ({ answer: x }) => x.kind === 'choice' && /^Ninguno/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const n = exOf(nid).answer;
  if (n.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, nid);
  await page.locator(`.choice[data-choice="${n.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('terminate called');
});

test('genéricos: template, compareTo y PartialOrd en el rastreo, y la trampa de solo int', async ({ page }) => {
  const id = seedWhere('gn-trace', 2, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /solo trabajara con/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /solo trabajara con/.test(t.message))!;
  await openExercise(page, id);
  await expect(page.locator('.statement')).toContainText('template <typename T>');
  await page.locator('.statement [role=tab][data-lang=java]').first().click();
  await expect(page.locator('.statement')).toContainText('<T extends Comparable<T>>');
  await expect(page.locator('.statement')).toContainText('compareTo');
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement')).toContainText('PartialOrd + Copy');
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('genéricas');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('int');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .st-table').first()).toContainText('Regresa');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('qué tipo toma T (no compila) y cuántas versiones genera C++', async ({ page }) => {
  const id = seedWhere('gn-type', 3, ({ answer: x }) => x.kind === 'choice' && /^No compila/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const a = exOf(id).answer;
  if (a.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, id);
  await page.locator(`.choice[data-choice="${a.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('no compila en C++, Java ni Rust');
  await expect(page.locator('.solution .st-table').first()).toContainText('¿Por qué?');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  const iid = seedWhere('gn-inst', 4, ({ answer: x }) => x.kind === 'choice' && x.options.some(o => /una por cada llamada/.test(o.label)));
  const n = exOf(iid).answer;
  if (n.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, iid);
  const wrong = n.options.find(o => /una por cada llamada/.test(o.label))!;
  await page.locator(`.choice[data-choice="${wrong.id}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await page.locator(`.choice[data-choice="${n.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .st-table').first()).toContainText('¿Versión nueva de mayor?');
});

test('listas: vector, ArrayList, list y Vec en el rastreo, la trampa de quitar el valor y la nota de C', async ({ page }) => {
  const id = seedWhere('li-trace', 2, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /quitara el valor/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /quitara el valor/.test(t.message))!;
  await openExercise(page, id);
  await expect(page.locator('.statement')).toContainText('vector<int> v = {');
  await page.locator('.statement [role=tab][data-lang=java]').first().click();
  await expect(page.locator('.statement')).toContainText('ArrayList<Integer>');
  await page.locator('.statement [role=tab][data-lang=py]').first().click();
  await expect(page.locator('.statement')).toContainText('del v[');
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement')).toContainText('Vec<i32>');
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('C no tiene listas');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('posición');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .st-table').first()).toContainText('Queda');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('cómo queda la lista y el ciclo que se sale de la lista, con el corregido', async ({ page }) => {
  const id = 'li-final/3/2';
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
  await expect(page.locator('.solution .st-table').first()).toContainText('Qué hace');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  const eid = seedWhere('li-errors', 2, ({ answer: x }) => x.kind === 'choice' && /no existe/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('IndexOutOfBoundsException');
  await expect(page.locator('.solution')).toContainText('El programa corregido');
});

test('mapas: map, TreeMap, dict y BTreeMap al contar, la trampa del orden y la nota de C', async ({ page }) => {
  const id = seedWhere('co-trace', 3, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /orden en que se agregaron/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /orden en que se agregaron/.test(t.message))!;
  await openExercise(page, id);
  await expect(page.locator('.statement')).toContainText('map<int, int> cuenta;');
  await page.locator('.statement [role=tab][data-lang=java]').first().click();
  await expect(page.locator('.statement')).toContainText('TreeMap<Integer, Integer>');
  await page.locator('.statement [role=tab][data-lang=py]').first().click();
  await expect(page.locator('.statement')).toContainText('sorted(cuenta.items())');
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement')).toContainText('BTreeMap<i32, i32>');
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('C no tiene mapas');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('menor a la mayor');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .st-table').first()).toContainText('no estaba: queda con 1');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('cómo queda el mapa y la clave que todavía no está, con el corregido', async ({ page }) => {
  const id = 'co-final/2/3';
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
  await expect(page.locator('.solution .st-table').first()).toContainText('Qué hace');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  const eid = seedWhere('co-errors', 2, ({ answer: x }) => x.kind === 'choice' && /todavía no está/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('KeyError');
  await expect(page.locator('.solution')).toContainText('El programa corregido');
});

test('patrones: estrategia y fábrica en los cinco lenguajes, la trampa de cambia y el error de tipos', async ({ page }) => {
  const id = seedWhere('pt-trace', 4, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /no cambiara la estrategia/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /no cambiara la estrategia/.test(t.message))!;
  await openExercise(page, id);
  await expect(page.locator('.statement')).toContainText(' *crea(int tipo, int x)');
  await page.locator('.statement [role=tab][data-lang=java]').first().click();
  await expect(page.locator('.statement')).toContainText('static ');
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement')).toContainText('Box<dyn ');
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('apuntador a función');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('se refiere al otro objeto');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  const eid = seedWhere('pt-errors', 2, ({ answer: x }) => x.kind === 'choice' && /variable es de una clase concreta/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await page.locator('.statement [role=tab][data-lang=py]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('Python no declara tipos');
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('duck typing');
  await expect(page.locator('.solution')).toContainText('El programa corregido');
});

test('complejidad: T(n) con la trampa del ciclo que depende de i, y el orden de una recursiva', async ({ page }) => {
  const id = seedWhere('cx-count', 3, e => e.answer.kind === 'proof' && e.answer.parts[1].spec.kind === 'poly' && !!e.answer.parts[1].spec.traps?.some(t => /no siempre da/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  const [val, T, O] = a.parts;
  if (T.spec.kind !== 'poly' || O.spec.kind !== 'choice') throw new Error('partes inesperadas');
  const trap = T.spec.traps!.find(t => /no siempre da/.test(t.message))!;
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement')).toContainText('int cuenta(int n)');
  await expect(page.locator('.statement .code-note').first()).toBeHidden();
  const set = (key: string, v: string) => page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, x) => {
    mf.focus(); mf.value = x; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  await set(val.key, val.answerTex);
  await set(T.key, trap.value.tex('n'));
  await page.locator(`button.choice[data-part="${O.key}"][data-choice="${O.spec.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('no siempre da');
  await set(T.key, T.spec.target.tex('n'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').first()).toBeVisible();
  await expect(page.locator('.solution')).toContainText('notación O grande');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  const oid = seedWhere('cx-order', 4, e => e.answer.kind === 'choice' && e.answerTex === 'O(2^n)');
  const o = exOf(oid).answer;
  if (o.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, oid);
  await expect(page.locator('.statement')).toContainText('llamadas(n - 1)');
  await page.locator(`.choice[data-choice="${o.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('tablas hash: doble hash con la trampa del sondeo lineal, sondeo cuadrático y rehash', async ({ page }) => {
  const set = (key: string, v: string) => page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, x) => {
    mf.focus(); mf.value = x; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  // Rastreo con doble hash.
  const id = seedWhere('ht-trace', 4, e => e.answer.kind === 'output' && !!e.code?.c?.includes('paso') && !!e.answer.traps?.some(t => /sondeo lineal/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /sondeo lineal/.test(t.message))!;
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement')).toContainText('paso = 1 + x % (m - 1);');
  await expect(page.locator('.statement .code-note').first()).toBeHidden();
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('sondeo lineal');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').first()).toContainText('Paso');
  await expect(page.locator('.solution')).toContainText('doble hash');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Dónde queda una clave con sondeo cuadrático: la trampa de la casilla de origen.
  const pid = seedWhere('ht-place', 3, e => e.answer.kind === 'proof');
  const p = exOf(pid).answer;
  if (p.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  const [cas, rev, cla] = p.parts;
  if (cas.spec.kind !== 'number') throw new Error('parte inesperada');
  const home = cas.spec.traps!.find(t => /casilla de origen/.test(t.message))!;
  await openExercise(page, pid);
  await expect(page.locator('.statement')).toContainText('sondeo cuadrático');
  await set(cas.key, home.value.tex());
  await set(rev.key, rev.answerTex);
  await set(cla.key, cla.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('casilla de origen');
  await set(cas.key, cas.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Rehash.
  const rid = seedWhere('ht-cost', 4, e => e.answer.kind === 'proof');
  const r = exOf(rid).answer;
  if (r.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  await openExercise(page, rid);
  await expect(page.locator('.statement')).toContainText('primer número primo');
  for (const part of r.parts) await set(part.key, part.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table')).toHaveCount(3);
});

test('montículos: construir con la trampa del ciclo al revés, sacar la raíz y el peor caso al construir', async ({ page }) => {
  const set = (key: string, v: string) => page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, x) => {
    mf.focus(); mf.value = x; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  // Construir de abajo hacia arriba.
  const id = seedWhere('pq-trace', 4, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /va hacia la raíz/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /va hacia la raíz/.test(t.message))!;
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement')).toContainText('baja(t, n, i);');
  await expect(page.locator('.statement .code-note').first()).toBeHidden();
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('hacia la raíz');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').first()).toContainText('Baja');
  await expect(page.locator('.solution svg.hp-tree').first()).toBeVisible();
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Sacar la raíz: la trampa de bajar siempre por el hijo izquierdo.
  const pid = seedWhere('pq-place', 3, e => e.answer.kind === 'proof' && e.answer.parts[0].spec.kind === 'number' && !!e.answer.parts[0].spec.traps?.some(t => /izquierdo/.test(t.message)));
  const p = exOf(pid).answer;
  if (p.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  const [raiz, cam, pos] = p.parts;
  if (raiz.spec.kind !== 'number') throw new Error('parte inesperada');
  const left = raiz.spec.traps!.find(t => /izquierdo/.test(t.message))!;
  await openExercise(page, pid);
  await expect(page.locator('.statement')).toContainText('Se saca la raíz');
  await set(raiz.key, left.value.tex());
  await set(cam.key, cam.answerTex);
  await set(pos.key, pos.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('izquierdo');
  await set(raiz.key, raiz.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // El peor caso al construir de abajo hacia arriba, con la trampa de insertar una por una.
  const cid = seedWhere('pq-cost', 3, e => e.answer.kind === 'number' && /de abajo hacia arriba: se baja/.test(e.prompt));
  const c = exOf(cid).answer;
  if (c.kind !== 'number') throw new Error('se esperaba un número');
  const one = c.traps!.find(t => /insertando una por una/.test(t.message))!;
  await openExercise(page, cid);
  await typeAnswer(page, one.value.tex());
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('una por una');
  await typeAnswer(page, c.value.tex());
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').first()).toContainText('Bajan como máximo');
});

test('grafos: BFS con la trampa de marcar al sacar, el grafo sin flechas y Dijkstra con los pesos', async ({ page }) => {
  const set = (key: string, v: string) => page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, x) => {
    mf.focus(); mf.value = x; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  const id = seedWhere('gf-trace', 3, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /al formar/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /al formar/.test(t.message))!;
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement')).toContainText('cola[fin] = w;');
  await expect(page.locator('.statement .code-note').first()).toBeHidden();
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('ningún vértice entra dos veces');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').filter({ hasText: 'Sale de la cola' }).first()).toBeVisible();
  const fig = page.locator('.solution svg.digraph').first();
  await expect(fig).toBeVisible();
  await expect(fig).toHaveAttribute('aria-label', /Grafo no dirigido/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Dijkstra: la trampa del camino con menos aristas.
  const did = seedWhere('gf-search', 4, e => e.answer.kind === 'proof' && e.answer.parts[0].spec.kind === 'number' && !!e.answer.parts[0].spec.traps?.some(t => /menos aristas/.test(t.message)));
  const p = exOf(did).answer;
  if (p.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  const [dist, ...rest] = p.parts;
  if (dist.spec.kind !== 'number') throw new Error('parte inesperada');
  const hop = dist.spec.traps!.find(t => /menos aristas/.test(t.message))!;
  await openExercise(page, did);
  await expect(page.locator('.statement')).toContainText('Dijkstra');
  await set(dist.key, hop.value.tex());
  for (const q of rest) await set(q.key, q.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('sumar los pesos');
  await set(dist.key, dist.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const edges = (exOf(did).prompt.match(/\d+–\d+ \(\d+\)/g) ?? []).length;
  await expect(page.locator('.solution svg.digraph').first().locator('text.dg-w')).toHaveCount(edges);
  await expect(page.locator('.solution table').filter({ hasText: 'Se fija' }).first()).toBeVisible();
});

test('ordenamientos: radix con la trampa de colocar de izquierda a derecha y el peor caso de quicksort', async ({ page }) => {
  const set = (key: string, v: string) => page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, x) => {
    mf.focus(); mf.value = x; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  const id = seedWhere('so-trace', 4, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /de izquierda a derecha/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /de izquierda a derecha/.test(t.message))!;
  await openExercise(page, id);
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement')).toContainText('sal[cuenta[d]] = a[i];');
  await expect(page.locator('.statement .code-note').first()).toBeHidden();
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('es estable');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').filter({ hasText: 'Grupos por dígito' }).first()).toBeVisible();
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Quicksort con un arreglo ya ordenado: la trampa del caso promedio.
  const qid = seedWhere('so-cost', 3, e => e.answer.kind === 'proof' && e.answer.parts[1].spec.kind === 'number' && !!e.answer.parts[1].spec.traps?.some(t => /promedio/.test(t.message)));
  const p = exOf(qid).answer;
  if (p.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  const [comps, ord, calls] = p.parts;
  if (ord.spec.kind !== 'number') throw new Error('parte inesperada');
  const avg = ord.spec.traps!.find(t => /promedio/.test(t.message))!;
  await openExercise(page, qid);
  await expect(page.locator('.statement')).toContainText('a[hi]');
  await set(comps.key, comps.answerTex);
  await set(ord.key, avg.value.tex());
  await set(calls.key, calls.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('no separa nada');
  await set(ord.key, ord.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').filter({ hasText: 'Pivote' }).first()).toBeVisible();
});

test('observador: la lista con un objeto suscrito dos veces, la trampa de no repetir y el cambio con el mismo valor', async ({ page }) => {
  const set = (key: string, v: string) => page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, x) => {
    mf.focus(); mf.value = x; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  const id = seedWhere('ob-trace', 2, e => e.answer.kind === 'output' && !!e.answer.traps?.some(t => /se suscribe dos veces/.test(t.message)));
  const a = exOf(id).answer;
  if (a.kind !== 'output') throw new Error('se esperaba la salida');
  const trap = a.traps!.find(t => /se suscribe dos veces/.test(t.message))!;
  await openExercise(page, id);
  await expect(page.locator('.statement')).toContainText('.push_back(&o);');
  await page.locator('.statement [role=tab][data-lang=rs]').first().click();
  await expect(page.locator('.statement')).toContainText("Vec<&'a dyn ");
  await page.locator('.statement [role=tab][data-lang=c]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('apuntadores a función');
  const field = page.locator('textarea.output-field');
  await field.fill(trap.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('aparece dos veces en la lista');
  await field.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution table').filter({ hasText: 'La lista queda' }).first()).toBeVisible();
  await expect(page.locator('.solution')).toContainText('patrón observador');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Cuántas llamadas: la trampa de contar el cambio con el mismo valor.
  const same = (e: ReturnType<typeof exOf>) => e.answer.kind === 'proof' && e.answer.parts.some(p => p.spec.kind === 'number' && !!p.spec.traps?.some(t => /mismo valor/.test(t.message)));
  const cid = seedWhere('ob-count', 4, same);
  const p = exOf(cid).answer;
  if (p.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  const wrong = p.parts.find(x => x.spec.kind === 'number' && !!x.spec.traps?.some(t => /mismo valor/.test(t.message)))!;
  if (wrong.spec.kind !== 'number') throw new Error('parte inesperada');
  const tv = wrong.spec.traps!.find(t => /mismo valor/.test(t.message))!;
  await openExercise(page, cid);
  await expect(page.locator('.statement')).toContainText(' != ');
  for (const x of p.parts) await set(x.key, x === wrong ? tv.value.tex() : x.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('no avisa a nadie');
  await set(wrong.key, wrong.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // La clase que no implementa la interfaz: no compila, y Python no tiene esa versión.
  const eid = seedWhere('ob-errors', 2, ({ answer: x }) => x.kind === 'choice' && /no implementa/.test(x.options.find(o => o.id === x.correct)?.label ?? ''));
  const e = exOf(eid).answer;
  if (e.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, eid);
  await page.locator('.statement [role=tab][data-lang=py]').first().click();
  await expect(page.locator('.statement .code-note').first()).toContainText('Python no declara tipos');
  await page.locator(`.choice[data-choice="${e.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution')).toContainText('El programa corregido');
});
