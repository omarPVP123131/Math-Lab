// Graficadora: lectura de expresiones y renglones, valores calculados, muestreo, intersecciones,
// exportación a GeoGebra, enlaces (#graficadora?…) y conversión de las gráficas de las soluciones.
import { buildScene, geogebraExecute, parseExpr, evaluate, GraphError, type Entry } from '../src/core/graph';
import { marchingSquares, sampleFunction, roots, planeInCube, clipLine, niceStep, fmt } from '../src/core/graph/sample';
import { decodeGraph, encodeGraph, graphHash, plotToLines } from '../src/domain/graph-link';
import { parseView, viewHash } from '../src/services/routes';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { checkGraph, graphSolution, graphSolvable, graphStart, handleKey, handlesText, parseHandles, snapPolar } from '../src/checking/graph';
import type { GraphAnswerSpec } from '../src/domain/types';

let failed = 0, checks = 0;
function ok(cond: unknown, name: string, detail?: unknown) {
  checks++;
  if (!cond) { failed++; console.log('FAIL', name, detail === undefined ? '' : JSON.stringify(detail)); }
}
const near = (a: unknown, b: number, tol = 1e-6) => typeof a === 'number' && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const nearV = (a: unknown, b: number[], tol = 1e-6) => Array.isArray(a) && a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= tol);
const scene = (lines: string[], dim?: 2 | 3) => buildScene(lines.map((text, i): Entry => ({ id: `e${i}`, text })), dim ? { dim } : {});

// ── Expresiones ──
const ctx = { names: new Set(['a', 'b', 'A']), fns: new Set(['f']), vars: new Set(['x']) };
const ev = (src: string, x = 2) => evaluate(parseExpr(src, ctx), { get: n => (n === 'x' ? x : n === 'a' ? 3 : n === 'b' ? -1 : n === 'A' ? [1, 2] : undefined), fn: n => (n === 'f' ? (t: number) => t * t : undefined) });
const cases: [string, number][] = [
  ['2x^2 - 3', 5], ['ax + b', 5], ['xa', 6], ['2(x + 1)', 6], ['(x)(x + 1)', 6], ['sin(pi / 2)', 1], ['sen(pi/2)', 1], ['sin x', Math.sin(2)],
  ['sin^2(x) + cos^2(x)', 1], ['sqrt(16)', 4], ['√(9)', 3], ['|x - 5|', 3], ['abs(-4)', 4], ['2^x', 4], ['2^-1', 0.5], ['-x^2', -4], ['x²', 4],
  ['e^0', 1], ['ln(e)', 1], ['log(100)', 2], ['3·x', 6], ['6 ÷ x', 3], ['f(3)', 9], ["f'(3)", 6], ["f''(1)", 2], ['2pi', 2 * Math.PI], ['π', Math.PI],
  ['x(A) + y(A)', 3], ['1/x', 0.5], ['2e', 2 * Math.E], ['1.5e2', 150], ['.5', 0.5], ['x^2^0', 2], ['cos(0)^2', 1], ['raiz(4)', 2],
];
for (const [src, want] of cases) { try { ok(near(ev(src), want, 1e-5), `expresión ${src}`, ev(src)); } catch (e) { ok(false, `expresión ${src}`, (e as Error).message); } }
ok(nearV(ev('(1, 2) + (3, 4)'), [4, 6]), 'suma de vectores');
ok(near(ev('(1, 2) * (3, 4)'), 11), 'producto punto con *');
ok(nearV(ev('2(1, -1)'), [2, -2]), 'escalar por vector');
ok(near(ev('abs((3, 4))'), 5), 'norma con abs');
for (const bad of ['2 +', '(1, 2', 'sin()', '1 2 )', '#', 'Foo(2)']) {
  let threw = false;
  try { ev(bad); } catch (e) { threw = e instanceof GraphError; }
  ok(threw, `error claro en «${bad}»`);
}

