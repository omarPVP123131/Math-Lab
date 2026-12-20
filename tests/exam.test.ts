// Simulacro de examen: dirección (ida y vuelta, valores no válidos), plan de preguntas (determinista,
// reparto entre temas, tipos distintos, niveles), sesión (respuestas, marcas, reloj), calificación,
// historial y validación de lo guardado. Además, cada pregunta planeada se genera.
import { CATALOG } from '../src/domain/catalog';
import { makeExercise } from '../src/domain/registry';
import { AREA_TOPICS, areaAvailable, type Area } from '../src/domain/types';
import {
  EXAM_HISTORY_LIMIT, defaultConfig, encodeExam, examRecord, finishSession, formatClock, formatDuration, formatGrade, goTo, isBlank,
  parseExam, parseSession, planExam, recordAnswer, remainingMs, scoreExam, startSession, suggestedMinutes, timeIsUp, toggleFlag,
  type ExamConfig, type ExamMark,
} from '../src/domain/exam';
import { parseView, viewHash } from '../src/services/routes';

let failed = 0;
let checks = 0;
function ok(cond: unknown, name: string, detail?: unknown) {
  checks++;
  if (!cond) { failed++; console.log('FAIL', name, detail === undefined ? '' : JSON.stringify(detail)); }
}

const AREAS = (['algebra', 'calculus', 'programming', 'geometry', 'intro', 'prog2', 'prog3'] as Area[]).filter(areaAvailable);

// ── Dirección ─────────────────────────────────────────────────────────────────
{
  const c: ExamConfig = { area: 'calculus', topics: ['limits', 'derivatives'], n: 10, level: 4, minutes: 60, seed: 123 };
  const key = encodeExam(c);
  ok(key === 'calculo?temas=limits,derivatives&n=10&nivel=dificil&min=60&semilla=123', 'formato de la dirección', key);
  const back = parseExam(key);
  ok(back && !back.fixed && JSON.stringify(back.config) === JSON.stringify(c), 'ida y vuelta', back);
  const all = defaultConfig('algebra', 9);
  ok(!encodeExam(all).includes('temas='), 'con todos los temas se omiten', encodeExam(all));
  ok(parseExam(encodeExam(all))?.config.topics.length === AREA_TOPICS.algebra.length, 'sin temas son todos');
  const bad = parseExam('calculo?temas=limits,quimica&n=99&nivel=x&min=-5&semilla=7');
  ok(bad?.fixed && bad.config.n === 8 && bad.config.level === 'mix' && bad.config.topics.join() === 'limits' && bad.config.seed === 7, 'valores no válidos se corrigen', bad);
  ok(parseExam('calculo?n=5')?.fixed === true, 'sin semilla se marca para corregir');
  ok(parseExam('quimica?n=5') === null && parseExam('') === null, 'materia desconocida: configuración');
  ok(parseExam('geometria?n=5&semilla=1')?.config.topics.length === AREA_TOPICS.geometry.length, 'Geometría analítica: configuración');
  ok(suggestedMinutes('calculus', 8) === 45 && suggestedMinutes('programming', 8) === 60 && suggestedMinutes('geometry', 5) === 60 && suggestedMinutes('algebra', 1) === 15, 'minutos sugeridos');
}

// ── Rutas de las páginas ──────────────────────────────────────────────────────
{
  ok(parseView('#simulacro')?.kind === 'exam-setup', '#simulacro es la configuración');
  const s = parseView('#simulacro/calculo');
  ok(s?.kind === 'exam-setup' && s.area === 'calculus', '#simulacro/<materia> la preselecciona', s);
  for (const [slug, lv] of [['normal', 2], ['intermedio', 3], ['dificil', 4], ['avanzado', 4]] as const) {
    const v = parseView(`#simulacro/calculo?n=5&nivel=${slug}&min=30&semilla=4`);
    ok(v?.kind === 'exam' && v.config.level === lv, `nivel ${slug}`, v);
  }
  const e = parseView('#simulacro/calculo?n=5&nivel=basico&min=30&semilla=4');
  ok(e?.kind === 'exam' && e.config.n === 5 && e.config.level === 1 && !e.fixed, 'simulacro', e);
  const p = parseView('#simulacro/imprimir/programacion?n=3&nivel=mixto&min=0&semilla=4');
  ok(p?.kind === 'exam-print' && p.config.area === 'programming' && p.config.minutes === 0, 'versión para imprimir', p);
  for (const v of [s, e, p]) if (v) ok(JSON.stringify(parseView(viewHash(v))) === JSON.stringify(v), `ida y vuelta de ${v.kind}`, viewHash(v));
  ok(parseView('#simulacro/imprimir')?.kind === 'exam-setup', 'imprimir sin materia: configuración');
}

