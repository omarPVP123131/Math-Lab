// Cálculo con respuesta graficada (desde 0.42.0): esbozar f′ a partir de f (alturas en abscisas fijas), trazar la
// recta tangente o la normal en un punto (dos puntos de la recta) y marcar los extremos locales y la inflexión.
// Todo con polinomios de coeficientes racionales (o √ y k/x en la tangente), elegidos para que lo que se coloca
// caiga en la cuadrícula.
import type { Difficulty, Exercise, Generator, GraphAnswerSpec, GraphTarget, PlotItem, PlotSpec, Step } from '../types';
import type { Rng } from '../rng';
import { Q } from '../../core/numbers/rational';
import { comb, par, pt, sn } from '../geometry/shared';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;
const q = (n: number, d = 1) => Q.of(n, d);
/** Polinomio: coeficientes de menor a mayor grado. */
type Poly = Q[];
const trim = (p: Poly) => { const o = [...p]; while (o.length > 1 && o[o.length - 1].isZero()) o.pop(); return o; };
const evalQ = (p: Poly, x: Q) => p.reduceRight((acc, c) => acc.mul(x).add(c), q(0));
const evalN = (p: Poly, x: number) => p.reduceRight((acc, c) => acc * x + c.toNumber(), 0);
const der = (p: Poly): Poly => trim(p.length > 1 ? p.slice(1).map((c, i) => c.mul(q(i + 1))) : [q(0)]);
const integ = (p: Poly, c0: Q): Poly => trim([c0, ...p.map((c, i) => c.div(q(i + 1)))]);
const mul = (a: Poly, b: Poly): Poly => { const o = Array.from({ length: a.length + b.length - 1 }, () => q(0)); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] = o[i + j].add(x.mul(y)); })); return trim(o); };
const fromRoots = (a: Q, roots: number[]): Poly => roots.reduce<Poly>((acc, r) => mul(acc, [q(-r), q(1)]), [a]);
const pTex = (p: Poly) => comb(p.map((c, i): [Q, string] => [c, i === 0 ? '' : i === 1 ? 'x' : `x^{${i}}`]).reverse());
/** Número para la graficadora: decimal si es exacto, si no «(n/d)». */
const nSrc = (c: Q) => { const d = Number(c.d); let k = d; while (k % 2 === 0) k /= 2; while (k % 5 === 0) k /= 5; return k === 1 ? sn(c.toNumber()) : `(${c.toString()})`; };
const pSrc = (p: Poly) => {
  const out: string[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const c = p[i];
    if (c.isZero()) continue;
    const a = c.abs(), m = i === 0 ? '' : i === 1 ? 'x' : `x^${i}`;
    const body = m && a.isOne() ? m : `${nSrc(a)}${m}`;
    out.push(out.length ? `${c.sign() < 0 ? ' - ' : ' + '}${body}` : `${c.sign() < 0 ? '-' : ''}${body}`);
  }
  return out.join('') || '0';
};
const onGrid = (v: Q, s: number) => v.mul(q(1 / s)).isInt();
const snapOf = (vs: Q[]) => (vs.every(v => v.isInt()) ? 1 : 0.5);
/** Curva y = f(x) muestreada, partida donde sale mucho de la ventana. */
const fnPath = (f: (x: number) => number, box: number[], o: { mark?: boolean; dash?: boolean; label?: string; src?: string } = {}): PlotItem[] => {
  const pts: number[][] = [];
  const out: PlotItem[] = [];
  const [x0, x1, y0, y1] = box, span = y1 - y0;
  const flush = () => { if (pts.length > 1) out.push({ t: 'path', pts: [...pts], ...o }); pts.length = 0; };
  for (let i = 0; i <= 240; i++) {
    const x = x0 + ((x1 - x0) * i) / 240, y = f(x);
    if (!Number.isFinite(y) || y < y0 - span || y > y1 + span) { flush(); continue; }
    pts.push([x, y]);
  }
  flush();
  // Solo el primer trozo lleva la ecuación (para abrirla en la graficadora) y la etiqueta.
  return out.map((it, i) => (i === 0 ? it : { ...it, src: '', label: undefined }));
};
const plot = (box: number[], items: PlotItem[], caption: string): PlotSpec => ({ dim: 2, box, items, caption, minor: 1 });
const ptTex = (x: Q | number, y: Q | number) => pt(x, y);
/** «y − 2», «y + 2» o «y». */
const shiftTex = (v: string, c: number) => (c === 0 ? v : `${v} ${c > 0 ? '-' : '+'} ${Math.abs(c)}`);
/** «f(2)» o, con una fracción, «f\left(\frac{1}{2}\right)». */
const fAtTex = (x: Q) => (x.isInt() ? `f(${x.tex()})` : `f\\left(${x.tex()}\\right)`);
const sub = (n: string) => n.replace(/_(\d+)$/, '_{$1}');

// ——— Esbozar f′ ———

