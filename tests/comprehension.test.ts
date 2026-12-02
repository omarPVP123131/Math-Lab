// Comprueba que cada descripción por comprensión define exactamente el conjunto declarado:
// los elementos calculados coinciden con el predicado evaluado en un intervalo mucho mayor
// (lo que garantiza que el conjunto es finito y que la cota de búsqueda no recorta elementos),
// y la extensión está ordenada y sin repetidos.
import { Rng } from '../src/domain/rng';
import { FAMILIES, SEARCH } from '../src/domain/algebra/sets/comprehension';
import type { Difficulty } from '../src/domain/types';

const WIDE = 20 * SEARCH;
const N = Number(process.env.N ?? 300);
let failed = 0, checked = 0;
for (const d of [1, 2, 3] as Difficulty[]) {
  for (const fam of FAMILIES[d]) {
    for (let seed = 1; seed <= N; seed++) {
      const x = fam(new Rng(seed * 7919 + d), d);
      checked++;
      const sorted = x.members.every((v, i) => i === 0 || x.members[i - 1] < v);
      if (!sorted) { failed++; console.error('desordenado o repetido', x.tex, x.members); continue; }
      if (!x.pred) continue;
      const wide: number[] = [];
      for (let v = x.domain === 'N' ? 1 : -WIDE; v <= WIDE; v++) if (x.pred(v)) wide.push(v);
      if (wide.join(',') !== x.members.join(',')) { failed++; console.error('extensión incorrecta', x.tex, x.members, wide.slice(0, 20)); }
    }
  }
}
console.log(`comprensión: ${checked} descripciones, ${failed} fallos`);
if (failed) process.exit(1);
