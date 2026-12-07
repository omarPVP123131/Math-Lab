// Vectores (Unidad 2 de la guía oficial; segundo parcial): operaciones, magnitud, vector unitario, producto punto,
// ángulo entre vectores, ángulos directores, perpendicularidad, proyección ortogonal y componente, producto cruz,
// área de triángulos y paralelogramos (como en el examen) y volumen del paralelepípedo (triple producto escalar).
import type { Generator, Step, PlotItem } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { type Base, multiExercise, q, pt, named, root, dec, approxTex, vecAns, realAns, angleAns, part, plot3, fit3, plot2, fit2, dot, cross, sub, norm2, vtex, dotTex, crossSteps, mul, normTex, deg, sqrtTex } from '../shared';

const rv = (r: Rng, n: number, m = 5): number[] => { for (;;) { const v = Array.from({ length: n }, () => r.int(-m, m)); if (v.some(x => x !== 0)) return v; } };
const fig3 = (vs: [string, number[]][], from: number[] = [0, 0, 0], extra: PlotItem[] = []) =>
  plot3(fit3([from, ...vs.map(v => v[1]), ...extra.flatMap(e => (e.t === 'pt' ? [e.p] : []))]), [...extra, ...vs.map(([label, v], i): PlotItem => ({ t: 'vec', from, to: v, label, mark: i === vs.length - 1 && vs.length > 2 }))]);
const fig2 = (vs: [string, number[]][], extra: PlotItem[] = []) => plot2(fit2([...vs.map(v => v[1]), ...extra.flatMap(e => (e.t === 'vec' ? [e.to] : []))]), [...extra, ...vs.map(([label, v]): PlotItem => ({ t: 'vec', from: [0, 0], to: v, label }))]);
const angleTex = (u: number[], v: number[]) => {
  const a = deg(Math.acos(dot(u, v) / Math.sqrt(norm2(u) * norm2(v))));
  return { a, tex: `\\cos\\theta = \\frac{\\vec{u} \\cdot \\vec{v}}{\\lVert \\vec{u} \\rVert\\,\\lVert \\vec{v} \\rVert} = \\frac{${dot(u, v)}}{${sqrtTex(norm2(u))}\\,${sqrtTex(norm2(v))}} \\quad\\Longrightarrow\\quad \\theta = \\cos^{-1}\\left(${dec(dot(u, v) / Math.sqrt(norm2(u) * norm2(v)), 4)}\\right) \\approx ${dec(a)}^{\\circ}` };
};
const uv = (u: number[], v: number[]) => [`$\\vec{u} = ${vtex(u)}$`, `$\\vec{v} = ${vtex(v)}$`];
/** Componente x/‖v‖ como LaTeX exacto. */
const unitComp = (x: number, n2: number) => { const r = root(n2); return x === 0 ? '0' : Number.isInteger(r.v) ? q(x, r.v).tex() : `${x < 0 ? '-' : ''}\\frac{${Math.abs(x)}}{${r.tex}}`; };

