// Programación 2, Unidad 5 (0.66.0): archivos binarios con estructuras (solo C y C++).
//
// fb-trace: qué imprime un programa que escribe y lee estructuras completas: escribir un arreglo de estructuras y
// volver a leerlo hasta que fread falla (básico); leer registros sueltos con fseek(k * sizeof) (normal); modificar
// un registro en su lugar: leerlo, cambiarlo, regresar y escribirlo (intermedio); el ciclo while (!feof(f)), que
// usa dos veces el último registro (difícil).
// fb-pos: tamaños y posiciones en bytes: sizeof y ftell al escribir (básico); cuántos registros tiene un archivo,
// con fseek al final y ftell (normal); SEEK_SET contra SEEK_CUR (intermedio); un fseek que no es múltiplo del
// tamaño y lee a la mitad de un registro (difícil).
// fb-errors: qué error tiene un programa que debería modificar o agregar registros: fseek en bytes y no en
// registros (falta sizeof), no regresar antes de escribir (escribe sobre el siguiente), abrir con "wb" un archivo
// que debía conservar o contar con while (!feof(f)); o ninguno.
//
// Cada campo es un int de 4 bytes y la estructura no tiene relleno: sizeof es 4 por campo. Java, Python y Rust no
// guardan estructuras byte por byte; esos programas muestran por qué (NO_BINARY en el intérprete).
import type { ChoiceOption, Exercise, Generator, Step, TableSpec, Tier } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { beach, bin, bopen, bread, bseek, bwrite, decl, fclose, feof, fld, fset, ftell, int, listingOf, not, print, run, sarr, sdecl, set, sizeOf, step, v, obj, type BFiles, type Program, type Stmt } from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { bfilesView } from '../programming/stepper';
import { forUp } from './lib';

interface Theme { st: string; fields: string[]; file: string; ids: number[]; lo: number; hi: number }
const THEMES: Theme[] = [
  { st: 'Producto', fields: ['clave', 'cantidad', 'precio'], file: 'inventario.dat', ids: [11, 12, 13, 14, 15, 16, 17, 18], lo: 2, hi: 60 },
  { st: 'Alumno', fields: ['matricula', 'nota'], file: 'alumnos.dat', ids: [301, 302, 303, 304, 305, 306, 307, 308], lo: 50, hi: 100 },
  { st: 'Cuenta', fields: ['numero', 'saldo'], file: 'cuentas.dat', ids: [71, 72, 73, 74, 75, 76, 77, 78], lo: 10, hi: 900 },
  { st: 'Caja', fields: ['folio', 'largo', 'ancho'], file: 'cajas.dat', ids: [41, 42, 43, 44, 45, 46, 47, 48], lo: 3, hi: 40 },
];
const size = (t: Theme) => 4 * t.fields.length;
/** Registros con claves crecientes y los demás campos al azar. */
function recsOf(r: Rng, t: Theme, n: number): number[][] {
  const ids = r.shuffle(t.ids).slice(0, n).sort((a, b) => a - b);
  return ids.map(id => [id, ...t.fields.slice(1).map(() => r.int(t.lo, t.hi))]);
}
const progOf = (t: Theme, main: Stmt[]): Program => ({ structs: [{ name: t.st, fields: t.fields }], funcs: [], main });
const zero = (t: Theme) => sdecl(t.st, 'reg', t.fields.map(() => int(0)));
const at = (t: Theme, k: number) => bin('*', int(k), sizeOf(t.st));
/** Lo que imprime un programa (null si se detiene). */
function outOf(p: Program, bfiles: BFiles): string | null {
  try { return run(p, { bfiles, maxSteps: 20000 }).out.replace(/\n+$/, ''); } catch { return null; }
}
const trapOut = (p: Program, bfiles: BFiles, message: string) => { const o = outOf(p, bfiles); return o === null ? [] : [{ expected: o, message }]; };
/** Tabla de los registros de un archivo: número, bytes, campos y lo que hace el programa con cada uno. */
const recsTable = (t: Theme, recs: number[][], what?: (row: number[], k: number) => string): TableSpec => ({
  head: ['Registro', 'Bytes', ...t.fields.map(c), ...(what ? ['Qué pasa'] : [])],
  rows: recs.map((row, k) => [`${k}`, `${k * size(t)} a ${(k + 1) * size(t) - 1}`, ...row.map(String), ...(what ? [what(row, k)] : [])]),
});
const SIZE = (t: Theme) => `Cada campo es un ${c('int')} de 4 bytes: ${c(`sizeof(${t.st})`)} es ${t.fields.length} × 4 = ${size(t)} bytes.`;
const FREAD = `${c('fread')} copia en la estructura los bytes de un registro completo y regresa cuántos registros leyó: 1 si pudo, 0 al llegar al final (en C++, ${c('read')} y el estado del archivo).`;
const FEOF = `${c('feof')} solo se vuelve verdadero después de una lectura que falla; cuando falla, ${c('fread')} no cambia la estructura.`;
const CPP = `En C++ es igual con ${c('read')}, ${c('write')}, ${c('seekg')} / ${c('seekp')} y ${c('tellg')} / ${c('tellp')}.`;
const retry = <T>(f: () => T): T => { for (let i = 0; ; i++) { try { return f(); } catch (e) { if (i > 50) throw e; } } };

