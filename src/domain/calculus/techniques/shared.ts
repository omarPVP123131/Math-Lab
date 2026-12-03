// Utilidades del tema «Técnicas de integración»: coeficientes racionales delante de una expresión,
// polinomios en una «variable» que es una expresión (tan x, sec x, ln x…), combinaciones lineales
// exactas (racional + Σ c·√m, π, ln m, eᵏ) y la parte «primitiva» de un ejercicio, comparada salvo
// una constante.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import type { ProofPart, Trap } from '../../types';
import { fxAnswer, type Real } from '../applications/shared';

export { P, T, q, multiExercise, type Base, fxAnswer, rq, realPart, realsPart, appExercise, choicePart, sqrtSplit, type Real } from '../applications/shared';
export { antideriv, bracket } from '../integrals/shared';

/** c·cuerpo con el coeficiente delante: «x», «-x», «3x», «\frac{2}{3}x», «-\frac{1}{2}x». */
export function coef(c: Q, body: string): string {
  if (c.isZero()) return '0';
  const s = c.sign() < 0 ? '-' : '', a = c.abs();
  if (!body) return `${s}${a.tex()}`;
  if (a.isOne()) return `${s}${body}`;
  return `${s}${a.isInt() ? a.tex() : `\\frac{${a.n}}{${a.d}}`}${body}`;
}

/** Suma de términos ya con signo: une «a», «-b» como «a - b». */
export function joinTerms(terms: readonly string[]): string {
  const nz = terms.filter(t => t && t !== '0');
  return nz.map((t, i) => (i === 0 ? t : t.startsWith('-') ? ` - ${t.slice(1)}` : ` + ${t}`)).join('') || '0';
}

/** Potencia de una función con notación de potencia sobre el nombre: «\tan^{3}x», «\sec x». */
export const fpow = (fn: string, k: number, arg = 'x') => {
  // «\tan 2x», «\tan^{3}2x» (como «\sin 3x»); argumentos más largos, entre paréntesis.
  const simple = /^\d*x$/.test(arg);
  const a = simple ? arg : `\\left(${arg}\\right)`;
  return k === 1 ? `\\${fn}${simple ? ' ' : ''}${a}` : `\\${fn}^{${k}}${a}`;
};

/** Polinomio en la expresión `pow(k)` (términos de mayor a menor grado). */
export function polyIn(p: Poly, pow: (k: number) => string): string {
  const terms: string[] = [];
  for (let k = p.degree; k >= 0; k--) {
    const c = p.coef(k);
    if (!c.isZero()) terms.push(coef(c, k === 0 ? '' : pow(k)));
  }
  return joinTerms(terms);
}

/** (base)^{e} con la base entre paréntesis si no es un solo símbolo. */
export const parPow = (base: string, e: string) => (/^[a-z0-9]$/.test(base) ? `${base}^{${e}}` : `\\left(${base}\\right)^{${e}}`);

// ─── Combinaciones lineales exactas ───────────────────────────────────────────────────────────
/** Combinación racional de símbolos: la clave '1' es la parte racional. */
export class Comb {
  private m = new Map<string, { c: Q; v: number }>();
  add(key: string, c: Q, v: number): this {
    const o = this.m.get(key);
    this.m.set(key, { c: (o?.c ?? Q.ZERO).add(c), v });
    return this;
  }
  /** Suma de otra combinación multiplicada por k. */
  addComb(o: Comb, k: Q = Q.ONE): this { for (const [key, x] of o.m) this.add(key, x.c.mul(k), x.v); return this; }
  scale(k: Q): Comb { return new Comb().addComb(this, k); }
  value(): number { return [...this.m.values()].reduce((s, x) => s + x.c.toNumber() * x.v, 0); }
  /** La parte racional, si es lo único que hay. */
  rational(): Q | null { const ks = [...this.m.keys()].filter(k => !this.m.get(k)!.c.isZero()); return ks.every(k => k === '1') ? (this.m.get('1')?.c ?? Q.ZERO) : null; }
  /**
   * «\frac{\pi}{4} - \frac{2}{3}», «9 - \frac{5\sqrt{5}}{3}», «\frac{e^{4}}{2} - \frac{1}{2}»: empieza por un término
   * positivo (la parte racional si es positiva y `ratFirst`) y sigue con los símbolos de mayor valor.
   */
  tex(ratFirst = false): string {
    const sg = (k: string) => this.m.get(k)!.c.sign();
    const keys = [...this.m.keys()].filter(k => !this.m.get(k)!.c.isZero())
      .sort((a, b) => {
        const ra = a === '1' && ratFirst && sg(a) > 0 ? 1 : 0, rb = b === '1' && ratFirst && sg(b) > 0 ? 1 : 0;
        if (ra !== rb) return rb - ra;
        if (sg(a) !== sg(b)) return sg(b) - sg(a);
        if (a === '1' || b === '1') return a === '1' ? 1 : -1;
        return this.m.get(b)!.v - this.m.get(a)!.v;
      });
    return joinTerms(keys.map(k => {
      const c = this.m.get(k)!.c, a = c.abs(), s = c.sign() < 0 ? '-' : '';
      if (k === '1') return `${s}${a.tex()}`;
      if (a.isInt()) return `${s}${a.isOne() ? '' : a.tex()}${k}`;
      // Con una fracción en el símbolo (\ln\frac{7}{4}), el coeficiente va delante.
      if (k.includes('\\frac')) return `${s}\\frac{${a.n}}{${a.d}}${k}`;
      return `${s}\\frac{${a.n === 1n ? '' : a.n}${k}}{${a.d}}`;
    }));
  }
  real(ratFirst = false): Real { return { tex: this.tex(ratFirst), v: this.value() }; }
}

/** √n exacto como combinación: 2√5, 3, √2… (n ≥ 0 entero). */
export function sqrtComb(n: number, times: Q = Q.ONE): Comb {
  let c = 1, m = n;
  for (let k = 2; k * k <= m; k++) while (m % (k * k) === 0) { m /= k * k; c *= k; }
  return m === 1 || n === 0 ? new Comb().add('1', times.mul(Q.of(n === 0 ? 0 : c)), 1) : new Comb().add(`\\sqrt{${m}}`, times.mul(Q.of(c)), Math.sqrt(m));
}

/** Parte «primitiva»: una función de x comparada salvo una constante, con «+ C» en la respuesta oficial. */
export function primPart(key: string, prompt: string, target: string, traps: Trap<string>[], at: number[], title = 'Primitiva'): ProofPart {
  const spec = fxAnswer(target, traps, { at, name: 'F(x)', label: '$F(x) =$', upToConstant: true });
  return { key, title, prompt, spec, answerTex: `F(x) = ${target} + C` };
}

/** Parte con una función de x sin constante (la sustitución u(x)), salvo una constante aditiva. */
export function uPart(prompt: string, target: string, traps: Trap<string>[], at: number[]): ProofPart {
  const spec = fxAnswer(target, traps, { at, name: 'u(x)', label: '$u =$', upToConstant: true });
  return { key: 'u', title: 'Sustitución', prompt, spec, answerTex: `u = ${target}` };
}

/** Puntos de una lista en los que todas las condiciones se cumplen (dominio de la primitiva). */
export const pointsWhere = (pool: readonly number[], ok: (x: number) => boolean) => pool.filter(ok);

/** Pista común: la primitiva se comprueba derivando. */
export const CHECK_BY_DERIVING = 'Para comprobar una primitiva, derívala: debe dar el integrando.';
