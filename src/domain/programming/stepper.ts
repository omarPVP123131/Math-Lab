// Rastreo paso a paso (0.49.0): ejecuta el programa de un listado y guarda, después de cada instrucción y en
// cada condición, la línea que se ejecutó (en los cinco lenguajes), la pila de llamadas con sus variables y
// arreglos, y la salida hasta ese momento. La solución lo muestra como un depurador (componente Stepper).
import type { CallNode, CodeListing, ExecFrame, ExecSpec, FileView, HeapView, ViewLang } from '../types';
import { codeFlows, END_ID, START_ID } from './flowcode';
import { binPos } from './files-view';
import { bytesInts, intBytes, emit, emitProgram, finEsc, programOf, RANGE, run, TWIN, Uncaught, usesFiles, valStr, type BFiles, type FileSnap, type Func, type HeapSnap, type Program, type Stmt } from './lang';
import { emitPython } from './python';
import { emitRust } from './rust';
import { emitPseudo } from './pseudo';
import { withMarks, type LineMap } from './marks';
import { isTree } from './heap-view';

/** `código` en línea para los textos. */
const c = (s: string) => `\`${s}\``;

type StepFrame = ExecFrame;

/** Pasos como máximo (un ciclo largo se corta: el rastreo es para seguir programas cortos). */
export const MAX_FRAMES = 500;
/** Llamadas como máximo en el árbol de llamadas (con más, el árbol ya no se puede seguir). */
export const MAX_CALLS = 80;
const LANGS: ViewLang[] = ['c', 'cpp', 'java', 'py', 'rs', 'ps'];

/** Padre de cada instrucción (otra instrucción o la función), para dar línea a las que no tienen la suya. */
function parents(p: Program): Map<object, object> {
  const par = new Map<object, object>();
  const walk = (ss: Stmt[], up: object) => {
    for (const s of ss) {
      par.set(s, up);
      if (s.k === 'if') { walk(s.then, s); walk(s.els ?? [], s); }
      else if (s.k === 'while' || s.k === 'do' || s.k === 'feach' || s.k === 'lfor' || s.k === 'dfor' || s.k === 'cfor' || s.k === 'lreffor') walk(s.body, s);
      else if (s.k === 'for') { if (s.init) walk([s.init], s); if (s.upd) walk([s.upd], s); walk(s.body, s); }
      else if (s.k === 'switch') for (const k of s.cases) walk(k.body, s);
      // (0.75.0) un catch y el finally tienen su línea; sus instrucciones cuelgan de ellos
      else if (s.k === 'try') { walk(s.body, s); for (const k of s.catches) { par.set(k, s); walk(k.body, k); } if (s.fin) { par.set(s.fin, s); walk(s.fin, s.fin); const fe = finEsc(s); par.set(fe, s); walk(fe, fe); } }
    }
  };
  const fn = (f: Func) => walk(f.body, f);
  p.funcs.forEach(fn);
  (p.structs ?? []).forEach(d => (d.methods ?? []).forEach(fn));
  walk(p.main, p);
  return par;
}

/** Línea de cada instrucción en cada lenguaje: el listado se vuelve a escribir con marcas y debe salir idéntico. */
function lineMaps(l: CodeListing, p: Program, full: boolean, body: boolean, name: string): Partial<Record<ViewLang, LineMap>> {
  const write: Record<ViewLang, () => string> = {
    c: () => (body ? emit(p.main, 'c', full) : emitProgram(p, 'c')),
    cpp: () => (body ? emit(p.main, 'cpp', full) : emitProgram(p, 'cpp')),
    java: () => (body ? emit(p.main, 'java', full) : emitProgram(p, 'java')),
    py: () => emitPython(p, full),
    rs: () => emitRust(p, full),
    ps: () => emitPseudo(p, full, name),
  };
  const out: Partial<Record<ViewLang, LineMap>> = {};
  for (const lang of LANGS) {
    const text = l[lang];
    if (text === undefined) continue;
    try {
      const m = withMarks(write[lang]);
      if (m.text === text) out[lang] = m.lines;
    } catch { /* sin líneas en ese lenguaje */ }
  }
  return out;
}