interface Built { p: Program; bfiles?: BFiles; explain: Step[]; hint: string; traps: { expected: string; message: string }[] }

function traceEx(base: Base, b: Built, ask = '¿Qué imprime el programa?'): Exercise {
  const pre = Object.keys(b.bfiles ?? {});
  return outputExercise(base, {
    prompt: `${ask}${pre.length ? ` Al empezar, el archivo binario ${c(pre[0])} tiene los registros que se muestran.` : ''}`,
    body: b.p, ...(b.bfiles ? { bfiles: b.bfiles } : {}),
    hints: [b.hint, 'Usa el rastreo: muestra los registros de cada archivo con sus bytes y la posición de quien lee.'],
    steps: () => b.explain,
    traps: b.traps,
  });
}

// ── fb-trace: escribir y leer estructuras ──────────────────────────────────────────────────────────

/** Básico: escribir un arreglo de estructuras y volver a leerlo. */
function writeRead(r: Rng): Built {
  const t = r.pick(THEMES), n = r.int(3, 4), rows = recsOf(r, t, n);
  const f1 = t.fields[1];
  const mk = (eofLoop: boolean) => {
    const body = [step('cuantos'), set('suma', fld('reg', f1), '+=')];
    return progOf(t, [
      sarr(t.st, 'lista', rows),
      decl('int', ['cuantos', int(0)], ['suma', int(0)]),
      zero(t),
      bopen('sal', t.file, 'w'),
      forUp('i', 0, n - 1, [bwrite('sal', t.st, obj('lista', v('i')))]),
      fclose('sal'),
      bopen('ent', t.file, 'r'),
      eofLoop ? { k: 'while', c: not(feof('ent')), body: [bread('ent', t.st, 'reg'), ...body] } : beach('ent', t.st, 'reg', body),
      fclose('ent'),
      print(true, 'registros = ', v('cuantos')),
      print(true, 'suma = ', v('suma')),
    ]);
  };
  const sum = rows.reduce((a, x) => a + x[1], 0);
  return {
    p: mk(false),
    explain: [
      { text: `Se abre ${c(t.file)} con ${c('"wb"')} (vacío) y se escribe cada estructura del arreglo completa, byte por byte: ${n} registros. ${SIZE(t)}`, table: recsTable(t, rows) },
      { text: `Se cierra y se vuelve a abrir para leer. ${FREAD} El ciclo da ${n} vueltas y suma ${c(`reg.${f1}`)}: ${rows.map(x => x[1]).join(' + ')} = ${sum}.` },
    ],
    hint: `Se lee mientras ${c('fread')} regresa 1: una vuelta por registro escrito.`,
    traps: trapOut(mk(true), {}, `Así sería con ${c('while (!feof(ent))')}: ${FEOF} Aquí el ciclo usa lo que regresa ${c('fread')}, así que no repite el último.`),
  };
}

