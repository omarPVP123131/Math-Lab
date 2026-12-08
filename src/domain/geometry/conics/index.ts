// Elipse, hipérbola y ecuación general de segundo grado (Unidad 1, contenidos 1.5 y 1.6 de la guía oficial):
// elementos a partir de la ecuación ordinaria o general (completando cuadrados), ecuación a partir de los elementos,
// asíntotas de la hipérbola, identificación de la cónica con el discriminante B² − 4AC y ángulo de rotación.
import type { Generator, Step, ChoiceOption, AnswerSpec, PlotItem, PlotSpec, Difficulty, Exercise } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { type Base, multiExercise, q, par, pt, named, comb, sq, shift, normInts, root, dec, approxTex, mul, eqAns, vecAns, realAns, angleAns, part, fit2, plot2, curve, lineItem, gcdAll, type Real, sqSrc, lineEq, circlePts } from '../shared';

/** Cónica con centro: elipse (a ≥ b) o hipérbola; `horiz` = eje focal horizontal. */
interface Cen { h: number; k: number; a2: number; b2: number; horiz: boolean; hyp: boolean }

/** Grupo de una variable tras sacar el coeficiente del cuadrado; sin término lineal no lleva paréntesis. */
const grp = (v: string, lin: number, sq: number) => (lin === 0 ? `${v}^{2}` : `\\left(${comb([[1, `${v}^{2}`], [q(lin, sq), v]])}\\right)`);

const c2 = (c: Cen) => (c.hyp ? c.a2 + c.b2 : c.a2 - c.b2);
const frac = (num: string, den: number) => (den === 1 ? num : `\\frac{${num}}{${den}}`);
/** Ecuación ordinaria. */
export function ordinaryC(c: Cen): string {
  const X = c.h === 0 ? 'x^{2}' : sq('x', c.h), Y = c.k === 0 ? 'y^{2}' : sq('y', c.k);
  const [dx, dy] = c.horiz ? [c.a2, c.b2] : [c.b2, c.a2];
  if (!c.hyp) return `${frac(X, dx)} + ${frac(Y, dy)} = 1`;
  return c.horiz ? `${frac(X, c.a2)} - ${frac(Y, c.b2)} = 1` : `${frac(Y, c.a2)} - ${frac(X, c.b2)} = 1`;
}
/** A(x − h)² + C(y − k)² = R con enteros. */
const coeffs = (c: Cen) => {
  const [A, C] = c.hyp ? (c.horiz ? [c.b2, -c.a2] : [-c.a2, c.b2]) : c.horiz ? [c.b2, c.a2] : [c.a2, c.b2];
  return { A, C, R: c.a2 * c.b2 };
};
export function generalC(c: Cen): { tex: string; cs: number[] } {
  const { A, C, R } = coeffs(c);
  const cs = normInts([A, C, -2 * A * c.h, -2 * C * c.k, A * c.h * c.h + C * c.k * c.k - R]);
  return { tex: `${comb([[cs[0], 'x^{2}'], [cs[1], 'y^{2}'], [cs[2], 'x'], [cs[3], 'y'], [cs[4], '']])} = 0`, cs };
}
const cRoot = (c: Cen): Real => root(c2(c));
const aR = (c: Cen) => root(c.a2), bR = (c: Cen) => root(c.b2);
/** Puntos a distancia t del centro sobre el eje focal (en orden: menor coordenada primero). */
const onAxis = (c: Cen, t: Real): string[][] => {
  const sgn = (s: number) => (Number.isInteger(t.v) ? String((c.horiz ? c.h : c.k) + s * t.v) : t.tex === '0' ? `${c.horiz ? c.h : c.k}` : `${c.horiz ? c.h : c.k} ${s < 0 ? '-' : '+'} ${t.tex}`.replace(/^0 \+ /, '').replace(/^0 - /, '-'));
  return [-1, 1].map(s => (c.horiz ? [sgn(s), String(c.k)] : [String(c.h), sgn(s)]));
};
const ptTex = (xs: string[]) => `\\left(${xs.join(',\\ ')}\\right)`;
const side = (c: Cen) => (c.horiz ? ['izquierdo', 'derecho'] : ['inferior', 'superior']);

