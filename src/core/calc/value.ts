// Calculadora: valores con forma exacta cuando se puede y valor numérico siempre.
//
// Un número lleva a lo sumo una forma exacta: `ex`, un complejo cuyas partes son sumas de radicales con
// coeficientes racionales (q₀ + q₁√m₁ + …), o `pi`, un múltiplo racional de π (los ángulos en radianes).
// Las operaciones que se salen de esas formas (π², ln 2, 2^√2…) conservan solo el valor numérico.
import { Q } from '../numbers/rational';
import { Surd } from '../numbers/surd';
import { CS, type Cnum } from '../complex/complex';

export class CalcError extends Error {}

export interface Num { kind: 'num'; ex: CS | null; pi: Q | null; n: Cnum }
export interface Vec { kind: 'vec'; items: Num[] }
export type Val = Num | Vec;

const C = (re: number, im = 0): Cnum => ({ re, im });

// ── Números grandes ──────────────────────────────────────────────────────────

/** n/d en coma flotante sin perder la escala cuando n o d no caben en un double. */
export function bigRatio(n: bigint, d: bigint): number {
  if (n === 0n) return 0;
  const neg = (n < 0n) !== (d < 0n);
  let a = n < 0n ? -n : n; let b = d < 0n ? -d : d;
  const la = a.toString().length, lb = b.toString().length;
  if (la < 300 && lb < 300) return (neg ? -1 : 1) * (Number(a) / Number(b));
  const e = la - lb - 17;
  if (e > 0) b *= 10n ** BigInt(e); else a *= 10n ** BigInt(-e);
  return (neg ? -1 : 1) * Number(a / b) * 10 ** e;
}
export const qNum = (q: Q) => bigRatio(q.n, q.d);
export function surdNum(s: Surd): number { let v = 0; for (const [m, q] of s.t) v += qNum(q) * Math.sqrt(Number(m)); return v; }
export const csNum = (z: CS): Cnum => C(surdNum(z.re), surdNum(z.im));

/** Límite de tamaño de las formas exactas (dígitos y términos), para que nada se dispare. */
const MAX_DIGITS = 4000, MAX_TERMS = 24;
function surdOk(s: Surd): boolean {
  if (s.t.size > MAX_TERMS) return false;
  for (const [m, q] of s.t) if (m.length + q.n.toString().length + q.d.toString().length > MAX_DIGITS) return false;
  return true;
}
const csOk = (z: CS | null): CS | null => (z && surdOk(z.re) && surdOk(z.im) ? z : null);

// ── Constructores ────────────────────────────────────────────────────────────

export function exact(z: CS | null): Num {
  const ok = csOk(z);
  if (!ok) { if (z) return { kind: 'num', ex: null, pi: null, n: csNum(z) }; throw new Error('exact(null)'); }
  return { kind: 'num', ex: ok, pi: null, n: csNum(ok) };
}
export const ofQ = (q: Q): Num => exact(CS.of(q));
export const ofSurd = (s: Surd): Num => exact(new CS(s, Surd.ZERO));
export const ofInt = (k: number | bigint): Num => ofQ(Q.of(k));
export const ofPi = (q: Q): Num => (q.isZero() ? ofInt(0) : { kind: 'num', ex: null, pi: q, n: C(qNum(q) * Math.PI) });
export const approx = (re: number, im = 0): Num => ({ kind: 'num', ex: null, pi: null, n: C(re, im) });

/** Valor como racional exacto (o null). */
export function asQ(v: Num): Q | null {
  if (!v.ex || !v.ex.im.isZero()) return v.pi?.isZero() ? Q.ZERO : null;
  return v.ex.re.rational();
}
/** Valor como real exacto con radicales (o null). */
export const asSurd = (v: Num): Surd | null => (v.ex && v.ex.im.isZero() ? v.ex.re : null);
export const isRealNum = (v: Num) => Math.abs(v.n.im) <= 1e-12 * Math.max(1, Math.abs(v.n.re)) && (!v.ex || v.ex.im.isZero());
/** Entero exacto (o null). */
export function asInt(v: Num): bigint | null { const q = asQ(v); return q && q.isInt() ? q.n : null; }

// ── Inverso exacto de una suma de radicales ──────────────────────────────────

function smallestPrime(m: bigint): bigint { for (let p = 2n; p * p <= m; p++) if (m % p === 0n) return p; return m; }

/**
 * 1/x con x = q₀ + q₁√m₁ + …: se racionaliza multiplicando por el conjugado respecto de un primo p
 * (cambiar el signo de los términos cuyo radicando es múltiplo de p) hasta que el denominador es racional.
 */