/** Normal: leer registros sueltos con fseek. */
function directRead(r: Rng): Built {
  const t = r.pick(THEMES), n = r.int(5, 6), rows = recsOf(r, t, n);
  const ks = r.shuffle(Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, 2);
  const bfiles: BFiles = { [t.file]: { st: t.st, recs: rows } };
  const f1 = t.fields[1];
  const mk = (off: number) => progOf(t, [
    zero(t),
    bopen('ent', t.file, 'r'),
    ...ks.flatMap(k => [bseek('ent', at(t, k + off)), bread('ent', t.st, 'reg'), print(true, `registro ${k}: `, fld('reg', t.fields[0]), ' ', fld('reg', f1))]),
    print(true, 'posicion: ', ftell('ent')),
    fclose('ent'),
  ]);
  const last = ks[1];
  return {
    p: mk(0), bfiles,
    explain: [
      { text: `${SIZE(t)} Los registros se cuentan desde 0: el registro ${c('k')} empieza en el byte ${c(`k * ${size(t)}`)}. ${c('fseek')} con ${c('SEEK_SET')} pone la posición ahí (contando desde el principio) y ${c('fread')} lee ese registro completo:`, table: recsTable(t, rows, (_, k) => (ks.includes(k) ? `fseek a ${k * size(t)}: se lee` : '')) },
      { text: `Después de leer el registro ${last}, la posición queda donde termina: ${c('ftell')} da ${(last + 1) * size(t)} (bytes, no registros).` },
    ],
    hint: `${c(`fseek(ent, k * sizeof(${t.st}), SEEK_SET)`)} lleva la posición al registro ${c('k')}, contando desde 0.`,
    traps: trapOut(mk(-1), bfiles, `Así sería si el registro ${c('k')} fuera el k-ésimo contando desde 1. Se cuentan desde 0: ${c(`${ks[0]} * sizeof`)} es el principio del registro ${ks[0]}.`),
  };
}

/** Intermedio: modificar un registro en su lugar. */
function updateRec(r: Rng): Built {
  const t = r.pick(THEMES), n = r.int(4, 5), rows = recsOf(r, t, n);
  const k = r.int(0, n - 2), d = r.int(2, 9) * (t.st === 'Cuenta' ? 10 : 1);
  const f0 = t.fields[0], f1 = t.fields[1];
  const bfiles: BFiles = { [t.file]: { st: t.st, recs: rows } };
  const mk = (how: 'ok' | 'skip' | 'next') => progOf(t, [
    zero(t),
    bopen('f', t.file, 'u'),
    bseek('f', at(t, k)),
    bread('f', t.st, 'reg'),
    fset('reg', f1, int(d), '+='),
    ...(how === 'skip' ? [] : [how === 'next' ? bseek('f', int(0), 'cur', true) : bseek('f', at(t, k), 'set', true), bwrite('f', t.st, 'reg')]),
    bseek('f', int(0)),
    beach('f', t.st, 'reg', [print(true, fld('reg', f0), ' ', fld('reg', f1))]),
    fclose('f'),
  ]);
  const after = rows.map((x, i) => (i === k ? [x[0], x[1] + d, ...x.slice(2)] : x));
  return {
    p: mk('ok'), bfiles,
    explain: [
      { text: `${c('"r+b"')} abre para leer y modificar: el archivo conserva lo que tiene. Se lee el registro ${k} (byte ${k * size(t)}) y se suma ${d} a ${c(`reg.${f1}`)} en la memoria: ${rows[k][1]} + ${d} = ${rows[k][1] + d}.` },
      { text: `Leer dejó la posición al final del registro ${k}; por eso se regresa con ${c('fseek')} a su principio antes de escribir, y ${c('fwrite')} lo reemplaza. Al leer todo desde el byte 0:`, table: recsTable(t, after, (_, i) => (i === k ? 'modificado' : '')) },
    ],
    hint: `Cambiar ${c('reg')} en la memoria no cambia el archivo: hay que regresar al registro y escribirlo. ${CPP}`,
    traps: [
      ...trapOut(mk('skip'), bfiles, `Así sería si no se escribiera el registro: el cambio se queda en la memoria. Aquí ${c('fwrite')} lo guarda en el archivo.`),
      ...trapOut(mk('next'), bfiles, `Así sería si se escribiera sin regresar: la posición está después del registro ${k} y ${c('fwrite')} reemplazaría el registro ${k + 1}. Aquí el ${c('fseek')} regresa al registro ${k}.`),
    ],
  };
}

