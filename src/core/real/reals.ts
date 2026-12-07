// Números reales exactos escritos por el alumno: listas como «-\sqrt{2}, 0, \sqrt{2}», «2\sqrt[3]{200}»
// o «\frac{\sqrt{6}}{3}». Se leen con el parser de expresiones (sin variables) y se evalúan en coma
// flotante; se comparan con tolerancia relativa, sin importar el orden (véase docs/verificacion.md).
import { ParseError, parseExprList, type Ast } from '../parsing';
import { evalFx, fxClose, parseFx } from './fx';

/** Palabras que indican una lista vacía: «ninguno», «no hay», ∅. */
const NONE = /^\s*(?:\\emptyset|\\varnothing|∅|\{\s*\}|\\\{\s*\\\}|ninguno|ninguna|no\s+hay(?:\s+ninguno)?|no\s+tiene|nada|vac[ií]o)\s*\.?\s*$/i;

/** Quita «\text{…}» (deja su contenido), los espacios de LaTeX y una unidad al final: «10\ \text{ft}», «5 m^{2}». */
export function stripUnits(src: string): string {
  return src.replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ|°|\\degree/g, '').replace(/\\approx\s*-?[\d.]+/g, '').replace(/\\(?:text|mathrm|operatorname)\{([^{}]*)\}/g, ' $1 ')
    .replace(/(?:\\[ ,;:!]|~|\s)*(?:ft|pies?|m|cm|metros?|lb|libras?|unidades|u)(?:\s*(?:\^\{?[23]\}?|²|³))?\s*\.?\s*$/i, '')
    .replace(/(?:\\[ ,;:!]|~|\s)+$/, '')
    .trim();
}

export const isNone = (src: string) => NONE.test(stripUnits(src));

/** Lee una lista de números reales (vacía si dice «ninguno»). Lanza ParseError con un mensaje para el alumno. */
export function parseReals(src: string): { ast: Ast; value: number }[] {
  src = stripUnits(src);
  if (isNone(src)) return [];
  if (!src.trim()) throw new ParseError('Respuesta vacía. Si no hay ninguno, escribe «ninguno».');
  const asts = parseExprList(src);
  return asts.map(ast => {
    checkConst(ast);
    const value = evalFx(ast, NaN);
    if (!Number.isFinite(value)) throw new ParseError('Uno de los números no está definido (raíz par de un negativo, logaritmo de un no positivo o división entre cero).');
    return { ast, value };
  });
}

/** Valor de un número dado en LaTeX (respuestas oficiales y trampas). */
export const realValue = (tex: string): number => evalFx(parseFx(tex), NaN);

function checkConst(a: Ast): void {
  switch (a.k) {
    case 'var': throw new ParseError(`Escribe números (puedes usar fracciones, raíces, $\\pi$ y $e$), sin variables: sobra «${a.name}».`);
    case 'i': throw new ParseError('Aquí no se usan números complejos: quita la $i$.');
    case 'conj': throw new ParseError('La barra (conjugado) no se usa aquí.');
    case 'pm': throw new ParseError('Escribe los dos valores por separado.');
    case 'fn':
      // Mismas funciones que en las respuestas de tipo función.
      parseFxCheck(a);
      checkConst(a.a);
      return;
    case 'num': case 'pi': case 'e': return;
    case 'neg': case 'abs': checkConst(a.a); return;
    case 'sqrt': checkConst(a.a); if (a.n) checkConst(a.n); return;
    default: checkConst(a.a); checkConst(a.b);
  }
}

function parseFxCheck(a: Extract<Ast, { k: 'fn' }>): void {
  if (a.name === 'log') throw new ParseError('Para el logaritmo natural escribe $\\ln$.');
  if (!['ln', 'exp', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot'].includes(a.name)) throw new ParseError(`La función «${a.name}» no se usa en estas respuestas.`);
}

/** Igualdad de dos reales con la tolerancia de las funciones (relativa 1e-8, absoluta cerca de 0). */
export const realClose = (a: number, b: number) => fxClose(a, b);

/**
 * Empareja dos listas sin importar el orden. Devuelve los índices de `got` que no tienen pareja
 * (sobran) y los de `want` que se quedaron sin pareja (faltan).
 */
export function matchReals(got: readonly number[], want: readonly number[], close = realClose): { extra: number[]; missing: number[] } {
  const used = new Set<number>();
  const extra: number[] = [];
  got.forEach((g, i) => {
    const j = want.findIndex((w, k) => !used.has(k) && close(g, w));
    if (j < 0) extra.push(i); else used.add(j);
  });
  return { extra, missing: want.map((_, k) => k).filter(k => !used.has(k)) };
}

/** ¿Las dos listas son el mismo multiconjunto? */
export const sameReals = (got: readonly number[], want: readonly number[]) => {
  if (got.length !== want.length) return false;
  const m = matchReals(got, want);
  return !m.extra.length && !m.missing.length;
};