export const vectorOps: Generator = {
  id: 'gv-ops', topic: 'vectors', title: 'Operaciones, producto punto y ángulos',
  description: 'Combinaciones lineales, magnitud, vector unitario, producto punto, ángulo entre dos vectores, ángulos directores y condición de perpendicularidad.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const n = d === 1 && r.bool(0.4) ? 2 : 3;
    const u = rv(r, n), v = rv(r, n);
    if (d === 1) {
      const kind = r.pick(['comb', 'norm', 'dot'] as const);
      if (kind === 'comb') {
        const a = r.nz(-3, 4), b = r.nz(-3, 3);
        const w = u.map((x, i) => a * x + b * v[i]);
        return {
          ...base, prompt: `Calcula $${a === 1 ? '' : a === -1 ? '-' : a}\\vec{u} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\vec{v}$.`, given: uv(u, v),
          answer: vecAns(w, 'Vector resultante'), answerTex: vtex(w),
          hints: ['Multiplica cada componente por el escalar y suma componente a componente.'],
          steps: [{ text: 'Producto por escalar y suma, componente a componente:', math: `${a}${vtex(u)} ${b < 0 ? '-' : '+'} ${Math.abs(b)}${vtex(v)} = ${vtex(u.map(x => a * x))} ${b < 0 ? '-' : '+'} ${vtex(v.map(x => Math.abs(b) * x))} = ${vtex(w)}` },
            { text: 'Gráfica:', plot: n === 3 ? fig3([['u', u], ['v', v], ['w', w]]) : fig2([['u', u], ['v', v], ['w', w]]) }],
        };
      }
      if (kind === 'norm') {
        const N = normTex(u);
        return { ...base, prompt: 'Calcula la magnitud (norma) del vector $\\vec{u}$ (valor exacto o con dos decimales).', given: [`$\\vec{u} = ${vtex(u)}$`], answer: realAns(N.r.tex, 'Magnitud $\\lVert \\vec{u} \\rVert$', [{ value: [String(norm2(u))], message: 'Falta sacar la raíz cuadrada.' }]), answerTex: approxTex(N.r), hints: ['$\\lVert \\vec{u} \\rVert = \\sqrt{u_1^2 + u_2^2' + (n === 3 ? ' + u_3^2' : '') + '}$.'], steps: [{ text: 'Raíz de la suma de los cuadrados de las componentes:', math: `\\lVert \\vec{u} \\rVert = ${N.tex}${Number.isInteger(N.r.v) ? '' : ` \\approx ${dec(N.r.v)}`}` }, { text: 'Gráfica: la magnitud es la longitud de la flecha.', plot: n === 3 ? fig3([['u', u]]) : fig2([['u', u]]) }] };
      }
      return { ...base, prompt: 'Calcula el producto punto $\\vec{u} \\cdot \\vec{v}$.', given: uv(u, v), answer: realAns(String(dot(u, v)), 'Producto punto'), answerTex: String(dot(u, v)), hints: ['Multiplica componente a componente y suma: el resultado es un número.'], steps: [{ text: 'Suma de los productos de las componentes correspondientes:', math: `\\vec{u} \\cdot \\vec{v} = ${dotTex(u, v)} = ${dot(u, v)}` }, { text: `Gráfica: el producto es ${dot(u, v) > 0 ? 'positivo, así que el ángulo entre los vectores es agudo' : dot(u, v) < 0 ? 'negativo, así que el ángulo entre los vectores es obtuso' : 'cero: los vectores son perpendiculares'}.`, plot: n === 3 ? fig3([['u', u], ['v', v]]) : fig2([['u', u], ['v', v]]) }] };
    }
    if (d === 2) {
      const A = angleTex(u, v), N = normTex(u);
      const unit = u.map(x => unitComp(x, norm2(u)));
      return multiExercise(base, {
        prompt: 'Calcula el producto punto $\\vec{u} \\cdot \\vec{v}$, el ángulo entre los vectores (en grados) y el vector unitario en la dirección de $\\vec{u}$.', given: uv(u, v),
        parts: [
          part('d', 'Producto punto', 'Producto punto', realAns(String(dot(u, v)), 'Producto punto'), String(dot(u, v))),
          part('a', 'Ángulo', 'Ángulo $\\theta$ (grados)', angleAns(A.a, 'Ángulo $\\theta$ (grados)'), `${dec(A.a)}^{\\circ}`),
          part('u', 'Vector unitario', 'Vector unitario $\\hat{u}$', vecAns(unit, 'Vector unitario $\\hat{u}$', { approx: 0.01 }), pt(...unit)),
        ],
        hints: ['$\\cos\\theta = \\frac{\\vec{u} \\cdot \\vec{v}}{\\lVert \\vec{u} \\rVert\\,\\lVert \\vec{v} \\rVert}$.', 'El unitario es $\\hat{u} = \\frac{\\vec{u}}{\\lVert \\vec{u} \\rVert}$.'],
        steps: [
          { text: 'Producto punto:', math: `\\vec{u} \\cdot \\vec{v} = ${dotTex(u, v)} = ${dot(u, v)}` },
          { text: `Magnitudes: $\\lVert \\vec{u} \\rVert = ${N.tex}$, $\\lVert \\vec{v} \\rVert = ${normTex(v).tex}$. Ángulo:`, math: A.tex },
          { text: 'Vector unitario: dividimos cada componente entre la magnitud.', math: `\\hat{u} = \\frac{1}{${N.r.tex}}${vtex(u)} = ${pt(...unit)}` },
          { text: 'Gráfica:', plot: fig3([['u', u], ['v', v]]) },
        ],
      });
    }
    // Difícil: ángulos directores y valor de k para que dos vectores sean perpendiculares.
    const u3 = u.some(x => x === 0) ? u.map(x => x || 1) : u;
    const n2 = norm2(u3);
    const angs = u3.map(x => deg(Math.acos(x / Math.sqrt(n2))));
    // w = (a, b, k) con u3 · w = 0 → k = −(u1 a + u2 b)/u3.
    const a = r.nz(-5, 5), b = r.int(-5, 5);
    const k = q(-(u3[0] * a + u3[1] * b), u3[2]);
    return multiExercise(base, {
      prompt: `Para $\\vec{u}$, halla sus ángulos directores $\\alpha$, $\\beta$, $\\gamma$ (en grados) y el valor de $k$ para que $\\vec{u}$ sea perpendicular a $\\vec{w} = \\left(${a},\\ ${b},\\ k\\right)$.`, given: [`$\\vec{u} = ${vtex(u3)}$`],
      parts: [
        ...(['\\alpha', '\\beta', '\\gamma'].map((g, i) => part(`g${i}`, `Ángulo $${g}$`, `Ángulo $${g}$ (con el eje ${'xyz'[i]}, en grados)`, angleAns(angs[i], `Ángulo $${g}$ (grados)`), `${dec(angs[i])}^{\\circ}`))),
        part('k', 'Valor de $k$', 'Valor de $k$', realAns(k.tex(), 'Valor de $k$'), k.tex()),
      ],
      hints: ['Cosenos directores: $\\cos\\alpha = \\frac{u_1}{\\lVert \\vec{u} \\rVert}$, $\\cos\\beta = \\frac{u_2}{\\lVert \\vec{u} \\rVert}$, $\\cos\\gamma = \\frac{u_3}{\\lVert \\vec{u} \\rVert}$; cumplen $\\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma = 1$.', 'Dos vectores son perpendiculares si su producto punto es 0.'],
      steps: [
        { text: `Magnitud: $\\lVert \\vec{u} \\rVert = ${normTex(u3).tex}$. Cosenos directores y ángulos:`, math: `\\begin{aligned} ${angs.map((x, i) => `${['\\alpha', '\\beta', '\\gamma'][i]} &= \\cos^{-1}\\frac{${u3[i]}}{\\sqrt{${n2}}} \\approx ${dec(x)}^{\\circ}`).join(' \\\\ ')} \\end{aligned}` },
        { text: 'Perpendiculares: $\\vec{u} \\cdot \\vec{w} = 0$:', math: `${mul(u3[0], a)} + ${mul(u3[1], b)} ${u3[2] < 0 ? '-' : '+'} ${Math.abs(u3[2]) === 1 ? '' : Math.abs(u3[2])}k = 0 \\;\\Rightarrow\\; k = ${k.tex()}` },
        { text: 'Gráfica:', plot: fig3([['u', u3], ['w', [a, b, k.toNumber()]]]) },
      ],
    });
  },
};

