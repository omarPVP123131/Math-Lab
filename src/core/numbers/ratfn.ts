// Funciones racionales en n con coeficientes racionales: el término general c/(p + (n − 1)q) de una
// progresión armónica y sumas telescópicas como n/(p(p + nq)).
import { Q } from './rational';
import { Poly } from './poly';

export class RatFn {
  constructor(readonly num: Poly, readonly den: Poly) {
    if (!den.c.length) throw new Error('RatFn: denominador nulo');
  }
  /** valor exacto en n; null si el denominador se anula */
  evalOrNull(n: number): Q | null {
    const d = this.den.eval(Q.of(n));
    return d.isZero() ? null : this.num.eval(Q.of(n)).div(d);
  }
  eval(n: number): Q {
    const v = this.evalOrNull(n);
    if (!v) throw new Error(`RatFn: no definida en n = ${n}`);
    return v;
  }
  /** igualdad como funciones: a/b = c/d ⇔ a·d = c·b */
  equals(o: unknown): boolean { return o instanceof RatFn && this.num.mul(o.den).equals(o.num.mul(this.den)); }
  tex(v = 'n'): string { return `\\frac{${this.num.tex(v)}}{${this.den.tex(v)}}`; }
}
