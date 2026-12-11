import { expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Abre un ejercicio concreto y espera a que la aplicación esté lista. */
export async function openExercise(page: Page, id: string) {
  await page.goto('/#' + id);
  await expect(page.locator('math-field, .choice, .venn-input, textarea.output-field, textarea.code-input, input.notes-field, input.gi-field, input.token-field').first()).toBeVisible({ timeout: 20_000 });
}

/**
 * Escribe en el campo matemático indicado (por defecto el primero) con el teclado físico,
 * reemplazando su contenido. Se enfoca por programa porque en la emulación táctil un toque
 * abre el teclado propio y no deja el foco de texto en el campo.
 */
export async function typeAnswer(page: Page, text: string, index = 0) {
  const field = page.locator('math-field').nth(index);
  // Recién creado, el campo puede ignorar el foco hasta que MathLive termina de montarlo: se reintenta.
  await expect(async () => {
    await field.evaluate((mf: HTMLElement & { executeCommand(c: string): boolean }) => {
      mf.focus();
      mf.executeCommand('selectAll');
      mf.executeCommand('deleteBackward');
    });
    await expect(field).toBeFocused({ timeout: 300 });
  }).toPass({ timeout: 8_000 });
  await page.keyboard.type(text);
}

export const checkButton = (page: Page) => page.getByRole('button', { name: 'Verificar', exact: true });
export const feedback = (page: Page) => page.locator('.feedback');

/** Análisis de accesibilidad con axe (WCAG 2.2 A y AA). */
export async function axe(page: Page) {
  // Se espera a que terminen las transiciones y animaciones finitas (avisos que aparecen, el teclado
  // que entra deslizándose, pasos que se desvanecen): a mitad de una, el contraste medido no es el real
  // (el texto se compara con lo que queda detrás). Las infinitas, como los indicadores de carga, no cuentan.
  await page.waitForTimeout(300);
  await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.effect?.getComputedTiming().endTime === Infinity));
  // Un desplazamiento suave (p. ej. el que deja el campo activo por encima del teclado al abrirlo) no es
  // una animación de getAnimations(): se espera a que la posición no cambie durante unos fotogramas.
  await page.evaluate(() => new Promise<void>(resolve => {
    let last = scrollY, still = 0;
    const tick = () => { if (scrollY === last) still++; else { still = 0; last = scrollY; } if (still >= 6) resolve(); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }));
  const run = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  let r = await run();
  // Un aviso (p. ej. «disponible sin conexión», que depende del service worker) puede aparecer entre la
  // espera y el análisis y medirse a mitad de su transición. Si solo fallan avisos, se repite el análisis
  // con la transición ya terminada: su contraste real se sigue comprobando.
  // axe puede dar un selector corto («span») que no menciona .toast: se mira el contenedor en la página.
  const inToast = (n: { sel: string; html: string }) => page.evaluate(({ sel, html }) => [...document.querySelectorAll(sel)].some(e => e.outerHTML.startsWith(html.slice(0, 200)) && !!e.closest('.toast')), n).catch(() => false);
  const nodes = r.violations.flatMap(v => v.nodes.map(n => ({ sel: String(n.target[n.target.length - 1]), html: n.html })));
  if (nodes.length && (await Promise.all(nodes.map(inToast))).every(Boolean)) {
    await page.waitForTimeout(400);
    r = await run();
  }
  // Si solo queda contraste de color, puede ser algo que empezó a aparecer durante el análisis (el aviso se
  // monta de forma asíncrona y a veces ya no está al buscarlo): se espera otra vez a que no haya
  // animaciones y se repite. Un contraste insuficiente de verdad sigue fallando en el segundo análisis.
  if (r.violations.length && r.violations.every(v => v.id === 'color-contrast')) {
    await page.waitForTimeout(600);
    await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.effect?.getComputedTiming().endTime === Infinity));
    r = await run();
  }
  return r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 4).map(n => n.target.join(' ') + ' :: ' + n.failureSummary?.split('\n').slice(1, 2).join('')) }));
}
