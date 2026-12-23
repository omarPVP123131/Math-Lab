// Organización por materias: página de inicio, páginas de materia (Geometría analítica, con sus unidades),
// ruta del ejercicio y navegación con el historial del navegador.
import { test, expect } from '@playwright/test';
import { axe, openExercise } from './helpers';

const home = (page: import('@playwright/test').Page) => page.getByRole('heading', { name: 'Elige una materia' });

test('el inicio presenta las ocho materias, sin la lista de todos los temas', async ({ page }) => {
  await page.goto('/');
  await expect(home(page)).toBeVisible({ timeout: 20_000 });
  const picker = page.getByRole('list', { name: 'Materias' });
  await expect(picker.getByRole('link')).toHaveText([/Álgebra superior/, /Cálculo/, /Geometría analítica/, /Introducción a la programación/, /Programación 1/, /Programación 2/, /Programación 3/, /Teoría musical/]);
  await expect(picker.getByRole('link', { name: /Programación 2/ })).toContainText('14 temas');
  await expect(picker.getByRole('link', { name: /Programación 3/ })).toContainText('12 temas');
  await expect(picker).not.toContainText('Próximamente');
  await expect(picker.getByRole('link', { name: /Cálculo/ })).not.toContainText('Próximamente');
  await expect(picker.getByRole('link', { name: /Teoría musical/ })).toContainText('12 temas');
  await expect(picker.getByRole('link', { name: /Introducción a la programación/ })).toContainText('10 temas');
  // Los temas están en la página de cada materia, no en el inicio.
  await expect(page.locator('.topic-card')).toHaveCount(0);
  // Sin ejercicio a la vista: ni panel, ni teclado, ni tipo activo en el panel lateral.
  await expect(page.locator('.exercise-panel')).toBeHidden();
  await expect(page.locator('.type.active')).toHaveCount(0);
  await expect(page).toHaveTitle(/Math Lab/);
});

