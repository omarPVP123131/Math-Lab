// Teoría musical en el navegador, ejercicio por ejercicio: lo que se ve en la página tiene que ser lo que
// el generador quiso poner, y la respuesta correcta de ESE ejercicio tiene que darse por buena.
//  · El pentagrama del enunciado se lee del SVG de la página (tests/staff-reader.ts, como lo leería un
//    músico) y se compara con el del generador.
//  · Se escribe una respuesta equivocada (no debe pasar) y luego la correcta, con nombres Do Re Mi y con
//    C D E; el pentagrama de vista previa tiene que mostrar exactamente lo escrito.
//  · Después se pulsa «Siguiente» y se repite con el ejercicio nuevo, sin recargar: así se detecta un campo
//    o una vista previa que se quede con datos del ejercicio anterior.
// MUSICA_SEMILLAS=n prueba n semillas por tipo y nivel (1 por omisión).
import { test, expect, type Locator, type Page } from '@playwright/test';
import { checkButton, feedback, openExercise, typeAnswer } from './helpers';
import { GENERATORS, makeExercise } from '../../src/domain/registry';
import { encodeExam, planExam, type ExamConfig } from '../../src/domain/exam';
import { P, parseNotes, pcode, LATIN, type Pitch } from '../../src/core/music/theory';
import type { AnswerSpec, Exercise, StaffSpec } from '../../src/domain/types';
import { readStaff, readSystems, type ReadItem } from '../staff-reader';

const SEEDS = Number(process.env.MUSICA_SEMILLAS ?? 1);
const IDS = GENERATORS.map(g => g.id).filter(id => /^m[a-z]-/.test(id) && (!process.env.MUSICA_TIPOS || process.env.MUSICA_TIPOS.split(',').includes(id)));
test.skip(({ isMobile }) => isMobile, 'una sola pasada basta: la lógica no depende del tamaño');

const norm = (p: string) => pcode(P(p) as never);
function summary(items: ReadItem[]): string {
  return items.map(i => 'bar' in i ? '|' : 'rest' in i ? `r${i.rest}${'.'.repeat(i.dots)}` : `${i.notes.map(n => `${norm(n.p)}@${n.s}${n.d ? `:${n.d}` : ''}`).sort().join('+')}:${i.dur}${'.'.repeat(i.dots)}`).join(' ');
}
/** Figura de una columna: la más corta de sus notas (cada nota puede tener la suya, como la redonda del cantus). */
const colDur = (c: StaffSpec['cols'][number]) => (c.n ?? []).map(n => n.d ?? c.dur ?? 'w').sort((a, b) => ['32', '16', '8', 'q', 'h', 'w'].indexOf(a) - ['32', '16', '8', 'q', 'h', 'w'].indexOf(b))[0] ?? c.dur ?? 'w';
function specSummary(spec: StaffSpec): string {
  return spec.cols.flatMap(c => c.bar ? ['|'] : c.rest ? [`r${c.dur ?? 'w'}${'.'.repeat(c.dots ?? 0)}`] : c.n?.length ? [...(c.rs !== undefined ? [`r${c.dur ?? 'w'}`] : []), `${c.n.map(n => `${norm(n.p)}@${n.s ?? 0}${(n.d ?? c.dur ?? 'w') !== colDur(c) ? `:${n.d ?? c.dur ?? 'w'}` : ''}`).sort().join('+')}:${colDur(c)}${'.'.repeat(c.dots ?? 0)}`] : []).join(' ');
}
/** SVG del DOM con etiquetas vacías cerradas como las escribe layoutStaff. */
const domSvg = (page: Page, sel: string) => page.locator(sel).first().evaluate(e => e.outerHTML.replace(/><\/(line|path|rect|circle)>/g, '/>'));
/** Todos los sistemas (renglones) de un pentagrama del DOM. */
const domSystems = (page: Page | Locator, sel: string) => page.locator(sel).evaluateAll(es => es.map(e => e.outerHTML.replace(/><\/(line|path|rect|circle)>/g, '/>')));

const LAT = (p: Pitch, oct: boolean) => `${LATIN[p.step]}${p.alt > 0 ? '#'.repeat(p.alt) : 'b'.repeat(-p.alt)}${oct && p.oct !== undefined ? p.oct : ''}`;
function writeNotes(target: string[], octave: boolean, style: 'latin' | 'letters') {
  if (!target.length) return 'ninguna';
  return target.map(t => style === 'letters' ? t : LAT(P(t), octave)).join(' ');
}
/** Una respuesta de notas equivocada: la primera nota medio tono más arriba (o una nota de más si no hay). */
function wrongNotes(target: string[]): string[] {
  if (!target.length) return ['C'];
  const p = P(target[0]);
  const alt = p.alt >= 1 ? p.alt - 1 : p.alt + 1;
  return [pcode({ ...p, alt } as never), ...target.slice(1)];
}
const qText = (q: { n: bigint; d: bigint } | unknown) => { const x = q as { n: bigint; d: bigint }; return x.d === 1n ? String(x.n) : `${x.n}/${x.d}`; };

