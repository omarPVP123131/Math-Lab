// Área entre curvas. Nivel normal: parábola y recta con puntos de corte enteros, como y = 4 − x² e
// y = x + 2 (cortes en x = −2 y x = 1, área 9/2). Nivel intermedio: dos parábolas, o cortes irracionales
// h ± √k. Nivel difícil: área total cuando las curvas se cruzan dentro de la región (y = x³ e y = x en
// [−1, 1], área 1/2 aunque la integral sin valor absoluto dé 0) o en un intervalo dado.
import type { Generator, ProofPart, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { P, T, q, antideriv, bracket, rq, sqrtQ, quadRoots, realsPart, realPart, choicePart, appExercise, type Real } from './shared';

const lin = (r: number) => P(-r, 1);
const sgnTex = (p: Poly) => `\\left(${T(p)}\\right)`;

/** Recta o parábola «bonita» para la curva de referencia. */
function refCurve(r: Rng, kind: 'line' | 'parab' | 'zero' | 'any'): Poly {
  const k = kind === 'any' ? r.pick(['line', 'parab', 'zero']) : kind;
  if (k === 'zero') return P(0);
  if (k === 'line') return P(r.int(-4, 4), r.pick([1, -1, 2, 0, 3, -2]));
  return P(r.int(-3, 4), r.int(-3, 3), r.pick([1, -1, 2]));
}
const curveTex = (p: Poly) => (p.c.length === 0 ? '0' : T(p));

export const intArea: Generator = {
  id: 'int-area',
  topic: 'integrals',
  title: 'Área entre curvas',
  description: 'Área de la región entre dos curvas: puntos de corte, qué curva queda arriba y la integral de la diferencia; también cortes irracionales y área total cuando las curvas se cruzan (frente a la integral con signo).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return d === 3 ? crossing(r, base) : enclosed(r, d, base);
  },
};

