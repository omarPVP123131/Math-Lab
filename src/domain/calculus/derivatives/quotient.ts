// Regla del cociente con logaritmos: (u/v)' = (u'v − uv')/v². Nivel normal: ln x / xⁿ y xⁿ / ln x;
// nivel intermedio: ln x / (ax + b), (ln x)² / x y ln x / √x; nivel difícil: (p + q ln x)/(r + s ln x), donde los
// logaritmos se cancelan en el numerador, y ln x / (x² + c).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { type Base, P, T, q, cx, xp, fxAnswer, ws, SIMPLIFY } from './shared';

/** Puntos de x > 0 (el dominio de ln x). */
const AT = [0.25, 0.5, 0.75, 1.5, 2, 2.5, 3, 4, 5, 6];

interface Case {
  f: string; U: string; V: string; dU: string; dV: string;
  /** texto extra al derivar u y v */
  deriveText?: string;
  /** pasos de simplificación después de aplicar la fórmula */
  simplify: Step[];
  target: string;
  extraTraps?: { value: string; message: string }[];
}

/** «p + q\ln x» con signos y sin términos nulos. */
function lnLin(p: number, qq: number): string {
  const L = cx(q(qq), '\\ln x');
  if (p === 0) return L;
  return `${p} ${qq < 0 ? '-' : '+'} ${cx(q(Math.abs(qq)), '\\ln x')}`;
}

function lnOverPow(r: Rng): Case {
  const n = r.pick([1, 2, 2, 3, 4]), a = r.pick([1, 1, 2, 3]);
  const A = q(a);
  const U = cx(A, '\\ln x'), dU = `\\frac{${a}}{x}`, V = xp(n), dV = n === 1 ? '1' : cx(q(n), xp(n - 1));
  const head = cx(A, xp(n - 1)), lnTerm = cx(q(a * n), `${xp(n - 1)}\\ln x`);
  const num = a === 1 ? `1 - ${cx(q(n), '\\ln x')}` : `${a}\\left(1 - ${cx(q(n), '\\ln x')}\\right)`;
  const target = `\\frac{${num}}{${xp(n + 1)}}`;
  const first: Step = { text: `En el numerador, $\\frac{${a}}{x}\\cdot ${V} = ${head}$:`, math: `f'(x) = \\frac{${head} - ${lnTerm}}{${xp(2 * n)}}` };
  return {
    f: `\\frac{${U}}{${V}}`, U, V, dU, dV,
    simplify: n === 1
      ? [first, ...(a === 1 ? [] : [{ text: `Sacamos el factor común $${a}$:`, math: `f'(x) = ${target}` }])]
      : [first, { text: `Sacamos el factor común $${xp(n - 1)}$ y simplificamos con el denominador, porque $x^{${2 * n}} = ${xp(n - 1)}\\cdot ${xp(n + 1)}$:`, math: `f'(x) = \\frac{${xp(n - 1)}\\left(${a} - ${cx(q(a * n), '\\ln x')}\\right)}{${xp(2 * n)}} = ${target}` }],
    target,
  };
}

function powOverLn(r: Rng): Case {
  const n = r.pick([1, 2, 2, 3]);
  const U = xp(n), dU = n === 1 ? '1' : cx(q(n), xp(n - 1)), V = '\\ln x', dV = '\\frac{1}{x}';
  const numer = n === 1 ? '\\ln x - 1' : `${xp(n - 1)}\\left(${n}\\ln x - 1\\right)`;
  const target = `\\frac{${numer}}{\\left(\\ln x\\right)^{2}}`;
  const rest = n === 1 ? '1' : xp(n - 1);
  return {
    f: `\\frac{${U}}{\\ln x}`, U, V, dU, dV,
    simplify: [
      { text: `En el segundo término, $${U}\\cdot\\frac{1}{x} = ${rest}$:`, math: `f'(x) = \\frac{${n === 1 ? '' : dU}\\ln x - ${rest}}{\\left(\\ln x\\right)^{2}}` },
      ...(n === 1 ? [] : [{ text: `Sacamos el factor común $${xp(n - 1)}$:`, math: `f'(x) = ${target}` }]),
      { text: 'Ojo: $(\\ln x)^{2}$ **no** es $\\ln(x^{2}) = 2\\ln x$; se deja como el cuadrado del logaritmo.' },
    ],
    target,
  };
}