export const vectorProjection: Generator = {
  id: 'gv-proj', topic: 'vectors', title: 'Proyección ortogonal y componente',
  description: 'Proyección ortogonal de un vector sobre otro, componente escalar y descomposición en una parte paralela y otra perpendicular.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const n = d === 1 ? 2 : 3;
    let u: number[], v: number[];
    do { u = rv(r, n); v = rv(r, n, 4); } while (dot(u, v) === 0);
    const k = q(dot(u, v), norm2(v));
    const proj = v.map(x => k.mul(q(x)));
    const perp = u.map((x, i) => q(x).sub(proj[i]));
    const comp = root(q(dot(u, v) ** 2, norm2(v)));
    const compTex = dot(u, v) < 0 ? `-${comp.tex}` : comp.tex;
    const steps: Step[] = [
      { text: 'Producto punto y magnitud al cuadrado de $\\vec{v}$:', math: `\\vec{u} \\cdot \\vec{v} = ${dotTex(u, v)} = ${dot(u, v)}, \\qquad \\lVert \\vec{v} \\rVert^{2} = ${norm2(v)}` },
      { text: 'Proyección ortogonal de $\\vec{u}$ sobre $\\vec{v}$, $\\operatorname{proy}_{\\vec{v}}\\vec{u} = \\frac{\\vec{u} \\cdot \\vec{v}}{\\lVert \\vec{v} \\rVert^{2}}\\,\\vec{v}$:', math: `\\operatorname{proy}_{\\vec{v}}\\vec{u} = \\frac{${dot(u, v)}}{${norm2(v)}}${vtex(v)} = ${pt(...proj)}` },
      { text: 'Componente (escalar) de $\\vec{u}$ en la dirección de $\\vec{v}$, $\\operatorname{comp}_{\\vec{v}}\\vec{u} = \\frac{\\vec{u} \\cdot \\vec{v}}{\\lVert \\vec{v} \\rVert}$:', math: `\\operatorname{comp}_{\\vec{v}}\\vec{u} = \\frac{${dot(u, v)}}{${sqrtTex(norm2(v))}} = ${compTex}${Number.isInteger(comp.v) ? '' : ` \\approx ${dec(dot(u, v) < 0 ? -comp.v : comp.v)}`}` },
    ];
    const projTex = proj.map(x => x.tex()).join(',');
    const rev = u.map(x => q(dot(u, v), norm2(u)).mul(q(x)).tex()), raw = v.map(x => String(dot(u, v) * x));
    const projTraps = [
      ...(rev.join(',') !== projTex ? [{ value: rev, message: 'Esa es la proyección de $\\vec{v}$ sobre $\\vec{u}$: se proyecta sobre $\\vec{v}$, así que se multiplica $\\vec{v}$ y se divide entre $\\lVert \\vec{v} \\rVert^{2}$.' }] : []),
      ...(raw.join(',') !== projTex ? [{ value: raw, message: 'Falta dividir entre $\\lVert \\vec{v} \\rVert^{2}$.' }] : []),
    ];
    const projPart = part('p', 'Proyección', 'Proyección $\\operatorname{proy}_{\\vec{v}}\\vec{u}$', vecAns(proj, 'Proyección', { traps: projTraps }), pt(...proj));
    const compPart = part('c', 'Componente', 'Componente $\\operatorname{comp}_{\\vec{v}}\\vec{u}$', realAns(compTex, 'Componente escalar'), compTex);
    const plot = n === 2 ? fig2([['u', u], ['v', v]], [{ t: 'vec', from: [0, 0], to: proj.map(x => x.toNumber()), label: 'proy', mark: true }, { t: 'path', pts: [u, proj.map(x => x.toNumber())], dash: true }])
      : fig3([['u', u], ['v', v]], [0, 0, 0], [{ t: 'vec', from: [0, 0, 0], to: proj.map(x => x.toNumber()), label: 'proy', mark: true }, { t: 'path', pts: [u, proj.map(x => x.toNumber())], dash: true }]);
    if (d < 3) return multiExercise(base, { prompt: 'Halla la proyección ortogonal de $\\vec{u}$ sobre $\\vec{v}$ y la componente escalar de $\\vec{u}$ en la dirección de $\\vec{v}$.', given: uv(u, v), parts: [projPart, compPart], hints: ['$\\operatorname{proy}_{\\vec{v}}\\vec{u} = \\frac{\\vec{u} \\cdot \\vec{v}}{\\lVert \\vec{v} \\rVert^{2}}\\,\\vec{v}$ y $\\operatorname{comp}_{\\vec{v}}\\vec{u} = \\frac{\\vec{u} \\cdot \\vec{v}}{\\lVert \\vec{v} \\rVert}$.'], steps: [...steps, { text: 'Gráfica:', plot }] });
    return multiExercise(base, {
      prompt: 'Descompón $\\vec{u}$ como $\\vec{u} = \\vec{u}_{\\parallel} + \\vec{u}_{\\perp}$, con $\\vec{u}_{\\parallel}$ paralelo a $\\vec{v}$ y $\\vec{u}_{\\perp}$ perpendicular a $\\vec{v}$, y da la componente escalar de $\\vec{u}$ sobre $\\vec{v}$.', given: uv(u, v),
      parts: [{ ...projPart, title: 'Parte paralela', prompt: 'Parte paralela $\\vec{u}_{\\parallel}$' }, part('q', 'Parte perpendicular', 'Parte perpendicular $\\vec{u}_{\\perp}$', vecAns(perp, 'Parte perpendicular'), pt(...perp)), compPart],
      hints: ['La parte paralela es la proyección de $\\vec{u}$ sobre $\\vec{v}$; la perpendicular es $\\vec{u} - \\operatorname{proy}_{\\vec{v}}\\vec{u}$.', 'Comprueba: $\\vec{u}_{\\perp} \\cdot \\vec{v} = 0$.'],
      steps: [...steps, { text: 'Parte perpendicular y comprobación:', math: `\\vec{u}_{\\perp} = \\vec{u} - \\vec{u}_{\\parallel} = ${pt(...perp)}, \\qquad \\vec{u}_{\\perp} \\cdot \\vec{v} = 0` }, { text: 'Gráfica:', plot }],
    });
  },
};

