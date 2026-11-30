// Números de la forma  q0 + q1·√m1 + q2·√m2 + ...  (q racionales, m libres de cuadrados).
// Es exacto y cerrado bajo +, −, × ; cubre los valores de cos/sin de múltiplos de π/12.
import { Q } from './rational';

/** Descompone n>0 como k²·m con m libre de cuadrados. */
export function squarefree(n: bigint): { k: bigint; m: bigint } {
  if (n <= 0n) throw new Error('squarefree requiere n>0');
  let k = 1n, m = 1n, x = n;
  for (let p = 2n; p * p <= x; p++) {
    let e = 0;
    while (x % p === 0n) { x /= p; e++; }
    for (let i = 0; i < Math.floor(e / 2); i++) k *= p;
    if (e % 2 === 1) m *= p;
  }
  m *= x;
  return { k, m };
}

export class Surd {
  /** clave: m (string de bigint libre de cuadrados) → coeficiente */
  readonly t: Map<string, Q>;
  constructor(t?: Map<string, Q>) {
    this.t = new Map();
    if (t) for (const [m, q] of t) if (!q.isZero()) this.t.set(m, q);
  }
  static rat(q: Q | number | bigint): Surd {
    const qq = q instanceof Q ? q : Q.of(q);
    return new Surd(new Map([['1', qq]]));
  }
  static readonly ZERO = new Surd();
  static readonly ONE = Surd.rat(1);
  /** √m · q  (m entero ≥ 0, se simplifica) */
  static sqrtInt(m: bigint, q: Q = Q.ONE): Surd {
    if (m === 0n) return Surd.ZERO;
    const { k, m: r } = squarefree(m);
    return new Surd(new Map([[r.toString(), q.mul(new Q(k))]]));
  }
  /** √(q) para racional q ≥ 0 */
  static sqrtQ(q: Q): Surd {
    if (q.sign() < 0) throw new Error('sqrtQ negativo');
    // √(n/d) = √(n·d)/d
    return Surd.sqrtInt(q.n * q.d, new Q(1n, q.d));
  }
  add(o: Surd): Surd {
    const r = new Map(this.t);
    for (const [m, q] of o.t) r.set(m, (r.get(m) ?? Q.ZERO).add(q));
    return new Surd(r);
  }
  neg(): Surd { const r = new Map<string, Q>(); for (const [m, q] of this.t) r.set(m, q.neg()); return new Surd(r); }
  sub(o: Surd): Surd { return this.add(o.neg()); }
  scale(q: Q): Surd { const r = new Map<string, Q>(); for (const [m, c] of this.t) r.set(m, c.mul(q)); return new Surd(r); }
  mul(o: Surd): Surd {
    let r = Surd.ZERO;
    for (const [m1, q1] of this.t) for (const [m2, q2] of o.t) {
      r = r.add(Surd.sqrtInt(BigInt(m1) * BigInt(m2), q1.mul(q2)));
    }
    return r;
  }
  pow(k: number): Surd { let r = Surd.ONE; for (let i = 0; i < k; i++) r = r.mul(this); return r; }
  isZero() { return this.t.size === 0; }
  isRational() { return this.t.size === 0 || (this.t.size === 1 && this.t.has('1')); }
  rational(): Q | null { if (this.t.size === 0) return Q.ZERO; return this.isRational() ? this.t.get('1')! : null; }
  eq(o: Surd) { return this.sub(o).isZero(); }
  toNumber(): number { let s = 0; for (const [m, q] of this.t) s += q.toNumber() * Math.sqrt(Number(m)); return s; }
  /** Inverso exacto si es racional o un solo término q√m. Si no, null. */
  inv(): Surd | null {
    if (this.t.size !== 1) return null;
    const [[m, q]] = [...this.t];
    // 1/(q√m) = √m/(q·m)
    return Surd.sqrtInt(BigInt(m), Q.ONE.div(q.mul(new Q(BigInt(m)))));
  }
  sign(): number { const v = this.toNumber(); return Math.abs(v) < 1e-12 ? 0 : v > 0 ? 1 : -1; }
  private sortedTerms(): [bigint, Q][] {
    return [...this.t].map(([m, q]) => [BigInt(m), q] as [bigint, Q]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  }
  /** LaTeX de un término q·√m sin el signo (q>0 asumido en abs). */
  private static termTex(m: bigint, q: Q): string {
    const a = q.abs();
    const rad = m === 1n ? '' : `\\sqrt{${m}}`;
    if (m === 1n) return a.tex();
    if (a.d === 1n) return (a.n === 1n ? '' : a.n.toString()) + rad;
    const num = (a.n === 1n ? '' : a.n.toString()) + rad;
    return `\\frac{${num}}{${a.d}}`;
  }
  tex(): string {
    const ts = this.sortedTerms();
    if (ts.length === 0) return '0';
    let s = '';
    ts.forEach(([m, q], i) => {
      const neg = q.sign() < 0;
      if (i === 0) s += (neg ? '-' : '') + Surd.termTex(m, q);
      else s += (neg ? ' - ' : ' + ') + Surd.termTex(m, q);
    });
    return s;
  }
  /** ¿Necesita paréntesis si se multiplica por algo? */
  isCompound() { return this.t.size > 1; }
}