/** Difícil: while (!feof(f)) usa dos veces el último registro. */
function feofLoop(r: Rng): Built {
  const t = r.pick(THEMES), n = r.int(3, 4), rows = recsOf(r, t, n);
  const f1 = t.fields[1];
  const bfiles: BFiles = { [t.file]: { st: t.st, recs: rows } };
  const body = [step('cuantos'), set('suma', fld('reg', f1), '+=')];
  const mk = (good: boolean) => progOf(t, [
    decl('int', ['cuantos', int(0)], ['suma', int(0)]),
    zero(t),
    bopen('ent', t.file, 'r'),
    good ? beach('ent', t.st, 'reg', body) : { k: 'while', c: not(feof('ent')), body: [bread('ent', t.st, 'reg'), ...body] },
    fclose('ent'),
    print(true, 'registros = ', v('cuantos')),
    print(true, 'suma = ', v('suma')),
  ]);
  const sum = rows.reduce((a, x) => a + x[1], 0), last = rows[n - 1][1];
  return {
    p: mk(false), bfiles,
    explain: [
      { text: `${FEOF} Después de leer el registro ${n - 1} (el último), ${c('feof(ent)')} todavía es falso: la posición está en el final, pero ninguna lectura ha fallado.` },
      { text: `Hay una vuelta más: ${c('fread')} falla, ${c('reg')} se queda con el último registro y se cuenta y se suma otra vez. Salen ${n + 1} registros y ${sum} + ${last} = ${sum + last}. Lo correcto es ${c('while (fread(&reg, sizeof(reg), 1, ent) == 1)')}.`, table: recsTable(t, rows, (_, k) => (k === n - 1 ? 'se suma dos veces' : 'se suma')) },
    ],
    hint: FEOF,
    traps: [
      ...trapOut(mk(true), bfiles, `Esa es la salida de un ciclo que se detiene cuando ${c('fread')} falla. Con ${c('while (!feof(ent))')} hay una vuelta de más: ${FEOF}`),
      { expected: `registros = ${n + 1}\nsuma = ${sum}`, message: `Cuando ${c('fread')} falla no deja la estructura en ceros: ${c('reg')} conserva el último registro y se suma otra vez.` },
    ],
  };
}

export const fbTrace: Generator = {
  id: 'fb-trace',
  topic: 'binfiles',
  title: 'Leer y escribir estructuras',
  description: 'Qué imprime un programa en C o C++ que guarda estructuras completas en un archivo binario: escribir un arreglo de estructuras y leerlo hasta que fread falla (básico), leer registros sueltos con fseek (normal), modificar un registro en su lugar (intermedio) y el ciclo while (!feof(f)), que usa dos veces el último registro (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return retry(() => traceEx(base, d === 1 ? directRead(r) : d === 2 ? updateRec(r) : feofLoop(r)));
  },
  generateBasic(r, seed) { return retry(() => traceEx(meta(this, seed, 1), writeRead(r))); },
};

// ── fb-pos: tamaños y posiciones ───────────────────────────────────────────────────────────────────

/** Básico: sizeof y ftell después de cada fwrite. */
function sizeWrite(r: Rng): Built {
  const t = r.pick(THEMES), n = r.int(3, 4), rows = recsOf(r, t, n), s = size(t), F = t.fields.length;
  const p = progOf(t, [
    sarr(t.st, 'lista', rows),
    decl('int', ['tam', sizeOf(t.st)]),
    print(true, 'tam = ', v('tam')),
    bopen('sal', t.file, 'w'),
    forUp('i', 0, n - 1, [bwrite('sal', t.st, obj('lista', v('i'))), print(true, ftell('sal'))]),
    fclose('sal'),
  ]);
  const seq = (m: number) => Array.from({ length: n }, (_, i) => `${(i + 1) * m}`).join('\n');
  return {
    p,
    explain: [
      { text: SIZE(t) },
      { text: `${c('ftell')} da la posición en bytes desde el principio. Cada ${c('fwrite')} escribe ${s} bytes y la posición avanza lo mismo: ${Array.from({ length: n }, (_, i) => (i + 1) * s).join(', ')}.`, table: recsTable(t, rows) },
    ],
    hint: `${c('sizeof')} y ${c('ftell')} cuentan bytes. ${CPP}`,
    traps: [
      { expected: `tam = ${s}\n${seq(1)}`, message: `${c('ftell')} cuenta bytes, no registros: cada registro mide ${s}.` },
      { expected: `tam = ${F}\n${seq(F)}`, message: `${c('sizeof')} da bytes, no campos: ${F} campos de 4 bytes son ${s}.` },
    ],
  };
}