const shown = (s: string) => s.replace(/\n/g, '↵');

/** Lo que cambió en la memoria entre dos pasos, como «`m = 0`, `a[1] = 32`» (con la función si no es la actual). */
function changes(before: ExecFrame['stack'], after: ExecFrame['stack']): string[] {
  const outC: string[] = [];
  const top = after.length - 1;
  after.forEach((fr, k) => {
    const old = before[k] && before[k].fn === fr.fn ? before[k] : null;
    if (!old) return;
    const where = k === top ? '' : ` (en ${fr.fn})`;
    for (const v of fr.vars) {
      const o = old.vars.find(x => x.name === v.name && x.kind === v.kind);
      if (v.cells) {
        if (!o?.cells || o.cells.length !== v.cells.length) { outC.push(c(`${v.name} = {${v.cells.join(', ')}}`) + where); continue; }
        v.cells.forEach((x, i) => { if (o.cells![i] !== x) outC.push(c(`${v.name}[${i}] = ${x}`) + where); });
      } else if (v.rows) {
        if (!o?.rows || o.rows.length !== v.rows.length) { outC.push(c(v.name) + ' se crea' + where); continue; }
        v.rows.forEach((r, i) => r.forEach((x, j) => { if (o.rows![i]?.[j] !== x) outC.push(c(v.kind === 'objs' ? `${v.name}[${i}].${x}` : `${v.name}[${i}][${j}] = ${x}`) + where); }));
      } else if (v.fields) {
        v.fields.forEach(([f, x], i) => { if (o?.fields?.[i]?.[1] !== x) outC.push(c(x.startsWith('→ ') ? `${v.name}.${f} ${x}` : `${v.name}.${f} = ${x}`) + where); });
      } else if (!o && v.text === '?') outC.push(c(v.name) + ' (todavía sin valor)' + where);
      else if (!o || o.text !== v.text) outC.push(c(v.kind === 'ref' ? `${v.name} ${v.text}` : `${v.name} = ${v.text}`) + where);
    }
  });
  return outC;
}

/** Nodos cuyos datos lee una impresión (p->dato con p un apuntador de la función actual), en orden. */
function printedNodes(s: Stmt, h: HeapView): number[] {
  const out: number[] = [];
  const walk = (x: unknown) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { x.forEach(walk); return; }
    const o = x as { k?: string; p?: { k?: string; name?: string } };
    if (o.k === 'nf' && o.p?.k === 'pv') {
      const v = h.vars.find(q => !q.fn && q.name === o.p!.name);
      if (v && typeof v.to === 'number' && !out.includes(v.to)) out.push(v.to);
      return;
    }
    if (Object.getPrototypeOf(x) === Object.prototype) for (const y of Object.values(x)) walk(y);
  };
  if (s.k === 'print') walk(s);
  return out;
}

/** Renglones de un texto (sin el vacío que deja el salto de línea final). */
const linesOf = (t: string) => (t === '' ? [] : t.replace(/\n$/, '').split('\n'));
/** Archivos para la vista (0.65.0). */
/** Las vistas de los archivos binarios que existen al empezar (0.66.0), con los campos de su estructura. */
export const bfilesView = (prog: Program, bf: BFiles): FileView[] => filesView(Object.entries(bf).map(([name, b]) => ({ name, text: intBytes(b.recs.flat()), pending: '', open: [], bin: { fields: (prog.structs ?? []).find(d => d.name === b.st)?.fields } })));
export const filesView = (fs: FileSnap[]): FileView[] => fs.map(f => (f.bin ? binView(f) : { name: f.name, lines: linesOf(f.text), pending: linesOf(f.pending), open: f.open.map(o => ({ ...o })) }));
/** Un archivo binario (0.66.0): los registros completos (si ya se sabe qué estructura guarda) y lo que sobra. */
function binView(f: FileSnap): FileView {
  const fields = f.bin!.fields, size = fields ? 4 * fields.length : 0;
  const recsOf = (t: string) => (size ? Array.from({ length: Math.floor(t.length / size) }, (_, i) => bytesInts(t, i * size, size / 4)) : []);
  return {
    name: f.name, lines: [], pending: [], open: f.open.map(o => ({ ...o })),
    bin: { ...(fields ? { fields } : {}), size, bytes: f.text.length, recs: recsOf(f.text), extra: size ? f.text.length % size : f.text.length, pend: recsOf(f.pending), pendBytes: f.pending.length },
  };
}