export function surdInv(x: Surd): Surd | null {
  if (x.isZero()) throw new CalcError('División entre cero.');
  let num = Surd.ONE, den = x;
  for (let guard = 0; !den.isRational(); guard++) {
    if (guard > 8 || !surdOk(num) || !surdOk(den)) return null;
    const m = [...den.t.keys()].find(k => k !== '1')!;
    const p = smallestPrime(BigInt(m));
    const conj = new Surd(new Map([...den.t].map(([k, q]) => [k, BigInt(k) % p === 0n ? q.neg() : q] as [string, Q])));
    num = num.mul(conj); den = den.mul(conj);
  }
  const d = den.rational()!;
  return num.scale(d.inv());
}

export function csDiv(a: CS, b: CS): CS | null {
  const n2 = b.norm2();
  if (n2.isZero()) throw new CalcError('División entre cero.');
  const inv = surdInv(n2); if (!inv) return null;
  const t = a.mul(b.conj());
  return new CS(t.re.mul(inv), t.im.mul(inv));
}

// ── Aritmética numérica compleja ─────────────────────────────────────────────

export const cadd = (a: Cnum, b: Cnum) => C(a.re + b.re, a.im + b.im);
export const csub = (a: Cnum, b: Cnum) => C(a.re - b.re, a.im - b.im);
export const cmul = (a: Cnum, b: Cnum) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export function cdiv(a: Cnum, b: Cnum): Cnum {
  const d = b.re * b.re + b.im * b.im;
  if (d === 0) throw new CalcError('División entre cero.');
  return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
}
export const cabs = (a: Cnum) => Math.hypot(a.re, a.im);
export const cexp = (a: Cnum) => { const r = Math.exp(a.re); return a.im === 0 ? C(r) : C(r * Math.cos(a.im), r * Math.sin(a.im)); };
export const clog = (a: Cnum) => C(Math.log(cabs(a)), Math.atan2(a.im, a.re));
export function cpow(a: Cnum, b: Cnum): Cnum {
  if (b.im === 0 && Number.isInteger(b.re) && Math.abs(b.re) <= 1024) {
    if (a.im === 0) return C(a.re ** b.re);
    let r = C(1), base = a, k = Math.abs(b.re);
    while (k) { if (k & 1) r = cmul(r, base); base = cmul(base, base); k >>= 1; }
    return b.re < 0 ? cdiv(C(1), r) : r;
  }
  if (a.re === 0 && a.im === 0) return C(0);
  if (a.im === 0 && a.re > 0 && b.im === 0) return C(a.re ** b.re);
  return cexp(cmul(b, clog(a)));
}
export const csin = (a: Cnum) => C(Math.sin(a.re) * Math.cosh(a.im), Math.cos(a.re) * Math.sinh(a.im));
export const ccos = (a: Cnum) => C(Math.cos(a.re) * Math.cosh(a.im), -Math.sin(a.re) * Math.sinh(a.im));

// ── Operaciones con forma exacta ─────────────────────────────────────────────

export function neg(a: Num): Num {
  if (a.ex) return exact(a.ex.neg());
  if (a.pi) return ofPi(a.pi.neg());
  return approx(-a.n.re, -a.n.im);
}

export function add(a: Num, b: Num, sub = false): Num {
  const bb = sub ? neg(b) : b;
  if (a.ex && bb.ex) return exact(a.ex.add(bb.ex));
  if (a.pi && bb.pi) return ofPi(a.pi.add(bb.pi));
  if (a.pi && bb.ex?.isZero()) return a;
  if (bb.pi && a.ex?.isZero()) return bb;
  return approx(a.n.re + bb.n.re, a.n.im + bb.n.im);
}

export function mul(a: Num, b: Num): Num {
  if (a.ex && b.ex) return exact(a.ex.mul(b.ex));
  const qa = asQ(a), qb = asQ(b);
  if (a.pi && qb) return ofPi(a.pi.mul(qb));
  if (b.pi && qa) return ofPi(b.pi.mul(qa));
  const n = cmul(a.n, b.n);
  return approx(n.re, n.im);
}

export function div(a: Num, b: Num): Num {
  if (b.ex?.isZero() || (cabs(b.n) === 0 && !b.pi)) throw new CalcError('División entre cero.');
  if (a.ex && b.ex) { const z = csDiv(a.ex, b.ex); if (z) return exact(z); }
  const qb = asQ(b);
  if (a.pi && qb) return ofPi(a.pi.div(qb));
  if (a.pi && b.pi) return ofQ(a.pi.div(b.pi));
  const n = cdiv(a.n, b.n);
  return approx(n.re, n.im);
}

