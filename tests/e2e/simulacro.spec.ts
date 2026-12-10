// Simulacro de examen: configuración, examen con reloj (sin pistas ni soluciones), respuestas que
// sobreviven a una recarga, entrega con confirmación, calificación, revisión, tiempo agotado,
// versión para imprimir y accesibilidad.
import { test, expect, type Page } from '@playwright/test';
import { axe } from './helpers';
import { encodeExam, planExam, type ExamConfig } from '../../src/domain/exam';
import { makeExercise } from '../../src/domain/registry';

/** Simulacro de Programación con preguntas de salida de programas (Apuntadores): sus respuestas se calculan aquí. */
const PTR: ExamConfig = { area: 'programming', topics: ['pointers'], n: 2, level: 2, minutes: 30, seed: 7 };
const expected = (c: ExamConfig) => planExam(c).map(it => {
  const a = makeExercise(it.type, it.difficulty, it.seed).answer;
  if (a.kind !== 'output') throw new Error(`se esperaba una pregunta de salida: ${it.type}`);
  return a.expected;
});

const start = async (page: Page, c: ExamConfig) => {
  await page.goto(`/#simulacro/${encodeExam(c)}`);
  await page.getByRole('button', { name: 'Empezar', exact: true }).click({ timeout: 20_000 });
  await expect(page.locator('.exam-run')).toBeVisible();
};
/** Título de la página del simulacro (el del inicio sigue en el documento, oculto). */
const title = (page: Page) => page.locator('.exam-page .home-title');
const output = (page: Page) => page.locator('.exam-q textarea.output-field');