async function setNoteStyle(page: Page, style: 'latin' | 'letters') {
  const seg = page.getByRole('group', { name: 'Nombres de las notas' });
  await seg.getByRole('button', { name: style === 'latin' ? 'Do' : 'C', exact: true }).click();
}

async function answerNotes(page: Page, spec: Extract<AnswerSpec, { kind: 'notes' }>, field: ReturnType<Page['locator']>, notes: string[], style: 'latin' | 'letters', where: string) {
  const text = writeNotes(notes, spec.octave, style);
  await field.fill(text);
  // La vista previa dibuja lo escrito, en la clave y armadura del ejercicio.
  const prev = page.locator('.notes-preview svg').first();
  const r = readStaff(await domSvg(page, '.notes-preview svg'));
  expect(r.problems, `${where}: vista previa ilegible`).toEqual([]);
  expect(r.clefs, `${where}: clave de la vista previa`).toEqual([spec.input?.clef ?? 'treble']);
  expect(r.key, `${where}: armadura de la vista previa`).toBe(spec.input?.key ?? 0);
  const read = r.items.flatMap(i => 'notes' in i ? i.notes.map(n => n.p) : []);
  const typed = parseNotes(text);
  expect(read.length, `${where}: notas en la vista previa de «${text}»`).toBe(typed.length);
  // Mismo nombre y alteración que lo escrito (y misma octava si se escribió).
  const code = (p: Pitch, withOct: boolean) => `${p.step}${p.alt}${withOct ? p.oct : ''}`;
  if (spec.mode === 'chord') {
    // Un acorde se dibuja en una columna: las mismas notas, y la escrita primero es la más grave (el bajo).
    const rp = read.map(x => P(x) as Pitch & { oct: number });
    expect(rp.map((p, i) => code(p, typed[i]?.oct !== undefined)).sort(), `${where}: notas de la vista previa de «${text}» (se lee ${read.join(' ')})`)
      .toEqual(typed.map(p => code(p, p.oct !== undefined)).sort());
    const low = [...rp].sort((x, y) => (x.oct * 7 + x.step) - (y.oct * 7 + y.step))[0];
    expect(code(low, false), `${where}: el bajo de la vista previa de «${text}» (se lee ${read.join(' ')})`).toBe(code(typed[0], false));
  } else read.forEach((p, i) => {
    const a = P(p), b = typed[i];
    expect(code(a, b.oct !== undefined), `${where}: nota ${i + 1} de la vista previa de «${text}» (se lee ${p})`).toBe(code(b, b.oct !== undefined));
  });
  // Una sucesión sin octava se dibuja por movimiento más cercano (una escala descendente baja).
  if (spec.mode === 'seq' && !spec.octave && read.length > 1) {
    const d = read.map(x => { const p = P(x) as Pitch & { oct: number }; return p.oct * 7 + p.step; });
    for (let i = 1; i < d.length; i++) expect(Math.abs(d[i] - d[i - 1]), `${where}: salto de la nota ${i} a la ${i + 1} en la vista previa de «${text}»`).toBeLessThanOrEqual(4);
  }
  await expect(prev).toBeVisible();
}

