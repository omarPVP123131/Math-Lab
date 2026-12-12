// Presentación de las fórmulas: busca en los enunciados, pistas, soluciones y mensajes de todos los
// generadores (salvo los listados de programas) escrituras que un profesor corregiría: coeficiente 1
// delante de una variable o una función («-1e^{-x}», «1d»), un número positivo entre paréntesis
// bajo un exponente («\left(9\right)^{\frac{3}{2}}»), «+ -4» y exponente 1 sobre una variable.
// Algunos tipos muestran a propósito la sustitución en una fórmula general (el término del
// binomio con «\left(4\right)^{4}», las potencias de i con «i^{1}»): se excluyen de esa regla.
import { GENERATORS, makeExercise } from '../src/domain/registry';

const SEEDS = Number(process.env.N ?? 40);
interface Rule { name: string; re: RegExp; skip?: RegExp }
const RULES: Rule[] = [
  { name: 'coeficiente 1 delante de una variable o función', re: /(?<![\d.^{_a-z\\|])-?1(?:[a-hj-z](?![a-z])|e\^|\\(?:ln|sin|cos|tan|sec|sqrt)\b)/g, skip: /^(ph-sum|bn-problems|c-polar|iv-errors)$/ },
  { name: 'entero positivo entre paréntesis bajo un exponente', re: /\\left\(\d+\\right\)\^/g, skip: /^(bn-|in-sum)/ },
  { name: 'suma de un negativo («+ -4»)', re: /\+ -\d/g },
  { name: 'exponente 1 sobre una variable', re: /(?<![\\a-z])[a-hj-z]\^\{1\}/g, skip: /^(bn-|tec-trig)/ },
  { name: 'función de un entero positivo entre paréntesis', re: /\\(?:ln|sin|cos|tan|sqrt)\\left\(\d+\\right\)/g },
];

function walk(o: unknown, f: (s: string) => void): void {
  if (typeof o === 'string') f(o);
  else if (Array.isArray(o)) o.forEach(x => walk(x, f));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k !== 'code' && k !== 'starter' && k !== 'solution' && k !== 'traps') walk(v, f);
}

let checks = 0;
const fails: string[] = [];
for (const g of GENERATORS) {
  if (/^p[eclfampsow]-/.test(g.id)) continue;
  for (const d of [1, 2, 3, 4] as const) for (let s = 1; s <= SEEDS; s++) {
    const ex = makeExercise(g.id, d, s);
    walk(ex, txt => {
      for (const r of RULES) {
        if (r.skip?.test(g.id)) continue;
        checks++;
        for (const m of txt.matchAll(r.re)) {
          if (fails.length < 30) fails.push(`${g.id}/${d}/${s} · ${r.name}: …${txt.slice(Math.max(0, m.index! - 40), m.index! + 30)}…`);
          else fails.push('');
        }
      }
    });
  }
}
if (fails.length) {
  console.error(fails.filter(Boolean).join('\n'));
  console.error(`formato: ${fails.length} fallos`);
  process.exit(1);
}
console.log(`formato: ${checks} comprobaciones, 0 fallos`);