function plotC(c: Cen) {
  const a = Math.sqrt(c.a2), b = Math.sqrt(c.b2), cc = Math.sqrt(c2(c));
  const ext = c.hyp ? Math.max(cc, a + b) + 1 : a;
  const box = fit2([[c.h - ext, c.k - ext], [c.h + ext, c.k + ext]], 1, 8);
  const at = (u: number, v: number) => (c.horiz ? [c.h + u, c.k + v] : [c.h + v, c.k + u]);
  const items: Parameters<typeof plot2>[1] = [];
  // Para la graficadora: (x - h)^2/a² ± (y - k)^2/b² = 1 con los denominadores en su eje.
  const X = `${sqSrc('x', c.h)} / ${c.horiz ? c.a2 : c.b2}`, Y = `${sqSrc('y', c.k)} / ${c.horiz ? c.b2 : c.a2}`;
  const src = !c.hyp ? `${X} + ${Y} = 1` : c.horiz ? `${X} - ${Y} = 1` : `${Y} - ${X} = 1`;
  if (!c.hyp) items.push({ t: 'path', pts: curve(t => at(a * Math.cos(t), b * Math.sin(t)), 0, 2 * Math.PI), closed: true, mark: true, src });
  else {
    const T = Math.acosh(Math.max(2, (box[1] - box[0]) / a));
    for (const s of [-1, 1]) items.push({ t: 'path', pts: curve(t => at(s * a * Math.cosh(t), b * Math.sinh(t)), -T, T), mark: true, src: s < 0 ? src : '' });
    // Asíntotas: v = ±(b/a) u.
    for (const s of [-1, 1]) {
      const [p1, p2] = [at(-1, -s * b / a), at(1, s * b / a)];
      // Exacta para la graficadora: y - k = ±√(b²/a²)(x - h) (o √(a²/b²) si el eje focal es vertical).
      const ratio = c.horiz ? `${c.b2} / ${c.a2}` : `${c.a2} / ${c.b2}`;
      const r2 = c.horiz ? c.b2 / c.a2 : c.a2 / c.b2, rs = Math.sqrt(r2);
      const m = Number.isInteger(rs) ? String(rs) : Number.isInteger(Math.sqrt(c.horiz ? c.b2 : c.a2)) && Number.isInteger(Math.sqrt(c.horiz ? c.a2 : c.b2)) ? `${Math.sqrt(c.horiz ? c.b2 : c.a2)} / ${Math.sqrt(c.horiz ? c.a2 : c.b2)}` : `sqrt(${ratio})`;
      const yk = c.k ? `y ${c.k > 0 ? '-' : '+'} ${Math.abs(c.k)}` : 'y', xh = c.h ? `(x ${c.h > 0 ? '-' : '+'} ${Math.abs(c.h)})` : 'x';
      items.push(...lineItem(p2[1] - p1[1], -(p2[0] - p1[0]), (p2[0] - p1[0]) * p1[1] - (p2[1] - p1[1]) * p1[0], box, { dash: true }).map(it => ({ ...it, src: `${yk} = ${s < 0 ? '-' : ''}${m === '1' ? '' : /[ ]/.test(m) && !m.startsWith('sqrt') ? `(${m}) ` : `${m} `}${xh}`.replace(/ $/, '') })));
    }
  }
  items.push({ t: 'pt', p: [c.h, c.k], label: 'C' }, { t: 'pt', p: at(-cc, 0), label: 'F₁' }, { t: 'pt', p: at(cc, 0), label: 'F₂' }, { t: 'pt', p: at(-a, 0), label: 'V₁' }, { t: 'pt', p: at(a, 0), label: 'V₂' });
  return plot2(box, items, `${c.hyp ? 'Hipérbola' : 'Elipse'} con centro (${c.h}, ${c.k}) y eje focal ${c.horiz ? 'horizontal' : 'vertical'}.`);
}

const TRIPLES = [[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12], [17, 15, 8], [25, 24, 7], [15, 12, 9], [15, 9, 12]];
function randCen(r: Rng, d: number, hyp: boolean): Cen {
  const horiz = r.bool();
  const h = d === 1 ? 0 : r.int(-6, 6), k = d === 1 ? 0 : r.int(-6, 6);
  if (d === 1 || r.bool(0.5)) {
    const [A, B, C] = r.pick(TRIPLES.filter(t => t[0] <= (d === 1 ? 13 : 17)));
    // Elipse: a = hipotenusa; hipérbola: c = hipotenusa.
    return hyp ? { h, k, a2: B * B, b2: C * C, horiz, hyp } : { h, k, a2: A * A, b2: B * B, horiz, hyp };
  }
  let a2 = 0, b2 = 0;
  do { a2 = r.int(2, 36); b2 = r.int(1, 30); } while (!hyp && b2 >= a2);
  return { h, k, a2, b2, horiz, hyp };
}

/** Pasos de la general a la ordinaria. */
function completeC(c: Cen, cs: number[]): Step[] {
  const [A, C, D, E, F] = cs;
  const hh = -D / (2 * A), kk = -E / (2 * C);
  const R = -F + A * hh * hh + C * kk * kk;
  return [
    { text: 'Agrupamos los términos en $x$ y en $y$ y factorizamos los coeficientes de los cuadrados:', math: `${A === 1 ? '' : A === -1 ? '-' : A}${grp('x', D, A)} ${C < 0 ? '-' : '+'} ${Math.abs(C) === 1 ? '' : Math.abs(C)}${grp('y', E, C)} = ${-F}` },
    { text: 'Completamos los cuadrados (lo que se suma dentro de cada paréntesis, multiplicado por su coeficiente, se suma también a la derecha):', math: `${A === 1 ? '' : A === -1 ? '-' : A}${sq('x', hh)} ${C < 0 ? '-' : '+'} ${Math.abs(C) === 1 ? '' : Math.abs(C)}${sq('y', kk)} = ${R}` },
    { text: `Dividimos entre $${R}$:`, math: ordinaryC(c) },
  ];
}

