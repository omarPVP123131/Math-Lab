// Coordenadas polares (Unidad 6 de la guía oficial, primera parte): conversión de puntos entre polares y cartesianas
// (con r negativo, ángulos con vueltas de más y ángulos no notables), distancia y área con dos puntos en polares;
// conversión de ecuaciones en los dos sentidos (rectas, circunferencias, parábolas, hipérbolas y las cónicas con foco
// en el polo, r = ed/(1 ± e cos θ)); graficar r = f(θ) tabulando y ubicando puntos en la cuadrícula polar
// (circunferencias, cardioides, caracoles, rosas, la espiral de Arquímedes e intersecciones de curvas), e identificar
// y analizar curvas polares (tipo, pétalos, simetrías, paso por el polo).
import type { AnswerSpec, ChoiceOption, Difficulty, Exercise, Generator, GraphAnswerSpec, GraphTarget, PlotItem, PlotSpec, Step } from '../../types';
import type { Rng } from '../../rng';
import { Q } from '../../../core/numbers/rational';
import { Surd } from '../../../core/numbers/surd';
import { angleTex, cosPi, sinPi } from '../../../core/complex/complex';
import { type Base, multiExercise, q, pt, part, eqAns, vecAns, realAns, dec, sn, comb, sqrtTex, plot2, curve, lineEq, normInts, gcd } from '../shared';

// ——— Ángulos notables ———

/** Ángulo en grados como fracción de π. */
export const tq = (deg: number) => q(deg, 180);
export const cosD = (deg: number): Surd => cosPi(tq(deg))!;
export const sinD = (deg: number): Surd => sinPi(tq(deg))!;
/** «\frac{3\pi}{4}» (0 → «0»). */
export const angT = (deg: number) => angleTex(tq(deg));
export const degT = (deg: number) => `${deg}^{\\circ}`;
/** Ángulo en [0, 360). */
export const nd = (d: number) => ((d % 360) + 360) % 360;
export const rad = (deg: number) => (deg * Math.PI) / 180;
/** Coordenadas (redondeadas a la cuadrícula si son enteras) del punto polar (r; θ°). */
export const polarXY = (r: number, deg: number) => {
  const c = (v: number) => (Math.abs(v - Math.round(v)) < 1e-12 ? Math.round(v) : v);
  return [c(r * Math.cos(rad(deg))), c(r * Math.sin(rad(deg)))];
};
/** Producto exacto r·cos θ o r·sin θ. */
const rTimes = (r: Surd | number, s: Surd) => (typeof r === 'number' ? Surd.rat(r) : r).mul(s);
/** Entero entre paréntesis si es negativo. */
const P = (v: number | string) => (typeof v === 'number' ? (v < 0 ? `\\left(${v}\\right)` : String(v)) : v.startsWith('-') ? `\\left(${v}\\right)` : v);
/** Valor de cos θ o sin θ entre paréntesis si es negativo o compuesto. */
const PS = (s: Surd) => (s.sign() < 0 ? `\\left(${s.tex()}\\right)` : s.tex());
const cuadrante = (deg: number) => (deg < 90 ? 'primer' : deg < 180 ? 'segundo' : deg < 270 ? 'tercer' : 'cuarto');

const AXES = [0, 90, 180, 270];
const NICE = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];

/** Paso de cartesianas a polares de un punto con ángulo notable (o sobre un eje): pasos y respuesta. */
/** En el celular, las cadenas «A ⇒ B ⇒ C» de las soluciones van en renglones: el paso largo se parte en cada ⇒. */
export function mobileSteps(ex: Exercise): Exercise {
  const arrow = /\s*\\;\\Rightarrow\\;\s*/;
  const fix = (st: Step): Step => {
    if (!st.math) return st;
    if (st.math.startsWith('\\begin{aligned}')) {
      const body = st.math.slice('\\begin{aligned}'.length, st.math.lastIndexOf('\\end{aligned}'));
      const rows = splitTop(body, ' \\\\ ').map(row => {
        const k = row.indexOf('&=');
        if (k < 0 || row.includes('\\quad') || visLen(row) <= 18) return row;
        const parts = splitTop(row.slice(k + 2), ' = ');
        return parts.length < 2 ? row : `${row.slice(0, k)}&= ${chainRows(parts.map(x => x.trim()))}`;
      });
      return { ...st, math: `\\begin{aligned}${rows.join(' \\\\ ')}\\end{aligned}` };
    }
    if (st.math.startsWith('\\begin')) return st;
    if (arrow.test(st.math)) {
      const [first, ...rest] = st.math.split(arrow);
      return { ...st, math: `\\begin{aligned} &${first} \\\\ ${rest.map(x => `\\Rightarrow\\; &${x}`).join(' \\\\ ')} \\end{aligned}` };
    }
    const parts = splitTop(st.math, ' = ');
    if (parts.length < 3 || st.math.includes('\\quad') || visLen(st.math) <= 18) return st;
    return { ...st, math: `\\begin{aligned} ${parts[0]} &= ${chainRows(parts.slice(1))} \\end{aligned}` };
  };
  return { ...ex, steps: ex.steps.map(fix) };
}

/** Los miembros de una cadena de igualdades, agrupados en renglones cortos («&= …» cada uno). */
function chainRows(parts: string[]): string {
  const rows: string[] = [];
  let cur = parts[0];
  for (const p of parts.slice(1)) {
    if (visLen(`${cur} = ${p}`) > 14) { rows.push(cur); cur = p; } else cur = `${cur} = ${p}`;
  }
  rows.push(cur);
  return rows.join(' \\\\ &= ');
}

/** Ancho aproximado de una fórmula, en caracteres visibles (cada comando cuenta como uno). */
function visLen(tex: string): number {
  return tex.replace(/\\(?:left|right|,|;|quad|qquad|text\{[^}]*\})/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_&\s]/g, '').length;
}

/** Parte en `sep` fuera de llaves y de \left…\right. */
function splitTop(tex: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i < tex.length; i++) {
    if (tex.startsWith('\\left', i)) { depth++; i += 4; continue; }
    if (tex.startsWith('\\right', i)) { depth--; i += 5; continue; }
    if (tex.startsWith('\\\\', i) && sep !== ' \\\\ ') { i++; continue; }
    const ch = tex[i];
    if (ch === '\\') { i++; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (depth === 0 && tex.startsWith(sep, i)) { out.push(tex.slice(start, i)); start = i + sep.length; i += sep.length - 1; }
  }
  out.push(tex.slice(start));
  return out;
}

export function toPolarSteps(xS: Surd, yS: Surd, R: Surd, deg: number, name: string, lead = `Distancia al origen de $${name}$:`): Step[] {
  const x = xS.toNumber(), y = yS.toNumber();
  const r2 = xS.mul(xS).add(yS.mul(yS));
  const steps: Step[] = [{ text: lead, math: `r = \\sqrt{x^2 + y^2} = \\sqrt{${PS(xS)}^{2} + ${PS(yS)}^{2}} = \\sqrt{${r2.tex()}}${R.tex() === `\\sqrt{${r2.tex()}}` ? '' : ` = ${R.tex()}`}` }];
  if (Math.abs(x) < 1e-12 || Math.abs(y) < 1e-12) {
    steps.push({ text: `El punto está sobre el eje ${Math.abs(y) < 1e-12 ? `$x$ ${x > 0 ? 'positivo' : 'negativo'}` : `$y$ ${y > 0 ? 'positivo' : 'negativo'}`}, así que su ángulo es directo:`, math: `\\theta = ${angT(deg)} = ${degT(deg)}` });
    return steps;
  }
  const t = Math.abs(y / x);
  const ref = Math.abs(t - 1) < 1e-9 ? 45 : t > 1 ? 60 : 30;
  const tTex = ref === 45 ? '1' : ref === 60 ? '\\sqrt{3}' : '\\frac{\\sqrt{3}}{3}';
  const how = deg < 90 ? `\\theta = ${degT(ref)}` : deg < 180 ? `\\theta = 180^{\\circ} - ${degT(ref)} = ${degT(deg)}` : deg < 270 ? `\\theta = 180^{\\circ} + ${degT(ref)} = ${degT(deg)}` : `\\theta = 360^{\\circ} - ${degT(ref)} = ${degT(deg)}`;
  steps.push({
    text: `Ángulo: $\\left|\\tan\\theta\\right| = \\left|\\frac{y}{x}\\right| = ${tTex}$, así que el ángulo de referencia es $${degT(ref)}$. Como $x ${x > 0 ? '> 0' : '< 0'}$ y $y ${y > 0 ? '> 0' : '< 0'}$, el punto está en el ${cuadrante(deg)} cuadrante:`,
    math: `${how} = ${angT(deg)}`,
  });
  return steps;
}

/** Punto con coordenadas «bonitas» en las dos formas: r con √2 en ángulos de 45°, par en ángulos de 30°. */
function nicePoint(r: Rng, pool: number[], kMax = 3) {
  const deg = r.pick(pool), k = r.int(1, kMax);
  const R = deg % 90 === 0 ? Surd.rat(k) : deg % 45 === 0 ? Surd.sqrtInt(2n, q(k)) : Surd.rat(2 * k);
  return { deg, R, x: rTimes(R, cosD(deg)), y: rTimes(R, sinD(deg)) };
}

const fig = (rmax: number, items: PlotItem[], caption?: string): PlotSpec => {
  const m = rmax + 1.5;
  return { dim: 2, box: [-m, m, -m, m], items, rings: Array.from({ length: Math.ceil(rmax) }, (_, i) => i + 1), ...(caption ? { caption } : {}) };
};

