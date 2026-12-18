// Verificación de una función escrita por el alumno (Escritura de programas). El código se lee con el
// analizador de C, C++, Java, Python o Rust (errores de escritura y de tipos, con línea y columna), se revisa la firma y,
// si se pide, que sea recursiva; después se ejecuta con el intérprete en cada caso de prueba y se informa
// el primero que falla. Todo ocurre en el navegador, sin compilador ni conexión.
import type { CodeLang, CodeSpec } from '../domain/types';
import { setCodeChecker, type CheckResult } from './check';
import { parseProgram, CodeError, type Parsed } from '../domain/programming/parse';
import { parsePython } from '../domain/programming/parse-py';
import { parseRust } from '../domain/programming/parse-rs';
import { callText, caseText, fileSections, isTreeSt, runTest, rustSignature } from '../domain/programming/harness';
import { ioParts, signature } from '../domain/programming/writing/lib';
import { HeapError, InvalidProgram } from '../domain/programming/lang';
import { normalizeOutput } from './output';

const LANG_NAME: Record<CodeLang, string> = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' };

/** La firma esperada, en palabras: «int suma(int a[], int n)». */
export function signatureText(spec: CodeSpec, lang: CodeLang): string {
  if (lang === 'py') return `def ${spec.fn}(${spec.params.map(x => x.name).join(', ')}):`;
  if (lang === 'rs') return rustSignature(spec);
  return signature(spec, lang).replace(/^static /, '');
}

/** Explicación de un error con apuntadores (Programación 2), en los términos de cada lenguaje. */
function heapReason(e: HeapError, lang: CodeLang): string {
  const what = e.message.replace(/:.*$/, '');
  const w = lang === 'java' || lang === 'py' ? what.replace(/->/g, '.') : what;
  if (e.kind === 'null') {
    if (lang === 'java') return `usa \`${w}\` cuando el nodo es \`null\` (NullPointerException): revisa que no sea \`null\` antes de usarlo`;
    if (lang === 'py') return `usa \`${w}\` cuando el nodo es \`None\` (AttributeError): revisa que no sea \`None\` antes de usarlo`;
    return `usa \`${w}\` con un apuntador que vale \`${lang === 'cpp' ? 'nullptr' : 'NULL'}\` (el programa se detendría con un error de segmentación): revisa que no sea \`${lang === 'cpp' ? 'nullptr' : 'NULL'}\` antes de usarlo`;
  }
  if (e.kind === 'freed') return `usa \`${w}\` después de liberar ese nodo con \`${lang === 'cpp' ? 'delete' : 'free'}\` (un apuntador colgante): toma lo que necesites del nodo antes de liberarlo`;
  return `libera dos veces el mismo nodo (con \`${lang === 'cpp' ? 'delete' : 'free'}\`)`;
}