// ── Renglones y objetos ──
{
  const s = scene(['A = (1, 2)', 'B = (4, -2)', 'r: Line(A, B)', 'M = Midpoint(A, B)', 'd = Distance(A, B)', 'Segment(A, B)']);
  ok(s.errors.size === 0, 'puntos, recta y medidas sin errores', [...s.errors.values()]);
  ok(nearV(s.value('M'), [2.5, 0]) && near(s.value('d'), 5), 'punto medio y distancia');
  ok(s.objs.find(o => o.name === 'A')?.free === true && s.objs.find(o => o.name === 'M')?.free === false, 'solo los puntos con números son libres');
  ok(s.objs.find(o => o.name === 'r')?.info === 'r: y = −1.3333x + 3.3333', 'ecuación de la recta', s.objs.find(o => o.name === 'r')?.info);
}
{
  // El orden de los renglones no importa (evaluación perezosa).
  const s = scene(['m = (y(B) - y(A)) / (x(B) - x(A))', 'A = (-2, -1)', 'B = (3, 2)']);
  ok(s.errors.size === 0 && near(s.value('m'), 0.6), 'pendiente con y(B), definida antes que los puntos', [...s.errors.values()]);
}
{
  const s = scene(['(x - 2)^2 + (y - 1)^2 = 16', 'x^2/9 + y^2/4 = 1', 'x^2 - y^2 = 1', 'y^2 = 4x', 'x^2 + y^2 = -1']);
  ok(s.objs.map(o => o.info).join(' | ') === 'circunferencia de centro (2, 1) y radio 4 | elipse | hipérbola | parábola | no tiene puntos (r² < 0)', 'tipo de cónica', s.objs.map(o => o.info));
}
{
  const s = scene(['f(x) = x^3 - 3x', 'a = 1', 'Tangent(a, f)', "m = f'(a)", 'Extremum(f, -3, 3)', 'Root(f, -3, 3)']);
  ok(s.errors.size === 0, 'cálculo sin errores', [...s.errors.values()]);
  ok(near(s.value('m'), 0, 1e-6), "f'(1) = 0");
  ok(s.objs[2].info === 'y = −2', 'tangente horizontal', s.objs[2].info);
  ok(s.objs[4].info === '(-1, 2), (1, -2)', 'extremos', s.objs[4].info);
  ok(s.objs[5].info === '(-1.7321, 0), (0, 0), (1.7321, 0)', 'raíces', s.objs[5].info);
  ok(s.objs[1].kind === 'slider' && s.objs[1].slider?.min === -5 && s.objs[1].slider?.max === 5, 'deslizador por omisión');
}
{
  const s = scene(['f(x) = x^2', 'n = 4', 'LeftSum(f, 0, 2, n)', 'RectangleSum(f, 0, 2, n, 1)', 'TrapezoidalSum(f, 0, 2, n)', 'LowerSum(f, 0, 2, n)', 'UpperSum(f, 0, 2, n)', 'I = Integral(f, 0, 2)', 'J = Integral(x^2, 0, 3)', 'K = 2 Integral(f, 0, 1)']);
  ok(s.errors.size === 0, 'sumas sin errores', [...s.errors.values()]);
  ok(s.objs.slice(2, 7).map(o => o.info).join(' | ') === 'Suma = 1.75 | Suma = 3.75 | Suma = 2.75 | Suma = 1.75 | Suma = 3.75', 'sumas de Riemann', s.objs.slice(2, 7).map(o => o.info));
  ok(near(s.value('I'), 8 / 3) && near(s.value('J'), 9) && near(s.value('K'), 2 / 3), 'integrales');
  ok(s.objs[1].slider?.step === 1 && s.objs[1].slider?.min === 1, 'n es entero');
}
{
  const s = scene(['c: x^2 + y^2 = 25', 'r: y = x + 1', 'Intersect(c, r)', 'f(x) = 4 - x^2', 'g(x) = x + 2', 'Intersect(f, g)', 'k: (x - 1)^2 + y^2 = 4', 'Intersect(c, k)']);
  ok(s.objs[2].info === '(-4, -3), (3, 4)', 'recta ∩ circunferencia', s.objs[2].info);
  ok(s.objs[5].info === '(-2, 0), (1, 3)', 'función ∩ función', s.objs[5].info);
  ok(s.objs[7].info === 'No se cortan en la ventana [−10, 10].', 'circunferencias que no se cortan', s.objs[7].info);
}
{
  const s = scene(['A = (1, -2, 3)', 'B = (3, 1, 0)', 'l: Line(A, B)', 'p: 2x - y + 2z = 1', 'Q = (1, 1, 1)', 'd = Distance(Q, p)', 'e = Distance(Q, l)', 'x + y = 2', 'Plane(A, B, Q)']);
  ok(s.dim === 3 && s.errors.size === 0, 'espacio sin errores', [...s.errors.values()]);
  ok(near(s.value('d'), 2 / 3), 'distancia punto-plano');
  const w = [0, 3, -2], u = [2, 3, -3]; // Q − A y dirección
  const cr = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  ok(near(s.value('e'), Math.hypot(...cr) / Math.hypot(...u)), 'distancia punto-recta en el espacio');
  ok(s.objs[7].kind === 'plane', 'con objetos del espacio, x + y = 2 es un plano');
  ok(s.objs[8].info === '3x + 4y + 6z = 13', 'plano por tres puntos', s.objs[8].info);
  ok(s.objs[2].info === 'l: (1, -2, 3) + t(2, 3, -3)', 'recta del espacio', s.objs[2].info);
}
{
  // Superficies (ecuaciones del espacio que no son planos): cortes con planos paralelos a los coordenados.
  const s = scene(['x^2 + y^2 + z^2 = 9', 'z = sqrt(x^2 + y^2)', 'a = 2', 'x^2 + y^2 = a z']);
  ok(s.dim === 3 && s.errors.size === 0, 'superficies sin errores', [...s.errors.values()]);
  ok(s.objs[0].kind === 'surface' && s.objs[1].kind === 'surface' && s.objs[3].kind === 'surface', 'esfera, cono y paraboloide son superficies', s.objs.map(o => o.kind));
  const ds = s.draw({ dim: 3, L: 5 });
  const on = (e: string, f: (p: number[]) => number) => {
    const pts = ds.filter(d => d.t === 'path' && d.entry === e).flatMap(d => (d.t === 'path' ? d.pts : [])).filter(p => p.every(Number.isFinite));
    return pts.length > 100 && pts.every(p => Math.abs(f(p)) < 0.05);
  };
  ok(on('e0', ([x, y, z]) => Math.hypot(x, y, z) - 3), 'los cortes de la esfera están sobre ella');
  ok(on('e1', ([x, y, z]) => z - Math.hypot(x, y)), 'los cortes del cono están sobre él (solo z ≥ 0)');
  ok(on('e3', ([x, y, z]) => (x * x + y * y - 2 * z) / 10), 'superficie con deslizador: usa su valor');
}
{
  const s = scene(['a x + b', 'A = (1, 2', 'Line(A)', 'z', 'Plane((1,0,0),(2,0,0),(3,0,0))', 'Q = (2, 2)', 'Q = (0, 1)', 'q = Distance(Q, Plane((0,0,0),(1,0,0),(0,1,0)))']);
  ok(s.missing.join() === 'a,b', 'letras sin definir', s.missing);
  ok(s.errors.get('e1') === 'Falta cerrar un paréntesis.', 'paréntesis');
  ok(/se escribe así/.test(s.errors.get('e2') ?? ''), 'firma del comando');
  ok(/ecuación/.test(s.errors.get('e3') ?? ''), 'z sin ecuación');
  ok(s.errors.get('e4') === 'Los tres puntos están alineados.', 'puntos alineados');
  ok(!s.errors.has('e5') && /ya se usó/.test(s.errors.get('e6') ?? ''), 'nombre repetido: vale el primero');
  ok(/propio renglón/.test(s.errors.get('e7') ?? ''), 'comando dentro de una expresión');
}
{
  const s = scene(['(cos(t), sin(t))', 'Curve(t, t^2, t, -1, 1)', 'Curve(cos(t), sin(t), t, t, 0, 2pi)']);
  ok(s.errors.size === 0 && s.objs.map(o => o.kind).join() === 'curve,curve,curve' && s.dim === 3, 'curvas paramétricas', [...s.errors.values()]);
}
{
  // Nombres automáticos: los puntos sin nombre son A, B…; las funciones, f, g…
  const s = scene(['(1, 2)', 'x^2', 'A = (0, 0)', '(3, 3)', 'x + 1']);
  ok(s.objs.map(o => o.name).join() === 'B,f,A,C,g', 'nombres automáticos', s.objs.map(o => o.name));
}