async function solve(page: Page, ex: Exercise, where: string) {
  // Lo que se ve: el pentagrama del enunciado.
  const fig = page.locator('.ex-figure .staff-svg');
  if (ex.staff) {
    await expect(fig.first(), `${where}: falta el pentagrama`).toBeVisible();
    const r = readSystems(await domSystems(page, '.ex-figure .staff-svg'));
    expect(r.problems, `${where}: pentagrama ilegible`).toEqual([]);
    expect(r.clefs, `${where}: claves`).toEqual(ex.staff.clefs);
    expect(r.key, `${where}: armadura`).toBe(ex.staff.key ?? 0);
    expect(summary(r.items), `${where}: notas del pentagrama`).toBe(specSummary(ex.staff));
  } else await expect(fig, `${where}: pentagrama que no debería estar`).toHaveCount(0);

  const a = ex.answer;
  const verify = async (want: RegExp, msg: string) => {
    await checkButton(page).click();
    await expect(feedback(page), `${where}: ${msg}`).toHaveClass(want);
  };
  if (a.kind === 'notes') {
    const field = page.locator('input.notes-field');
    for (const style of ['latin', 'letters'] as const) {
      await setNoteStyle(page, style);
      await answerNotes(page, a, field, wrongNotes(a.target), style, `${where} (${style}, equivocada)`);
      await checkButton(page).click();
      await expect(feedback(page), `${where}: una respuesta equivocada pasó`).not.toHaveClass(/\bcorrect\b/);
      await answerNotes(page, a, field, a.target, style, `${where} (${style})`);
      await verify(/\bcorrect\b/, `la respuesta correcta «${writeNotes(a.target, a.octave, style)}» no pasó (${await feedback(page).innerText()})`);
    }
    return;
  }
  if (a.kind === 'choice') {
    const wrong = a.options.find(o => o.id !== a.correct)!;
    await page.locator(`button.choice:not([data-part])[data-choice="${wrong.id}"]`).click();
    await verify(/wrong|partial/, 'una opción equivocada pasó');
    await page.locator(`button.choice:not([data-part])[data-choice="${a.correct}"]`).click();
    await verify(/\bcorrect\b/, 'la opción correcta no pasó');
    return;
  }
  if (a.kind === 'integer' || a.kind === 'number') {
    await typeAnswer(page, a.kind === 'integer' ? String(a.value + 1n) : '12345');
    await verify(/wrong|partial/, 'un número equivocado pasó');
    await typeAnswer(page, a.kind === 'integer' ? String(a.value) : qText(a.value));
    await verify(/\bcorrect\b/, 'el número correcto no pasó');
    return;
  }
  if (a.kind === 'proof') {
    let mf = 0;
    for (const p of a.parts) {
      if (p.spec.kind === 'choice') await page.locator(`button.choice[data-part="${p.key}"][data-choice="${p.spec.correct}"]`).click();
      else if (p.spec.kind === 'integer') await typeAnswer(page, String(p.spec.value), mf++);
      else if (p.spec.kind === 'number') await typeAnswer(page, qText(p.spec.value), mf++);
      else throw new Error(`${where}: parte ${p.spec.kind} sin automatizar`);
    }
    await verify(/\bcorrect\b/, 'las partes correctas no pasaron');
    return;
  }
  throw new Error(`${where}: respuesta ${a.kind} sin automatizar`);
}

