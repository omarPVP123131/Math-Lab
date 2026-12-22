// Diagramas de flujo de un programa con su código (0.63.0). El rastreo paso a paso dibuja, junto al listado, el
// diagrama de main y de cada función; cada símbolo lleva el texto de su línea en el lenguaje de la pestaña (la
// condición de un if o de un while, el encabezado de un for, la instrucción), así que el diagrama y el código
// dicen exactamente lo mismo. Las líneas salen de las mismas marcas que usa el rastreo para saber qué línea se
// ejecuta (marks.ts), y cada símbolo guarda qué instrucciones representa (`ids`) para resaltarlo en cada paso.
//
// Formas: óvalo (Inicio, Fin, el encabezado de una función y cada return, donde el camino termina),
// paralelogramo (leer o imprimir), rectángulo (proceso), proceso predefinido (una instrucción que llama a una
// función del programa), rombo (if, while y do-while) y hexágono (el encabezado completo de un for o de un
// «Para»). En Python, Rust y pseudocódigo el do-while se escribe con la condición para salir (`if not c: break`,
// `Hasta Que`), así que su rombo pregunta eso y la rama Sí es la que termina el ciclo.
import type { CodeListing, FlowNode, FlowSpec, ViewLang } from '../types';
import type { Catch, Func, Program, Stmt } from './lang';
import type { LineMap } from './marks';

/** Identificadores de Inicio y Fin de main (los pasos de inicio y fin del rastreo). */
export const START_ID = -1, END_ID = -2;

const C_LIKE = new Set<ViewLang>(['c', 'cpp', 'java']);

/** Texto entre el paréntesis que abre después de `from` y el que le corresponde. */
function inParens(t: string, from: number): string | null {
  const a = t.indexOf('(', from);
  if (a < 0) return null;
  let depth = 0;
  for (let i = a; i < t.length; i++) {
    if (t[i] === '(') depth++;
    else if (t[i] === ')' && --depth === 0) return t.slice(a + 1, i);
  }
  return null;
}

/** Una línea sin sangría ni la sintaxis de los bloques (llaves, `;` final, `:` de Python). */
export function bare(lang: ViewLang, line: string): string {
  let t = line.trim();
  if (lang !== 'py' && lang !== 'ps') t = t.replace(/^\}\s*/, '').replace(/\s*\{$/, '').replace(/;$/, '');
  if (lang === 'py') t = t.replace(/:$/, '');
  return t;
}

/** Rust: `let Some(nodo) = cab else { return 0; };` (lo que en C es `if (cab == NULL) return 0;`). */
const LET_ELSE = /^let Some\((?:mut )?\w+\) = (.+?) else \{ (.*?);? \};?$/;
/** La misma forma en varias líneas: `let Some(nodo) = cab else {` … `};`. */
const LET_ELSE_OPEN = /^let Some\((?:mut )?\w+\) = (.+?) else \{$/;

/** Condición de un if, while o do (o la expresión de un switch) a partir de su línea. */
export function condText(lang: ViewLang, line: string): { text: string; inv?: boolean } {
  const raw = line.trim();
  if (C_LIKE.has(lang)) {
    const t = raw.replace(/^\}\s*/, '').replace(/^else\s+/, '');
    const m = /^(if|while|switch)\b/.exec(t);
    const inner = m ? inParens(t, m[1].length) : null;
    if (inner !== null) return { text: inner };
    return { text: bare(lang, raw) };
  }
  if (lang === 'py') {
    const t = raw.replace(/:$/, '');
    const m = /^(?:if|elif|while|match) (.*)$/.exec(t);
    if (m) return { text: m[1] };
    return { text: t };
  }
  if (lang === 'rs') {
    const le = LET_ELSE.exec(raw) ?? LET_ELSE_OPEN.exec(raw);
    if (le) return { text: `${le[1]}.is_none()` };
    const t = raw.replace(/^\}\s*/, '').replace(/^else\s+/, '').replace(/\s*\{$/, '');
    const m = /^(?:if|while|match) (.*)$/.exec(t);
    if (m) return { text: m[1] };
    return { text: t };
  }
  // Pseudocódigo
  let m = /^(?:SiNo )?Si (.*) Entonces$/.exec(raw);
  if (m) return { text: m[1] };
  m = /^Mientras (.*) Hacer$/.exec(raw);
  if (m) return { text: m[1] };
  m = /^Hasta Que (.*)$/.exec(raw);
  if (m) return { text: m[1], inv: true };
  m = /^Segun (.*) Hacer$/.exec(raw);
  if (m) return { text: m[1] };
  return { text: raw };
}