// ── GeoGebra ──
{
  const s = scene(['f(x) = sen(x) + 2', 'a = 1', 'A = (a, f(a))', 'c: x² + y² = 9', 'Tangent(a, f)', 'Recta((0,0), (1,1))']);
  const cmds = s.geogebra();
  ok(JSON.stringify(cmds) === JSON.stringify(['f(x) = sin(x) + 2', 'a = Slider(-5, 5, 0.1)', 'SetValue(a, 1)', 'A = (a, f(a))', 'c: x^2 + y^2 = 9', 'Tangent(a, f)', 'Line((0, 0), (1, 1))']), 'comandos de GeoGebra', cmds);
  ok(geogebraExecute(['A = (1, 2)', 'f(x) = x^2']) === 'Execute({"A = (1, 2)", "f(x) = x^2"})', 'Execute para pegar de una vez');
}

// ── Muestreo ──
{
  const pts = sampleFunction(x => 1 / x, [-5, 5, -5, 5], 400);
  ok(pts.some(p => Number.isNaN(p[0])), '1/x se corta en la asíntota');
  const t = sampleFunction(x => Math.tan(x), [-5, 5, -5, 5], 400);
  ok(t.filter(p => Number.isNaN(p[0])).length >= 3, 'tan x se corta en cada asíntota');
  const c = sampleFunction(x => x ** 9, [-2, 2, -2, 2], 400);
  ok(!c.some(p => Number.isNaN(p[0])), 'una pendiente fuerte no se corta');
  const circ = marchingSquares((x, y) => x * x + y * y - 4, [-3, 3, -3, 3], 60, 60).filter(p => !Number.isNaN(p[0]));
  ok(circ.length > 40 && circ.every(([x, y]) => Math.abs(Math.hypot(x, y) - 2) < 0.05), 'marching squares sobre la circunferencia');
  const hyp = marchingSquares((x, y) => 1 / (x - y), [-3, 3, -3, 3], 60, 60);
  ok(hyp.length === 0, 'sin trazos falsos en un polo');
  ok(JSON.stringify(roots(x => x * x - 2, -3, 3).map(r => fmt(r))) === '["-1.4142","1.4142"]', 'raíces por bisección');
  ok(roots(x => 1 / x, -1, 1).length === 0, 'un salto no es raíz');
  ok(planeInCube([0, 0, 1], 0, 2).length === 4 && planeInCube([1, 1, 1], 0, 1).length === 6 && planeInCube([1, 0, 0], 5, 2).length === 0, 'plano dentro del cubo');
  ok(clipLine([0, 0], [1, 1], [-1, -1], [1, 1])?.flat().join() === '-1,-1,1,1', 'recta recortada');
  ok([niceStep(20), niceStep(3), niceStep(0.07)].join() === '2,0.2,0.005', 'pasos de la cuadrícula');
}

