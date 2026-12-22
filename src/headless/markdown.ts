// Presentación en Markdown de los resultados del modo sin interfaz.
// Pensada tanto para personas en una terminal como para modelos de lenguaje (LaTeX entre $...$).
import type { Catalog, ExerciseView, GlossaryView, HintView, SolutionView, ValidationView, VennView, ArrowsView, GraphView } from './api';
import type { ImportView, StatsView, SubmitView } from './session';
import { SECTION_LABEL } from '../domain/glossary';
import type { CodeListing, TableSpec } from '../domain/types';
/** Nombre de cada lenguaje en el texto (otra versión de un paso, opciones con código). */
const LANG_NAME: Record<string, string> = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' };

export interface MdContext {
  /** añade sugerencias de comandos de la CLI */
  cli?: boolean;
}

const STATUS_LABEL: Record<string, string> = {
  correct: 'Correcto', partial: 'Parcialmente correcto', wrong: 'Incorrecto', error: 'No se pudo calificar',
};
const RESULT_LABEL: Record<string, string> = { solved: 'resuelto', revealed: 'solución consultada', attempted: 'intentado' };

export function mdCatalog(c: Catalog, ctx: MdContext = {}): string {
  const out = ['# Catálogo de ejercicios', ''];
  for (const t of c.topics) {
    out.push(`## ${t.label} (\`${t.id}\`)`, '', '| Id | Título | Descripción | Respuesta |', '|---|---|---|---|');
    for (const g of t.types) out.push(`| \`${g.id}\` | ${g.title} | ${g.description} | ${g.answerKinds.join(', ')} |`);
    out.push('');
  }
  out.push(`Dificultades: ${c.difficulties.map(d => `${d.value} = ${d.label}`).join(', ')}.`);
  out.push(`Formato de identificador: ${c.idFormat}.`);
  if (ctx.cli) out.push('', 'Siguiente paso: `math-lab new --type <id> --difficulty <1-4>`');
  return out.join('\n');
}

export function mdExercise(v: ExerciseView, ctx: MdContext = {}): string {
  const out = [
    `# ${v.title}`,
    '',
    `- Id: \`${v.id}\``,
    `- Tema: ${v.topicLabel} · Dificultad: ${v.difficultyLabel}`,
  ];
  if (v.progress.tries || v.progress.solved || v.progress.revealed) {
    const st = v.progress.solved ? 'resuelto' : v.progress.revealed ? 'solución consultada' : 'pendiente';
    out.push(`- Estado: ${st} · Respuestas enviadas: ${v.progress.tries}`);
  }
  if (v.webUrl) out.push(`- Versión web: ${v.webUrl}`);
  out.push('', '## Enunciado', '');
  if (v.given.length) out.push(...v.given.map(g => `- ${g}`), '');
  if (v.code) out.push(...codeLines(v.code), '');
  out.push(v.prompt);
  if (v.display) out.push('', `$$${v.display}$$`);
  if (v.figure) out.push('', ...vennLines(v.figure, ''));
  if (v.arrows) out.push('', ...arrowLines(v.arrows, ''));
  if (v.graph) out.push('', ...graphLines(v.graph, ''));
  if (v.staff) out.push('', `- Pentagrama: ${v.staff}`);
  if (v.flow) out.push('', '- Diagrama de flujo:', '', '```text', ...v.flow, '```');
  if (v.heap) out.push('', '- Memoria (nodos y apuntadores):', '', '```text', ...v.heap, '```');
  if (v.files) out.push('', '- Archivos al empezar:', '', '```text', ...v.files, '```');
  if (v.audio) out.push('', `- Audio (en la web se escucha; aquí, sus notas): ${v.audio}`);
  out.push('', '## Cómo responder', '');
  if (v.answer.options) {
    out.push('Opciones:', ...v.answer.options.map(o => `- \`${o.id}\`: ${o.label}${o.langLabel ? ` (${Object.entries(o.langLabel).map(([l, x]) => `${LANG_NAME[l] ?? l}: ${x}`).join('; ')})` : ''}`));
  }
  for (const f of v.answer.fields) {
    out.push(`- Campo \`${f.key}\` (${f.label}): ${f.format}`, ...(f.examples.length ? [`  Ejemplos: ${f.examples.map(e => `\`${e}\``).join(', ')}`] : []));
  }
  out.push('', v.answer.instructions);
  if (v.notation.length) {
    out.push('', '## Notación', '', v.notation.map(n => `$${n.notation}$ (${n.name.charAt(0).toLowerCase()}${n.name.slice(1)})`).join(' · '));
    if (ctx.cli) out.push('', `Significado y escritura de cada símbolo: \`math-lab glossary ${v.id}\``);
  }
  out.push('', `Pistas: ${v.hints.shown} de ${v.hints.total} mostradas.`);
  if (ctx.cli) {
    const one = v.answer.options ? '<opción>' : v.answer.fields.length === 1 ? '"<respuesta>"' : v.answer.fields.map(f => `--field ${f.key}="<valor>"`).join(' ');
    out.push('', 'Comandos:', '```', `math-lab check ${v.id} ${one}`, `math-lab hint ${v.id}`, `math-lab solution ${v.id}`, '```');
  }
  return out.join('\n');
}

