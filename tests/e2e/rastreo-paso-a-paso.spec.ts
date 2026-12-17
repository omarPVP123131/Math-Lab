// Rastreo paso a paso (0.49.0): en la solución de los ejercicios de Programación 1 que leen un programa, un
// depurador con la línea que se ejecuta, la pila de llamadas, los arreglos (y barras en los ordenamientos),
// las referencias y la salida; botones para avanzar, retroceder, reproducir y un control deslizante.
import { test, expect, type Page } from '@playwright/test';
import { axe, openExercise } from './helpers';
import { makeExercise } from '../../src/domain/registry';

const exOf = (id: string) => { const [t, d, s] = id.split('/'); return makeExercise(t, Number(d) as 1 | 2 | 3 | 4, Number(s)); };

async function openStepper(page: Page, id: string) {
  await openExercise(page, id);
  await page.getByRole('button', { name: /Solución/ }).click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  const st = page.getByRole('group', { name: 'Rastreo paso a paso' });
  await expect(st).toBeVisible();
  return st;
}

test('ordenamiento: barras, línea actual, comparación y salida final', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'po-sort/2/3';
  const ex = exOf(id);
  const exec = ex.steps.find(s => s.exec)!.exec!;
  const st = await openStepper(page, id);
  await expect(st.locator('.stp-count')).toHaveText(`Paso 1 de ${exec.frames.length}`);
  await expect(st.getByRole('button', { name: 'Retroceder una instrucción' })).toBeDisabled();
  // Al inicio no hay variables: el arreglo (y sus barras) aparece al declararse.
  await expect(st.locator('.stp-bars svg')).toHaveCount(0);
  // Hasta la primera condición que compara dos casillas: se marcan en las barras y en la tabla.
  const k = exec.frames.findIndex(f => f.reads.length >= 2);
  expect(k).toBeGreaterThan(0);
  for (let i = 0; i < k; i++) await st.getByRole('button', { name: 'Avanzar una instrucción' }).click();
  await expect(st.locator('.stp-count')).toHaveText(`Paso ${k + 1} de ${exec.frames.length}`);
  await expect(st.locator('.stp-note')).toContainText('La condición');
  await expect(st.locator('.stp-bars svg[role="img"]')).toHaveCount(1);
  await expect(st.locator('.stp-bars rect.rd')).toHaveCount(2);
  await expect(st.locator('td.rd')).toHaveCount(2);
  await expect(st.locator('pre.stp-code .ln.cur')).toHaveCount(1);
  await expect(st.locator('pre.stp-code .ln.cur')).toContainText('if');
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
  // Atrás regresa un paso.
  await st.getByRole('button', { name: 'Retroceder una instrucción' }).click();
  await expect(st.locator('.stp-count')).toHaveText(`Paso ${k} de ${exec.frames.length}`);
  // Al final: «Fin del programa» y la salida es la respuesta.
  await st.getByRole('button', { name: 'Ir al final del rastreo' }).click();
  await expect(st.locator('.stp-note')).toContainText('Fin del programa');
  const a = ex.answer;
  if (a.kind !== 'output') throw new Error('se esperaba salida');
  expect((await st.locator('.stp-out').textContent())!.replace(/\n+$/, '')).toBe(a.expected);
  await expect(st.getByRole('button', { name: 'Avanzar una instrucción' })).toBeDisabled();
});

test('reproducir avanza solo y se puede pausar; el deslizador salta de paso', async ({ page }) => {
  test.setTimeout(90_000);
  const st = await openStepper(page, 'pl-trace/2/4');
  const play = st.getByRole('button', { name: 'Reproducir' });
  await play.click();
  await expect(st.getByRole('button', { name: 'Pausar' })).toHaveAttribute('aria-pressed', 'true');
  await expect(st.locator('.stp-count')).not.toHaveText(/^Paso 1 de/, { timeout: 5000 });
  await st.getByRole('button', { name: 'Pausar' }).click();
  await expect(st.getByRole('button', { name: 'Reproducir' })).toHaveAttribute('aria-pressed', 'false');
  const slider = st.getByRole('slider', { name: 'Paso del rastreo' });
  await slider.fill('3');
  await expect(st.locator('.stp-count')).toHaveText(/^Paso 4 de/);
});

