// Dominio y derivada de f(x) = ln(A(x)), donde A es un producto o cociente de potencias y raíces de
// factores x − r y x² + k. Se piden las dos cosas: el dominio (A > 0 y cada raíz par definida) y la
// derivada, que se obtiene desarrollando primero con las propiedades del logaritmo:
// ln(AB) = ln A + ln B, ln(A/B) = ln A − ln B, ln Aᵖ = p ln A. Es la pregunta 9 de los exámenes.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { complement, contains, intersection, iv, point, toTex, type RealSet } from '../../../core/sets/intervals';
import { signSet } from '../limits/shared';
import { type Base, P, T, q, lin, cx, pfNum, multiExercise, fxPart } from './shared';

type F = { kind: 'lin'; r: number } | { kind: 'quad'; k: number };
const poly = (f: F): Poly => (f.kind === 'lin' ? lin(q(f.r)) : P(f.k, 0, 1));
const ft = (f: F) => T(poly(f));
/** Factor entre paréntesis salvo que sea «x». */
const fp = (f: F) => (ft(f) === 'x' ? 'x' : `\\left(${ft(f)}\\right)`);
/** x − a entre paréntesis salvo que sea «x». */
const lp = (a: number) => (a === 0 ? 'x' : `\\left(${T(lin(q(a)))}\\right)`);

interface Case {
  arg: string;
  dom: RealSet;
  domSteps: Step[];
  /** coeficiente de ln(factor) al desarrollar */
  terms: { f: F; c: Q }[];
}

const D = (s: RealSet) => toTex(s);
const NOT = (xs: number[]) => complement(xs.map(x => point(q(x))));
const DOM = (s: RealSet) => `\\operatorname{Dom} f = ${D(s)}`;

/** Término c·u'/u de la derivada (sin signo inicial): «\frac{1}{2(x - 3)}», «\frac{3x}{x^{2} + 1}». */
function termTex(f: F, c: Q): string {
  const a = c.abs();
  const p = f.kind === 'lin' ? a : a.mul(q(2));
  const top = f.kind === 'lin' ? p.n.toString() : (p.n === 1n ? 'x' : `${p.n}x`);
  const bottom = p.d === 1n ? ft(f) : `${p.d}${fp(f)}`;
  return `\\frac{${top}}{${bottom}}`;
}
const joinSigned = (items: { neg: boolean; tex: string }[]) =>
  items.map((it, i) => (i === 0 ? (it.neg ? `-${it.tex}` : it.tex) : `${it.neg ? ' - ' : ' + '}${it.tex}`)).join('');

function derivTex(terms: { f: F; c: Q }[]): string {
  return joinSigned(terms.map(t => ({ neg: t.c.sign() < 0, tex: termTex(t.f, t.c) })));
}

/** Desarrollo con propiedades: «\frac{1}{2}\ln\left(x^{2} + 1\right) - 2\ln\left|x - 1\right|». */
function expansionTex(terms: { f: F; c: Q }[], dom: RealSet): string {
  return joinSigned(terms.map(t => {
    // Valor absoluto si el factor lineal puede ser negativo dentro del dominio: ln(u²) = 2 ln|u|.
    const abs = t.f.kind === 'lin' && intersection(dom, [iv(null, false, q(t.f.r), false)]).length > 0;
    const L = abs ? `\\ln\\left|${ft(t.f)}\\right|` : `\\ln\\left(${ft(t.f)}\\right)`;
    return { neg: t.c.sign() < 0, tex: cx(t.c.abs(), L) };
  }));
}

/** Suma de c·u'/u como una sola fracción: numerador y denominador (factorizado). */
function combined(terms: { f: F; c: Q }[]): string {
  const L = terms.reduce((l, t) => { const d = t.c.d; let a = l, b = d; while (b) [a, b] = [b, a % b]; return (l / a) * d; }, 1n);
  let N = Poly.ZERO;
  terms.forEach((t, i) => {
    const others = terms.filter((_, j) => j !== i).reduce((acc, s) => acc.mul(poly(s.f)), Poly.const(Q.ONE));
    const du = t.f.kind === 'lin' ? Poly.const(Q.ONE) : P(0, 2);
    N = N.add(du.mul(others).scale(t.c.mul(Q.of(L))));
  });
  const den = `${L === 1n ? '' : L}${terms.map(t => fp(t.f)).join('')}`;
  const neg = N.lead.sign() < 0;
  return `${neg ? '-' : ''}\\frac{${pfNum(neg ? N.neg() : N)}}{${den}}`;
}