export function mdHint(h: HintView): string {
  return [`**Pista ${h.index} de ${h.total}** (\`${h.id}\`)`, '', h.hint, '', h.remaining ? `Quedan ${h.remaining} pista(s).` : 'No quedan más pistas.'].join('\n');
}

export function mdValidation(v: ValidationView): string {
  const head = v.valid === true ? 'Sintaxis válida.' : v.valid === false ? `Sintaxis no válida: ${v.message}` : 'Campo vacío.';
  return [head, '', `Campo: \`${v.field}\` · Normalizado: \`${v.normalized}\``].join('\n');
}

export function mdSubmit(r: SubmitView, ctx: MdContext = {}): string {
  const msg = r.message.replace(/^¡Correcto!\s*/, '');
  const out = [`**${STATUS_LABEL[r.status]}.**${msg ? ' ' + msg : ''}`];
  if (r.exact !== undefined) out.push('', `Comparación: ${r.exact ? 'exacta (simbólica)' : 'numérica (tolerancia 1e-9)'}.`);
  const norm = Object.entries(r.normalized).map(([k, v]) => `${k} = \`${v}\``).join(', ');
  if (norm) out.push(`Entrada interpretada: ${norm}.`);
  out.push('', `Ejercicio \`${r.id}\` · Respuestas enviadas: ${r.progress.tries}${r.progress.solved ? ' · resuelto' : ''}${r.progress.revealed ? ' · solución consultada' : ''}`);
  out.push(`Sesión: ${r.stats.solved} resueltos de ${r.stats.attempted} (${r.stats.accuracy} %) · racha ${r.stats.streak} · mejor ${r.stats.best}`);
  if (ctx.cli && !r.correct) out.push('', `Siguiente paso: \`math-lab hint ${r.id}\` o \`math-lab solution ${r.id}\``);
  if (ctx.cli && r.correct) out.push('', 'Siguiente paso: `math-lab new`');
  return out.join('\n');
}

/** Diagrama de Venn descrito en texto: regiones sombreadas y contenido de cada región. */
function vennLines(v: VennView, indent: string): string[] {
  const out = [`${indent}Diagrama de Venn (${v.sets.join(', ')})${v.caption ? ` — ${v.caption}` : ''}:`];
  if (v.shaded.length || !v.regions?.length) out.push(`${indent}- Regiones sombreadas: ${v.shaded.length ? v.shaded.join('; ') : 'ninguna'}`);
  for (const r of v.regions ?? []) out.push(`${indent}- ${r.region}: ${r.content.join(', ')}`);
  return out;
}

/** Diagrama sagital descrito en texto: conjuntos y una flecha por línea. */
function arrowLines(a: ArrowsView, indent: string): string[] {
  const set = (xs: string[]) => `{${xs.join(', ')}}`;
  const out = [`${indent}Diagrama sagital de ${a.function}: ${a.domain.name} → ${a.codomain.name}${a.caption ? ` — ${a.caption}` : ''}`,
    `${indent}- ${a.domain.name} = ${set(a.domain.elements)}, ${a.codomain.name} = ${set(a.codomain.elements)}`,
    `${indent}- Flechas: ${a.arrows.join('; ')}`];
  if (a.highlighted) out.push(`${indent}- Resaltados: ${[...a.highlighted.domain.length ? [`en ${a.domain.name}: ${set(a.highlighted.domain)}`] : [], ...a.highlighted.codomain.length ? [`en ${a.codomain.name}: ${set(a.highlighted.codomain)}`] : []].join('; ')}`);
  return out;
}