/** Normal: cuántos registros tiene un archivo y el último. */
function countRecs(r: Rng): Built {
  const t = r.pick(THEMES), n = r.int(3, 7), rows = recsOf(r, t, n), s = size(t);
  const bfiles: BFiles = { [t.file]: { st: t.st, recs: rows } };
  const p = progOf(t, [
    zero(t),
    bopen('ent', t.file, 'r'),
    bseek('ent', int(0), 'end'),
    decl('int', ['bytes', ftell('ent')]),
    decl('int', ['n', bin('/', v('bytes'), sizeOf(t.st))]),
    print(true, 'bytes = ', v('bytes'), ', registros = ', v('n')),
    bseek('ent', bin('*', bin('-', v('n'), int(1)), sizeOf(t.st))),
    bread('ent', t.st, 'reg'),
    print(true, 'ultimo: ', fld('reg', t.fields[0])),
    fclose('ent'),
  ]);
  return {
    p, bfiles,
    explain: [
      { text: `${c('fseek(ent, 0, SEEK_END)')} lleva la posición al final, así que ${c('ftell')} da el tamaño del archivo: ${n} × ${s} = ${n * s} bytes. ${SIZE(t)} Entre ${s} salen ${n} registros.` },
      { text: `El último es el registro ${n - 1} (se cuentan desde 0): empieza en el byte ${(n - 1) * s}.`, table: recsTable(t, rows, (_, k) => (k === n - 1 ? 'el último' : '')) },
    ],
    hint: 'Al final del archivo, la posición es su tamaño en bytes; entre el tamaño de un registro da cuántos hay.',
    traps: [
      { expected: `bytes = ${n * s}, registros = ${n * s}\nultimo: ${rows[n - 1][0]}`, message: `${c('ftell')} da bytes: para contar registros se divide entre ${c('sizeof')}.` },
      { expected: `bytes = ${n * s}, registros = ${n * t.fields.length}\nultimo: ${rows[n - 1][0]}`, message: `Dividir entre 4 cuenta los ${c('int')}, no los registros: cada registro tiene ${t.fields.length}.` },
    ],
  };
}

/** Intermedio: SEEK_SET contra SEEK_CUR. */
function seekCur(r: Rng): Built {
  const t = r.pick(THEMES), n = r.int(5, 6), rows = recsOf(r, t, n), s = size(t);
  const k = r.int(0, n - 4), j = r.int(1, Math.min(2, n - k - 3));
  const bfiles: BFiles = { [t.file]: { st: t.st, recs: rows } };
  const f0 = t.fields[0];
  const mk = (from: 'cur' | 'set') => progOf(t, [
    zero(t),
    bopen('ent', t.file, 'r'),
    bseek('ent', at(t, k)),
    bread('ent', t.st, 'reg'),
    print(true, fld('reg', f0), ' en ', ftell('ent')),
    bseek('ent', at(t, j), from),
    bread('ent', t.st, 'reg'),
    print(true, fld('reg', f0), ' en ', ftell('ent')),
    fclose('ent'),
  ]);
  const second = k + 1 + j;
  return {
    p: mk('cur'), bfiles,
    explain: [
      { text: `${SIZE(t)} Se lee el registro ${k} (desde el byte ${k * s}); la lectura deja la posición en ${(k + 1) * s}.` },
      { text: `${c('SEEK_CUR')} se mueve desde donde está la posición: ${(k + 1) * s} + ${j} × ${s} = ${second * s}, el registro ${second}. Después de leerlo, la posición es ${(second + 1) * s}.`, table: recsTable(t, rows, (_, i) => (i === k ? 'primera lectura' : i === second ? 'segunda lectura' : i > k && i < second ? 'se salta' : '')) },
    ],
    hint: `${c('SEEK_SET')} cuenta desde el principio, ${c('SEEK_CUR')} desde la posición actual y ${c('SEEK_END')} desde el final.`,
    traps: trapOut(mk('set'), bfiles, `Así sería con ${c('SEEK_SET')}, que cuenta desde el principio. ${c('SEEK_CUR')} cuenta desde la posición actual, que después de la primera lectura es ${(k + 1) * s}.`),
  };
}