// ── Plan de preguntas ─────────────────────────────────────────────────────────
for (const area of AREAS) {
  for (const n of [1, 3, 5, 8, 12, 20, 30]) for (const level of [1, 2, 3, 4, 'mix'] as const) for (const seed of [1, 42, 987654]) {
    const c: ExamConfig = { ...defaultConfig(area, seed), n, level };
    const plan = planExam(c);
    const tag = `${area} n=${n} ${level} ${seed}`;
    ok(plan.length === n, `${tag}: n preguntas`, plan.length);
    ok(JSON.stringify(planExam(c)) === JSON.stringify(plan), `${tag}: determinista`);
    const topics = AREA_TOPICS[area];
    ok(plan.every(it => topics.includes(it.topic)), `${tag}: solo temas de la materia`);
    // Orden del programa.
    ok(plan.every((it, i) => i === 0 || topics.indexOf(plan[i - 1].topic) <= topics.indexOf(it.topic)), `${tag}: por tema en orden`);
    // Reparto: cada tema recibe ⌊n/k⌋ o ⌈n/k⌉ (o 0/1 si hay menos preguntas que temas).
    const per = topics.map(t => plan.filter(it => it.topic === t).length);
    const lo = Math.floor(n / topics.length);
    ok(per.every(k => k === lo || k === lo + 1), `${tag}: reparto parejo`, per);
    // Tipos distintos dentro del tema mientras alcancen.
    for (const t of topics) {
      const ids = plan.filter(it => it.topic === t).map(it => it.type);
      const avail = CATALOG.filter(g => g.topic === t).length;
      ok(new Set(ids).size === Math.min(ids.length, avail), `${tag}: tipos distintos en ${t}`, ids);
    }
    if (level !== 'mix') ok(plan.every(it => it.difficulty === level), `${tag}: nivel fijo`);
    else {
      const d = [1, 2, 3, 4].map(x => plan.filter(it => it.difficulty === x).length);
      ok(d[0] === Math.round(n * 0.15) && d[2] === Math.round(n * 0.3) && d[3] === Math.round(n * 0.2) && d[1] === n - d[0] - d[2] - d[3], `${tag}: mezcla 15/35/30/20`, d);
    }
  }
  // Otra semilla, otro examen.
  const a = planExam({ ...defaultConfig(area, 1), n: 10 }), b = planExam({ ...defaultConfig(area, 2), n: 10 });
  ok(JSON.stringify(a) !== JSON.stringify(b), `${area}: semillas distintas dan exámenes distintos`);
}
{
  const plan = planExam({ area: 'calculus', topics: ['limits'], n: 12, level: 2, minutes: 0, seed: 5 });
  ok(plan.length === 12 && plan.every(it => it.topic === 'limits'), 'un solo tema con más preguntas que tipos');
  ok(new Set(plan.map(it => it.seed)).size === 12, 'cada pregunta con su semilla');
}

// ── Cada pregunta planeada se genera (su respuesta oficial la comprueba generators.test) ───
{
  let made = 0;
  for (const area of AREAS) for (const seed of [3, 77]) for (const it of planExam({ ...defaultConfig(area, seed), n: 20 })) {
    try {
      const ex = makeExercise(it.type, it.difficulty, it.seed);
      ok(ex.type === it.type && ex.steps.length >= 2 && ex.answerTex.length > 0, `${it.type}/${it.difficulty}/${it.seed} con solución y respuesta`);
      made++;
    } catch (e) { ok(false, `${it.type}/${it.difficulty}/${it.seed} se genera`, String(e)); }
  }
  ok(made === AREAS.length * 40, 'se generaron todas las preguntas', made);
}

