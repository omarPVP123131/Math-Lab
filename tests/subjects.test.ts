// Materias: estructura (cada tema en una sola materia, todas con temas)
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
ok(same(AREA_ORDER, ['algebra', 'calculus', 'geometry', 'intro', 'programming', 'prog2', 'prog3', 'music']), 'ocho materias en orden');
ok(AREA_LABEL.prog3 === 'Programación 3' && same(AREA_TOPICS.prog3, ['abstract', 'exceptions', 'generics', 'lists', 'maps', 'patterns', 'observer', 'complexity', 'hashing', 'heaps', 'graphs', 'advsort']), 'Programación 3 y sus temas');
ok(AREA_LABEL.prog2 === 'Programación 2', 'nombre de Programación 2');
// (0.78.1) Las pruebas de música toman los tipos cuyo id es m?- (ma-, mr-…): ningún otro tipo puede empezar así.
ok(GENERATORS.filter(g => /^m[a-z]-/.test(g.id)).every(g => AREA_TOPICS.music.includes(g.topic)), 'solo los tipos de música empiezan con m?-', GENERATORS.filter(g => /^m[a-z]-/.test(g.id) && !AREA_TOPICS.music.includes(g.topic)).map(g => g.id));
ok(same(AREA_TOPICS.prog2, ['dynmem', 'linked', 'stacks', 'stackapps', 'reclists', 'divide', 'trees', 'bst', 'files', 'binfiles', 'classes', 'encapsulation', 'inheritance', 'polymorphism']), 'temas de Programación 2');
ok(GENERATORS.filter(g => AREA_TOPICS.prog2.includes(g.topic)).map(g => g.id).join() === 'dm-trace,dm-state,dm-errors,ll-trace,ll-ops,ll-write,sq-trace,sq-line,sq-write,sa-balance,sa-postfix,sa-queue,rl-trace,rl-line,rl-write,dv-trace,dv-back,dv-write,bt-trace,bt-line,bt-write,bs-trace,bs-line,bs-write,fa-trace,fa-file,fa-errors,fa-names,fa-write,fb-trace,fb-pos,fb-errors,cl-trace,cl-state,cl-errors,en-trace,en-line,en-errors,en-write,he-trace,he-line,he-errors,pv-trace,pv-version,pv-cpp,pv-write', 'tipos de Programación 2 en orden');
ok(AREA_LABEL.algebra === 'Álgebra superior' && AREA_LABEL.calculus === 'Cálculo' && AREA_LABEL.programming === 'Programación 1' && AREA_LABEL.music === 'Teoría musical' && AREA_LABEL.geometry === 'Geometría analítica' && AREA_LABEL.intro === 'Introducción a la programación', 'nombres de las materias');
ok(AREA_ORDER.every(areaAvailable), 'todas las materias tienen temas');
ok(same(AREA_ORDER.flatMap(a => AREA_TOPICS[a]), [...TOPIC_ORDER]), 'el orden de los temas sigue al de las materias');
ok(GENERATORS.every(g => AREA_ORDER.some(a => AREA_TOPICS[a].includes(g.topic))), 'todos los generadores pertenecen a una materia');
ok(same(AREA_TOPICS.geometry, ['line', 'circle', 'parabola', 'conics', 'vectors', 'parametric', 'line3d', 'plane', 'quadrics', 'polar', 'coords3d']), 'temas de Geometría analítica');
ok(GENERATORS.filter(g => AREA_TOPICS.geometry.includes(g.topic)).map(g => g.id).join() === 'gr-basic,gr-eq,gr-tri,gr-rel,gg-line,gc-eq,gc-gen,gc-three,gg-circle,gp-elem,gp-eq,gg-parab,ge-ell,ge-hyp,ge-gen,gg-read,gv-ops,gv-proj,gv-cross,gpm-line,gpm-conic,gpm-cyc,gs-line,gs-rel,gq-plane,gq-pos,gsq-id,gsq-trace,gsq-rev,gsq-param,gpo-pt,gpo-eq,gpo-plot,gpo-curve,gcc-pt,gcc-eq', 'tipos de Geometría analítica en orden');
ok(same(AREA_TOPICS.music, ['reading', 'rhythm', 'intervals', 'scales', 'keys', 'chords', 'harmony', 'chromatic', 'counterpoint', 'figured', 'form', 'ear']), 'temas de Teoría musical');
ok(same(AREA_TOPICS.intro, ['algorithms', 'numbers', 'variables', 'operators', 'flowcharts', 'decisions', 'repetition', 'subprocesses', 'translate', 'firstprogs']), 'temas de Introducción a la programación');
ok(GENERATORS.filter(g => AREA_TOPICS.intro.includes(g.topic)).map(g => g.id).join() === 'ia-ipo,ia-order,ia-follow,in-base,in-bits,in-types,iv-trace,iv-io,iv-errors,io-eval,io-logic,io-formula,fc-symbols,fc-read,fc-convert,id-output,id-branch,id-cond,ir-count,ir-trace,ir-acc,is-call,is-params,is-write,it-line,it-errors,it-write,ip-seq,ip-dec,ip-loop', 'tipos de Introducción a la programación en orden');
ok(same(AREA_TOPICS.programming, ['expressions', 'conditionals', 'loops', 'routines', 'arrays', 'matrices', 'pointers', 'structs', 'sorting', 'writing']), 'temas de Programación 1');
ok(GENERATORS.filter(g => g.topic === 'sorting').map(g => g.id).join() === 'po-linear,po-binary,po-sort,po-complete', 'tipos de «Búsqueda y ordenamiento» en orden');
ok(GENERATORS.filter(g => g.topic === 'writing').map(g => g.id).join() === 'pw-num,pw-print,pw-arr,pw-str,pw-mat,pw-st,pw-rec', 'tipos de «Escritura de programas» en orden');
ok(GENERATORS.filter(g => g.topic === 'structs').map(g => g.id).join() === 'ps-copy,ps-array,ps-func,ps-class', 'tipos de «Estructuras y clases» en orden');
ok(GENERATORS.filter(g => g.topic === 'pointers').map(g => g.id).join() === 'pp-ptr,pp-ref,pp-alias,pp-fn', 'tipos de «Apuntadores y referencias» en orden');
ok(GENERATORS.filter(g => g.topic === 'matrices').map(g => g.id).join() === 'pm-fill,pm-trace,pm-cond,pm-param', 'tipos de «Matrices» en orden');
ok(GENERATORS.filter(g => g.topic === 'arrays').map(g => g.id).join() === 'pa-trace,pa-bounds,pa-param,pa-str', 'tipos de «Arreglos y cadenas» en orden');
ok(GENERATORS.filter(g => g.topic === 'routines').map(g => g.id).join() === 'pf-calls,pf-value,pf-rec,pf-complete', 'tipos de «Funciones y recursión» en orden');
ok(GENERATORS.filter(g => g.topic === 'expressions').map(g => g.id).join() === 'pe-eval,pe-cast,pe-assign', 'tipos de «Tipos, operadores y expresiones» en orden');
ok(GENERATORS.filter(g => g.topic === 'conditionals').map(g => g.id).join() === 'pc-if,pc-logic,pc-switch', 'tipos de «Estructuras de decisión» en orden');
ok(GENERATORS.filter(g => g.topic === 'loops').map(g => g.id).join() === 'pl-count,pl-trace,pl-nested,pl-complete', 'tipos de «Ciclos» en orden');
ok(same(AREA_TOPICS.calculus, ['limits', 'derivatives', 'applications', 'integrals', 'techniques']), 'temas de Cálculo');
ok(GENERATORS.filter(g => g.topic === 'techniques').map(g => g.id).join() === 'tec-sub,tec-parts,tec-trig', 'tipos de «Técnicas de integración» en orden');
ok(GENERATORS.filter(g => g.topic === 'integrals').map(g => g.id).join() === 'int-riem,int-def,int-ftc,int-area,cg-anti,cg-riem,cg-int', 'tipos de «Integral definida» en orden');
ok(GENERATORS.filter(g => g.topic === 'applications').map(g => g.id).join() === 'app-tan,app-crit,app-opt,cg-tan,cg-ext,cg-sign', 'tipos de «Aplicaciones de la derivada» en orden');
ok(GENERATORS.filter(g => g.topic === 'derivatives').map(g => g.id).join() === 'der-prod,der-coc,der-cad,der-exp,der-log,cg-deriv', 'tipos de «Reglas de derivación» en orden');
ok(GENERATORS.filter(g => g.topic === 'limits').map(g => g.id).join() === 'lim-dom,lim-fact,lim-rad,lim-def', 'tipos de «Dominio y límites» en orden');
ok(new Set(Object.values(AREA_SLUG)).size === AREA_ORDER.length, 'segmentos de dirección distintos');
for (const a of AREA_ORDER) ok(areaBySlug(AREA_SLUG[a]) === a, `areaBySlug(${AREA_SLUG[a]})`);
ok(areaBySlug('') === undefined && areaBySlug('quimica') === undefined, 'segmento desconocido');