function enclosed(r: Rng, d: 1 | 2, base: ReturnType<typeof meta>) {
  const irr = d === 2 && r.bool(0.4);
  let g: Poly, f: Poly, a: number, pts: Real[], area: Real, diff: Poly;
  let factored: string;
  for (;;) {
    g = d === 1 ? refCurve(r, 'line') : refCurve(r, r.bool(0.6) ? 'parab' : 'line');
    a = r.pick([-1, 1, -2, 2, -1, -3]);
    if (irr) {
      const h = r.int(-2, 2), k = r.pick([2, 3, 5, 6, 7]);
      diff = P(h * h - k, -2 * h, 1).scale(q(a));
      pts = quadRoots(1, -2 * h, h * h - k);
      area = sqrtQ(q(k), Q.of(4 * Math.abs(a) * k, 3));
      factored = `${a === 1 ? '' : a === -1 ? '-' : a}\\left[${h === 0 ? 'x^{2}' : `(${T(lin(h))})^{2}`} - ${k}\\right]`;
    } else {
      const r1 = r.int(-4, 2), r2 = r1 + r.int(1, d === 1 ? 5 : 6);
      diff = lin(r1).mul(lin(r2)).scale(q(a));
      pts = [rq(q(r1)), rq(q(r2))];
      area = rq(Q.of(Math.abs(a) * (r2 - r1) ** 3, 6));
      factored = `${a === 1 ? '' : a === -1 ? '-' : a}${[r1, r2].map(x => (x === 0 ? 'x' : sgnTex(lin(x)))).join('')}`;
    }
    f = g.add(diff);
    if (f.degree === 2 && (d === 1 || g.degree >= 1)) break;
  }
  // f − g = a(…): con a < 0, f queda arriba entre los cortes.
  const top = a < 0 ? f : g, bot = a < 0 ? g : f;
  const firstF = r.bool(0.7);
  const [c1, c2] = firstF ? [f, g] : [g, f];
  const display = `y = ${curveTex(c1)} \\qquad y = ${curveTex(c2)}`;
  const D = top.sub(bot), F = antideriv(D);
  const m = (pts[0].v + pts[1].v) / 2;
  const mQ = irr ? q(Math.round(m)) : q(pts[0].q!.add(pts[1].q!).div(q(2)).floor());
  const inside = mQ.toNumber() > pts[0].v && mQ.toNumber() < pts[1].v ? mQ : pts[0].q!.add(q(1, 2));
  const parts: ProofPart[] = [
    realsPart('pts', 'Puntos de corte', 'Abscisas $x$ de los puntos de corte de las dos curvas', pts, [
      ...(irr ? [] : [{ value: pts.map(p => ({ tex: `${-p.v}`, v: -p.v })), message: 'Revisa los signos al factorizar: si $(x - r) = 0$, entonces $x = r$.' }]),
    ], ['punto de corte', 'puntos de corte']),
    choicePart(r, 'top', 'Curva superior', 'Entre los dos puntos de corte, ¿qué curva queda arriba?', `$y = ${curveTex(top)}$`, [`$y = ${curveTex(bot)}$`, 'Se cruzan entre los puntos de corte, así que ninguna queda siempre arriba.']),
    realPart('area', 'Área', 'Área exacta de la región limitada por las dos curvas', area, [
      { value: [{ tex: `-\\left(${area.tex}\\right)`, v: -area.v }], message: 'Un área nunca es negativa: la resta es «curva de arriba menos curva de abajo».' },
      ...(irr ? [] : [{ value: [rq(antideriv(top).eval(pts[1].q!).sub(antideriv(top).eval(pts[0].q!)))], message: 'Esa es el área bajo la curva de arriba; hay que restar la de abajo.' }]),
    ], 'Área', ''),
  ];
  const steps: Step[] = [
    { text: 'Los puntos de corte cumplen las dos ecuaciones: igualamos y pasamos todo a un lado.', math: `${curveTex(f)} = ${curveTex(g)} \\iff ${T(diff)} = 0 \\iff ${factored} = 0 \\iff x = ${pts.map(p => p.tex).join('\\ \\text{o}\\ x = ')}` },
    ...(irr ? [] : [{ text: 'Los puntos de corte son:', math: pts.map(p => `(${p.tex},\\ ${g.eval(p.q!).tex()})`).join(',\\quad ') }]),
    { text: `Para ver qué curva queda arriba, probamos un punto intermedio, $x = ${inside.tex()}$:`, math: `${curveTex(top)}\\big|_{x = ${inside.tex()}} = ${top.eval(inside).tex()} \\;>\\; ${bot.eval(inside).tex()} = ${curveTex(bot)}\\big|_{x = ${inside.tex()}}` },
    { text: 'El área es la integral de «arriba menos abajo» entre los puntos de corte:', math: `A = \\int_{${pts[0].tex}}^{${pts[1].tex}} \\left[${sgnTex(top)} - ${sgnTex(bot)}\\right]dx = \\int_{${pts[0].tex}}^{${pts[1].tex}} \\left(${T(D)}\\right)dx` },
  ];
  if (irr) {
    const k = Math.round((pts[1].v - pts[0].v) ** 2 / 4);
    steps.push({ text: `Con el cambio $u = x - h$ (el centro entre los cortes), el integrando queda $${Math.abs(a) === 1 ? '' : Math.abs(a)}(${k} - u^{2})$ entre $-\\sqrt{${k}}$ y $\\sqrt{${k}}$:`, math: `A = ${Math.abs(a) === 1 ? '' : Math.abs(a)}\\left[${k}u - \\frac{u^{3}}{3}\\right]_{-\\sqrt{${k}}}^{\\sqrt{${k}}} = ${Math.abs(a) === 1 ? '' : Math.abs(a)}\\cdot 2\\left(${k}\\sqrt{${k}} - \\frac{${k}\\sqrt{${k}}}{3}\\right) = ${area.tex}` });
  } else {
    const [x1, x2] = [pts[0].q!, pts[1].q!];
    steps.push({ text: 'Integramos y aplicamos el teorema fundamental:', math: `A = ${bracket(T(F), x1.tex(), x2.tex())} = ${F.eval(x2).tex()} - ${F.eval(x1).sign() < 0 ? `\\left(${F.eval(x1).tex()}\\right)` : F.eval(x1).tex()} = ${area.tex}` });
  }
  return appExercise(base, {
    prompt: 'Halla los puntos de corte de las dos curvas, indica cuál queda arriba entre ellos y calcula el área exacta de la región que limitan.',
    display,
    parts,
    hints: [
      'Iguala las dos expresiones y resuelve: las soluciones son los límites de integración.',
      'Prueba un valor entre los cortes para saber qué curva queda arriba.',
      '$A = \\int_{a}^{b} [\\text{arriba} - \\text{abajo}]\\,dx$.',
    ],
    steps,
  });
}