// ===================== gpo-pt: puntos en coordenadas polares =====================

export const polarPoints: Generator = {
  id: 'gpo-pt', topic: 'polar', title: 'Puntos en coordenadas polares',
  description: 'Pasar puntos de polares a cartesianas y de cartesianas a polares (con $r$ negativo, ángulos negativos o con vueltas de más, y ángulos no notables con calculadora), y con dos puntos dados en polares, la distancia entre ellos (ley de cosenos) y el área del triángulo que forman con el polo.',
  generate(r, t, seed) { return mobileSteps(buildPoints(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildPoints(r, 1, seed)); },
};

function buildPoints(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gpo-pt', seed, difficulty: d };
  const hintConv = 'De polares a cartesianas: $x = r\\cos\\theta$, $y = r\\sin\\theta$. De cartesianas a polares: $r = \\sqrt{x^2 + y^2}$ y $\\tan\\theta = \\frac{y}{x}$, cuidando el cuadrante.';
  if (d <= 2) {
    // A en polares → cartesianas; B en cartesianas → polares.
    const rA = r.int(1, 6), degA = r.pick(d === 1 ? NICE.filter(x => x < 180) : NICE);
    let shownR = rA, shownDeg = degA;
    if (d === 2) {
      const twist = r.pick(['neg-r', 'neg-t', 'big-t'] as const);
      if (twist === 'neg-r') shownR = -rA;
      else if (twist === 'neg-t') shownDeg = degA - 360;
      else shownDeg = degA + 360;
    }
    const xA = rTimes(shownR, cosD(shownDeg)), yA = rTimes(shownR, sinD(shownDeg));
    const B = nicePoint(r, d === 1 ? [45, 135, 225, 315, 90, 180] : [30, 60, 120, 150, 210, 240, 300, 330, 135, 315]);
    const stepsA: Step[] = [
      { text: `Para $A$: $r = ${shownR}$ y $\\theta = ${angT(shownDeg)}$ (es decir, $${degT(shownDeg)}$)${shownR < 0 ? '; como $r < 0$, el punto queda en la dirección opuesta a la del ángulo' : shownDeg < 0 ? '; un ángulo negativo se mide en sentido horario' : shownDeg >= 360 ? '; una vuelta completa de más no cambia el punto' : ''}:`, math: `\\begin{aligned} x &= r\\cos\\theta = ${P(shownR)}\\cdot ${PS(cosD(shownDeg))} = ${xA.tex()} \\\\ y &= r\\sin\\theta = ${P(shownR)}\\cdot ${PS(sinD(shownDeg))} = ${yA.tex()} \\end{aligned}` },
    ];
    const items: PlotItem[] = [
      { t: 'vec', from: [0, 0], to: [xA.toNumber(), yA.toNumber()] }, { t: 'pt', p: [xA.toNumber(), yA.toNumber()], label: 'A', mark: true },
      { t: 'vec', from: [0, 0], to: [B.x.toNumber(), B.y.toNumber()] }, { t: 'pt', p: [B.x.toNumber(), B.y.toNumber()], label: 'B', mark: true },
    ];
    const rmax = Math.max(Math.abs(shownR), B.R.toNumber());
    return multiExercise(base, {
      prompt: 'Da las coordenadas cartesianas del punto $A$, dado en polares $(r, \\theta)$, y unas coordenadas polares del punto $B$, dado en cartesianas (de preferencia con $r > 0$ y $0 \\le \\theta < 2\\pi$).',
      given: [`$A\\left(${shownR},\\ ${angT(shownDeg)}\\right)$ en polares`, `$B${pt(B.x.tex(), B.y.tex())}$ en cartesianas`],
      parts: [
        part('a', 'Cartesianas de $A$', 'Coordenadas cartesianas de $A$', vecAns([xA.tex(), yA.tex()], 'Cartesianas de $A$', { noun: 'punto' }), pt(xA.tex(), yA.tex())),
        part('b', 'Polares de $B$', 'Coordenadas polares de $B$', { kind: 'vector', target: [B.R.tex(), angT(B.deg)], label: 'Polares de $B$', noun: 'punto', coords: 'polar' }, `\\left(${B.R.tex()},\\ ${angT(B.deg)}\\right)`),
      ],
      hints: [hintConv, d === 2 ? 'Si $r < 0$, el punto $(r, \\theta)$ es el mismo que $(-r, \\theta + \\pi)$. Sumar o restar $2\\pi$ al ángulo tampoco cambia el punto.' : 'Ubica el cuadrante por los signos de $x$ y $y$: la calculadora da $\\tan^{-1}$ solo entre $-90^{\\circ}$ y $90^{\\circ}$.'],
      steps: [
        ...stepsA,
        ...toPolarSteps(B.x, B.y, B.R, B.deg, 'B'),
        { text: 'Otras representaciones de $B$ (todas válidas): sumar $2\\pi$ al ángulo, o cambiar el signo de $r$ y sumar $\\pi$:', math: `B = \\left(${B.R.tex()},\\ ${angT(B.deg)}\\right) = \\left(${B.R.tex()},\\ ${angT(B.deg + 360)}\\right) = \\left(${B.R.neg().tex()},\\ ${angT(nd(B.deg + 180))}\\right)` },
        { text: 'Los dos puntos en la cuadrícula polar:', plot: fig(rmax, items) },
      ],
    });
  }
  if (d === 3) {
    // Cartesianas → polares con ángulo no notable (calculadora), y distancia entre dos puntos polares a 90° o 180°.
    let x = 0, y = 0;
    do { x = r.nz(-6, 6); y = r.nz(-6, 6); } while (Math.abs(Math.abs(x) - Math.abs(y)) < 1e-9 || gcd(x, y) > 2);
    const R = sqrtTex(x * x + y * y), Rv = Math.hypot(x, y);
    let th = Math.atan2(y, x); if (th < 0) th += 2 * Math.PI;
    const ref = Math.atan(Math.abs(y / x));
    const thDeg = (th * 180) / Math.PI;
    const how = x > 0 && y > 0 ? '\\theta = \\alpha' : x < 0 ? '\\theta = \\pi + \\tan^{-1}\\frac{y}{x}' : '\\theta = 2\\pi + \\tan^{-1}\\frac{y}{x}';
    const r1 = r.int(1, 5), r2 = r.int(1, 5), a = r.pick(NICE.concat(AXES)), delta = r.pick([90, 180, 270]);
    const b = nd(a + delta);
    const D2 = r1 * r1 + r2 * r2 - 2 * r1 * r2 * Math.round(Math.cos(rad(delta)));
    const dTex = sqrtTex(D2);
    const items: PlotItem[] = [
      { t: 'vec', from: [0, 0], to: [x, y] }, { t: 'pt', p: [x, y], label: 'P', mark: true },
    ];
    return multiExercise(base, {
      prompt: 'Da unas coordenadas polares del punto $P$ (con $r > 0$ y $0 \\le \\theta < 2\\pi$; el ángulo en radianes o en grados, con dos decimales) y la distancia entre los puntos $A$ y $B$, dados en polares.',
      given: [`$P${pt(x, y)}$ en cartesianas`, `$A\\left(${r1},\\ ${angT(a)}\\right)$ y $B\\left(${r2},\\ ${angT(b)}\\right)$ en polares`],
      parts: [
        part('p', 'Polares de $P$', 'Coordenadas polares de $P$', { kind: 'vector', target: [R, dec(th, 6)], label: 'Polares de $P$', noun: 'punto', coords: 'polar', approx: 0.01 }, `\\left(${R},\\ ${dec(th)}\\right)`),
        part('d', 'Distancia $AB$', 'Distancia entre $A$ y $B$', realAns(dTex, 'Distancia $AB$'), dTex),
      ],
      hints: [hintConv, 'Distancia entre $(r_1, \\theta_1)$ y $(r_2, \\theta_2)$: por la ley de cosenos, $d^2 = r_1^2 + r_2^2 - 2r_1r_2\\cos(\\theta_2 - \\theta_1)$.'],
      steps: [
        { text: 'Distancia al origen:', math: `r = \\sqrt{${P(x)}^{2} + ${P(y)}^{2}} = ${R}${R.includes('sqrt') ? ` \\approx ${dec(Rv)}` : ''}` },
        { text: `Ángulo de referencia con la calculadora: $\\alpha = \\tan^{-1}\\left|\\frac{y}{x}\\right| = \\tan^{-1}${dec(Math.abs(y / x), 4)} \\approx ${dec(ref, 4)}$ ($${dec((ref * 180) / Math.PI)}^{\\circ}$). El punto está en el ${cuadrante(thDeg)} cuadrante:`, math: `\\theta = ${x > 0 && y > 0 ? '\\alpha' : x < 0 && y > 0 ? '\\pi - \\alpha' : x < 0 ? '\\pi + \\alpha' : '2\\pi - \\alpha'} \\approx ${dec(th)} \\ (${dec(thDeg)}^{\\circ})` },
        { text: `Fórmula equivalente: $${how}$. Para $A$ y $B$ la diferencia de ángulos es $${degT(delta)}$; por la ley de cosenos:`, math: `\\begin{aligned} d^2 &= ${r1}^{2} + ${r2}^{2} - 2\\cdot ${r1}\\cdot ${r2}\\cdot \\cos ${degT(delta)} \\\\ &= ${D2} \\;\\Rightarrow\\; d = ${dTex} \\end{aligned}` },
        { text: 'El punto $P$ en la cuadrícula polar:', plot: fig(Math.ceil(Rv), items) },
      ],
    });
  }
  // Difícil: dos puntos en polares (uno con r negativo): distancia (ley de cosenos) y área del triángulo con el polo.
  const r1 = r.int(1, 5), r2 = r.int(2, 6);
  const a = r.pick(NICE.concat(AXES)), delta = r.pick([60, 120, 90]);
  const b = nd(a + delta);
  const negB = r.bool(0.6);
  const shownB = negB ? { r: -r2, deg: nd(b + 180) } : { r: r2, deg: b };
  const c = delta === 60 ? 1 : delta === 120 ? -1 : 0; // 2cos Δ
  const D2 = r1 * r1 + r2 * r2 - r1 * r2 * c;
  const dTex = sqrtTex(D2);
  const areaS = delta === 90 ? Surd.rat(q(r1 * r2, 2)) : Surd.sqrtInt(3n, q(r1 * r2, 4));
  const A = polarXY(r1, a), B = polarXY(r2, b);
  return multiExercise(base, {
    prompt: 'Para los puntos $A$ y $B$, dados en coordenadas polares, halla la distancia entre ellos y el área del triángulo $OAB$, donde $O$ es el polo (respuestas exactas o con dos decimales).',
    given: [`$A\\left(${r1},\\ ${angT(a)}\\right)$`, `$B\\left(${shownB.r},\\ ${angT(shownB.deg)}\\right)$`],
    parts: [
      part('d', 'Distancia $AB$', 'Distancia entre $A$ y $B$', realAns(dTex, 'Distancia $AB$'), dTex),
      part('s', 'Área de $OAB$', 'Área del triángulo $OAB$', realAns(areaS.tex(), 'Área del triángulo'), areaS.tex()),
    ],
    hints: [
      negB ? 'Primero escribe $B$ con $r > 0$: $(r, \\theta) = (-r, \\theta + \\pi)$.' : 'Dibuja los dos puntos: el ángulo $\\angle AOB$ es la diferencia de los ángulos polares.',
      'Ley de cosenos: $d^2 = r_1^2 + r_2^2 - 2r_1r_2\\cos(\\theta_2 - \\theta_1)$. Área: $\\frac{1}{2}r_1r_2\\left|\\sin(\\theta_2 - \\theta_1)\\right|$.',
    ],
    steps: [
      ...(negB ? [{ text: `Como $B$ tiene $r < 0$, lo reescribimos con $r > 0$ sumando $\\pi$ al ángulo:`, math: `B\\left(${shownB.r},\\ ${angT(shownB.deg)}\\right) = B\\left(${r2},\\ ${angT(b)}\\right)` }] : []),
      { text: `El ángulo entre $\\overrightarrow{OA}$ y $\\overrightarrow{OB}$ es $${degT(delta)}$. Ley de cosenos:`, math: `\\begin{aligned} d^2 &= ${r1}^{2} + ${r2}^{2} - 2\\cdot ${r1}\\cdot ${r2}\\cdot \\cos ${degT(delta)} \\\\ &= ${D2} \\;\\Rightarrow\\; d = ${dTex}${dTex.includes('sqrt') ? ` \\approx ${dec(Math.sqrt(D2))}` : ''} \\end{aligned}` },
      { text: 'Área del triángulo con dos lados y el ángulo entre ellos:', math: `\\mathcal{A} = \\frac{1}{2}\\cdot ${r1}\\cdot ${r2}\\sin ${degT(delta)} = ${areaS.tex()}${areaS.isRational() ? '' : ` \\approx ${dec(areaS.toNumber())}`}` },
      { text: 'El triángulo en la cuadrícula polar:', plot: fig(Math.max(r1, r2), [{ t: 'path', pts: [[0, 0], A, B], closed: true, fill: true, mark: true }, { t: 'pt', p: [0, 0], label: 'O' }, { t: 'pt', p: A, label: 'A', mark: true }, { t: 'pt', p: B, label: 'B', mark: true }]) },
    ],
  });
}

// ===================== gpo-eq: ecuaciones polares y cartesianas =====================

const CONIC: ChoiceOption[] = [{ id: 'circ', label: 'Circunferencia' }, { id: 'line', label: 'Recta' }, { id: 'par', label: 'Parábola' }, { id: 'ell', label: 'Elipse' }, { id: 'hyp', label: 'Hipérbola' }];
const conicName = (id: string) => CONIC.find(o => o.id === id)!.label;
/** Valores de θ (radianes) para muestrear una curva polar; se descartan los cercanos a puntos problemáticos. */
const THETAS = Array.from({ length: 40 }, (_, k) => -3.1 + 0.157 * k + 0.013 * (k % 3));
/** Puntos (r, θ) de la curva r = f(θ) donde f está definida y no es enorme. */
const polarPts = (f: (t: number) => number, ok: (t: number) => boolean = () => true) => THETAS.filter(ok).map(t => [f(t), t]).filter(p => Number.isFinite(p[0]) && Math.abs(p[0]) < 1e3);
const polarAns = (target: string, label: string, pts: number[][]): AnswerSpec => ({ kind: 'eq', vars: ['r', 't'], target, label, onPts: pts });
/** «2\cos\theta», «-\sin\theta», «\cos\theta». */
const trigT = (a: number, f: 'cos' | 'sin', arg = '\\theta') => `${a === 1 ? '' : a === -1 ? '-' : a}\\${f} ${arg}`;

interface PolarCase { polar: string; cart: string; kind: string; why: Step[]; pts: number[][]; /** de cartesiana a polar */ back: string }
const THEN = ' \\;\\Rightarrow\\; ';

/** Casos de conversión, con la ecuación polar, la cartesiana y los pasos (de polar a cartesiana). */
function polarCase(r: Rng, kind: string): PolarCase {

  switch (kind) {
    case 'r=a': {
      const a = r.int(1, 7);
      return { back: `r^{2} = ${a * a}${THEN}r = ${a}`, polar: `r = ${a}`, cart: `x^{2} + y^{2} = ${a * a}`, kind: 'circ', pts: polarPts(() => a), why: [{ text: 'Elevamos al cuadrado: $r^2 = x^2 + y^2$.', math: `r^{2} = ${a * a} \\;\\Rightarrow\\; x^{2} + y^{2} = ${a * a}` }] };
    }
    case 'theta': {
      const deg = r.pick([45, 135, 60, 120, 30, 150]);
      const m = { 45: '1', 135: '-1', 60: '\\sqrt{3}', 120: '-\\sqrt{3}', 30: '\\frac{\\sqrt{3}}{3}', 150: '-\\frac{\\sqrt{3}}{3}' }[deg]!;
      const cart = m === '1' ? 'y = x' : m === '-1' ? 'y = -x' : `y = ${m}x`;
      return { back: `\\tan\\theta = \\frac{y}{x} = ${m}${THEN}\\theta = ${angT(deg)}`, polar: `\\theta = ${angT(deg)}`, cart, kind: 'line', pts: [-3, -1.5, -0.7, 0.4, 1.1, 2.3, 3.6].map(rr => [rr, rad(deg)]), why: [{ text: 'Todos los puntos con ese ángulo (y $r$ cualquiera, también negativo) forman la recta por el origen con pendiente $\\tan\\theta$:', math: `\\frac{y}{x} = \\tan ${angT(deg)} = ${m} \\;\\Rightarrow\\; ${cart}` }] };
    }
    case 'vert': {
      const a = r.nz(-6, 6), sec = r.bool();
      return { back: `r\\cos\\theta = ${a}${sec ? `${THEN}r = ${a === 1 ? '' : a === -1 ? '-' : a}\\sec\\theta` : ''}`, polar: sec ? `r = ${a === 1 ? '' : a === -1 ? '-' : a}\\sec\\theta` : `r\\cos\\theta = ${a}`, cart: `x = ${a}`, kind: 'line', pts: polarPts(t => a / Math.cos(t), t => Math.abs(Math.cos(t)) > 0.15), why: [{ text: sec ? 'Como $\\sec\\theta = \\frac{1}{\\cos\\theta}$, multiplicamos por $\\cos\\theta$ y usamos $x = r\\cos\\theta$:' : 'Directo, con $x = r\\cos\\theta$:', math: `r\\cos\\theta = ${a} \\;\\Rightarrow\\; x = ${a}` }] };
    }
    case 'horiz': {
      const b = r.nz(-6, 6), csc = r.bool();
      return { back: `r\\sin\\theta = ${b}${csc ? `${THEN}r = ${b === 1 ? '' : b === -1 ? '-' : b}\\csc\\theta` : ''}`, polar: csc ? `r = ${b === 1 ? '' : b === -1 ? '-' : b}\\csc\\theta` : `r\\sin\\theta = ${b}`, cart: `y = ${b}`, kind: 'line', pts: polarPts(t => b / Math.sin(t), t => Math.abs(Math.sin(t)) > 0.15), why: [{ text: csc ? 'Como $\\csc\\theta = \\frac{1}{\\sin\\theta}$, multiplicamos por $\\sin\\theta$ y usamos $y = r\\sin\\theta$:' : 'Directo, con $y = r\\sin\\theta$:', math: `r\\sin\\theta = ${b} \\;\\Rightarrow\\; y = ${b}` }] };
    }
    case 'circC': {
      const a = r.nz(-4, 4), f = r.pick(['cos', 'sin'] as const), v = f === 'cos' ? 'x' : 'y';
      const cart = `x^{2} + y^{2} = ${comb([[2 * a, v]])}`;
      return { back: `r^{2} = ${comb([[2 * a, `r\\${f}\\theta`]])}${THEN}r = ${trigT(2 * a, f)}`, polar: `r = ${trigT(2 * a, f)}`, cart, kind: 'circ', pts: polarPts(t => 2 * a * (f === 'cos' ? Math.cos(t) : Math.sin(t))), why: [{ text: `Multiplicamos por $r$ para formar $r^2$ y $r\\${f}\\theta$:`, math: `r^{2} = ${comb([[2 * a, `r\\${f}\\theta`]])} \\;\\Rightarrow\\; ${cart}` }, { text: `Completando el cuadrado, es la circunferencia de centro $${f === 'cos' ? pt(a, 0) : pt(0, a)}$ y radio $${Math.abs(a)}$, que pasa por el polo.` }] };
    }
    case 'circG': {
      let a = 0, b = 0; do { a = r.int(-3, 3); b = r.int(-3, 3); } while (a === 0 || b === 0);
      const cart = `x^{2} + y^{2} = ${comb([[2 * a, 'x'], [2 * b, 'y']])}`;
      return { back: `r^{2} = ${comb([[2 * a, 'r\\cos\\theta'], [2 * b, 'r\\sin\\theta']])}${THEN}r = ${comb([[2 * a, '\\cos\\theta'], [2 * b, '\\sin\\theta']])}`, polar: `r = ${comb([[2 * a, '\\cos\\theta'], [2 * b, '\\sin\\theta']])}`, cart, kind: 'circ', pts: polarPts(t => 2 * a * Math.cos(t) + 2 * b * Math.sin(t)), why: [{ text: 'Multiplicamos por $r$:', math: `r^{2} = ${comb([[2 * a, 'r\\cos\\theta'], [2 * b, 'r\\sin\\theta']])} \\;\\Rightarrow\\; ${cart}` }, { text: `Completando cuadrados: $(x ${a > 0 ? '-' : '+'} ${Math.abs(a)})^2 + (y ${b > 0 ? '-' : '+'} ${Math.abs(b)})^2 = ${a * a + b * b}$, la circunferencia de centro $${pt(a, b)}$ y radio $${sqrtTex(a * a + b * b)}$.` }] };
    }
    case 'lineG': {
      let a = 0, b = 0, c = 0; do { a = r.int(-4, 4); b = r.int(-4, 4); c = r.nz(-8, 8); } while (a === 0 || b === 0 || gcd(gcd(a, b), c) !== 1);
      const [A, B, C] = normInts([a, b, -c]);
      return { back: `r\\left(${comb([[a, '\\cos\\theta'], [b, '\\sin\\theta']])}\\right) = ${c}${THEN}r = \\frac{${c}}{${comb([[a, '\\cos\\theta'], [b, '\\sin\\theta']])}}`, polar: `r = \\frac{${c}}{${comb([[a, '\\cos\\theta'], [b, '\\sin\\theta']])}}`, cart: lineEq(A, B, C), kind: 'line', pts: polarPts(t => c / (a * Math.cos(t) + b * Math.sin(t)), t => Math.abs(a * Math.cos(t) + b * Math.sin(t)) > 0.3), why: [{ text: 'Multiplicamos por el denominador y sustituimos $x = r\\cos\\theta$, $y = r\\sin\\theta$:', math: `${comb([[a, 'r\\cos\\theta'], [b, 'r\\sin\\theta']])} = ${c} \\;\\Rightarrow\\; ${lineEq(A, B, C)}` }] };
    }
    case 'parab': {
      const a = r.nz(-4, 4);
      return { back: `r^{2}\\sin^{2}\\theta = ${comb([[a, 'r\\cos\\theta']])}${THEN}r = \\frac{${comb([[a, '\\cos\\theta']])}}{\\sin^{2}\\theta}`, polar: `r = \\frac{${comb([[a, '\\cos\\theta']])}}{\\sin^{2}\\theta}`, cart: `y^{2} = ${comb([[a, 'x']])}`, kind: 'par', pts: polarPts(t => (a * Math.cos(t)) / Math.sin(t) ** 2, t => Math.abs(Math.sin(t)) > 0.25), why: [{ text: 'Multiplicamos por $r\\sin^2\\theta$ para formar $(r\\sin\\theta)^2 = y^2$ y $r\\cos\\theta = x$:', math: `r^{2}\\sin^{2}\\theta = ${comb([[a, 'r\\cos\\theta']])} \\;\\Rightarrow\\; y^{2} = ${comb([[a, 'x']])}` }] };
    }
    case 'hypC': {
      const a = r.int(1, 4);
      return { back: `r^{2}\\left(\\cos^{2}\\theta - \\sin^{2}\\theta\\right) = ${a * a}${THEN}r^{2}\\cos 2\\theta = ${a * a}`, polar: `r^{2}\\cos 2\\theta = ${a * a}`, cart: `x^{2} - y^{2} = ${a * a}`, kind: 'hyp', pts: polarPts(t => a / Math.sqrt(Math.cos(2 * t)), t => Math.cos(2 * t) > 0.1), why: [{ text: 'Con la identidad $\\cos 2\\theta = \\cos^2\\theta - \\sin^2\\theta$:', math: `r^{2}\\cos^{2}\\theta - r^{2}\\sin^{2}\\theta = ${a * a} \\;\\Rightarrow\\; x^{2} - y^{2} = ${a * a}` }] };
    }
    default: { // hypS: r² sin 2θ = 2k → xy = k
      const k = r.nz(-4, 4);
      return { back: `r^{2}\\cos\\theta\\sin\\theta = ${k}${THEN}r^{2}\\sin 2\\theta = ${2 * k}`, polar: `r^{2}\\sin 2\\theta = ${2 * k}`, cart: `xy = ${k}`, kind: 'hyp', pts: polarPts(t => Math.sqrt((2 * k) / Math.sin(2 * t)), t => k * Math.sin(2 * t) > 0.1), why: [{ text: 'Con la identidad $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$:', math: `2\\,(r\\cos\\theta)(r\\sin\\theta) = ${2 * k} \\;\\Rightarrow\\; xy = ${k}` }] };
    }
  }
}

/** Gráfica de una curva cartesiana sencilla (para los pasos). */
function caseFig(c: PolarCase): PlotSpec {
  const pts = c.pts.map(([rr, t]) => [rr * Math.cos(t), rr * Math.sin(t)]).filter(p => Math.abs(p[0]) < 12 && Math.abs(p[1]) < 12);
  const m = Math.min(10, Math.max(4, ...pts.flatMap(p => p.map(Math.abs))) + 1);
  if (c.polar.startsWith('\\theta')) {
    const u = [Math.cos(c.pts[0][1]), Math.sin(c.pts[0][1])];
    return plot2([-m, m, -m, m], [{ t: 'path', pts: [[-m * u[0], -m * u[1]], [m * u[0], m * u[1]]], mark: true }]);
  }
  // Orden por θ y cortes donde la curva salta.
  const sorted = [...c.pts].sort((a, b) => a[1] - b[1]).map(([rr, t]) => [rr * Math.cos(t), rr * Math.sin(t)]);
  const items: PlotItem[] = [];
  let run: number[][] = [];
  for (const p of sorted) {
    if (run.length && Math.hypot(p[0] - run[run.length - 1][0], p[1] - run[run.length - 1][1]) > m / 2) { if (run.length > 1) items.push({ t: 'path', pts: run, mark: true }); run = []; }
    if (Math.abs(p[0]) <= m && Math.abs(p[1]) <= m) run.push(p);
  }
  if (run.length > 1) items.push({ t: 'path', pts: run, mark: true });
  return plot2([-m, m, -m, m], items);
}

export const polarEquations: Generator = {
  id: 'gpo-eq', topic: 'polar', title: 'Ecuaciones polares y cartesianas',
  description: 'Pasar ecuaciones de polares a cartesianas (rectas, circunferencias que pasan por el polo, parábolas e hipérbolas) e identificar la curva; de cartesianas a polares; y las cónicas con un foco en el polo, $r = \\frac{ed}{1 \\pm e\\cos\\theta}$: excentricidad, tipo, directriz y ecuación cartesiana.',
  generate(r, t, seed) { return mobileSteps(buildEquations(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildEquations(r, 1, seed)); },
};

function buildEquations(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gpo-eq', seed, difficulty: d };
  if (d <= 2) {
    const c = polarCase(r, r.pick(d === 1 ? ['r=a', 'theta', 'vert', 'horiz', 'circC'] : ['circC', 'circG', 'lineG', 'parab', 'hypC', 'hypS', 'vert', 'horiz']));
    return multiExercise(base, {
      prompt: 'Escribe la ecuación en coordenadas cartesianas e identifica qué curva es.',
      display: c.polar,
      parts: [
        part('e', 'Ecuación cartesiana', 'Ecuación cartesiana (en $x$, $y$)', eqAns(c.cart, 'Ecuación cartesiana'), c.cart),
        part('k', 'Tipo de curva', 'Tipo de curva', { kind: 'choice', options: CONIC, correct: c.kind }, `\\text{${conicName(c.kind)}}`),
      ],
      hints: ['Usa $x = r\\cos\\theta$, $y = r\\sin\\theta$ y $r^2 = x^2 + y^2$. A veces conviene multiplicar antes los dos lados por $r$.', 'Si sale $x^2 + y^2 + Dx + Ey + F = 0$, es una circunferencia; si solo hay $x$ y $y$ a la primera potencia, una recta.'],
      steps: [{ text: 'Sustituimos $x = r\\cos\\theta$, $y = r\\sin\\theta$ y $r^2 = x^2 + y^2$.' }, ...c.why, { text: `Es una ${conicName(c.kind).toLowerCase()}:`, plot: caseFig(c) }],
    });
  }
  if (d === 3) {
    // De cartesianas a polares (dos ecuaciones).
    const pool = ['r=a', 'vert', 'horiz', 'circC', 'circG', 'lineG', 'parab', 'hypC', 'hypS'];
    const [k1, k2] = r.sample(pool, 2);
    const cs = [polarCase(r, k1), polarCase(r, k2)];
    const back = (c: PolarCase, i: number): Step => ({ text: `$(${i + 1})$: en $${c.cart}$ sustituimos $x = r\\cos\\theta$, $y = r\\sin\\theta$ ($x^2 + y^2 = r^2$) y simplificamos:`, math: c.back });
    return multiExercise(base, {
      prompt: 'Escribe cada ecuación cartesiana en coordenadas polares (despeja $r$ cuando se pueda; cualquier forma equivalente es válida).',
      given: [`$(1)\\quad ${cs[0].cart}$`, `$(2)\\quad ${cs[1].cart}$`],
      parts: cs.map((c, i) => part(`e${i + 1}`, `Ecuación polar (${i + 1})`, `Ecuación polar de $(${i + 1})$`, polarAns(c.polar, `Ecuación polar (${i + 1})`, c.pts), c.polar)),
      hints: ['Sustituye $x = r\\cos\\theta$ y $y = r\\sin\\theta$ (y $x^2 + y^2 = r^2$), y divide entre $r$ cuando sea posible: al hacerlo solo se pierde el polo, que suele seguir en la curva.', 'Identidades útiles: $\\cos^2\\theta - \\sin^2\\theta = \\cos 2\\theta$, $2\\sin\\theta\\cos\\theta = \\sin 2\\theta$.'],
      steps: [...cs.map(back), { text: 'Curva $(1)$:', plot: caseFig(cs[0]) }, { text: 'Curva $(2)$:', plot: caseFig(cs[1]) }],
    });
  }
  // Difícil: cónica con foco en el polo, r = p/(q + s·cos θ) o con sen θ.
  let p = 0, qq = 0, s = 0;
  do { qq = r.int(1, 4); s = r.nz(-5, 5); p = r.int(2, 12); } while (gcd(gcd(p, qq), Math.abs(s)) !== 1 || Math.abs(s) === qq && r.bool(0.5));
  const f = r.pick(['cos', 'sin'] as const), v = f === 'cos' ? 'x' : 'y', w = f === 'cos' ? 'y' : 'x';
  const e = q(Math.abs(s), qq);
  const kind = e.eq(Q.ONE) ? 'par' : e.toNumber() < 1 ? 'ell' : 'hyp';
  const polar = `r = \\frac{${p}}{${comb([[qq, ''], [s, `\\${f}\\theta`]])}}`;
  // q r = p − s v  ⇒ q²(x² + y²) = (p − s v)²  ⇒ (q² − s²)v² + q² w² + 2ps v − p² = 0
  const A = qq * qq - s * s, Bw = qq * qq;
  const terms: [number, string][] = [[A, `${v}^{2}`], [Bw, `${w}^{2}`], [2 * p * s, v], [-p * p, '']];
  const ordered: [number, string][] = v === 'x' ? [terms[0], terms[1], terms[2], terms[3]] : [terms[1], terms[0], terms[2], terms[3]];
  const g = Math.abs(ordered.reduce((acc, [c]) => gcd(acc, c), 0)) || 1;
  const cart = `${comb(ordered.map(([c, m]) => [c / g, m]))} = 0`;
  const dirQ = q(p, s);
  const directrix = `${v} = ${dirQ.tex()}`;
  const ed = q(p, qq);
  const pts = polarPts(t => p / (qq + s * (f === 'cos' ? Math.cos(t) : Math.sin(t))), t => Math.abs(qq + s * (f === 'cos' ? Math.cos(t) : Math.sin(t))) > 0.3);
  const curvePts = pts.map(([rr, t]) => [rr * Math.cos(t), rr * Math.sin(t)]);
  const m = Math.min(12, Math.max(4, Math.abs(dirQ.toNumber()) + 1, ...curvePts.filter(pp => Math.hypot(pp[0], pp[1]) < 14).flatMap(pp => pp.map(Math.abs))) + 1);
  const dirLine: number[][] = v === 'x' ? [[dirQ.toNumber(), -m], [dirQ.toNumber(), m]] : [[-m, dirQ.toNumber()], [m, dirQ.toNumber()]];
  const sorted = [...pts].sort((a2, b2) => a2[1] - b2[1]).map(([rr, t]) => [rr * Math.cos(t), rr * Math.sin(t)]);
  const items: PlotItem[] = [];
  let run: number[][] = [];
  for (const pp of sorted) {
    if (run.length && Math.hypot(pp[0] - run[run.length - 1][0], pp[1] - run[run.length - 1][1]) > m / 2) { if (run.length > 1) items.push({ t: 'path', pts: run, mark: true }); run = []; }
    if (Math.abs(pp[0]) <= m && Math.abs(pp[1]) <= m) run.push(pp);
  }
  if (run.length > 1) items.push({ t: 'path', pts: run, mark: true });
  items.push({ t: 'path', pts: dirLine, dash: true, label: 'directriz' }, { t: 'pt', p: [0, 0], label: 'F' });
  return multiExercise(base, {
    prompt: 'La ecuación describe una cónica con un foco en el polo. Halla su excentricidad, su tipo, la ecuación de su directriz y su ecuación cartesiana.',
    display: polar,
    parts: [
      part('e', 'Excentricidad', 'Excentricidad $e$', realAns(e.tex(), 'Excentricidad $e$'), e.tex()),
      part('k', 'Tipo de cónica', 'Tipo de cónica', { kind: 'choice', options: CONIC.filter(o => o.id !== 'line'), correct: kind }, `\\text{${conicName(kind)}}`),
      part('d', 'Directriz', 'Ecuación de la directriz', eqAns(directrix, 'Directriz'), directrix),
      part('c', 'Ecuación cartesiana', 'Ecuación cartesiana (en $x$, $y$)', eqAns(cart, 'Ecuación cartesiana'), cart),
    ],
    hints: [
      `Divide numerador y denominador entre $${qq}$ para que el denominador empiece con $1$: $r = \\frac{ed}{1 \\pm e\\,\\${f}\\theta}$. Con $e < 1$ es elipse, $e = 1$ parábola y $e > 1$ hipérbola.`,
      `Con $\\pm\\${f}\\theta$ la directriz es la recta $${v} = \\pm d$. Para la ecuación cartesiana, multiplica por el denominador, despeja $${qq === 1 ? '' : qq}r$ y eleva al cuadrado.`,
    ],
    steps: [
      { text: `Dividimos entre $${qq}$ para dejar un $1$ en el denominador:`, math: `r = \\frac{${ed.tex()}}{${comb([[1, ''], [q(s, qq), `\\${f}\\theta`]])}} \\;\\Rightarrow\\; e = ${e.tex()},\\quad ed = ${ed.tex()}` },
      { text: `Como $e ${kind === 'par' ? '= 1' : kind === 'ell' ? '< 1' : '> 1'}$, es una ${conicName(kind).toLowerCase()}. Su directriz está a $d = \\frac{ed}{e} = ${q(p, Math.abs(s)).tex()}$ del polo, del lado ${s > 0 ? 'positivo' : 'negativo'} del eje $${v}$ (por el signo ${s > 0 ? '$+$' : '$-$'}):`, math: directrix },
      { text: `Multiplicamos por el denominador y usamos $${v} = r\\${f}\\theta$:`, math: `${qq === 1 ? '' : qq}r = ${comb([[p, ''], [-s, v]])} \\;\\Rightarrow\\; ${qq * qq === 1 ? '' : qq * qq}\\left(x^{2} + y^{2}\\right) = \\left(${comb([[p, ''], [-s, v]])}\\right)^{2}` },
      { text: 'Desarrollando y simplificando:', math: cart },
      { text: 'La cónica, su foco en el polo y la directriz:', plot: plot2([-m, m, -m, m], items) },
    ],
  });
}

// ===================== curvas polares: datos comunes =====================

type CurveId = 'circ' | 'card' | 'loop' | 'dimp' | 'conv' | 'rose' | 'lemn' | 'spir';
interface PCurve {
  id: CurveId; tex: string; f: (t: number) => number; src: string; rmax: number;
  /** período de trazado (radianes) */ period: number;
  petals?: number; sym: 'x' | 'y' | 'all';
  /** ángulos (grados) en que r = 0, en [0, 360) */ zeros: number[];
}
const CURVE_NAME: Record<CurveId, string> = { circ: 'Circunferencia', card: 'Cardioide', loop: 'Caracol con lazo interior', dimp: 'Caracol con hendidura', conv: 'Caracol convexo', rose: 'Rosa', lemn: 'Lemniscata', spir: 'Espiral' };
const CURVE_OPTS: ChoiceOption[] = (Object.keys(CURVE_NAME) as CurveId[]).map(id => ({ id, label: CURVE_NAME[id] }));
/** «2\cos 3\theta», «\sin\theta». */
const trigN = (f: 'cos' | 'sin', n: number) => `\\${f} ${n === 1 ? '' : n}\\theta`;
const fsrc = (f: 'cos' | 'sin', n: number) => `${f}(${n === 1 ? '' : n}t)`;

/** Caracol r = b ± a·cos θ (o sen θ). */
function limacon(b: number, a: number, f: 'cos' | 'sin', sign: 1 | -1): PCurve {
  const id: CurveId = b === a ? 'card' : b < a ? 'loop' : b < 2 * a ? 'dimp' : 'conv';
  const tr = (t: number) => (f === 'cos' ? Math.cos(t) : Math.sin(t));
  // r = 0 ⇔ cos θ (o sen θ) = −b/(±a)
  const zeros: number[] = [];
  if (b <= a) {
    const v = -b / (sign * a);
    const base = (Math.acos(v) * 180) / Math.PI;
    if (f === 'cos') zeros.push(nd(base), nd(-base)); else { const s0 = (Math.asin(v) * 180) / Math.PI; zeros.push(nd(s0), nd(180 - s0)); }
  }
  return {
    id, tex: `r = ${b} ${sign > 0 ? '+' : '-'} ${a === 1 ? '' : a}\\${f}\\theta`, f: t => b + sign * a * tr(t), src: `${b} ${sign > 0 ? '+' : '-'} ${a === 1 ? '' : a}${f}(t)`,
    rmax: b + a, period: 2 * Math.PI, sym: f === 'cos' ? 'x' : 'y', zeros: [...new Set(zeros.map(z => Math.round(z * 1e6) / 1e6))].sort((x, y) => x - y),
  };
}
/** Rosa r = a·cos nθ (o sen nθ): n pétalos si n es impar, 2n si es par. */
function rose(a: number, n: number, f: 'cos' | 'sin'): PCurve {
  const zeros: number[] = [];
  for (let k = 0; k < 4 * n; k++) { const z = f === 'cos' ? (90 + 180 * k) / n : (180 * k) / n; if (z < 360 - 1e-9) zeros.push(z); }
  return {
    id: 'rose', tex: `r = ${a === 1 ? '' : a}${trigN(f, n)}`, f: t => a * (f === 'cos' ? Math.cos(n * t) : Math.sin(n * t)), src: `${a === 1 ? '' : a}${fsrc(f, n)}`,
    rmax: a, period: n % 2 ? Math.PI : 2 * Math.PI, petals: n % 2 ? n : 2 * n,
    sym: n % 2 === 0 ? 'all' : f === 'cos' ? 'x' : 'y', zeros: [...new Set(zeros.map(z => nd(Math.round(z * 1e6) / 1e6)))].sort((x, y) => x - y),
  };
}
function circleCurve(c: number, f: 'cos' | 'sin'): PCurve {
  return { id: 'circ', tex: `r = ${trigT(c, f)}`, f: t => c * (f === 'cos' ? Math.cos(t) : Math.sin(t)), src: `${c === 1 ? '' : c === -1 ? '-' : c}${f}(t)`, rmax: Math.abs(c), period: Math.PI, sym: f === 'cos' ? 'x' : 'y', zeros: f === 'cos' ? [90, 270] : [0, 180] };
}
const curvePlotItems = (c: PCurve, extra: PlotItem[] = []): PlotItem[] => {
  const T = c.id === 'spir' ? 2.5 * Math.PI : c.period;
  return [{ t: 'path', pts: curve(t => [c.f(t) * Math.cos(t), c.f(t) * Math.sin(t)], 0, T, 360), closed: c.id !== 'spir', mark: true, src: `Curve((${c.src})cos(t), (${c.src})sin(t), t, 0, ${c.id === 'spir' ? '2.5pi' : sn(T / Math.PI) === '1' ? 'pi' : `${sn(T / Math.PI)}pi`})` }, ...extra];
};

// ===================== gpo-plot: tabular y ubicar puntos de r = f(θ) =====================

export const polarPlot: Generator = {
  id: 'gpo-plot', topic: 'polar', title: 'Gráfica polar: tabula y ubica',
  description: 'Tabular $r = f(\\theta)$ en ángulos notables y colocar los puntos en la cuadrícula polar (cuando $r < 0$, el punto va en la dirección opuesta): circunferencias, cardioides, caracoles con y sin lazo, rosas de 4 y 3 pétalos y la espiral de Arquímedes; en Difícil, también los puntos de intersección de dos curvas polares.',
  generate(r, t, seed) { return mobileSteps(buildPlot(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildPlot(r, 1, seed)); },
};

/** Valor exacto de f en un ángulo (grados) como texto, si es entero; se usa para la tabla. */
const intVal = (v: number) => { const k = Math.round(v); if (Math.abs(v - k) > 1e-9) throw new Error(`r no entero: ${v}`); return Object.is(k, -0) ? 0 : k; };

function buildPlot(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gpo-plot', seed, difficulty: d };
  if (d === 4 && r.bool(0.45)) return buildIntersections(r, base);
  let c: PCurve, degs: number[], gridDeg = 15;
  if (d === 1) {
    const kind = r.pick(['circ', 'card'] as const);
    if (kind === 'circ') {
      const f = r.pick(['cos', 'sin'] as const), a = r.pick([1, 2]);
      c = circleCurve(2 * a, f);
      degs = f === 'cos' ? [0, 60, 90, 300] : [0, 30, 90, 150];
    } else {
      const f = r.pick(['cos', 'sin'] as const), sg = r.pick([1, -1] as const);
      c = limacon(2, 2, f, sg);
      degs = f === 'cos' ? [0, 60, 90, 120, 180] : [0, 30, 90, 150, 270];
    }
  } else if (d === 2) {
    const kind = r.pick(['card', 'dimp', 'rose2'] as const);
    if (kind === 'rose2') {
      const f = r.pick(['cos', 'sin'] as const);
      c = rose(4, 2, f);
      degs = f === 'cos' ? [0, 30, 45, 150, 180, 210] : [15, 45, 75, 195, 225, 255];
    } else {
      const f = r.pick(['cos', 'sin'] as const), sg = r.pick([1, -1] as const);
      c = kind === 'card' ? limacon(2, 2, f, sg) : limacon(3, 2, f, sg);
      degs = f === 'cos' ? [0, 60, 90, 120, 180, 240, 270] : [30, 90, 150, 210, 270, 330];
    }
  } else if (d === 3) {
    const kind = r.pick(['loop', 'rose2n'] as const);
    if (kind === 'loop') {
      const f = r.pick(['cos', 'sin'] as const), sg = r.pick([1, -1] as const);
      c = limacon(1, 2, f, sg);
      degs = f === 'cos' ? [0, 60, 90, 180, 270, 300] : [0, 30, 90, 180, 270, 150];
    } else {
      const f = r.pick(['cos', 'sin'] as const);
      c = rose(4, 2, f);
      degs = f === 'cos' ? [0, 30, 60, 90, 120, 150] : [15, 45, 75, 105, 135, 165];
    }
  } else {
    const kind = r.pick(['rose3', 'spir'] as const);
    if (kind === 'rose3') {
      const f = r.pick(['cos', 'sin'] as const);
      c = rose(4, 3, f);
      gridDeg = 10;
      degs = f === 'cos' ? [0, 20, 40, 60, 80, 100, 120] : [10, 30, 50, 70, 90, 110];
    } else {
      c = { id: 'spir', tex: 'r = \\frac{2\\theta}{\\pi}', f: t => (2 * t) / Math.PI, src: '2t / pi', rmax: 5, period: 2.5 * Math.PI, sym: 'y', zeros: [0] };
      degs = [0, 90, 180, 270, 360, 450];
    }
  }
  const rows = degs.map(dg => ({ dg, rv: intVal(c.f(rad(dg))) }));
  // Puntos distintos (el polo una sola vez).
  const seen = new Set<string>();
  const pts: number[][] = [];
  for (const { dg, rv } of rows) { const p = polarXY(rv, dg); const k = p.map(v => v.toFixed(6)).join(); if (!seen.has(k)) { seen.add(k); pts.push(p); } }
  const names = pts.map((_, i) => `P_${i + 1}`);
  const rmax = Math.max(...rows.map(x => Math.abs(x.rv)));
  const half = rmax + 2;
  const box = [-half, half, -half, half];
  const target: GraphTarget = { t: 'pointset', names, ps: pts, what: 'los puntos de la tabla' };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap: 1, polar: { dr: 1, deg: gridDeg }, targets: [target], label: 'Cuadrícula polar' };
  const angLabel = (dg: number) => angT(dg);
  const negs = rows.filter(x => x.rv < 0);
  const table = {
    head: ['$\\theta$', '$r$', 'Punto'],
    rows: rows.map(({ dg, rv }) => [`$${angLabel(dg)}$`, `$${rv}$`, rv === 0 ? 'el polo' : rv < 0 ? `$(${-rv};\\ ${degT(nd(dg + 180))})$ (opuesta)` : `$(${rv};\\ ${degT(nd(dg))})$`]),
  };
  const repeated = rows.length > pts.length;
  return {
    ...base,
    prompt: `Tabula $${c.tex}$ en los ángulos indicados y coloca en la cuadrícula polar los ${pts.length} puntos distintos que resultan, $P_1, \\ldots, P_{${pts.length}}$, en cualquier orden. ${negs.length || d >= 3 ? 'Si $r < 0$, el punto va en la dirección opuesta ($\\theta + \\pi$). ' : ''}La cuadrícula tiene circunferencias de radio 1, 2, 3… y rayos cada ${gridDeg}°.`,
    display: `\\theta = ${degs.map(angT).join(',\\ ')}`,
    answer,
    answerTex: `\\begin{gathered} ${rows.map(({ dg, rv }) => `\\theta = ${angT(dg)}:\\ r = ${rv}`).join(' \\\\ ')} \\end{gathered}`,
    hints: [
      `Sustituye cada ángulo en $${c.tex}$. Valores útiles: $\\cos\\frac{\\pi}{3} = \\frac{1}{2}$, $\\sin\\frac{\\pi}{6} = \\frac{1}{2}$, $\\cos\\frac{\\pi}{2} = 0$.`,
      'Para colocar $(r; \\theta)$ gira $\\theta$ desde el eje $x$ positivo y avanza $r$ desde el polo. Con $r < 0$, retrocede: el punto queda en el rayo $\\theta + \\pi$. Con $r = 0$, el punto es el polo.',
    ],
    steps: [
      { text: `Tabla de valores${repeated ? ' (algunos ángulos dan el mismo punto: se coloca una vez)' : ''}:`, table },
      ...(negs.length ? [{ text: `Con $r < 0$ el punto se refleja respecto al polo: por ejemplo, $\\left(${negs[0].rv},\\ ${angT(negs[0].dg)}\\right) = \\left(${-negs[0].rv},\\ ${angT(nd(negs[0].dg + 180))}\\right)$.` }] : []),
      {
        text: `Los puntos y la curva completa (una ${CURVE_NAME[c.id].toLowerCase()}${c.petals ? ` de ${c.petals} pétalos` : ''}):`,
        plot: { ...fig(Math.max(c.rmax, rmax), curvePlotItems(c, pts.map((p, i): PlotItem => ({ t: 'pt', p, label: `P${'₁₂₃₄₅₆₇₈₉'[i] ?? i + 1}`, mark: true })))), box },
      },
    ],
  };
}

/** Difícil: los puntos de intersección de dos curvas polares (uno de ellos aparece solo con r negativo). */
function buildIntersections(r: Rng, base: Base): Exercise {
  const kind = r.pick(['rose', 'circ', 'card'] as const);
  let c1: PCurve, R = 2, pts: number[][], solve: Step[], gridDeg = 15;
  if (kind === 'rose') {
    // r = 2 y r = 4 sin 2θ (o cos 2θ): sin 2θ = ±1/2.
    const f = r.pick(['cos', 'sin'] as const);
    c1 = rose(4, 2, f);
    const base0 = f === 'sin' ? [15, 75, 195, 255] : [30, 150, 210, 330];
    const neg = f === 'sin' ? [105, 165, 285, 345] : [60, 120, 240, 300];
    pts = [...base0, ...neg].map(dg => polarXY(2, dg));
    solve = [
      { text: `Igualamos: $4\\${f} 2\\theta = 2$, así que $\\${f} 2\\theta = \\frac{1}{2}$:`, math: `\\theta = ${base0.map(angT).join(',\\ ')}` },
      { text: `Pero un punto de la rosa con $r = -2$ también está en la circunferencia $r = 2$ (es el mismo punto que $(2, \\theta + \\pi)$). Con $4\\${f} 2\\theta = -2$, $\\${f} 2\\theta = -\\frac{1}{2}$, y esos puntos están en las direcciones opuestas:`, math: `\\theta = ${neg.map(dg => angT(nd(dg + 180))).join(',\\ ')} \\;\\Rightarrow\\; \\text{rayos } ${neg.map(angT).join(',\\ ')}` },
      { text: 'En total, 8 puntos de intersección sobre la circunferencia de radio 2.' },
    ];
  } else if (kind === 'circ') {
    // r = a y r = 2a cos θ (o sen θ): cos θ = 1/2.
    const a = r.pick([1, 2, 3]), f = r.pick(['cos', 'sin'] as const);
    R = a;
    c1 = circleCurve(2 * a, f);
    const ds = f === 'cos' ? [60, 300] : [30, 150];
    pts = ds.map(dg => polarXY(a, dg));
    solve = [{ text: `Igualamos: $${2 * a}\\${f}\\theta = ${a}$, así que $\\${f}\\theta = \\frac{1}{2}$:`, math: `\\theta = ${ds.map(angT).join(',\\ ')}` }, { text: `Con $r = -${a}$ no hay más puntos: $\\${f}\\theta = -\\frac{1}{2}$ da los mismos puntos de la circunferencia $r = ${2 * a}\\${f}\\theta$, que se recorre dos veces. El polo no está en $r = ${a}$.` }];
  } else {
    // r = 2 + 2cos θ y r = 3 → cos θ = 1/2 ;  o r = 2 y r = 2 − 2 cos θ… (cardioide y circunferencia)
    const f = r.pick(['cos', 'sin'] as const), sg = r.pick([1, -1] as const);
    c1 = limacon(2, 2, f, sg);
    R = r.pick([2, 3]);
    // 2 + 2·sg·trig = R ⇒ trig = (R − 2)/(2 sg)
    const v = (R - 2) / (2 * sg);
    const ds = f === 'cos' ? (v === 0 ? [90, 270] : v > 0 ? [60, 300] : [120, 240]) : (v === 0 ? [0, 180] : v > 0 ? [30, 150] : [210, 330]);
    pts = ds.map(dg => polarXY(R, dg));
    solve = [{ text: `Igualamos: $2 ${sg > 0 ? '+' : '-'} 2\\${f}\\theta = ${R}$, así que $\\${f}\\theta = ${v === 0 ? '0' : v > 0 ? '\\frac{1}{2}' : '-\\frac{1}{2}'}$:`, math: `\\theta = ${ds.map(angT).join(',\\ ')}` }, { text: `La cardioide nunca tiene $r < 0$, así que no hay puntos «escondidos»; el polo está en la cardioide pero no en $r = ${R}$.` }];
  }
  const names = pts.map((_, i) => `I_${i + 1}`);
  const half = Math.max(c1.rmax, R) + 2;
  const box = [-half, half, -half, half];
  const target: GraphTarget = { t: 'pointset', names, ps: pts, what: 'los puntos de intersección' };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap: 1, polar: { dr: 1, deg: gridDeg }, targets: [target], label: 'Cuadrícula polar' };
  const circ: PlotItem = { t: 'path', pts: curve(t => [R * Math.cos(t), R * Math.sin(t)], 0, 2 * Math.PI, 120), closed: true, dash: true, src: `x^2 + y^2 = ${R * R}` };
  return {
    ...base,
    prompt: `Halla todos los puntos de intersección de las curvas y colócalos en la cuadrícula polar ($I_1, \\ldots, I_{${pts.length}}$, en cualquier orden). Ojo: un punto puede estar en las dos curvas con coordenadas polares distintas en cada una.`,
    display: `r = ${R} \\qquad\\text{y}\\qquad ${c1.tex}`,
    answer,
    answerTex: `r = ${R}:\\quad \\theta = ${pts.map(p => nd(Math.round((Math.atan2(p[1], p[0]) * 180) / Math.PI))).sort((a, b) => a - b).map(angT).join(',\\ ')}`,

    hints: ['Iguala los valores de $r$ y resuelve en $[0, 2\\pi)$.', 'Revisa también los puntos con $r$ negativo: $(-r, \\theta)$ es el mismo punto que $(r, \\theta + \\pi)$; y el polo, que puede estar en las dos curvas con ángulos distintos.'],
    steps: [...solve, { text: 'Las dos curvas y sus puntos de intersección:', plot: { ...fig(half - 2, curvePlotItems(c1, [circ, ...pts.map((p, i): PlotItem => ({ t: 'pt', p, label: `I${'₁₂₃₄₅₆₇₈₉'[i]}`, mark: true }))])), box } }],
  };
}

// ===================== gpo-curve: identificar y analizar curvas polares =====================

export const polarCurves: Generator = {
  id: 'gpo-curve', topic: 'polar', title: 'Curvas polares: identifica y analiza',
  description: 'Reconocer circunferencias, cardioides, caracoles (con lazo, con hendidura o convexos), rosas, lemniscatas y espirales por su ecuación; la distancia máxima al polo, el número de pétalos de una rosa, sus simetrías y los ángulos en que la curva pasa por el polo.',
  generate(r, t, seed) { return mobileSteps(buildCurves(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildCurves(r, 1, seed)); },
};

const SYM: ChoiceOption[] = [{ id: 'x', label: 'Solo el eje polar (eje $x$)' }, { id: 'y', label: 'Solo la recta $\\theta = \\frac{\\pi}{2}$ (eje $y$)' }, { id: 'all', label: 'Los dos ejes y el polo' }];
const SYM_TEX = { x: '\\text{Eje polar}', y: '\\theta = \\frac{\\pi}{2}', all: '\\text{Los dos ejes y el polo}' };

function randomCurve(r: Rng, d: Difficulty): PCurve {
  const f = r.pick(['cos', 'sin'] as const), sg = r.pick([1, -1] as const);
  const pool = d === 1 ? ['circ', 'card', 'rose'] : d === 2 ? ['card', 'loop', 'dimp', 'conv', 'rose', 'lemn'] : ['loop', 'rose', 'rose', 'lemn', 'card'];
  const k = r.pick(pool);
  if (k === 'circ') return r.bool() ? { ...circleCurve(r.pick([2, 4, 6, -4]), f) } : { id: 'circ', tex: `r = ${r.pick([2, 3, 5])}`, f: () => 0, src: '', rmax: 0, period: 2 * Math.PI, sym: 'all', zeros: [] };
  if (k === 'card') { const a = r.int(1, 4); return limacon(a, a, f, sg); }
  if (k === 'loop') { const b = r.int(1, 3); return limacon(b, d === 4 ? 2 * b : b + r.int(1, 3), f, sg); }
  if (k === 'dimp') { const a = r.int(2, 4); return limacon(a + r.int(1, a - 1), a, f, sg); }
  if (k === 'conv') { const a = r.int(1, 3); return limacon(2 * a + r.int(0, 2), a, f, sg); }
  if (k === 'lemn') {
    // Solo con coseno: r² = a² sen 2θ es simétrica respecto al polo y a las rectas y = ±x, no a los ejes.
    const a = r.int(1, 4);
    return { id: 'lemn', tex: `r^{2} = ${a * a === 1 ? '' : a * a}\\cos 2\\theta`, f: t => a * Math.sqrt(Math.max(0, Math.cos(2 * t))), src: '', rmax: a, period: 2 * Math.PI, sym: 'all', zeros: [45, 135, 225, 315] };
  }
  const n = d === 1 ? r.pick([2, 3]) : r.pick([2, 3, 4, 5]);
  return rose(r.int(1, 6), n, f);
}

function buildCurves(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gpo-curve', seed, difficulty: d };
  const c = randomCurve(r, d);
  // r = a (circunferencia centrada en el polo): r_max = a.
  const rmaxC = c.id === 'circ' && c.rmax === 0 ? Number(c.tex.replace('r = ', '')) : c.rmax;
  const options = d === 1 ? CURVE_OPTS.filter(o => ['circ', 'card', 'loop', 'rose', 'lemn', 'spir'].includes(o.id)) : CURVE_OPTS;
  const typeStep: Step = {
    text: c.id === 'rose' ? `Es de la forma $r = a\\cos n\\theta$ o $r = a\\sin n\\theta$: una rosa. Con $n = ${c.petals! % 2 ? c.petals : c.petals! / 2}$ ${c.petals! % 2 ? 'impar tiene $n$' : 'par tiene $2n$'} pétalos, de longitud $|a|$.`
      : c.id === 'circ' ? (c.rmax === 0 ? 'Todos sus puntos están a la misma distancia del polo: una circunferencia centrada en el polo.' : 'Es de la forma $r = a\\cos\\theta$ o $r = a\\sin\\theta$: una circunferencia que pasa por el polo, de diámetro $|a|$.')
      : c.id === 'lemn' ? 'Es de la forma $r^2 = a^2\\cos 2\\theta$ o $r^2 = a^2\\sin 2\\theta$: una lemniscata (figura de ocho).'
      : `Es un caracol $r = b \\pm a\\cos\\theta$ (o $\\sin\\theta$). Se clasifica comparando $b$ con $a$: si $b < a$ tiene lazo interior, si $b = a$ es una cardioide, si $a < b < 2a$ tiene una hendidura y si $b \\ge 2a$ es convexo. Aquí es ${CURVE_NAME[c.id].toLowerCase()}.`,
  };
  const half = Math.ceil(rmaxC) + 1.5;
  const circPts = curve(t => [rmaxC * Math.cos(t), rmaxC * Math.sin(t)], 0, 2 * Math.PI, 120);
  const lemnItems = (): PlotItem[] => {
    const a = c.rmax, pieces: PlotItem[] = [];
    for (const [t0, t1] of [[-Math.PI / 4, Math.PI / 4], [3 * Math.PI / 4, 5 * Math.PI / 4]])
      pieces.push({ t: 'path', pts: curve(t => { const rr = a * Math.sqrt(Math.max(0, Math.cos(2 * t))); return [rr * Math.cos(t), rr * Math.sin(t)]; }, t0, t1, 120), closed: true, mark: true });
    return pieces;
  };
  const items: PlotItem[] = c.id === 'lemn' ? lemnItems() : c.id === 'circ' && c.rmax === 0 ? [{ t: 'path', pts: circPts, closed: true, mark: true, src: `x^2 + y^2 = ${rmaxC * rmaxC}` }] : curvePlotItems(c);
  const plotStep: Step = { text: 'Gráfica:', plot: { dim: 2, box: [-half, half, -half, half], items, rings: Array.from({ length: Math.ceil(rmaxC) }, (_, i) => i + 1) } };
  const typePart = part('k', 'Tipo de curva', 'Tipo de curva', { kind: 'choice', options, correct: c.id }, `\\text{${CURVE_NAME[c.id]}}`);
  const maxPart = part('m', 'Distancia máxima', 'Distancia máxima de la curva al polo', realAns(String(rmaxC), 'Distancia máxima al polo'), String(rmaxC));
  const maxStep: Step = { text: c.id === 'rose' || c.id === 'lemn' ? `El valor máximo de $|r|$ es $${rmaxC}$ (cuando la función trigonométrica vale $\\pm 1$).` : c.id === 'circ' ? `La distancia máxima al polo es $${rmaxC}$${c.rmax === 0 ? '' : ' (el diámetro)'}.` : `$|r|$ es máximo cuando $\\cos\\theta$ (o $\\sin\\theta$) vale $\\pm 1$ con el signo que suma: $r_{\\max} = b + a = ${rmaxC}$.` };
  const hints = ['Formas típicas: $r = a\\cos\\theta$ (circunferencia por el polo), $r = b \\pm a\\cos\\theta$ (caracol; cardioide si $a = b$), $r = a\\cos n\\theta$ (rosa), $r^2 = a^2\\cos 2\\theta$ (lemniscata).'];
  if (d === 1) return multiExercise(base, { prompt: 'Identifica la curva polar y da su distancia máxima al polo.', display: c.tex, parts: [typePart, maxPart], hints, steps: [typeStep, maxStep, plotStep] });
  if (d === 2) {
    if (c.id === 'rose') return multiExercise(base, {
      prompt: 'Identifica la curva polar y da su número de pétalos y su longitud (la distancia máxima al polo).', display: c.tex,
      parts: [typePart, part('n', 'Pétalos', 'Número de pétalos', { kind: 'integer', value: BigInt(c.petals!), label: 'Pétalos' }, String(c.petals)), maxPart],
      hints: [...hints, 'Una rosa $r = a\\cos n\\theta$ tiene $n$ pétalos si $n$ es impar y $2n$ si es par.'], steps: [typeStep, maxStep, plotStep],
    });
    return multiExercise(base, { prompt: 'Identifica la curva polar (si es un caracol, de qué tipo) y da su distancia máxima al polo.', display: c.tex, parts: [typePart, maxPart], hints: [...hints, 'En un caracol $r = b \\pm a\\cos\\theta$, compara $b$ con $a$ y con $2a$.'], steps: [typeStep, maxStep, plotStep] });
  }
  // Intermedio y Difícil: simetría y ángulos donde pasa por el polo.
  const symStep: Step = {
    text: c.sym === 'all' ? 'Al cambiar $\\theta$ por $-\\theta$ (eje polar), por $\\pi - \\theta$ (eje $y$) o $r$ por $-r$ (polo), la ecuación no cambia o se obtiene un punto equivalente: es simétrica respecto a los dos ejes y al polo.'
      : c.sym === 'x' ? 'Con $\\cos$, cambiar $\\theta$ por $-\\theta$ no cambia la ecuación ($\\cos(-\\theta) = \\cos\\theta$): es simétrica respecto al eje polar, pero no al eje $y$.'
      : 'Con $\\sin$, cambiar $\\theta$ por $\\pi - \\theta$ no cambia la ecuación ($\\sin(\\pi - \\theta) = \\sin\\theta$): es simétrica respecto a la recta $\\theta = \\frac{\\pi}{2}$, pero no al eje polar.',
  };
  const symPart = part('s', 'Simetría', 'Simetrías de la curva', { kind: 'choice', options: SYM, correct: c.sym }, SYM_TEX[c.sym]);
  if (d === 3) {
    const extra = c.id === 'rose' ? part('n', 'Pétalos', 'Número de pétalos', { kind: 'integer', value: BigInt(c.petals!), label: 'Pétalos' }, String(c.petals)) : maxPart;
    return multiExercise(base, { prompt: `Identifica la curva, sus simetrías y ${c.id === 'rose' ? 'su número de pétalos' : 'su distancia máxima al polo'}.`, display: c.tex, parts: [typePart, symPart, extra], hints: [...hints, 'Pruebas de simetría: $\\theta \\to -\\theta$ (eje polar), $\\theta \\to \\pi - \\theta$ (eje $y$), $r \\to -r$ (polo).'], steps: [typeStep, symStep, ...(c.id === 'rose' ? [] : [maxStep]), plotStep] });
  }
  // Difícil: ángulos en que pasa por el polo.
  const inRange = c.id === 'rose' || c.id === 'lemn' ? c.zeros.filter(z => z < 180) : c.zeros;
  const range = c.id === 'rose' || c.id === 'lemn' ? '[0, \\pi)' : '[0, 2\\pi)';
  // Medio grado de resolución: las rosas de 4 y 8 pétalos pasan por el polo en múltiplos de 22.5° (π/8).
  const nice = inRange.every(z => Math.abs(z * 2 - Math.round(z * 2)) < 1e-9);
  const zTex = inRange.map(z => (nice ? angleTex(q(Math.round(z * 2), 360)) : dec(rad(z), 4)));
  const zerosPart = part('z', 'Paso por el polo', `Ángulos en $${range}$ donde la curva pasa por el polo`, { kind: 'reals', targets: zTex, label: 'Ángulos ($r = 0$)', approx: 0.01, radians: true }, zTex.map(z => (nice ? z : dec(Number(z)))).join(',\\ '));
  return multiExercise(base, {
    prompt: `Identifica la curva y sus simetrías, y da los ángulos de $${range}$ en que pasa por el polo (en radianes, exactos o con dos decimales).`, display: c.tex,
    parts: [typePart, symPart, zerosPart],
    hints: [...hints, 'La curva pasa por el polo cuando $r = 0$: resuelve la ecuación en $\\theta$. Esos ángulos dan las rectas tangentes a la curva en el polo.'],
    steps: [typeStep, symStep, { text: `Hacemos $r = 0$ y resolvemos en $${range}$:`, math: `\\theta = ${zTex.join(',\\ ')}` }, plotStep],
  });
}

export const polarGenerators: Generator[] = [polarPoints, polarEquations, polarPlot, polarCurves];
void Q; void vecAns;