/** Nivel normal: ln( √(x² + k) / (x − c)^m ) y variantes con ∛ o con cubo. */
function evenDen(r: Rng): Case {
  const k = r.int(1, 9), c = r.nz(-5, 5), m = r.pick([2, 2, 4]);
  const form = r.pick(['sqrt', 'sqrt', 'cbrt', 'cube'] as const);
  const Q2 = `x^{2} + ${k}`;
  const top = form === 'sqrt' ? `\\sqrt{${Q2}}` : form === 'cbrt' ? `\\sqrt[3]{${Q2}}` : `\\left(${Q2}\\right)^{3}`;
  const e = form === 'sqrt' ? q(1, 2) : form === 'cbrt' ? q(1, 3) : q(3);
  const L = T(lin(q(c)));
  const dom = NOT([c]);
  return {
    arg: `\\frac{${top}}{\\left(${L}\\right)^{${m}}}`,
    dom,
    terms: [{ f: { kind: 'quad', k }, c: e }, { f: { kind: 'lin', r: c }, c: q(-m) }],
    domSteps: [
      { text: 'El logaritmo exige que su argumento sea **positivo**:', math: `\\frac{${top}}{\\left(${L}\\right)^{${m}}} > 0` },
      { text: `El numerador es positivo para todo $x$: $${Q2} \\ge ${k} > 0$, así que ${form === 'cube' ? 'su cubo' : 'la raíz'} existe y es positiv${form === 'cube' ? 'o' : 'a'}.` },
      { text: `El denominador es una potencia par: $\\left(${L}\\right)^{${m}} \\ge 0$, y vale $0$ solo en $x = ${c}$ (ahí la fracción no existe). En cualquier otro punto es positivo.` },
      { text: 'Positivo entre positivo es positivo; solo se quita el cero del denominador:', math: `${DOM(dom)} = \\mathbb{R}\\setminus\\{${c}\\}` },
    ],
  };
}

/** Nivel intermedio: √(x − a)/(x − c)², (x − a)³/√(x² + k) y (x − c)²·∛(x − a). */
function shifted(r: Rng): Case {
  const a = r.int(-5, 5);
  let c = a + r.nz(-4, 5); if (c === a) c = a + 1;
  const A = T(lin(q(a)));
  const kind = r.pick(['sqrtOverSq', 'cubeOverSqrt', 'sqTimesCbrt'] as const);
  const right: RealSet = [iv(q(a), false, null, false)];
  if (kind === 'cubeOverSqrt') {
    const k = r.int(1, 9);
    return {
      arg: `\\frac{${lp(a)}^{3}}{\\sqrt{x^{2} + ${k}}}`,
      dom: right,
      terms: [{ f: { kind: 'lin', r: a }, c: q(3) }, { f: { kind: 'quad', k }, c: q(-1, 2) }],
      domSteps: [
        { text: 'El argumento del logaritmo debe ser positivo:', math: `\\frac{${lp(a)}^{3}}{\\sqrt{x^{2} + ${k}}} > 0` },
        { text: `El denominador siempre existe y es positivo: $x^{2} + ${k} > 0$ para todo $x$.` },
        { text: `Entonces basta con que el numerador sea positivo. Una potencia **impar** conserva el signo de la base:`, math: `${lp(a)}^{3} > 0 \\;\\Longleftrightarrow\\; ${A} > 0 \\;\\Longleftrightarrow\\; x > ${a}` },
        { text: 'Por tanto:', math: DOM(right) },
      ],
    };
  }
  const dom = intersection(right, NOT([c]));
  const inside = c > a;
  const tail: Step = { text: inside ? `Quitamos $x = ${c}$, que está en $(${a}, \\infty)$:` : `El punto $x = ${c}$ ya queda fuera de $(${a}, \\infty)$:`, math: DOM(dom) };
  if (kind === 'sqrtOverSq') return {
    arg: `\\frac{\\sqrt{${A}}}{${lp(c)}^{2}}`,
    dom,
    terms: [{ f: { kind: 'lin', r: a }, c: q(1, 2) }, { f: { kind: 'lin', r: c }, c: q(-2) }],
    domSteps: [
      { text: 'Condiciones: radicando no negativo, denominador distinto de cero y argumento del logaritmo positivo.', math: `${A} \\ge 0, \\qquad ${lp(c)}^{2} \\ne 0, \\qquad \\frac{\\sqrt{${A}}}{${lp(c)}^{2}} > 0` },
      { text: `El denominador es positivo si $x \\ne ${c}$. Entonces el cociente es positivo exactamente cuando la raíz es positiva: si valiera $0$, tendríamos $\\ln 0$, que no existe. El radicando debe ser **estrictamente** positivo:`, math: `${A} > 0 \\;\\Longrightarrow\\; x > ${a}` },
      tail,
    ],
  };
  return {
    arg: `${lp(c)}^{2}\\sqrt[3]{${A}}`,
    dom,
    terms: [{ f: { kind: 'lin', r: c }, c: q(2) }, { f: { kind: 'lin', r: a }, c: q(1, 3) }],
    domSteps: [
      { text: 'El argumento del logaritmo debe ser positivo:', math: `${lp(c)}^{2}\\sqrt[3]{${A}} > 0` },
      { text: `La raíz cúbica existe para todo número real y tiene el **mismo signo** que el radicando. El cuadrado es positivo salvo en $x = ${c}$, donde vale $0$.` },
      { text: 'El producto es positivo cuando la raíz es positiva y el cuadrado no se anula:', math: `${A} > 0 \\;\\Longrightarrow\\; x > ${a}, \\qquad x \\ne ${c}` },
      tail,
    ],
  };
}