// ── Enlaces y direcciones ──
{
  const g = { lines: ['A = (1, 2)', 'f(x) = x² + ñ', 'c: x^2 + y^2 = 9'], dim: 2 as const, box: [-5, 5, -4, 6] };
  const back = decodeGraph(encodeGraph(g));
  ok(JSON.stringify(back) === JSON.stringify(g), 'ida y vuelta del enlace (UTF-8)', back);
  ok(decodeGraph('e=%%%&d=7&b=1,0,0,0').lines.length === 0 && decodeGraph('e=%%%&d=7').dim === undefined, 'enlace dañado: se ignora');
  ok(parseView('#graficadora')?.kind === 'grapher' && !(parseView('#graficadora') as { graph?: unknown }).graph, '#graficadora');
  const v = parseView(graphHash(g));
  ok(v?.kind === 'grapher' && JSON.stringify(v.graph) === JSON.stringify(g), '#graficadora?… con objetos', v);
  if (v) ok(viewHash(v) === graphHash(g), 'ida y vuelta de la dirección');
  ok(viewHash({ kind: 'grapher' }) === '#graficadora', 'dirección sin objetos');
}

// ── Gráficas de las soluciones → graficadora ──
{
  let plots = 0, lines = 0;
  for (const gen of GENERATORS) for (const d of [1, 2, 3, 4] as const) for (const seed of [1, 2, 3]) {
    let ex; try { ex = makeExercise(gen.id, d, seed); } catch { continue; }
    for (const p of [ex.plot, ...ex.steps.map(s => s.plot)]) {
      if (!p) continue;
      plots++;
      const link = plotToLines(p);
      lines += link.lines.length;
      const s = buildScene(link.lines.map((text, i) => ({ id: `e${i}`, text })), { dim: link.dim });
      ok(s.errors.size === 0, `gráfica de ${gen.id} d${d} s${seed} en la graficadora`, [...s.errors].map(([k, e]) => `${link.lines[+k.slice(1)]} → ${e}`));
      ok(decodeGraph(encodeGraph(link)).lines.join('\n') === link.lines.join('\n'), `enlace de ${gen.id}`);
    }
  }
  ok(plots > 200 && lines > plots * 2, 'se revisaron las gráficas', { plots, lines });
}

