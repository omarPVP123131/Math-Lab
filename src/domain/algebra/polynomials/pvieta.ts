// Relaciones de Cardano-Vieta: suma, productos y producto de las raíces sin resolver, expresiones
// simétricas, raíces en progresión aritmética o geométrica y polinomios con raíces transformadas.
import type { Exercise, Generator, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { CS } from '../../../core/complex/complex';
import { type Base, T, X, q, fromRoots, multiExercise, numPart, par, polyAnswer, rootsPart, ruffini, solveQuad, termsTex } from './shared';

const fr = (n: Q, d: Q) => `\\dfrac{${n.tex()}}{${d.tex()}}`;
const ABG = '\\alpha, \\beta, \\gamma';
const S1 = '\\alpha+\\beta+\\gamma', S2 = '\\alpha\\beta+\\alpha\\gamma+\\beta\\gamma', S3 = '\\alpha\\beta\\gamma';

/** Cúbica (o cuártica) con coeficientes enteros: suma, suma de productos dos a dos y producto. */
function elementary(r: Rng, base: Base): Exercise {
  const a = q(r.pick([1, 1, 2, 3, -1, -2])), b = q(r.int(-9, 9)), c = q(r.int(-9, 9));
  const noDiv = 'Falta dividir entre el coeficiente principal.';
  const sumTraps: Trap<Q>[] = [{ value: b.div(a), message: 'Revisa el signo: la suma de las raíces es $-\\frac{b}{a}$.' }, { value: b.neg(), message: noDiv }];
  if (r.bool(0.35)) {
    const d = q(r.int(-9, 9)), e = q(r.nz(-9, 9));
    const p = new Poly([e, d, c, b, a]);
    const s1 = b.neg().div(a), s2 = c.div(a), s4 = e.div(a);
    return multiExercise(base, {
      prompt: 'Sean $\\alpha, \\beta, \\gamma, \\delta$ las raíces de $P(x)$. Sin resolver la ecuación, calcula:',
      display: `P(x) = ${T(p)}`,
      parts: [
        numPart('s1', 'Suma', 'La suma $\\alpha+\\beta+\\gamma+\\delta$.', s1, sumTraps, '$\\alpha+\\beta+\\gamma+\\delta$'),
        numPart('s2', 'Productos dos a dos', 'La suma de los productos de dos en dos, $\\alpha\\beta+\\alpha\\gamma+\\alpha\\delta+\\beta\\gamma+\\beta\\delta+\\gamma\\delta$.', s2, [{ value: s2.neg(), message: 'Revisa el signo: los signos alternan, $-\\frac{b}{a}$, $+\\frac{c}{a}$, $-\\frac{d}{a}$, $+\\frac{e}{a}$.' }, { value: c, message: noDiv }], '$\\sum \\alpha\\beta$'),
        numPart('s4', 'Producto', 'El producto $\\alpha\\beta\\gamma\\delta$.', s4, [{ value: s4.neg(), message: 'En grado 4 el producto es $+\\frac{e}{a}$: el signo es $(-1)^{4}$.' }, { value: e, message: noDiv }], '$\\alpha\\beta\\gamma\\delta$'),
      ],
      hints: [
        'Si $P(x) = a(x-\\alpha)(x-\\beta)(x-\\gamma)(x-\\delta)$, compara coeficientes al desarrollar.',
        'Los signos alternan: $-\\frac{b}{a}$, $+\\frac{c}{a}$, $-\\frac{d}{a}$, $+\\frac{e}{a}$.',
      ],
      steps: [
        { text: 'Para $ax^{4} + bx^{3} + cx^{2} + dx + e$ con raíces $\\alpha, \\beta, \\gamma, \\delta$, al desarrollar $a(x-\\alpha)(x-\\beta)(x-\\gamma)(x-\\delta)$ y comparar coeficientes:', math: '\\sum\\alpha = -\\frac{b}{a}, \\quad \\sum\\alpha\\beta = \\frac{c}{a}, \\quad \\sum\\alpha\\beta\\gamma = -\\frac{d}{a}, \\quad \\alpha\\beta\\gamma\\delta = \\frac{e}{a}' },
        { text: `Aquí $a = ${a.tex()}$, $b = ${b.tex()}$, $c = ${c.tex()}$, $e = ${e.tex()}$:`, math: `\\alpha+\\beta+\\gamma+\\delta = -${fr(b, a)} = ${s1.tex()}, \\quad \\sum\\alpha\\beta = ${fr(c, a)} = ${s2.tex()}, \\quad \\alpha\\beta\\gamma\\delta = ${fr(e, a)} = ${s4.tex()}` },
      ],
    });
  }
  const d = q(r.nz(-9, 9));
  const p = new Poly([d, c, b, a]);
  const s1 = b.neg().div(a), s2 = c.div(a), s3 = d.neg().div(a);
  return multiExercise(base, {
    prompt: `Sean $${ABG}$ las raíces de $P(x)$. Sin resolver la ecuación, calcula:`,
    display: `P(x) = ${T(p)}`,
    parts: [
      numPart('s1', 'Suma', `La suma $${S1}$.`, s1, sumTraps, `$${S1}$`),
      numPart('s2', 'Productos dos a dos', `La suma de los productos de dos en dos, $${S2}$.`, s2, [{ value: s2.neg(), message: 'Revisa el signo: es $+\\frac{c}{a}$.' }, { value: c, message: noDiv }], `$${S2}$`),
      numPart('s3', 'Producto', `El producto $${S3}$.`, s3, [{ value: s3.neg(), message: 'En grado 3 el producto es $-\\frac{d}{a}$: el signo es $(-1)^{3}$.' }, { value: d.neg(), message: noDiv }], `$${S3}$`),
    ],
    hints: [
      `Si $P(x) = a(x-\\alpha)(x-\\beta)(x-\\gamma)$, desarrolla y compara coeficientes con $ax^{3} + bx^{2} + cx + d$.`,
      'Los signos alternan: $-\\frac{b}{a}$, $+\\frac{c}{a}$, $-\\frac{d}{a}$.',
    ],
    steps: [
      { text: `Para $ax^{3} + bx^{2} + cx + d$ con raíces $${ABG}$, desarrollamos $a(x-\\alpha)(x-\\beta)(x-\\gamma) = a\\left[x^{3} - (${S1})x^{2} + (${S2})x - ${S3}\\right]$ y comparamos coeficientes (fórmulas de Cardano-Vieta):`, math: `${S1} = -\\frac{b}{a}, \\quad ${S2} = \\frac{c}{a}, \\quad ${S3} = -\\frac{d}{a}` },
      { text: `Aquí $a = ${a.tex()}$, $b = ${b.tex()}$, $c = ${c.tex()}$, $d = ${d.tex()}$:`, math: `${S1} = -${fr(b, a)} = ${s1.tex()}, \\quad ${S2} = ${fr(c, a)} = ${s2.tex()}, \\quad ${S3} = -${fr(d, a)} = ${s3.tex()}` },
    ],
  });
}

/** Expresiones simétricas de las raíces de una cúbica, en función de s1, s2, s3. */
interface Sym { key: string; title: string; tex: string; label: string; value: (s: Q[]) => Q; how: (s: Q[]) => string; traps: (s: Q[]) => Trap<Q>[] }
const SYMS: Sym[] = [
  {
    key: 'sq', title: 'Suma de cuadrados', tex: '\\alpha^{2}+\\beta^{2}+\\gamma^{2}', label: '$\\alpha^{2}+\\beta^{2}+\\gamma^{2}$',
    value: ([a, b]) => a.mul(a).sub(b.mul(q(2))),
    how: ([a, b]) => `(${S1})^{2} - 2(${S2}) = ${par(a)}^{2} - 2${par(b)}`,
    traps: ([a, b]) => [{ value: a.mul(a), message: 'Falta restar $2(\\alpha\\beta+\\alpha\\gamma+\\beta\\gamma)$: el cuadrado de la suma incluye los dobles productos.' }, { value: a.mul(a).add(b.mul(q(2))), message: 'Los dobles productos se **restan**: $(\\alpha+\\beta+\\gamma)^{2} = \\sum\\alpha^{2} + 2\\sum\\alpha\\beta$.' }],
  },
  {
    key: 'inv', title: 'Suma de inversos', tex: '\\frac{1}{\\alpha}+\\frac{1}{\\beta}+\\frac{1}{\\gamma}', label: '$\\frac{1}{\\alpha}+\\frac{1}{\\beta}+\\frac{1}{\\gamma}$',
    value: ([, b, c]) => b.div(c),
    how: ([, b, c]) => `\\frac{${S2}}{${S3}} = ${fr(b, c)}`,
    traps: ([a, b, c]) => [
      ...(b.isZero() ? [] : [{ value: c.div(b), message: 'Invertiste la fracción: al sumar los inversos con denominador común $\\alpha\\beta\\gamma$, el numerador es $\\alpha\\beta+\\alpha\\gamma+\\beta\\gamma$.' }]),
      ...(a.isZero() ? [] : [{ value: Q.ONE.div(a), message: 'La suma de los inversos no es el inverso de la suma.' }]),
    ],
  },
  {
    key: 'invsq', title: 'Inversos de los cuadrados', tex: '\\frac{1}{\\alpha^{2}}+\\frac{1}{\\beta^{2}}+\\frac{1}{\\gamma^{2}}', label: '$\\frac{1}{\\alpha^{2}}+\\frac{1}{\\beta^{2}}+\\frac{1}{\\gamma^{2}}$',
    value: ([a, b, c]) => b.mul(b).sub(q(2).mul(a).mul(c)).div(c.mul(c)),
    how: ([a, b, c]) => `\\frac{(${S2})^{2} - 2\\,${S3}\\,(${S1})}{(${S3})^{2}} = \\dfrac{${par(b)}^{2} - 2${par(c)}${par(a)}}{${par(c)}^{2}}`,
    traps: ([, b, c]) => [{ value: b.div(c).pow(2), message: 'Es el cuadrado de la suma de inversos: falta restar los dobles productos.' }],
  },
  {
    key: 'cube', title: 'Suma de cubos', tex: '\\alpha^{3}+\\beta^{3}+\\gamma^{3}', label: '$\\alpha^{3}+\\beta^{3}+\\gamma^{3}$',
    value: ([a, b, c]) => a.pow(3).sub(q(3).mul(a).mul(b)).add(q(3).mul(c)),
    how: ([a, b, c]) => `(${S1})^{3} - 3(${S1})(${S2}) + 3\\,${S3} = ${par(a)}^{3} - 3${par(a)}${par(b)} + 3${par(c)}`,
    traps: ([a]) => [{ value: a.pow(3), message: 'El cubo de la suma no es la suma de los cubos: faltan $-3\\sum\\alpha\\sum\\alpha\\beta + 3\\alpha\\beta\\gamma$.' }],
  },
  {
    key: 'mix', title: 'Suma mixta', tex: '\\alpha^{2}\\beta+\\alpha^{2}\\gamma+\\beta^{2}\\alpha+\\beta^{2}\\gamma+\\gamma^{2}\\alpha+\\gamma^{2}\\beta', label: '$\\sum \\alpha^{2}\\beta$',
    value: ([a, b, c]) => a.mul(b).sub(q(3).mul(c)),
    how: ([a, b, c]) => `(${S1})(${S2}) - 3\\,${S3} = ${par(a)}${par(b)} - 3${par(c)}`,
    traps: ([a, b]) => [{ value: a.mul(b), message: 'Al multiplicar $(\\sum\\alpha)(\\sum\\alpha\\beta)$ aparece tres veces $\\alpha\\beta\\gamma$: hay que restarlo.' }],
  },
  {
    key: 'shift', title: 'Producto desplazado', tex: '(\\alpha+1)(\\beta+1)(\\gamma+1)', label: '$(\\alpha+1)(\\beta+1)(\\gamma+1)$',
    value: ([a, b, c]) => c.add(b).add(a).add(Q.ONE),
    how: ([a, b, c]) => `${S3} + (${S2}) + (${S1}) + 1 = ${c.tex()} + ${par(b)} + ${par(a)} + 1`,
    traps: ([a, b, c]) => [{ value: c.add(Q.ONE), message: 'Al desarrollar aparecen también $\\sum\\alpha\\beta$ y $\\sum\\alpha$.' }, { value: c.sub(b).add(a).sub(Q.ONE), message: 'Revisa los signos: todos los términos del desarrollo son positivos.' }],
  },
];

function symmetric(r: Rng, base: Base): Exercise {
  const a = q(r.pick([1, 1, 2, -1])), b = q(r.int(-6, 6)), c = q(r.int(-6, 6)), d = q(r.nz(-6, 6));
  const p = new Poly([d, c, b, a]);
  const s = [b.neg().div(a), c.div(a), d.neg().div(a)];
  const chosen = r.sample(SYMS, 2);
  const steps: Step[] = [
    { text: `Por Cardano-Vieta, para $${T(p)}$:`, math: `${S1} = ${s[0].tex()}, \\quad ${S2} = ${s[1].tex()}, \\quad ${S3} = ${s[2].tex()}` },
    ...chosen.map(x => ({ text: `${x.title}: se escribe en función de las sumas anteriores.`, math: `${x.tex} = ${x.how(s)} = ${x.value(s).tex()}` })),
  ];
  return multiExercise(base, {
    prompt: `Sean $${ABG}$ las raíces de $P(x)$. Sin resolver la ecuación, calcula:`,
    display: `P(x) = ${T(p)}`,
    parts: chosen.map(x => numPart(x.key, x.title, `$${x.tex}$`, x.value(s), x.traps(s), x.label)),
    hints: [
      `Calcula primero $${S1}$, $${S2}$ y $${S3}$ con Cardano-Vieta.`,
      'Escribe cada expresión en función de esas tres sumas: por ejemplo, $\\alpha^{2}+\\beta^{2}+\\gamma^{2} = (\\alpha+\\beta+\\gamma)^{2} - 2(\\alpha\\beta+\\alpha\\gamma+\\beta\\gamma)$.',
      'Con fracciones de raíces, usa el denominador común $\\alpha\\beta\\gamma$.',
    ],
    steps,
  });
}

/** Raíces en progresión aritmética o geométrica: el coeficiente desconocido y las raíces. */
function progression(r: Rng, base: Base): Exercise {
  if (r.bool()) {
    let m = 0, t = 0;
    do { m = r.nz(-4, 4); t = r.int(1, 4); } while (Math.abs(m) === t);
    const roots = [m - t, m, m + t].map(x => q(x));
    const p = fromRoots(roots), b = p.coef(2), k = p.coef(1), d = p.coef(0);
    return multiExercise(base, {
      prompt: 'Las tres raíces de $P(x)$ están en progresión aritmética. Halla $k$ y las raíces:',
      display: `P(x) = ${termsTex([[1, 3], [b, 2], ['k', 1], [d, 0]])}`,
      parts: [
        numPart('k', 'Valor de k', 'El valor de $k$.', k, [{ value: k.neg(), message: 'Revisa el signo: en una cúbica mónica, el coeficiente de $x$ es $+(\\alpha\\beta+\\alpha\\gamma+\\beta\\gamma)$.' }], '$k$'),
        rootsPart('roots', 'Raíces', 'Las tres raíces.', roots.map(x => CS.of(x))),
      ],
      hints: [
        'Escribe las raíces como $r - t$, $r$ y $r + t$.',
        'La suma de las raíces da $r$ directamente; el producto da $t^{2}$.',
        '$k$ es la suma de los productos de dos en dos.',
      ],
      steps: [
        { text: 'Escribimos las raíces como $r - t$, $r$, $r + t$. La suma de las raíces es $-b$:', math: `(r-t) + r + (r+t) = 3r = ${b.neg().tex()} \\;\\Longrightarrow\\; r = ${m}` },
        { text: 'El producto de las raíces es $-d$:', math: `(r-t)\\,r\\,(r+t) = r\\left(r^{2} - t^{2}\\right) = ${d.neg().tex()} \\;\\Longrightarrow\\; ${m}\\left(${m * m} - t^{2}\\right) = ${d.neg().tex()} \\;\\Longrightarrow\\; t^{2} = ${t * t}` },
        { text: `Con $t = ${t}$ (con $t = -${t}$ salen las mismas raíces), las raíces son:`, math: `${m - t},\\ ${m},\\ ${m + t}` },
        { text: '$k$ es la suma de los productos de dos en dos:', math: `k = (r-t)r + (r-t)(r+t) + r(r+t) = 3r^{2} - t^{2} = ${3 * m * m} - ${t * t} = ${k.tex()}` },
      ],
    });
  }
  // Progresión geométrica u, uρ, uρ²: el término central m = uρ cumple m³ = −d y k = m·(suma).
  const u = r.nz(-2, 2), rho = r.pick([2, 3, -2]);
  const roots = [u, u * rho, u * rho * rho].map(x => q(x));
  const p = fromRoots(roots), b = p.coef(2), k = p.coef(1), d = p.coef(0), m = q(u * rho);
  const { q: quo, math } = ruffini(p, m);
  const quad = solveQuad(quo);
  return multiExercise(base, {
    prompt: 'Las tres raíces de $P(x)$ están en progresión geométrica. Halla $k$ y las raíces:',
    display: `P(x) = ${termsTex([[1, 3], [b, 2], ['k', 1], [d, 0]])}`,
    parts: [
      numPart('k', 'Valor de k', 'El valor de $k$.', k, [{ value: k.neg(), message: 'Revisa el signo: en una cúbica mónica, el coeficiente de $x$ es $+(\\alpha\\beta+\\alpha\\gamma+\\beta\\gamma)$.' }], '$k$'),
      rootsPart('roots', 'Raíces', 'Las tres raíces.', roots.map(x => CS.of(x))),
    ],
    hints: [
      'Escribe las raíces como $\\frac{m}{\\rho}$, $m$ y $m\\rho$.',
      'El producto de las raíces es $m^{3}$: da el término central.',
      'La suma de los productos de dos en dos es $m$ veces la suma de las raíces.',
    ],
    steps: [
      { text: 'Escribimos las raíces como $\\frac{m}{\\rho}$, $m$, $m\\rho$. Su producto es $m^{3}$ y vale $-d$:', math: `m^{3} = ${d.neg().tex()} \\;\\Longrightarrow\\; m = ${m.tex()}` },
      { text: 'La suma de los productos de dos en dos es $m$ veces la suma de las raíces, que vale $-b$:', math: `k = \\frac{m^{2}}{\\rho} + m^{2} + m^{2}\\rho = m\\left(\\frac{m}{\\rho} + m + m\\rho\\right) = ${m.tex()}\\cdot ${par(b.neg())} = ${k.tex()}` },
      { text: `Como $x = ${m.tex()}$ es raíz, dividimos con Ruffini:`, math },
      ...quad.steps,
      { text: 'Las raíces son:', math: roots.map(x => x.tex()).join(',\\ ') },
    ],
  });
}

/** Polinomio mónico cuyas raíces son las de P transformadas (desplazadas, multiplicadas, inversas o al cuadrado). */
function transformed(r: Rng, base: Base): Exercise {
  const b = q(r.int(-6, 6)), c = q(r.int(-6, 6)), d = q(r.nz(-6, 6));
  const p = new Poly([d, c, b, Q.ONE]);
  const s1 = b.neg(), s2 = c, s3 = d.neg();
  const v = r.pick(['shift', 'scale', 'inv', 'sq'] as const);
  const h = r.pick([2, 3, -2, -1]), H = q(h);
  let target: Poly, roots: string, steps: Step[], traps: { value: Poly; message: string }[] = [];
  if (v === 'shift') {
    target = p.compose(X.sub(Poly.const(H)));
    roots = `\\alpha ${h > 0 ? '+' : '-'} ${Math.abs(h)},\\ \\beta ${h > 0 ? '+' : '-'} ${Math.abs(h)},\\ \\gamma ${h > 0 ? '+' : '-'} ${Math.abs(h)}`;
    traps = [{ value: p.compose(X.add(Poly.const(H))), message: `Sustituiste en el sentido contrario: si $y = \\alpha ${h > 0 ? '+' : '-'} ${Math.abs(h)}$, entonces $\\alpha = y ${h > 0 ? '-' : '+'} ${Math.abs(h)}$.` }];
    steps = [
      { text: `Si $y = \\alpha ${h > 0 ? '+' : '-'} ${Math.abs(h)}$, entonces $\\alpha = y ${h > 0 ? '-' : '+'} ${Math.abs(h)}$, y como $P(\\alpha) = 0$, el número $y$ es raíz de $P(x ${h > 0 ? '-' : '+'} ${Math.abs(h)})$.` },
      { text: 'Desarrollamos:', math: `P(x ${h > 0 ? '-' : '+'} ${Math.abs(h)}) = (x ${h > 0 ? '-' : '+'} ${Math.abs(h)})^{3}${b.isZero() ? '' : ` ${b.sign() < 0 ? '-' : '+'} ${b.abs().isOne() ? '' : b.abs().tex()}(x ${h > 0 ? '-' : '+'} ${Math.abs(h)})^{2}`}${c.isZero() ? '' : ` ${c.sign() < 0 ? '-' : '+'} ${c.abs().isOne() ? '' : c.abs().tex()}(x ${h > 0 ? '-' : '+'} ${Math.abs(h)})`} ${d.sign() < 0 ? '-' : '+'} ${d.abs().tex()} = ${T(target)}` },
    ];
  } else if (v === 'scale') {
    target = new Poly([d.mul(H.pow(3)), c.mul(H.pow(2)), b.mul(H), Q.ONE]);
    roots = `${h}\\alpha,\\ ${h}\\beta,\\ ${h}\\gamma`;
    traps = [{ value: new Poly([d.div(H.pow(3)), c.div(H.pow(2)), b.div(H), Q.ONE]), message: `Sustituiste al revés: si $y = ${h}\\alpha$, entonces $\\alpha = \\frac{y}{${h}}$.` }];
    steps = [
      { text: `Si $y = ${h}\\alpha$, entonces $\\alpha = \\frac{y}{${h}}$ y $P\\left(\\frac{y}{${h}}\\right) = 0$. Multiplicamos por $${par(H)}^{3} = ${H.pow(3).tex()}$ para que quede mónico:`, math: `${par(H)}^{3}\\,P\\left(\\frac{x}{${h}}\\right) = x^{3} ${b.isZero() ? '' : `+ ${par(b)}\\cdot ${par(H)}\\,x^{2}`} ${c.isZero() ? '' : `+ ${par(c)}\\cdot ${par(H)}^{2}\\,x`} + ${par(d)}\\cdot ${par(H)}^{3} = ${T(target)}` },
      { text: 'Es decir, cada coeficiente se multiplica por una potencia de $' + h + '$ que crece al bajar el grado.' },
    ];
  } else if (v === 'inv') {
    target = new Poly([Q.ONE, b, c, d]).scale(Q.ONE.div(d));
    roots = '\\frac{1}{\\alpha},\\ \\frac{1}{\\beta},\\ \\frac{1}{\\gamma}';
    traps = [{ value: new Poly([Q.ONE, b, c, d]), message: `Es proporcional al correcto, pero se pide el polinomio **mónico**: divide entre $${d.tex()}$.` }];
    steps = [
      { text: 'Si $y = \\frac{1}{\\alpha}$, entonces $\\alpha = \\frac{1}{y}$. Sustituimos y multiplicamos por $y^{3}$ (ninguna raíz es $0$ porque el término independiente no lo es):', math: `x^{3}\\,P\\left(\\frac{1}{x}\\right) = 1 ${b.isZero() ? '' : `+ ${par(b)}\\,x`} ${c.isZero() ? '' : `+ ${par(c)}\\,x^{2}`} + ${par(d)}\\,x^{3}` },
      { text: 'Los coeficientes aparecen en orden inverso. Dividimos entre el principal para que sea mónico:', math: T(target) },
    ];
  } else {
    const e1 = s1.mul(s1).sub(q(2).mul(s2)), e2 = s2.mul(s2).sub(q(2).mul(s1).mul(s3)), e3 = s3.mul(s3);
    target = new Poly([e3.neg(), e2, e1.neg(), Q.ONE]);
    roots = '\\alpha^{2},\\ \\beta^{2},\\ \\gamma^{2}';
    traps = [{ value: new Poly([e3, e2, e1, Q.ONE]), message: 'Revisa los signos: el polinomio mónico con raíces $u, v, w$ es $x^{3} - (u+v+w)x^{2} + (uv+uw+vw)x - uvw$.' }];
    steps = [
      { text: 'Por Cardano-Vieta:', math: `${S1} = ${s1.tex()}, \\quad ${S2} = ${s2.tex()}, \\quad ${S3} = ${s3.tex()}` },
      { text: 'Calculamos las sumas de las nuevas raíces en función de esas:', math: `\\begin{aligned} \\alpha^{2}+\\beta^{2}+\\gamma^{2} &= (${S1})^{2} - 2(${S2}) = ${e1.tex()} \\\\ \\alpha^{2}\\beta^{2}+\\alpha^{2}\\gamma^{2}+\\beta^{2}\\gamma^{2} &= (${S2})^{2} - 2\\,${S3}\\,(${S1}) = ${e2.tex()} \\\\ \\alpha^{2}\\beta^{2}\\gamma^{2} &= (${S3})^{2} = ${e3.tex()} \\end{aligned}` },
      { text: 'El polinomio mónico con raíces $u, v, w$ es $x^{3} - (u+v+w)x^{2} + (uv+uw+vw)x - uvw$:', math: T(target) },
    ];
  }
  return {
    ...base,
    prompt: `Sean $${ABG}$ las raíces de $P(x)$. Halla el polinomio mónico de grado 3 cuyas raíces son $${roots}$ (sin calcular $\\alpha$, $\\beta$ ni $\\gamma$):`,
    display: `P(x) = ${T(p)}`,
    answer: polyAnswer(target, traps, 'Polinomio'),
    answerTex: T(target),
    hints: [
      'Si $y$ es la nueva raíz, despeja $\\alpha$ en función de $y$ y sustituye en $P(\\alpha) = 0$.',
      'Otra vía: calcula la suma, la suma de productos dos a dos y el producto de las nuevas raíces con Cardano-Vieta.',
      'El resultado debe ser mónico (coeficiente principal $1$).',
    ],
    steps,
  };
}

export const polyVieta: Generator = {
  id: 'po-vieta', topic: 'polynomials', title: 'Relaciones de Cardano-Vieta',
  description: 'Suma, productos y producto de las raíces sin resolver, expresiones simétricas, raíces en progresión y polinomios con raíces transformadas.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 1) return elementary(r, base);
    if (d === 2) return symmetric(r, base);
    return r.bool(0.45) ? progression(r, base) : transformed(r, base);
  },
};
