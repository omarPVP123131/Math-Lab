// Calculadora: el resultado en LaTeX (exacto y decimal), en texto para copiar y en forma polar.
import { Q } from '../numbers/rational';
import { Surd } from '../numbers/surd';
import { angleTex } from '../complex/complex';
import { isRealNum, type Num, type Val } from './value';
import type { AngleMode } from './eval';

const SIG = 10;

/** Decimal de un racional exacto con `sig` cifras significativas, sin pasar por coma flotante. */
function qDecimal(q: Q, sig = SIG): { mant: string; exp: number } | null {
  if (q.isZero()) return { mant: '0', exp: 0 };
  const neg = q.sign() < 0; const n = neg ? -q.n : q.n; const d = q.d;
  // exponente decimal aproximado
  let e = n.toString().length - d.toString().length;
  const scaled = (k: number) => (k >= 0 ? (n * 10n ** BigInt(k)) / d : n / (d * 10n ** BigInt(-k)));
  let digits = scaled(sig - 1 - e);
  if (digits.toString().length > sig) { e++; digits = scaled(sig - 1 - e); }
  if (digits.toString().length < sig) { e--; digits = scaled(sig - 1 - e); }
  // redondeo con la siguiente cifra
  const next = scaled(sig - e) % 10n;
  if (next >= 5n) digits += 1n;
  if (digits.toString().length > sig) { digits /= 10n; e++; }
  const s = digits.toString();
  return { mant: (neg ? '-' : '') + s, exp: e };
}

function fmtParts(mant: string, exp: number): { tex: string; plain: string } {
  const neg = mant.startsWith('-'); const ds = neg ? mant.slice(1) : mant;
  const sign = neg ? '-' : '';
  if (exp >= 12 || exp < -6) {
    const m = (ds[0] + (ds.length > 1 ? '.' + ds.slice(1) : '')).replace(/\.?0+$/, '');
    return { tex: `${sign}${m} \\times 10^{${exp}}`, plain: `${sign}${m}*10^${exp}` };
  }
  let s: string;
  if (exp >= 0) {
    const int = ds.slice(0, exp + 1).padEnd(exp + 1, '0');
    const frac = ds.slice(exp + 1).replace(/0+$/, '');
    s = frac ? `${int}.${frac}` : int;
  } else {
    s = ('0.' + '0'.repeat(-exp - 1) + ds).replace(/0+$/, '').replace(/\.$/, '');
  }
  return { tex: sign + s, plain: sign + s };
}

/** Decimal de un número real en coma flotante con `SIG` cifras significativas. */
export function decimalOf(x: number): { tex: string; plain: string } {
  if (x === 0 || Object.is(x, -0) || Math.abs(x) < 1e-300) return { tex: '0', plain: '0' };
  if (!isFinite(x)) return { tex: '\\infty', plain: 'inf' };
  const [m, e] = x.toExponential(SIG - 1).split('e');
  const mant = m.replace('.', '').replace(/^(-?)/, '$1');
  return fmtParts(mant, Number(e));
}

function realDecimal(n: Num, re = true): { tex: string; plain: string } {
  const q = re && n.ex && n.ex.im.isZero() ? n.ex.re.rational() : null;
  if (q) { const d = qDecimal(q)!; return fmtParts(d.mant, d.exp); }
  return decimalOf(re ? n.n.re : n.n.im);
}

/** Decimal de un número (real o complejo). */
export function numDecimal(n: Num): { tex: string; plain: string } {
  const im = Math.abs(n.n.im) < 1e-12 * Math.max(1, Math.abs(n.n.re)) ? 0 : n.n.im;
  if (!im) return realDecimal(n);
  const re = Math.abs(n.n.re) < 1e-12 * Math.abs(im) ? 0 : n.n.re;
  const b = decimalOf(Math.abs(im));
  const bt = b.plain === '1' ? '' : b.tex, bp = b.plain === '1' ? '' : b.plain;
  if (!re) return { tex: `${im < 0 ? '-' : ''}${bt}i`, plain: `${im < 0 ? '-' : ''}${bp}i` };
  const a = decimalOf(re);
  return { tex: `${a.tex} ${im < 0 ? '-' : '+'} ${bt}i`, plain: `${a.plain} ${im < 0 ? '-' : '+'} ${bp}i` };
}

// ── Texto plano de las formas exactas ────────────────────────────────────────