for (const id of IDS) {
  test(`Teoría musical en el navegador: ${id}`, async ({ page }) => {
    test.setTimeout(60_000 + SEEDS * 4 * 25_000);
    for (const d of [1, 2, 3, 4] as const) for (let s = 1; s <= SEEDS; s++) {
      const route = `${id}/${d}/${s}`;
      await openExercise(page, route);
      await solve(page, makeExercise(id, d, s), route);
      // Siguiente ejercicio sin recargar: la dirección dice cuál es.
      const before = page.url();
      await page.getByRole('button', { name: /Siguiente/ }).first().click();
      await expect(page).not.toHaveURL(before);
      await expect(page.locator('.feedback:not([hidden])'), 'el resultado del ejercicio anterior sigue a la vista').toHaveCount(0);
      const m = decodeURIComponent(new URL(page.url()).hash).match(/#([\w-]+)\/(\d)\/(\d+)/);
      expect(m, `dirección tras «Siguiente»: ${page.url()}`).not.toBeNull();
      await expect(page.locator('math-field, .choice, input.notes-field').first()).toBeVisible();
      await solve(page, makeExercise(m![1], Number(m![2]) as 1, Number(m![3])), `${route} → siguiente ${m![1]}/${m![2]}/${m![3]}`);
    }
  });
}

// Clic en el pentagrama de respuesta: la línea o el espacio vale lo que dice la armadura (en Re mayor, la
// 5.ª línea de la clave de sol es Fa♯5), salvo que se elija otra alteración; el ♮ la anula.
test('Teoría musical en el navegador: el clic en el pentagrama respeta la armadura', async ({ page }) => {
  const route = 'mf-motif/3/2';
  const ex = makeExercise('mf-motif', 3, 2);
  const spec = ex.answer as Extract<AnswerSpec, { kind: 'notes' }>;
  expect(spec.input?.key, 'el ejercicio de prueba necesita una armadura con Fa♯').toBeGreaterThanOrEqual(1);
  await openExercise(page, route);
  await setNoteStyle(page, 'letters');
  const field = page.locator('input.notes-field');
  const clickTopLine = async () => {
    const svg = page.locator('.notes-preview svg').first();
    // Con las herramientas con nombre (0.87.0) el pentagrama puede quedar debajo de la pantalla: se lleva a la vista.
    await svg.scrollIntoViewIfNeeded();
    const { y, vbH } = await svg.evaluate(e => {
      const ys = [...e.querySelectorAll('line.sl')].map(l => Number(l.getAttribute('y1')));
      return { y: Math.min(...ys), vbH: Number(e.getAttribute('viewBox')!.split(' ')[3]) };
    });
    const box = (await svg.boundingBox())!;
    await page.mouse.click(box.x + box.width * 0.7, box.y + y * (box.height / vbH));
  };
  await clickTopLine();
  await expect(field).toHaveValue('F#5');
  await page.getByRole('button', { name: 'Alteración: natural' }).click();
  await clickTopLine();
  await expect(field).toHaveValue('F#5 F5');
  await page.getByRole('button', { name: 'Alteración: bemol' }).click();
  await clickTopLine();
  await expect(field).toHaveValue('F#5 F5 Fb5');
  // La vista previa dibuja las tres en la 5.ª línea, con ♮ y ♭ donde hacen falta.
  const r = readStaff(await domSvg(page, '.notes-preview svg'));
  expect(r.problems).toEqual([]);
  expect(r.items.flatMap(i => 'notes' in i ? i.notes.map(n => norm(n.p)) : [])).toEqual(['F#5', 'F5', 'Fb5']);
});

// Simulacro de Teoría musical: cada pregunta tiene que ser la que planea el examen (mismo pentagrama) y su
// respuesta correcta, dada en la página del examen, tiene que calificarse como correcta al entregar.
for (const seed of [5, 23]) test(`Teoría musical en el navegador: simulacro con todas correctas (semilla ${seed})`, async ({ page }) => {
  test.setTimeout(240_000);
  const c: ExamConfig = { area: 'music', topics: ['reading', 'rhythm', 'intervals', 'scales', 'keys', 'chords', 'harmony', 'chromatic', 'counterpoint', 'form', 'ear'], n: 12, level: 'mix', minutes: 0, seed };
  const items = planExam(c);
  await page.goto(`/#simulacro/${encodeExam(c)}`);
  await page.getByRole('button', { name: 'Empezar', exact: true }).click({ timeout: 20_000 });
  await expect(page.locator('.exam-run')).toBeVisible();
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const ex = makeExercise(it.type, it.difficulty, it.seed);
    const where = `pregunta ${i + 1} (${it.type}/${it.difficulty}/${it.seed})`;
    await expect(page.locator('#exq-title')).toHaveText(`Pregunta ${i + 1} de ${items.length}`);
    const q = page.locator('.exam-q');
    if (ex.staff) {
      const r = readSystems(await domSystems(q.locator('.music-fig .staff').first(), '.staff-svg'));
      expect(summary(r.items), `${where}: notas del pentagrama`).toBe(specSummary(ex.staff));
    }
    const a = ex.answer;
    if (a.kind === 'notes') await q.locator('input.notes-field').fill(writeNotes(a.target, a.octave, 'letters'));
    else if (a.kind === 'choice') await q.locator(`button.choice:not([data-part])[data-choice="${a.correct}"]`).click();
    else if (a.kind === 'integer') await typeAnswer(page, String(a.value));
    else if (a.kind === 'number') await typeAnswer(page, qText(a.value));
    else if (a.kind === 'proof') {
      let mf = 0;
      for (const p of a.parts) {
        if (p.spec.kind === 'choice') await q.locator(`button.choice[data-part="${p.key}"][data-choice="${p.spec.correct}"]`).click();
        else if (p.spec.kind === 'integer') await typeAnswer(page, String(p.spec.value), mf++);
        else if (p.spec.kind === 'number') await typeAnswer(page, qText(p.spec.value), mf++);
      }
    } else throw new Error(`${where}: respuesta ${a.kind} sin automatizar`);
    await expect(page.locator('.exq-saved'), `${where}: no se guardó`).toHaveText('Respuesta guardada');
    if (i < items.length - 1) await page.getByRole('button', { name: /Siguiente/ }).click();
  }
  await page.getByRole('button', { name: 'Entregar', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Respondió todas las preguntas.');
  await page.getByRole('dialog').getByRole('button', { name: 'Entregar', exact: true }).click();
  const bad = await page.locator('.exr').evaluateAll(els => els.map((e, i) => [i + 1, e.querySelector('.exr-badge')?.textContent?.trim()] as const).filter(([, b]) => b !== 'Correcta'));
  expect(bad, 'preguntas calificadas como no correctas').toEqual([]);
  await expect(page.locator('.exs-num')).toHaveText('10');
});