export const calcDerivSketch: Generator = {
  id: 'cg-deriv', topic: 'derivatives', title: 'Esboza la derivada',
  description: 'Esbozar la gráfica de f′ a partir de la de f: colocar la altura f′(x) en varias abscisas (la pendiente de la tangente), con polinomios de grado 2 a 4 y un producto que se deriva con la regla del producto.',
  generate(r, t, seed) { return buildDeriv(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildDeriv(r, 1, seed); },
};

function buildDeriv(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-deriv', seed, difficulty: d };
  const xs = [-2, -1, 0, 1, 2];
  let f: Poly = [], shown = '', fp: Poly = [];
  for (let tries = 0; tries < 400; tries++) {
    if (d === 1) {
      f = trim([q(r.int(-2, 2)), q(r.int(-2, 2)), r.pick([q(1), q(-1), q(1, 2), q(-1, 2)])]);
      shown = pTex(f);
    } else if (d === 2 || d === 3) {
      const roots = r.sample([-2, -1, 0, 1, 2], d === 2 ? 2 : 3);
      const a = d === 2 ? r.pick([q(1), q(-1), q(1, 2), q(-1, 2)]) : r.pick([q(1, 2), q(-1, 2), q(1, 4), q(-1, 4), q(1), q(-1)]);
      f = integ(fromRoots(a, roots), q(r.int(-2, 2)));
      shown = pTex(f);
    } else {
      const [p, s] = r.sample([-2, -1, 0, 1, 2], 2);
      const a = r.pick([q(1, 2), q(-1, 2), q(1, 4), q(-1, 4)]);
      f = mul([a], mul([q(-p), q(1)], mul([q(-s), q(1)], [q(-s), q(1)])));
      shown = `${a.sign() < 0 ? '-' : ''}${a.abs().tex()}${p === 0 ? 'x' : `\\left(x ${p > 0 ? '-' : '+'} ${Math.abs(p)}\\right)`}${s === 0 ? 'x^{2}' : `\\left(x ${s > 0 ? '-' : '+'} ${Math.abs(s)}\\right)^{2}`}`;
    }
    fp = der(f);
    const ys = xs.map(x => evalQ(fp, q(x)));
    if (ys.every(y => Math.abs(y.toNumber()) <= 6 && onGrid(y, 0.5)) && ys.some(y => !y.isZero())) break;
  }
  const ys = xs.map(x => evalQ(fp, q(x)));
  const snap = snapOf(ys);
  const names = xs.map((_, i) => `P_${i + 1}`);
  const box = [-5, 5, -7, 7];
  const target: GraphTarget = { t: 'values', names, xs, ys: ys.map(y => y.toNumber()), tol: 0, what: 'la gráfica de f′' };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap, targets: [target], given: [`f(x) = ${pSrc(f)}`], label: 'Gráfica de f′' };
  const table = xs.map((x, i) => `f'(${x}) = ${ys[i].tex()}`).join(',\\quad ');
  const fpTex = pTex(fp);
  const derStep: Step = d === 4
    ? { text: 'Regla del producto, con $u = $ el primer factor y $v = $ el cuadrado (su derivada, por la regla de la cadena); simplificando:', math: `f'(x) = ${fpTex}` }
    : { text: 'Derivamos término a término (regla de la potencia):', math: `f'(x) = ${fpTex}` };
  return {
    ...base,
    prompt: `Esboza la gráfica de la derivada de $f(x) = ${shown}$ (dibujada en gris): sube o baja cada punto $P_1, \\ldots, P_5$ (en $x = -2, -1, 0, 1, 2$) hasta la altura $f'(x)$.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    answer, answerTex: `\\begin{gathered} f'(x) = ${fpTex} \\\\ ${table} \\end{gathered}`,
    hints: [
      'La altura de $f\'$ en cada $x$ es la pendiente de la recta tangente a $f$ ahí: donde $f$ sube, $f\' > 0$; donde baja, $f\' < 0$; en sus máximos y mínimos, $f\' = 0$.',
      d === 4 ? 'Deriva con la regla del producto: $(uv)\' = u\'v + uv\'$; o desarrolla el producto y deriva término a término.' : 'Deriva con la regla de la potencia, $(x^n)\' = nx^{n-1}$, y evalúa en cada $x$.',
    ],
    steps: [
      derStep,
      { text: 'Evaluamos en las abscisas de los puntos:', math: table },
      { text: 'Gráfica: $f$ en línea punteada y $f\'$ resaltada. Fíjate en que $f\'$ cruza el eje $x$ justo donde $f$ tiene un máximo o un mínimo.', plot: plot(box, [...fnPath(x => evalN(f, x), box, { dash: true, label: 'f', src: `f(x) = ${pSrc(f)}` }), ...fnPath(x => evalN(fp, x), box, { mark: true, label: "f′", src: `g(x) = ${pSrc(fp)}` }), ...xs.map((x, i): PlotItem => ({ t: 'pt', p: [x, ys[i].toNumber()], label: `P${'₁₂₃₄₅'[i]}` }))], `Gráfica de f y de su derivada.`) },
    ],
  };
}

// ——— Recta tangente y normal ———

