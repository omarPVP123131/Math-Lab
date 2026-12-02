// Recurrencias por inducción: se da la sucesión por recurrencia y una fórmula cerrada, y se demuestra
// que coinciden. Primer orden (a_{n+1} = p·a_n + q(n)) con inducción simple; segundo orden
// (a_{n+1} = s·a_n − t·a_{n−1}) con inducción fuerte y dos casos base.
import { PolyExp } from '../../../core/numbers/polyexp';
import type { Rng } from '../../rng';
import type { Difficulty, Exercise, Generator, NTarget, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { type At, type Base, P, q, E, conclPart, exprPart, factorAt, hypPart, numPart, plus, polyVTex, powTex, proofExercise } from './shared';

export const inductionRec: Generator = {
  id: 'in-rec', topic: 'induction', title: 'Sucesiones recurrentes',
  description: 'Demostrar por inducción la fórmula cerrada de una sucesión definida por recurrencia: de primer orden (aₙ₊₁ = p·aₙ + q(n)) y de segundo orden, con inducción fuerte.',
  generate(r, d, seed) {
    return recExercise(r, { ...meta(this, seed, d) }, pickRec(r, d));
  },
};

export interface RecFam {
  F: PolyExp;
  FTex: At;
  /** primer orden: a_{n+1} = p·a_n + q(n); segundo orden: a_{n+1} = s·a_n − t·a_{n−1} */
  order: 1 | 2;
  p: number;
  t: number;
  /** q(n) en LaTeX (primer orden; vacío si q = 0) */
  qTex: At;
  hint: string;
}

/** «3a_{n}», «-a_{n}», «a_{n}» */
const ca = (c: number, sub: string) => `${c === 1 ? '' : c === -1 ? '-' : c}a_{${sub}}`;

/** q(n) = F(n+1) − p·F(n) */
const qOf = (f: RecFam) => f.F.shift(1).sub(f.F.scale(q(f.p)));

/** a_{n+1} = p·a_n + B(1 − p), a_n = A·p^{n−1} + B */
function affine(r: Rng): RecFam {
  const p = r.int(2, 5), A = r.nz(-3, 4), B = r.nz(-5, 5);
  const F = PolyExp.exp(q(A, p), q(p)).add(PolyExp.poly(P(B)));
  return {
    F, FTex: (x, o) => `${powTex(A, p, x, o - 1)}${plus(String(B))}`, order: 1, p, t: 0,
    qTex: () => String(B * (1 - p)),
    hint: `Sustituye la hipótesis en la recurrencia y usa $${p}\\cdot ${p}^{k-1} = ${p}^{k}$.`,
  };
}

/** a_{n+1} = a_n + αn + β: fórmula cuadrática. */
function arithSum(r: Rng): RecFam {
  const al = r.int(1, 6), be = r.int(-3, 5), c = r.int(-3, 6);
  // F(n) = c + α(n − 1)n/2 + β(n − 1)
  const Fp = P(c - be, q(2 * be - al, 2), q(al, 2)), F = PolyExp.poly(Fp);
  return {
    F, FTex: (x, o) => polyVTex(Fp, x, o), order: 1, p: 1, t: 0,
    qTex: (x, o) => polyVTex(P(be, al), x, o),
    hint: 'Sustituye la hipótesis en la recurrencia y desarrolla; compara con la fórmula en $k+1$ desarrollada.',
  };
}

/** a_{n+1} = p·a_n + (cn + e), a_n = A·pⁿ + Bn + C */
function affineLinear(r: Rng): RecFam {
  const p = r.int(2, 3), A = r.nz(-2, 3), B = r.nz(-3, 3), C = r.int(-3, 3);
  const F = PolyExp.exp(q(A), q(p)).add(PolyExp.poly(P(C, B)));
  const tail: At = (x, o) => polyVTex(P(C, B), x, o);
  const f: RecFam = {
    F, FTex: (x, o) => `${powTex(A, p, x, o)}${plus(tail(x, o))}`, order: 1, p, t: 0, qTex: () => '',
    hint: `Sustituye la hipótesis, $a_k = ${powTex(A, p, 'k', 0)}${plus(tail('k', 0))}$, en la recurrencia y agrupa: la potencia queda $${powTex(A, p, 'k', 1)}$.`,
  };
  const qp = qOf(f).polyPart;
  return { ...f, qTex: (x, o) => polyVTex(qp, x, o) };
}

/** a_{n+1} = r·a_n + c·r^{n+1}, a_n = (A + cn)·rⁿ */
function polyTimesExp(r: Rng): RecFam {
  const b = r.int(2, 4), c = r.nz(-3, 3), A = r.int(-3, 3);
  const F = new PolyExp([{ r: q(b), p: P(A, c) }]);
  return {
    F, FTex: (x, o) => `${factorAt(P(A, c), x, o)}\\cdot ${b}^{${E(x, o)}}`, order: 1, p: b, t: 0,
    qTex: (x, o) => `${c === 1 ? '' : c === -1 ? '-' : `${c}\\cdot `}${b}^{${E(x, o + 1)}}`,
    hint: `Saca factor común $${b}^{k+1}$ después de sustituir la hipótesis.`,
  };
}

/** a_{n+1} = 2a_n + q(n) con q cuadrático: a_n = A·2ⁿ + (polinomio de grado 2). */
function affineQuad(r: Rng): RecFam {
  const A = r.nz(-2, 3), Pp = P(r.int(-3, 3), r.int(-3, 3), r.nz(-2, 2));
  const F = PolyExp.exp(q(A), q(2)).add(PolyExp.poly(Pp));
  const f: RecFam = {
    F, FTex: (x, o) => `${powTex(A, 2, x, o)}${plus(polyVTex(Pp, x, o))}`, order: 1, p: 2, t: 0, qTex: () => '',
    hint: 'Sustituye la hipótesis, desarrolla $(k+1)^{2}$ en la fórmula de $k+1$ y compara término a término.',
  };
  const qp = qOf(f).polyPart;
  return { ...f, qTex: (x, o) => polyVTex(qp, x, o) };
}

/** Segundo orden con raíces distintas: a_n = A·r₁ⁿ + B·r₂ⁿ. */
function secondDistinct(r: Rng): RecFam {
  for (;;) {
    const r1 = r.pick([-1, 2, 3, 4]), r2 = r.pick([-2, -1, 2, 3]), A = r.nz(-3, 3), B = r.nz(-3, 3);
    if (r1 <= r2 || r1 + r2 === 0) continue;
    const F = PolyExp.exp(q(A), q(r1)).add(PolyExp.exp(q(B), q(r2)));
    return {
      F, FTex: (x, o) => `${powTex(A, r1, x, o)}${plus(powTex(B, r2, x, o))}`, order: 2, p: r1 + r2, t: r1 * r2, qTex: () => '',
      hint: `Las bases $${r1}$ y $${r2}$ cumplen $r^{2} = ${ca(r1 + r2, '').replace('a_{}', 'r')}${plus(String(-r1 * r2))}$; úsalo para agrupar las potencias de cada base.`,
    };
  }
}

/** Segundo orden con raíz doble: a_n = (A + Bn)·rⁿ. */
function secondDouble(r: Rng): RecFam {
  const b = r.pick([2, 3, -2]), A = r.int(-3, 3), B = r.nz(-2, 3);
  const F = new PolyExp([{ r: q(b), p: P(A, B) }]);
  const base = b < 0 ? `\\left(${b}\\right)` : String(b);
  return {
    F, FTex: (x, o) => `${factorAt(P(A, B), x, o)}\\cdot ${base}^{${E(x, o)}}`, order: 2, p: 2 * b, t: b * b, qTex: () => '',
    hint: `Saca factor común $${base}^{k-1}$ después de sustituir las dos hipótesis.`,
  };
}

export function pickRec(r: Rng, d: Difficulty): RecFam {
  const k = r.int(0, 2);
  if (d === 1) return k === 2 ? arithSum(r) : affine(r);
  if (d === 2) return k === 2 ? polyTimesExp(r) : affineLinear(r);
  return k === 0 ? secondDistinct(r) : k === 1 ? secondDouble(r) : affineQuad(r);
}

function recExercise(r: Rng, base: Base, f: RecFam): Exercise {
  const { F, FTex, order } = f;
  const strong = order === 2, n0 = 1;
  const stmt = (x: string, o: number) => `a_{${E(x, o)}} = ${FTex(x, o)}`;
  const a1 = F.eval(1), a2 = F.eval(2);
  for (let n = 1; n <= 12; n++) {
    const want = F.eval(n + 1);
    const got = order === 1 ? F.eval(n).mul(q(f.p)).add(qOf(f).eval(n)) : n >= 2 ? F.eval(n).mul(q(f.p)).sub(F.eval(n - 1).mul(q(f.t))) : want;
    if (!got.eq(want)) throw new Error('in-rec: la fórmula no cumple la recurrencia');
  }
  const qt = f.qTex('n', 0);
  const rec = order === 1
    ? `a_{n+1} = ${ca(f.p, 'n')}${qt && qt !== '0' ? plus(qt) : ''}`
    : `a_{n+1} = ${ca(f.p, 'n')}${plus(ca(-f.t, 'n-1'))}`;
  const init = order === 1 ? `a_{1} = ${a1.tex()}` : `a_{1} = ${a1.tex()},\\ a_{2} = ${a2.tex()}`;
  const subst = order === 1
    ? `${ca(f.p, 'k')}${qt && qt !== '0' ? plus(f.qTex('k', 0)) : ''} = ${f.p === 1 ? FTex('k', 0) : `${f.p}\\left(${FTex('k', 0)}\\right)`}${qt && qt !== '0' ? plus(f.qTex('k', 0)) : ''}`
    : `${ca(f.p, 'k')}${plus(ca(-f.t, 'k-1'))} = ${f.p === 1 ? '' : f.p === -1 ? '-' : `${f.p}`}\\left(${FTex('k', 0)}\\right) ${f.t > 0 ? '-' : '+'} ${Math.abs(f.t) === 1 ? '' : Math.abs(f.t)}\\left(${FTex('k', -1)}\\right)`;
  const next = F.shift(1);
  const traps: Trap<NTarget>[] = [
    { value: F, message: 'Esa expresión es $a_k$; se pide $a_{k+1}$.' },
    { value: F.scale(q(f.p)), message: order === 1 ? 'Falta sumar el término $q(k)$ de la recurrencia.' : `Falta el término con $a_{k-1}$.` },
  ];
  const parts = [
    numPart('base', 'Caso base', strong
      ? `Hay dos casos base. Calcula el valor de la fórmula en $n = 2$ (debe coincidir con $a_2$).`
      : `Calcula el valor de la fórmula en $n = ${n0}$ (debe coincidir con $a_{${n0}}$).`,
    strong ? a2 : a1, strong ? [{ value: a1, message: 'Ese es el valor en $n = 1$; se pide el segundo caso base, $n = 2$.' }] : [{ value: F.eval(0), message: 'Ese es el valor de la fórmula en $n = 0$; la sucesión empieza en $n = 1$.' }],
    strong ? 'Valor para $n = 2$' : `Valor para $n = ${n0}$`),
    hypPart(r, stmt, n0, strong),
    exprPart('step', 'Paso inductivo',
      `Sustituye la hipótesis en la recurrencia, $a_{k+1} = ${subst}$, simplifica y escribe $a_{k+1}$ en función de $k$.`,
      next, FTex('k', 1), traps, '$a_{k+1}$'),
    conclPart(r, n0, { strong }),
  ];
  const steps: Step[] = [
    { text: `Sea $P(n)$ el enunciado:`, math: stmt('n', 0) },
    { text: strong ? '**Casos base** ($n = 1$ y $n = 2$): la recurrencia usa los dos términos anteriores, así que se comprueban dos valores.' : `**Caso base** ($n = ${n0}$):`,
      math: strong ? `\\left.${FTex('n', 0)}\\right|_{n=1} = ${a1.tex()} = a_{1}, \\qquad \\left.${FTex('n', 0)}\\right|_{n=2} = ${a2.tex()} = a_{2}` : `\\left.${FTex('n', 0)}\\right|_{n=${n0}} = ${a1.tex()} = a_{${n0}}` },
    strong
      ? { text: '**Hipótesis de inducción (fuerte):** para un entero $k \\ge 2$ fijo, la fórmula vale para todos los índices hasta $k$; en particular,', math: `${stmt('k', -1)}, \\qquad ${stmt('k', 0)}` }
      : { text: `**Hipótesis de inducción:** para un entero $k \\ge ${n0}$ fijo,`, math: stmt('k', 0) },
    { text: `**Paso inductivo:** por la recurrencia${strong ? ' (válida porque $k \\ge 2$)' : ''} y la hipótesis,`, math: `a_{k+1} = ${subst}` },
    { text: 'Se simplifica y se reconoce la fórmula en $k+1$:', math: `a_{k+1} = ${next.tex('k')} = ${FTex('k', 1)}` },
    { text: `**Conclusión:** ${strong ? '$P(1)$ y $P(2)$ son verdaderas y $P(k-1)$, $P(k)$ implican $P(k+1)$' : `$P(${n0})$ es verdadera y $P(k) \\Rightarrow P(k+1)$`}; por el principio de inducción${strong ? ' (fuerte)' : ''}, $${stmt('n', 0)}$ para todo $n \\ge 1$.` },
  ];
  return proofExercise(base, {
    prompt: `La sucesión $(a_n)$ está definida por $${init}$ y $${rec}$ para $n \\ge ${strong ? 2 : 1}$. Demuestra por inducción que, para todo $n \\ge 1$:`,
    display: stmt('n', 0),
    parts,
    hints: [strong ? 'La recurrencia usa $a_k$ y $a_{k-1}$: supón la fórmula para ambos (inducción fuerte).' : 'En el paso inductivo, escribe $a_{k+1}$ con la recurrencia y sustituye $a_k$ por la fórmula.', f.hint],
    steps,
  });
}
