// Validación de forma binómica a+bi sobre el AST (independiente del valor).
import { type Ast, containsI } from '../core/parsing';

/** ¿Está en forma binómica a+bi? (a lo más un término real y uno imaginario, sin funciones) */
export function binomialIssue(a: Ast): string | null {
  const terms: Ast[] = [];
  const flat = (x: Ast) => {
    if (x.k === 'add' || x.k === 'sub') { flat(x.a); flat(x.b); }
    else if (x.k === 'neg') flat(x.a);
    else terms.push(x);
  };
  flat(a);
  const bad = (x: Ast): boolean => {
    switch (x.k) {
      case 'fn': case 'e': case 'pi': case 'abs': case 'conj': return true;
      case 'num': case 'i': case 'var': return false;
      case 'sqrt': return bad(x.a);
      case 'neg': return bad(x.a);
      default: return bad((x as any).a) || bad((x as any).b);
    }
  };
  if (terms.some(bad)) return 'Evalúa las funciones (cos, sin, e, |·|, conjugado) y expresa como $a+bi$.';
  let re = 0, im = 0;
  for (const t of terms) {
    if (!containsI(t)) { re++; continue; }
    // término imaginario: i debe aparecer exactamente una vez como factor
    const countI = (x: Ast): number => {
      if (x.k === 'i') return 1;
      if (x.k === 'mul') return countI(x.a) + countI(x.b);
      if (x.k === 'div') return containsI(x.b) ? 99 : countI(x.a);
      if (x.k === 'neg') return countI(x.a);
      return containsI(x) ? 99 : 0;
    };
    if (countI(t) !== 1) return 'Simplifica: la $i$ debe aparecer una sola vez, sin potencias ni en denominadores.';
    im++;
  }
  if (re > 1 || im > 1) return 'Agrupa: debe quedar una sola parte real y una sola parte imaginaria.';
  return null;
}