function centeredElements(c: Cen): Step[] {
  const a = aR(c), b = bR(c), cc = cRoot(c);
  const e = c.hyp ? '' : '';
  void e;
  return [
    { text: `El denominador ${c.hyp ? 'del término positivo' : 'mayor'} es $a^2$ y está bajo $${c.horiz ? 'x' : 'y'}$: el eje focal es ${c.horiz ? 'horizontal' : 'vertical'}.`, math: `C = ${pt(c.h, c.k)}, \\qquad a^{2} = ${c.a2},\\ a = ${a.tex}, \\qquad b^{2} = ${c.b2},\\ b = ${b.tex}` },
    { text: c.hyp ? 'En la hipérbola $c^2 = a^2 + b^2$:' : 'En la elipse $c^2 = a^2 - b^2$:', math: `c^{2} = ${c.a2} ${c.hyp ? '+' : '-'} ${c.b2} = ${c2(c)}, \\qquad c = ${approxTex(cc)}` },
    { text: `Vértices y focos sobre el eje focal, a $a$ y a $c$ del centro; excentricidad $e = \\frac{c}{a}$${c.hyp ? '' : ' (menor que 1)'}:`, math: `\\begin{aligned} V_1 &= ${ptTex(onAxis(c, a)[0])}, & V_2 &= ${ptTex(onAxis(c, a)[1])} \\\\ F_1 &= ${ptTex(onAxis(c, cc)[0])}, & F_2 &= ${ptTex(onAxis(c, cc)[1])} \\\\ e &= \\frac{${cc.tex}}{${a.tex}} \\approx ${dec(cc.v / a.v, 3)} \\end{aligned}` },
  ];
}

const ecc = (c: Cen) => { const cc = cRoot(c), a = aR(c); return { tex: `\\frac{${cc.tex}}{${a.tex}}`, v: cc.v / a.v }; };
const focusParts = (c: Cen) => onAxis(c, cRoot(c)).map((F, i) => part(`f${i + 1}`, `Foco $F_${i + 1}$`, `Foco $F_${i + 1}$ (${side(c)[i]})`, vecAns(F, `Foco $F_${i + 1}$ (${side(c)[i]})`, { noun: 'punto', approx: 0.01 }), ptTex(F)));
const vertexParts = (c: Cen) => onAxis(c, aR(c)).map((V, i) => part(`v${i + 1}`, `Vértice $V_${i + 1}$`, `Vértice $V_${i + 1}$ (${side(c)[i]})`, vecAns(V, `Vértice $V_${i + 1}$ (${side(c)[i]})`, { noun: 'punto', approx: 0.01 }), ptTex(V)));
const eccPart = (c: Cen) => { const e = ecc(c); return part('e', 'Excentricidad', 'Excentricidad $e$', realAns(e.tex, 'Excentricidad $e$'), `${e.tex} \\approx ${dec(e.v, 3)}`); };

/** Asíntotas b(x − h) ∓ a(y − k) = 0 (horizontal) en forma general. */
function asymptotes(c: Cen): { pos: string; neg: string; step: string } {
  const a = aR(c), b = bR(c);
  // pendiente m = ±b/a (horizontal) o ±a/b (vertical); con raíces, se deja en forma y − k = m(x − h).
  const [num, den] = c.horiz ? [b, a] : [a, b];
  const m = (s: number) => `${s < 0 ? '-' : ''}\\frac{${num.tex}}{${den.tex}}`;
  const line = (s: number) => {
    if (Number.isInteger(num.v) && Number.isInteger(den.v)) {
      const [A, B, C] = normInts([s * num.v, -den.v, -s * num.v * c.h + den.v * c.k]);
      return `${comb([[A, 'x'], [B, 'y'], [C, '']])} = 0`;
    }
    return `${c.k === 0 ? 'y' : shift('y', c.k)} = ${m(s)}${c.h === 0 ? 'x' : `\\left(${shift('x', c.h)}\\right)`}`;
  };
  return { pos: line(1), neg: line(-1), step: `y ${c.k === 0 ? '' : `${c.k < 0 ? '+' : '-'} ${Math.abs(c.k)}`} = \\pm\\frac{${num.tex}}{${den.tex}}\\left(${shift('x', c.h)}\\right)` };
}