/** Sin el comentario al final de la línea (`// …` o `# …`, fuera de las comillas). */
export function noComment(lang: ViewLang, line: string): string {
  const mark = lang === 'py' ? '#' : lang === 'ps' ? null : '//';
  if (!mark) return line;
  let q: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '\\') i++; else if (ch === q) q = null; }
    else if (ch === '"' || ch === "'") q = ch;
    else if (line.startsWith(mark, i)) return line.slice(0, i).trimEnd();
  }
  return line;
}

/** Texto de una instrucción simple. */
function stmtText(lang: ViewLang, line: string): string {
  if (lang === 'rs') { const le = LET_ELSE.exec(line.trim()); if (le) return le[2]; }
  return bare(lang, noComment(lang, line));
}

/** ¿Es la línea de una estructura de control (if, ciclo, switch) en ese lenguaje? */
export function isControl(lang: ViewLang, line: string): boolean {
  const t = line.trim();
  if (lang === 'ps') return /^(SiNo Si|Si|Mientras|Para|Repetir|Hasta Que|Segun)\b/.test(t);
  if (lang === 'py') return /^(if|elif|while|for|match)\b/.test(t);
  if (lang === 'rs' && (LET_ELSE.test(t) || LET_ELSE_OPEN.test(t))) return true;
  return /^(\}\s*)?(else\s+)?(if|while|for|do|switch|loop|match)\b/.test(t);
}

/** ¿La expresión o instrucción llama a una función del programa? */
function callsUser(x: unknown, names: Set<string>): boolean {
  if (!x || typeof x !== 'object') return false;
  if (Array.isArray(x)) return x.some(y => callsUser(y, names));
  const o = x as Record<string, unknown>;
  if ((o.k === 'call' && names.has(o.f as string)) || o.k === 'mcall' || o.k === 'pcall') return true;
  for (const [key, v] of Object.entries(o)) {
    if (key === 'then' || key === 'els' || key === 'body' || key === 'cases') continue;
    if (v && typeof v === 'object' && callsUser(v, names)) return true;
  }
  return false;
}

class NoFlow extends Error {}

/** ¿Termina el camino al final de estas instrucciones (return en todas las ramas)? */
export function stops(ns: FlowNode[]): boolean {
  const last = ns[ns.length - 1];
  if (!last) return false;
  if (last.k === 'ret') return true;
  if (last.k === 'jump') return true;
  if (last.k === 'if') return stops(last.yes) && stops(last.no);
  return false;
}

/**
 * Diagramas de main y de cada función en cada lenguaje del listado que tenga líneas. `idOf` da el número de cada
 * instrucción o función (el mismo que usa el rastreo en cada paso).
 */