/** Difícil: un fseek que no es múltiplo del tamaño lee a la mitad de un registro. */
function misaligned(r: Rng): Built {
  const t = r.pick(THEMES), n = r.int(3, 4), rows = recsOf(r, t, n), s = size(t), F = t.fields.length;
  const j = r.int(1, F - 1);
  const bfiles: BFiles = { [t.file]: { st: t.st, recs: rows } };
  const p = progOf(t, [
    zero(t),
    bopen('ent', t.file, 'r'),
    bseek('ent', int(4 * j)),
    bread('ent', t.st, 'reg'),
    ...t.fields.map(f => print(true, `${f} = `, fld('reg', f))),
    print(true, 'posicion: ', ftell('ent')),
    fclose('ent'),
  ]);
  const flat = rows.flat(), got = flat.slice(j, j + F);
  const show = (vals: number[], pos: number) => [...t.fields.map((f, i) => `${f} = ${vals[i]}`), `posicion: ${pos}`].join('\n');
  return {
    p, bfiles,
    explain: [
      { text: `${c('fseek')} mueve bytes, no registros. ${4 * j} bytes son ${j === 1 ? 'un campo' : `${j} campos`} de 4 bytes, así que la posición queda a la mitad del registro 0. ${SIZE(t)}`, table: recsTable(t, rows) },
      { text: `${c('fread')} copia los ${s} bytes que siguen tal cual, sin saber dónde empieza cada registro: los números del archivo, en orden, desde el ${j + 1}.º: ${got.join(', ')}. Cada uno cae en el campo que le toca por su lugar, y la posición queda en ${4 * j} + ${s} = ${4 * j + s}.` },
    ],
    hint: `El archivo es una fila de ${c('int')} de 4 bytes, uno tras otro; la lectura toma ${F} seguidos desde la posición.`,
    traps: [
      { expected: show(rows[0], s + 4 * j), message: `La lectura no regresa al principio del registro: empieza en el byte ${4 * j}, a la mitad del registro 0.` },
      ...(n > j ? [{ expected: show(rows[j], (j + 1) * s), message: `${c(`fseek(ent, ${4 * j}, SEEK_SET)`)} mueve ${4 * j} bytes, no ${j} ${j === 1 ? 'registro' : 'registros'}: para ir al registro ${j} sería ${c(`${j} * sizeof(${t.st})`)}.` }] : []),
    ],
  };
}

export const fbPos: Generator = {
  id: 'fb-pos',
  topic: 'binfiles',
  title: 'Tamaños y posiciones',
  description: 'Tamaños y posiciones en bytes de un archivo binario en C o C++: sizeof de una estructura y ftell después de cada fwrite (básico), cuántos registros tiene un archivo con fseek al final (normal), fseek desde el principio o desde la posición actual (intermedio) y un fseek que no es múltiplo del tamaño y lee a la mitad de un registro (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return retry(() => traceEx(base, d === 1 ? countRecs(r) : d === 2 ? seekCur(r) : misaligned(r)));
  },
  generateBasic(r, seed) { return retry(() => traceEx(meta(this, seed, 1), sizeWrite(r))); },
};

// ── fb-errors: errores con archivos binarios ───────────────────────────────────────────────────────

type Kind = 'ok' | 'bytes' | 'next' | 'wipe' | 'feof';
const KIND_LABEL: Record<Kind, string> = {
  ok: 'Ninguno: hace lo que debe',
  bytes: 'Se mueve en bytes y no en registros (falta sizeof)',
  next: 'Escribe sobre el registro siguiente (no regresa)',
  wipe: 'Borra lo que tenía el archivo (abre con "wb")',
  feof: 'Usa dos veces el último registro (while (!feof))',
};
const KIND_TEX: Record<Kind, string> = { ok: 'Ninguno', bytes: 'Falta sizeof', next: 'No regresa', wipe: 'Abre con wb', feof: 'while (!feof)' };

interface Scen { purpose: string; t: Theme; bfiles: BFiles; kinds: Kind[]; build: (k: Kind) => Program; why: Record<Kind, string> }

/** Partes que comparten los escenarios. */
function parts(t: Theme, kd: Kind, k: number, d: number) {
  const f0 = t.fields[0], f1 = t.fields[1];
  const pos = kd === 'bytes' ? int(k) : at(t, k);
  const update: Stmt[] = [
    bseek('f', pos), bread('f', t.st, 'reg'), fset('reg', f1, int(d), '+='),
    kd === 'next' ? bseek('f', int(0), 'cur', true) : bseek('f', pos, 'set', true), bwrite('f', t.st, 'reg'),
  ];
  const show = (h: string): Stmt => {
    const body = [print(true, fld('reg', f0), ' ', fld('reg', f1))];
    return kd === 'feof' ? { k: 'while', c: not(feof(h)), body: [bread(h, t.st, 'reg'), ...body] } : beach(h, t.st, 'reg', body);
  };
  return { update, show };
}