function centered(hyp: boolean): Generator {
  const g: Generator = {
    id: hyp ? 'ge-hyp' : 'ge-ell', topic: 'conics', title: hyp ? 'La hipérbola' : 'La elipse',
    description: hyp
      ? 'Centro, vértices, focos, excentricidad y asíntotas de una hipérbola en forma ordinaria o general, y su ecuación a partir de sus elementos.'
      : 'Centro, vértices, focos, ejes, excentricidad y lado recto de una elipse en forma ordinaria o general, y su ecuación a partir de sus elementos.',
    generate(r, d, seed) {
      const base: Base = meta(this, seed, d);
      const c = randCen(r, d, hyp);
      const gen = generalC(c);
      const ord = ordinaryC(c);
      const plot = plotC(c);
      const name = hyp ? 'hipérbola' : 'elipse';
      const asy = hyp ? asymptotes(c) : null;
      const asyParts = asy ? [part('ap', 'Asíntota de pendiente positiva', 'Asíntota de pendiente positiva', eqAns(asy.pos, 'Asíntota (pendiente positiva)'), asy.pos), part('an', 'Asíntota de pendiente negativa', 'Asíntota de pendiente negativa', eqAns(asy.neg, 'Asíntota (pendiente negativa)'), asy.neg)] : [];
      const asyStep: Step[] = asy ? [{ text: `Asíntotas: rectas por el centro con pendiente $\\pm\\frac{${c.horiz ? 'b}{a' : 'a}{b'}}$:`, math: `${asy.step} \\;\\Rightarrow\\; ${asy.pos},\\quad ${asy.neg}` }] : [];
      const lr = q(2 * c.b2).div(q(1)).toNumber() / aR(c).v;
      const lrTex = Number.isInteger(aR(c).v) ? q(2 * c.b2, aR(c).v).tex() : `\\frac{${2 * c.b2}}{${aR(c).tex}}`;
      const reverse = d === 3 && r.bool(0.4);
      if (reverse) {
        // Ecuación a partir del centro, un vértice y un foco.
        const V = onAxis(c, aR(c))[1], F = onAxis(c, cRoot(c))[1];
        return multiExercise(base, {
          prompt: `Halla la ecuación de la ${name} con centro $C$, un vértice en $V$ y un foco en $F$, y su excentricidad.`,
          given: [`$${named('C', c.h, c.k)}$, $V${ptTex(V)}$, $F${ptTex(F)}$`],
          parts: [part('eq', 'Ecuación', 'Ecuación (ordinaria o general)', eqAns(gen.tex, 'Ecuación'), ord), eccPart(c)],
          hints: [`$a$ es la distancia del centro al vértice y $c$ la del centro al foco; ${hyp ? '$b^2 = c^2 - a^2$' : '$b^2 = a^2 - c^2$'}.`],
          steps: [
            { text: `Distancias al centro: $a = ${aR(c).tex}$ (vértice) y $c = ${cRoot(c).tex}$ (foco). El eje focal es ${c.horiz ? 'horizontal' : 'vertical'}.`, math: `b^{2} = ${hyp ? `c^{2} - a^{2} = ${c2(c)} - ${c.a2}` : `a^{2} - c^{2} = ${c.a2} - ${c2(c)}`} = ${c.b2}` },
            { text: 'Ecuación ordinaria y general:', math: `${ord} \\quad\\Longleftrightarrow\\quad ${gen.tex}` },
            { text: 'Excentricidad:', math: `e = \\frac{c}{a} = ${ecc(c).tex} \\approx ${dec(ecc(c).v, 3)}` },
            { text: 'Gráfica:', plot },
          ],
        });
      }
      const shown = d === 3 ? gen.tex : ord;
      const parts = d === 1 ? [...vertexParts(c), ...focusParts(c), ...(hyp ? [] : [eccPart(c)])]
        : d === 2 ? [part('c', 'Centro', 'Centro $C$', vecAns([c.h, c.k], 'Centro $C$', { noun: 'punto' }), pt(c.h, c.k)), ...focusParts(c), hyp ? asyParts[0] : eccPart(c), ...(hyp ? [asyParts[1]] : [])]
        : [part('c', 'Centro', 'Centro $C$', vecAns([c.h, c.k], 'Centro $C$', { noun: 'punto' }), pt(c.h, c.k)), ...vertexParts(c), ...focusParts(c), ...(hyp ? asyParts : [eccPart(c)])];
      return multiExercise(base, {
        prompt: `Para la ${name}, halla ${d === 1 ? 'los vértices y los focos' : d === 2 ? 'el centro y los focos' : 'el centro, los vértices y los focos'}${hyp ? (d === 1 ? '' : ' y las ecuaciones de sus asíntotas') : ' y la excentricidad'}. Los valores pueden ser exactos o con dos decimales.`,
        display: shown, parts,
        hints: [d === 3 ? 'Completa cuadrados para llegar a la forma ordinaria.' : `El mayor denominador ${hyp ? '(el del término positivo) ' : ''}es $a^2$; su variable indica la dirección del eje focal.`, hyp ? 'En la hipérbola $c^2 = a^2 + b^2$; asíntotas $y - k = \\pm\\frac{b}{a}(x - h)$ si el eje focal es horizontal.' : 'En la elipse $c^2 = a^2 - b^2$ y $e = \\frac{c}{a}$.'],
        steps: [...(d === 3 ? completeC(c, gen.cs) : []), ...centeredElements(c), ...asyStep, ...(hyp ? [] : [{ text: 'Ejes y lado recto:', math: `\\text{eje mayor } 2a = ${dec(2 * aR(c).v)}, \\quad \\text{eje menor } 2b = ${dec(2 * bR(c).v)}, \\quad LR = \\frac{2b^{2}}{a} = ${lrTex}${Number.isInteger(lr * 100) ? '' : ` \\approx ${dec(lr)}`}` }]), { text: 'Gráfica:', plot }],
      });
    },
  };
  return g;
}
export const conicEllipse = centered(false);
export const conicHyperbola = centered(true);

