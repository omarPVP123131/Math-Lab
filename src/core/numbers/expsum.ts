// Sumas de exponenciales Σ cᵢ·rᵢⁿ con coeficientes y bases racionales: el término general
// a₁·rⁿ⁻¹ y la suma parcial Sₙ = A − A·rⁿ de una progresión geométrica.
import { Q } from './rational';

export interface ExpTerm { c: Q; r: Q }

export class ExpSum {
  /** términos con bases distintas y coeficientes no nulos, ordenados por base */
  readonly terms: readonly ExpTerm[];
  constructor(terms: ExpTerm[]) {
    const merged: ExpTerm[] = [];
    for (const t of terms) {
      if (t.r.isZero()) throw new Error('ExpSum: base nula');
      const k = merged.findIndex(m => m.r.eq(t.r));
      if (k >= 0) merged[k] = { c: merged[k].c.add(t.c), r: t.r }; else merged.push(t);
    }
    this.terms = merged.filter(t => !t.c.isZero()).sort((a, b) => a.r.cmp(b.r));
  }
  /** a₁·rⁿ⁻¹ */
  static geometric(a1: Q, r: Q): ExpSum { return new ExpSum([{ c: a1.div(r), r }]); }
  /** Sₙ = a₁(1 − rⁿ)/(1 − r), con r ≠ 1 */
  static geometricSum(a1: Q, r: Q): ExpSum {
    const A = a1.div(Q.ONE.sub(r));
    return new ExpSum([{ c: A, r: Q.ONE }, { c: A.neg(), r }]);
  }
  eval(n: number): Q { return this.terms.reduce((s, t) => s.add(t.c.mul(t.r.pow(n))), Q.ZERO); }
  equals(o: unknown): boolean {
    return o instanceof ExpSum && this.terms.length === o.terms.length && this.terms.every((t, i) => t.c.eq(o.terms[i].c) && t.r.eq(o.terms[i].r));
  }
}