test('apuntadores: el marco de la función aparece encima de main y sus parámetros señalan a main', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'pp-fn/4/2';
  const exec = exOf(id).steps.find(s => s.exec)!.exec!;
  const st = await openStepper(page, id);
  const k = exec.frames.findIndex(f => f.stack.length === 2 && f.stack[1].vars.some(v => v.kind === 'ref'));
  expect(k).toBeGreaterThan(0);
  await st.getByRole('slider', { name: 'Paso del rastreo' }).fill(String(k));
  const frames = st.locator('.stp-frame');
  await expect(frames).toHaveCount(2);
  await expect(frames.first()).toHaveAttribute('aria-label', /función actual/);
  await expect(frames.first().locator('.stp-ref').first()).toContainText('(main)');
  await expect(frames.last()).toHaveAttribute('aria-label', 'Marco de main');
  // El rastreo sigue el lenguaje elegido en el listado del ejercicio.
  await page.getByRole('tab', { name: 'Python' }).first().click();
  await expect(st.locator('pre.stp-code')).toContainText('def ');
  await expect(st.locator('pre.stp-code .ln.cur')).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, 0));
  await axe(page);
});

test('recursión: una llamada por marco en la pila', async ({ page }) => {
  test.setTimeout(90_000);
  const id = 'pf-rec/1/2';
  const exec = exOf(id).steps.find(s => s.exec)!.exec!;
  const deepest = Math.max(...exec.frames.map(f => f.stack.length));
  expect(deepest).toBeGreaterThan(2);
  const k = exec.frames.findIndex(f => f.stack.length === deepest);
  const st = await openStepper(page, id);
  await st.getByRole('slider', { name: 'Paso del rastreo' }).fill(String(k));
  await expect(st.locator('.stp-frame')).toHaveCount(deepest);
});

test.describe('móvil', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('el rastreo cabe en 390 px', async ({ page }) => {
    test.setTimeout(90_000);
    const st = await openStepper(page, 'pm-trace/4/1');
    await st.getByRole('slider', { name: 'Paso del rastreo' }).fill('12');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(over).toBeLessThanOrEqual(0);
    await axe(page);
  });
});