export const calcTangentGraph: Generator = {
  id: 'cg-tan', topic: 'applications', title: 'Traza la recta tangente',
  description: 'Trazar la recta tangente (o la normal) a la gráfica de una función en un punto: se calcula la pendiente con la derivada y se colocan dos puntos de la recta. Polinomios, raíz cuadrada y k/x.',
  generate(r, t, seed) { return buildTangent(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildTangent(r, 1, seed); },
};

function buildTangent(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-tan', seed, difficulty: d };
  const box = [-6, 6, -6, 6];
  const inBox = (p: number[]) => Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 6;
  let fTex = '', fSrc = '', fNum: (x: number) => number = () => 0, x0 = 0, y0 = q(0), m = q(0), fpTex = '', mStep = '';
  const normal = d === 4;
  for (let tries = 0; tries < 400; tries++) {
    if (d === 3) {
      if (r.bool()) {
        const c = r.int(-3, 3), u = r.pick([1, 4]);
        x0 = u - c; y0 = q(Math.sqrt(u)); m = q(1, 2 * Math.sqrt(u));
        const inner = c === 0 ? 'x' : `x ${c > 0 ? '+' : '-'} ${Math.abs(c)}`;
        fTex = `\\sqrt{${inner}}`; fSrc = `sqrt(${inner})`; fNum = x => Math.sqrt(x + c);
        fpTex = `f'(x) = \\frac{1}{2\\sqrt{${inner}}}`; mStep = `f'(${x0}) = \\frac{1}{2\\sqrt{${u}}} = ${m.tex()}`;
      } else {
        const k = r.pick([2, 4, -2, -4]); x0 = r.pick([1, 2, -1, -2].filter(v => k % v === 0));
        y0 = q(k, x0); m = q(-k, x0 * x0);
        fTex = `\\frac{${k}}{x}`; fSrc = `${k} / x`; fNum = x => k / x;
        fpTex = `f'(x) = -\\frac{${k}}{x^{2}}`.replace('--', ''); mStep = `f'(${x0}) = ${q(-k).tex()} \\cdot \\frac{1}{${par(x0)}^{2}} = ${m.tex()}`;
      }
    } else {
      const f: Poly = d === 1 || (d === 4 && r.bool())
        ? trim([q(r.int(-3, 3)), q(r.int(-3, 3)), r.pick([q(1), q(-1)])])
        : trim([q(r.int(-2, 2)), q(r.int(-3, 3)), q(r.int(-1, 1)), r.pick([q(1), q(-1)])]);
      x0 = r.int(-2, 2);
      y0 = evalQ(f, q(x0)); m = evalQ(der(f), q(x0));
      fTex = pTex(f); fSrc = pSrc(f); fNum = x => evalN(f, x);
      fpTex = `f'(x) = ${pTex(der(f))}`; mStep = `f'(${x0}) = ${m.tex()}`;
    }
    const slope = normal ? (m.isZero() ? null : q(-1).div(m)) : m;
    if (!slope) continue;
    // Segundo punto en la cuadrícula: avanzar el denominador de la pendiente en x.
    const dx = Number(slope.d), dy = Number(slope.n);
    const P2 = [x0 + dx, y0.toNumber() + dy];
    if (!y0.isInt() || !inBox([x0, y0.toNumber()]) || !(inBox(P2) || inBox([x0 - dx, y0.toNumber() - dy])) || Math.abs(slope.toNumber()) > 5) continue;
    if (normal && m.isZero()) continue;
    break;
  }
  const slope = normal ? q(-1).div(m) : m;
  const y0n = y0.toNumber();
  // Recta y − y0 = s(x − x0) → s·x − y = s·x0 − y0 (en enteros: n·x − d·y = n·x0 − d·y0).
  const n = Number(slope.n), dd = Number(slope.d);
  const abc = [n, -dd, n * x0 - dd * y0n];
  const what = normal ? 'la recta normal' : 'la recta tangente';
  const target: GraphTarget = { t: 'line', names: ['P', 'Q'], abc, what };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap: 1, targets: [target], given: [`f(x) = ${fSrc}`, `T = (${x0}, ${y0n})`], label: normal ? 'Recta normal' : 'Recta tangente' };
  const lineTex = `y = ${comb([[slope, 'x'], [y0.sub(slope.mul(q(x0))), '']])}`;
  const second = [x0 + dd, y0n + n];
  const sItem = (A: number, B: number, C: number): PlotItem[] => {
    // recorte simple a la ventana
    const pts: number[][] = [];
    for (const x of [box[0], box[1]]) { const y = (C - A * x) / B; if (y >= box[2] && y <= box[3]) pts.push([x, y]); }
    for (const y of [box[2], box[3]]) { const x = (C - B * y) / A; if (A && x >= box[0] && x <= box[1]) pts.push([x, y]); }
    pts.sort((a, b) => a[0] - b[0]);
    return pts.length >= 2 ? [{ t: 'path', pts: [pts[0], pts[pts.length - 1]], mark: true, label: normal ? 'normal' : 'tangente', src: `${comb([[A, 'x'], [B, 'y']]).replace(/[{}]/g, '')} = ${C}` }] : [];
  };
  return {
    ...base,
    prompt: `Traza ${what} a la gráfica de $f(x) = ${fTex}$ en el punto $T$ de abscisa $x = ${x0}$: coloca $P$ y $Q$ en dos puntos de la recta.`,
    answer, answerTex: lineTex,
    hints: [
      'La pendiente de la tangente en $x_0$ es $f\'(x_0)$; la recta pasa por $T = (x_0, f(x_0))$.',
      normal ? 'La normal es perpendicular a la tangente: su pendiente es $-\\frac{1}{f\'(x_0)}$.' : 'Desde $T$, avanza según la pendiente (el denominador en $x$ y el numerador en $y$) para obtener otro punto.',
    ],
    steps: [
      { text: 'Punto de tangencia:', math: `T = ${ptTex(x0, y0)},\\qquad f(${x0}) = ${y0.tex()}` },
      { text: 'Derivada y pendiente de la tangente:', math: `${fpTex},\\qquad m = ${mStep}` },
      ...(normal ? [{ text: 'La normal es perpendicular a la tangente:', math: `m_N = -\\frac{1}{m} = ${slope.tex()}` }] : []),
      { text: `Recta por $T$ con pendiente $${slope.tex()}$; desde $T$ avanzamos $${dd}$ en $x$ y $${n}$ en $y$:`, math: `${shiftTex('y', y0n)} = ${slope.tex()}\\left(${shiftTex('x', x0)}\\right) \\;\\Rightarrow\\; ${lineTex},\\qquad ${pt(...second)}` },
      { text: 'Gráfica:', plot: plot(box, [...fnPath(fNum, box, { dash: true, label: 'f', src: `f(x) = ${fSrc}` }), ...sItem(abc[0], abc[1], abc[2]), { t: 'pt', p: [x0, y0n], label: 'T' }], `${normal ? 'Normal' : 'Tangente'} a f en T.`) },
    ],
  };
}