function lnOverLinear(r: Rng): Case {
  const a = r.pick([1, 2, 3]), b = r.nz(-6, 6);
  const Vp = P(b, a), V = T(Vp);
  const target = `\\frac{${V} - ${cx(q(a), 'x')}\\ln x}{x\\left(${V}\\right)^{2}}`;
  return {
    f: `\\frac{\\ln x}{${V}}`, U: '\\ln x', V, dU: '\\frac{1}{x}', dV: String(a),
    simplify: [
      { text: `El primer término del numerador es $\\frac{1}{x}\\left(${V}\\right) = \\frac{${V}}{x}$. Multiplicamos numerador y denominador por $x$ para quitar la fracción interna:`, math: `f'(x) = \\frac{\\frac{${V}}{x} - ${cx(q(a), '\\ln x')}}{\\left(${V}\\right)^{2}}\\cdot\\frac{x}{x} = ${target}` },
    ],
    target,
  };
}

function lnSquaredOverX(): Case {
  const target = '\\frac{\\ln x\\left(2 - \\ln x\\right)}{x^{2}}';
  return {
    f: '\\frac{\\left(\\ln x\\right)^{2}}{x}', U: '\\left(\\ln x\\right)^{2}', V: 'x', dU: '\\frac{2\\ln x}{x}', dV: '1',
    deriveText: 'Para $u = (\\ln x)^{2}$ se usa la regla de la cadena: $u\' = 2\\ln x\\cdot\\frac{1}{x}$.',
    simplify: [
      { text: 'Simplificamos $\\frac{2\\ln x}{x}\\cdot x = 2\\ln x$ y sacamos el factor común $\\ln x$:', math: `f'(x) = \\frac{2\\ln x - \\left(\\ln x\\right)^{2}}{x^{2}} = ${target}` },
    ],
    target,
    extraTraps: [{ value: '\\frac{2\\ln x\\cdot x - \\left(\\ln x\\right)^{2}}{x^{2}}', message: 'La derivada de $(\\ln x)^{2}$ necesita la regla de la cadena: es $2\\ln x\\cdot\\frac{1}{x}$, no $2\\ln x$.' }],
  };
}

function lnOverSqrt(): Case {
  const target = '\\frac{2 - \\ln x}{2x\\sqrt{x}}';
  return {
    f: '\\frac{\\ln x}{\\sqrt{x}}', U: '\\ln x', V: '\\sqrt{x}', dU: '\\frac{1}{x}', dV: '\\frac{1}{2\\sqrt{x}}',
    deriveText: 'Con $\\sqrt{x} = x^{1/2}$: $v\' = \\frac{1}{2}x^{-1/2} = \\frac{1}{2\\sqrt{x}}$.',
    simplify: [
      { text: 'El denominador es $(\\sqrt{x})^{2} = x$, y $\\frac{1}{x}\\sqrt{x} = \\frac{1}{\\sqrt{x}}$:', math: 'f\'(x) = \\frac{\\frac{1}{\\sqrt{x}} - \\frac{\\ln x}{2\\sqrt{x}}}{x}' },
      { text: 'Multiplicamos numerador y denominador por $2\\sqrt{x}$:', math: `f'(x) = \\frac{2 - \\ln x}{2\\sqrt{x}\\cdot x} = ${target}` },
    ],
    target,
  };
}

function lnRatio(r: Rng): Case {
  let p = 0, qq = 1, rr = 0, s = 1;
  for (let i = 0; i < 50; i++) {
    p = r.int(-4, 4); qq = r.pick([1, -1, 2]); rr = r.nz(-4, 4); s = r.pick([1, -1, 1, 2]);
    if (qq * rr - p * s !== 0 && !(p === rr && qq === s)) break;
  }
  const U = lnLin(p, qq), V = lnLin(rr, s);
  const K = qq * rr - p * s;
  const target = K < 0 ? `-\\frac{${-K}}{x\\left(${V}\\right)^{2}}` : `\\frac{${K}}{x\\left(${V}\\right)^{2}}`;
  const qv = lnLin(qq * rr, qq * s), sp = lnLin(s * p, s * qq);
  return {
    f: `\\frac{${U}}{${V}}`, U, V, dU: `\\frac{${qq}}{x}`, dV: `\\frac{${s}}{x}`,
    simplify: [
      { text: 'Los dos términos del numerador tienen el factor $\\frac{1}{x}$; lo pasamos al denominador:', math: `f'(x) = \\frac{${qq === 1 ? '' : qq === -1 ? '-' : qq}\\left(${V}\\right) - ${s === 1 ? '' : s === -1 ? '\\left(-1\\right)' : s}\\left(${U}\\right)}{x\\left(${V}\\right)^{2}}` },
      { text: 'Desarrollamos: los términos con $\\ln x$ se cancelan.', math: `f'(x) = \\frac{${qv} - \\left(${sp}\\right)}{x\\left(${V}\\right)^{2}} = ${target}` },
    ],
    target,
  };
}