/** Una salida en una sola línea, para los mensajes: los saltos se muestran como ↵. */
const shown = (s: string) => {
  const t = s.replace(/\n+$/, '').replace(/`/g, "'");
  const one = t.length > 160 ? `${t.slice(0, 160)}…` : t;
  return one === '' ? '(nada)' : one.replace(/\n/g, ' ↵ ');
};

/** Explicación para el alumno de un error de ejecución del intérprete. */
function runtimeReason(m: string, lang: CodeLang): string {
  if (lang === 'py' && m === 'desbordamiento de int') return 'llega a un número demasiado grande (más de 2147483647): revisa el cálculo';
  if (/^índice fuera de rango \((fila|columna)\)/.test(m)) return `se sale de la matriz (${m.replace(/^índice fuera de rango \((fila|columna)\): /, (_, k: string) => `índice de ${k} fuera de rango: `)}${lang === 'rs' ? '; en Rust el programa se detiene con un error' : ''})`;
  if (lang === 'py' && /^índice fuera de rango: -/.test(m)) return 'usa un índice negativo: en estos ejercicios los índices van de 0 a len(a) - 1 (para el último, a[n - 1])';
  if (lang === 'py' && /^índice fuera de/.test(m)) return `se sale de la lista (${m.replace(/arreglo/g, 'lista')})`;
  if (lang === 'rs' && m === 'desbordamiento de int') return 'un resultado no cabe en un i32 (desbordamiento: en Rust el programa se detiene con un error)';
  if (lang === 'rs' && /^índice fuera de/.test(m)) return `se sale del arreglo (${m}; en Rust el programa se detiene con un error)`;
  if (lang === 'rs' && /^variable sin valor: /.test(m)) return `usa la variable ${m.slice(19).replace(/_\d+$/, '')} antes de darle un valor (Rust no lo permitiría)`;
  if (m === 'demasiados pasos') return 'no termina (¿un ciclo infinito?) o hace demasiados pasos';
  if (m === 'recursión demasiado profunda') return 'se llama a sí misma sin terminar (¿falta el caso base, o la llamada no se acerca a él?)';
  if (m === 'desbordamiento de int') return 'un resultado no cabe en un int (desbordamiento)';
  if (m === 'división entre cero') return 'divide entre cero';
  if (/^variable sin valor: /.test(m)) return `usa la variable ${m.slice(19)} antes de darle un valor`;
  if (/^apuntador sin valor: /.test(m)) return `usa el apuntador ${m.slice(21).replace(/_\d+$/, '')} antes de darle un valor`;
  if (/^campo sin valor: /.test(m)) return `lee el campo ${m.slice(17)} de un nodo nuevo antes de darle un valor`;
  if (/^índice fuera de/.test(m)) return `se sale del arreglo (${m})`;
  if (/termina sin return$/.test(m)) return `${m.replace(/ termina sin return$/, '')} llega al final sin return`;
  // Archivos (0.67.0), en los términos de cada lenguaje.
  const close = lang === 'c' ? 'fclose' : lang === 'java' ? 'close()' : lang === 'py' ? 'close() (o usa with)' : 'close()';
  if (/ termina sin cerrar /.test(m)) return `termina sin cerrar ${m.replace(/^.* termina sin cerrar /, '')}: ciérralo con ${close} antes de terminar (lo escrito llega al archivo al cerrarlo)`;
  if (/^se lee después del fin de /.test(m)) return `sigue leyendo cuando ya no hay nada en ${m.slice(26)}: lee en la condición del ciclo, para que se detenga al llegar al final${lang === 'java' ? ' (while (ent.hasNextInt()))' : lang === 'c' ? ' (while (fscanf(…) == 1))' : lang === 'cpp' ? ' (while (ent >> x))' : ''}`;
  if (/^el archivo .* no existe$/.test(m)) return `abre ${m.slice(11, -10)} para leer, pero ese archivo no existe: revisa el nombre`;
  if (/ se abrió para leer y se intenta escribir$/.test(m)) return `escribe en ${m.replace(/ se abrió.*$/, '')}, pero lo abrió para leer`;
  if (/ se abrió para escribir y se intenta leer$/.test(m)) return `lee de ${m.replace(/ se abrió.*$/, '')}, pero lo abrió para escribir`;
  if (/^se escribe demasiado/.test(m)) return 'escribe demasiado en un archivo (¿un ciclo que no termina?)';
  if (m === 'lee del teclado y de un archivo') return 'lee del teclado: los datos están en el archivo';
  return m;
}

/** ¿Es recursiva la función (se llama a sí misma, directamente o por medio de otra) y no usa ciclos? */
function recursionIssue(p: Parsed, fn: string): string | null {
  const reach = new Set<string>(), stack = [fn];
  while (stack.length) { const f = stack.pop()!; if (reach.has(f) || !p.info.has(f)) continue; reach.add(f); stack.push(...p.info.get(f)!.calls); }
  const looped = [...reach].filter(f => p.info.get(f)!.loops);
  if (looped.length) return `se pide una solución recursiva, sin ciclos, y ${looped[0] === fn ? fn : `${looped[0]} (que usa ${fn})`} tiene un ciclo`;
  const callsBack = [...reach].some(f => p.info.get(f)!.calls.has(fn));
  if (!callsBack) return `se pide una solución recursiva: ${fn} debe llamarse a sí misma`;
  return null;
}

export function checkCode(spec: CodeSpec, src: string, lang0: string | undefined): CheckResult {
  const l0 = lang0 === 'rust' ? 'rs' : lang0 === 'python' ? 'py' : lang0;
  const lang: CodeLang = l0 === 'cpp' || l0 === 'java' || l0 === 'py' || l0 === 'rs' ? l0 : 'c';
  const code = src.replace(/\r\n?/g, '\n');
  if (!code.trim()) return { status: 'error', message: `Escribe la función ${spec.fn} en ${LANG_NAME[lang]}.` };
  let p: Parsed;
  try {
    const links = Object.fromEntries((spec.structs ?? []).filter(s => s.links).map(s => [s.name, s.links!]));
    p = lang === 'py' ? parsePython(code, { fn: spec.fn, params: spec.params.map(x => (x.t === 'int[]' ? 'arr' : x.t === 'string' ? 'str' : x.t === 'int[][]' ? 'mat' : x.t === 'S' || x.t === 'S&' ? 'st' : x.t === 'S[]' ? 'starr' : x.t === 'P' ? 'nptr' : 'int')), st: spec.params.map(x => x.st), links }) : lang === 'rs' ? parseRust(code) : parseProgram(code, lang);
  } catch (e) {
    if (e instanceof CodeError) return { status: 'error', message: `Error en la línea ${e.line}, columna ${e.col}: ${e.message}.`.replace(/\.\.$/, '.') };
    throw e;
  }
  const sig = p.sigs.get(spec.fn);
  const want = signatureText(spec, lang);
  if (!sig) return { status: 'error', message: `No encuentro la función \`${spec.fn}\`: escríbela con esa firma, \`${want}\`.` };
  // Las estructuras deben ser las del código inicial: mismos campos, en el mismo orden.
  for (const s of spec.structs ?? []) {
    const kind = lang === 'java' || lang === 'py' ? 'la clase' : 'la estructura';
    const got = p.structs.get(s.name);
    if (!got) return { status: 'error', message: `Falta ${kind} \`${s.name}\` del código inicial (con los campos ${s.fields.join(', ')}).` };
    if (got.join() !== s.fields.join() || (s.links ?? []).join() !== (p.links.get(s.name) ?? []).join()) return { status: 'error', message: `${kind[0].toUpperCase()}${kind.slice(1)} \`${s.name}\` debe tener los campos ${[...s.fields, ...(s.links ?? [])].map(f => `\`${f}\``).join(', ')}, en ese orden, como en el código inicial.` };
  }
  if (lang === 'py') {
    // En Python la firma no lleva tipos: se revisan el número de parámetros y que devuelva un valor si se pide.
    if (sig.params.length !== spec.params.length) return { status: 'error', message: `\`${spec.fn}\` recibe ${spec.params.length} ${spec.params.length === 1 ? 'parámetro' : 'parámetros'}: \`${want}\`.` };
    if (spec.ret !== 'void' && sig.ret === 'void') return { status: 'error', message: `\`${spec.fn}\` debe devolver el resultado con \`return\`.` };
    if (spec.ret === 'P' && (sig.ret as string) !== 'ptr') return { status: 'error', message: spec.params.some(x => x.t === 'P' && isTreeSt(spec, x.st)) ? `\`${spec.fn}\` debe regresar el árbol (su raíz, o \`None\` si queda vacío) con \`return\`.` : `\`${spec.fn}\` debe regresar la lista (su primer nodo, o \`None\` si queda vacía) con \`return\`.` };
  }
  const sameParams = lang === 'py' || sig.params.length === spec.params.length && sig.params.every((x, i) => {
    const w = spec.params[i];
    // Una matriz debe tener las mismas columnas (en Java no se escriben).
    if (w.t === 'int[][]') return x.t === 'mat' && (!x.cols || x.cols === w.cols);
    // Una estructura: en Java el parámetro es el objeto (sirve por valor y por referencia).
    if (w.t === 'S[]') return x.t === 'starr' && x.st === w.st;
    if (w.t === 'S' || w.t === 'S&') return x.st === w.st && (lang === 'java' ? x.t === 'st' : x.t === (w.t === 'S' ? 'st' : 'stref'));
    if (w.t === 'P') return (x.t as string) === 'nptr' && x.st === w.st;
    return w.t === 'int[]' ? x.t === 'arr' : w.t === 'string' ? x.t === 'str' : x.t === 'int';
  });
  const okRet = lang === 'py' || (sig.ret as string) === (spec.ret === 'P' ? 'ptr' : spec.ret) || (spec.ret === 'int' && sig.ret === 'bool' && lang !== 'java' && lang !== 'rs');
  if (!sameParams || !okRet) return { status: 'error', message: `La firma de \`${spec.fn}\` debe ser \`${want}\`.` };

  // En Java y Python el objeto que recibe la función es el mismo del que llama: el parámetro se ejecuta por referencia.
  if (lang === 'java' || lang === 'py') {
    const f = p.funcs.find(g => g.name === spec.fn);
    if (f) spec.params.forEach((w, i) => { if (w.t === 'S&' && f.params[i]) f.params[i] = { ...f.params[i], t: 'S&' }; });
  }
  const share = lang === 'java' || lang === 'py';
  const tests = spec.tests;
  let passed = 0, spaceOnly = 0;
  let first: string | null = null;
  let leak: string | null = null;
  for (const t of tests) {
    const call = spec.io ? caseText(spec, t) : callText(spec, t);
    let out: string;
    let screen = '';
    try {
      const r = runTest(p.funcs, spec, t, true, lang === 'py', share);
      out = r.out;
      if (spec.io) {
        // Con archivos: lo que devolvió (o imprimió) y, debajo, lo que dejó en cada archivo que se revisa.
        const fs = fileSections(spec, r.files ?? new Map());
        if (fs.missing) { first ??= `Con \`${call}\` tu función no crea \`${fs.missing}\`: ábrelo para escribir aunque no tenga nada que guardar.`; continue; }
        screen = out.replace(/\n+$/, '');
        out = `${screen}${out.trim() ? '\n' : ''}${fs.text}`;
      }
      // En C y C++ un nodo que queda sin ningún apuntador y sin liberar es memoria perdida (una fuga).
      if ((lang === 'c' || lang === 'cpp') && r.lost?.length) leak ??= call;
    } catch (e) {
      if (e instanceof HeapError) { first ??= `Con \`${call}\` tu función ${heapReason(e, lang)}.`; continue; }
      // Una pila de JavaScript agotada (navegadores con poca pila) es una recursión demasiado profunda.
      const msg = e instanceof InvalidProgram ? e.message : e instanceof RangeError ? 'recursión demasiado profunda' : null;
      if (msg === null) throw e;
      first ??= `Con \`${call}\` tu función ${runtimeReason(msg, lang)}.`;
      continue;
    }
    const got = normalizeOutput(out), exp = normalizeOutput(t.expected);
    if (got === exp) { passed++; continue; }
    if (got.replace(/\s+/g, '') === exp.replace(/\s+/g, '')) spaceOnly++;
    if (first) continue;
    if (spec.io) {
      // El primer resultado distinto: el valor devuelto o el contenido de un archivo.
      // Lo que imprime en la pantalla, aparte del valor devuelto (el programa de prueba imprime ese valor).
      const extra = screen === '' ? [] : screen.split('\n').slice(0, spec.ret === 'void' ? undefined : -1);
      if (extra.length) { first = `Con \`${call}\` tu función imprime \`${shown(extra.join('\n'))}\` en la pantalla: el resultado va ${spec.ret === 'void' ? 'en los archivos' : 'en los archivos y en el return'}, sin imprimir nada.`; continue; }
      const e = ioParts(spec, exp), g = ioParts(spec, got);
      const bad = e.files.findIndex(([, x], k) => x !== g.files[k]?.[1]);
      first = e.ret !== null && e.ret !== g.ret ? `Con \`${call}\` debe devolver \`${shown(e.ret)}\` y tu función devuelve \`${shown(g.ret ?? '')}\`.`
        : bad >= 0 ? `Con \`${call}\`, \`${e.files[bad][0]}\` debe quedar con \`${shown(e.files[bad][1]).replace('(nada)', '(vacío)')}\` y queda con \`${shown(g.files[bad]?.[1] ?? '').replace('(nada)', '(vacío)')}\`.`
        : `Con \`${call}\` la salida debe ser \`${shown(exp)}\` y la tuya es \`${shown(got)}\`.`;
      continue;
    }
    if (spec.mode === 'ret') first = `Con \`${call}\` debe devolver \`${shown(exp)}\` y tu función devuelve \`${shown(got)}\`.`;
    else if (spec.mode === 'arr') {
      // Una matriz se imprime renglón por renglón (después del valor devuelto, si lo hay); una estructura, con
      // sus campos en una línea, y un arreglo de estructuras, una por línea.
      const ap = spec.params[spec.arg ?? 0];
      const isMat = ap?.t === 'int[][]';
      const isObj = ap?.t === 'S&' || ap?.t === 'S[]';
      const fields = spec.structs?.find(s => s.name === ap?.st)?.fields ?? [];
      const objT = (l: string) => `{${l.trim().split(/\s+/).filter(Boolean).map((x, k) => `${fields[k] ?? '?'} = ${x}`).join(', ')}}`;
      const cut = (o: string) => { const ls = o.split('\n'); return spec.ret === 'void' ? ['', ls.join('\n')] : [ls[0], ls.slice(1).join('\n')]; };
      const [er, ea] = cut(exp), [gr, ga] = cut(got);
      const row = (l: string) => `{${l.trim().split(/\s+/).filter(Boolean).join(', ')}}`;
      const val = (o: string) => isMat ? `{${o.split('\n').map(row).join(', ')}}` : row(o.replace(/\n/g, ' '));
      const objs = (o: string) => (ap?.t === 'S&' ? objT(o.split('\n')[0] ?? '') : `{${o.split('\n').filter(l => l.trim()).map(objT).join(', ')}}`);
      first = er !== gr ? `Con \`${call}\` debe devolver \`${er}\` y tu función devuelve \`${gr}\`.`
        : isObj ? `Con \`${call}\` ${ap.t === 'S&' ? `\`${ap.name}\`` : 'el arreglo'} debe quedar \`${objs(ea)}\` y queda \`${objs(ga)}\`.`
        : `Con \`${call}\` ${isMat ? 'la matriz' : 'el arreglo'} debe quedar \`${val(ea)}\` y queda \`${val(ga)}\`.`;
      // En Java y Python, t = g[j] no copia el objeto: si luego se cambian los campos de g[j], t cambia también
      // y el arreglo termina con estructuras repetidas.
      const distinct = (o: string) => new Set(o.split('\n').map(l => l.trim()).filter(Boolean)).size;
      if (ap?.t === 'S[]' && (lang === 'java' || lang === 'py') && er === gr && distinct(ga) < distinct(ea))
        first += ` En ${lang === 'java' ? 'Java' : 'Python'}, \`t = ${ap.name}[j]\` no copia la estructura: \`t\` es otro nombre para el mismo objeto, así que al cambiar los campos de \`${ap.name}[j]\` también cambia \`t\`. Intercambia los objetos completos (\`${ap.name}[j] = ${ap.name}[j + 1]\`) o crea una copia con ${lang === 'java' ? `\`new ${ap.st}(…)\`` : `\`${ap.st}(…)\``}.`;
    } else first = `Con \`${call}\` la salida debe ser \`${shown(exp)}\` y la tuya es \`${shown(got)}\`.`;
  }
  const total = tests.length;
  const count = `Pasa ${passed} de ${total} pruebas.`;
  if (passed < total) {
    if (passed + spaceOnly === total) return { status: 'partial', message: `Casi: los valores son correctos, pero no los espacios o los saltos de línea. ${first}\n\nLos espacios entre valores y los saltos de línea cuentan; los del final de cada línea no.` };
    return { status: 'wrong', message: `${first}\n\n${count}` };
  }
  if (spec.recursion) { const issue = recursionIssue(p, spec.fn); if (issue) return { status: 'partial', message: `Pasa las ${total} pruebas, pero ${issue}.` }; }
  if (leak) return { status: 'partial', message: `Pasa las ${total} pruebas, pero pierde memoria: con \`${leak}\` queda un nodo sin liberar al que ya no apunta nada (una fuga). Antes de soltar un nodo, libéralo con \`${lang === 'cpp' ? 'delete' : 'free'}\`.` };
  return { status: 'correct', message: total === 1 ? '¡Correcto! Tu función pasa la prueba.' : `¡Correcto! Tu función pasa las ${total} pruebas.` };
}

setCodeChecker(checkCode);