// ── Direcciones ──
const cases: [string, unknown][] = [
  ['', { kind: 'home' }], ['#', { kind: 'home' }], ['#inicio', { kind: 'home' }], ['#/inicio/', { kind: 'home' }],
  ['#materia/algebra', { kind: 'area', area: 'algebra' }], ['#materia/calculo', { kind: 'area', area: 'calculus' }],
  ['#materia/geometria/', { kind: 'area', area: 'geometry' }], ['#materia/programacion', { kind: 'area', area: 'programming' }],
  ['#materia/quimica', { kind: 'home' }], ['#materia', { kind: 'home' }],
  ['#po-div/2/1', null], ['#po-div', null], ['#materias', null],
];
for (const [h, want] of cases) ok(same(parseView(h), want), `parseView(${JSON.stringify(h)})`, parseView(h));
for (const a of AREA_ORDER) ok(same(parseView(viewHash({ kind: 'area', area: a })), { kind: 'area', area: a }), `ida y vuelta ${a}`);
ok(same(parseView(viewHash({ kind: 'home' })), { kind: 'home' }), 'ida y vuelta inicio');

console.log(failed ? `materias: ${failed} de ${checks} comprobaciones fallaron` : `materias: ${checks} comprobaciones correctas`);
if (failed) process.exit(1);
