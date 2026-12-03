// Materias: estructura (cada tema en una sola materia; Geometría declarada, aún sin temas)
// e interpretación de las direcciones de las páginas de inicio y de materia.
import { AREA_LABEL, AREA_ORDER, AREA_SLUG, AREA_TOPICS, TOPIC_ORDER, areaAvailable, areaBySlug } from '../src/domain/types';
import { parseView, viewHash } from '../src/services/routes';
import { GENERATORS } from '../src/domain/registry';

let failed = 0;
let checks = 0;
function ok(cond: unknown, name: string, detail?: unknown) {
  checks++;
  if (!cond) { failed++; console.log('FAIL', name, detail === undefined ? '' : JSON.stringify(detail)); }
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// ── Estructura ──
ok(same(AREA_ORDER, ['algebra', 'calculus', 'geometry']), 'tres materias en orden');
ok(AREA_LABEL.algebra === 'Álgebra superior' && AREA_LABEL.calculus === 'Cálculo' && AREA_LABEL.geometry === 'Geometría', 'nombres de las materias');
ok(areaAvailable('algebra') && areaAvailable('calculus') && !areaAvailable('geometry'), 'Álgebra superior y Cálculo tienen temas; Geometría todavía no');
ok(same(AREA_ORDER.flatMap(a => AREA_TOPICS[a]), [...TOPIC_ORDER]), 'el orden de los temas sigue al de las materias');
ok(GENERATORS.every(g => AREA_TOPICS.algebra.includes(g.topic) || AREA_TOPICS.calculus.includes(g.topic)), 'todos los generadores pertenecen a Álgebra superior o a Cálculo');
ok(same(AREA_TOPICS.calculus, ['limits', 'derivatives', 'applications', 'integrals', 'techniques']), 'temas de Cálculo');
ok(GENERATORS.filter(g => g.topic === 'techniques').map(g => g.id).join() === 'tec-sub,tec-parts,tec-trig', 'tipos de «Técnicas de integración» en orden');
ok(GENERATORS.filter(g => g.topic === 'integrals').map(g => g.id).join() === 'int-riem,int-def,int-ftc,int-area', 'tipos de «Integral definida» en orden');
ok(GENERATORS.filter(g => g.topic === 'applications').map(g => g.id).join() === 'app-tan,app-crit,app-opt', 'tipos de «Aplicaciones de la derivada» en orden');
ok(GENERATORS.filter(g => g.topic === 'derivatives').map(g => g.id).join() === 'der-prod,der-coc,der-cad,der-exp,der-log', 'tipos de «Reglas de derivación» en orden');
ok(GENERATORS.filter(g => g.topic === 'limits').map(g => g.id).join() === 'lim-dom,lim-fact,lim-rad,lim-def', 'tipos de «Dominio y límites» en orden');
ok(new Set(Object.values(AREA_SLUG)).size === AREA_ORDER.length, 'segmentos de dirección distintos');
for (const a of AREA_ORDER) ok(areaBySlug(AREA_SLUG[a]) === a, `areaBySlug(${AREA_SLUG[a]})`);
ok(areaBySlug('') === undefined && areaBySlug('quimica') === undefined, 'segmento desconocido');

// ── Direcciones ──
const cases: [string, unknown][] = [
  ['', { kind: 'home' }], ['#', { kind: 'home' }], ['#inicio', { kind: 'home' }], ['#/inicio/', { kind: 'home' }],
  ['#materia/algebra', { kind: 'area', area: 'algebra' }], ['#materia/calculo', { kind: 'area', area: 'calculus' }],
  ['#materia/geometria/', { kind: 'area', area: 'geometry' }],
  ['#materia/quimica', { kind: 'home' }], ['#materia', { kind: 'home' }],
  ['#po-div/1/1', null], ['#po-div', null], ['#materias', null],
];
for (const [h, want] of cases) ok(same(parseView(h), want), `parseView(${JSON.stringify(h)})`, parseView(h));
for (const a of AREA_ORDER) ok(same(parseView(viewHash({ kind: 'area', area: a })), { kind: 'area', area: a }), `ida y vuelta ${a}`);
ok(same(parseView(viewHash({ kind: 'home' })), { kind: 'home' }), 'ida y vuelta inicio');

console.log(failed ? `materias: ${failed} de ${checks} comprobaciones fallaron` : `materias: ${checks} comprobaciones correctas`);
if (failed) process.exit(1);