/** Raíz k-ésima exacta de un racional ≥ 0 si es una potencia perfecta (o null). */
export function rootQ(q: Q, k: number): Q | null {
  if (q.sign() < 0) return null;
  const r = (x: bigint): bigint | null => {
    if (x < 2n) return x;
    const f = bigRatio(x, 1n) ** (1 / k);
    // Para enteros enormes (más allá de 1e308) se parte de una potencia de 2 por encima de la raíz.
    let g = Number.isFinite(f) ? BigInt(Math.round(f)) : 1n << BigInt(Math.ceil(x.toString(2).length / k));
    for (let i = 0; i < 200; i++) {           // Newton entero
      const gk1 = g ** BigInt(k - 1); if (gk1 === 0n) break;
      const ng = ((BigInt(k - 1) * g) + x / gk1) / BigInt(k);
      if (ng === g || ng === g + 1n || ng === g - 1n) { g = ng; break; }
      g = ng;
    }
    for (const c of [g - 1n, g, g + 1n]) if (c >= 0n && c ** BigInt(k) === x) return c;
    return null;
  };
  const n = r(q.n), d = r(q.d);
  return n !== null && d !== null ? new Q(n, d) : null;
}

/** √z exacto para z real racional (si es negativo, imaginario) o null. */
export function sqrtExact(z: CS): CS | null {
  if (!z.im.isZero()) return null;
  const q = z.re.rational();
  if (q) return q.sign() >= 0 ? new CS(Surd.sqrtQ(q), Surd.ZERO) : new CS(Surd.ZERO, Surd.sqrtQ(q.neg()));
  // √(a + b√m) = √x + √y con x + y = a, 4xy = b²m (desanidar un radical doble)
  if (z.re.t.size === 2 && z.re.t.has('1')) {
    const a = z.re.t.get('1')!; const [[ms, b]] = [...z.re.t].filter(([k]) => k !== '1');
    const disc = a.mul(a).sub(b.mul(b).mul(Q.of(BigInt(ms))));      // a² − b²m = (x − y)²
    const r = rootQ(disc, 2);
    if (r && a.sign() > 0) {
      const x = a.add(r).div(Q.of(2)), y = a.sub(r).div(Q.of(2));
      if (x.sign() >= 0 && y.sign() >= 0) {
        const s = Surd.sqrtQ(x).add(b.sign() < 0 ? Surd.sqrtQ(y).neg() : Surd.sqrtQ(y));
        return new CS(s, Surd.ZERO);
      }
    }
  }
  return null;
}

export function pow(a: Num, b: Num): Num {
  const qb = asQ(b);
  if (qb && a.ex) {
    if (qb.isInt()) {
      const k = qb.n;
      if (a.ex.isZero() && k < 0n) throw new CalcError('División entre cero: 0 elevado a un exponente negativo.');
      const size = [...a.ex.re.t.values(), ...a.ex.im.t.values()].reduce((s, q) => s + q.n.toString().length + q.d.toString().length, 0);
      const terms = a.ex.re.t.size + a.ex.im.t.size;
      const absK = k < 0n ? -k : k;
      if (absK * BigInt(Math.max(size, 1)) <= 20000n && (terms <= 1 || absK <= 64n)) {
        let r: CS | null = CS.ONE, base = a.ex, e = absK;
        while (e > 0n && r) { if (e & 1n) r = csOk(r.mul(base)); e >>= 1n; if (e) { const nb = csOk(base.mul(base)); if (!nb) { r = null; break; } base = nb; } }
        if (r) {
          if (k >= 0n) return exact(r);
          const inv = csDiv(CS.ONE, r); if (inv) return exact(inv);
        }
      }
    } else if (qb.d <= 64n) {
      const base = asQ(a);
      if (base) {
        const k = Number(qb.d), p = qb.n;
        if (base.sign() < 0 && qb.d % 2n === 1n) {        // raíz impar de un negativo: real
          const r = rootQ(base.neg(), k);
          if (r) return pow(ofQ(p % 2n === 0n ? r : r.neg()), ofQ(new Q(p)));
          const m = Math.abs(qNum(base)) ** (qNum(qb));
          return approx(p % 2n === 0n ? m : -m);
        }
        if (base.sign() >= 0) {
          const r = rootQ(base, k);
          if (r) return pow(ofQ(r), ofQ(new Q(p)));
          if (k === 2) { const s = Surd.sqrtQ(base); return pow(ofSurd(s), ofQ(new Q(p))); }
        } else if (k === 2) {
          const s = sqrtExact(a.ex); if (s) return pow(exact(s), ofQ(new Q(p)));
        }
      } else if (qb.d === 2n) {
        const s = sqrtExact(a.ex); if (s) return pow(exact(s), ofQ(new Q(qb.n)));
      }
    }
  }
  const n = cpow(a.n, b.n);
  if (!isFinite(n.re) || !isFinite(n.im)) throw new CalcError('El resultado es demasiado grande.');
  return approx(n.re, Math.abs(n.im) < 1e-14 * Math.max(1, Math.abs(n.re)) ? 0 : n.im);
}