// ——— Extremos e inflexión ———

export const calcExtremaGraph: Generator = {
  id: 'cg-ext', topic: 'applications', title: 'Marca los extremos en la gráfica',
  description: 'Colocar en la gráfica los máximos y mínimos locales (y el punto de inflexión) de un polinomio: puntos críticos con f′ = 0, criterio de la segunda derivada y valores de f.',
  generate(r, t, seed) { return buildExtrema(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildExtrema(r, 1, seed); },
};

function buildExtrema(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-ext', seed, difficulty: d };
  const box = [-6, 6, -7, 7];
  let f: Poly = [], crit: number[] = [], a = q(1), infl: Q | null = null;
  for (let tries = 0; tries < 600; tries++) {
    if (d === 1) {
      a = r.pick([q(1), q(-1), q(1, 2), q(-1, 2), q(2), q(-2)]);
      const h = r.int(-3, 3), k = r.int(-4, 4);
      f = trim([a.mul(q(h * h)).add(q(k)), a.mul(q(-2 * h)), a]);
      crit = [h];
    } else if (d === 2 || d === 3) {
      a = r.pick([q(1, 2), q(-1, 2), q(1, 4), q(-1, 4), q(1), q(-1), q(1, 6), q(-1, 6), q(1, 3), q(-1, 3)]);
      const [p, s] = r.sample([-3, -2, -1, 0, 1, 2, 3], 2).sort((x, y) => x - y);
      if (d === 3 && (p + s) % 2 !== 0 && r.bool(0.5)) continue;
      f = integ(fromRoots(a.mul(q(3)), [p, s]), q(r.int(-3, 3)));
      crit = [p, s];
      infl = q(p + s, 2);
    } else {
      a = r.pick([q(1, 4), q(-1, 4), q(1, 8), q(-1, 8), q(1, 2), q(-1, 2), q(1, 12), q(-1, 12)]);
      if (tries < 300) {
        crit = r.sample([-3, -2, -1, 0, 1, 2, 3], 3).sort((x, y) => x - y);
        f = integ(fromRoots(a.mul(q(4)), crit), q(r.int(-3, 3)));
      } else {
        // Simétrica respecto de x = c: f = a((x − c)⁴ − 2s²(x − c)²) + e (siempre cae en la cuadrícula).
        const c = r.int(-2, 2), s0 = r.pick([1, 2]);
        a = s0 === 2 ? r.pick([q(1, 4), q(-1, 4)]) : r.pick([q(1, 2), q(-1, 2), q(1), q(-1), q(2), q(-2)]);
        crit = [c - s0, c, c + s0];
        f = integ(fromRoots(a.mul(q(4)), crit), q(0));
        f = trim([f[0].sub(evalQ(f, q(c))).add(q(r.int(-2, 2))), ...f.slice(1)]);
      }
    }
    const pts = [...crit.map(c => [q(c), evalQ(f, q(c))]), ...(d === 3 && infl ? [[infl, evalQ(f, infl)]] : [])];
    if (pts.every(([x, y]) => onGrid(x, 0.5) && onGrid(y, 0.5) && Math.abs(y.toNumber()) <= 6) && (d === 1 || d === 4 || new Set(pts.map(([, y]) => y.toString())).size === pts.length)) break;
  }
  const fp = der(f), fpp = der(fp);
  const vals = crit.map(c => evalQ(f, q(c)));
  const kinds = crit.map(c => (evalQ(fpp, q(c)).sign() < 0 ? 'max' : 'min'));
  const targets: GraphTarget[] = [];
  const ptsAll: { name: string; x: Q; y: Q; what: string }[] = [];
  if (d === 1) ptsAll.push({ name: 'V', x: q(crit[0]), y: vals[0], what: `el vértice (${kinds[0] === 'max' ? 'el máximo' : 'el mínimo'} de f)` });
  else if (d === 2 || d === 3) {
    crit.forEach((c, i) => ptsAll.push({ name: kinds[i] === 'max' ? 'A' : 'B', x: q(c), y: vals[i], what: kinds[i] === 'max' ? 'el máximo local' : 'el mínimo local' }));
    if (d === 3) ptsAll.push({ name: 'I', x: infl!, y: evalQ(f, infl!), what: 'el punto de inflexión' });
    ptsAll.sort((u, v) => u.name.localeCompare(v.name));
  } else {
    const lone = kinds[1]; // el del medio es distinto a los de los extremos
    ptsAll.push({ name: 'A', x: q(crit[1]), y: vals[1], what: lone === 'max' ? 'el máximo local' : 'el mínimo local' });
    ptsAll.push({ name: 'B', x: q(crit[0]), y: vals[0], what: `el ${kinds[0] === 'max' ? 'máximo' : 'mínimo'} de la izquierda` });
    ptsAll.push({ name: 'C', x: q(crit[2]), y: vals[2], what: `el ${kinds[2] === 'max' ? 'máximo' : 'mínimo'} de la derecha` });
  }
  for (const p of ptsAll) targets.push({ t: 'point', names: [p.name], p: [p.x.toNumber(), p.y.toNumber()], what: p.what });
  const snap = snapOf(ptsAll.flatMap(p => [p.x, p.y]));
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap, targets, given: [`f(x) = ${pSrc(f)}`], label: 'Puntos en la gráfica' };
  const role = ptsAll.map(p => `$${sub(p.name)}$ en ${p.what}`);
  const list = role.length === 1 ? role[0] : `${role.slice(0, -1).join(', ')} y ${role[role.length - 1]}`;
  const critTex = crit.map(c => `x = ${c}`).join(',\\quad ');
  const fpFactored = d === 1 ? pTex(fp) : `${a.mul(q(d === 4 ? 4 : 3)).tex().replace(/^1$/, '').replace(/^-1$/, '-')}${crit.map(c => (c === 0 ? 'x' : `\\left(x ${c > 0 ? '-' : '+'} ${Math.abs(c)}\\right)`)).join('')}`;
  const testTex = crit.map((c, i) => `f''(${c}) = ${evalQ(fpp, q(c)).tex()} ${kinds[i] === 'max' ? '< 0 \\Rightarrow \\text{máximo}' : '> 0 \\Rightarrow \\text{mínimo}'}`).join(' \\\\ ');
  return {
    ...base,
    prompt: `En la gráfica de $f(x) = ${pTex(f)}$, coloca ${list}.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    answer, answerTex: ptsAll.map(p => `${sub(p.name)} = ${ptTex(p.x, p.y)}`).join(',\\quad '),
    hints: [
      'Los extremos locales están donde $f\'(x) = 0$: deriva, iguala a cero y resuelve.',
      d === 3 ? 'El punto de inflexión está donde $f\'\'(x) = 0$ (cambia la concavidad).' : 'Con la segunda derivada: si $f\'\'(x_0) < 0$ hay un máximo; si $f\'\'(x_0) > 0$, un mínimo. La altura es $f(x_0)$.',
    ],
    steps: [
      { text: 'Derivada (factorizada) e igualada a cero:', math: `\\begin{aligned} f'(x) &= ${pTex(fp)}${d === 1 ? '' : ` \\\\ &= ${fpFactored}`} \\\\ f'(x) = 0 \\;&\\Rightarrow\\; ${critTex} \\end{aligned}` },
      { text: 'Criterio de la segunda derivada:', math: `\\begin{gathered} f''(x) = ${pTex(fpp)} \\\\ ${testTex} \\end{gathered}` },
      ...(d === 3 ? [{ text: 'Inflexión: $f\'\'(x) = 0$:', math: `${pTex(fpp)} = 0 \\;\\Rightarrow\\; x = ${infl!.tex()}` }] : []),
      { text: 'Alturas (se evalúa $f$):', math: ptsAll.map(p => `${sub(p.name)} = ${ptTex(p.x, p.y)}`).join(',\\quad ') },
      { text: 'Gráfica:', plot: plot(box, [...fnPath(x => evalN(f, x), box, { mark: true, label: 'f', src: `f(x) = ${pSrc(f)}` }), ...ptsAll.map((p): PlotItem => ({ t: 'pt', p: [p.x.toNumber(), p.y.toNumber()], label: p.name }))], 'Extremos de f.') },
    ],
  };
}

// ——— Esbozar f a partir de f′ (antiderivada con una condición inicial) ———

export const calcAntiSketch: Generator = {
  id: 'cg-anti', topic: 'integrals', title: 'Esboza f a partir de f′',
  description: 'Esbozar la gráfica de f conociendo la de su derivada y un punto: antiderivada término a término, constante de integración con la condición f(x₀) = y₀ y alturas de f en varias abscisas.',
  generate(r, t, seed) { return buildAnti(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildAnti(r, 1, seed); },
};

function buildAnti(r: Rng, d: Difficulty, seed: number): Exercise {
  if (d === 4) return buildAntiPieces(r, seed);
  const base: Base = { type: 'cg-anti', seed, difficulty: d };
  const xs = [-2, -1, 0, 1, 2];
  let fp: Poly = [], f: Poly = [], x0 = 0, y0 = 0, shown = '';
  for (let tries = 0; tries < 4000; tries++) {
    if (d === 1) {
      fp = trim([q(r.int(-2, 2)), r.pick([q(1), q(-1), q(2), q(-2)])]);
      shown = pTex(fp);
    } else {
      const [p, s] = r.sample([-2, -1, 0, 1, 2], 2);
      fp = fromRoots(r.pick([q(1), q(-1), q(1, 2), q(-1, 2), q(3, 2), q(-3, 2)]), [p, s]);
      shown = pTex(fp);
    }
    // Se elige f(0) y de ahí sale y₀ = f(x₀), que debe caer en la cuadrícula.
    x0 = d <= 2 ? 0 : r.pick([-3, 3]);
    f = integ(fp, q(r.int(-3, 3)));
    const yq = evalQ(f, q(x0));
    y0 = yq.toNumber();
    const ys = xs.map(x => evalQ(f, q(x)));
    const ok = ys.every(y => onGrid(y, 0.5) && Math.abs(y.toNumber()) <= 6) && new Set(ys.map(String)).size >= 3 && yq.isInt() && Math.abs(y0) <= 6;
    if (ok) break;
  }
  const ys = xs.map(x => evalQ(f, q(x)));
  const snap = snapOf(ys);
  const names = xs.map((_, i) => `P_${i + 1}`);
  const box = [-5, 5, -7, 7];
  const target: GraphTarget = { t: 'values', names, xs, ys: ys.map(y => y.toNumber()), tol: 0, what: 'la gráfica de f' };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap, targets: [target], given: [`g(x) = ${pSrc(fp)}`, `T = (${x0}, ${y0})`], givenLabels: ['f′', ''], label: 'Gráfica de f' };
  const F0 = integ(fp, q(0));
  const C = f[0];
  const table = xs.map((x, i) => `f(${x}) = ${ys[i].tex()}`).join(',\\quad ');
  const pFull = (p: Poly) => pTex(p);
  return {
    ...base,
    prompt: `La curva en gris es la gráfica de la derivada, $f'(x) = ${shown}$. Esboza $f$ sabiendo que $f(${x0}) = ${y0}$ (el punto $T$): sube o baja cada punto $P_1, \\ldots, P_5$ (en $x = -2, -1, 0, 1, 2$) hasta la altura $f(x)$.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    answer, answerTex: `\\begin{gathered} f(x) = ${pFull(f)} \\\\ ${table} \\end{gathered}`,
    hints: [
      'f es una antiderivada de f′: integra término a término, $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1}$, y suma una constante $C$.',
      `Halla $C$ sustituyendo $x = ${x0}$: $f(${x0}) = ${y0}$. Después evalúa $f$ en cada abscisa.`,
    ],
    steps: [
      { text: 'Antiderivada (más una constante):', math: `f(x) = \\int f'(x)\\,dx = ${pTex(F0)} + C` },
      { text: `Con la condición $f(${x0}) = ${y0}$:`, math: `${evalQ(F0, q(x0)).tex()} + C = ${y0} \\;\\Rightarrow\\; C = ${C.tex()} \\;\\Rightarrow\\; f(x) = ${pFull(f)}` },
      { text: 'Alturas en las abscisas de los puntos:', math: table },
      { text: 'Gráfica: $f\'$ punteada y $f$ resaltada. Donde $f\' > 0$, $f$ sube; donde $f\'$ cruza el eje $x$, $f$ tiene un máximo o un mínimo.', plot: plot(box, [...fnPath(x => evalN(fp, x), box, { dash: true, label: 'f′', src: `g(x) = ${pSrc(fp)}` }), ...fnPath(x => evalN(f, x), box, { mark: true, label: 'f', src: `f(x) = ${pSrc(f)}` }), { t: 'pt', p: [x0, y0], label: 'T' }, ...xs.map((x, i): PlotItem => ({ t: 'pt', p: [x, ys[i].toNumber()], label: `P${'₁₂₃₄₅'[i]}` }))], 'Gráfica de f′ y de f.') },
    ],
  };
}

