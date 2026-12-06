// Integración por sustitución (cambio de variable). Nivel normal: u = axᵐ + b con potencias enteras de u
// (también negativas, como ∫x²/(2 + x³)³ dx) y e^u, con un coeficiente que no coincide con du.
// Nivel intermedio: raíces de u, 1/u (logaritmo), cos u y sen u; u = x² + 2hx + q, ln x, cos x, sen x y eˣ + b.
// Nivel difícil: integrales definidas con cambio de límites, como ∫₀² x√(5 + x²) dx = 9 − 5√5/3.
import type { Generator, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { evalFx, parseFx } from '../../../core/real/fx';
import { realValue } from '../../../core/real/reals';
import { q, coef, joinTerms, parPow, fpow, primPart, uPart, realPart, realsPart, rq, multiExercise, Comb, sqrtComb, CHECK_BY_DERIVING, type Real } from './shared';

// ─── La expresión interior g (o la propia u) ──────────────────────────────────────────────────
interface Inner {
  tex: string;
  /** gᵉ: «\left(2 + x^{3}\right)^{3}», «\ln^{3}x»; con e = 1, entre paréntesis si hace falta para multiplicar. */
  pw(e: number | string): string;
  sqrt: string; cbrt: string; abs: string;
  /** Argumento de e^{…} y de cos(…). */
  arg: string;
  /** Con «\left(…\right)» para cos y sen. */
  fnArg(fn: string): string;
}
function polyInner(tex: string): Inner {
  const single = /^[a-z]$/.test(tex);
  return {
    tex,
    pw: e => (e === 1 ? (single ? tex : `\\left(${tex}\\right)`) : parPow(tex, String(e))),
    sqrt: `\\sqrt{${tex}}`, cbrt: `\\sqrt[3]{${tex}}`, abs: `\\left|${tex}\\right|`, arg: tex,
    fnArg: fn => (single ? `\\${fn} ${tex}` : `\\${fn}\\left(${tex}\\right)`),
  };
}
/** g = ln x, cos x, sen x: potencias con el exponente sobre el nombre. */
function fnInner(fn: string): Inner {
  const tex = `\\${fn} x`;
  return {
    tex,
    pw: e => (typeof e === 'number' ? fpow(fn, e) : `\\left(${tex}\\right)^{${e}}`),
    sqrt: `\\sqrt{${tex}}`, cbrt: `\\sqrt[3]{${tex}}`, abs: `\\left|${tex}\\right|`, arg: tex,
    fnArg: f => `\\${f}\\left(${tex}\\right)`,
  };
}
const U = polyInner('u');
/** u ya evaluada en un límite: «9^{\frac{3}{2}}», «\left(\frac{1}{2}\right)^{2}», «\ln 9», «e^{4}». */
function numInner(v: Q): Inner {
  // Solo un negativo o una fracción necesita paréntesis bajo un exponente o tras una función.
  const t = v.tex(), plain = v.isInt() && v.sign() >= 0, par = plain ? t : `\\left(${t}\\right)`;
  return {
    tex: t, pw: e => `${par}^{${e}}`, sqrt: `\\sqrt{${t}}`, cbrt: `\\sqrt[3]{${t}}`,
    abs: v.isInt() ? ` ${t}` : t, arg: t, fnArg: fn => (plain ? `\\${fn} ${t}` : `\\${fn}${par}`),
  };
}

/** c / cuerpo: «\frac{1}{6\left(2 + x^{3}\right)^{2}}», «-\frac{2}{u}». */
function over(c: Q, den: string): string {
  const a = c.abs(), s = c.sign() < 0 ? '-' : '';
  // Sin coeficiente, el denominador no necesita paréntesis: «\frac{1}{5 + x^{2}}».
  const d = a.d === 1n ? den.replace(/^\\left\((.*)\\right\)$/, '$1') : `${a.d}${den}`;
  return `${s}\\frac{${a.n}}{${d}}`;
}

// ─── La función exterior h(u) ─────────────────────────────────────────────────────────────────
interface Outer {
  id: string;
  num(g: Inner): string; den(g: Inner): string;
  /** h(u) escrita en u para el paso de la sustitución. */
  hU: string;
  /** c·H(g), con H una primitiva de h. */
  H(g: Inner, c: Q): string;
  rule: string;
  wrong(g: Inner, c: Q): Trap<string>[];
  /** ¿Hace falta g > 0 (raíces, logaritmo, denominador)? */
  positive: boolean;
}
const powOut = (n: number): Outer => ({
  id: 'pow', positive: false,
  num: g => g.pw(n), den: () => '', hU: `u^{${n}}`,
  H: (g, c) => coef(c.div(Q.of(n + 1)), g.pw(n + 1)),
  rule: `Regla de la potencia: $\\int u^{${n}}\\,du = \\frac{u^{${n + 1}}}{${n + 1}}$.`,
  wrong: (g, c) => [
    { value: coef(c, g.pw(n + 1)), message: `Falta dividir entre el nuevo exponente: $\\int u^{${n}}\\,du = \\frac{u^{${n + 1}}}{${n + 1}}$.` },
    { value: coef(c.mul(Q.of(n)), g.pw(n - 1)), message: 'Eso es derivar la potencia (el exponente baja); al integrar, el exponente sube en $1$.' },
  ],
});
const negOut = (n: number): Outer => ({
  id: 'neg', positive: true,
  num: () => '', den: g => g.pw(n), hU: `\\frac{1}{u^{${n}}}`,
  H: (g, c) => over(c.div(Q.of(1 - n)), g.pw(n - 1)),
  rule: `Escribimos $\\frac{1}{u^{${n}}} = u^{-${n}}$ y usamos la regla de la potencia: $\\int u^{-${n}}\\,du = \\frac{u^{${1 - n}}}{${1 - n}} = -\\frac{1}{${n - 1 === 1 ? '' : n - 1}u^{${n - 1 === 1 ? '' : n - 1}}}$.`.replace('u^{}', 'u'),
  wrong: (g, c) => [
    { value: over(c.div(Q.of(-1 - n)), g.pw(n + 1)), message: `Con exponente negativo también se **suma** $1$: $-${n} + 1 = ${1 - n}$, no $-${n + 1}$.` },
    { value: over(c.div(Q.of(n - 1)), g.pw(n - 1)), message: `Revisa el signo: al dividir entre el nuevo exponente $${1 - n}$, que es negativo, el resultado cambia de signo.` },
    { value: coef(c, `\\ln${g.abs}`), message: 'El logaritmo solo aparece con $\\frac{1}{u}$ (exponente $-1$); aquí el exponente es otro y vale la regla de la potencia.' },
  ],
});
const sqrtOut: Outer = {
  id: 'sqrt', positive: true,
  num: g => g.sqrt, den: () => '', hU: '\\sqrt{u}',
  H: (g, c) => coef(c.mul(Q.of(2, 3)), g.pw('\\frac{3}{2}')),
  rule: 'Con $\\sqrt{u} = u^{1/2}$: $\\int u^{1/2}\\,du = \\frac{u^{3/2}}{3/2} = \\frac{2}{3}u^{3/2}$.',
  wrong: (g, c) => [
    { value: coef(c.mul(Q.of(3, 2)), g.pw('\\frac{3}{2}')), message: 'Dividir entre $\\frac{3}{2}$ es multiplicar por $\\frac{2}{3}$, no por $\\frac{3}{2}$.' },
    { value: over(c.mul(Q.of(1, 2)), g.sqrt), message: 'Eso es la derivada de $\\sqrt{u}$; al integrar el exponente sube: $u^{1/2} \\to u^{3/2}$.' },
  ],
};
const invSqrtOut: Outer = {
  id: 'isqrt', positive: true,
  num: () => '', den: g => g.sqrt, hU: '\\frac{1}{\\sqrt{u}}',
  H: (g, c) => coef(c.mul(Q.of(2)), g.sqrt),
  rule: 'Con $\\frac{1}{\\sqrt{u}} = u^{-1/2}$: $\\int u^{-1/2}\\,du = \\frac{u^{1/2}}{1/2} = 2\\sqrt{u}$.',
  wrong: (g, c) => [
    { value: coef(c.mul(Q.of(1, 2)), g.sqrt), message: 'Dividir entre $\\frac{1}{2}$ es multiplicar por $2$: $\\int u^{-1/2}\\,du = 2\\sqrt{u}$.' },
    { value: coef(c.mul(Q.of(-2)), g.pw('-\\frac{3}{2}')), message: 'Con exponente $-\\frac{1}{2}$ también se suma $1$: queda $u^{1/2}$, no $u^{-3/2}$.' },
  ],
};
const cbrtOut: Outer = {
  id: 'cbrt', positive: true,
  num: g => g.cbrt, den: () => '', hU: '\\sqrt[3]{u}',
  H: (g, c) => coef(c.mul(Q.of(3, 4)), g.pw('\\frac{4}{3}')),
  rule: 'Con $\\sqrt[3]{u} = u^{1/3}$: $\\int u^{1/3}\\,du = \\frac{u^{4/3}}{4/3} = \\frac{3}{4}u^{4/3}$.',
  wrong: (g, c) => [{ value: coef(c.mul(Q.of(4, 3)), g.pw('\\frac{4}{3}')), message: 'Dividir entre $\\frac{4}{3}$ es multiplicar por $\\frac{3}{4}$.' }],
};
const recipOut: Outer = {
  id: 'recip', positive: true,
  num: () => '', den: g => g.tex, hU: '\\frac{1}{u}',
  H: (g, c) => coef(c, `\\ln${g.abs}`),
  rule: 'La potencia $u^{-1}$ es la excepción de la regla de la potencia: $\\int \\frac{du}{u} = \\ln|u|$.',
  wrong: (g, c) => [{ value: over(c.neg(), g.pw(2)), message: 'Eso es la derivada de $\\frac{1}{u}$, no su primitiva: $\\int \\frac{du}{u} = \\ln|u|$.' }],
};
const expOut: Outer = {
  id: 'exp', positive: false,
  num: g => `e^{${g.arg}}`, den: () => '', hU: 'e^{u}',
  H: (g, c) => coef(c, g.arg === '1' ? 'e' : `e^{${g.arg}}`),
  rule: 'La exponencial es su propia primitiva: $\\int e^{u}\\,du = e^{u}$.',
  wrong: () => [],
};
const cosOut: Outer = {
  id: 'cos', positive: false,
  num: g => g.fnArg('cos'), den: () => '', hU: '\\cos u',
  H: (g, c) => coef(c, g.fnArg('sin')),
  rule: '$\\int \\cos u\\,du = \\sin u$.',
  wrong: (g, c) => [{ value: coef(c.neg(), g.fnArg('sin')), message: 'Revisa el signo: $\\int \\cos u\\,du = \\sin u$ (es la derivada de $\\cos$ la que lleva el signo menos).' }],
};
const sinOut: Outer = {
  id: 'sin', positive: false,
  num: g => g.fnArg('sin'), den: () => '', hU: '\\sin u',
  H: (g, c) => coef(c.neg(), g.fnArg('cos')),
  rule: '$\\int \\sin u\\,du = -\\cos u$.',
  wrong: (g, c) => [{ value: coef(c, g.fnArg('cos')), message: 'Revisa el signo: $\\int \\sin u\\,du = -\\cos u$, porque $(\\cos u)\' = -\\sin u$.' }],
};

// ─── Casos: interior, factor que acompaña a dx, coeficiente ───────────────────────────────────
interface Case {
  g: Inner;
  /** La parte del integrando que se convierte en du: en el numerador o en el denominador (1/x). */
  fNum: string; fDen: string;
  /** du = am·(f dx); la igualdad escrita: «du = 3x^{2}\,dx». */
  am: Q; duEq: string; fdx: string;
  /** g'(x) como función, para la trampa «u = du/dx». */
  dg: string;
  outer: Outer;
  k: Q;
  pool: number[];
}

const POOL_X = [-2, -1.5, -1, -0.5, 0.25, 0.5, 1, 1.5, 2, 2.5];
const POOL_LN = [1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7];
const POOL_COS = [-1.2, -0.9, -0.6, -0.3, 0.2, 0.5, 0.8, 1.1, 1.3];
const POOL_SIN = [0.2, 0.5, 0.8, 1.1, 1.4, 1.7, 2, 2.3, 2.7];

/** g = a·xᵐ + b, escrita como «b + axᵐ» (como en el examen) o «axᵐ + b». */
function polyCase(r: Rng, outer: Outer, k: number, o: { m?: number; a?: number; b?: number; flip?: boolean } = {}): Case {
  const m = o.m ?? r.pick([2, 3, 2, 3, 4]);
  const a = o.a ?? r.pick([1, 1, 2, 3, -1, 2]);
  const b = o.b ?? (outer.positive && a < 0 ? r.int(4, 9) : r.pick([1, 2, 3, 4, 5, -1, -2, 6]));
  const xm = m === 1 ? 'x' : `x^{${m}}`;
  const ax = coef(q(a), xm);
  const flip = o.flip ?? r.bool(0.5);
  const tex = flip ? joinTerms([String(b), ax]) : joinTerms([ax, String(b)]);
  const f = m === 2 ? 'x' : `x^{${m - 1}}`;
  const am = q(a * m);
  return { g: polyInner(tex), fNum: f, fDen: '', am, duEq: `du = ${coef(am, f)}\\,dx`, fdx: `${f}\\,dx`, dg: coef(am, f), outer, k: q(k), pool: POOL_X };
}
/** g = x² + 2hx + c con el factor (x + h): du = 2(x + h) dx. */
function quadCase(r: Rng, outer: Outer, k: number): Case {
  const h = r.pick([1, 2, -1, 3, -2]), c = h * h + r.int(1, 6);
  const tex = joinTerms(['x^{2}', coef(q(2 * h), 'x'), String(c)]);
  const lin = joinTerms(['x', String(h)]);
  return { g: polyInner(tex), fNum: `\\left(${lin}\\right)`, fDen: '', am: q(2), duEq: `du = \\left(${joinTerms(['2x', String(2 * h)])}\\right)dx = 2\\left(${lin}\\right)dx`, fdx: `\\left(${lin}\\right)dx`, dg: joinTerms(['2x', String(2 * h)]), outer, k: q(k), pool: POOL_X };
}
function lnCase(outer: Outer, k: number): Case {
  return { g: fnInner('ln'), fNum: '', fDen: 'x', am: Q.ONE, duEq: 'du = \\frac{1}{x}\\,dx', fdx: '\\frac{dx}{x}', dg: '\\frac{1}{x}', outer, k: q(k), pool: POOL_LN };
}
function cosCase(outer: Outer, k: number): Case {
  return { g: fnInner('cos'), fNum: '\\sin x', fDen: '', am: Q.of(-1), duEq: 'du = -\\sin x\\,dx', fdx: '\\sin x\\,dx', dg: '-\\sin x', outer, k: q(k), pool: POOL_COS };
}
function sinCase(outer: Outer, k: number): Case {
  return { g: fnInner('sin'), fNum: '\\cos x', fDen: '', am: Q.ONE, duEq: 'du = \\cos x\\,dx', fdx: '\\cos x\\,dx', dg: '\\cos x', outer, k: q(k), pool: POOL_SIN };
}
function expCase(r: Rng, outer: Outer, k: number): Case {
  const b = r.pick([1, 2, 3, 4, 5]);
  return { g: polyInner(`e^{x} + ${b}`), fNum: 'e^{x}', fDen: '', am: Q.ONE, duEq: 'du = e^{x}\\,dx', fdx: 'e^{x}\\,dx', dg: 'e^{x}', outer, k: q(k), pool: POOL_X };
}

/** El integrando: k·(factor)·h(g), con fracción si hay denominador. */
function integrandTex(c: Case): string {
  // Con sen x o cos x como factor, va detrás: «\sqrt{\sin x}\cos x», «e^{\cos x}\sin x».
  const num = (c.fNum.startsWith('\\') ? [c.outer.num(c.g), c.fNum] : [c.fNum, c.outer.num(c.g)]).filter(Boolean);
  const den = [c.fDen, c.outer.den(c.g)].filter(Boolean).join('');
  if (!den) return coef(c.k, num.join(''));
  // En el numerador solo, (x + h) va sin paréntesis.
  const a = c.k.abs();
  const n = num.length === 1 && a.isOne() ? num[0].replace(/^\\left\((.*)\\right\)$/, '$1') : num.join('');
  return `${c.k.sign() < 0 ? '-' : ''}\\frac{${a.isOne() ? n || '1' : `${a.tex()}${n}`}}{${den}}`;
}

const intOf = (f: string) => `\\int ${f}\\,dx`;

/** Puntos donde la primitiva y el integrando están definidos (y g > 0 si hace falta). */
function usablePoints(c: Case, F: string, f: string): number[] {
  const Fa = parseFx(F), fa = parseFx(f), ga = parseFx(c.g.tex);
  return c.pool.filter(x => {
    const y = evalFx(Fa, x), z = evalFx(fa, x), g = evalFx(ga, x);
    return Number.isFinite(y) && Number.isFinite(z) && Math.abs(y) < 1e6 && Math.abs(g) > 0.05 && (!c.outer.positive || g > 0.05);
  });
}

function indefinite(r: Rng, d: 1 | 2, base: ReturnType<typeof meta>) {
  let c: Case, F = '', f = '', at: number[] = [];
  for (let tries = 0; ; tries++) {
    const k = r.pick([1, 1, 2, 3, 4, 5, 6, -1, -2]);
    if (d === 1) {
      const kind = r.pick(['pow', 'neg', 'neg', 'exp', 'pow']);
      const outer = kind === 'pow' ? powOut(r.int(2, 5)) : kind === 'neg' ? negOut(r.pick([2, 3, 3, 4])) : expOut;
      c = polyCase(r, outer, k, kind === 'exp' ? { m: r.pick([2, 3]), b: r.pick([0, 1, -1, 2]) } : {});
    } else {
      const kind = r.pick(['sqrt', 'isqrt', 'cbrt', 'recip', 'trig', 'quad', 'ln', 'cos', 'sin', 'expb', 'recip', 'ln']);
      const n = r.int(2, 5);
      switch (kind) {
        case 'sqrt': case 'isqrt': case 'cbrt': case 'recip':
          c = polyCase(r, { sqrt: sqrtOut, isqrt: invSqrtOut, cbrt: cbrtOut, recip: recipOut }[kind], k, { a: r.pick([1, 2, 3, 1]), b: r.int(1, 8) }); break;
        case 'trig': c = polyCase(r, r.bool() ? cosOut : sinOut, k, { m: r.pick([2, 3]), b: r.pick([0, 0, 1, -1]) }); break;
        case 'quad': c = quadCase(r, r.pick([powOut(n), negOut(r.pick([2, 3])), sqrtOut, invSqrtOut, recipOut]), k); break;
        case 'ln': c = lnCase(r.pick([powOut(n), powOut(n), recipOut, sqrtOut, negOut(r.pick([2, 3]))]), k); break;
        case 'cos': c = cosCase(r.pick([powOut(n), negOut(r.pick([2, 3])), recipOut]), k); break;
        case 'sin': c = sinCase(r.pick([powOut(n), negOut(r.pick([2, 3])), sqrtOut]), k); break;
        default: c = expCase(r, r.pick([powOut(n), recipOut, sqrtOut, negOut(2)]), k);
      }
    }
    const lam = c.k.div(c.am);
    F = c.outer.H(c.g, lam);
    f = integrandTex(c);
    at = usablePoints(c, F, f);
    if (at.length >= 6) break;
    if (tries > 50) throw new Error('sustitución: sin puntos útiles');
  }
  const lam = c.k.div(c.am);
  const display = intOf(f);
  const wrongF: Trap<string>[] = [
    ...(c.am.isOne() ? [] : [{ value: c.outer.H(c.g, c.k), message: `Falta el factor de $du$: como $${c.duEq}$, se tiene $${c.fdx} = ${coef(Q.ONE.div(c.am), 'du')}$.` }]),
    ...(c.am.abs().isOne() ? [] : [{ value: c.outer.H(c.g, c.k.mul(c.am)), message: `Has multiplicado por $${c.am.tex()}$; hay que dividir: $${c.fdx} = ${coef(Q.ONE.div(c.am), 'du')}$.` }]),
    ...(c.am.eq(Q.of(-1)) ? [{ value: c.outer.H(c.g, c.k), message: 'Revisa el signo: como $du = -\\sin x\\,dx$, se tiene $\\sin x\\,dx = -du$.' }] : []),
    ...c.outer.wrong(c.g, lam),
    ...(c.fNum && !c.fDen ? [{ value: `${c.fNum.startsWith('\\left') ? c.fNum : `\\left(${c.fNum}\\right)`}\\left(${c.outer.H(c.g, lam)}\\right)`, message: `El factor $${c.fNum.replace(/\\left\(|\\right\)/g, '')}$ no se queda: junto con $dx$ forma $du$ y desaparece al sustituir.` }] : []),
  ];
  const uTraps: Trap<string>[] = [
    { value: c.dg, message: `Esa es la derivada $\\frac{du}{dx}$. La sustitución es la expresión interior, la que aparece dentro de la potencia, la raíz o la función.` },
    ...(c.outer.id === 'pow' || c.outer.id === 'neg' ? [{ value: c.outer.id === 'pow' ? c.outer.num(c.g) : c.outer.den(c.g), message: 'Toda la potencia no: $u$ es la base, lo de dentro del paréntesis (así el integrando queda como $u^{n}$).' }] : []),
  ];
  const parts: ProofPart[] = [
    uPart('Sustitución $u = g(x)$ que simplifica la integral', c.g.tex, uTraps, at),
    primPart('F', 'Una primitiva del integrando', F, wrongF, at),
  ];
  const steps: Step[] = [
    { text: 'Elegimos como $u$ la expresión interior: su derivada aparece, salvo una constante, en el integrando.', math: `u = ${c.g.tex} \\quad\\Rightarrow\\quad ${c.duEq}${c.am.isOne() ? '' : `\\quad\\Rightarrow\\quad ${c.fdx} = ${coef(Q.ONE.div(c.am), 'du')}`}` },
    { text: lam.isOne() ? 'Sustituimos: toda la $x$ desaparece.' : 'Sustituimos (toda la $x$ desaparece) y sacamos la constante de la integral:', math: `${display} = ${coef(lam, `\\int ${c.outer.hU}\\,du`)}` },
    { text: c.outer.rule, math: `= ${c.outer.H(U, lam)} + C` },
    { text: `Deshacemos el cambio, $u = ${c.g.tex}$:`, math: `${display} = ${F} + C` },
  ];
  return multiExercise(base, {
    prompt: 'Calcula la integral indefinida por sustitución. Indica el cambio de variable $u$ y una primitiva.',
    display,
    parts,
    hints: [
      'Busca una expresión cuya derivada aparezca, salvo una constante, multiplicando: esa es $u$.',
      'Si $u = g(x)$, entonces $du = g\'(x)\\,dx$. Despeja la parte del integrando que acompaña a $dx$ y sustituye: no debe quedar ninguna $x$.',
      CHECK_BY_DERIVING,
    ],
    steps,
  });
}

// ─── Nivel difícil: integral definida con cambio de límites ─────────────────────────────────────────
interface DefCase {
  c: Case;
  Atex: string; Btex: string;
  uA: Q; uB: Q;
  /** Valor exacto λ·(H(u_B) − H(u_A)) y el valor sin cambiar los límites (H evaluada en a y b), si es exacto. */
  value: Comb; oldLimits: Comb | null;
}
const qpow = (x: Q, n: number) => (n >= 0 ? x.pow(n) : x.pow(-n).inv());
/** λ·[H(u)] entre uA y uB para las exteriores de valor exacto. */
function evalH(o: Outer, n: number, lam: Q, uA: Q, uB: Q): Comb | null {
  const out = new Comb();
  switch (o.id) {
    case 'pow': return out.add('1', lam.mul(qpow(uB, n + 1).sub(qpow(uA, n + 1))).div(Q.of(n + 1)), 1);
    case 'neg': return out.add('1', lam.mul(qpow(uB, 1 - n).sub(qpow(uA, 1 - n))).div(Q.of(1 - n)), 1);
    case 'sqrt': case 'isqrt': {
      if (!uA.isInt() || !uB.isInt()) return null;
      const A = Number(uA.n), B = Number(uB.n);
      return o.id === 'sqrt'
        ? out.addComb(sqrtComb(B, uB.mul(lam).mul(Q.of(2, 3)))).addComb(sqrtComb(A, uA.mul(lam).mul(Q.of(-2, 3))))
        : out.addComb(sqrtComb(B, lam.mul(Q.of(2)))).addComb(sqrtComb(A, lam.mul(Q.of(-2))));
    }
    case 'recip': {
      const ratio = uB.div(uA);
      if (ratio.isOne()) return out;
      return out.add(ratio.isInt() ? `\\ln ${ratio.tex()}` : `\\ln\\frac{${ratio.n}}{${ratio.d}}`, lam, Math.log(ratio.toNumber()));
    }
    case 'exp': {
      const key = (u: Q) => (u.isZero() ? '1' : u.isOne() ? 'e' : `e^{${u.tex()}}`);
      return out.add(key(uB), lam, Math.exp(uB.toNumber())).add(key(uA), lam.neg(), Math.exp(uA.toNumber()));
    }
    default: return null;
  }
}

/** H(u_B) − H(u_A) sin simplificar. */
function evalDiff(o: Outer, lam: Q, uA: Q, uB: Q): string {
  const hB = o.H(numInner(uB), lam), hA = o.H(numInner(uA), lam);
  return `${hB} - ${hA.startsWith('-') ? `\\left(${hA}\\right)` : hA}`;
}
function definite(r: Rng, base: ReturnType<typeof meta>) {
  let dc: DefCase | null = null, n = 0;
  while (!dc) {
    const kind = r.pick(['sqrt', 'sqrt', 'pow', 'neg', 'isqrt', 'recip', 'exp', 'ln', 'cos', 'sin']);
    n = r.int(2, 4);
    const k = r.pick([1, 1, 2, 3, 4, 6, -1]);
    if (kind === 'ln') {
      // ∫₁^{e^j} k·lnⁿx / x dx: u de 0 a j.
      const j = r.pick([1, 1, 2]);
      const c = lnCase(powOut(n), k);
      const old = new Comb().add(`e^{${j * (n + 1)}}`, c.k.div(Q.of(n + 1)), Math.E ** (j * (n + 1))).add('1', c.k.div(Q.of(n + 1)).neg(), 1);
      dc = { c, Atex: '1', Btex: j === 1 ? 'e' : `e^{${j}}`, uA: Q.ZERO, uB: q(j), value: evalH(c.outer, n, c.k, Q.ZERO, q(j))!, oldLimits: old };
    } else if (kind === 'cos' || kind === 'sin') {
      // ∫₀^{π/2 o π/3} k sen x cosⁿx dx (u de 1 a 0 o 1/2); ∫₀^{π/2 o π/6} k cos x senⁿx dx (u de 0 a 1 o 1/2).
      const half = r.bool(0.5);
      const c = kind === 'cos' ? cosCase(powOut(n), k) : sinCase(powOut(n), k);
      const uA = kind === 'cos' ? Q.ONE : Q.ZERO, uB = half ? Q.of(1, 2) : kind === 'cos' ? Q.ZERO : Q.ONE;
      const Btex = !half ? '\\frac{\\pi}{2}' : kind === 'cos' ? '\\frac{\\pi}{3}' : '\\frac{\\pi}{6}';
      dc = { c, Atex: '0', Btex, uA, uB, value: evalH(c.outer, n, c.k.div(c.am), uA, uB)!, oldLimits: null };
    } else {
      const outer = { sqrt: sqrtOut, pow: powOut(n), neg: negOut(n), isqrt: invSqrtOut, recip: recipOut, exp: expOut }[kind as 'sqrt'];
      const m = kind === 'pow' || kind === 'neg' ? r.pick([2, 3]) : 2;
      const a = kind === 'exp' ? 1 : r.pick([1, 1, 2, 3]), b = kind === 'exp' ? 0 : r.int(1, kind === 'pow' ? 3 : 8);
      const c = polyCase(r, outer, k, { m, a, b });
      const A = r.pick([0, 0, 1]), B = A + r.int(1, kind === 'pow' && m === 3 ? 1 : 2);
      const gq = (x: number) => q(a * x ** m + b);
      const uA = gq(A), uB = gq(B);
      if (outer.positive && uA.sign() <= 0) continue;
      const lam = c.k.div(c.am);
      const value = evalH(outer, n, lam, uA, uB);
      if (!value) continue;
      // Error típico: integrar en u pero evaluar en los límites de x.
      const old = (outer.id === 'neg' || outer.id === 'recip') && A === 0 ? null : evalH(outer, n, lam, q(A), q(B));
      dc = { c, Atex: String(A), Btex: String(B), uA, uB, value, oldLimits: old };
    }
    // Ni 0 ni valores enormes (como (2 + 2x³)⁴ entre 4 y 18).
    if (dc && (dc.value.value() === 0 || Math.abs(dc.value.value()) > 500)) dc = null;
  }
  const { c, Atex, Btex, uA, uB, value } = dc;
  const lam = c.k.div(c.am);
  const f = integrandTex(c);
  const display = `\\int_{${Atex}}^{${Btex}} ${f}\\,dx`;
  const I: Real = value.real(true);
  const lims: Real[] = [rq(uA), rq(uB)];
  const ratLam = lam.isOne() ? null : value.scale(Q.ONE.div(lam)).real(true);
  const parts: ProofPart[] = [
    realsPart('ulim', 'Nuevos límites', `Con la sustitución $u = ${c.g.tex}$: valores de $u$ en $x = ${Atex}$ y en $x = ${Btex}$`, lims, [
      { value: [{ tex: Atex, v: realValue(Atex) }, { tex: Btex, v: realValue(Btex) }], message: 'Esos son los límites en $x$. Al cambiar de variable, los límites también cambian: son $u(a)$ y $u(b)$.' },
    ], ['límite', 'límites']),
    realPart('val', 'Valor de la integral', 'Valor exacto de la integral', I, [
      { value: [value.scale(Q.of(-1)).real(true)], message: 'Revisa el orden: es el valor en el límite superior menos el valor en el inferior (con los límites en $u$, aunque el superior sea menor).' },
      ...(dc.oldLimits && Math.abs(dc.oldLimits.value() - I.v) > 1e-9 ? [{ value: [dc.oldLimits.real(true)], message: 'Has evaluado la primitiva en $u$ con los límites de $x$. O cambias los límites a $u$, o vuelves a $x$ antes de evaluar.' }] : []),
      ...(ratLam ? [{ value: [ratLam], message: `Falta el factor $${lam.tex()}$ que queda delante de la integral en $u$ (sale al despejar $${c.fdx} = ${coef(Q.ONE.div(c.am), 'du')}$).` }] : []),
    ], 'Valor de la integral'),
  ];
  parts[0].answerTex = `u(${Atex}) = ${uA.tex()},\\quad u(${Btex}) = ${uB.tex()}`;
  const Hu = c.outer.H(U, lam);
  const steps: Step[] = [
    { text: 'Elegimos como $u$ la expresión interior; su derivada aparece en el integrando:', math: `u = ${c.g.tex} \\quad\\Rightarrow\\quad ${c.duEq}${c.am.isOne() ? '' : `\\quad\\Rightarrow\\quad ${c.fdx} = ${coef(Q.ONE.div(c.am), 'du')}`}` },
    { text: 'Cambiamos también los límites de integración:', math: `x = ${Atex} \\;\\Rightarrow\\; u = ${uA.tex()},\\qquad x = ${Btex} \\;\\Rightarrow\\; u = ${uB.tex()}` },
    { text: uB.cmp(uA) < 0 ? 'Sustituimos. El límite superior en $u$ queda por debajo del inferior; no hace falta reordenar, se evalúa igual:' : 'Sustituimos; ya no hace falta volver a $x$:', math: `${display} = ${coef(lam, `\\int_{${uA.tex()}}^{${uB.tex()}} ${c.outer.hU}\\,du`)}` },
    { text: c.outer.rule, math: `= \\left[${Hu}\\right]_{${uA.tex()}}^{${uB.tex()}}` },
    { text: `Evaluamos en $u = ${uB.tex()}$ menos en $u = ${uA.tex()}$ y simplificamos:`, math: `= ${evalDiff(c.outer, lam, uA, uB)} = ${I.tex}` },
  ];
  return multiExercise(base, {
    prompt: 'Calcula la integral definida con un cambio de variable. Da los nuevos límites de integración y el valor exacto.',
    display,
    parts,
    hints: [
      'Elige $u$ como la expresión interior: su derivada aparece (salvo una constante) en el integrando.',
      'Con $u = g(x)$, los límites pasan a ser $g(a)$ y $g(b)$. Así no hace falta volver a $x$.',
    ],
    steps,
  });
}

export const tecSubstitution: Generator = {
  id: 'tec-sub',
  topic: 'techniques',
  title: 'Sustitución',
  description: 'Integrales por cambio de variable u = g(x): potencias (también negativas), raíces, 1/u, exponenciales y trigonométricas de polinomios, de ln x, de cos x, de sen x y de eˣ; definidas con cambio de límites.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return d === 3 ? definite(r, base) : indefinite(r, d, base);
  },
};