/** Modificar un registro en su lugar e imprimir todos. */
function updateScen(r: Rng): Scen {
  const t = r.pick(THEMES), n = r.int(4, 5), rows = recsOf(r, t, n);
  const k = r.int(1, n - 2), d = r.int(2, 9) * (t.st === 'Cuenta' ? 10 : 1), f1 = t.fields[1];
  const build = (kd: Kind) => { const { update, show } = parts(t, kd, k, d); return progOf(t, [zero(t), bopen('f', t.file, 'u'), ...update, bseek('f', int(0)), show('f'), fclose('f')]); };
  return {
    purpose: `sumar ${d} a ${c(f1)} en el registro ${k} de ${c(t.file)} (contando desde 0) y después imprimir todos los registros`, t,
    bfiles: { [t.file]: { st: t.st, recs: rows } }, kinds: ['ok', 'bytes', 'next', 'feof'], build,
    why: {
      ok: `Va al registro ${k} con ${c(`${k} * sizeof(${t.st})`)}, lo lee, regresa al mismo lugar antes de escribirlo e imprime con un ciclo que se detiene cuando ${c('fread')} falla.`,
      bytes: `${c(`fseek(f, ${k}, SEEK_SET)`)} mueve ${k} bytes, no ${k} registros: lee y escribe a la mitad del registro 0. Falta multiplicar por ${c(`sizeof(${t.st})`)}.`,
      next: `Después de leer, la posición está al final del registro ${k}; ${c('fseek(f, 0, SEEK_CUR)')} no la mueve y ${c('fwrite')} reemplaza el registro ${k + 1}. Hay que regresar a ${c(`${k} * sizeof(${t.st})`)}.`,
      feof: `${FEOF} El ciclo ${c('while (!feof(f))')} da una vuelta de más e imprime dos veces el último registro.`,
      wipe: '',
    },
  };
}

/** Agregar un registro al final e imprimir todos. */
function appendScen(r: Rng): Scen {
  const t = r.pick(THEMES), n = r.int(2, 3), rows = recsOf(r, t, n + 1), old = rows.slice(0, n), add = rows[n];
  const build = (kd: Kind) => {
    const { show } = parts(t, kd, 0, 0);
    return progOf(t, [
      sdecl(t.st, 'nuevo', add.map(x => int(x))), zero(t),
      bopen('sal', t.file, kd === 'wipe' ? 'w' : 'a'), bwrite('sal', t.st, 'nuevo'), fclose('sal'),
      bopen('ent', t.file, 'r'), show('ent'), fclose('ent'),
    ]);
  };
  return {
    purpose: `agregar al final de ${c(t.file)} el registro ${c(`{${add.join(', ')}}`)} y después imprimir todos los registros`, t,
    bfiles: { [t.file]: { st: t.st, recs: old } }, kinds: ['ok', 'wipe', 'feof'], build,
    why: {
      ok: `Abre con ${c('"ab"')} (conserva los ${n} registros y escribe al final), cierra antes de leer e imprime con un ciclo que se detiene cuando ${c('fread')} falla.`,
      wipe: `Abre con ${c('"wb"')}: los ${n} registros que tenía se borran en cuanto se abre y solo queda el nuevo. Para agregar se usa ${c('"ab"')}.`,
      feof: `${FEOF} El ciclo ${c('while (!feof(ent))')} da una vuelta de más e imprime dos veces el último registro.`,
      bytes: '', next: '',
    },
  };
}