// ── Sesión ────────────────────────────────────────────────────────────────────
{
  const c: ExamConfig = { area: 'calculus', topics: ['limits', 'derivatives'], n: 4, level: 1, minutes: 30, seed: 9 };
  let s = startSession(c, 1_000);
  ok(s.deadline === 1_000 + 30 * 60_000 && s.answers.every(a => a === null) && s.current === 0, 'sesión nueva');
  ok(startSession({ ...c, minutes: 0 }, 5).deadline === null && remainingMs(startSession({ ...c, minutes: 0 }, 5), 1e12) === Infinity, 'sin límite');
  ok(isBlank({ lang: 'c', main: '  ' }) && !isBlank({ main: 'x' }) && isBlank(null), 'en blanco (el lenguaje no cuenta)');
  s = recordAnswer(s, 0, { inputs: { main: '3' }, raw: { main: '3' } });
  s = recordAnswer(s, 1, { inputs: { main: ' ' }, raw: {} });
  ok(s.answers[0]?.inputs.main === '3' && s.answers[1] === null, 'respuestas guardadas (en blanco = null)');
  ok(goTo(s, 2).current === 2 && goTo(s, 9) === s && goTo(s, 0) === s, 'navegación');
  s = toggleFlag(toggleFlag(toggleFlag(s, 3), 1), 3);
  ok(s.flagged.join() === '1', 'marcas', s.flagged);
  ok(!timeIsUp(s, s.deadline! - 1) && timeIsUp(s, s.deadline!) && remainingMs(s, s.deadline! - 1500) === 1500, 'reloj');
  // Calificación: correcta, parcial, error al calificar y en blanco.
  s = recordAnswer(s, 1, { inputs: { main: 'p' }, raw: { main: 'p' } });
  s = recordAnswer(s, 2, { inputs: { main: 'boom' }, raw: { main: 'boom' } });
  const done = finishSession(s, (i, inp) => {
    if (inp.main === 'boom') throw new Error('x');
    return i === 0 ? { status: 'correct', message: '¡Correcto!' } : { status: 'partial', message: 'casi' };
  }, s.deadline! + 99_000, 'time');
  ok(done.finishedAt === s.deadline && done.reason === 'time', 'al acabarse el tiempo se entrega a la hora límite', done.finishedAt);
  ok(done.marks?.map(m => m.status).join() === 'correct,partial,error,blank', 'marcas de calificación', done.marks);
  ok(recordAnswer(done, 3, { inputs: { main: '1' }, raw: {} }) === done && toggleFlag(done, 0) === done, 'entregado: ya no cambia');
  ok(finishSession(done, () => { throw new Error('no'); }, 0, 'submitted') === done, 'no se entrega dos veces');
  const sc = scoreExam(done.items, done.marks!);
  ok(sc.points === 1.5 && sc.max === 4 && sc.grade === 3.8 && !sc.passed, 'puntos y calificación', sc);
  ok(sc.counts.correct === 1 && sc.counts.partial === 1 && sc.counts.error === 1 && sc.counts.blank === 1, 'conteos', sc.counts);
  ok(sc.byTopic.reduce((a, t) => a + t.max, 0) === 4, 'por tema', sc.byTopic);
  const all: ExamMark[] = done.items.map(() => ({ status: 'correct', message: '' }));
  ok(scoreExam(done.items, all).grade === 10 && scoreExam(done.items, all).passed, 'todas correctas: 10');
  const six: ExamMark[] = [0, 1, 2, 3, 4].map(i => ({ status: i < 3 ? 'correct' : 'wrong', message: '' }));
  ok(scoreExam(planExam({ ...c, n: 5 }), six).grade === 6 && scoreExam(planExam({ ...c, n: 5 }), six).passed, 'se aprueba con 6');
  // Historial.
  const rec = examRecord(done);
  ok(rec && rec.grade === 3.8 && rec.usedMs === 30 * 60_000 && rec.reason === 'time' && rec.n === 4, 'registro del historial', rec);
  ok(examRecord(s) === null, 'sin entregar no hay registro');
  ok(EXAM_HISTORY_LIMIT === 20, 'límite del historial');
  // Lo guardado se valida al leerlo.
  const round = parseSession(JSON.parse(JSON.stringify(done)));
  ok(round && JSON.stringify(round) === JSON.stringify(done), 'ida y vuelta por JSON', round);
  ok(parseSession({ ...done, items: done.items.map(it => ({ ...it, seed: it.seed + 1 })) }) === null, 'preguntas distintas (otra versión): se descarta');
  ok(parseSession({ ...done, key: 'quimica?n=4' }) === null && parseSession(null) === null && parseSession({}) === null, 'datos dañados');
  ok(parseSession({ ...done, current: 99, flagged: [1, 'x', 50] })?.current === 0, 'índices fuera de rango');
}

// ── Formato ───────────────────────────────────────────────────────────────────
ok(formatGrade(7.5) === '7.5' && formatGrade(10) === '10' && formatGrade(0) === '0', 'formatGrade');
ok(formatClock(65_000) === '01:05' && formatClock(3_725_000) === '1:02:05' && formatClock(400) === '00:01', 'formatClock', [formatClock(65_000), formatClock(3_725_000)]);
ok(formatDuration(30_000) === 'menos de un minuto' && formatDuration(45 * 60_000) === '45 min', 'formatDuration', formatDuration(45 * 60_000));

if (failed) { console.log(`simulacro: ${failed} de ${checks} comprobaciones fallaron`); process.exit(1); }
console.log(`simulacro: ${checks} comprobaciones correctas`);