// ——— Ecuación general de segundo grado ———

const KINDS: ChoiceOption[] = [{ id: 'circ', label: 'Circunferencia' }, { id: 'ell', label: 'Elipse' }, { id: 'par', label: 'Parábola' }, { id: 'hyp', label: 'Hipérbola' }];
const choice = (correct: string): AnswerSpec => ({ kind: 'choice', options: KINDS, correct });
const gen2 = (cs: number[]) => `${comb([[cs[0], 'x^{2}'], [cs[1], 'xy'], [cs[2], 'y^{2}'], [cs[3], 'x'], [cs[4], 'y'], [cs[5], '']])} = 0`;

export const conicGeneral: Generator = {
  id: 'ge-gen', topic: 'conics', title: 'Ecuación general de segundo grado',
  description: 'Tipo de cónica de $Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0$ por sus coeficientes y por el discriminante $B^2 - 4AC$, y ángulo de rotación que elimina el término $xy$.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    if (d === 1) {
      // Sin término xy: se arma una cónica real y se desarrolla.
      const kind = r.pick(['circ', 'ell', 'par', 'hyp'] as const);
      let cs: number[];
      if (kind === 'par') { const v = r.bool(); const h = r.int(-5, 5), k = r.int(-5, 5), f = r.nz(-6, 6); cs = v ? [1, 0, 0, -2 * h, -f, h * h + f * k] : [0, 0, 1, -f, -2 * k, k * k + f * h]; }
      else if (kind === 'circ') { const h = r.int(-5, 5), k = r.int(-5, 5), rr = r.int(1, 6), A = r.pick([1, 1, 2, 3]); cs = [A, 0, A, -2 * A * h, -2 * A * k, A * (h * h + k * k - rr * rr)]; }
      else { const c = randCen(r, 2, kind === 'hyp'); const g = generalC(c).cs; cs = [g[0], 0, g[1], g[2], g[3], g[4]]; if (kind === 'ell' && cs[0] === cs[2]) return conicGeneral.generate(r, d, seed); }
      cs = normInts(cs);
      const [A, , C] = cs;
      const why = kind === 'par' ? 'Solo una de las variables está al cuadrado ($A = 0$ o $C = 0$): es una parábola.'
        : kind === 'circ' ? 'Los coeficientes de $x^2$ y de $y^2$ son iguales (y del mismo signo): es una circunferencia.'
          : kind === 'ell' ? `$A = ${A}$ y $C = ${C}$ tienen el mismo signo pero son distintos: es una elipse.`
            : `$A = ${A}$ y $C = ${C}$ tienen signos contrarios: es una hipérbola.`;
      return {
        ...base, prompt: 'Sin completar cuadrados, indica qué cónica representa la ecuación (suponiendo que no es degenerada).', display: gen2(cs),
        answer: choice(kind), answerTex: `\\text{${KINDS.find(k => k.id === kind)!.label}}`,
        hints: ['Sin término $xy$, compara los coeficientes $A$ de $x^2$ y $C$ de $y^2$: iguales → circunferencia; mismo signo → elipse; signos contrarios → hipérbola; uno es 0 → parábola.'],
        steps: [{ text: why, math: `A = ${A}, \\qquad C = ${C}` },
          { text: `Lo confirma el discriminante (aquí $B = 0$): ${A * C < 0 ? 'positivo, tipo hipérbola' : A * C > 0 ? `negativo, tipo elipse${A === C ? ' (con $A = C$, circunferencia)' : ''}` : 'cero, tipo parábola'}.`, math: `B^2 - 4AC = -4 \\cdot ${A < 0 ? `(${A})` : A} \\cdot ${C < 0 ? `(${C})` : C} = ${-4 * A * C}` }],
      };
    }
    // Con término xy: discriminante (y, en el difícil, ángulo de rotación).
    const want = r.pick(['ell', 'par', 'hyp'] as const);
    let A = 0, B = 0, C = 0;
    for (;;) {
      A = r.int(-6, 6); B = r.nz(-8, 8); C = r.int(-6, 6);
      const disc = B * B - 4 * A * C;
      if ((want === 'ell' && disc < 0) || (want === 'par' && disc === 0) || (want === 'hyp' && disc > 0)) break;
      if (want === 'par' && r.bool(0.3)) { const s = r.int(1, 3), t = r.nz(-3, 3), m = r.pick([1, -1]); A = m * s * s; B = m * 2 * s * t; C = m * t * t; break; }
    }
    const cs = normInts([A, B, C, r.int(-9, 9), r.int(-9, 9), r.int(-12, 12)]);
    [A, B, C] = cs;
    const disc = B * B - 4 * A * C;
    const discPart = part('d', 'Discriminante', 'Discriminante $B^2 - 4AC$', realAns(String(disc), 'Discriminante $B^2 - 4AC$', [{ value: [String(B * B + 4 * A * C)], message: 'Es $B^2 - 4AC$: revisa el signo de $4AC$.' }]), String(disc));
    const typePart = part('t', 'Tipo de cónica', 'Tipo de cónica', choice(want), `\\text{${KINDS.find(k => k.id === want)!.label}}`);
    const steps: Step[] = [
      { text: `Coeficientes $A = ${A}$, $B = ${B}$, $C = ${C}$. Discriminante (indicador) $B^2 - 4AC$:`, math: `B^{2} - 4AC = ${par(B)}^{2} - 4 \\cdot ${mul(A, C)} = ${disc}` },
      { text: disc < 0 ? 'Es negativo: la cónica es una elipse (con $B \\ne 0$ no puede ser circunferencia).' : disc === 0 ? 'Es cero: la cónica es una parábola.' : 'Es positivo: la cónica es una hipérbola.' },
    ];
    if (d === 2) return multiExercise(base, { prompt: 'Calcula el discriminante de la ecuación e indica qué cónica representa (suponiendo que no es degenerada).', display: gen2(cs), parts: [discPart, typePart], hints: ['$B^2 - 4AC < 0$: elipse; $= 0$: parábola; $> 0$: hipérbola.'], steps });
    const th = A === C ? 45 : (() => { let t = (Math.atan2(B, A - C) / 2) * 180 / Math.PI; if (t <= 0) t += 90; return t; })();
    steps.push({ text: 'Para eliminar el término $xy$ se giran los ejes un ángulo $\\theta$ con $\\cot 2\\theta = \\frac{A - C}{B}$ (o $\\tan 2\\theta = \\frac{B}{A - C}$), tomando $0^{\\circ} < \\theta < 90^{\\circ}$:', math: A === C ? '\\cot 2\\theta = 0 \\;\\Rightarrow\\; 2\\theta = 90^{\\circ} \\;\\Rightarrow\\; \\theta = 45^{\\circ}' : `\\tan 2\\theta = \\frac{${B}}{${A - C}} \\;\\Rightarrow\\; 2\\theta \\approx ${dec(2 * th)}^{\\circ} \\;\\Rightarrow\\; \\theta \\approx ${dec(th)}^{\\circ}` });
    return multiExercise(base, {
      prompt: 'Para la ecuación, calcula el discriminante, indica qué cónica representa (suponiendo que no es degenerada) y halla el ángulo de rotación $\\theta$ (entre $0^{\\circ}$ y $90^{\\circ}$) que elimina el término $xy$.', display: gen2(cs),
      parts: [discPart, typePart, part('a', 'Ángulo de rotación', 'Ángulo $\\theta$ (grados)', angleAns(th, 'Ángulo $\\theta$ (grados)'), `${dec(th)}^{\\circ}`)],
      hints: ['$B^2 - 4AC < 0$: elipse; $= 0$: parábola; $> 0$: hipérbola.', '$\\cot 2\\theta = \\frac{A - C}{B}$; si $2\\theta$ sale negativo, súmale $180^{\\circ}$.'],
      steps,
    });
  },
};