export function codeFlows(prog: Program, l: CodeListing, maps: Partial<Record<ViewLang, LineMap>>, idOf: (o: object) => number): Partial<Record<ViewLang, FlowSpec[]>> {
  const names = new Set(prog.funcs.map(f => f.name));
  const out: Partial<Record<ViewLang, FlowSpec[]>> = {};
  for (const lang of Object.keys(maps) as ViewLang[]) {
    const m = maps[lang]!;
    const text = l[lang];
    if (text === undefined) continue;
    const lines = text.split('\n');
    const lineAt = (k: number | undefined) => (k === undefined ? undefined : lines[k]);
    const runLine = (o: object) => lineAt(m.run.get(o));
    const condLine = (o: object) => lineAt(m.cond.get(o) ?? m.run.get(o));

    // Instrucciones sin línea propia en este lenguaje (free en Java o Python): el rastreo marca la línea de la
    // instrucción que las contiene, así que el diagrama las suma al símbolo de esa instrucción.
    const orphans: number[][] = [];
    const withOrphans = <T extends { ids?: number[] }>(make: () => T): T => {
      orphans.push([]);
      const n = make();
      const extra = orphans.pop()!;
      if (extra.length) n.ids = [...(n.ids ?? []), ...extra];
      return n;
    };
    // Todas las instrucciones dentro de una (para dibujarla como un solo símbolo).
    const allIds = (x: Stmt): number[] => {
      const o = x as unknown as Record<string, unknown>;
      const kids = (['then', 'els', 'body'] as const).flatMap(k => (Array.isArray(o[k]) ? (o[k] as Stmt[]) : []));
      if (x.k === 'switch') x.cases.forEach(c => kids.push(...c.body));
      if (x.k === 'for') { if (x.init) kids.push(x.init); if (x.upd) kids.push(x.upd); }
      return [idOf(x), ...kids.flatMap(allIds)];
    };
    const conv = (ss: Stmt[]): FlowNode[] => ss.flatMap(one);
    const one = (s: Stmt): FlowNode[] => {
      const id = idOf(s);
      // Una estructura de control que este lenguaje escribe en una sola línea sin control (Rust: drop(cab) en
      // lugar del ciclo que libera la lista) es un solo proceso.
      if (s.k === 'if' || s.k === 'while' || s.k === 'do' || s.k === 'for' || s.k === 'switch') {
        const k = s.k === 'for' ? m.cond.get(s) : m.cond.get(s) ?? m.run.get(s);
        if (k !== undefined && !isControl(lang, lines[k])) {
          return [{ k: 'proc', text: stmtText(lang, lines[k]), ids: allIds(s) }];
        }
      }
      switch (s.k) {
        case 'if': {
          const ln = condLine(s);
          if (ln === undefined) throw new NoFlow(`if sin línea en ${lang}`);
          return [withOrphans(() => ({ k: 'if' as const, text: condText(lang, ln).text, yes: conv(s.then), no: conv(s.els ?? []), ids: [id] }))];
        }
        case 'while': {
          const ln = condLine(s);
          if (ln === undefined) throw new NoFlow(`while sin línea en ${lang}`);
          return [withOrphans(() => ({ k: 'loop' as const, test: 'pre' as const, text: condText(lang, ln).text, body: conv(s.body), ids: [id] }))];
        }
        case 'do': {
          const ln = condLine(s);
          if (ln === undefined) throw new NoFlow(`do sin línea en ${lang}`);
          const ct = condText(lang, ln);
          // Python y Rust: `if not c: break` / `if !(c) { break; }` (la condición para salir).
          const inv = ct.inv || ((lang === 'py' || lang === 'rs') && /^\s*if /.test(ln));
          return [withOrphans(() => ({ k: 'loop' as const, test: 'post' as const, text: ct.text, body: conv(s.body), ids: [id], ...(inv ? { inv: true } : {}) }))];
        }
        case 'for': {
          const kc = m.cond.get(s);
          if (kc === undefined) throw new NoFlow(`for sin línea en ${lang}`);
          const ki = s.init ? m.run.get(s.init) : undefined, ku = s.upd ? m.run.get(s.upd) : undefined;
          const head = bare(lang, lines[kc]);
          const isHead = /^(for|Para)\b/.test(head);
          const ids = [id];
          const before: FlowNode[] = [], after: FlowNode[] = [];
          if (s.init) {
            if (ki === undefined || ki === kc) ids.push(idOf(s.init));
            else before.push(...one(s.init));
          }
          if (s.upd) {
            if (ku === undefined || ku === kc) ids.push(idOf(s.upd));
            else after.push(...one(s.upd));
          }
          return [...before, withOrphans((): FlowNode => {
            const body = [...conv(s.body), ...after];
            return isHead
              ? { k: 'loop', test: 'head', text: noComment(lang, head).replace(/\s+Hacer$/, ''), body, ids }
              : { k: 'loop', test: 'pre', text: condText(lang, lines[kc]).text, body, ids };
          })];
        }
        case 'feach': {
          // Leer renglón por renglón (0.65.0): un ciclo con la condición de su línea (fscanf(…) == 1, ent >> x,
          // ent.hasNextInt(), let Some(Ok(linea)) = ent.next()); en Python, el encabezado del for en un hexágono.
          const ln = condLine(s);
          if (ln === undefined) throw new NoFlow(`ciclo de lectura sin línea en ${lang}`);
          const head = lang === 'py';
          return [withOrphans(() => ({ k: 'loop' as const, test: head ? 'head' as const : 'pre' as const, text: head ? noComment(lang, bare(lang, ln)) : condText(lang, ln).text, body: conv(s.body), ids: [id] }))];
        }
        case 'lfor': case 'dfor': case 'cfor': case 'lreffor': {
          // (0.77.0) Para cada elemento de la lista: el encabezado del for en un hexágono, como un for de Python.
          const ln = condLine(s);
          if (ln === undefined) throw new NoFlow(`for de cada elemento sin línea en ${lang}`);
          return [withOrphans(() => ({ k: 'loop' as const, test: 'head' as const, text: noComment(lang, bare(lang, ln)).replace(/\s*[{:]\s*$/, ''), body: conv(s.body), ids: [id] }))];
        }
        case 'try': {
          // (0.75.0) El cuerpo del try; después, un rombo de opción múltiple con la excepción que salió (una rama por
          // catch, en orden, y «ninguna») y al final el finally (una sola vez: el rastreo marca ahí sus dos caminos).
          const head = (x: Catch) => { const ln = runLine(x); return ln === undefined ? (x.ex ?? 'Exception') : noComment(lang, ln).trim().replace(/^\}\s*/, '').replace(/\s*\{$/, '').replace(/:$/, ''); };
          const body = conv(s.body);
          const sw = withOrphans(() => ({
            k: 'switch' as const, text: '¿Salió una excepción?', ids: [id, ...s.catches.map(idOf)],
            cases: [...s.catches.map(x => ({ label: head(x), body: conv(x.body) })), { label: 'ninguna', body: [] }],
          }));
          return [...body, sw, ...(s.fin ? conv(s.fin) : [])];
        }
        case 'switch': {
          const ln = condLine(s);
          if (ln === undefined) throw new NoFlow(`switch sin línea en ${lang}`);
          const dflt = lang === 'ps' ? 'De otro modo' : lang === 'py' || lang === 'rs' ? '_' : 'default';
          return [withOrphans(() => ({
            k: 'switch' as const, text: condText(lang, ln).text, ids: [id],
            cases: s.cases.map(cs => ({ label: cs.dflt ? dflt : cs.labels.join(lang === 'py' ? ' | ' : lang === 'rs' ? ' | ' : ', '), body: conv(cs.body.filter(x => x.k !== 'break')) })),
          }))];
        }
        default: {
          const ln = runLine(s);
          // Sin línea en este lenguaje (una declaración sin valor en Python, free en Java): no se dibuja.
          if (ln === undefined) { orphans[orphans.length - 1]?.push(id); return []; }
          if (s.k === 'decl' && s.vars.every(x => !x.init)) return [];
          // Una cadena sin valor (char nombre[20];): sin símbolo, pero su paso del rastreo cae en el siguiente.
          if (s.k === 'str' && s.cap !== undefined && s.value === '') { orphans[orphans.length - 1]?.push(id); return []; }
          const t = stmtText(lang, ln);
          if (s.k === 'ret') return [{ k: 'ret', text: t, ids: [id] }];
          if (s.k === 'break' || s.k === 'continue') return [{ k: 'jump', text: t, ids: [id], brk: s.k === 'break' }];
          if (s.k === 'print' || s.k === 'pexc' || s.k === 'read' || s.k === 'fprint' || s.k === 'fread') return [{ k: 'io', text: t, ids: [id] }];
          if (s.k === 'exec' || s.k === 'mexec' || callsUser(s, names)) return [{ k: 'call', text: t, ids: [id] }];
          return [{ k: 'proc', text: t, ids: [id] }];
        }
      }
    };

    const fnFlow = (f: Func, owner?: string): FlowSpec | null => {
      const hl = runLine(f);
      if (hl === undefined) return null;
      const header = lang === 'py' ? bare(lang, hl).replace(/^def /, '') : lang === 'rs' ? bare(lang, hl).replace(/^(pub )?fn /, '') : lang === 'ps' ? hl.trim() : bare(lang, hl);
      orphans.push([]);
      const body = conv(f.body);
      const extra = orphans.pop()!;
      return { fn: owner ? `${owner}.${f.name}` : f.name, code: true, nodes: [{ k: 'term', text: noComment(lang, header), ids: [idOf(f), ...extra] }, ...body, ...(stops(body) ? [] : [{ k: 'term' as const, text: 'Fin' }])] };
    };

    try {
      // Lo que no tiene símbolo al principio de main (una cadena sin valor) cae en Inicio, como en las funciones.
      orphans.push([]);
      const mainBody = conv(prog.main);
      const mainExtra = orphans.pop()!;
      const specs: FlowSpec[] = [{ fn: 'main', code: true, nodes: [{ k: 'term', text: 'Inicio', ids: [START_ID, ...mainExtra] }, ...mainBody, { k: 'term', text: 'Fin', ids: [END_ID] }] }];
      for (const f of prog.funcs) { const sp = fnFlow(f); if (sp) specs.push(sp); }
      for (const d of prog.structs ?? []) for (const meth of d.methods ?? []) { const sp = fnFlow(meth, d.name); if (sp) specs.push(sp); }
      out[lang] = specs;
    } catch (e) {
      if (!(e instanceof NoFlow)) throw e;
    }
  }
  return out;
}