function lnOverQuad(r: Rng): Case {
  const c = r.int(1, 9);
  const V = `x^{2} + ${c}`;
  const target = `\\frac{x^{2} + ${c} - 2x^{2}\\ln x}{x\\left(x^{2} + ${c}\\right)^{2}}`;
  return {
    f: `\\frac{\\ln x}{${V}}`, U: '\\ln x', V, dU: '\\frac{1}{x}', dV: '2x',
    simplify: [
      { text: 'Multiplicamos numerador y denominador por $x$ para quitar la fracción $\\frac{1}{x}$:', math: `f'(x) = \\frac{\\frac{${V}}{x} - 2x\\ln x}{\\left(${V}\\right)^{2}}\\cdot\\frac{x}{x} = ${target}` },
    ],
    target,
  };
}

export const derQuotient: Generator = {
  id: 'der-coc', topic: 'derivatives', title: 'Regla del cociente con logaritmo',
  description: "(u/v)' = (u'v − uv')/v² con ln x en el numerador o en el denominador; simplificación de fracciones compuestas.",
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const c: Case = d === 1 ? (r.bool() ? lnOverPow(r) : powOverLn(r))
      : d === 2 ? r.pick([() => lnOverLinear(r), () => lnSquaredOverX(), () => lnOverSqrt()])()
      : (r.bool(0.6) ? lnRatio(r) : lnOverQuad(r));
    const { U, V, dU, dV } = c;
    const steps: Step[] = [
      { text: 'Es un cociente: $u$ es el numerador y $v$ el denominador.', math: `u = ${U}, \\qquad v = ${V}` },
      { text: `Derivamos cada una (recuerda que $(\\ln x)' = \\frac{1}{x}$).${c.deriveText ? ' ' + c.deriveText : ''}`, math: `u' = ${dU}, \\qquad v' = ${dV}` },
      { text: "Regla del cociente: $\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^{2}}$.", math: `f'(x) = \\frac{${ws(dU)}\\cdot ${ws(V)} - ${ws(U)}\\cdot ${ws(dV)}}{${V === 'x' ? 'x' : `\\left(${V}\\right)`}^{2}}` },
      ...c.simplify,
      { text: 'Dominio: la derivada solo tiene sentido donde $f$ está definida, es decir, con $x > 0$ (por el logaritmo) y sin anular el denominador.' },
    ];
    const W = (s: string) => `\\left(${s}\\right)`;
    const traps = [
      { value: `\\frac{${W(U)}${W(dV)} - ${W(dU)}${W(V)}}{${W(V)}^{2}}`, message: "El orden del numerador importa: $\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^{2}}$. Con el orden invertido sale el signo contrario." },
      { value: `\\frac{${dU}}{${dV}}`, message: 'La derivada de un cociente **no** es el cociente de las derivadas: usa $\\frac{u\'v - uv\'}{v^{2}}$.' },
      { value: `${W(dU)}${W(V)} - ${W(U)}${W(dV)}`, message: 'Falta dividir entre $v^{2}$: la regla es $\\frac{u\'v - uv\'}{v^{2}}$.' },
      { value: `\\frac{${W(dU)}${W(V)} + ${W(U)}${W(dV)}}{${W(V)}^{2}}`, message: "En la regla del cociente el numerador lleva **resta**: $u'v - uv'$." },
      { value: `\\frac{${W(dU)}${W(V)} - ${W(U)}${W(dV)}}{${W(V)}}`, message: 'El denominador de la regla del cociente es $v^{2}$, no $v$.' },
      ...(c.extraTraps ?? []),
    ];
    return {
      ...base,
      prompt: 'Deriva la función con la regla del cociente y simplifica el resultado.',
      display: `f(x) = ${c.f}`,
      answer: fxAnswer(c.target, traps, { at: AT }),
      answerTex: `f'(x) = ${c.target}`,
      hints: [
        "Regla del cociente: $\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^{2}}$ (el orden del numerador importa).",
        "$(\\ln x)' = \\frac{1}{x}$. Si en el numerador queda una fracción con $x$ abajo, multiplica arriba y abajo por $x$.",
        SIMPLIFY,
      ],
      steps,
    };
  },
};
