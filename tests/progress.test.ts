// Progreso: pistas en las estadísticas, exportación e importación y selección de tipos para repasar.
import { applyHint, applySubmit, emptyStats, freshAttempt, HISTORY_LIMIT, type Stats } from '../src/domain/practice';
import { exportProgress, parseProgress, progressFileName, reviewCandidates, PROGRESS_FORMAT } from '../src/domain/progress';
import { makeExercise } from '../src/domain/registry';
import { Session } from '../src/headless/session';
import { call } from '../src/headless/protocol';

let failed = 0;
let checks = 0;
function ok(cond: unknown, name: string, detail?: unknown) {
  checks++;
  if (!cond) { failed++; console.log('FAIL', name, detail === undefined ? '' : JSON.stringify(detail)); }
}
function throws(fn: () => unknown, re: RegExp, name: string) {
  try { fn(); ok(false, name, 'no lanzó'); } catch (e) { ok(re.test((e as Error).message), name, (e as Error).message); }
}

// ── Pistas ──────────────────────────────────────────────────────────────────
{
  const ex = makeExercise('s-card', 1, 1);
  let st = { stats: emptyStats(), attempt: freshAttempt() };
  st = applyHint(st, ex, 1000);
  ok(st.attempt.hintsShown === 1, 'la pista avanza el intento');
  ok(st.stats.perType['s-card']?.h === 1 && st.stats.perType['s-card'].a === 0, 'la pista suma al tipo sin contar intento', st.stats.perType);
  ok(st.stats.attempted === 0 && st.stats.history.length === 0, 'ver una pista no crea entrada de historial');
  st = applySubmit(st, ex, 'wrong', 2000);
  ok(st.stats.history[0]?.hints === 1, 'el historial recoge las pistas al responder');
  st = applyHint(st, ex, 3000);
  ok(st.stats.history[0]?.hints === 2 && st.stats.history[0].at === 3000, 'una pista posterior actualiza la entrada', st.stats.history[0]);
  ok(st.stats.perType['s-card'].h === 2 && st.stats.perType['s-card'].a === 1, 'pistas y intentos por tipo', st.stats.perType);
  for (let i = 0; i < 10; i++) st = applyHint(st, ex, 4000);
  ok(st.attempt.hintsShown === ex.hints.length && st.stats.perType['s-card'].h === ex.hints.length, 'sin pistas restantes no cambia nada', st.stats.perType);
  const same = applyHint(st, ex);
  ok(same === st, 'devuelve el mismo estado cuando no quedan pistas');
}

// ── Repaso ──────────────────────────────────────────────────────────────────
{
  const stats: Stats = {
    ...emptyStats(),
    perType: {
      's-ops': { a: 5, s: 1 },          // 20 %
      's-card': { a: 4, s: 1, h: 3 },   // 25 %
      'c-eq': { a: 4, s: 1 },           // 25 %, sin pistas
      'c-ops': { a: 5, s: 4 },          // 80 %: no entra
      's-simp': { a: 1, s: 0 },         // un solo intento: no entra
      'x-desconocido': { a: 9, s: 0 },  // tipo inexistente: no entra
    },
  };
  const r = reviewCandidates(stats, 5).map(x => x.type);
  ok(JSON.stringify(r) === JSON.stringify(['s-ops', 's-card', 'c-eq']), 'orden y filtros del repaso', r);
  ok(reviewCandidates(stats).length === 3 && reviewCandidates(stats, 1)[0].type === 's-ops', 'límite del repaso');
  ok(reviewCandidates(emptyStats()).length === 0, 'sin datos no hay repaso');
}