/** Grafo de una relación descrito en texto: elementos y pares. */
function graphLines(g: GraphView, indent: string): string[] {
  const set = (xs: string[]) => `{${xs.join(', ')}}`;
  const title = g.graph ? `Grafo ${g.undirected ? 'no dirigido' : 'dirigido'} ${g.relation} con vértices ${set(g.set.elements)}` : `Grafo de la relación ${g.relation} en ${g.set.name} = ${set(g.set.elements)}`;
  const out = [`${indent}${title}${g.caption ? ` — ${g.caption}` : ''}`,
    `${indent}- ${g.graph ? (g.undirected ? 'Aristas' : 'Flechas') : 'Pares'} (${g.pairs.length}): ${g.pairs.length ? g.pairs.join('; ') : 'ninguno'}`];
  if (g.highlightedPairs) out.push(`${indent}- Resaltados: ${g.highlightedPairs.join('; ')}`);
  if (g.highlightedElements) out.push(`${indent}- Elementos resaltados: ${set(g.highlightedElements)}`);
  return out;
}

/** Programa en cada lenguaje, como bloques de código (Python y Rust, si tienen versión; si no, la razón). */
function codeLines(code: CodeListing, indent = ''): string[] {
  const block = (title: string, lang: string, src: string) => [`**${title}**`, '', '```' + lang, ...src.split('\n'), '```', ''];
  const out = [...(code.noC !== undefined ? [`**C**: ${code.noC}`, ''] : block('C', 'c', code.c)), ...block('C++', 'cpp', code.cpp)];
  if (code.java !== undefined) out.push(...block('Java', 'java', code.java));
  else if (code.noJava) out.push(`**Java**: ${code.noJava}`, '');
  if (code.py !== undefined) out.push(...block('Python', 'python', code.py));
  else if (code.noPy) out.push(`**Python**: ${code.noPy}`, '');
  if (code.rs !== undefined) out.push(...block('Rust', 'rust', code.rs));
  else if (code.noRs) out.push(`**Rust**: ${code.noRs}`, '');
  return out.slice(0, -1).map(l => (l ? indent + l : l));
}
/** Tabla Markdown (las barras dentro de una celda se escapan). */
function tableLines(t: TableSpec, indent: string): string[] {
  const row = (r: string[]) => `${indent}| ${r.map(x => x.replace(/\|/g, '\\|')).join(' | ')} |`;
  return [...(t.caption ? [`${indent}${t.caption}`, ''] : []), row(t.head), `${indent}|${t.head.map(() => ' --- ').join('|')}|`, ...t.rows.map(row)];
}

export function mdSolution(s: SolutionView): string {
  const out = [`# Solución de \`${s.id}\``, ''];
  for (const st of s.steps) {
    out.push(`${st.n}. ${st.text}`);
    if (st.math) out.push('', `   $$${st.math}$$`);
    for (const v of st.venn ?? []) out.push('', ...vennLines(v, '   '));
    if (st.arrows) out.push('', ...arrowLines(st.arrows, '   '));
    if (st.graph) out.push('', ...graphLines(st.graph, '   '));
    if (st.table) out.push('', ...tableLines(st.table, '   '));
    if (st.code) out.push('', ...codeLines(st.code, '   '));
    for (const [l, v] of Object.entries(st.byLang ?? {})) {
      const name = LANG_NAME[l] ?? l;
      if (v.text) out.push('', `   - En ${name}: ${v.text}`);
      if (v.table) out.push('', ...(v.text ? [] : [`   - En ${name}:`, '']), ...tableLines(v.table, '   '));
    }
    if (st.staff) out.push('', `   - Pentagrama: ${st.staff}`);
    if (st.flow) out.push('', '   - Diagrama de flujo:', '', '   ```text', ...st.flow.map(l => `   ${l}`), '   ```');
    if (st.heap) out.push('', '   - Memoria (nodos y apuntadores):', '', '   ```text', ...st.heap.map(l => `   ${l}`), '   ```');
    if (st.files) out.push('', '   - Archivos:', '', '   ```text', ...st.files.map(l => `   ${l}`), '   ```');
    if (st.audio) out.push('', `   - Audio: ${st.audio}`);
    if (st.trace) out.push('', ...tableLines({ head: ['Paso', 'Línea (C)', 'Qué pasa'], rows: st.trace.rows.map((r, i) => [`${i + 1}`, r.line !== undefined ? `${r.line}` : '—', r.note]) }, '   '),
      ...(st.trace.shown < st.trace.steps ? ['', `   (se muestran ${st.trace.shown} de ${st.trace.steps} pasos)`] : []),
      ...(st.trace.files ? ['', '   - Archivos al terminar:', '', '   ```text', ...st.trace.files.map(l => `   ${l}`), '   ```'] : []));
    out.push('');
  }
  out.push('## Respuesta', '', `$$${s.answer}$$`);
  return out.join('\n');
}

