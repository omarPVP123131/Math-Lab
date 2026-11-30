// Complejos exactos con partes en Surd, ángulos exactos como múltiplos racionales de π.
import { Q } from '../numbers/rational';
import { Surd } from '../numbers/surd';

export interface Cnum { re: number; im: number }

export class CS {
  constructor(readonly re: Surd, readonly im: Surd) {}
  static of(a: number | Q | Surd, b: number | Q | Surd = 0): CS {
    const f = (x: number | Q | Surd) => x instanceof Surd ? x : Surd.rat(x as any);
    return new CS(f(a), f(b));
  }
  static readonly ZERO = CS.of(0, 0);
  static readonly ONE = CS.of(1, 0);
  static readonly I = CS.of(0, 1);
  add(o: CS) { return new CS(this.re.add(o.re), this.im.add(o.im)); }
  sub(o: CS) { return new CS(this.re.sub(o.re), this.im.sub(o.im)); }
  neg() { return new CS(this.re.neg(), this.im.neg()); }
  mul(o: CS) {
    return new CS(this.re.mul(o.re).sub(this.im.mul(o.im)), this.re.mul(o.im).add(this.im.mul(o.re)));
  }
  scale(q: Q) { return new CS(this.re.scale(q), this.im.scale(q)); }
  conj() { return new CS(this.re, this.im.neg()); }
  norm2(): Surd { return this.re.mul(this.re).add(this.im.mul(this.im)); }
  /** División exacta si |o|² tiene inverso representable; si no, null. */
  div(o: CS): CS | null {
    const n = o.norm2();
    if (n.isZero()) throw new Error('División entre cero');
    const inv = n.inv();
    if (!inv) return null;
    const num = this.mul(o.conj());
    return new CS(num.re.mul(inv), num.im.mul(inv));
  }
  pow(k: number): CS | null {
    if (k < 0) { const p = this.pow(-k); return p ? CS.ONE.div(p) : null; }
    let r: CS = CS.ONE; for (let i = 0; i < k; i++) r = r.mul(this); return r;
  }
  isZero() { return this.re.isZero() && this.im.isZero(); }
  eq(o: CS) { return this.sub(o).isZero(); }
  isGaussianRational() { return this.re.isRational() && this.im.isRational(); }
  num(): Cnum { return { re: this.re.toNumber(), im: this.im.toNumber() }; }
  /** Forma binómica a + bi en LaTeX. */
  tex(): string {
    const a = this.re, b = this.im;
    if (b.isZero()) return a.tex();
    let imag: string;
    const bq = b.rational();
    if (bq && bq.abs().isOne()) imag = 'i';
    else if (b.isCompound()) imag = `\\left(${b.sign() < 0 ? b.neg().tex() : b.tex()}\\right)i`;
    else imag = `${b.sign() < 0 ? b.neg().tex() : b.tex()}i`;
    // Si el coeficiente es compuesto, usamos el signo del valor total
    const neg = b.sign() < 0;
    if (a.isZero()) return (neg ? '-' : '') + imag;
    const at = a.isCompound() ? a.tex() : a.tex();
    return `${at} ${neg ? '-' : '+'} ${imag}`;
  }
  /** Tex envuelto en paréntesis si hace falta para multiplicar/potenciar */
  texParen(): string {
    const t = this.tex();
    const simple = (this.im.isZero() && !this.re.isCompound() && this.re.sign() >= 0) || (this.re.isZero() && !this.im.isCompound() && this.im.sign() > 0);
    return simple ? t : `\\left(${t}\\right)`;
  }
}

// ---------- Trigonometría exacta en múltiplos de π/12 ----------
const S = (q: [number, number], m = 1) => Surd.sqrtInt(BigInt(m), Q.of(q[0], q[1]));
const COS12: Surd[] = [
  Surd.ONE,
  S([1, 4], 6).add(S([1, 4], 2)),
  S([1, 2], 3),
  S([1, 2], 2),
  Surd.rat(Q.of(1, 2)),
  S([1, 4], 6).sub(S([1, 4], 2)),
  Surd.ZERO,
];
/** cos(kπ/12) exacto */
export function cos12(k: number): Surd {
  k = ((k % 24) + 24) % 24;
  if (k > 12) k = 24 - k;             // cos(2π−x)=cos x
  if (k > 6) return COS12[12 - k].neg(); // cos(π−x)=−cos x
  return COS12[k];
}
export function sin12(k: number): Surd { return cos12(6 - k); }

/** Ángulo t·π con t racional. Devuelve cos/sin exactos si 12t es entero. */
export function cosPi(t: Q): Surd | null { const k = t.mul(Q.of(12)); return k.isInt() ? cos12(Number(k.n)) : null; }
export function sinPi(t: Q): Surd | null { const k = t.mul(Q.of(12)); return k.isInt() ? sin12(Number(k.n)) : null; }

/** Normaliza t (múltiplo de π) a [0,2). */
export function norm02(t: Q): Q { const two = Q.of(2); const k = t.div(two).floor(); return t.sub(two.mul(new Q(k))); }
/** Normaliza a (−1,1]  (argumento principal). */
export function normPrincipal(t: Q): Q { let r = norm02(t); if (r.cmp(Q.ONE) > 0) r = r.sub(Q.of(2)); return r; }

/** LaTeX de t·π */
export function angleTex(t: Q): string {
  if (t.isZero()) return '0';
  const neg = t.sign() < 0; const a = t.abs();
  const num = a.n === 1n ? '\\pi' : `${a.n}\\pi`;
  const body = a.d === 1n ? num : `\\frac{${num}}{${a.d}}`;
  return (neg ? '-' : '') + body;
}

/** r·cis(tπ) exacto (si 12t entero) */
export function fromPolar(r: Surd, t: Q): CS | null {
  const c = cosPi(t), s = sinPi(t);
  if (!c || !s) return null;
  return new CS(r.mul(c), r.mul(s));
}

/** Módulo exacto: √(a²+b²) si a²+b² es racional. */
export function modulus(z: CS): Surd | null {
  const n = z.norm2().rational();
  return n ? Surd.sqrtQ(n) : null;
}

/** Argumento principal exacto (múltiplo de π/12) o null. */
export function argExact(z: CS): Q | null {
  if (z.isZero()) return null;
  const r = modulus(z); if (!r) return null;
  const v = z.num();
  const k = Math.round(Math.atan2(v.im, v.re) / (Math.PI / 12));
  const t = Q.of(k, 12);
  const w = fromPolar(r, t);
  return w && w.eq(z) ? normPrincipal(t) : null;
}

export function cnumTex(z: Cnum, digits = 4): string {
  const f = (x: number) => (+x.toFixed(digits)).toString();
  if (Math.abs(z.im) < 1e-12) return f(z.re);
  const s = z.im < 0 ? '-' : '+';
  return `${f(z.re)} ${s} ${f(Math.abs(z.im))}i`;
}