/** Agregar un registro, modificar otro e imprimir todos. */
function bothScen(r: Rng): Scen {
  const t = r.pick(THEMES), n = r.int(3, 4), rows = recsOf(r, t, n + 1), old = rows.slice(0, n), add = rows[n];
  const k = r.int(1, n - 1), d = r.int(2, 9) * (t.st === 'Cuenta' ? 10 : 1), f1 = t.fields[1];
  const build = (kd: Kind) => {
    const { update, show } = parts(t, kd, k, d);
    return progOf(t, [
      sdecl(t.st, 'nuevo', add.map(x => int(x))), zero(t),
      bopen('sal', t.file, kd === 'wipe' ? 'w' : 'a'), bwrite('sal', t.st, 'nuevo'), fclose('sal'),
      bopen('f', t.file, 'u'), ...update, bseek('f', int(0)), show('f'), fclose('f'),
    ]);
  };
  return {
    purpose: `agregar al final de ${c(t.file)} el registro ${c(`{${add.join(', ')}}`)}, sumar ${d} a ${c(f1)} en el registro ${k} (contando desde 0) e imprimir todos los registros`, t,
    bfiles: { [t.file]: { st: t.st, recs: old } }, kinds: ['ok', 'bytes', 'next', 'wipe', 'feof'], build,
    why: {
      ok: `Agrega con ${c('"ab"')}, va al registro ${k} con ${c(`${k} * sizeof(${t.st})`)}, regresa antes de escribir e imprime con un ciclo que se detiene cuando ${c('fread')} falla.`,
      bytes: `${c(`fseek(f, ${k}, SEEK_SET)`)} mueve ${k} bytes, no ${k} registros: lee y escribe a la mitad del registro 0. Falta multiplicar por ${c(`sizeof(${t.st})`)}.`,
      next: `Después de leer, la posición está al final del registro ${k}; ${c('fseek(f, 0, SEEK_CUR)')} no la mueve y ${c('fwrite')} reemplaza el registro ${k + 1}.`,
      wipe: `Abre con ${c('"wb"')} para agregar: los ${n} registros se borran y solo queda el nuevo. Para agregar se usa ${c('"ab"')}.`,
      feof: `${FEOF} El ciclo ${c('while (!feof(f))')} imprime dos veces el último registro.`,
    },
  };
}

function errorsEx(r: Rng, d: Tier | 0, base: Base): Exercise {
  const sc = d === 0 ? updateScen(r) : d === 1 ? (r.bool() ? updateScen(r) : appendScen(r)) : d === 2 ? appendScen(r) : bothScen(r);
  const kind: Kind = r.int(0, 5) === 0 ? 'ok' : r.pick(sc.kinds.filter(x => x !== 'ok'));
  const p = sc.build(kind);
  const good = outOf(sc.build('ok'), sc.bfiles), got = outOf(p, sc.bfiles);
  if (good === null || got === null) throw new Error(`fb-errors: ${kind} se detiene`);
  if (kind !== 'ok' && got === good) throw new Error(`fb-errors: ${kind} imprime lo mismo`);
  const others = r.shuffle((Object.keys(KIND_LABEL) as Kind[]).filter(x => x !== kind)).slice(0, 3);
  const all = r.shuffle([kind, ...others]);
  const options: ChoiceOption[] = all.map((x, i) => ({ id: 'abcd'[i], label: KIND_LABEL[x] }));
  const code = listingOf(p, { bfiles: sc.bfiles });
  const steps: Step[] = [{ text: sc.why[kind] }];
  if (kind !== 'ok') steps.push({ text: `Por eso imprime ${c(got.replace(/\n/g, ' ⏎ '))} en lugar de ${c(good.replace(/\n/g, ' ⏎ '))}.` });
  steps.push(...execStep(code));
  return {
    ...base,
    prompt: `El programa debería ${sc.purpose}. ¿Qué error tiene?`,
    given: [`Al empezar, el archivo binario ${c(sc.t.file)} tiene los registros que se muestran. ${SIZE(sc.t)}`],
    files: bfilesView(p, sc.bfiles),
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(kind)].id },
    answerTex: `\\text{${KIND_TEX[kind].replace(/[{}]/g, '')}}`,
    hints: [`Revisa cada ${c('fseek')}: cuántos bytes mueve y desde dónde. Revisa también el modo de cada apertura y la condición del ciclo que lee.`, `${FREAD} ${FEOF}`],
    steps,
  };
}

export const fbErrors: Generator = {
  id: 'fb-errors',
  topic: 'binfiles',
  title: 'Errores con archivos binarios',
  description: 'Identificar el error de un programa en C o C++ con un archivo binario (fseek en bytes y no en registros, escribir sin regresar al registro que se leyó, abrir con "wb" un archivo que debía conservar o leer con while (!feof(f))) o ver que no tiene: al modificar un registro (básico), también al agregar uno (normal e intermedio) y al agregar uno y modificar otro (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return retry(() => errorsEx(r, d, base));
  },
  generateBasic(r, seed) { return retry(() => errorsEx(r, 0, meta(this, seed, 1))); },
};

export const binfilesGenerators: readonly Generator[] = [fbTrace, fbPos, fbErrors];