test('Geometría analítica tiene sus temas y su gráfica', async ({ page }) => {
  await page.goto('/#materia/geometria');
  await expect(page.locator('.home-title')).toHaveText('Geometría analítica', { timeout: 20_000 });
  await expect(page.locator('.subj-badge')).toHaveText('11 temas · 36 tipos');
  await expect(page).toHaveTitle('Geometría analítica · Math Lab');
  // La ruta lleva de vuelta al inicio; desde ahí, otra vez a Geometría.
  await page.getByRole('navigation', { name: 'Ruta' }).getByRole('link', { name: 'Inicio' }).click();
  await expect(home(page)).toBeVisible();
  await page.getByRole('list', { name: 'Materias' }).getByRole('link', { name: /Geometría/ }).click();
  await expect(page).toHaveURL(/#materia\/geometria$/);
  await expect(page.locator('.home-title')).toHaveText('Geometría analítica');
  // Ya no queda ninguna materia «Próximamente».
  await expect(page.locator('.side-soon')).toHaveCount(0);
});

test('una materia desconocida lleva al inicio', async ({ page }) => {
  await page.goto('/#materia/quimica');
  await expect(home(page)).toBeVisible({ timeout: 20_000 });
});

test('la ruta del ejercicio enlaza a su materia y la materia a cada tipo', async ({ page }) => {
  await openExercise(page, 'po-div/2/1');
  const crumbs = page.getByRole('navigation', { name: 'Ruta del ejercicio' });
  await expect(crumbs).toContainText('Polinomios');
  await crumbs.getByRole('link', { name: 'Álgebra superior' }).click();
  await expect(page).toHaveURL(/#materia\/algebra$/);
  await expect(page.locator('.home-title')).toHaveText('Álgebra superior');
  await expect(page.locator('.exercise-panel')).toBeHidden();
  // Cada tema muestra sus tipos; elegir uno abre un ejercicio de ese tipo.
  await page.getByRole('list', { name: 'Tipos de ejercicio de Teorema del binomio' }).getByRole('button').first().click();
  await expect(page).toHaveURL(/#bn-[a-z]+\/2\/\d+$/);
  await expect(page.locator('.exercise-panel')).toBeVisible();
  // Atrás vuelve a la página de la materia, y otra vez atrás, al ejercicio anterior.
  await page.goBack();
  await expect(page.locator('.home-title')).toHaveText('Álgebra superior');
  await page.goBack();
  await expect(page).toHaveURL(/#po-div\/2\/1$/);
  await expect(page.locator('.exercise-panel')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'División de polinomios' })).toBeVisible();
});

test('«Empezar» abre el primer tipo sin resolver del tema y «Continuar» retoma el último', async ({ page }) => {
  await page.goto('/');
  await expect(home(page)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Continuar donde te quedaste')).toHaveCount(0);
  await page.goto('/#materia/algebra');
  await page.locator('.btn.primary[aria-describedby="tc-polynomials"]').click();
  await expect(page).toHaveURL(/#po-div\//);
  await expect(page.locator('math-field').first()).toBeVisible({ timeout: 20_000 });
  // Ver la solución deja el ejercicio en el historial.
  await page.getByRole('button', { name: /^Solución/ }).click();
  await expect(page.locator('.solution-slot')).not.toBeEmpty();
  await page.locator('.brand-link').click();
  await expect(home(page)).toBeVisible();
  const cont = page.getByRole('region', { name: 'Continuar donde te quedaste' });
  await expect(cont).toContainText('División de polinomios');
  await cont.getByRole('button', { name: 'Continuar' }).click();
  await expect(page).toHaveURL(/#po-div\//);
});

test('las pestañas de materia de la barra superior marcan la materia actual', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en pantallas estrechas las materias están en el panel lateral');
  await openExercise(page, 'c-div/2/1');
  const tabs = page.getByRole('navigation', { name: 'Materias' });
  await expect(tabs.getByRole('link', { name: 'Álgebra' })).toHaveAttribute('aria-current', 'true');
  await tabs.getByRole('link', { name: /Cálculo/ }).click();
  await expect(tabs.getByRole('link', { name: /Cálculo/ })).toHaveAttribute('aria-current', 'page');
  await expect(tabs.getByRole('link', { name: 'Álgebra' })).not.toHaveAttribute('aria-current');
});

for (const theme of ['light', 'dark'] as const) {
  for (const [label, url] of [['inicio', '/'], ['materia', '/#materia/algebra'], ['Cálculo', '/#materia/calculo'], ['Geometría analítica', '/#materia/geometria']] as const) {
    test(`sin infracciones de axe en la página de ${label} (tema ${theme === 'light' ? 'claro' : 'oscuro'})`, async ({ page }) => {
      await page.addInitScript(t => localStorage.setItem('math-lab:prefs:v1', JSON.stringify({ theme: t })), theme);
      await page.goto(url);
      await expect(page.locator('.home h2')).toBeVisible({ timeout: 20_000 });
      await page.evaluate(() => scrollTo(0, 0));
      expect(await axe(page)).toEqual([]);
    });
  }
}

test('el panel lateral muestra solo la materia actual, por unidades, y busca en todas', async ({ page }, info) => {
  await openExercise(page, 'mi-name/2/1');
  if (info.project.name === 'movil') await page.locator('.menu-btn').click();
  const side = page.locator('.side');
  // En el cajón, el selector marca la materia; en escritorio se cambia en el encabezado y el panel dice cuál es (0.87.0).
  if (info.project.name === 'movil') await expect(side.getByRole('navigation', { name: 'Materia de la lista' }).locator('a.active')).toHaveText('Música');
  else {
    await expect(side.getByRole('navigation', { name: 'Materia de la lista' })).toBeHidden();
    await expect(side.locator('.side-area:visible')).toHaveText('Teoría musical');
  }
  await expect(side.locator('.side-unit:visible')).toHaveText(['Lectura y ritmo', 'Intervalos, escalas y tonalidades', 'Acordes, armonía y contrapunto', 'Forma y oído']);
  await expect(side.locator('.grp:visible')).toHaveCount(12);
  // La búsqueda incluye las demás materias.
  await side.getByRole('searchbox', { name: 'Buscar tipo de ejercicio' }).fill('derivada por definición');
  await expect(side.locator('.type:visible')).toHaveCount(1);
  await side.getByRole('searchbox', { name: 'Buscar tipo de ejercicio' }).fill('');
  await expect(side.locator('.grp:visible')).toHaveCount(12);
});

test('la página de una materia agrupa sus temas por unidad', async ({ page }) => {
  await page.goto('/#materia/teoria-musical');
  await expect(page.locator('.home-title')).toHaveText('Teoría musical', { timeout: 20_000 });
  await expect(page.locator('.unit-title')).toHaveText(['Lectura y ritmo', 'Intervalos, escalas y tonalidades', 'Acordes, armonía y contrapunto', 'Forma y oído']);
  await expect(page.locator('.topic-card')).toHaveCount(12);
  await axe(page);
});

test('lo que confundía (0.87.0): herramientas con nombre, símbolos que caben y los temas antes del simulacro', async ({ page }, info) => {
  // Herramientas del ejercicio: cada una dice qué es, sin depender de la descripción emergente.
  await openExercise(page, 'ml-name/2/1');
  const tools = page.locator('.ex-tools');
  for (const [name, label] of [['Notación y abreviaturas', 'Notación'], ['Formulario del tema', 'Fórmulas'], ['Calculadora', 'Calculadora']]) {
    await expect(tools.getByRole('button', { name, exact: true })).toContainText(label);
  }
  await expect(tools.getByRole('button', { name: /^Compartir este ejercicio/ })).toContainText('Compartir');
  await expect(tools.getByRole('group', { name: 'Nombres de las notas' })).toContainText('Notas');
  // Nada se sale de la pantalla a lo ancho.
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  // Página de materia: primero los temas; el simulacro, después. Los símbolos de los temas caben en su recuadro.
  await page.goto('/#materia/programacion-2');
  await expect(page.locator('.unit').first()).toBeVisible({ timeout: 20_000 });
  expect(await page.evaluate(() => {
    const unit = document.querySelector('.unit')!, exam = document.querySelector('.exam-cta')!;
    return !!(unit.compareDocumentPosition(exam) & Node.DOCUMENT_POSITION_FOLLOWING);
  })).toBe(true);
  const tooWide = (sel: string) => page.evaluate(s => [...document.querySelectorAll<HTMLElement>(s)]
    .filter(box => { const k = box.querySelector('.katex'); return k && box.clientWidth > 0 && k.getBoundingClientRect().width > box.clientWidth + 1; })
    .map(box => box.textContent), sel);
  expect(await tooWide('.tc-ic')).toEqual([]);

  // Inicio: los recuadros de las materias (antes «p->s» e «inte» quedaban cortados).
  await page.goto('/#inicio');
  await expect(page.locator('.sp-ic').first()).toBeVisible({ timeout: 20_000 });
  expect(await tooWide('.sp-ic')).toEqual([]);

  // Panel lateral de Programación 3: «throw», «v.add»… ya no se enciman con el nombre del tema.
  await openExercise(page, 'ex-catch/2/1');
  if (info.project.name === 'movil') await page.locator('.menu-btn').click();
  await expect(page.locator('.side .grp-ic:visible').first()).toBeVisible();
  expect(await tooWide('.side .grp-ic')).toEqual([]);
});

test('navegación (0.88.0): primeros pasos, «Continuar» antes de las materias, panel sin materia y botón «Temas»', async ({ page }, info) => {
  const movil = info.project.name === 'movil';
  await page.goto('/');
  await expect(home(page)).toBeVisible({ timeout: 20_000 });
  // La primera vez: la guía de tres pasos, antes de las tarjetas de materia.
  const guide = page.getByRole('region', { name: 'Cómo se usa, en tres pasos' });
  await expect(guide.getByRole('listitem')).toHaveCount(3);
  expect(await page.evaluate(() => !!(document.querySelector('.guide')!.compareDocumentPosition(document.querySelector('.subject-picker')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  // Sin materia ni ejercicios hechos, el panel no muestra los temas de Álgebra «porque sí».
  if (movil) {
    const menu = page.locator('.menu-btn');
    await expect(menu).toHaveText('Temas');
    await expect(menu).toHaveAccessibleName('Temas y ejercicios');
    await menu.click();
  }
  await expect(page.locator('.side-pick')).toBeVisible();
  await expect(page.locator('.side .type:visible')).toHaveCount(0);
  if (movil) await page.keyboard.press('Escape');
  // «Entendido» la cierra y no vuelve.
  await guide.getByRole('button', { name: 'Entendido' }).click();
  await expect(guide).toHaveCount(0);
  await page.reload();
  await expect(home(page)).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.guide')).toHaveCount(0);
  // Con un ejercicio hecho: «Continuar» va primero y el panel muestra esa materia.
  await openExercise(page, 'c-div/2/1');
  await page.getByRole('button', { name: /^Solución/ }).click();
  await expect(page.locator('.solution-slot')).not.toBeEmpty();
  await page.locator('.brand-link').click();
  await expect(home(page)).toBeVisible();
  expect(await page.evaluate(() => !!(document.querySelector('.continue')!.compareDocumentPosition(document.querySelector('.subject-picker')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(page.locator('.side-pick')).toBeHidden();
  // El buscador encuentra también por materia, y solo muestra las materias con coincidencias.
  if (movil) await page.locator('.menu-btn').click();
  await page.getByRole('searchbox', { name: 'Buscar tipo de ejercicio' }).fill('teoria musical');
  await expect(page.locator('.side-block:visible')).toHaveCount(1);
  await expect(page.locator('.side-block[data-area="music"] .type:visible').first()).toBeVisible();
  await page.getByRole('searchbox', { name: 'Buscar tipo de ejercicio' }).fill('');
  if (movil) await page.keyboard.press('Escape');
  // Nada se sale de la pantalla a lo ancho (la barra superior con «Temas» incluida).
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