/**
 * Difícil: f′ formada por segmentos entre puntos de abscisa entera (solo su gráfica, como en los exámenes). f se
 * reconstruye con áreas con signo: f(b) = f(a) + ∫ₐᵇ f′, trapecios y triángulos de base 1 (alturas en ½ℤ).
 */
function buildAntiPieces(r: Rng, seed: number): Exercise {
  const base: Base = { type: 'cg-anti', seed, difficulty: 4 };
  const K = [-3, -2, -1, 0, 1, 2, 3];
  const xs = [-2, -1, 0, 1, 2];
  let v: number[] = [], x0 = 3, y0 = 0, fk = new Map<number, Q>();
  for (let tries = 0; tries < 4000; tries++) {
    v = [r.int(-3, 3)];
    for (let i = 1; i < K.length; i++) v.push(Math.max(-3, Math.min(3, v[i - 1] + r.pick([-2, -1, -1, 0, 1, 1, 2]))));
    x0 = r.pick([-3, 3]); y0 = r.int(-3, 3);
    // Valores en los enteros: acumulando las áreas desde x₀.
    fk = new Map([[x0, q(y0)]]);
    const area = (k: number) => q(v[k + 3] + v[k + 4], 2); // ∫ de k a k+1
    if (x0 === -3) for (let k = -3; k < 3; k++) fk.set(k + 1, fk.get(k)!.add(area(k)));
    else for (let k = 2; k >= -3; k--) fk.set(k, fk.get(k + 1)!.sub(area(k)));
    const ys = xs.map(x => fk.get(x)!);
    const signs = new Set(v.map(Math.sign));
    if (ys.every(y => Math.abs(y.toNumber()) <= 6) && new Set(ys.map(String)).size >= 4 && signs.has(1) && signs.has(-1) && new Set(v).size >= 4) break;
  }
  const ys = xs.map(x => fk.get(x)!);
  const snap = snapOf(ys);
  const names = xs.map((_, i) => `P_${i + 1}`);
  const box = [-5, 5, -7, 7];
  const poly = `Polyline(${K.map((k, i) => `(${k}, ${v[i]})`).join(', ')})`;
  const target: GraphTarget = { t: 'values', names, xs, ys: ys.map(y => y.toNumber()), tol: 0, what: 'la gráfica de f' };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap, targets: [target], given: [`g = ${poly}`, `T = (${x0}, ${y0})`], givenLabels: ['f′', ''], label: 'Gráfica de f' };
  // f exacta entre enteros (cuadrática por tramos), para la gráfica de la solución.
  const fAt = (x: number) => {
    const k = Math.max(-3, Math.min(2, Math.floor(x))), t = x - k, a0 = v[k + 3], a1 = v[k + 4];
    return fk.get(k)!.toNumber() + a0 * t + ((a1 - a0) * t * t) / 2;
  };
  const order = x0 === -3 ? [-3, -2, -1, 0, 1, 2] : [2, 1, 0, -1, -2, -3];
  const areaTex = order.map(k => `\\int_{${k}}^{${k + 1}} f' = \\frac{${par(v[k + 3])} + ${par(v[k + 4])}}{2} = ${q(v[k + 3] + v[k + 4], 2).tex()}`).join(' \\\\ ');
  const table = xs.map((x, i) => `f(${x}) = ${ys[i].tex()}`).join(',\\quad ');
  return {
    ...base,
    prompt: `La gráfica en gris, formada por segmentos, es la de la derivada $f'$. Sabiendo que $f(${x0}) = ${y0}$ (el punto $T$), esboza $f$: sube o baja cada punto $P_1, \\ldots, P_5$ (en $x = -2, -1, 0, 1, 2$) hasta la altura $f(x)$.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    answer, answerTex: table,
    hints: [
      'Por el teorema fundamental, $f(b) = f(a) + \\int_a^b f\'(x)\\,dx$: lo que sube o baja f entre dos abscisas es el área con signo bajo f′.',
      'Entre dos enteros consecutivos la región es un trapecio (o dos triángulos si f′ cruza el eje): su área con signo es el promedio de las alturas en los extremos. Avanza paso a paso desde $T$.',
    ],
    steps: [
      { text: 'Área con signo bajo $f\'$ en cada intervalo de longitud 1 (promedio de las alturas en los extremos):', math: `\\begin{gathered} ${areaTex} \\end{gathered}` },
      { text: `Desde $f(${x0}) = ${y0}$ se acumulan las áreas${x0 === 3 ? ' (hacia la izquierda se restan)' : ''}:`, math: table },
      { text: 'Gráfica: $f\'$ punteada y $f$ resaltada. Entre dos enteros $f$ es un arco de parábola; donde $f\'$ cruza el eje, $f$ tiene un máximo o un mínimo.', plot: plot(box, [{ t: 'path', pts: K.map((k, i) => [k, v[i]]), dash: true, label: 'f′', src: `g = ${poly}` }, ...fnPath(fAt, [-3, 3, box[2], box[3]], { mark: true, label: 'f' }), { t: 'pt', p: [x0, y0], label: 'T' }, ...xs.map((x, i): PlotItem => ({ t: 'pt', p: [x, ys[i].toNumber()], label: `P${'₁₂₃₄₅'[i]}` }))], 'Gráfica de f′ (segmentos) y de f.') },
    ],
  };
}

// ——— Dibujar una suma de Riemann ———

type Rule = 'left' | 'right' | 'mid';
const RULE: Record<Rule, { name: string; xi: string }> = {
  left: { name: 'extremos izquierdos', xi: 'x_i = a + (i - 1)\\,\\Delta x' },
  right: { name: 'extremos derechos', xi: 'x_i = a + i\\,\\Delta x' },
  mid: { name: 'puntos medios', xi: 'x_i = a + \\left(i - \\tfrac{1}{2}\\right)\\Delta x' },
};

export const calcRiemannGraph: Generator = {
  id: 'cg-riem', topic: 'integrals', title: 'Dibuja la suma de Riemann',
  description: 'Dibujar los rectángulos de una suma de Riemann (extremos izquierdos, derechos o puntos medios) colocando la altura de cada uno, y calcular la suma; con Δx entero o de media unidad y alturas negativas en el nivel difícil.',
  generate(r, t, seed) { return buildRiem(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildRiem(r, 1, seed); },
};

function buildRiem(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-riem', seed, difficulty: d };
  let f: Poly = [], a = 0, n = 4, dx = q(1), rule: Rule = 'left', xs: Q[] = [], ys: Q[] = [];
  for (let tries = 0; tries < 4000; tries++) {
    if (d === 1) {
      f = trim([q(r.int(1, 4)), r.pick([q(1), q(-1), q(1, 2), q(-1, 2)])]);
      rule = r.pick(['left', 'right'] as Rule[]); n = 4; dx = q(1); a = r.int(-2, 0);
    } else if (d === 2) {
      f = trim([q(r.int(0, 4)), q(r.int(-2, 2)), r.pick([q(1, 2), q(-1, 2), q(1, 4), q(-1, 4)])]);
      rule = r.pick(['left', 'right'] as Rule[]); n = r.pick([4, 5]); dx = q(1); a = r.int(-3, 0);
    } else if (d === 3) {
      // En puntos medios (x = k + 1/2) las alturas caen en la cuadrícula de 0,5 con x² por ±2 o con f lineal.
      f = r.bool() ? trim([q(r.int(0, 6)), q(r.int(-2, 2)), r.pick([q(2), q(-2)])]) : trim([q(r.int(1, 4)), r.pick([q(1), q(-1), q(2), q(-2)])]);
      rule = 'mid'; n = 4; dx = q(1); a = r.int(-3, 0);
    } else {
      f = r.bool()
        ? trim([q(r.int(-2, 2)), q(r.int(-2, 2)), r.pick([q(1), q(-1), q(2), q(-2)])])
        : trim([q(r.int(-2, 2)), q(r.int(-2, 2)), q(0), r.pick([q(1, 2), q(-1, 2)])]);
      rule = r.pick(['left', 'right', 'mid'] as Rule[]); n = r.pick([6, 8]); dx = q(1, 2); a = r.int(-2, 0);
    }
    const off = rule === 'left' ? q(0) : rule === 'right' ? q(1) : q(1, 2);
    xs = Array.from({ length: n }, (_, i) => q(a).add(q(i).add(off).mul(dx)));
    ys = xs.map(x => evalQ(f, x));
    const allPos = ys.every(y => y.sign() > 0);
    const okY = ys.every(y => onGrid(y, 0.5) && Math.abs(y.toNumber()) <= 6) && new Set(ys.map(String)).size >= 3;
    // Básico a Intermedio: alturas positivas (área bajo la curva); Difícil: con alguna negativa (suma con signo).
    if (okY && (d < 4 ? allPos : ys.some(y => y.sign() < 0) && ys.some(y => y.sign() > 0))) break;
  }
  const b = q(a).add(dx.mul(q(n)));
  const snap = rule === 'mid' || !dx.isInt() ? 0.5 : snapOf(ys);
  const names = xs.map((_, i) => `R_${i + 1}`);
  const lefts = xs.map((_, i) => q(a).add(q(i).mul(dx)));
  const bars = lefts.map(l => [l.toNumber(), l.add(dx).toNumber()]);
  const yn = ys.map(y => y.toNumber());
  const box = [a - 1, b.toNumber() + 1, Math.min(-2, Math.floor(Math.min(...yn)) - 1), Math.max(2, Math.ceil(Math.max(...yn)) + 1)];
  const target: GraphTarget = { t: 'values', names, xs: xs.map(x => x.toNumber()), ys: yn, tol: 0, what: 'los rectángulos', bars };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap, targets: [target], given: [`f(x) = ${pSrc(f)}`], label: 'Rectángulos' };
  const sum = ys.reduce((s, y) => s.add(y), q(0)).mul(dx);
  const exact = integ(f, q(0));
  const I = evalQ(exact, b).sub(evalQ(exact, q(a)));
  const xsTex = xs.map(x => x.tex()).join(',\\ ');
  const terms = ys.map(y => (y.sign() < 0 ? `\\left(${y.tex()}\\right)` : y.tex())).join(' + ');
  const R = RULE[rule];
  return {
    ...base,
    prompt: `Dibuja la suma de Riemann de $f(x) = ${pTex(f)}$ en $[${a}, ${b.tex()}]$ con $n = ${n}$ rectángulos y ${R.name}: sube o baja la altura de cada rectángulo $R_1, \\ldots, R_{${n}}$ (cada punto está en su $x_i$).${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    answer, answerTex: `\\begin{gathered} \\text{alturas: } ${ys.map(y => y.tex()).join(',\\ ')} \\\\ S_{${n}} = ${sum.tex()} \\end{gathered}`,
    hints: [
      `Ancho de cada rectángulo: $\\Delta x = \\frac{b - a}{n}$. Con ${R.name}, $${R.xi}$.`,
      `La altura del rectángulo $i$ es $f(x_i)$; ${d === 4 ? 'si es negativa, el rectángulo queda debajo del eje y resta.' : 'evalúa f en cada $x_i$.'}`,
    ],
    steps: [
      { text: 'Ancho de los rectángulos y puntos de muestra:', math: `\\Delta x = \\frac{${b.tex()} - ${par(a)}}{${n}} = ${dx.tex()},\\qquad ${R.xi}:\\ ${xsTex}` },
      { text: 'Alturas (se evalúa f en cada punto):', math: xs.map((x, i) => `${fAtTex(x)} = ${ys[i].tex()}`).join(',\\quad ') },
      { text: 'La suma de Riemann es el ancho por la suma de las alturas:', math: `S_{${n}} = ${dx.tex()}\\left(${terms}\\right) = ${sum.tex()}` },
      { text: `Comparación con la integral exacta: $\\int_{${a}}^{${b.tex()}} f(x)\\,dx = ${I.tex()}$${d === 4 ? ' (con signo: los rectángulos bajo el eje restan).' : '.'}`, plot: plot(box, [...fnPath(x => evalN(f, x), box, { mark: true, label: 'f', src: `f(x) = ${pSrc(f)}` }), ...bars.map(([l, rr], i): PlotItem => ({ t: 'path', pts: [[l, 0], [rr, 0], [rr, yn[i]], [l, yn[i]]], closed: true, fill: true })), ...xs.map((x, i): PlotItem => ({ t: 'pt', p: [x.toNumber(), yn[i]] }))], `Suma de Riemann con ${R.name}.`) },
    ],
  };
}

// Utilidades que comparten los ejercicios de leer gráficas (`graph-read.ts`).
export { q, trim, evalQ, evalN, der, integ, mul, fromRoots, pTex, pSrc, nSrc, fnPath, plot, type Poly };