// ── Exportar e importar ─────────────────────────────────────────────────────
{
  const ex = makeExercise('c-eq', 2, 7);
  let st = { stats: emptyStats(), attempt: freshAttempt() };
  st = applyHint(st, ex, 10);
  st = applySubmit(st, ex, 'correct', 20);
  const file = exportProgress(st.stats, '9.9.9', Date.UTC(2026, 10, 30));
  ok(file.app === 'math-lab' && file.format === PROGRESS_FORMAT && file.exportedAt === '2026-11-30T00:00:00.000Z', 'cabecera del archivo', file);
  const back = parseProgress(JSON.stringify(file));
  ok(back.ok && JSON.stringify(back.stats) === JSON.stringify(st.stats) && back.ignored === 0, 'ida y vuelta sin pérdidas', back);
  ok(back.ok && back.exportedAt === file.exportedAt, 'fecha de exportación');
  ok(/^math-lab-progreso-\d{4}-\d{2}-\d{2}\.json$/.test(progressFileName()), 'nombre de archivo', progressFileName());

  // Archivo de sesión de la terminal y estadísticas sin envoltorio.
  const session = parseProgress({ version: 1, current: null, attempts: {}, stats: st.stats });
  ok(session.ok && session.stats.solved === 1, 'acepta session.json');
  const bare = parseProgress(st.stats);
  ok(bare.ok && bare.stats.history.length === 1, 'acepta estadísticas sin envoltorio');

  // Errores.
  const bad = (input: unknown, re: RegExp, name: string) => { const r = parseProgress(input); ok(!r.ok && re.test(r.error), name, r); };
  bad('{no es json', /JSON válido/, 'JSON roto');
  bad('[]', /no contiene progreso/, 'arreglo');
  bad({ hola: 1 }, /no contiene progreso/, 'objeto ajeno');
  bad({ app: 'math-lab', format: PROGRESS_FORMAT + 1, stats: st.stats }, /más reciente/, 'formato futuro');
  bad({ app: 'math-lab', format: 'x', stats: st.stats }, /formato válido/, 'formato no numérico');
  bad({ app: 'math-lab', format: 1, stats: { ...st.stats, attempted: -1 } }, /totales/, 'total negativo');
  bad({ app: 'math-lab', format: 1, stats: { ...st.stats, solved: 1.5 } }, /totales/, 'total no entero');
  bad({ app: 'math-lab', format: 1, stats: 'x' }, /no contiene estadísticas/, 'estadísticas no objeto');

  // Saneado de entradas sueltas.
  const messy = JSON.parse(JSON.stringify(file));
  messy.stats.solved = 99;                                             // mayor que attempted
  messy.stats.best = 0; messy.stats.streak = 3;                        // best < streak
  messy.stats.perType['s-ops'] = { a: 2, s: 5 };                       // s > a
  messy.stats.perType['MAL ID'] = { a: 1, s: 1 };
  messy.stats.perType['s-card'] = { a: 'x', s: 0 };
  messy.stats.history.push(
    { id: 'c-eq/2/7', result: 'attempted', tries: 1, hints: 0, at: 5 },     // duplicado más antiguo
    { id: 'zz/9/1', result: 'solved', tries: 1, hints: 0, at: 30 },        // dificultad no válida
    { id: 's-ops/1/3', result: 'ganado', tries: 1, hints: 0, at: 40 },      // resultado desconocido
    { id: 's-ops/1/4', result: 'solved', tries: 1, hints: 0, at: 50, type: 'c-eq', difficulty: 3 }, // tipo derivado del id
  );
  const m = parseProgress(messy);
  ok(m.ok, 'el archivo con entradas dañadas se importa');
  if (m.ok) {
    ok(m.stats.solved === m.stats.attempted, 'resueltos ≤ intentados', m.stats);
    ok(m.stats.best === 3, 'mejor racha ≥ racha actual', m.stats);
    ok(m.stats.perType['s-ops'].s === 2, 'resueltos por tipo ≤ intentos', m.stats.perType);
    ok(!('MAL ID' in m.stats.perType) && !('s-card' in m.stats.perType), 'tipos dañados descartados', m.stats.perType);
    ok(m.stats.history.length === 2 && m.stats.history[0].id === 's-ops/1/4' && m.stats.history[0].type === 's-ops' && m.stats.history[0].difficulty === 1, 'historial saneado y ordenado', m.stats.history);
    ok(m.ignored === 4, 'cuenta de entradas descartadas', m.ignored);
  }
  const long = { ...st.stats, history: Array.from({ length: 80 }, (_, i) => ({ id: `s-ops/1/${i}`, type: 's-ops', difficulty: 1, result: 'solved', tries: 1, hints: 0, at: 100 + i })) };
  const lr = parseProgress(long);
  ok(lr.ok && lr.stats.history.length === HISTORY_LIMIT && lr.stats.history[0].id === 's-ops/1/79', 'historial recortado al límite, lo más reciente primero');
  const proto = parseProgress('{"attempted":1,"solved":0,"streak":0,"best":0,"perType":{"__proto__":{"a":1,"s":1}},"history":[]}');
  ok(proto.ok && Object.keys(proto.stats.perType).length === 0 && ({} as Record<string, unknown>).a === undefined, '__proto__ no contamina');
}

// ── Modo sin interfaz ───────────────────────────────────────────────────────
{
  const s = new Session({ random: () => 0.1 });
  throws(() => s.newExercise({ review: true }), /Aún no hay tipos para repasar/, 'repaso sin datos');
  for (const seed of [1, 2]) { s.newExercise({ type: 's-card', seed }); s.hint(); s.submit('99999'); }
  const view = s.statsView();
  ok(view.review.length === 1 && view.review[0].type === 's-card' && view.review[0].hints === 2, 'review en las estadísticas', view.review);
  ok(view.byType[0].hints === 2, 'pistas por tipo en las estadísticas', view.byType);
  ok(s.newExercise({ review: true }).type === 's-card', 'nuevo ejercicio de repaso');
  throws(() => s.newExercise({ review: true, type: 's-ops' }), /"type" o "review"/, 'review con type');
  throws(() => s.newExercise({ review: true, topic: 'complex' }), /Aún no hay tipos/, 'review filtrado por tema sin candidatos');

  const exported = s.exportProgress();
  const t = new Session();
  const imp = t.importProgress(JSON.parse(JSON.stringify(exported)));
  ok(imp.imported && imp.stats.attempted === 2 && imp.stats.review[0]?.type === 's-card', 'importar en otra sesión', imp);
  throws(() => t.importProgress({ hola: 1 }), /no contiene progreso/, 'importar archivo ajeno');

  // Por el protocolo (lo que usan JSON-RPC y MCP).
  const u = new Session();
  const r = call(u, 'progress.import', { data: call(s, 'progress.export', {}) }) as { stats: { attempted: number } };
  ok(r.stats.attempted === 2, 'progress.export → progress.import por el protocolo');
  throws(() => call(u, 'progress.import', { data: 'x' }), /object/, 'progress.import valida el tipo');
  const ne = call(u, 'exercise.new', { review: true }) as { type: string };
  ok(ne.type === 's-card', 'exercise.new con review por el protocolo');
}

if (failed) { console.log(`progreso: ${failed} de ${checks} comprobaciones fallaron`); process.exit(1); }
console.log(`progreso: ${checks} comprobaciones correctas`);