// Herramientas visuales (0.63.0): diagrama de flujo junto al código, sincronizado con el rastreo, y árbol de llamadas.
test.describe('diagramas del rastreo', () => {
  test('el diagrama de flujo resalta la instrucción y la rama de cada paso', async ({ page }) => {
    test.setTimeout(90_000);
    const id = 'pl-trace/4/1';
    const exec = exOf(id).steps.find(s => s.exec)!.exec!;
    const st = await openStepper(page, id);
    // Lado a lado por omisión: el código y el diagrama a la vez.
    await expect(st.getByRole('button', { name: 'Lado a lado' })).toHaveAttribute('aria-pressed', 'true');
    await expect(st.locator('pre.stp-code')).toBeVisible();
    await expect(st.locator('.stp-flow svg.flowchart')).toBeVisible();
    // Al inicio se resalta Inicio.
    await expect(st.locator('.stp-flow .fc-n.cur')).toHaveCount(1);
    await expect(st.locator('.stp-flow .fc-n.cur')).toHaveAttribute('data-n', '-1');
    // En la primera condición: su símbolo (el hexágono del for) y la rama que se toma.
    const k = exec.frames.findIndex(f => f.kind === 'cond');
    await st.getByRole('slider', { name: 'Paso del rastreo' }).fill(String(k));
    const f = exec.frames[k];
    await expect(st.locator('.stp-flow .fc-n.cur')).toHaveAttribute('data-n', new RegExp(`(^| )${f.fl}( |$)`));
    await expect(st.locator(`.stp-flow .fc-label.cur[data-b="${f.br}"]`)).toHaveCount(1);
    await expect(st.locator('pre.stp-code .ln.cur')).toContainText('for');
    // El símbolo anterior queda marcado como el anterior.
    await st.getByRole('button', { name: 'Avanzar una instrucción' }).click();
    await expect(st.locator('.stp-flow .fc-n.was')).toHaveCount(1);
    // Con otro lenguaje, el diagrama usa sus líneas.
    await page.getByRole('tab', { name: 'Python' }).first().click();
    await expect(st.locator('.stp-flow svg.flowchart')).toContainText('print(');
    await expect(st.locator('.stp-flow .fc-n.cur')).toHaveCount(1);
    await page.evaluate(() => scrollTo(0, 0));
    await axe(page);
  });

  test('recursión: el árbol de llamadas crece, marca la llamada actual y muestra lo que devuelve', async ({ page }) => {
    test.setTimeout(90_000);
    const id = 'pf-rec/2/1';
    const exec = exOf(id).steps.find(s => s.exec)!.exec!;
    const calls = exec.calls!;
    expect(calls.length).toBeGreaterThanOrEqual(2);
    const st = await openStepper(page, id);
    // Con recursión se empieza por el árbol.
    await expect(st.getByRole('tab', { name: 'Árbol de llamadas', exact: true })).toHaveAttribute('aria-selected', 'true');
    const tree = st.locator('.stp-tree svg.ct-svg');
    await expect(tree).toBeVisible();
    await expect(tree.locator('.ct-n.fut')).toHaveCount(calls.length);
    // En la llamada más profunda: todas las llamadas hechas se ven y la actual está marcada.
    const k = exec.frames.findIndex(f => f.cn === calls.length - 1);
    await st.getByRole('slider', { name: 'Paso del rastreo' }).fill(String(k));
    await expect(tree.locator('.ct-n.cur')).toHaveCount(1);
    await expect(tree.locator('.ct-n.cur')).toContainText(calls[calls.length - 1].label);
    await expect(tree.locator('.ct-n.fut')).toHaveCount(0);
    // Al final, todas terminaron y se ve lo que devolvió la primera.
    await st.getByRole('button', { name: 'Ir al final del rastreo' }).click();
    await expect(tree.locator('.ct-n.done')).toHaveCount(calls.length);
    await expect(tree.locator('.ct-e.back .ct-ret').first()).toBeVisible();
    await expect(tree.locator('.ct-e[data-i="0"] .ct-ret')).toContainText(calls[0].ret!);
    // El diagrama de flujo sigue a la función que se ejecuta.
    await st.getByRole('slider', { name: 'Paso del rastreo' }).fill(String(k));
    await st.getByRole('tab', { name: 'Diagrama de flujo', exact: true }).click();
    await expect(st.locator('.stp-flow svg.flowchart')).toBeVisible();
    await expect(st.getByRole('button', { name: calls[0].fn, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(st.locator('.stp-flow .fc-n.cur')).toHaveCount(1);
    // Se puede ver otra función: el botón de main.
    await st.getByRole('button', { name: 'main', exact: true }).click();
    await expect(st.locator('.stp-flow svg.flowchart')).toContainText('Inicio');
    await page.evaluate(() => scrollTo(0, 0));
    await axe(page);
  });

  test('pestañas: una cosa a la vez, con teclado, y la preferencia se guarda', async ({ page }) => {
    test.setTimeout(90_000);
    const st = await openStepper(page, 'pf-rec/2/1');
    await st.getByRole('button', { name: 'Pestañas' }).click();
    const tabs = st.getByRole('tablist', { name: 'Vista del rastreo' });
    await expect(tabs).toBeVisible();
    await expect(tabs.getByRole('tab', { name: 'Código', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(st.locator('pre.stp-code')).toBeVisible();
    await expect(st.locator('.stp-flow')).toBeHidden();
    // Flechas del teclado entre pestañas (no mueven el rastreo).
    await tabs.getByRole('tab', { name: 'Código', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.getByRole('tab', { name: 'Diagrama de flujo', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(st.locator('.stp-flow svg.flowchart')).toBeVisible();
    await expect(st.locator('pre.stp-code')).toBeHidden();
    await expect(st.locator('.stp-count')).toHaveText(/^Paso 1 de/);
    await page.keyboard.press('ArrowRight');
    await expect(st.locator('.stp-tree svg.ct-svg')).toBeVisible();
    await page.evaluate(() => scrollTo(0, 0));
    await axe(page);
    // La preferencia se recuerda en otro ejercicio.
    const st2 = await openStepper(page, 'pl-trace/4/1');
    await expect(st2.getByRole('button', { name: 'Pestañas' })).toHaveAttribute('aria-pressed', 'true');
    await expect(st2.getByRole('tablist', { name: 'Vista del rastreo' })).toBeVisible();
    await st2.getByRole('button', { name: 'Lado a lado' }).click();
    await expect(st2.locator('pre.stp-code')).toBeVisible();
    await expect(st2.locator('.stp-flow svg.flowchart')).toBeVisible();
  });
});

test.describe('móvil: diagramas', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('lado a lado se apila: el diagrama debajo del código, sin desbordar', async ({ page }) => {
    test.setTimeout(90_000);
    const st = await openStepper(page, 'po-sort/2/1');
    await st.getByRole('slider', { name: 'Paso del rastreo' }).fill('20');
    const code = await st.locator('pre.stp-code').boundingBox();
    const diag = await st.locator('.stp-diag').boundingBox();
    expect(code && diag && diag.y >= code.y + code.height - 1).toBeTruthy();
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(over).toBeLessThanOrEqual(0);
    await axe(page);
  });
});