export function mdStats(s: StatsView): string {
  const out = [
    '# Estadísticas', '',
    `- Resueltos: ${s.solved} de ${s.attempted} (${s.accuracy} %)`,
    `- Racha actual: ${s.streak} · Mejor racha: ${s.best}`,
  ];
  if (s.review.length) {
    out.push('', 'Para repasar (menos del 80 % de precisión):');
    for (const r of s.review) out.push(`- ${r.title} (\`${r.type}\`): ${r.accuracy} %, ${r.solved} de ${r.attempted}${r.hints ? `, ${r.hints} pista(s)` : ''}`);
    out.push('', 'Practíquelos con `math-lab new --review`.');
  }
  if (s.byType.length) {
    out.push('', '| Tipo | Intentos | Resueltos | Precisión | Pistas |', '|---|---|---|---|---|');
    for (const t of s.byType) out.push(`| ${t.title} (\`${t.type}\`) | ${t.attempted} | ${t.solved} | ${t.accuracy} % | ${t.hints} |`);
  }
  if (s.recent.length) {
    out.push('', 'Historial reciente:');
    for (const h of s.recent) out.push(`- \`${h.id}\`: ${RESULT_LABEL[h.result]}, ${h.tries} respuesta(s), ${h.hints} pista(s)`);
  }
  return out.join('\n');
}

/** Formatea el resultado de un método del protocolo. */
/** Celda de tabla: las barras de las fórmulas romperían la tabla, se escriben como \vert. */
const cell = (s: string) => s.replace(/\$([^$]+)\$/g, (_, m: string) => '$' + m.replace(/\|/g, '\\vert ') + '$');
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export interface GlossaryMdOptions { title?: string; intro?: string[] }

/** Glosario en Markdown: lo usan la CLI, el recurso MCP y docs/glosario.md. */
export function mdGlossary(g: GlossaryView, o: GlossaryMdOptions = {}): string {
  const out = [`# ${o.title ?? 'Glosario de notación'}`, ''];
  if (o.intro) out.push(...o.intro, '');
  if (g.exercise) out.push(`Notación que aparece en el ejercicio \`${g.exercise}\`.`, '');
  for (const s of g.sections) {
    out.push(`## ${s.label}`, '');
    for (const e of s.entries) {
      out.push(`- $${e.notation}$ — **${e.name}.** ${e.meaning}`);
      if (e.example) out.push(`  - Ejemplo: ${e.example}`);
      const w: string[] = [];
      if (e.input?.editor) w.push(`en el editor, ${e.input.editor.map(x => `\`${x}\``).join(' o ')}`);
      if (e.input?.key) w.push(`en el teclado matemático, ${e.input.key}`);
      if (e.input?.plain) w.push(`en texto plano, ${e.input.plain.map(x => `\`${x}\``).join(', ')}`);
      if (w.length) out.push(`  - Escritura: ${w.join('; ')}.`);
    }
    out.push('');
  }
  if (g.ambiguous.length) {
    out.push('## Símbolos con varios significados', '');
    for (const a of g.ambiguous) {
      out.push(...a.uses.map(u => `- $${u.notation}$ (${lowerFirst(SECTION_LABEL[u.section])}): ${u.meaning}`));
      out.push('', a.tip, '');
    }
  }
  if (g.abbreviations.length) {
    out.push('## Abreviaturas', '', '| Abreviatura | Significado | Uso |', '|---|---|---|');
    for (const a of g.abbreviations) out.push(`| ${cell(a.abbr)} | ${cell(a.full)} | ${cell(a.usage)} |`);
    out.push('');
  }
  return out.join('\n').trimEnd();
}

export function toMarkdown(method: string, result: unknown, ctx: MdContext = {}): string {
  switch (method) {
    case 'catalog': return mdCatalog(result as Catalog, ctx);
    case 'exercise.new': case 'exercise.get': return mdExercise(result as ExerciseView, ctx);
    case 'exercise.hint': return mdHint(result as HintView);
    case 'answer.validate': return mdValidation(result as ValidationView);
    case 'answer.submit': return mdSubmit(result as SubmitView, ctx);
    case 'exercise.solution': return mdSolution(result as SolutionView);
    case 'stats.get': case 'stats.reset': return mdStats(result as StatsView);
    case 'progress.import': {
      const r = result as ImportView;
      const when = r.exportedAt ? ` (exportado el ${new Date(r.exportedAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })})` : '';
      return [`Progreso importado${when}.${r.ignored ? ` Se descartaron ${r.ignored} entradas no válidas.` : ''}`, '', mdStats(r.stats)].join('\n');
    }
    case 'syntax.guide': return (result as { guide: string }).guide;
    case 'glossary': return mdGlossary(result as GlossaryView);
    default: return '```json\n' + JSON.stringify(result, null, 2) + '\n```';
  }
}
