// Funciones de n de la forma Σ pᵣ(n)·rⁿ: polinomios por potencias de bases racionales.
// Cubren las fórmulas cerradas que aparecen al demostrar por inducción: sumas polinómicas
// (r = 1), b^n − 1, 4^n + 15n − 1, (n − 1)·2^{n+1} + 2 o soluciones de a_{n+1} = p·a_n + q(n).
import { Q } from './rational';
import { Poly } from './poly';

export interface PolyExpPart { r: Q; p: Poly }

/** p(x + s) */
export function shiftPoly(p: Poly, s: number): Poly {
  const xs = new Poly([Q.of(s), Q.ONE]);
  let r = Poly.ZERO;
  for (let k = p.c.length - 1; k >= 0; k--) r = r.mul(xs).add(Poly.const(p.c[k]));
  return r;
}

export class PolyExp {
  /** bases distintas, polinomios no nulos, ordenadas de mayor a menor base (la base 1 es la parte polinómica) */
  readonly parts: readonly PolyExpPart[];
  constructor(parts: PolyExpPart[]) {
    const merged: PolyExpPart[] = [];
    for (const t of parts) {
      if (t.r.isZero()) throw new Error('PolyExp: base nula');
      const k = merged.findIndex(m => m.r.eq(t.r));
      if (k >= 0) merged[k] = { r: t.r, p: merged[k].p.add(t.p) }; else merged.push(t);
    }
    this.parts = merged.filter(t => t.p.c.length).sort((a, b) => b.r.cmp(a.r));
  }
  static poly(p: Poly): PolyExp { return new PolyExp([{ r: Q.ONE, p }]); }
  /** c·rⁿ */
  static exp(c: Q, r: Q): PolyExp { return new PolyExp([{ r, p: Poly.const(c) }]); }
  add(o: PolyExp): PolyExp { return new PolyExp([...this.parts, ...o.parts]); }
  scale(q: Q): PolyExp { return new PolyExp(this.parts.map(t => ({ r: t.r, p: t.p.scale(q) }))); }
  sub(o: PolyExp): PolyExp { return this.add(o.scale(Q.of(-1))); }
  /** n ↦ f(n + s) */
  shift(s: number): PolyExp { return new PolyExp(this.parts.map(t => ({ r: t.r, p: shiftPoly(t.p, s).scale(t.r.pow(s)) }))); }
  /** parte polinómica (base 1) */
  get polyPart(): Poly { return this.parts.find(t => t.r.eq(Q.ONE))?.p ?? Poly.ZERO; }
  isPoly(): boolean { return this.parts.every(t => t.r.eq(Q.ONE)); }
  isZero(): boolean { return !this.parts.length; }
  eval(n: number): Q { return this.parts.reduce((s, t) => s.add(t.p.eval(Q.of(n)).mul(t.r.pow(n))), Q.ZERO); }
  equals(o: unknown): boolean {
    return o instanceof PolyExp && this.parts.length === o.parts.length && this.parts.every((t, i) => t.r.eq(o.parts[i].r) && t.p.equals(o.parts[i].p));
  }
  /** LaTeX en la variable `v`: «3\cdot 2^{n} - n - 1», «\left(n - 1\right)2^{n}». */
  tex(v = 'n'): string {
    const out: string[] = [];
    for (const t of this.parts) {
      let body: string, neg = false;
      if (t.r.eq(Q.ONE)) {
        body = t.p.tex(v);
        // El signo de Poly.tex afecta solo al primer término: se separa sin negar el resto.
        if (body.startsWith('-')) { neg = true; body = body.slice(1).trimStart(); }
      } else {
        const base = t.r.sign() < 0 || !t.r.isInt() ? `\\left(${t.r.tex()}\\right)^{${v}}` : `${t.r.tex()}^{${v}}`;
        if (t.p.isConst()) {
          const c = t.p.coef(0); neg = c.sign() < 0;
          const a = neg ? c.neg() : c;
          body = a.eq(Q.ONE) ? base : `${a.tex()}\\cdot ${base}`;
        } else {
          let p = t.p;
          if (p.coef(p.degree).sign() < 0) { neg = true; p = p.neg(); }
          body = p.c.filter(q => !q.isZero()).length === 1 && p.coef(p.degree).eq(Q.ONE) ? `${p.tex(v)}\\cdot ${base}` : `\\left(${p.tex(v)}\\right)${base}`;
        }
      }
      out.push(out.length ? `${neg ? '-' : '+'} ${body}` : `${neg ? '-' : ''}${body}`);
    }
    return out.join(' ') || '0';
  }
}
