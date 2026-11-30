// Evaluación de AST complejo: exacta (CS) cuando es posible + numérica siempre.
import { Q } from '../numbers/rational';
import { Surd } from '../numbers/surd';
import { CS, Cnum, cos12, sin12, modulus } from './complex';
import { Ast, ParseError } from '../parsing';

export interface Val { ex: CS | null; n: Cnum }

// ---- aritmética numérica compleja ----
const C = (re: number, im = 0): Cnum => ({ re, im });
const cadd = (a: Cnum, b: Cnum) => C(a.re + b.re, a.im + b.im);
const csub = (a: Cnum, b: Cnum) => C(a.re - b.re, a.im - b.im);
const cmul = (a: Cnum, b: Cnum) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const cdiv = (a: Cnum, b: Cnum) => { const d = b.re * b.re + b.im * b.im; if (d === 0) throw new ParseError('División entre cero'); return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
const cabs = (a: Cnum) => Math.hypot(a.re, a.im);
const cexp = (a: Cnum) => { const r = Math.exp(a.re); return C(r * Math.cos(a.im), r * Math.sin(a.im)); };
const clog = (a: Cnum) => C(Math.log(cabs(a)), Math.atan2(a.im, a.re));
const cpow = (a: Cnum, b: Cnum): Cnum => {
  if (b.im === 0 && Number.isInteger(b.re) && Math.abs(b.re) <= 64) {
    let r = C(1); const n = Math.abs(b.re); for (let i = 0; i < n; i++) r = cmul(r, a);
    return b.re < 0 ? cdiv(C(1), r) : r;
  }
  if (a.re === 0 && a.im === 0) return C(0);
  return cexp(cmul(b, clog(a)));
};
const ccos = (a: Cnum) => C(Math.cos(a.re) * Math.cosh(a.im), -Math.sin(a.re) * Math.sinh(a.im));
const csin = (a: Cnum) => C(Math.sin(a.re) * Math.cosh(a.im), Math.cos(a.re) * Math.sinh(a.im));

const isReal = (z: Cnum) => Math.abs(z.im) < 1e-12 * Math.max(1, Math.abs(z.re));

/** Si θ (real) es múltiplo de π/12 devuelve k (θ = kπ/12). */
function pi12(theta: Cnum): number | null {
  if (!isReal(theta)) return null;
  const x = theta.re / (Math.PI / 12);
  const k = Math.round(x);
  return Math.abs(x - k) < 1e-9 ? k : null;
}

export function evaluate(a: Ast): Val {
  switch (a.k) {
    case 'num': return { ex: CS.of(a.v), n: C(a.v.toNumber()) };
    case 'i': return { ex: CS.I, n: C(0, 1) };
    case 'pi': return { ex: null, n: C(Math.PI) };
    case 'e': return { ex: null, n: C(Math.E) };
    case 'var': throw new ParseError(`La variable "${a.name}" no tiene valor. Escribe sólo el número.`);
    case 'neg': { const x = evaluate(a.a); return { ex: x.ex?.neg() ?? null, n: C(-x.n.re, -x.n.im) }; }
    case 'add': case 'sub': {
      const x = evaluate(a.a), y = evaluate(a.b);
      const ex = x.ex && y.ex ? (a.k === 'add' ? x.ex.add(y.ex) : x.ex.sub(y.ex)) : null;
      return { ex, n: a.k === 'add' ? cadd(x.n, y.n) : csub(x.n, y.n) };
    }
    case 'pm': throw new ParseError('± sólo se permite al escribir varias soluciones');
    case 'mul': {
      const x = evaluate(a.a), y = evaluate(a.b);
      return { ex: x.ex && y.ex ? x.ex.mul(y.ex) : null, n: cmul(x.n, y.n) };
    }
    case 'div': {
      const x = evaluate(a.a), y = evaluate(a.b);
      if (cabs(y.n) < 1e-300) throw new ParseError('División entre cero');
      let ex: CS | null = null;
      if (x.ex && y.ex) { try { ex = x.ex.div(y.ex); } catch { ex = null; } }
      return { ex, n: cdiv(x.n, y.n) };
    }
    case 'pow': {
      // e^{iθ}
      if (a.a.k === 'e') {
        const y = evaluate(a.b);
        const n = cexp(y.n);
        let ex: CS | null = null;
        if (Math.abs(y.n.re) < 1e-12) { const k = pi12(C(y.n.im)); if (k !== null) ex = new CS(cos12(k), sin12(k)); }
        else if (y.ex && y.ex.isZero()) ex = CS.ONE;
        return { ex, n };
      }
      const x = evaluate(a.a), y = evaluate(a.b);
      let ex: CS | null = null;
      const yq = y.ex && y.ex.im.isZero() ? y.ex.re.rational() : null;
      if (x.ex && yq && yq.isInt() && Math.abs(Number(yq.n)) <= 200) ex = x.ex.pow(Number(yq.n));
      else if (x.ex && yq && yq.eq(Q.of(1, 2)) && x.ex.im.isZero()) ex = sqrtExact(x.ex);
      return { ex, n: cpow(x.n, y.n) };
    }
    case 'sqrt': {
      const x = evaluate(a.a);
      if (a.n) {
        const k = evaluate(a.n);
        const n = cpow(x.n, cdiv(C(1), k.n));
        return { ex: null, n };
      }
      const ex = x.ex && x.ex.im.isZero() ? sqrtExact(x.ex) : null;
      const n = isReal(x.n) && x.n.re < 0 ? C(0, Math.sqrt(-x.n.re)) : cpow(x.n, C(0.5));
      return { ex, n };
    }
    case 'abs': {
      const x = evaluate(a.a);
      const m = x.ex ? modulus(x.ex) : null;
      return { ex: m ? new CS(m, Surd.ZERO) : null, n: C(cabs(x.n)) };
    }
    case 'conj': { const x = evaluate(a.a); return { ex: x.ex?.conj() ?? null, n: C(x.n.re, -x.n.im) }; }
    case 'fn': {
      const x = evaluate(a.a);
      const k = pi12(x.n);
      switch (a.name) {
        case 'cos': return { ex: k !== null ? new CS(cos12(k), Surd.ZERO) : null, n: ccos(x.n) };
        case 'sin': return { ex: k !== null ? new CS(sin12(k), Surd.ZERO) : null, n: csin(x.n) };
        case 'cis': return { ex: k !== null ? new CS(cos12(k), sin12(k)) : null, n: cadd(ccos(x.n), cmul(C(0, 1), csin(x.n))) };
        case 'tan': { const n = cdiv(csin(x.n), ccos(x.n)); return { ex: null, n }; }
        case 'exp': {
          const n = cexp(x.n);
          let ex: CS | null = null;
          if (Math.abs(x.n.re) < 1e-12) { const kk = pi12(C(x.n.im)); if (kk !== null) ex = new CS(cos12(kk), sin12(kk)); }
          return { ex, n };
        }
        case 'ln': case 'log': return { ex: null, n: clog(x.n) };
        case 'Re': return { ex: x.ex ? new CS(x.ex.re, Surd.ZERO) : null, n: C(x.n.re) };
        case 'Im': return { ex: x.ex ? new CS(x.ex.im, Surd.ZERO) : null, n: C(x.n.im) };
        case 'arg': case 'Arg': return { ex: null, n: C(Math.atan2(x.n.im, x.n.re)) };
      }
      throw new ParseError(`Función no soportada: ${a.name}`);
    }
  }
}

function sqrtExact(z: CS): CS | null {
  const q = z.re.rational(); if (!q) return null;
  if (q.sign() >= 0) return new CS(Surd.sqrtQ(q), Surd.ZERO);
  return new CS(Surd.ZERO, Surd.sqrtQ(q.neg()));
}

/** Compara dos valores: exacto si ambos tienen forma exacta, si no numérico (tolerancia relativa 1e-9). */
export function sameValue(v: Val, target: CS): { equal: boolean; exact: boolean } {
  if (v.ex) return { equal: v.ex.eq(target), exact: true };
  const t = target.num();
  const err = Math.hypot(v.n.re - t.re, v.n.im - t.im);
  return { equal: err <= 1e-9 * Math.max(1, Math.hypot(t.re, t.im)), exact: false };
}

export function numClose(a: number, b: number) { return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); }