export const vectorCross: Generator = {
  id: 'gv-cross', topic: 'vectors', title: 'Producto cruz, áreas y volúmenes',
  description: 'Producto cruz, área del triángulo y del paralelogramo con la magnitud del producto cruz (como en el examen) y volumen del paralelepípedo con el triple producto escalar.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    if (d === 1) {
      let u: number[], v: number[];
      do { u = rv(r, 3, 4); v = rv(r, 3, 4); } while (cross(u, v).every(x => x === 0));
      const c = cross(u, v);
      return {
        ...base, prompt: 'Calcula el producto cruz $\\vec{u} \\times \\vec{v}$.', given: uv(u, v),
        answer: vecAns(c, 'Producto cruz', { traps: [{ value: c.map(x => String(-x)), message: 'Ese es $\\vec{v} \\times \\vec{u}$: el producto cruz no es conmutativo, $\\vec{u} \\times \\vec{v} = -\\vec{v} \\times \\vec{u}$.' }] }),
        answerTex: vtex(c),
        hints: ['Desarrolla el determinante con $\\hat{i}, \\hat{j}, \\hat{k}$ en el primer renglón; ojo con el signo menos de $\\hat{j}$.'],
        steps: [{ text: 'Determinante por cofactores del primer renglón:', math: crossSteps(u, v) }, { text: 'Comprobación: el resultado es perpendicular a los dos vectores.', math: `${vtex(c)} \\cdot ${vtex(u)} = 0, \\qquad ${vtex(c)} \\cdot ${vtex(v)} = 0` }, { text: 'Gráfica:', plot: fig3([['u', u], ['v', v], ['u×v', c]]) }],
      };
    }
    if (d === 2) {
      let A: number[], B: number[], C: number[];
      do { A = rv(r, 3, 4); B = rv(r, 3, 4); C = rv(r, 3, 4); } while (cross(sub(B, A), sub(C, A)).every(x => x === 0));
      const AB = sub(B, A), AC = sub(C, A), c = cross(AB, AC);
      const N = normTex(c);
      const area = root(q(norm2(c), 4));
      return multiExercise(base, {
        prompt: 'Para los puntos $A$, $B$ y $C$, calcula $\\overrightarrow{AB} \\times \\overrightarrow{AC}$, su magnitud y el área del triángulo $ABC$.',
        given: [`$${named('A', ...A)}$, $${named('B', ...B)}$, $${named('C', ...C)}$`],
        parts: [
          part('c', 'Producto cruz', '$\\overrightarrow{AB} \\times \\overrightarrow{AC}$', vecAns(c, 'Producto cruz'), vtex(c)),
          part('m', 'Magnitud', 'Magnitud del producto cruz', realAns(N.r.tex, 'Magnitud'), approxTex(N.r)),
          part('a', 'Área del triángulo', 'Área del triángulo $ABC$', realAns(area.tex, 'Área del triángulo', [{ value: [N.r.tex], message: 'Esa es el área del paralelogramo; la del triángulo es la mitad.' }]), approxTex(area)),
        ],
        hints: ['$\\overrightarrow{AB} = B - A$ y $\\overrightarrow{AC} = C - A$.', 'El área del triángulo es $\\frac{1}{2}\\lVert \\overrightarrow{AB} \\times \\overrightarrow{AC} \\rVert$.'],
        steps: [
          { text: 'Vectores desde $A$:', math: `\\overrightarrow{AB} = ${vtex(AB)}, \\qquad \\overrightarrow{AC} = ${vtex(AC)}` },
          { text: 'Producto cruz:', math: crossSteps(AB, AC, '\\overrightarrow{AB} \\times \\overrightarrow{AC}') },
          { text: 'Magnitud (área del paralelogramo):', math: `\\lVert \\overrightarrow{AB} \\times \\overrightarrow{AC} \\rVert = ${N.tex}${Number.isInteger(N.r.v) ? '' : ` \\approx ${dec(N.r.v)}`}` },
          { text: 'El triángulo es la mitad del paralelogramo:', math: `\\mathcal{A} = \\frac{1}{2}\\lVert \\overrightarrow{AB} \\times \\overrightarrow{AC} \\rVert = ${approxTex(area)}` },
          { text: 'Gráfica (GeoGebra 3D: Polígono(A, B, C)):', plot: plot3(fit3([A, B, C]), [{ t: 'path', pts: [A, B, C], closed: true, fill: true, mark: true }, { t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }, { t: 'pt', p: C, label: 'C' }]) },
        ],
      });
    }
    let u: number[], v: number[], w: number[], t = 0;
    do { u = rv(r, 3, 4); v = rv(r, 3, 4); w = rv(r, 3, 4); t = dot(u, cross(v, w)); } while (t === 0 || cross(v, w).every(x => x === 0));
    const vw = cross(v, w);
    const par2 = normTex(cross(u, v));
    return multiExercise(base, {
      prompt: 'Calcula $\\vec{v} \\times \\vec{w}$, el triple producto escalar $\\vec{u} \\cdot (\\vec{v} \\times \\vec{w})$, el volumen del paralelepípedo determinado por los tres vectores y el área del paralelogramo determinado por $\\vec{u}$ y $\\vec{v}$.',
      given: [...uv(u, v), `$\\vec{w} = ${vtex(w)}$`],
      parts: [
        part('c', '$\\vec{v} \\times \\vec{w}$', '$\\vec{v} \\times \\vec{w}$', vecAns(vw, '$\\vec{v} \\times \\vec{w}$'), vtex(vw)),
        part('t', 'Triple producto', 'Triple producto escalar', realAns(String(t), 'Triple producto escalar'), String(t)),
        part('v', 'Volumen', 'Volumen del paralelepípedo', realAns(String(Math.abs(t)), 'Volumen', t < 0 ? [{ value: [String(t)], message: 'Un volumen no es negativo: es el valor absoluto del triple producto.' }] : []), String(Math.abs(t))),
        part('a', 'Área del paralelogramo', 'Área del paralelogramo de $\\vec{u}$ y $\\vec{v}$', realAns(par2.r.tex, 'Área del paralelogramo'), approxTex(par2.r)),
      ],
      hints: ['El triple producto es el determinante con las componentes de $\\vec{u}$, $\\vec{v}$ y $\\vec{w}$ en los renglones.', 'Volumen $= |\\vec{u} \\cdot (\\vec{v} \\times \\vec{w})|$; área del paralelogramo $= \\lVert \\vec{u} \\times \\vec{v} \\rVert$.'],
      steps: [
        { text: 'Producto cruz:', math: crossSteps(v, w, '\\vec{v} \\times \\vec{w}') },
        { text: 'Triple producto escalar (equivale al determinante de los tres vectores):', math: `\\vec{u} \\cdot (\\vec{v} \\times \\vec{w}) = ${dotTex(u, vw)} = ${t}` },
        { text: 'Volumen:', math: `V = \\left|${t}\\right| = ${Math.abs(t)}` },
        { text: 'Área del paralelogramo:', math: `\\vec{u} \\times \\vec{v} = ${vtex(cross(u, v))}, \\qquad \\lVert \\vec{u} \\times \\vec{v} \\rVert = ${par2.tex}` },
        { text: 'Gráfica:', plot: fig3([['u', u], ['v', v], ['w', w]]) },
      ],
    });
  },
};

export const vectorGenerators: Generator[] = [vectorOps, vectorProjection, vectorCross];
void Q;