// ── Respuestas graficadas (checkGraph) ──
{
  const st = (spec: GraphAnswerSpec, text: string) => checkGraph(spec, text).status;
  const msg = (spec: GraphAnswerSpec, text: string) => checkGraph(spec, text).message;
  const box = [-10, 10, -10, 10];
  // Lectura de puntos: subíndices, fracciones de LaTeX, menos tipográfico, saltos de línea y comas.
  const h = parseHandles('A = (1, 2); B_1 = (-3, 0.5)\nP_{2} = \\left(\\frac{1}{2}, −4\\right), C₃ = (2/4, 1)');
  ok(nearV(h.get(handleKey('A')), [1, 2]) && nearV(h.get(handleKey('B_1')), [-3, 0.5]) && nearV(h.get(handleKey('P_2')), [0.5, -4]) && nearV(h.get(handleKey('C₃')), [0.5, 1]), 'parseHandles: variantes', [...h]);
  let threw = false; try { parseHandles('A = (1, 2, 3)'); } catch (e) { threw = e instanceof GraphError; }
  ok(threw, 'parseHandles: tres coordenadas');
  threw = false; try { parseHandles('A = 1, 2'); } catch (e) { threw = e instanceof GraphError; }
  ok(threw, 'parseHandles: sin paréntesis');
  // Recta 2x − y = 1: ambos puntos, uno (medio crédito), ninguno y puntos repetidos.
  const L: GraphAnswerSpec = { kind: 'graph', box, snap: 1, targets: [{ t: 'line', names: ['A', 'B'], abc: [2, -1, 1], what: 'la recta' }] };
  ok(st(L, 'A = (0, -1); B = (2, 3)') === 'correct', 'recta: correcta');
  ok(st(L, 'A = (1, 1); B = (-1, -3)') === 'correct', 'recta: otros dos puntos');
  ok(st(L, 'A = (0, -1); B = (2, 2)') === 'partial' && msg(L, 'A = (0, -1); B = (2, 2)').includes('pasa por A'), 'recta: medio crédito');
  ok(st(L, 'A = (0, 0); B = (1, 0)') === 'wrong', 'recta: incorrecta');
  ok(st(L, 'A = (1, 1); B = (1, 1)') === 'wrong', 'recta: puntos repetidos');
  ok(st(L, 'A = (0, -1)') === 'error' && msg(L, 'A = (0, -1)').includes('B'), 'recta: falta un punto');
  ok(st(L, '') === 'error', 'recta: vacío');
  // Circunferencia de centro (1, −2) y r² = 25.
  const C: GraphAnswerSpec = { kind: 'graph', box, snap: 1, targets: [{ t: 'circle', names: ['C', 'P'], c: [1, -2], r2: 25, what: 'la circunferencia' }] };
  ok(st(C, 'C = (1, -2); P = (4, 2)') === 'correct', 'circunferencia: correcta');
  ok(st(C, 'C = (1, -2); P = (4, 3)') === 'partial', 'circunferencia: radio mal');
  ok(st(C, 'C = (0, 0); P = (3, 4)') === 'partial', 'circunferencia: centro mal');
  ok(st(C, 'C = (0, 0); P = (1, 1)') === 'wrong', 'circunferencia: todo mal');
  // Parábola: vértice y foco.
  const Pa: GraphAnswerSpec = { kind: 'graph', box, snap: 0.5, targets: [{ t: 'parabola', names: ['V', 'F'], v: [-3, -4], f: [-1.5, -4], what: 'la parábola' }] };
  ok(st(Pa, 'V = (-3, -4); F = (-1.5, -4)') === 'correct', 'parábola: correcta');
  ok(st(Pa, 'V = (-3, -4); F = (-3, -2.5)') === 'partial', 'parábola: foco mal');
  ok(st(Pa, 'F = (-1.5, -4); V = (0, 0)') === 'partial', 'parábola: vértice mal (y orden libre)');
  // Alturas en abscisas fijas.
  const V: GraphAnswerSpec = { kind: 'graph', box, snap: 0.5, targets: [{ t: 'values', names: ['P_1', 'P_2', 'P_3'], xs: [-1, 0, 1], ys: [2, 0, -1.5], tol: 0, what: 'la gráfica de f′' }] };
  ok(st(V, 'P_1 = (-1, 2); P_2 = (0, 0); P_3 = (1, -1.5)') === 'correct', 'alturas: correctas');
  ok(st(V, 'P_1 = (-1, 2); P_2 = (0, 1); P_3 = (1, -1.5)') === 'partial' && msg(V, 'P_1 = (-1, 2); P_2 = (0, 1); P_3 = (1, -1.5)').includes('x = 0'), 'alturas: una mal');
  ok(st(V, 'P_1 = (-1, 0); P_2 = (0, 1); P_3 = (1, 0)') === 'wrong', 'alturas: todas mal');
  ok(st(V, 'P_1 = (-2, 2); P_2 = (0, 0); P_3 = (1, -1.5)') === 'error', 'alturas: abscisa movida');
  // Varios puntos sueltos.
  const Pt: GraphAnswerSpec = { kind: 'graph', box, snap: 1, targets: [{ t: 'point', names: ['A'], p: [1, 1], what: 'el máximo' }, { t: 'point', names: ['B'], p: [3, 0], what: 'el mínimo' }] };
  ok(st(Pt, 'B = (3, 0); A = (1, 1)') === 'correct', 'puntos: correctos');
  ok(st(Pt, 'A = (1, 1); B = (3, 1)') === 'partial', 'puntos: uno mal');
  // La solución oficial y la posición inicial, en todos los generadores con respuesta graficada.
  let graphed = 0;
  for (const g of GENERATORS) for (const d of [1, 2, 3, 4] as const) for (let seed = 1; seed <= 15; seed++) {
    const ex = makeExercise(g.id, d, seed);
    if (ex.answer.kind !== 'graph') break;
    graphed++;
    const sol = graphSolution(ex.answer);
    ok(sol && graphSolvable(ex.answer) && st(ex.answer, handlesText(sol)) === 'correct', `solución graficada ${g.id}/${d}/${seed}`);
    ok(st(ex.answer, handlesText(graphStart(ex.answer))) !== 'correct', `inicio no resuelto ${g.id}/${d}/${seed}`);
  }
  ok(graphed >= 6 * 4 * 15, 'se revisaron los tipos graficados', graphed);
}

