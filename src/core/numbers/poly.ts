// Polinomios en una variable con coeficientes racionales exactos.
// Base de las respuestas «expresión en n» (término general, sumas) y, más adelante, de la
// inducción y del tema de polinomios (división, raíces, Cardano-Vieta).
import { Q } from './rational';

export class Poly {
  /** coeficientes de menor a mayor grado, sin ceros finales */
  readonly c: readonly Q[];
  constructor(coeffs: readonly Q[]) {
    const c = [...coeffs];
    while (c.length && c[c.length - 1].isZero()) c.pop();
    this.c = c;
  }
  static const(q: Q): Poly { return new Poly([q]); }
  static readonly X = new Poly([Q.ZERO, Q.ONE]);
  static readonly ZERO = new Poly([]);
  /** grado (−1 para el polinomio nulo) */
  get degree(): number { return this.c.length - 1; }
  coef(k: number): Q { return this.c[k] ?? Q.ZERO; }
  isConst(): boolean { return this.c.length <= 1; }
  add(o: Poly): Poly { return new Poly(Array.from({ length: Math.max(this.c.length, o.c.length) }, (_, k) => this.coef(k).add(o.coef(k)))); }
  neg(): Poly { return new Poly(this.c.map(q => q.neg())); }
  sub(o: Poly): Poly { return this.add(o.neg()); }
  scale(q: Q): Poly { return new Poly(this.c.map(x => x.mul(q))); }
  mul(o: Poly): Poly {
    if (!this.c.length || !o.c.length) return Poly.ZERO;
    const out = Array.from({ length: this.c.length + o.c.length - 1 }, () => Q.ZERO);
    this.c.forEach((a, i) => o.c.forEach((b, j) => { out[i + j] = out[i + j].add(a.mul(b)); }));
    return new Poly(out);
  }
  pow(k: number): Poly { let r = Poly.const(Q.ONE); for (let i = 0; i < k; i++) r = r.mul(this); return r; }
  eval(x: Q): Q { let r = Q.ZERO; for (let k = this.c.length - 1; k >= 0; k--) r = r.mul(x).add(this.c[k]); return r; }
  /** División euclídea exacta: this = q·d + r con grado(r) < grado(d). */
  divmod(d: Poly): { q: Poly; r: Poly } {
    if (!d.c.length) throw new Error('División entre el polinomio nulo');
    const lead = d.c[d.c.length - 1];
    const q = Array.from({ length: Math.max(this.c.length - d.c.length + 1, 0) }, () => Q.ZERO);
    let r: Q[] = [...this.c];
    for (let k = this.c.length - d.c.length; k >= 0; k--) {
      const t = (r[k + d.c.length - 1] ?? Q.ZERO).div(lead);
      q[k] = t;
      if (!t.isZero()) d.c.forEach((c, j) => { r[k + j] = r[k + j].sub(t.mul(c)); });
    }
    r = r.slice(0, Math.max(d.c.length - 1, 0));
    return { q: new Poly(q), r: new Poly(r) };
  }
  /** Coeficiente principal (0 para el polinomio nulo). */
  get lead(): Q { return this.c[this.c.length - 1] ?? Q.ZERO; }
  /** Composición this(o(x)). */
  compose(o: Poly): Poly { let r = Poly.ZERO; for (let k = this.c.length - 1; k >= 0; k--) r = r.mul(o).add(Poly.const(this.c[k])); return r; }
  equals(o: Poly): boolean { return this.c.length === o.c.length && this.c.every((q, k) => q.eq(o.c[k])); }
  /** LaTeX en la variable `v`, de mayor a menor grado: «4n - 1», «\frac{3}{2}n^{2} + \frac{1}{2}n». */
  tex(v = 'n'): string {
    if (!this.c.length) return '0';
    const parts: string[] = [];
    for (let k = this.c.length - 1; k >= 0; k--) {
      const q = this.c[k];
      if (q.isZero()) continue;
      const neg = q.sign() < 0, a = neg ? q.neg() : q;
      const mono = k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`;
      const coef = k > 0 && a.eq(Q.ONE) ? '' : a.tex();
      const body = coef + mono;
      parts.push(parts.length ? `${neg ? '-' : '+'} ${body}` : `${neg ? '-' : ''}${body}`);
    }
    return parts.join(' ');
  }
}
