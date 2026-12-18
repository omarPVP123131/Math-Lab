// Programación 1 (0.21.0; funciones y recursión desde 0.22.0; estructuras y clases desde 0.26.0; búsqueda y ordenamiento desde 0.27.0; escritura de programas desde 0.28.0; Python desde 0.29.0; Rust desde 0.30.0; funciones con cadenas desde 0.32.0; con matrices desde 0.33.0; con estructuras desde 0.34.0): listados en C, C++, Java y Python con pestañas (la elección se recuerda), salida del
// programa escrita en un área de texto (los espacios del final no cuentan; los saltos de línea sí),
// partes de opción y numéricas, tablas de rastreo en la solución y accesibilidad.
import { test, expect } from '@playwright/test';
import { axe, checkButton, feedback, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3, Number(s)); };
const expected = (id: string) => { const a = exOf(id).answer; if (a.kind !== 'output') throw new Error('se esperaba salida'); return a.expected; };

test('la página de Programación 1 muestra sus diez temas y abre un ejercicio', async ({ page }) => {
  await page.goto('/#materia/programacion');
  await expect(page.locator('.home-title')).toHaveText('Programación 1', { timeout: 20_000 });
  await expect(page.locator('.topic-card')).toHaveCount(10);
  await page.getByRole('list', { name: 'Tipos de ejercicio de Ciclos' }).getByRole('button', { name: /Rastreo de ciclos/ }).click();
  await expect(page).toHaveURL(/#pl-trace\/1\/\d+$/);
  await expect(page.locator('textarea.output-field')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('tablist', { name: 'Lenguaje del programa' })).toBeVisible();
});

test('las pestañas cambian de lenguaje y la elección se recuerda en el siguiente ejercicio', async ({ page }) => {
  await openExercise(page, 'pl-trace/3/5');
  const panel = page.getByRole('tabpanel');
  await expect(page.getByRole('tab', { name: 'C', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toContainText('printf(');
  await page.getByRole('tab', { name: 'Java' }).click();
  await expect(panel).toContainText('System.out.print(');
  await expect(panel).toContainText('public class Main');
  // Flechas del teclado entre pestañas.
  await page.getByRole('tab', { name: 'Java' }).press('ArrowLeft');
  await expect(page.getByRole('tab', { name: 'C++' })).toBeFocused();
  await expect(panel).toContainText('cout <<');
  await page.getByRole('tab', { name: 'C++' }).press('ArrowRight');
  await expect(panel).toContainText('System.out');
  await page.getByRole('button', { name: /Siguiente/ }).click();
  await expect(page.getByRole('tab', { name: 'Java' })).toHaveAttribute('aria-selected', 'true');
  await page.reload();
  await expect(page.getByRole('tabpanel')).toContainText('System.out', { timeout: 20_000 });
});

test('salida: saltos de línea de menos es parcial; la salida exacta, con espacios finales, es correcta', async ({ page }) => {
  const id = 'pl-trace/3/5';
  const want = expected(id);
  expect(want.split('\n').length).toBe(2);
  await openExercise(page, id);
  await expect(page.locator('.kb-toggle')).toHaveCount(0);
  const ta = page.locator('textarea.output-field');
  await ta.fill(want.replace('\n', ' '));
  await ta.press('Control+Enter');
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('salto de línea');
  await ta.fill('1 2 3');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('La línea 1 es la primera que no coincide');
  // Enter agrega una línea (no verifica).
  await ta.fill('');
  await ta.pressSequentially(want.split('\n')[0] + '   ');
  await ta.press('Enter');
  await ta.pressSequentially(want.split('\n')[1]);
  await expect(feedback(page)).toHaveClass(/wrong/);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('valores finales: partes numéricas y la trampa de contar una vuelta de más', async ({ page }) => {
  const id = 'pl-count/2/6';
  const ex = exOf(id);
  if (ex.answer.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  const [cont, i] = ex.answer.parts;
  await openExercise(page, id);
  const set = (key: string, v: string) => page.locator(`math-field[data-key="${key}"]`).evaluate((mf: HTMLElement & { value: string }, x) => {
    mf.focus(); mf.value = x; mf.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  await set(cont.key, String(Number(cont.answerTex) + 1));
  await set(i.key, i.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/partial/);
  await expect(feedback(page)).toContainText('vuelta de más');
  await set(cont.key, cont.answerTex);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('verdadera o falsa por condición y solución con tabla de rastreo accesible', async ({ page }) => {
  const id = 'pc-logic/3/4';
  const a = exOf(id).answer;
  if (a.kind !== 'proof') throw new Error('se esperaba respuesta por partes');
  await openExercise(page, id);
  for (const p of a.parts) if (p.spec.kind === 'choice') await page.locator(`button.choice[data-part="${p.key}"][data-choice="${p.spec.correct}"]`).click();
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await openExercise(page, 'pl-trace/2/8');
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const table = page.locator('.st-table table').first();
  await expect(table).toBeVisible();
  await expect(table.locator('th').first()).toHaveText('#');
  await expect(table.locator('tbody tr').last()).toContainText('falsa');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('completar el ciclo: el encabezado correcto entre errores típicos, escrito en cada lenguaje', async ({ page }) => {
  const id = 'pl-complete/2/9';
  const a = exOf(id).answer;
  if (a.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, id);
  await expect(page.getByRole('tabpanel')).toContainText('for (__________)');
  await page.locator(`button.choice[data-choice="${a.options.find(o => o.id !== a.correct)!.id}"]`).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await page.locator(`button.choice[data-choice="${a.correct}"]`).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Desde 0.36.0, en Python y en Rust las opciones, el listado y la solución se escriben en ese lenguaje.
  const right = page.locator(`button.choice[data-choice="${a.correct}"]`);
  await expect(right).toHaveText('int i = 5; i < 9; i++');
  if (!(await page.locator('.solution').isVisible())) await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const tabs = page.getByRole('tablist').first();
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await expect(page.getByRole('tabpanel').first()).toContainText('__________:');
  await expect(right).toHaveText('for i in range(5, 9)');
  await expect(page.locator('.solution .final')).toContainText('for i in range(5, 9)');
  await expect(page.locator('.solution .st-table').first()).toContainText('range(4, 9)');
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(right).toHaveText('for i in 5..9');
  await expect(page.locator('.solution .st-table').first()).toContainText('4..=8');
  await tabs.getByRole('tab', { name: 'C', exact: true }).click();
  await expect(right).toHaveText('int i = 5; i < 9; i++');
});

test('los ejercicios de expresiones también cambian de lenguaje: programa completo en cada pestaña', async ({ page }) => {
  await openExercise(page, 'pe-eval/2/1');
  const panel = page.getByRole('tabpanel');
  await expect(panel).toContainText('int main(void)');
  await page.getByRole('tab', { name: 'Java' }).click();
  await expect(panel).toContainText('public static void main');
  await page.getByRole('tab', { name: 'C++' }).click();
  await expect(panel).toContainText('#include <iostream>');
});

test('paso por valor: la salida «por referencia» es una trampa explicada', async ({ page }) => {
  const id = 'pf-value/3/4';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  await expect(page.getByRole('tabpanel')).toContainText('void intercambia(int a, int b)');
  const ta = page.locator('textarea.output-field');
  await ta.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('se pasan por valor');
  await ta.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
});

test('recursión: tabla de llamadas accesible en la solución y completar la función', async ({ page }) => {
  test.setTimeout(90_000);
  await openExercise(page, 'pf-rec/4/2');
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const table = page.locator('.st-table table').first();
  await expect(table).toBeVisible();
  await expect(table.locator('th').nth(1)).toHaveText('Llamada');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  const id = 'pf-complete/3/3';
  const a = exOf(id).answer;
  if (a.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, id);
  await expect(page.getByRole('tabpanel')).toContainText('__________');
  await page.locator(`button.choice[data-choice="${a.options.find(o => o.id !== a.correct)!.id}"]`).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await page.locator(`button.choice[data-choice="${a.correct}"]`).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('arreglos: el arreglo copiado es una trampa y el índice fuera de rango se explica', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'pa-param/3/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  const panel = page.getByRole('tabpanel');
  await page.getByRole('tab', { name: 'C', exact: true }).click();
  await expect(panel).toContainText('void intercambia(int a[], int i, int j)');
  await page.getByRole('tab', { name: 'Java' }).click();
  await expect(panel).toContainText('static void intercambia(int[] a, int i, int j)');
  const ta = page.locator('textarea.output-field');
  await ta.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText('si el arreglo se copiara');
  await ta.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  const bid = 'pa-bounds/3/1';
  const b = exOf(bid).answer;
  if (b.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, bid);
  await page.locator(`button.choice[data-choice="${b.correct}"]`).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.st-table table').first()).toContainText('fuera del arreglo');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('matrices: el parámetro lleva las columnas en C y la figura se elige por su condición', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'pm-param/2/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  const panel = page.getByRole('tabpanel');
  await page.getByRole('tab', { name: 'C', exact: true }).click();
  await expect(panel).toContainText('void muestra(int m[][3], int filas, int cols)');
  await page.getByRole('tab', { name: 'Java' }).click();
  await expect(panel).toContainText('static void muestra(int[][] m, int filas, int cols)');
  const ta = page.locator('textarea.output-field');
  await ta.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('si la matriz se copiara');
  await ta.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  const cid = 'pm-cond/3/1';
  const b = exOf(cid).answer;
  if (b.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, cid);
  await expect(page.getByRole('tabpanel')).toContainText('if (__________)');
  await page.locator(`button.choice[data-choice="${b.correct}"]`).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.st-table table').first()).toContainText('Selecciona');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('apuntadores: el mismo paso por referencia en cada lenguaje, la trampa del & olvidado y la tabla de memoria', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'pp-ref/2/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  const panel = page.getByRole('tabpanel');
  await page.getByRole('tab', { name: 'C', exact: true }).click();
  await expect(panel).toContainText('int siguiente(int *x)');
  await expect(panel).toContainText('siguiente(&a)');
  await page.getByRole('tab', { name: 'C++' }).click();
  await expect(panel).toContainText('int siguiente(int &x)');
  await page.getByRole('tab', { name: 'Java' }).click();
  await expect(panel).toContainText('static int siguiente(int[] x)');
  await expect(panel).toContainText('int[] a = {7};');
  const ta = page.locator('textarea.output-field');
  await ta.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('si los parámetros fueran por valor');
  await ta.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await openExercise(page, 'pp-ptr/2/1');
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.st-table table').first()).toContainText('apunta a');
  await expect(page.locator('.st-table table').first()).toContainText('→ a');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('estructuras: la copia en cada lenguaje, la trampa de la copia compartida y la tabla de objetos', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'ps-copy/2/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  const panel = page.getByRole('tabpanel');
  await page.getByRole('tab', { name: 'C', exact: true }).click();
  await expect(panel).toContainText('struct Rect b = a;');
  await page.getByRole('tab', { name: 'C++' }).click();
  await expect(panel).toContainText('Rect b = a;');
  await page.getByRole('tab', { name: 'Java' }).click();
  await expect(panel).toContainText('Rect b = new Rect(a.ancho, a.alto);');
  const ta = page.locator('textarea.output-field');
  await ta.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('compartiera el objeto');
  await ta.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await openExercise(page, 'ps-class/3/1');
  await expect(page.getByRole('tabpanel')).toContainText('transfiere');
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.st-table table').last()).toContainText('→ b');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('ordenamiento: la salida de otro algoritmo es una trampa explicada y completar la inserción con su tabla de opciones', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'po-sort/2/1';
  const a = exOf(id).answer;
  if (a.kind !== 'output' || !a.traps?.length) throw new Error('se esperaba salida con trampa');
  await openExercise(page, id);
  await expect(page.getByRole('tabpanel')).toContainText('a[j] > a[j + 1]');
  const ta = page.locator('textarea.output-field');
  await ta.fill(a.traps[0].expected);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('ordenamiento por');
  await ta.fill(a.expected);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  const cid = 'po-complete/3/2';
  const ch = exOf(cid).answer;
  if (ch.kind !== 'choice') throw new Error('se esperaba opción múltiple');
  await openExercise(page, cid);
  await expect(page.getByRole('tabpanel')).toContainText('while (__________)');
  await page.locator(`button.choice[data-choice="${ch.correct}"]`).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.st-table table').last()).toContainText('se sale del arreglo');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('escritura de programas: el editor con su código inicial por lenguaje, sangría automática y la verificación con pruebas', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'pw-arr/3/3';
  const ex = exOf(id), a = ex.answer;
  if (a.kind !== 'code' || a.fn !== 'invierte') throw new Error('se esperaba la función invierte');
  await openExercise(page, id);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.c);
  await expect(page.locator('.kb-toggle')).toHaveCount(0);
  // Se escribe como un alumno: Enter conserva la sangría (y la aumenta tras «{») y «}» la quita.
  await ta.click();
  await ta.press('Control+End'); await ta.press('ArrowUp'); await ta.press('ArrowUp'); await ta.press('End');
  await ta.pressSequentially('for (int i = 0; i < n; i++) {\nint t = a[i];\na[i] = a[n - 1 - i];\na[n - 1 - i] = t;\n}');
  await expect(ta).toHaveValue(/\n {4}for \(int i = 0; i < n; i\+\+\) \{\n {8}int t = a\[i\];\n[^]*\n {8}a\[n - 1 - i\] = t;\n {4}\}\n\}/);
  await ta.press('Control+Enter');
  await expect(feedback(page)).toHaveClass(/wrong/);
  await expect(feedback(page)).toContainText(/Pasa \d de \d+ pruebas/);
  await ta.fill((await ta.inputValue()).replace('i < n;', 'i < n / 2;'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Cada lenguaje tiene su borrador: Java empieza con su código inicial y C conserva lo escrito.
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  await tabs.getByRole('tab', { name: 'Java' }).click();
  await expect(ta).toHaveValue(a.starter.java!);
  await ta.fill('static void invierte(int[] a, int n) {\n    if (a) { }\n}');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('Revise el código');
  await expect(feedback(page)).toContainText('línea 2');
  await tabs.getByRole('tab', { name: 'C', exact: true }).click();
  await expect(ta).toHaveValue(/i < n \/ 2;/);
  // La solución: el listado sigue el lenguaje elegido y la tabla tiene todas las pruebas.
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .code-view').first()).toContainText('void invierte(int a[], int n)');
  await expect(page.locator('.st-table table').last().locator('tbody tr')).toHaveCount(a.tests.length);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('Python: pestaña en los listados (o la razón de que no haya versión) y funciones escritas en Python', async ({ page }) => {
  test.setTimeout(90_000);
  await openExercise(page, 'pl-trace/3/5');
  const panel = page.getByRole('tabpanel');
  await page.getByRole('tab', { name: 'Python' }).click();
  await expect(panel).toContainText('while n != 1:');
  await expect(panel).toContainText('n //= 2');
  await expect(panel).not.toContainText('printf');
  // Un ejercicio sin versión en Python lo explica y muestra el programa en C.
  await openExercise(page, 'pe-eval/3/1');
  await expect(page.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.code-note')).toContainText('no tiene versión en Python');
  await expect(page.getByRole('tabpanel')).toContainText('int main(void)');
  // Escritura en Python: el código inicial es def, Enter sangra después de «:» y se verifica con las pruebas.
  const id = 'pw-arr/3/3';
  const a = exOf(id).answer;
  if (a.kind !== 'code') throw new Error('se esperaba código');
  await openExercise(page, id);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.py!);
  await ta.click();
  await ta.fill('def invierte(a, n):');
  await ta.press('Control+End');
  await ta.pressSequentially('\nfor i in range(n // 2):\na[i], a[n - 1 - i] = a[n - 1 - i], a[i]');
  await expect(ta).toHaveValue(/\n {4}for i in range\(n \/\/ 2\):\n {8}a\[i\], a\[n - 1 - i\] = a\[n - 1 - i\], a\[i\]$/);
  await ta.press('Control+Enter');
  await expect(feedback(page)).toHaveClass(/correct/);
  await ta.fill('def invierte(a, n):\n    for i in range(n):\n        a[i] = a[i] / 2');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('//');
  await expect(feedback(page)).toContainText('línea 3');
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .code-view').first()).toContainText('def invierte(a, n):');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('Rust: pestaña en los listados (o la razón de que no haya versión) y funciones escritas en Rust', async ({ page }) => {
  test.setTimeout(90_000);
  await openExercise(page, 'pl-trace/3/5');
  const panel = page.getByRole('tabpanel');
  await page.getByRole('tab', { name: 'Rust' }).click();
  await expect(panel).toContainText('let mut pasos = 0;');
  await expect(panel).toContainText('print!("{} ", n);');
  await expect(panel).not.toContainText('printf');
  // Un ejercicio sin versión en Rust (el verificador de préstamos no lo permitiría) lo explica y muestra el programa en C.
  await openExercise(page, 'pp-alias/3/1');
  await expect(page.getByRole('tab', { name: 'Rust' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.code-note')).toContainText('no tiene versión en Rust');
  await expect(page.getByRole('tabpanel')).toContainText('printf');
  // Escritura en Rust: el código inicial es la firma con &mut [i32], Enter sangra después de «{» y se verifica con las pruebas.
  const id = 'pw-arr/3/3';
  const a = exOf(id).answer;
  if (a.kind !== 'code') throw new Error('se esperaba código');
  await openExercise(page, id);
  const ta = page.locator('textarea.code-input');
  await expect(ta).toHaveValue(a.starter.rs!);
  await ta.fill('fn invierte(a: &mut [i32], n: i32) {\n    let mut i = 0;\n    let mut j = n - 1;\n    while i < j {\n        a.swap(i as usize, j as usize);\n        i += 1;\n        j -= 1;\n    }\n}');
  await ta.press('Control+Enter');
  await expect(feedback(page)).toHaveClass(/correct/);
  await ta.fill('fn invierte(a: &mut [i32], n: i32) {\n    let i = 0;\n    i += 1;\n}');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('let mut i');
  await expect(feedback(page)).toContainText('línea 3');
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .code-view').first()).toContainText('fn invierte(a: &mut [i32], n: i32) {');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('funciones con cadenas: la firma de cada lenguaje, la cadena entre comillas en las pruebas y los errores propios de cada uno', async ({ page }) => {
  test.setTimeout(120_000);
  const id = 'pw-str/3/6';
  const ex = exOf(id), a = ex.answer;
  if (a.kind !== 'code' || a.fn !== 'esPalindromo') throw new Error('se esperaba la función esPalindromo');
  await openExercise(page, id);
  await expect(page.locator('ul.given')).toContainText('esPalindromo("rotor")');
  const ta = page.locator('textarea.code-input');
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  // C: char s[] con string.h en el código inicial, y un ciclo hasta el '\0'.
  await expect(ta).toHaveValue(a.starter.c);
  expect(a.starter.c).toContain('#include <string.h>');
  expect(a.starter.c).toContain('int esPalindromo(char s[])');
  await ta.fill("#include <string.h>\n\nint esPalindromo(char s[]) {\n    int n = 0;\n    while (s[n] != '\\0') n++;\n    for (int i = 0; i < n / 2; i++) {\n        if (s[i] != s[n - 1 - i]) return 0;\n    }\n    return 1;\n}");
  await ta.press('Control+Enter');
  await expect(feedback(page)).toHaveClass(/correct/);
  // Java: s[i] no compila; con charAt sí.
  await tabs.getByRole('tab', { name: 'Java' }).click();
  await expect(ta).toHaveValue(/static int esPalindromo\(String s\)/);
  await ta.fill('static int esPalindromo(String s) {\n    return s[0] == s[s.length() - 1] ? 1 : 0;\n}');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('charAt');
  await ta.fill('static int esPalindromo(String s) {\n    int j = s.length() - 1;\n    for (int i = 0; i < j; i++) {\n        if (s.charAt(i) != s.charAt(j)) return 0;\n        j--;\n    }\n    return 1;\n}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Python: las rebanadas no se admiten; recorrer con índices, sí.
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await expect(ta).toHaveValue(a.starter.py!);
  await ta.fill('def esPalindromo(s):\n    return 1 if s == s[::-1] else 0');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('rebanadas');
  await ta.fill('def esPalindromo(s):\n    for i in range(len(s) // 2):\n        if s[i] != s[len(s) - 1 - i]:\n            return 0\n    return 1');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Rust: &str en la firma; un u8 no se compara con un char.
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(ta).toHaveValue(/fn esPalindromo\(s: &str\) -> i32/);
  await ta.fill("fn esPalindromo(s: &str) -> i32 {\n    let b = s.as_bytes();\n    if b.len() > 0 && b[0] == 'x' { return 0; }\n    1\n}");
  await checkButton(page).click();
  await expect(feedback(page)).toContainText("b'a'");
  await ta.fill('fn esPalindromo(s: &str) -> i32 {\n    let b = s.as_bytes();\n    let n = b.len();\n    for i in 0..n / 2 {\n        if b[i] != b[n - 1 - i] { return 0; }\n    }\n    1\n}');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // La solución: el listado en Rust recibe &str y la tabla muestra las llamadas con la cadena entre comillas.
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .code-view').first()).toContainText('fn esPalindromo(s: &str) -> i32 {');
  const rows = page.locator('.st-table table').last().locator('tbody tr');
  await expect(rows).toHaveCount(a.tests.length);
  await expect(rows.first()).toContainText('esPalindromo("rotor")');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('funciones con matrices: las columnas en la firma, la matriz que queda renglón por renglón y los errores de cada lenguaje', async ({ page }) => {
  test.setTimeout(120_000);
  const id = 'pw-mat/3/5';
  const a = exOf(id).answer;
  if (a.kind !== 'code' || a.fn !== 'multiplica') throw new Error('se esperaba la función multiplica');
  await openExercise(page, id);
  await expect(page.locator('ul.given')).toContainText('int m[][4]');
  await expect(page.locator('ul.given')).toContainText('multiplica({{2, 6, 0, 5}, {7, 4, 9, 2}}, 2, 4, 5)');
  const ta = page.locator('textarea.code-input');
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  // C: el número de columnas va en la firma; un índice de más se sale de la matriz.
  await expect(ta).toHaveValue(a.starter.c);
  expect(a.starter.c).toContain('void multiplica(int m[][4], int f, int c, int x)');
  await ta.fill('void multiplica(int m[][4], int f, int c, int x) {\n    for (int i = 0; i < f; i++)\n        for (int j = 0; j <= c; j++)\n            m[i][j] *= x;\n}');
  await ta.press('Control+Enter');
  await expect(feedback(page)).toContainText('se sale de la matriz');
  await ta.fill((await ta.inputValue()).replace('j <= c', 'j < c'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Java: m.length no se admite (se usan los parámetros).
  await tabs.getByRole('tab', { name: 'Java' }).click();
  await expect(ta).toHaveValue(/static void multiplica\(int\[\]\[\] m, int f, int c, int x\)/);
  await ta.fill('static void multiplica(int[][] m, int f, int c, int x) {\n    for (int i = 0; i < m.length; i++)\n        for (int j = 0; j < c; j++)\n            m[i][j] *= x;\n}');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('usa el parámetro de los renglones');
  // Python: una lista de listas con índices; si no la modifica, se ve cómo debía quedar.
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await expect(ta).toHaveValue(a.starter.py!);
  await ta.fill('def multiplica(m, f, c, x):\n    for i in range(f):\n        for j in range(c):\n            y = m[i][j] * x');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('la matriz debe quedar `{{10, 30, 0, 25}, {35, 20, 45, 10}}`'.replace(/`/g, ''));
  await ta.fill('def multiplica(m, f, c, x):\n    for i in range(f):\n        for j in range(c):\n            m[i][j] *= x');
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Rust: sin &mut no se puede modificar.
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(ta).toHaveValue(/fn multiplica\(m: &mut \[\[i32; 4\]\], f: i32, c: i32, x: i32\)/);
  await ta.fill('fn multiplica(m: &[[i32; 4]], f: i32, c: i32, x: i32) {\n    for i in 0..f as usize {\n        for j in 0..c as usize {\n            m[i][j] *= x;\n        }\n    }\n}');
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('&mut [[i32; 4]]');
  await ta.fill((await ta.inputValue()).replace('m: &[[', 'm: &mut [['));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // La solución: la tabla dice cómo queda la matriz en cada prueba.
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .code-view').first()).toContainText('fn multiplica(m: &mut [[i32; 4]], f: i32, c: i32, x: i32) {');
  const rows = page.locator('.st-table table').last().locator('tbody tr');
  await expect(rows).toHaveCount(a.tests.length);
  await expect(rows.first()).toContainText('deja la matriz en {{10, 30, 0, 25}, {35, 20, 45, 10}}');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('funciones con estructuras: la definición en el código inicial, el arreglo que queda y los errores de cada lenguaje', async ({ page }) => {
  test.setTimeout(120_000);
  const id = 'pw-st/4/14';
  const a = exOf(id).answer;
  if (a.kind !== 'code' || a.fn !== 'ordena') throw new Error('se esperaba la función ordena');
  const cond = 'g[j].nota < g[j + 1].nota || (g[j].nota == g[j + 1].nota && g[j].id > g[j + 1].id)';
  await openExercise(page, id);
  await expect(page.locator('ul.given')).toContainText('struct Alumno g[]');
  await expect(page.locator('ul.given')).toContainText('ordena({{24, 90}, {6, 44}, {13, 71}, {2, 88}}, 4)');
  const ta = page.locator('textarea.code-input');
  const tabs = page.getByRole('tablist', { name: 'Lenguaje de tu código' });
  // C: la estructura ya está definida; un elemento del arreglo no es un apuntador (g[i].nota, no g[i]->nota).
  await expect(ta).toHaveValue(a.starter.c);
  expect(a.starter.c).toContain('struct Alumno {\n    int id;\n    int nota;\n};');
  const body = (t: string) => `    for (int i = 0; i < n - 1; i++)\n        for (int j = 0; j < n - 1 - i; j++)\n            if (${cond}) {\n                ${t}\n            }\n}`;
  await ta.fill(a.starter.c.replace(/void ordena[\s\S]*$/, `void ordena(struct Alumno g[], int n) {\n${body('struct Alumno t = g[j]; g[j] = g[j + 1]; g[j + 1] = t;').replace('g[j].nota <', 'g[j]->nota <')}`));
  await ta.press('Control+Enter');
  await expect(feedback(page)).toContainText('no un apuntador: el campo se lee con g[j].nota');
  await ta.fill((await ta.inputValue()).replace('g[j]->nota', 'g[j].nota'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Java: t = g[j] no copia el objeto; copiar campo por campo sobre g[j] cambia también t.
  await tabs.getByRole('tab', { name: 'Java' }).click();
  await expect(ta).toHaveValue(a.starter.java!);
  const jbody = (t: string) => `static void ordena(Alumno[] g, int n) {\n${body(t)}`;
  await ta.fill(a.starter.java!.replace(/static void ordena[\s\S]*$/, jbody('Alumno t = g[j]; g[j].id = g[j + 1].id; g[j].nota = g[j + 1].nota; g[j + 1].id = t.id; g[j + 1].nota = t.nota;')));
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('no copia la estructura');
  await ta.fill(a.starter.java!.replace(/static void ordena[\s\S]*$/, jbody('Alumno t = g[j]; g[j] = g[j + 1]; g[j + 1] = t;')));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Python: intercambio con tuplas.
  await tabs.getByRole('tab', { name: 'Python' }).click();
  await expect(ta).toHaveValue(a.starter.py!);
  await ta.fill(`${a.starter.py!.replace(/def ordena[\s\S]*$/, '')}def ordena(g, n):\n    for i in range(n - 1):\n        for j in range(n - 1 - i):\n            if ${cond.replace('||', 'or').replace('&&', 'and')}:\n                g[j], g[j + 1] = g[j + 1], g[j]\n`);
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // Rust: sin &mut el arreglo es de solo lectura; con &mut, g.swap.
  await tabs.getByRole('tab', { name: 'Rust' }).click();
  await expect(ta).toHaveValue(a.starter.rs!);
  const rs = `${a.starter.rs!.replace(/fn ordena[\s\S]*$/, '')}fn ordena(g: &[Alumno], n: i32) {\n    let n = n as usize;\n    for i in 0..n - 1 {\n        for j in 0..n - 1 - i {\n            if ${cond} {\n                g.swap(j, j + 1);\n            }\n        }\n    }\n}\n`;
  await ta.fill(rs);
  await checkButton(page).click();
  await expect(feedback(page)).toContainText('&mut [Alumno]');
  await ta.fill(rs.replace('g: &[Alumno]', 'g: &mut [Alumno]'));
  await checkButton(page).click();
  await expect(feedback(page)).toHaveClass(/correct/);
  // La solución: en Java se intercambian las referencias, y la tabla dice cómo queda el arreglo.
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('.solution .code-view').first()).toContainText('fn ordena(g: &mut [Alumno], n: i32) {');
  const rows = page.locator('.st-table table').last().locator('tbody tr');
  await expect(rows).toHaveCount(a.tests.length);
  await expect(rows.first()).toContainText('deja el arreglo en {{id = 24, nota = 90}, {id = 2, nota = 88}');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});