// ── Leer gráficas (0.44.0): oráculo numérico con la curva dibujada en el enunciado ──
{
  const realOf = (tex: string) => Number(Function(`return ${tex.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/(\d)\\pi/g, '$1*Math.PI').replace(/\\pi/g, 'Math.PI').replace(/\\,|\\ /g, '')}`)());
  const curveAt = (paths: number[][][], x: number) => {
    for (const pts of paths) for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      if (x >= x0 - 1e-12 && x <= x1 + 1e-12 && x1 > x0) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return NaN;
  };
  const integrate = (paths: number[][][], a: number, b: number, abs: boolean) => {
    const n = 40000, h = (b - a) / n; let s = 0;
    for (let i = 0; i < n; i++) { const y = curveAt(paths, a + (i + 0.5) * h); s += (abs ? Math.abs(y) : y) * h; }
    return s;
  };
  for (const d of [1, 2, 3, 4] as const) for (let seed = 1; seed <= 25; seed++) {
    const ex = makeExercise('cg-int', d, seed);
    const paths = (ex.plot?.items ?? []).flatMap(it => (it.t === 'path' ? [it.pts] : []));
    const lim = ex.answerTex.match(/\\int_\{(-?\d+)\}\^\{(-?\d+)\}/) ?? ex.prompt.match(/\\int_\{(-?\d+)\}\^\{(-?\d+)\}/);
    if (ex.answer.kind === 'number') {
      const [a, b] = [Number(lim![1]), Number(lim![2])];
      ok(near(integrate(paths, a, b, false), ex.answer.value.toNumber(), 2e-3), `cg-int/${d}/${seed}: integral con la curva dibujada`);
    } else if (ex.answer.kind === 'proof') {
      const P = Object.fromEntries(ex.answer.parts.map(p => [p.key, realOf(p.answerTex)]));
      // Con arcos, la poligonal del semicírculo (61 puntos) se queda un poco corta: tolerancia mayor.
      const tol = d === 4 ? 2e-2 : 2e-3;
      ok(near(integrate(paths, -4, 4, false), P.int, tol), `cg-int/${d}/${seed}: integral con la curva dibujada`, [P.int, integrate(paths, -4, 4, false)]);
      ok(near(integrate(paths, -4, 4, true), P.area, tol), `cg-int/${d}/${seed}: área total con la curva dibujada`, [P.area, integrate(paths, -4, 4, true)]);
    }
    ok(ex.steps.some(st => st.plot?.items.some(it => it.t === 'path' && it.fill)), `cg-int/${d}/${seed}: la solución sombrea las regiones`);
  }
  // cg-sign: el signo de la f′ dibujada coincide con el crecimiento pedido, y sus ceros con los puntos críticos.
  for (const d of [1, 2, 3, 4] as const) for (let seed = 1; seed <= 25; seed++) {
    const ex = makeExercise('cg-sign', d, seed);
    if (ex.answer.kind !== 'proof') { ok(false, `cg-sign/${d}/${seed}: por partes`); continue; }
    const paths = (ex.plot?.items ?? []).flatMap(it => (it.t === 'path' ? [it.pts] : []));
    const inc = ex.answer.parts.find(p => p.key === 'inc')!;
    const target = inc.spec.kind === 'interval' ? inc.spec.target : [];
    const lo = d === 4 ? -3.95 : -4.45, hi = -lo;
    let agree = true;
    for (let x = lo; x <= hi; x += 0.05) {
      const y = curveAt(paths, x);
      if (!Number.isFinite(y) || Math.abs(y) < 1e-3) continue;
      const inside = target.some(iv => (iv.lo === null || x > iv.lo.toNumber()) && (iv.hi === null || x < iv.hi.toNumber()));
      if (inside !== y > 0) { agree = false; break; }
    }
    ok(agree, `cg-sign/${d}/${seed}: crecimiento = donde la f′ dibujada es positiva`);
  }
}

