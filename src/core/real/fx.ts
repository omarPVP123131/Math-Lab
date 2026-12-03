// Funciones reales de una variable escritas por el alumno (derivadas, primitivas…): lectura con el
// parser de expresiones, comprobación de que solo usan la variable y funciones reales, y evaluación
// en coma flotante. Fuera del dominio (raíz par de un negativo, logaritmo de un no positivo, división
// entre cero) el valor es NaN.
import { ParseError, parseExpr, type Ast } from '../parsing';

/** Funciones admitidas en respuestas de Cálculo. */
const REAL_FUNCS = new Set(['ln', 'exp', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot']);

/** Lee una función de `v`. Lanza ParseError con un mensaje para el alumno si usa algo que no es de Cálculo real. */
export function parseFx(src: string, v = 'x', withConstant = false): Ast {
  // En una primitiva se admite la constante de integración al final: «… + C».
  if (withConstant) src = src.replace(/\s*\+\s*C\s*$/, '');
  const a = parseExpr(src);
  check(a, v);
  return a;
}

function check(a: Ast, v: string): void {
  switch (a.k) {
    case 'var':
      if (a.name !== v) throw new ParseError(`La respuesta solo puede depender de $${v}$: sobra «${a.name}».`);
      return;
    case 'i': throw new ParseError('Aquí no se usan números complejos: quita la $i$.');
    case 'pm': throw new ParseError('Escribe una sola expresión, sin $\\pm$.');
    case 'conj': throw new ParseError('La barra (conjugado) no se usa en Cálculo real.');
    case 'fn':
      if (a.name === 'log') throw new ParseError('Para el logaritmo natural escribe $\\ln$. Un logaritmo en otra base se escribe con $\\ln$: $\\log_b u = \\frac{\\ln u}{\\ln b}$.');
      if (!REAL_FUNCS.has(a.name)) throw new ParseError(`La función «${a.name}» no se usa en estas respuestas.`);
      check(a.a, v);
      return;
    case 'num': case 'pi': case 'e': return;
    case 'neg': case 'abs': check(a.a, v); return;
    case 'sqrt': check(a.a, v); if (a.n) check(a.n, v); return;
    default: check(a.a, v); check(a.b, v);
  }
}

/** Valor de la función en x (NaN fuera del dominio). */
export function evalFx(a: Ast, x: number): number {
  switch (a.k) {
    case 'num': return a.v.toNumber();
    case 'pi': return Math.PI;
    case 'e': return Math.E;
    case 'var': return x;
    case 'neg': return -evalFx(a.a, x);
    case 'abs': return Math.abs(evalFx(a.a, x));
    case 'add': return evalFx(a.a, x) + evalFx(a.b, x);
    case 'sub': return evalFx(a.a, x) - evalFx(a.b, x);
    case 'mul': return evalFx(a.a, x) * evalFx(a.b, x);
    case 'div': { const d = evalFx(a.b, x); return d === 0 ? NaN : evalFx(a.a, x) / d; }
    case 'pow': {
      const b = evalFx(a.a, x), e = evalFx(a.b, x);
      if (b === 0 && e < 0) return NaN;
      return Math.pow(b, e);
    }
    case 'sqrt': {
      const r = evalFx(a.a, x);
      const n = a.n ? evalFx(a.n, x) : 2;
      if (!Number.isInteger(n) || n < 2) return NaN;
      if (r < 0) return n % 2 === 1 ? -Math.pow(-r, 1 / n) : NaN;
      return n === 2 ? Math.sqrt(r) : Math.pow(r, 1 / n);
    }
    case 'fn': {
      const u = evalFx(a.a, x);
      switch (a.name) {
        case 'ln': return u > 0 ? Math.log(u) : NaN;
        case 'exp': return Math.exp(u);
        case 'sin': return Math.sin(u);
        case 'cos': return Math.cos(u);
        case 'tan': return Math.cos(u) === 0 ? NaN : Math.tan(u);
        case 'sec': return 1 / Math.cos(u);
        case 'csc': return Math.sin(u) === 0 ? NaN : 1 / Math.sin(u);
        case 'cot': return Math.sin(u) === 0 ? NaN : Math.cos(u) / Math.sin(u);
      }
      return NaN;
    }
    default: return NaN;
  }
}

/** Puntos de muestra por defecto: no enteros, para no caer en raíces ni polos «redondos». */
export const FX_SAMPLE: readonly number[] = [-2.37, -1.61, -0.83, -0.29, 0.31, 0.77, 1.43, 2.19, 2.91, 3.67, 4.53, 5.29];

/** Tolerancia relativa de la comparación numérica. */
export const FX_TOL = 1e-8;

export const fxClose = (a: number, b: number) => Math.abs(a - b) <= FX_TOL * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * ¿Son iguales dos funciones en los puntos dados (donde la segunda está definida)? Con `upToConstant`,
 * basta con que su diferencia sea la misma en todos (primitivas). Devuelve null si no hay al menos
 * 4 puntos útiles.
 */
export function sameFx(got: Ast, want: Ast, points: readonly number[], upToConstant = false): boolean | null {
  const pts = points.filter(x => Number.isFinite(evalFx(want, x)));
  if (pts.length < 4) return null;
  if (!upToConstant) return pts.every(x => fxClose(evalFx(got, x), evalFx(want, x)));
  const diffs = pts.map(x => evalFx(got, x) - evalFx(want, x));
  if (!diffs.every(Number.isFinite)) return false;
  const scale = Math.max(1, ...pts.map(x => Math.abs(evalFx(want, x))));
  return diffs.every(d => Math.abs(d - diffs[0]) <= FX_TOL * scale);
}
