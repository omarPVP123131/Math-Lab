// Accesibilidad: análisis automático con axe (WCAG 2.2 A y AA) en los estados principales,
// uso completo con teclado y anuncios para lectores de pantalla.
import { test, expect, type Page } from '@playwright/test';
import { axe, checkButton, openExercise, typeAnswer } from './helpers';

async function expectNoViolations(page: Page, state: string) {
  const v = await axe(page);
  expect(v, `${state}: ${JSON.stringify(v, null, 1)}`).toEqual([]);
}

test.describe('axe', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`ejercicio, verificación, teclado y solución (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
      await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
      await openExercise(page, 's-ext/2/1');
      await expectNoViolations(page, 'inicial');
      await typeAnswer(page, '{-5,0}');
      await checkButton(page).click();
      await expectNoViolations(page, 'verificado');
      await page.getByRole('button', { name: /^Teclado/ }).click();
      await expectNoViolations(page, 'teclado abierto');
      await page.getByRole('button', { name: 'Cerrar teclado' }).click();
      await page.getByRole('button', { name: /^Pista/ }).click();
      await page.getByRole('button', { name: /^Solución/ }).click();
      await page.getByRole('button', { name: 'Mostrar todo' }).click();
      await expectNoViolations(page, 'solución completa');
    });
  }

  test('opción múltiple, raíces y diálogos', async ({ page }) => {
    await openExercise(page, 's-comp/3/2');
    await expectNoViolations(page, 'opción múltiple');
    await openExercise(page, 'c-roots/2/11');
    await expectNoViolations(page, 'raíces');
    await page.getByRole('button', { name: 'Ayuda y atajos' }).click();
    await expect(page.locator('dialog.help[open]').first()).toBeVisible();
    await expectNoViolations(page, 'ayuda');
    await page.keyboard.press('Escape');
    await page.locator('.progress-chip').click();
    await expectNoViolations(page, 'progreso');
  });

  test('panel lateral en móvil', async ({ page }, info) => {
    test.skip(info.project.name !== 'movil');
    await openExercise(page, 's-ops/1/5');
    await page.getByRole('button', { name: 'Temas y ejercicios' }).click();
    await expect(page.getByRole('dialog', { name: 'Temas y ejercicios' })).toBeVisible();
    await expectNoViolations(page, 'panel lateral');
  });
});

test.describe('teclado', () => {
  test.skip(({ isMobile }) => isMobile, 'Uso con teclado físico');

  test('el enlace de salto lleva al ejercicio', async ({ page }) => {
    await openExercise(page, 's-ext/1/1');
    // Es el primer elemento de la secuencia de tabulación del documento.
    const first = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, math-field, [tabindex]')]
        .find(el => el.tabIndex >= 0 && !el.closest('[inert], [hidden]'))?.className);
    expect(first).toContain('skip-link');
    await page.locator('.skip-link').focus();
    const skip = page.getByRole('link', { name: 'Saltar al ejercicio' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });

  test('responder, pedir pista y ver la solución solo con el teclado', async ({ page }) => {
    await openExercise(page, 's-ext/2/1');
    await expect(page.locator('math-field')).toBeFocused();
    await page.keyboard.type('{-5,0}');
    await page.keyboard.press('Enter');
    await expect(page.locator('.feedback')).toHaveClass(/correct/);
    await expect(page.locator('.sr-only[role="status"]')).toHaveText(/^Correcto/);

    await page.keyboard.press('Alt+KeyH');
    await expect(page.locator('.sr-only[role="status"]')).toHaveText(/^Pista 1 de \d+:/);

    await page.getByRole('button', { name: /^Solución/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('region', { name: 'Solución paso a paso' })).toBeFocused();
    const next = page.getByRole('button', { name: 'Siguiente paso' });
    while (await next.isVisible()) { await next.focus(); await page.keyboard.press('Enter'); }
    // Al desaparecer los controles, el foco pasa a la respuesta final en lugar de perderse.
    await expect(page.locator('.final')).toBeFocused();
  });

  test('el teclado virtual se maneja con el teclado físico', async ({ page }) => {
    await openExercise(page, 's-ext/1/1');
    await page.keyboard.press('Alt+KeyK');
    const tabs = page.getByRole('tab');
    await expect(tabs.first()).toHaveAccessibleName('Números y operaciones');
    await page.locator('.kb-tab[aria-selected="true"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { selected: true })).toHaveAccessibleName('Números complejos');
    await expect(page.getByRole('tab', { selected: true })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('tab', { selected: true })).toHaveAccessibleName('Números y operaciones');

    await page.getByRole('button', { name: '7', exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect.poll(() => page.locator('math-field').evaluate((mf: HTMLElement & { value: string }) => mf.value)).toBe('77');
  });
});

test.describe('lector de pantalla', () => {
  test('los campos tienen nombres legibles, sin LaTeX ni SSML', async ({ page }) => {
    await openExercise(page, 'c-roots/2/11');
    // El cuadro de texto real es el receptor de teclado de MathLive (ancho cero, dentro del campo).
    await expect(page.getByRole('textbox', { name: 'Módulo común r', exact: true })).toHaveCount(1);
    await expect(page.getByRole('textbox', { name: 'Argumentos theta sub k', exact: true })).toHaveCount(1);
    await typeAnswer(page, 'x^2', 0);
    await expect.poll(() => page.locator('math-field').first().locator('[role=textbox]').getAttribute('aria-label')).not.toMatch(/[<\\]/);
  });

  test('el panel lateral móvil es modal y devuelve el foco al cerrarse', async ({ page }, info) => {
    test.skip(info.project.name !== 'movil');
    await openExercise(page, 's-ops/1/5');
    const menu = page.getByRole('button', { name: 'Temas y ejercicios' });
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toHaveAttribute('aria-controls', 'side');
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    // En pantallas táctiles el foco va al ejercicio actual: el buscador abriría el teclado del sistema.
    await expect(page.locator('.side .type[aria-current="page"]')).toBeFocused();
    await expect(page.locator('main')).toHaveAttribute('inert', '');
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await expect(page.locator('main')).not.toHaveAttribute('inert', '');
  });
});