// ——— Ecuación a partir de la gráfica (lectura de gráficas) ———

export const graphRead: Generator = {
  id: 'gg-read', topic: 'conics', title: 'Ecuación a partir de la gráfica',
  description: 'Leer en una gráfica los elementos de una recta, una circunferencia, una parábola, una elipse o una hipérbola (puntos sobre la cuadrícula, centro, vértices, asíntotas) y escribir su ecuación.',
  generate(r, t, seed) { return buildGraphRead(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildGraphRead(r, 1, seed); },
};

function buildGraphRead(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gg-read', seed, difficulty: d };
  const read = (items: PlotItem[], box: number[], caption: string): PlotSpec => ({ ...plot2(box, items, caption), minor: 1 });
  const P2 = (lo: number, hi: number) => [r.int(lo, hi), r.int(lo, hi)];
  const hintRead = 'Lee las coordenadas de los puntos marcados en la cuadrícula (cada cuadro pequeño es una unidad).';
  if (d === 1) {
    let A: number[], B: number[];
    do { A = P2(-5, 5); B = P2(-5, 5); } while ((A[0] === B[0] && A[1] === B[1]) || A[0] === B[0] || Math.abs(B[1] - A[1]) > 6);
    const m = q(B[1] - A[1], B[0] - A[0]), b = q(A[1]).sub(m.mul(q(A[0])));
    const eq = `y = ${comb([[m, 'x'], [b, '']])}`;
    const abc = normInts([B[1] - A[1], -(B[0] - A[0]), (B[0] - A[0]) * A[1] - (B[1] - A[1]) * A[0]]);
    const box = [-7, 7, -7, 7];
    return {
      ...base, prompt: 'La gráfica muestra una recta que pasa por los puntos marcados $A$ y $B$. Escribe su ecuación.',
      plot: read([...lineItem(abc[0], abc[1], abc[2], box, { mark: true }), { t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }], box, 'Recta que pasa por los puntos A y B.'),
      answer: eqAns(eq, 'Ecuación de la recta'), answerTex: abc[1] && abc[0] ? `${eq} \\quad\\text{o}\\quad ${lineEq(abc[0], abc[1], abc[2])}` : eq,
      hints: [hintRead, 'Con dos puntos: $m = \\frac{y_2 - y_1}{x_2 - x_1}$ y después $y - y_1 = m(x - x_1)$.'],
      steps: [
        { text: 'Leemos los puntos en la gráfica:', math: `${named('A', A[0], A[1])},\\qquad ${named('B', B[0], B[1])}` },
        { text: 'Pendiente:', math: `m = \\frac{${B[1]} - ${par(A[1])}}{${B[0]} - ${par(A[0])}} = ${m.tex()}` },
        { text: 'Punto-pendiente con $A$ y despeje:', math: `y - ${par(A[1])} = ${m.tex()}\\left(x - ${par(A[0])}\\right) \\;\\Rightarrow\\; ${eq}` },
      ],
    };
  }
  if (d === 2) {
    const h = r.int(-3, 3), k = r.int(-3, 3);
    const [a0, b0] = r.pick([[3, 0], [4, 0], [0, 5], [3, 4], [4, 3], [1, 2], [2, 2], [2, 3]]);
    const P = [h + a0 * r.pick([1, -1]), k + b0 * r.pick([1, -1])];
    const r2 = a0 * a0 + b0 * b0, rad = root(r2);
    const eq = `${sq('x', h)} + ${sq('y', k)} = ${r2}`;
    const box = fit2([[h - rad.v, k - rad.v], [h + rad.v, k + rad.v]], 1, 10);
    return {
      ...base, prompt: 'La gráfica muestra una circunferencia con centro en $C$ que pasa por el punto $P$. Escribe su ecuación.',
      plot: read([{ t: 'path', pts: circlePts(h, k, rad.v), closed: true, mark: true }, { t: 'pt', p: [h, k], label: 'C' }, { t: 'pt', p: P, label: 'P' }], box, 'Circunferencia con centro C que pasa por P.'),
      answer: eqAns(eq, 'Ecuación de la circunferencia'), answerTex: `${eq}`,
      hints: [hintRead, 'El radio es la distancia de $C$ a $P$; en la ecuación ordinaria va $r^2$.'],
      steps: [
        { text: 'Leemos el centro y el punto:', math: `${named('C', h, k)},\\qquad ${named('P', P[0], P[1])}` },
        { text: 'Radio al cuadrado (distancia de $C$ a $P$ al cuadrado):', math: `r^2 = ${par(P[0] - h)}^2 + ${par(P[1] - k)}^2 = ${r2}` },
        { text: 'Ecuación ordinaria:', math: eq },
      ],
    };
  }
  if (d === 3) {
    // Vértice y un punto de la parábola (en la cuadrícula); el foco no se dibuja.
    const vert = r.bool();
    const [du, f] = r.pick([[2, 2], [2, 4], [4, 4], [4, 8], [3, 3], [6, 6], [2, 1], [3, 9]] as const);
    const f4 = f * r.pick([1, -1]);
    const h = r.int(-3, 3), k = r.int(-3, 3);
    const dv = (du * du) / f4, su = du * r.pick([1, -1]);
    if (Math.abs(dv) > 5) return buildGraphRead(r, d, seed);
    const A = vert ? [h + su, k + dv] : [h + dv, k + su];
    const p = f4 / 4;
    const T = 9;
    const pts = curve(t => (vert ? [h + t, k + (t * t) / f4] : [h + (t * t) / f4, k + t]), -T, T, 160);
    const box = fit2([[h, k], A, vert ? [h - du, k + dv] : [h + dv, k - du]], 2, 10);
    const [u, v, a0, b0] = vert ? ['x', 'y', h, k] : ['y', 'x', k, h];
    const k4 = f4 === 1 ? '' : f4 === -1 ? '-' : `${f4}`;
    const eq = `${sq(u, a0)} = ${b0 ? `${k4}\\left(${shift(v, b0)}\\right)` : `${k4}${v}`}`;
    return {
      ...base, prompt: `La gráfica muestra una parábola de eje ${vert ? 'vertical' : 'horizontal'} con vértice en $V$ que pasa por el punto $A$. Escribe su ecuación.`,
      plot: read([{ t: 'path', pts, mark: true }, { t: 'pt', p: [h, k], label: 'V' }, { t: 'pt', p: A, label: 'A' }], box, `Parábola de eje ${vert ? 'vertical' : 'horizontal'} con vértice V que pasa por A.`),
      answer: eqAns(eq, 'Ecuación de la parábola'), answerTex: eq,
      hints: [hintRead, `Eje ${vert ? 'vertical' : 'horizontal'}: $${vert ? '(x - h)^2 = 4p(y - k)' : '(y - k)^2 = 4p(x - h)'}$. Sustituye el punto $A$ para obtener $4p$.`],
      steps: [
        { text: 'Leemos el vértice y el punto:', math: `${named('V', h, k)},\\qquad ${named('A', A[0], A[1])}` },
        { text: 'Sustituimos $A$ en la forma ordinaria:', math: `${par(su)}^2 = 4p\\left(${par(dv)}\\right) \\;\\Rightarrow\\; 4p = ${f4}\\quad\\left(p = ${q(f4, 4).tex()}\\right)` },
        { text: `Ecuación (abre ${vert ? (p > 0 ? 'hacia arriba' : 'hacia abajo') : p > 0 ? 'hacia la derecha' : 'hacia la izquierda'}, como en la gráfica):`, math: eq },
      ],
    };
  }
  // Difícil: elipse (vértices y covértices marcados) o hipérbola (vértices y asíntotas dibujadas).
  const hyp = r.bool();
  const horiz = r.bool();
  const h = r.int(-2, 2), k = r.int(-2, 2);
  let a: number, b: number;
  do { a = r.int(2, 5); b = r.int(1, 4); } while (!hyp && a <= b);
  const c: Cen = { h, k, a2: a * a, b2: b * b, horiz, hyp };
  const eq = ordinaryC(c);
  const ax = (s: number, t: number) => (horiz ? [h + s, k + t] : [h + t, k + s]);
  const box = fit2([ax(a + 1, b + 1), ax(-a - 1, -b - 1)], 1.5, 12);
  const T = 2.2;
  const items: PlotItem[] = [];
  if (!hyp) items.push({ t: 'path', pts: curve(t => ax(a * Math.cos(t), b * Math.sin(t)), 0, 2 * Math.PI, 160), closed: true, mark: true });
  else {
    for (const sgn of [1, -1]) items.push({ t: 'path', pts: curve(t => ax(sgn * a * Math.cosh(t), b * Math.sinh(t)), -T, T, 120), mark: true });
    for (const sgn of [1, -1]) { const e = ax(a * 3, sgn * b * 3), e2 = ax(-a * 3, -sgn * b * 3); items.push({ t: 'path', pts: [e2, e], dash: true }); }
    items.push({ t: 'path', pts: [ax(a, b), ax(-a, b), ax(-a, -b), ax(a, -b)], closed: true, dash: true });
  }
  items.push({ t: 'pt', p: [h, k], label: 'C' }, { t: 'pt', p: ax(a, 0), label: 'V₁' }, { t: 'pt', p: ax(-a, 0), label: 'V₂' });
  if (!hyp) items.push({ t: 'pt', p: ax(0, b), label: 'B₁' }, { t: 'pt', p: ax(0, -b), label: 'B₂' });
  const names = hyp ? 'su centro $C$, sus vértices $V_1$ y $V_2$ y sus asíntotas (en línea punteada, las diagonales del rectángulo auxiliar)' : 'su centro $C$, sus vértices $V_1$ y $V_2$ y los extremos $B_1$ y $B_2$ de su eje menor';
  return {
    ...base, prompt: `La gráfica muestra ${hyp ? 'una hipérbola' : 'una elipse'} con ${names}. Escribe su ecuación ordinaria.`,
    plot: read(items, box, `${hyp ? 'Hipérbola' : 'Elipse'} de eje focal ${horiz ? 'horizontal' : 'vertical'}.`),
    answer: eqAns(eq, `Ecuación de la ${hyp ? 'hipérbola' : 'elipse'}`), answerTex: eq,
    hints: [hintRead, hyp ? '$a$ es la distancia del centro a cada vértice; el rectángulo auxiliar mide $2a$ por $2b$ (sus diagonales son las asíntotas).' : '$a$ es la distancia del centro a cada vértice (semieje mayor) y $b$, la del centro a $B_1$ (semieje menor).', `Eje focal ${horiz ? 'horizontal: $a^2$ va debajo del término en $x$' : 'vertical: $a^2$ va debajo del término en $y$'}${hyp ? ', y ese término es el positivo.' : '.'}`],
    steps: [
      { text: 'Leemos el centro y los vértices:', math: `C = ${pt(h, k)},\\qquad V_{1,2} = ${pt(...ax(a, 0))},\\ ${pt(...ax(-a, 0))} \\;\\Rightarrow\\; a = ${a}` },
      { text: hyp ? 'El rectángulo auxiliar (cuyas diagonales son las asíntotas) mide $2b$ en la dirección perpendicular al eje focal:' : 'Extremos del eje menor:', math: hyp ? `b = ${b}\\qquad\\left(\\text{asíntotas de pendiente } \\pm\\frac{${horiz ? b : a}}{${horiz ? a : b}}\\right)` : `B_{1,2} = ${pt(...ax(0, b))},\\ ${pt(...ax(0, -b))} \\;\\Rightarrow\\; b = ${b}` },
      { text: `Eje focal ${horiz ? 'horizontal' : 'vertical'}; ecuación ordinaria:`, math: eq },
    ],
  };
}

export const conicGenerators: Generator[] = [conicEllipse, conicHyperbola, conicGeneral, graphRead];
void gcdAll; void Q;