// ── Plano complejo (0.45.0): cuadrícula polar, conjunto de puntos y oráculo con aritmética compleja ──
{
  const st = (spec: GraphAnswerSpec, text: string) => checkGraph(spec, text).status;
  // Coordenadas polares al escribir: (r; θ°), (r; π/3); «(1; 2)» sigue siendo cartesiano.
  ok(nearV(parseHandles('A = (2; 30°)').get('A'), [Math.sqrt(3), 1]), 'polar en grados');
  ok(nearV(parseHandles('A = (2; pi/2)').get('A'), [0, 2]), 'polar en radianes con pi');
  ok(nearV(parseHandles('A = (2; π)').get('A'), [-2, 0]), 'polar con π');
  ok(nearV(parseHandles('A = (1; 2)').get('A'), [1, 2]), 'punto y coma sin ángulo: cartesiano');
  ok(nearV(snapPolar([1.1, 1.9], { dr: 1, deg: 15 }), [1, Math.sqrt(3)]), 'ajuste a la cuadrícula polar');
  ok(nearV(snapPolar([0.2, -0.1], { dr: 1, deg: 15 }), [0, 0]), 'ajuste polar al origen');
  const roots3 = [0, 120, 240].map(t => [2 * Math.cos((t * Math.PI) / 180), 2 * Math.sin((t * Math.PI) / 180)]);
  const R3: GraphAnswerSpec = { kind: 'graph', box: [-3.5, 3.5, -3.5, 3.5], snap: 1, polar: { dr: 1, deg: 15 }, targets: [{ t: 'pointset', names: ['Z_0', 'Z_1', 'Z_2'], ps: roots3, what: 'las 3 raíces', polygon: true }] };
  ok(st(R3, 'Z_0 = (2; 240°); Z_1 = (2; 0°); Z_2 = (2; 120°)') === 'correct', 'raíces: en cualquier orden');
  ok(st(R3, 'Z_0 = (2; 240°); Z_1 = (2; 0°); Z_2 = (2; 0°)') === 'partial', 'raíces: una repetida');
  ok(st(R3, 'Z_0 = (1; 240°); Z_1 = (1; 0°); Z_2 = (1; 120°)') === 'wrong', 'raíces: radio mal');
  ok(st(R3, handlesText(new Map([['Z_0', roots3[1]], ['Z_1', roots3[2]], ['Z_2', roots3[0]]]), R3)) === 'correct', 'raíces: el texto del lienzo se vuelve a leer');
  ok(/°/.test(handlesText(new Map([['Z_0', roots3[1]]]), R3)), 'el lienzo escribe en polares lo que no es exacto');
  ok(!graphSolvable({ ...R3, targets: [{ t: 'pointset', names: ['Z_0'], ps: [[Math.cos(0.3), Math.sin(0.3)]], what: '' }] }), 'fuera de la cuadrícula polar: no resoluble');
  const start = graphStart(R3);
  ok([...start.values()].every(p => Math.abs(Math.hypot(p[0], p[1]) - 3) < 1e-9) && new Set([...start.values()].map(p => p.map(v => v.toFixed(6)).join())).size === 3, 'inicio polar: en otra circunferencia y sin encimarse', [...start.values()]);

  // Oráculo: números complejos con Math, leídos del LaTeX («2\sqrt{3} - i», «\frac{1}{2} + \frac{\sqrt{3}}{2}i»).
  type C = [number, number];
  const texC = (tex: string): C => {
    const js = tex.replace(/\\left|\\right/g, '').replace(/\\sqrt\{(\d+)\}/g, 'Math.sqrt[$1]').replace(/\\dfrac|\\frac/g, '\\frac').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
      .replace(/Math\.sqrt\[(\d+)\]/g, 'Math.sqrt($1)').replace(/\s+/g, '')
      .replace(/(\d|\))(?=Math|I|\()/g, '$1*').replace(/i/g, '*I').replace(/^\*|([(+\-*/])\*/g, '$1').replace(/\(\*/g, '(');
    const f = (I: number) => Number(Function('I', `return ${js.replace(/^\*/, '')}`)(I));
    const re = f(0); return [re, f(1) - re];
  };
  const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cpow = (a: C, n: number): C => { let r: C = [1, 0]; for (let k = 0; k < Math.abs(n); k++) r = cmul(r, a); return r; };
  const cdiv = (a: C, b: C): C => { const n = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
  ok(nearV(texC('2\\sqrt{3} - i'), [2 * Math.sqrt(3), -1]) && nearV(texC('\\frac{1}{2} + \\frac{\\sqrt{3}}{2}i'), [0.5, Math.sqrt(3) / 2]) && nearV(texC('-i'), [0, -1]) && nearV(texC('3'), [3, 0]), 'oráculo: lectura de complejos', [texC('2\\sqrt{3} - i'), texC('-i')]);
  const pts = (ex: ReturnType<typeof makeExercise>) => { const a = ex.answer as GraphAnswerSpec; return Object.fromEntries(a.targets.map(t => [t.names[0], t.t === 'point' ? t.p as C : [0, 0] as C])); };
  for (const d of [1, 2, 3, 4] as const) for (let seed = 1; seed <= 40; seed++) {
    // c-plane
    const ex = makeExercise('c-plane', d, seed), P = pts(ex);
    const zs = [...ex.prompt.matchAll(/\$([zw]) = ([^$]*)\$/g)].map(m => texC(m[2]));
    if (d === 1) { const [z] = zs; ok(nearV(P.A, z) && nearV(P.B, [z[0], -z[1]]) && nearV(P.C, [-z[0], -z[1]]), `c-plane/1/${seed}: z, z̄, −z`); }
    if (d === 2) { const [z, w] = zs; ok(nearV(P.A, [z[0] + w[0], z[1] + w[1]]) && nearV(P.B, [z[0] - w[0], z[1] - w[1]]) && nearV(P.C, cmul([0, 1], z)), `c-plane/2/${seed}: z ± w, iz`); }
    if (d === 3) { const [z, w] = zs; const u = texC(ex.prompt.match(/y \$\\left\(([^$]*)\\right\)z\$/)![1]); ok(nearV(P.A, cmul(z, w)) && nearV(P.B, cmul(z, z)) && nearV(P.C, cmul(u, z)), `c-plane/3/${seed}: productos`); }
    if (d === 4) {
      // α z + β z̄ = γ con la z colocada: se lee la ecuación del enunciado.
      const m = ex.display!.match(/^(.*)z (\+|-) (.*)\\bar\{z\} = (.*)$/)!;
      const coef = (t: string, sgn = '+'): C => { const s0 = t.trim().replace(/^\\left\((.*)\\right\)$/, '$1'); const c = s0 === '' || s0 === '-' ? [s0 === '-' ? -1 : 1, 0] as C : s0 === 'i' || s0 === '-i' ? [0, s0 === '-i' ? -1 : 1] as C : texC(s0); return sgn === '-' ? [-c[0], -c[1]] : c; };
      const al = coef(m[1]), be = coef(m[3], m[2]), ga = texC(m[4]), z = P.A;
      const lhs = cmul(al, z), rhs = cmul(be, [z[0], -z[1]]);
      ok(nearV([lhs[0] + rhs[0], lhs[1] + rhs[1]], ga) && nearV(P.B, cmul(z, z)), `c-plane/4/${seed}: la z colocada cumple la ecuación`, ex.display);
    }
    // c-polarg (potencias y cocientes)
    const ep = makeExercise('c-polarg', d, seed), Q = pts(ep);
    if (d === 3) {
      const [u, v] = [...ep.display!.matchAll(/[uv] = ([^,\\]*(?:\\(?:sqrt|frac)\{[^}]*\}(?:\{[^}]*\})?[^,\\]*)*)/g)].map(m => texC(m[1]));
      const n = Number(ep.prompt.match(/u\^\{(\d+)\}/)![1]), m2 = Number(ep.prompt.match(/v\^\{(\d+)\}/)![1]);
      ok(nearV(Q.A, cpow(u, n)) && nearV(Q.B, cpow(v, m2)), `c-polarg/3/${seed}: De Moivre`, [ep.display, Q.A, cpow(u, n)]);
    }
    if (d === 4) {
      const fs = [...ep.display!.matchAll(/\\left\(([^()]*?)\\right\)(?:\^\{(\d+)\})?/g)].map(m => cpow(texC(m[1]), Number(m[2] ?? 1)));
      const w = cdiv(cmul(fs[0], fs[1]), fs[2]);
      ok(nearV(Q.A, w) && nearV(Q.B, [w[0], -w[1]]), `c-polarg/4/${seed}: cociente de potencias`, [ep.display, Q.A, w]);
    }
    // c-rootsg: cada punto colocado, elevado a la n, da el lado derecho (ya despejado).
    const er = makeExercise('c-rootsg', d, seed), a = er.answer as GraphAnswerSpec, t = a.targets[0];
    const wt = er.steps.map(s => s.text.match(/Módulo de \$w = (.*)\$:/)).find(Boolean)![1];
    const w = texC(wt), n = t.names.length;
    ok(t.t === 'pointset' && t.ps.every(p => nearV(cpow(p as C, n), w, 1e-6 * Math.max(1, Math.hypot(...w)))), `c-rootsg/${d}/${seed}: z^n = w`, wt);
    ok(t.t === 'pointset' && new Set(t.ps.map(p => p.map(v => v.toFixed(5)).join())).size === n, `c-rootsg/${d}/${seed}: raíces distintas`);
    const eq = er.display!;
    const lhsCoef = eq.match(/^(.*)\\,z\^/);
    if (lhsCoef) { const al = lhsCoef[1].trim() === '-i' ? [0, -1] as C : texC(lhsCoef[1]); ok(nearV(cmul(al, w), texC(eq.split('= ')[1])), `c-rootsg/${d}/${seed}: el despeje`); }
  }
}

console.log(`${checks} comprobaciones, ${failed} fallos`);
if (failed) process.exit(1);