test('desde el inicio se configura un simulacro y se ven sus instrucciones', async ({ page }) => {
  await page.goto('/');
  await page.locator('.exam-cta').getByRole('link', { name: 'Preparar un simulacro' }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/#simulacro$/);
  await expect(title(page)).toHaveText('Simulacro de examen');
  await page.getByRole('radio', { name: 'Cálculo' }).check();
  const topics = page.locator('.exam-topics input[type=checkbox]');
  await expect(topics).toHaveCount(5);
  await page.getByRole('button', { name: 'Ninguno' }).click();
  await expect(page.getByRole('button', { name: /Empezar el simulacro/ })).toBeDisabled();
  await expect(page.locator('.exam-summary')).toHaveText('Elija al menos un tema.');
  await page.getByRole('checkbox', { name: /Dominio y límites/ }).check();
  await page.getByRole('checkbox', { name: /Reglas de derivación/ }).check();
  await page.getByLabel('Preguntas').selectOption('5');
  await expect(page.locator('#exam-min')).toHaveValue('30');
  await page.getByLabel('Nivel').selectOption('4');
  await expect(page.locator('.exam-summary')).toContainText('5 preguntas de 2 temas de Cálculo, nivel difícil, en 30 min');
  await axe(page);
  await page.getByRole('button', { name: /Empezar el simulacro/ }).click();
  await expect(page).toHaveURL(/#simulacro\/calculo\?temas=limits,derivatives&n=5&nivel=dificil&min=30&semilla=\d+$/);
  await expect(title(page)).toHaveText('Simulacro de Cálculo');
  await expect(page.locator('.exam-facts')).toContainText('Dominio y límites');
  await expect(page.getByText('No hay pistas ni soluciones hasta entregar el examen.')).toBeVisible();
  await axe(page);
});

test('el examen no tiene pistas ni soluciones, guarda las respuestas y las conserva al recargar', async ({ page }) => {
  const [a1] = expected(PTR);
  await start(page, PTR);
  await expect(page.getByRole('navigation', { name: 'Preguntas del examen' }).getByRole('button')).toHaveCount(2);
  await expect(page.getByRole('timer')).toHaveText(/^(30:00|29:5\d)$/);
  await expect(page.getByRole('button', { name: /Pista/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Solución|Ver solución/ })).toHaveCount(0);
  // Alt+N (ejercicio nuevo) no saca del examen.
  await page.keyboard.press('Alt+KeyN');
  await expect(page.locator('.exam-run')).toBeVisible();
  await output(page).fill(a1);
  await expect(page.locator('.exq-saved')).toHaveText('Respuesta guardada');
  await expect(page.locator('.exn').first()).toHaveClass(/done/);
  await page.getByRole('button', { name: 'Marcar para revisar' }).click();
  await page.getByRole('button', { name: /Siguiente/ }).click();
  await expect(page.locator('#exq-title')).toHaveText('Pregunta 2 de 2');
  await axe(page);
  await page.reload();
  await expect(page.locator('.exam-run')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#exq-title')).toHaveText('Pregunta 2 de 2');
  await expect(page.locator('.exn').first()).toHaveClass(/flagged/);
  await page.locator('.exn').first().click();
  await expect(output(page)).toHaveValue(a1);
  // El inicio ofrece continuarlo.
  await page.goto('/#inicio');
  await expect(page.locator('.exam-cta:has(#exam-cta-t)')).toContainText('Simulacro en curso');
  await expect(page.locator('.exam-cta:has(#exam-cta-t)')).toContainText('1 de 2 respondidas');
});

test('al entregar se confirma, se califica y se revisa cada pregunta', async ({ page }) => {
  const [a1] = expected(PTR);
  await start(page, PTR);
  await output(page).fill(a1);
  await page.getByRole('button', { name: 'Entregar', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '¿Entregar el examen?' });
  await expect(dialog).toContainText('Sin responder: 2');
  await dialog.getByRole('button', { name: 'Volver al examen' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Entregar', exact: true }).click();
  await dialog.getByRole('button', { name: 'Entregar', exact: true }).click();
  await expect(title(page)).toHaveText('Resultado del simulacro');
  await expect(page.locator('.exs-num')).toHaveText('5');
  await expect(page.locator('.exs-verdict')).toHaveText('No aprobado');
  await expect(page.locator('.exs-counts')).toContainText('Correcta: 1');
  await expect(page.locator('.exs-counts')).toContainText('Sin responder: 1');
  await expect(page.locator('.exr')).toHaveCount(2);
  await expect(page.locator('.exr').nth(0).locator('.exr-badge')).toHaveText('Correcta');
  await expect(page.locator('.exr').nth(1).locator('.exr-none')).toHaveText('Sin respuesta.');
  await page.locator('.exr').nth(1).getByText('Solución paso a paso').click();
  await expect(page.locator('.exr').nth(1).locator('.step').first()).toBeVisible();
  await axe(page);
  // Queda en el historial de la página de configuración.
  await page.goto('/#simulacro');
  await expect(page.locator('.exam-history tbody tr')).toHaveCount(1);
  await expect(page.locator('.exam-history td.fail')).toHaveText('5');
});

test('con todas correctas la calificación es 10', async ({ page }) => {
  const answers = expected(PTR);
  await start(page, PTR);
  await output(page).fill(answers[0]);
  await page.getByRole('button', { name: /Siguiente/ }).click();
  await output(page).fill(answers[1]);
  await page.getByRole('button', { name: 'Entregar', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Respondió todas las preguntas.');
  await page.getByRole('dialog').getByRole('button', { name: 'Entregar', exact: true }).click();
  await expect(page.locator('.exs-num')).toHaveText('10');
  await expect(page.locator('.exs-verdict')).toHaveText('Aprobado');
});

test('al acabarse el tiempo se entrega solo', async ({ page }) => {
  await page.clock.install();
  await start(page, PTR);
  await output(page).fill('algo');
  await expect(page.locator('.exq-saved')).toHaveText('Respuesta guardada');
  await page.clock.fastForward('30:01');
  await expect(title(page)).toHaveText('Resultado del simulacro', { timeout: 10_000 });
  await expect(page.locator('.exs-detail')).toContainText('se acabó el tiempo');
  await expect(page.locator('.exr').nth(0).locator('.exr-badge')).toHaveText('Incorrecta');
});

test('la versión para imprimir trae las preguntas y, en hoja aparte, la clave', async ({ page }) => {
  const c: ExamConfig = { area: 'calculus', topics: ['limits', 'derivatives'], n: 4, level: 'mix', minutes: 45, seed: 11 };
  await page.goto(`/#simulacro/imprimir/${encodeExam(c)}`);
  await expect(page.locator('.exp-q')).toHaveCount(4, { timeout: 20_000 });
  await expect(page.locator('.exp-head')).toContainText('Cálculo');
  await expect(page.locator('.exk-list > li')).toHaveCount(4);
  await page.getByLabel('Con las soluciones paso a paso').check();
  await expect(page.locator('.exam-key .solution')).toHaveCount(4);
  await page.getByLabel(/Incluir la clave/).uncheck();
  await expect(page.locator('.exam-key')).toBeHidden();
  await page.getByLabel(/Incluir la clave/).check();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.top')).toBeHidden();
  await expect(page.locator('.exam-toolbar')).toBeHidden();
  await expect(page.locator('.exam-sheet')).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await axe(page);
});

test('en las preguntas de código, el código inicial cuenta como sin responder y lo escrito se conserva', async ({ page }) => {
  await start(page, { area: 'programming', topics: ['writing'], n: 1, level: 2, minutes: 0, seed: 3 });
  const code = page.locator('.exam-q textarea.code-input');
  await expect(code).toBeVisible();
  // Sin límite de tiempo, el reloj cuenta el tiempo transcurrido.
  await expect(page.getByRole('timer')).toHaveText(/^00:0\d$/);
  await code.click();
  await page.keyboard.type(' ');
  await page.keyboard.press('Backspace');
  await page.getByRole('button', { name: 'Entregar', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Sin responder: 1');
  await page.getByRole('dialog').getByRole('button', { name: 'Volver al examen' }).click();
  const written = (await code.inputValue()).replace('{\n    \n', '{\n    // mi intento\n');
  await code.fill(written);
  await expect(page.locator('.exq-saved')).toHaveText('Respuesta guardada');
  await page.reload();
  await expect(page.locator('.exam-q textarea.code-input')).toHaveValue(written, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Entregar', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Respondió todas las preguntas.');
  await page.getByRole('dialog').getByRole('button', { name: 'Entregar', exact: true }).click();
  await expect(page.locator('.exr pre.code')).toContainText('// mi intento');
});

test('una dirección sin semilla recibe una al azar', async ({ page }) => {
  await page.goto('/#simulacro/calculo?n=5');
  await expect(page).toHaveURL(/#simulacro\/calculo\?n=5&nivel=mixto&min=30&semilla=\d+$/, { timeout: 20_000 });
  await expect(title(page)).toHaveText('Simulacro de Cálculo');
});