/** Nota de un paso con archivos (0.65.0): qué hizo la instrucción con el archivo que tiene abierto `h`. */
function fileNote(s: Stmt, path: string | undefined, cond?: boolean): string {
  const f = path ? c(path) : 'el archivo';
  switch (s.k) {
    case 'fopen':
      if (s.bin) {
        return s.mode === 'r' ? `Se abre ${f} (binario) para leer: ${c(s.h)} empieza en el byte 0.`
          : s.mode === 'u' ? `Se abre ${f} (binario) para leer y modificar: conserva lo que tiene y ${c(s.h)} empieza en el byte 0.`
          : s.mode === 'w' ? `Se abre ${f} (binario) para escribir: queda vacío (si ya tenía algo, se borra).`
          : `Se abre ${f} (binario) para agregar: los registros que se escriban van al final.`;
      }
      return s.mode === 'r' ? `Se abre ${f} para leer: ${c(s.h)} empieza en el primer renglón.`
        : s.mode === 'w' ? `Se abre ${f} para escribir: queda vacío (si ya tenía algo, se borra).`
        : `Se abre ${f} para agregar: lo que se escriba va después de lo que ya tiene.`;
    case 'fclose': return `Se cierra ${f} (${c(s.h)} ya no lo puede usar).`;
    case 'fprint': return `Se escribe en ${f}: queda en el búfer y llega al disco al cerrarlo.`;
    case 'fread': return s.rec ? `Se leen de ${f} los bytes de una estructura completa (${c(`sizeof(${s.rec.st})`)}) y se copian en ${c(s.rec.o.obj)}.` : `Se lee un renglón de ${f}.`;
    case 'feach':
      if (s.rec) return cond ? `Se leyó una estructura completa de ${f}: se ejecuta el cuerpo.` : `Ya no quedan bytes en ${f}: la lectura falla (la estructura no cambia) y el ciclo termina.`;
      return cond === undefined ? `Se lee el siguiente renglón de ${f}.` : cond ? `Quedan renglones en ${f}: se lee el siguiente.` : `Ya no quedan renglones en ${f}: el ciclo termina.`;
    case 'fwrite': return `Se escriben en ${f} los bytes de ${c(s.rec.o.obj)} (una estructura ${c(s.rec.st)} completa).`;
    case 'fseek': return `Se mueve la posición de ${f} ${s.from === 'set' ? 'desde el principio' : s.from === 'cur' ? 'desde donde estaba' : 'desde el final'}.`;
    default: return '';
  }
}

/** Memoria con nodos para el diagrama, con los nombres de los campos del nodo. */
export function heapView(p: Program, h: HeapSnap): HeapView {
  const d = (p.structs ?? []).find(x => x.links);
  return { fields: d?.fields ?? [], links: d?.links ?? [], nodes: h.nodes.map(n => ({ ...n, vals: n.vals.map(String) })), vars: h.vars };
}

