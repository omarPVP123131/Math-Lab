// Páginas estáticas de los temas (/ejercicios/…): existen para todos los temas, se ven sin la
// aplicación (fórmulas, pentagramas y código ya compuestos), no se desbordan en el móvil, son
// accesibles y enlazan al ejercicio de ejemplo dentro de Math Lab.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { AREA_ORDER, AREA_TOPICS, TOPIC_LABEL } from '../../src/domain/types';

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const topics = AREA_ORDER.flatMap(a => AREA_TOPICS[a]);

test('índice de ejercicios y sitemap con todos los temas', async ({ page, request }) => {
  await page.goto('/ejercicios/');
  await expect(page.locator('h1')).toContainText('Ejercicios resueltos');
  for (const t of topics) await expect(page.locator(`a[href="/ejercicios/${slug(TOPIC_LABEL[t])}/"]`)).toHaveCount(1);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const t of topics) expect(sitemap).toContain(`/ejercicios/${slug(TOPIC_LABEL[t])}/</loc>`);
  // La portada enlaza a cada tema (también sin JavaScript).
  const home = await (await request.get('/')).text();
  for (const t of topics) expect(home).toContain(`href="/ejercicios/${slug(TOPIC_LABEL[t])}/"`);
});

test('cada página de tema se ve completa y sin desbordarse', async ({ page }) => {
  test.setTimeout(120_000);
  for (const t of topics) {
    const res = await page.goto(`/ejercicios/${slug(TOPIC_LABEL[t])}/`);
    expect(res?.status(), TOPIC_LABEL[t]).toBe(200);
    await expect(page.locator('h1')).toContainText(TOPIC_LABEL[t]);
    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toMatch(new RegExp(`/ejercicios/${slug(TOPIC_LABEL[t])}/$`));
    const cards = page.locator('.tp-card');
    expect(await cards.count(), TOPIC_LABEL[t]).toBeGreaterThan(0);
    // Sin errores de KaTeX ni marcas de nota sin traducir.
    expect(await page.locator('.katex-error').count(), TOPIC_LABEL[t]).toBe(0);
    expect(await page.locator('main').innerText(), TOPIC_LABEL[t]).not.toMatch(/⟪|undefined|\[object Object\]/);
    for (const d of await page.locator('details.tp-sol').all()) await d.evaluate(e => (e as HTMLDetailsElement).open = true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${TOPIC_LABEL[t]}: desbordamiento horizontal`).toBe(true);
  }
});

test('páginas de temas accesibles', async ({ page }) => {
  test.setTimeout(90_000);
  for (const p of ['/ejercicios/', '/ejercicios/intervalos/', '/ejercicios/escritura-de-programas/', '/ejercicios/algebra-de-conjuntos/']) {
    await page.goto(p);
    for (const d of await page.locator('details').all()) await d.evaluate(e => (e as HTMLDetailsElement).open = true);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.map(v => `${p}: ${v.id} (${v.nodes.length})`)).toEqual([]);
  }
});

test('el enlace de un ejemplo abre ese ejercicio en la aplicación', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('math-lab:session:v1', JSON.stringify({ user: 'OI', since: 'x' })); localStorage.setItem('math-lab:levels', '4'); });
  await page.goto('/ejercicios/numeros-complejos/');
  await page.locator('#c-ops a', { hasText: 'Resolverlo en Math Lab' }).click();
  await expect(page).toHaveURL(/#c-ops\/2\/7$/);
  await expect(page.locator('.exercise, .ex-card, main').first()).toContainText('forma binómica');
});
