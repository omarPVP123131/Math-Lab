// Utilidades compartidas por los generadores de números complejos.
import { CS, angleTex, argExact, fromPolar, modulus, normPrincipal } from '../../../core/complex/complex';
import { Q } from '../../../core/numbers/rational';
import { Surd } from '../../../core/numbers/surd';
import type { Step } from '../../types';
import type { Rng } from '../../rng';
import { lit } from './cexpr';

/** Entero gaussiano aleatorio con partes en [−m, m]. */
export const gz = (r: Rng, m: number, nonzeroIm = true) => CS.of(r.int(-m, m), nonzeroIm ? r.nz(-m, m) : r.int(-m, m));
/** Literal gaussiano aleatorio para árboles de expresión. */
export const Lr = (r: Rng, m: number) => lit(gz(r, m));

// ===================== utilidades polares =====================
export interface NiceZ { z: CS; r: Surd; t: Q }
/** Complejo "bonito" con argumento múltiplo de π/4 o π/6. */
export function niceComplex(r: Rng, opts: { quarters?: boolean; sixths?: boolean; axes?: boolean; scale?: number[] }): NiceZ {
  const ks: number[] = [];
  for (let k = 0; k < 24; k++) {
    if (k % 6 === 0 && opts.axes) ks.push(k);
    else if (k % 3 === 0 && k % 6 !== 0 && opts.quarters) ks.push(k);
    else if (k % 2 === 0 && k % 6 !== 0 && opts.sixths) ks.push(k);
  }
  const k = r.pick(ks);
  const t = normPrincipal(Q.of(k, 12));
  // módulo: para π/4 usar s√2 (componentes enteras); para π/6 usar 2s
  let rr: Surd;
  const s = r.pick(opts.scale ?? [1, 2, 3]);
  if (k % 6 === 0) rr = Surd.rat(r.int(1, 6));
  else if (k % 3 === 0) rr = Surd.sqrtInt(2n, Q.of(s));
  else rr = Surd.rat(2 * s);
  const z = fromPolar(rr, t)!;
  return { z, r: rr, t };
}
export const polarTex = (r: Surd, t: Q) => {
  const rt = r.rational()?.isOne() ? '' : (r.isCompound() ? `\\left(${r.tex()}\\right)` : r.tex());
  return `${rt}\\left(\\cos ${angleTexP(t)} + i\\sin ${angleTexP(t)}\\right)`;
};
export const angleTexP = (t: Q) => { const a = angleTex(t); return t.sign() < 0 ? `\\left(${a}\\right)` : a; };
export const expTex = (r: Surd, t: Q) => {
  const rc = r.rational()?.isOne() ? '' : (r.isCompound() ? `\\left(${r.tex()}\\right)` : r.tex());
  if (t.isZero()) return r.tex();
  // Exponente en una sola línea (2\pi i/3) para que sea legible a tamaño de superíndice.
  const a = t.abs();
  const num = `${a.n === 1n ? '' : a.n}\\pi i`;
  return `${rc}e^{${t.sign() < 0 ? '-' : ''}${num}${a.d === 1n ? '' : `/${a.d}`}}`;
};
/** término  coef·var  con signo, p.ej. "+ 3z", "- iz", "+ (2-i)z" */
export function coefTerm(c: CS, v: string): string {
  if (c.isZero()) return '';
  const two = !c.re.isZero() && !c.im.isZero();
  if (two) return `+ \\left(${c.tex()}\\right)${v}`;
  const t = c.tex();
  const neg = t.startsWith('-');
  let body = neg ? t.slice(1) : t;
  if (body === '1' && v) body = '';
  return `${neg ? '-' : '+'} ${body}${v}`;
}

export function quadrantText(z: CS): string {
  const a = z.re.sign(), b = z.im.sign();
  if (b === 0) return a > 0 ? 'sobre el eje real positivo' : 'sobre el eje real negativo';
  if (a === 0) return b > 0 ? 'sobre el eje imaginario positivo' : 'sobre el eje imaginario negativo';
  if (a > 0 && b > 0) return 'en el cuadrante I';
  if (a < 0 && b > 0) return 'en el cuadrante II';
  if (a < 0 && b < 0) return 'en el cuadrante III';
  return 'en el cuadrante IV';
}

/** Pasos para pasar z (exacto) a forma polar. */
export function toPolarSteps(z: CS, name = 'z'): { steps: Step[]; r: Surd; t: Q } {
  const r = modulus(z)!; const t = argExact(z)!;
  const steps: Step[] = [];
  const a = z.re, b = z.im;
  const sq = (s: Surd) => (s.sign() < 0 || s.isCompound() || !s.isRational()) ? `\\left(${s.tex()}\\right)` : s.tex();
  steps.push({ text: `Módulo de $${name} = ${z.tex()}$:`, math: `\\begin{aligned} |${name}| &= \\sqrt{${sq(a)}^2 + ${sq(b)}^2} \\\\ &= \\sqrt{${z.norm2().tex()}} = ${r.tex()} \\end{aligned}` });
  if (!a.isZero() && !b.isZero()) {
    const ref = argExact(new CS(a.sign() < 0 ? a.neg() : a, b.sign() < 0 ? b.neg() : b))!;
    const ratio = b.mul(a.inv() ?? Surd.ONE);
    steps.push({ text: `El punto está ${quadrantText(z)}. Ángulo de referencia:`, math: `\\begin{aligned} \\alpha &= \\arctan\\left|\\dfrac{${b.tex()}}{${a.tex()}}\\right| \\\\ &= \\arctan\\left(${(ratio.sign() < 0 ? ratio.neg() : ratio).tex()}\\right) = ${angleTex(ref)} \\end{aligned}` });
    const quad = a.sign() > 0 ? (b.sign() > 0 ? 'I' : 'IV') : (b.sign() > 0 ? 'II' : 'III');
    const rule = { I: '\\theta = \\alpha', II: '\\theta = \\pi - \\alpha', III: '\\theta = -\\pi + \\alpha', IV: '\\theta = -\\alpha' }[quad];
    steps.push({ text: `Ajustamos según el cuadrante ${quad} (argumento principal en $(-\\pi, \\pi]$):`, math: `${rule} = ${angleTex(t)}` });
  } else {
    steps.push({ text: `El punto está ${quadrantText(z)}, así que el argumento es directo:`, math: `\\theta = ${angleTex(t)}` });
  }
  return { steps, r, t };
}
