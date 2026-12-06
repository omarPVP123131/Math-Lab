// Puntos críticos, extremos locales y concavidad de un polinomio (criterios de la primera y de la
// segunda derivada). Nivel normal: cúbica con puntos críticos enteros, como x³ − 6x² + 9x + 1. Nivel intermedio:
// cuártica; simétrica como x⁴ − 4x² (puntos críticos ±√k, inflexión ±√(k/3)) o con tres puntos
// críticos enteros e inflexión (s ± √D)/3. Nivel difícil: cuártica con un factor doble en f′, que da un
// punto crítico que no es extremo (la derivada no cambia de signo) y donde la segunda derivada no decide.
import type { Generator, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { iv, normalize, point, toTex, type Interval, type RealSet } from '../../../core/sets/intervals';
import { type Base, P, T, q, lin, deriv, multiExercise, cx, rq, sqrtQ, quadRoots, realsPart, signTable, type Real } from './shared';

type Factor = { tex: string; f: (x: number) => number };
interface Case {
  f: Poly;
  /** puntos críticos, de menor a mayor, con su valor exacto si es racional */
  crit: Real[];
  critQ?: Q[];
  /** f(c) en LaTeX, en el orden de crit */
  vals: string[];
  fpTex: string;
  fpFactors: Factor[];
  /** cómo se resuelve f′(x) = 0 */
  solve: string;
  fppTex: string;
  fppFactors: Factor[];
  solve2: string;
  infl: Real[];
  inflQ?: Q[];
  /** puntos críticos donde f′ no cambia de signo (factor doble) */
  flat?: Real;
  critTraps: Trap<Real[]>[];
  inflTraps: Trap<Real[]>[];
}

/** «(x - 3)», «x», «(x + 1)». */
const lf = (r: Q) => (r.isZero() ? 'x' : `(${T(lin(r))})`);
const lfn = (r: number): Factor => ({ tex: lf(q(r)), f: x => x - r });
const constF = (c: number): Factor[] => (c < 0 ? [{ tex: `${c}`, f: () => c }] : []);
const asc = (a: number, b: number) => a - b;

/** Nivel normal: f′ = 3a(x − p)(x − q). */
function cubic(r: Rng): Case {
  for (;;) {
    const a = r.pick([1, 1, 1, -1, -1, 2, -2]);
    const [p, s] = [r.int(-4, 4), r.int(-4, 5)].sort(asc);
    if (p === s || (a % 2 !== 0 && (p + s) % 2 !== 0)) continue;
    const c = r.int(-6, 8);
    const f = P(c, 3 * a * p * s, q(-3 * a * (p + s), 2), a);
    const m = q(p + s, 2);
    return {
      f, crit: [rq(q(p)), rq(q(s))], critQ: [q(p), q(s)],
      vals: [f.eval(q(p)).tex(), f.eval(q(s)).tex()],
      fpTex: cx(q(3 * a), `${lf(q(p))}${lf(q(s))}`), fpFactors: [...constF(3 * a), lfn(p), lfn(s)],
      solve: `${lf(q(p))}${lf(q(s))} = 0 \\iff x = ${p} \\ \\text{o}\\ x = ${s}`,
      fppTex: cx(q(6 * a), lf(m)), fppFactors: [...constF(6 * a), { tex: lf(m), f: x => x - m.toNumber() }],
      solve2: `${cx(q(6 * a), lf(m))} = 0 \\iff x = ${m.tex()}`,
      infl: [rq(m)], inflQ: [m],
      critTraps: [{ value: [rq(m)], message: "Los puntos críticos son las soluciones de $f'(x) = 0$; las de $f''(x) = 0$ son candidatos a puntos de inflexión." }],
      inflTraps: [{ value: [rq(q(p)), rq(q(s))], message: "Los puntos de inflexión salen de $f''(x) = 0$ (y de que $f''$ cambie de signo), no de $f'(x) = 0$." }],
    };
  }
}

/** Nivel 2a: f = a(x⁴ − 2kx²) + c, como x⁴ − 4x². */
function biquadratic(r: Rng): Case {
  const a = r.pick([1, 1, -1, 2, -2]);
  const k = r.pick([1, 2, 2, 3, 4, 5, 6, 8, 9]);
  const c = r.int(-5, 6);
  const f = P(c, 0, -2 * a * k, 0, a);
  const sk = sqrtQ(q(k)), si = sqrtQ(q(k, 3));
  const kq = q(k, 3).tex();
  const neg = (x: Real): Real => ({ tex: x.tex.startsWith('-') ? x.tex.slice(1) : `-${x.tex}`, v: -x.v });
  const square = Number.isInteger(Math.sqrt(k));
  const b = Math.sqrt(k);
  const fac2: Factor[] = square ? [lfn(-b), lfn(b)] : [{ tex: `(x^{2} - ${k})`, f: x => x * x - k }];
  const crit = [neg(sk), rq(Q.ZERO), sk];
  return {
    f, crit, critQ: square ? [q(-b), Q.ZERO, q(b)] : undefined,
    vals: [q(c - a * k * k).tex(), q(c).tex(), q(c - a * k * k).tex()],
    fpTex: cx(q(4 * a), `x${square ? `${lf(q(-b))}${lf(q(b))}` : `\\left(x^{2} - ${k}\\right)`}`),
    fpFactors: [...constF(4 * a), { tex: 'x', f: x => x }, ...fac2],
    solve: `x = 0 \\quad\\text{o}\\quad x^{2} = ${k} \\iff x = 0,\\ x = \\pm ${sk.tex}`,
    fppTex: cx(q(4 * a), `\\left(3x^{2} - ${k}\\right)`), fppFactors: [...constF(4 * a), { tex: `(3x^{2} - ${k})`, f: x => 3 * x * x - k }],
    solve2: `3x^{2} = ${k} \\iff x^{2} = ${kq} \\iff x = \\pm\\sqrt{${kq}}${k % 3 === 0 && !Number.isInteger(Math.sqrt(k / 3)) ? '' : ` = \\pm ${si.tex}`}`,
    infl: [neg(si), si],
    critTraps: [
      { value: [neg(sk), sk], message: `Al resolver $${cx(q(4 * a), `x\\left(x^{2} - ${k}\\right)`)} = 0$ no dividas entre $x$: $x = 0$ también es solución.` },
      { value: [rq(Q.ZERO), sk], message: `$x^{2} = ${k}$ tiene dos soluciones: $x = \\pm ${sk.tex}$.` },
      { value: [neg(si), si], message: "Los puntos críticos son las soluciones de $f'(x) = 0$; las de $f''(x) = 0$ son candidatos a puntos de inflexión." },
    ],
    inflTraps: [
      { value: [si], message: `$x^{2} = ${kq}$ tiene dos soluciones, una positiva y otra negativa.` },
      { value: crit, message: "Los puntos de inflexión salen de $f''(x) = 0$ (y de que $f''$ cambie de signo), no de $f'(x) = 0$." },
      { value: [neg(sqrtQ(q(k * 3))), sqrtQ(q(k * 3))], message: `Revisa el despeje: de $3x^{2} = ${k}$ sale $x^{2} = ${kq}$, no $x^{2} = ${3 * k}$.` },
    ],
  };
}

/** Nivel 2b: f′ = 4a(x − p)(x − q)(x − r). */
function threeRoots(r: Rng): Case {
  for (;;) {
    const ps = r.sample([-3, -2, -1, 0, 1, 2, 3, 4], 3).sort(asc);
    const [p, s, t] = ps;
    const S = p + s + t, Tt = p * s + s * t + t * p, Pr = p * s * t;
    const a = S % 3 === 0 ? r.pick([1, -1]) : r.pick([3, -3]);
    if (Math.abs(a) === 3 && Math.max(...ps.map(Math.abs)) > 3) continue;
    const c = r.int(-4, 6);
    const f = P(c, -4 * a * Pr, 2 * a * Tt, q(-4 * a * S, 3), a);
    const infl = quadRoots(3, -2 * S, Tt);
    const inflQ = infl.every(x => x.q) ? infl.map(x => x.q!) : undefined;
    const g = P(Tt, -2 * S, 3);
    return {
      f, crit: ps.map(x => rq(q(x))), critQ: ps.map(x => q(x)),
      vals: ps.map(x => f.eval(q(x)).tex()),
      fpTex: cx(q(4 * a), ps.map(x => lf(q(x))).join('')), fpFactors: [...constF(4 * a), ...ps.map(lfn)],
      solve: `${ps.map(x => lf(q(x))).join('')} = 0 \\iff x = ${p},\\ x = ${s}\\ \\text{o}\\ x = ${t}`,
      fppTex: cx(q(4 * a), `\\left(${T(g)}\\right)`), fppFactors: [...constF(4 * a), { tex: `(${T(g)})`, f: x => 3 * x * x - 2 * S * x + Tt }],
      solve2: `${T(g)} = 0 \\iff x = \\frac{${2 * S} \\pm \\sqrt{${4 * S * S} - ${12 * Tt < 0 ? `(${12 * Tt})` : 12 * Tt}}}{6} \\iff x = ${infl[0].tex}\\ \\text{o}\\ x = ${infl[1].tex}`,
      infl, inflQ,
      critTraps: [{ value: infl, message: "Los puntos críticos son las soluciones de $f'(x) = 0$; las de $f''(x) = 0$ son candidatos a puntos de inflexión." }],
      inflTraps: [{ value: ps.map(x => rq(q(x))), message: "Los puntos de inflexión salen de $f''(x) = 0$ (y de que $f''$ cambie de signo), no de $f'(x) = 0$." }],
    };
  }
}

/** Nivel difícil: f′ = 4a(x − p)²(x − q); en p no hay extremo. */
function doubleRoot(r: Rng): Case {
  for (;;) {
    const p = r.int(-3, 3), s = r.int(-3, 3);
    if (p === s) continue;
    const a = (2 * p + s) % 3 === 0 ? (p < s ? 1 : -1) : (p < s ? 3 : -3);
    const c = r.int(-4, 6);
    const f = P(c, -4 * a * p * p * s, 2 * a * (p * p + 2 * p * s), q(-4 * a * (2 * p + s), 3), a);
    const rr = q(p + 2 * s, 3);
    const crit = [q(p), q(s)].sort((x, y) => x.cmp(y));
    const infl = [q(p), rr].sort((x, y) => x.cmp(y));
    const g = P(-(p + 2 * s), 3);
    const sq = p === 0 ? 'x^{2}' : `${lf(q(p))}^{2}`;
    return {
      f, crit: crit.map(rq), critQ: crit, vals: crit.map(x => f.eval(x).tex()),
      fpTex: cx(q(4 * a), `${sq}${lf(q(s))}`),
      fpFactors: [...constF(4 * a), { tex: sq, f: x => (x - p) ** 2 }, lfn(s)],
      solve: `${sq}${lf(q(s))} = 0 \\iff x = ${p}\\ \\text{(raíz doble)}\\ \\text{o}\\ x = ${s}`,
      fppTex: cx(q(4 * a), `${lf(q(p))}\\left(${T(g)}\\right)`),
      fppFactors: [...constF(4 * a), lfn(p), { tex: `(${T(g)})`, f: x => 3 * x - (p + 2 * s) }],
      solve2: `${lf(q(p))}\\left(${T(g)}\\right) = 0 \\iff x = ${p}\\ \\text{o}\\ x = ${rr.tex()}`,
      infl: infl.map(rq), inflQ: infl, flat: rq(q(p)),
      critTraps: [
        { value: [rq(q(s))], message: `El factor $${sq}$ también se anula: $x = ${p}$ es un punto crítico, aunque después resulte no ser extremo.` },
        { value: infl.map(rq), message: "Los puntos críticos son las soluciones de $f'(x) = 0$; las de $f''(x) = 0$ son candidatos a puntos de inflexión." },
      ],
      inflTraps: [
        { value: [rq(rr)], message: `$x = ${p}$ también anula $f''$, y ahí $f''$ cambia de signo (es un factor simple de $f''$): también es punto de inflexión.` },
        { value: crit.map(rq), message: "Los puntos de inflexión salen de $f''(x) = 0$ (y de que $f''$ cambie de signo), no de $f'(x) = 0$." },
      ],
    };
  }
}

/** Conjunto donde el signo es positivo según una tabla (abiertos), con los puntos sin cambio de signo dentro. */
function positiveSet(pts: readonly Q[], signs: readonly number[]): RealSet {
  const parts: Interval[] = [];
  signs.forEach((s, i) => { if (s > 0) parts.push(iv(i === 0 ? null : pts[i - 1], false, i === signs.length - 1 ? null : pts[i], false)); });
  pts.forEach((x, i) => { if (signs[i] > 0 && signs[i + 1] > 0) parts.push(point(x)); });
  return normalize(parts);
}

export const appCritical: Generator = {
  id: 'app-crit', topic: 'applications', title: 'Puntos críticos y concavidad',
  description: 'Puntos críticos, máximos y mínimos locales (criterios de la primera y segunda derivada), crecimiento, concavidad y puntos de inflexión de un polinomio.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const c = d === 1 ? cubic(r) : d === 2 ? (r.bool(0.55) ? biquadratic(r) : threeRoots(r)) : doubleRoot(r);
    const fp = deriv(c.f), fpp = deriv(fp);
    const t1 = signTable(c.crit, c.fpFactors, "f'(x)", { name: 'f', up: '\\nearrow', down: '\\searrow' });
    const t2 = signTable(c.infl, c.fppFactors, "f''(x)", { name: 'f', up: '\\cup', down: '\\cap' });
    const kind = c.crit.map((_, i) => (t1.signs[i] > 0 && t1.signs[i + 1] < 0 ? 'max' : t1.signs[i] < 0 && t1.signs[i + 1] > 0 ? 'min' : 'none'));
    const maxs = c.crit.filter((_, i) => kind[i] === 'max'), mins = c.crit.filter((_, i) => kind[i] === 'min');
    // Los candidatos a inflexión deben cambiar de signo en f″ (comprobación interna).
    c.infl.forEach((_, i) => { if (t2.signs[i] === t2.signs[i + 1]) throw new Error('inflexión sin cambio de signo'); });
    const F = T(c.f);
    // Segunda derivada en cada punto crítico (entera en todos los casos).
    const fppAt = c.crit.map(x => {
      let v = 0; for (let k = fpp.degree; k >= 0; k--) v = v * x.v + fpp.coef(k).toNumber();
      return Math.round(v);
    });
    const second = c.crit.map((x, i) => fppAt[i] === 0
      ? `f''(${x.tex}) = 0: \\text{no decide}`
      : `f''(${x.tex}) = ${fppAt[i]} ${fppAt[i] > 0 ? '> 0 \\Rightarrow \\text{mínimo}' : '< 0 \\Rightarrow \\text{máximo}'}`).join(',\\qquad ');
    const word = (k: string) => (k === 'max' ? 'máximo local' : k === 'min' ? 'mínimo local' : 'no es extremo');
    const classify = c.crit.map((x, i) => `&x = ${x.tex}: && ${t1.signs[i] > 0 ? '+' : '-'} \\to ${t1.signs[i + 1] > 0 ? '+' : '-'} && \\Rightarrow \\text{${word(kind[i])}}, && f(${x.tex}) = ${c.vals[i]}`).join(' \\\\ ');
    const steps: Step[] = [
      { text: 'Derivamos término a término y factorizamos:', math: `f'(x) = ${T(fp)} = ${c.fpTex}` },
      { text: "Puntos críticos: $f$ es un polinomio, así que $f'$ existe en todo $\\mathbb{R}$ y solo hay que resolver $f'(x) = 0$.", math: c.solve },
      { text: "Criterio de la primera derivada: el signo de $f'$ en cada intervalo dice si $f$ crece o decrece.", math: t1.table },
      { text: `Clasificación (cambio de signo de $f'$) y valor de $f$ en cada punto crítico:`, math: `\\begin{aligned} ${classify} \\end{aligned}` },
      ...(c.flat ? [{ text: `En $x = ${c.flat.tex}$ la derivada se anula pero **no cambia de signo** (el factor está al cuadrado): $f$ sigue ${t1.signs[c.crit.findIndex(x => x.v === c.flat!.v)] > 0 ? 'creciendo' : 'decreciendo'} y no hay máximo ni mínimo. Es un punto crítico que no es extremo.` }] : []),
      { text: 'Segunda derivada:', math: `f''(x) = ${T(fpp)} = ${c.fppTex}` },
      { text: 'Criterio de la segunda derivada en los puntos críticos (cuando $f\'\' \\neq 0$ confirma lo anterior):', math: second },
      { text: "Candidatos a puntos de inflexión: $f''(x) = 0$.", math: c.solve2 },
      { text: "Signo de $f''$: donde es positivo, $f$ es cóncava hacia arriba ($\\cup$); donde es negativo, hacia abajo ($\\cap$).", math: t2.table },
      { text: `$f''$ cambia de signo en ${c.infl.map(x => `$x = ${x.tex}$`).join(' y ')}: ${c.infl.length === 1 ? 'es el punto' : 'son los puntos'} de inflexión.` },
    ];
    const parts = [
      realsPart('crit', 'Puntos críticos', "Valores de $x$ donde $f'(x) = 0$", c.crit, c.critTraps, ['punto crítico', 'puntos críticos']),
      realsPart('max', 'Máximos locales', 'Valores de $x$ donde hay un máximo local (o «ninguno»)', maxs, [
        ...(mins.length ? [{ value: mins, message: "Al revés: si $f'$ pasa de $+$ a $-$ hay un máximo; si pasa de $-$ a $+$, un mínimo." }] : []),
        ...(c.flat ? [{ value: [...maxs, c.flat].sort((x, y) => x.v - y.v), message: `En $x = ${c.flat.tex}$ la derivada no cambia de signo: no hay máximo ni mínimo.` }] : []),
        { value: c.crit, message: "No todo punto crítico es un máximo: mira cómo cambia el signo de $f'$." },
      ], ['máximo local', 'máximos locales']),
      realsPart('min', 'Mínimos locales', 'Valores de $x$ donde hay un mínimo local (o «ninguno»)', mins, [
        ...(maxs.length ? [{ value: maxs, message: "Al revés: si $f'$ pasa de $-$ a $+$ hay un mínimo; si pasa de $+$ a $-$, un máximo." }] : []),
        ...(c.flat ? [{ value: [...mins, c.flat].sort((x, y) => x.v - y.v), message: `En $x = ${c.flat.tex}$ la derivada no cambia de signo: no hay máximo ni mínimo.` }] : []),
        { value: c.crit, message: "No todo punto crítico es un mínimo: mira cómo cambia el signo de $f'$." },
      ], ['mínimo local', 'mínimos locales']),
    ];
    if (c.critQ) {
      const inc = positiveSet(c.critQ, t1.signs);
      parts.push({ key: 'inc', title: 'Crecimiento', prompt: 'Intervalo(s) donde $f$ es creciente, abiertos (une varios con $\\cup$)', spec: { kind: 'interval', target: inc }, answerTex: toTex(inc) });
    }
    parts.push(realsPart('infl', 'Puntos de inflexión', 'Valores de $x$ donde $f$ cambia de concavidad', c.infl, c.inflTraps, ['punto de inflexión', 'puntos de inflexión']));
    if (c.inflQ) {
      const up = positiveSet(c.inflQ, t2.signs);
      parts.push({ key: 'up', title: 'Concavidad', prompt: 'Intervalo(s) donde $f$ es cóncava hacia arriba, abiertos', spec: { kind: 'interval', target: up }, answerTex: toTex(up) });
    }
    return multiExercise(base, {
      prompt: 'Encuentra los puntos críticos de $f$ y clasifícalos (criterio de la primera derivada). Después estudia la concavidad y los puntos de inflexión. Da valores exactos.',
      display: `f(x) = ${F}`,
      parts,
      hints: [
        "Deriva, factoriza $f'(x)$ y resuelve $f'(x) = 0$.",
        "Haz una tabla de signos de $f'$: de $+$ a $-$ es máximo, de $-$ a $+$ es mínimo y, si no cambia, no hay extremo.",
        "Para la concavidad, repite con $f''$: los puntos de inflexión son los ceros de $f''$ donde $f''$ cambia de signo.",
      ],
      steps,
    });
  },
};