/** Nivel difícil: (x² + k)^m √((x − a)/(x − b)) y (x − a)³ / ((x − b)(x² + k)²): tabla de signos. */
function ratio(r: Rng): Case {
  const [a, b] = r.sample([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 2);
  const k = r.int(1, 9), A = T(lin(q(a))), B = T(lin(q(b)));
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const dom: RealSet = [iv(null, false, q(lo), false), iv(q(hi), false, null, false)];
  const kind = r.pick(['sqrtRatio', 'cubeRatio'] as const);
  const { table } = signSet([{ p: lin(q(a)), e: kind === 'cubeRatio' ? 3 : 1 }], [{ p: lin(q(b)), e: 1 }], true);
  if (kind === 'sqrtRatio') {
    const m = r.pick([1, 2, 3]);
    const QQ = m === 1 ? `\\left(x^{2} + ${k}\\right)` : `\\left(x^{2} + ${k}\\right)^{${m}}`;
    return {
      arg: `${QQ}\\sqrt{\\frac{${A}}{${B}}}`,
      dom,
      terms: [{ f: { kind: 'quad', k }, c: q(m) }, { f: { kind: 'lin', r: a }, c: q(1, 2) }, { f: { kind: 'lin', r: b }, c: q(-1, 2) }],
      domSteps: [
        { text: `El factor $${QQ}$ es positivo siempre. La raíz exige radicando $\\ge 0$ con $x \\ne ${b}$, y el logaritmo exige argumento positivo (la raíz no puede valer $0$). Todo se reduce a:`, math: `\\frac{${A}}{${B}} > 0` },
        { text: 'Tabla de signos:', math: table },
        { text: `El cociente es positivo fuera de las dos raíces; $x = ${a}$ da $\\ln 0$ y $x = ${b}$ anula el denominador, así que ambos se excluyen:`, math: DOM(dom) },
      ],
    };
  }
  return {
    arg: `\\frac{${lp(a)}^{3}}{${lp(b)}\\left(x^{2} + ${k}\\right)^{2}}`,
    dom,
    terms: [{ f: { kind: 'lin', r: a }, c: q(3) }, { f: { kind: 'lin', r: b }, c: q(-1) }, { f: { kind: 'quad', k }, c: q(-2) }],
    domSteps: [
      { text: 'El argumento del logaritmo debe ser positivo:', math: `\\frac{${lp(a)}^{3}}{${lp(b)}\\left(x^{2} + ${k}\\right)^{2}} > 0` },
      { text: `El factor $\\left(x^{2} + ${k}\\right)^{2}$ es positivo siempre, así que no cambia el signo. El cubo $${lp(a)}^{3}$ tiene el signo de $${A}$.` },
      { text: 'Tabla de signos de lo que queda:', math: table },
      { text: 'Nos quedamos con los intervalos positivos (los ceros no sirven: $\\ln 0$ no existe y el denominador no puede anularse):', math: DOM(dom) },
    ],
  };
}

/** Puntos del dominio para comparar derivadas: semienteros y enteros que no sean extremos. */
function domainPoints(dom: RealSet): number[] {
  // Semienteros en [−7.5, 7.5]; si el dominio deja menos de 8, cuartos en [−15, 15].
  const grid = (den: number, lim: number) => {
    const out: number[] = [];
    for (let t = -lim * den; t <= lim * den; t++) { const x = q(t, den); if (contains(dom, x)) out.push(x.toNumber()); }
    return out;
  };
  let out = grid(2, 7.5);
  if (out.length < 8) out = grid(4, 15);
  // Repartidos por todo el dominio: entre 8 y 12.
  const step = Math.max(1, Math.floor(out.length / 12));
  return out.filter((_, i) => i % step === 0).slice(0, 12);
}

export const derLogarithm: Generator = {
  id: 'der-log', topic: 'derivatives', title: 'Logaritmo: dominio y derivada',
  description: 'f(x) = ln(A(x)) con raíces, potencias y cocientes: dominio exacto (A > 0) y derivada usando las propiedades del logaritmo.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const c = d === 1 ? evenDen(r) : d === 2 ? shifted(r) : ratio(r);
    const target = derivTex(c.terms);
    const f = `\\ln\\left(${c.arg}\\right)`;
    const at = domainPoints(c.dom);
    const sign = (x: Q) => (x.sign() < 0 ? q(-1) : q(1));
    const hasQuad = c.terms.some(t => t.f.kind === 'quad');
    const traps = [
      { value: derivTex(c.terms.map(t => ({ f: t.f, c: sign(t.c) }))), message: 'Al usar $\\ln\\left(u^{p}\\right) = p\\ln u$, el exponente pasa multiplicando; recuerda que $\\sqrt{u} = u^{1/2}$ y $\\sqrt[3]{u} = u^{1/3}$.' },
      { value: derivTex(c.terms.map(t => ({ f: t.f, c: t.c.abs() }))), message: 'El logaritmo de un cociente es una **resta**: $\\ln\\frac{A}{B} = \\ln A - \\ln B$.' },
      ...(hasQuad ? [{ value: joinSigned(c.terms.map(t => ({ neg: t.c.sign() < 0, tex: t.f.kind === 'quad' ? `\\frac{${cx(t.c.abs(), '')}}{${ft(t.f)}}` : termTex(t.f, t.c) }))), message: "$(\\ln u)' = \\frac{u'}{u}$: para el logaritmo de $x^{2} + k$ falta multiplicar por $u' = 2x$." }] : []),
      { value: c.terms.map(t => `\\left(${t.c.sign() < 0 ? '-' : ''}${termTex(t.f, t.c)}\\right)`).join(''), message: 'Las propiedades convierten productos en **sumas**: $\\ln(AB) = \\ln A + \\ln B$ y $\\ln\\frac{A}{B} = \\ln A - \\ln B$. Después se deriva cada sumando.' },
      { value: `\\frac{1}{${c.arg}}`, message: "Falta la regla de la cadena: $(\\ln u)' = \\frac{u'}{u}$, no $\\frac{1}{u}$." },
    ];
    const expansion = expansionTex(c.terms, c.dom);
    const steps: Step[] = [
      { text: '**Dominio.**' },
      ...c.domSteps,
      { text: "**Derivada.** Antes de derivar conviene desarrollar con las propiedades del logaritmo: $\\ln(AB) = \\ln A + \\ln B$, $\\ln\\frac{A}{B} = \\ln A - \\ln B$ y $\\ln A^{p} = p\\ln A$, con $\\sqrt[n]{A} = A^{1/n}$. En el dominio de $f$:", math: `f(x) = ${expansion}` },
      ...(expansion.includes('\\left|') ? [{ text: 'El valor absoluto aparece porque, dentro del dominio, ' + (expansion.split('\\left|').length > 2 ? 'esos factores también toman' : 'ese factor también toma') + ' valores negativos: $\\ln\\left(u^{2}\\right) = 2\\ln|u|$. No cambia la derivada, porque $(\\ln|u|)\' = \\frac{u\'}{u}$.' }] : []),
      { text: "Derivamos término a término con $(\\ln u)' = \\frac{u'}{u}$: $(\\ln(x - r))' = \\frac{1}{x - r}$ y $(\\ln(x^{2} + k))' = \\frac{2x}{x^{2} + k}$.", math: `f'(x) = ${target}` },
      { text: 'Si se prefiere una sola fracción, con denominador común:', math: `f'(x) = ${combined(c.terms)}` },
    ];
    return multiExercise(base, {
      prompt: 'Para la función dada: (a) determina su dominio; (b) calcula su derivada, usando las propiedades de los logaritmos antes de derivar.',
      display: `f(x) = ${f}`,
      parts: [
        { key: 'dom', title: 'Dominio', prompt: 'Dominio de $f$ (intervalo o unión de intervalos)', spec: { kind: 'interval', target: c.dom }, answerTex: D(c.dom) },
        fxPart('der', 'Derivada', "Derivada $f'(x)$", target, traps, { at }),
      ],
      hints: [
        'Dominio: el argumento del logaritmo debe ser **positivo**, y cada raíz cuadrada debe estar definida.',
        'Desarrolla antes de derivar: $\\ln\\frac{\\sqrt{A}}{B^{2}} = \\frac{1}{2}\\ln A - 2\\ln B$.',
        "$(\\ln u)' = \\frac{u'}{u}$; deja la derivada como suma de fracciones o en una sola, como prefieras.",
      ],
      steps,
    });
  },
};