function surdPlain(s: Surd): string {
  const ts = [...s.t].map(([m, q]) => [BigInt(m), q] as [bigint, Q]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (!ts.length) return '0';
  return ts.map(([m, q], i) => {
    const neg = q.sign() < 0, a = q.abs();
    let body: string;
    if (m === 1n) body = a.toString();
    else body = `${a.n === 1n ? '' : a.n}sqrt(${m})${a.d === 1n ? '' : `/${a.d}`}`;
    return i === 0 ? (neg ? '-' : '') + body : `${neg ? ' - ' : ' + '}${body}`;
  }).join('');
}

function piPlain(q: Q): string {
  const neg = q.sign() < 0, a = q.abs();
  return `${neg ? '-' : ''}${a.n === 1n ? '' : a.n}pi${a.d === 1n ? '' : `/${a.d}`}`;
}

function exactPlain(n: Num): string | null {
  if (n.pi) return piPlain(n.pi);
  if (!n.ex) return null;
  const { re, im } = n.ex;
  if (im.isZero()) return surdPlain(re);
  const iq = im.rational();
  let ip: string;
  if (iq && iq.abs().isOne()) ip = 'i';
  else if (iq && !iq.isInt()) { const b = iq.abs(); ip = `${b.n === 1n ? '' : b.n}i/${b.d}`; }
  else if (im.isCompound()) ip = `(${surdPlain(im.sign() < 0 ? im.neg() : im)})i`;
  else ip = `${surdPlain(im.sign() < 0 ? im.neg() : im)}i`;
  if (ip.includes('sqrt') && !ip.startsWith('(')) ip = ip.replace(/^(.*)i$/, '$1*i').replace(/^(\d*)sqrt\((\d+)\)\*i$/, '$1i*sqrt($2)');
  const neg = im.sign() < 0;
  if (re.isZero()) return (neg ? '-' : '') + ip;
  const rp = surdPlain(re);
  return `${re.isCompound() ? `(${rp})` : rp} ${neg ? '-' : '+'} ${ip}`;
}

function exactTex(n: Num): string | null {
  if (n.pi) return angleTex(n.pi);
  return n.ex ? n.ex.tex() : null;
}

export interface Formatted {
  /** LaTeX principal (exacto si lo hay; si no, decimal) */
  tex: string;
  /** texto para copiar (exacto si lo hay) */
  plain: string;
  /** ¿Hay forma exacta distinta del decimal? */
  exact: boolean;
  /** decimal aproximado (LaTeX y texto) cuando difiere de la forma exacta */
  approxTex?: string;
  approxPlain?: string;
  /** forma polar de un complejo */
  polarTex?: string;
  /** el resultado es un entero largo (para mostrarlo con cifras agrupadas) */
  longInt?: string;
}

function fmtNum(n: Num, mode: AngleMode): Formatted {
  const dec = numDecimal(n);
  const et = exactTex(n), ep = exactPlain(n);
  let out: Formatted;
  if (et && ep) {
    const same = ep === dec.plain;
    out = { tex: et, plain: ep, exact: !same, ...(same ? {} : { approxTex: dec.tex, approxPlain: dec.plain }) };
    const q = n.ex?.im.isZero() ? n.ex.re.rational() : null;
    if (q && q.isInt() && ep.replace('-', '').length > 15) {
      out.longInt = ep; out.approxTex = dec.tex; out.approxPlain = dec.plain; out.exact = true;
    } else if (et.length > 400) {
      out = { tex: dec.tex, plain: ep, exact: true, approxTex: dec.tex, approxPlain: dec.plain };
    }
  } else out = { tex: dec.tex, plain: dec.plain, exact: false };
  if (!isRealNum(n)) {
    const r = Math.hypot(n.n.re, n.n.im), t = Math.atan2(n.n.im, n.n.re);
    const rt = decimalOf(r).tex;
    const k = t / (Math.PI / 12), kk = Math.round(k);
    const nice = Math.abs(k - kk) < 1e-9;
    const tt = mode === 'deg'
      ? (nice ? `${15 * kk}^{\\circ}` : `${decimalOf(t * 180 / Math.PI).tex}^{\\circ}`)
      : (nice ? angleTex(Q.of(kk, 12)) : decimalOf(t).tex);
    out.polarTex = `${rt}\\,\\operatorname{cis}\\left(${tt}\\right)`;
  }
  return out;
}

/** Formato del resultado de la calculadora. */
export function formatVal(v: Val, mode: AngleMode): Formatted {
  if (v.kind === 'num') return fmtNum(v, mode);
  const parts = v.items.map(x => fmtNum(x, mode));
  const ex = parts.some(p => p.exact);
  const tex = `\\left(${parts.map(p => (p.longInt ? p.approxTex! : p.tex)).join(',\\ ')}\\right)`;
  const plain = `(${parts.map(p => p.plain).join(', ')})`;
  const approxTex = `\\left(${parts.map(p => p.approxTex ?? p.tex).join(',\\ ')}\\right)`;
  const approxPlain = `(${parts.map(p => p.approxPlain ?? p.plain).join(', ')})`;
  return ex ? { tex, plain, exact: true, approxTex, approxPlain } : { tex, plain, exact: false };
}
