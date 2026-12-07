// Teoría musical en un teléfono de 320 px: cada tipo, con la solución completa a la vista, sin nada que se
// salga de la pantalla, sin fórmulas rotas, con los pentagramas enteros dentro de su dibujo, partidos en
// renglones cuando no caben y con la respuesta final de texto partida en renglones (sin desplazarse de lado).
import { test, expect } from '@playwright/test';
import { openExercise } from './helpers';
import { GENERATORS } from '../../src/domain/registry';

const IDS = GENERATORS.map(g => g.id).filter(id => /^m[a-z]-/.test(id));
const CASES = (process.env.MUSICA_VISUAL ?? '4/1,1/2').split(',');

test.use({ viewport: { width: 320, height: 760 } });

for (const id of IDS) {
  test(`${id}: se ve completo en 320 px`, async ({ page }) => {
    for (const c of CASES) {
      const where = `${id}/${c}`;
      await openExercise(page, `${id}/${c}`);
      await page.getByRole('button', { name: /^Solución/ }).first().click();
      const all = page.getByRole('button', { name: 'Mostrar todo' });
      if (await all.count()) await all.first().click();
      await expect(page.locator('.final:not([hidden])')).toBeVisible();
      const problems = await page.evaluate(() => {
        const out: string[] = [];
        const cw = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > cw + 1) out.push(`la página se desborda ${document.documentElement.scrollWidth - cw}px`);
        const ke = document.querySelectorAll('.katex-error');
        if (ke.length) out.push(`fórmula rota: ${ke[0].getAttribute('title')}`);
        for (const svg of document.querySelectorAll<SVGSVGElement>('svg.staff-svg')) {
          const r = svg.getBoundingClientRect();
          for (const el of svg.querySelectorAll('path,line,rect,circle,text')) {
            const b = el.getBoundingClientRect();
            if (b.width + b.height > 0 && (b.left < r.left - 1 || b.top < r.top - 1 || b.right > r.right + 1 || b.bottom > r.bottom + 1)) { out.push(`${el.tagName} fuera del pentagrama`); break; }
          }
        }
        // Un renglón de pentagrama solo puede desplazarse si es un único compás que no cabe ni achicado.
        for (const box of document.querySelectorAll<HTMLElement>('.staff-scroll')) {
          if (box.scrollWidth <= box.clientWidth + 2) continue;
          const wide = [...box.querySelectorAll<SVGSVGElement>('svg.staff-svg')].filter(s => s.getBoundingClientRect().width > box.clientWidth);
          const bars = wide.map(s => s.querySelectorAll('line:not(.sl):not(.sys)').length);
          out.push(`pentagrama con desplazamiento lateral (${wide.length} renglones anchos, ${bars.join('/')} líneas)`);
        }
        const fp = document.querySelector<HTMLElement>('.final-math .final-prose');
        if (fp) for (const row of fp.querySelectorAll<HTMLElement>('.fp-row:not(.fp-tex)')) if (row.scrollWidth > row.clientWidth + 2) out.push('respuesta de texto que no se parte');
        return out;
      });
      expect(problems, where).toEqual([]);
    }
  });
}