function crossing(r: Rng, base: ReturnType<typeof meta>) {
  const cubic = r.bool(0.55);
  let g: Poly, f: Poly, diff: Poly, lo: number, hi: number, roots: number[], allRoots: number[], factored: string;
  for (;;) {
    const a = r.pick([1, -1, 2, 1, -1]);
    if (cubic) {
      // región encerrada por tres cortes: y = x³ e y = x en [−1, 1]
      const r1 = r.int(-3, 0), r2 = r1 + r.int(1, 3), r3 = r2 + r.int(1, 3);
      diff = lin(r1).mul(lin(r2)).mul(lin(r3)).scale(q(a));
      roots = [r1, r2, r3]; allRoots = roots; lo = r1; hi = r3;
      factored = `${a === 1 ? '' : a === -1 ? '-' : a}${[r1, r2, r3].map(x => (x === 0 ? 'x' : sgnTex(lin(x)))).join('')}`;
      g = refCurve(r, 'any');
    } else {
      // en un intervalo dado [lo, hi] que contiene un corte interior
      const r1 = r.int(-3, 2), r2 = r1 + r.int(2, 5);
      diff = lin(r1).mul(lin(r2)).scale(q(a));
      lo = r.bool(0.5) ? r1 : r1 + 1; hi = lo === r1 ? r2 + r.int(1, 2) : r2;
      if (lo === r1 && hi === r2) continue;
      allRoots = [r1, r2];
      roots = [r1, r2].filter(x => x > lo && x < hi);
      factored = `${a === 1 ? '' : a === -1 ? '-' : a}${[r1, r2].map(x => (x === 0 ? 'x' : sgnTex(lin(x)))).join('')}`;
      g = refCurve(r, r.bool(0.5) ? 'line' : 'zero');
    }
    f = g.add(diff);
    if (f.degree >= 2 && roots.length) break;
  }
  const F = antideriv(diff);
  const cuts = [...new Set([lo, ...roots, hi])].sort((x, y) => x - y);
  const pieces = cuts.slice(1).map((b, i) => { const v = F.eval(q(b)).sub(F.eval(q(cuts[i]))); return { lo: cuts[i], hi: b, v }; });
  const net = F.eval(q(hi)).sub(F.eval(q(lo)));
  const total = pieces.reduce((s, x) => s.add(x.v.abs()), Q.ZERO);
  const isAxis = g.c.length === 0;
  const display = isAxis ? `y = ${T(f)}` : `y = ${T(f)} \\qquad y = ${curveTex(g)}`;
  const interior = cubic ? roots.filter(x => x > lo && x < hi) : roots;
  const region = cubic ? 'la región (formada por dos partes) que encierran' : `la región entre ${isAxis ? 'la gráfica y el eje $x$' : 'las dos curvas'} en el intervalo $[${lo},\\ ${hi}]$`;
  const what = isAxis ? 'la curva y el eje $x$' : 'las curvas';
  const parts: ProofPart[] = [
    realsPart('pts', 'Puntos de corte', cubic ? `Abscisas de todos los puntos de corte de ${what}` : `Abscisas de los puntos de corte de ${what} dentro de $(${lo},\\ ${hi})$`, (cubic ? roots : interior).map(x => rq(q(x))), [
      ...(cubic ? [{ value: [rq(q(roots[0])), rq(q(roots[2]))], message: `Falta el corte intermedio, $x = ${roots[1]}$: allí ${what} se cruzan y cambia cuál queda arriba.` }] : [{ value: [], message: `Dentro de $(${lo},\\ ${hi})$ ${what} sí se cruzan: busca las raíces de la diferencia.` }]),
    ], ['punto de corte', 'puntos de corte']),
    realPart('net', 'Integral con signo', `Valor de $\\int_{${lo}}^{${hi}} \\big[${isAxis ? T(f) : `${sgnTex(f)} - ${sgnTex(g)}`}\\big]dx$ (sin valor absoluto)`, rq(net), [
      { value: [rq(total)], message: 'Esa es el área total; aquí se pide la integral con signo, donde las partes en que la diferencia es negativa restan.' },
      { value: [rq(net.neg())], message: 'Revisa el orden de la resta y de los límites.' },
    ], 'Integral'),
    realPart('area', 'Área total', `Área total de ${region}`, rq(total), [
      { value: [rq(net)], message: `Esa es la integral con signo: las partes donde ${isAxis ? 'la curva está bajo el eje' : 'la otra curva queda arriba'} se restan. El área suma todas las partes en valor absoluto.` },
      { value: [rq(net.abs())], message: 'No basta con el valor absoluto de toda la integral: hay que partirla en los cortes y sumar el valor absoluto de cada trozo.' },
      ...(pieces.length > 1 ? [{ value: [rq(pieces[0].v.abs())], message: 'Falta sumar las demás partes de la región.' }] : []),
    ], 'Área', ''),
  ];
  const steps: Step[] = [
    { text: isAxis ? 'Los cortes con el eje $x$ son las raíces de la función:' : 'Los cortes cumplen las dos ecuaciones:', math: `${isAxis ? `${T(f)} = 0` : `${T(f)} = ${curveTex(g)} \\iff ${T(diff)} = 0`} \\iff ${factored} = 0 \\iff x = ${allRoots.join('\\ \\text{o}\\ x = ')}` },
    { text: `En cada trozo el signo de la diferencia $d(x) = ${T(diff)}$ es constante:`, math: pieces.map(x => `[${x.lo},\\ ${x.hi}]:\\ d(x) ${x.v.sign() > 0 ? '\\ge' : '\\le'} 0`).join(',\\qquad ') },
    { text: 'Con la primitiva de la diferencia,', math: `D(x) = ${T(F)}` },
    { text: 'calculamos la integral en cada trozo:', math: pieces.map(x => `\\int_{${x.lo}}^{${x.hi}} d(x)\\,dx = ${x.v.tex()}`).join(',\\qquad ') },
    { text: 'La integral con signo suma los trozos tal cual (los negativos restan):', math: `\\int_{${lo}}^{${hi}} d(x)\\,dx = ${pieces.map(x => (x.v.sign() < 0 ? `\\left(${x.v.tex()}\\right)` : x.v.tex())).join(' + ')} = ${net.tex()}` },
    { text: 'El área suma los valores absolutos:', math: `A = ${pieces.map(x => `\\left|${x.v.tex()}\\right|`).join(' + ')} = ${total.tex()}` },
  ];
  return appExercise(base, {
    prompt: cubic
      ? `Halla los puntos de corte de ${what}, la integral con signo de la diferencia entre el primer y el último corte, y el área total de la región que encierran.`
      : `Considera ${isAxis ? 'la gráfica de la función y el eje $x$' : 'las dos curvas'} en el intervalo $[${lo},\\ ${hi}]$. Halla dónde se cruzan dentro del intervalo, la integral con signo y el área total.`,
    display,
    parts,
    hints: [
      'Busca dónde se cruzan: allí cambia el signo de la diferencia.',
      'La integral con signo resta las partes negativas; el área suma $\\int |d(x)|\\,dx$ partiendo en los cortes.',
    ],
    steps,
  });
}