/** Rastreo del programa de un listado; null si el listado no viene de un programa o el programa no corre. */
export function traceOf(l: CodeListing): ExecSpec | null {
  const info = programOf(l);
  if (!info) return null;
  const { prog, full, body } = info;
  const maps = lineMaps(l, prog, full, body, info.ps ?? 'Programa');
  if (!Object.keys(maps).length) return null;
  const par = parents(prog);
  const lineOf = (node: object, cond: boolean): Partial<Record<ViewLang, number>> => {
    const r: Partial<Record<ViewLang, number>> = {};
    for (const lang of LANGS) {
      const m = maps[lang];
      if (!m) continue;
      let n: object | undefined = node, k: number | undefined = cond ? m.cond.get(node) ?? m.run.get(node) : m.run.get(node);
      // (0.75.0) una copia del finally sin línea propia (en Java y Python) usa la del original
      const tw = k === undefined ? TWIN.get(node) : undefined;
      if (tw) k = cond ? m.cond.get(tw) ?? m.run.get(tw) : m.run.get(tw);
      while (k === undefined && n) { n = par.get(n); if (n) k = m.run.get(n) ?? m.cond.get(n); }
      if (k !== undefined) r[lang] = k;
    }
    return r;
  };
  // Cada instrucción y cada función con un número: el diagrama de flujo marca con él sus símbolos (0.63.0).
  const ids = new Map<object, number>();
  const idOf = (o: object) => { let k = ids.get(o); if (k === undefined) { k = ids.size; ids.set(o, k); } return k; };
  let flows: ExecSpec['flows'];
  try { flows = codeFlows(prog, l, maps, idOf); } catch { flows = undefined; }
  // Árbol de llamadas: la pila de llamadas abiertas (sin main) y, por llamada, cuándo aparece, regresa y se borra.
  const calls: CallNode[] = [];
  const open: number[] = [];
  const frames: StepFrame[] = [{ kind: 'start', line: {}, note: 'Inicio: todavía no se ha ejecutado nada.', stack: [{ fn: 'main', vars: [] }], out: '', reads: [], fl: START_ID, cn: -1, ...(info.files || info.bfiles || usesFiles(prog) ? { files: [...Object.entries(info.files ?? {}).map(([name, t]) => ({ name, lines: linesOf(t), pending: [], open: [] })), ...bfilesView(prog, info.bfiles ?? {})] } : {}) }];
  let truncated = false;
  let prevOut = '';
  let seen: number[] = [];
  /** Archivo que tiene abierto cada variable de archivo («función/variable» → nombre del archivo). */
  const hpath = new Map<string, string>();
  let res: ReturnType<typeof run>;
  let stopped: Uncaught | null = null;
  try {
    res = run(prog, {
      ...(info.input ? { input: info.input } : {}),
      ...(info.files ? { files: info.files } : {}),
      ...(info.bfiles ? { bfiles: info.bfiles } : {}),
      onStep: (e, stack, out, heapNow, filesNow) => {
        if (frames.length >= MAX_FRAMES) { truncated = true; return; }
        // Las llamadas que ya regresaron (su marco ya no está en la pila) se cierran en este paso.
        const st = stack();
        const depth = st.length - 1 - (e.k === 'call' ? 1 : 0);
        while (open.length > depth) calls[open.pop()!].to = frames.length;
        if (e.k === 'call') { open.push(calls.length); calls.push({ parent: open.length > 1 ? open[open.length - 2] : -1, fn: e.f.name, label: e.label, from: frames.length }); }
        if (e.k === 'ret' && open.length) { const cn = calls[open[open.length - 1]]; cn.retAt = frames.length; if (e.value !== null) cn.ret = e.value; }
        // Una declaración sin valor inicial (int i, j;) no hace nada que se vea, y en Python no tiene línea.
        if (e.k === 'run' && e.s.k === 'decl' && e.s.vars.every(x => !x.init)) return;
        const top = st.length - 1;
        let note = '';
        let line: Partial<Record<ViewLang, number>> = {};
        let reads: [number, string, number][] = [];
        switch (e.k) {
          case 'run':
            line = lineOf(e.s, false);
            if (e.s.k === 'break') note = c('break') + ': el ciclo termina.';
            else if (e.s.k === 'continue') note = c('continue') + ': se pasa a la siguiente vuelta.';
            else if (e.s.k === 'read') { const x = st[top].vars.find(q => q.name === (e.s as { name: string }).name); note = `Se lee del teclado: ${c(x?.text ?? '?')} se guarda en ${c((e.s as { name: string }).name)}.`; }
            else if (e.s.k === 'exec' || e.s.k === 'mexec') note = `La llamada terminó: se sigue en ${c(st[top].fn)}.`;
            else if (e.s.k === 'fopen' || e.s.k === 'fclose' || e.s.k === 'fprint' || e.s.k === 'fread' || e.s.k === 'feach' || e.s.k === 'fwrite' || e.s.k === 'fseek') {
              const h = e.s.h;
              if (e.s.k === 'fopen') { const fv0 = filesNow(); const f0 = fv0?.find(x => x.open.some(o => o.h === h && !o.fn)); if (f0) hpath.set(`${st[top].fn}/${h}`, f0.name); }
              note = fileNote(e.s, hpath.get(`${st[top].fn}/${h}`));
              // Al cerrar un archivo en el que se escribió, lo del búfer llega al disco.
              if (e.s.k === 'fclose') { const prevFiles = frames[frames.length - 1].files; const p0 = prevFiles?.find(x => x.name === hpath.get(`${st[top].fn}/${h}`)); if (p0?.bin && p0.bin.pend.length) note += ` Lo que estaba en el búfer (${p0.bin.pend.length === 1 ? '1 registro' : `${p0.bin.pend.length} registros`}) se guarda en el disco.`; else if (p0 && p0.pending.length) note += ` Lo que estaba en el búfer (${p0.pending.length === 1 ? '1 renglón' : `${p0.pending.length} renglones`}) se guarda en el disco.`; }
              // Archivos binarios (0.66.0): dónde quedó la posición.
              if (e.s.k === 'fseek' || (e.s.k === 'fread' && e.s.rec)) { const fv1 = filesView(filesNow() ?? []).find(x => x.name === hpath.get(`${st[top].fn}/${h}`)); const o1 = fv1?.open.find(o => o.h === h); if (fv1?.bin && o1?.at !== undefined) note += ` Queda en la ${binPos(fv1, o1.at).text}.`; }
            }
            break;
          case 'cond': {
            line = lineOf(e.s, true);
            const v = e.value ? '**verdadera**' : '**falsa**';
            if (e.s.k === 'if') note = `La condición es ${v}: ${e.value ? 'se ejecuta el bloque del if' : e.s.els ? 'se ejecuta el else' : 'se salta el bloque'}.`;
            else if (e.s.k === 'feach') note = fileNote(e.s, hpath.get(`${st[top].fn}/${e.s.h}`), e.value);
            else note = `La condición del ciclo es ${v}: ${e.value ? 'se ejecuta el cuerpo' : 'el ciclo termina'}.`;
            // Celdas leídas: en el marco actual o, si el nombre es una referencia, en el arreglo al que apunta.
            reads = e.reads.map(({ name, i }): [number, string, number] => {
              const v0 = st[top].vars.find(x => x.name === name);
              return v0?.kind === 'ref' && v0.to ? [v0.to[0], v0.to[1], i] : [top, name, i];
            });
            break;
          }
          case 'switch':
            line = lineOf(e.s, true);
            note = `La expresión vale ${e.value}: ${e.caseIndex < 0 ? 'ningún caso coincide' : 'se salta al caso que coincide'}.`;
            break;
          case 'call':
            line = lineOf(e.f, false);
            note = `Se llama a ${c(e.label)}: se crea un marco nuevo en la pila con sus parámetros.`;
            break;
          case 'note':
            line = lineOf(e.s, false);
            note = e.text;
            break;
          case 'ret':
            line = lineOf(e.s, false);
            note = e.value !== null ? `${c(st[top].fn)} devuelve ${c(e.value)}; al regresar, su marco se borra.` : `Termina ${c(st[top].fn)}; al regresar, su marco se borra.`;
            break;
        }
        if (e.k === 'run') {
          const ch = changes(frames[frames.length - 1].stack, st);
          if (ch.length) note = `${note ? note + ' ' : ''}${ch.length > 6 ? `Cambian ${ch.length} valores: ${ch.slice(0, 6).join(', ')}…` : `Ahora ${ch.join(', ')}`}.`;
        }
        const grew = out.length > prevOut.length;
        if (grew) note = `${note ? note + ' ' : ''}Imprime ${c(shown(out.slice(prevOut.length)))}.`;
        prevOut = out;
        const hs = heapNow();
        const hv = hs ? heapView(prog, hs) : undefined;
        // Al regresar un apuntador (el nodo nuevo, la lista o el árbol que queda), lo que regresa todavía no está
        // enganchado en ningún lado, pero no se perdió: lo recibe quien llamó a la función.
        if (hv && e.k === 'ret' && typeof e.ptr === 'number') {
          const byId = new Map(hv.nodes.map(n => [n.id, n]));
          const keep = (id: number | null) => { const n = id === null ? undefined : byId.get(id); if (!n || !n.lost) return; n.lost = false; n.links.forEach(keep); };
          keep(e.ptr);
          hv.vars = [...hv.vars, { name: 'devuelve', to: e.ptr }];
        }
        // Árboles (0.64.0): los nodos que imprime un recorrido, en orden; una impresión sin datos de nodos (el salto
        // de línea entre dos recorridos) empieza la cuenta de nuevo.
        if (hv && isTree(hv)) {
          if (grew && e.k === 'run') {
            const got = printedNodes(e.s, hv);
            if (got.length) for (const nid of got) { if (!seen.includes(nid)) seen.push(nid); }
            else seen = [];
          }
          if (seen.length) hv.seen = seen.slice();
        }
        // (0.75.0) la copia del finally que se ejecuta cuando sale una excepción se marca en el símbolo del original
        const node = e.k === 'call' ? e.f : e.s, fl = ids.get(node) ?? ids.get(TWIN.get(node) ?? node);
        const fs = filesNow();
        frames.push({
          kind: e.k === 'note' ? 'run' : e.k, line, note, stack: st, out, reads, ...(hv ? { heap: hv } : {}), ...(fs ? { files: filesView(fs) } : {}),
          ...(fl !== undefined ? { fl } : {}), ...(e.k === 'cond' ? { br: e.value ? 'y' as const : 'n' as const } : {}),
          cn: open.length ? open[open.length - 1] : -1,
        });
      },
    });
  } catch (e) {
    // (0.75.0) Una excepción que nadie atrapa detiene el programa: el rastreo termina ahí.
    if (!(e instanceof Uncaught)) return null;
    stopped = e;
  }
  if (frames.length < 2) return null;
  if (stopped) res = { calls: stopped.calls } as unknown as ReturnType<typeof run>;
  const last = frames[frames.length - 1];
  while (open.length) calls[open.pop()!].to = frames.length;
  frames.push({ kind: 'end', line: {}, note: truncated ? `Aquí se corta el rastreo (más de ${MAX_FRAMES} pasos).` : stopped ? (stopped.ex === RANGE ? `${stopped.message.replace(/^./, x => x.toUpperCase())} con un error (lo que faltaba ya no se ejecuta).` : `Ninguna función atrapó ${c(stopped.ex)}: el programa se detiene con un error (lo que faltaba ya no se ejecuta).`) : 'Fin del programa.', stack: last.stack.slice(0, 1), out: last.out, reads: [], ...(last.heap ? { heap: { ...last.heap, vars: last.heap.vars.filter(x => !x.fn) } } : {}), ...(last.files ? { files: last.files } : {}), fl: END_ID, cn: -1 });
  // Lo que regresa una función de listas se escribe con la lista completa (3 → 5 → NULL), como en la tabla de llamadas.
  calls.forEach((cn, k) => { const row = res.calls[k]; if (row?.retText) cn.ret = row.retText; else if (row && row.ret !== null && cn.ret === undefined) cn.ret = valStr(row.ret); });
  const spec: ExecSpec = { frames, truncated };
  if (flows && Object.keys(flows).length) spec.flows = flows;
  if (calls.length >= 2 && calls.length <= MAX_CALLS) spec.calls = calls;
  // Sin árbol (una sola llamada o demasiadas) los pasos no dicen en qué llamada van.
  else for (const f of spec.frames) delete f.cn;
  return spec;
}
