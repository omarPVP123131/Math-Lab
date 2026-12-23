// Contratos del dominio de ejercicios. Sin dependencias de la interfaz.
import type { CS } from '../core/complex/complex';
import type { Q } from '../core/numbers/rational';
import type { Poly } from '../core/numbers/poly';
import type { ExpSum } from '../core/numbers/expsum';
import type { RatFn } from '../core/numbers/ratfn';
import type { PolyExp } from '../core/numbers/polyexp';

/**
 * Función de n que se compara por sus valores: exponenciales (geométrica), fracciones de polinomios
 * (armónica, sumas telescópicas) o polinomios por potencias (fórmulas cerradas de la inducción).
 */
export type NTarget = ExpSum | RatFn | PolyExp;
import type { Surd } from '../core/numbers/surd';
import type { SetAst } from '../core/parsing';
import type { RealSet } from '../core/sets/intervals';
import type { Rng } from './rng';

/**
 * Nivel de un ejercicio (desde 0.35.0, cuatro): Básico, Normal, Intermedio y Difícil. Los generadores trabajan
 * con tres grados (`Tier`): Normal, Intermedio y Difícil son los grados 1, 2 y 3, y Básico toma los ejercicios
 * más sencillos del grado 1 (ver `levels.ts`).
 */
export type Difficulty = 1 | 2 | 3 | 4;
/** Grado interno de un generador: 1 (Normal), 2 (Intermedio) o 3 (Difícil). */
export type Tier = 1 | 2 | 3;
export const DIFFICULTIES: readonly Difficulty[] = [1, 2, 3, 4];
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { 1: 'Básico', 2: 'Normal', 3: 'Intermedio', 4: 'Difícil' };
/** Qué tiene cada nivel, en una frase (para el título de los botones y la documentación). */
export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  1: 'los casos más directos, con números chicos y pocos pasos',
  2: 'ejercicios completos de un solo procedimiento',
  3: 'casos que combinan ideas o tienen trampas',
  4: 'problemas de examen exigentes',
};
/**
 * Materias (áreas de las matemáticas). Cada una agrupa temas y vive en su propia carpeta
 * (src/domain/<área>/), con sus generadores y su cargador por tema. Una materia sin temas se muestra como
 * «Próximamente». Para añadir un tema a
 * una materia: su tipo de temas, sus etiquetas, su entrada en AREA_TOPICS y su carpeta
 * (véase docs/arquitectura.md).
 */
export type Area = 'algebra' | 'calculus' | 'geometry' | 'intro' | 'programming' | 'prog2' | 'prog3' | 'music';
export const AREA_LABEL: Record<Area, string> = { algebra: 'Álgebra superior', calculus: 'Cálculo', geometry: 'Geometría analítica', intro: 'Introducción a la programación', programming: 'Programación 1', prog2: 'Programación 2', prog3: 'Programación 3', music: 'Teoría musical' };
/** Nombre corto, para el selector de materia. */
export const AREA_SHORT: Record<Area, string> = { algebra: 'Álgebra', calculus: 'Cálculo', geometry: 'Geometría', intro: 'Introducción', programming: 'Programación 1', prog2: 'Programación 2', prog3: 'Programación 3', music: 'Música' };
/** Segmento de la dirección de la página de cada materia (#materia/<segmento>). */
export const AREA_SLUG: Record<Area, string> = { algebra: 'algebra', calculus: 'calculo', geometry: 'geometria', intro: 'introduccion-programacion', programming: 'programacion', prog2: 'programacion-2', prog3: 'programacion-3', music: 'teoria-musical' };
/** Resumen de cada materia, para su página. */
export const AREA_BLURB: Record<Area, string> = {
  algebra: 'Conjuntos, relaciones, funciones, progresiones, binomio, inducción, números complejos y polinomios.',
  calculus: 'Dominio y límites, reglas de derivación y sus aplicaciones, integral definida y técnicas de integración (sustitución, por partes y trigonométricas).',
  geometry: 'Recta, circunferencia, parábola, elipse e hipérbola; vectores, producto punto y cruz; ecuaciones paramétricas; recta y plano en el espacio, con sus distancias e intersecciones. Cada solución trae su gráfica.',
  intro: 'Para quien nunca ha programado: qué es un algoritmo, cómo guarda los datos una computadora (binario, hexadecimal, tipos de dato), variables, operadores, diagramas de flujo, decisiones, ciclos, subprocesos y pseudocódigo, con cada programa también en C, C++, Java, Python y Rust; al final, traducir al lenguaje que elijas y escribir tus primeros programas, calificados con casos de prueba.',
  programming: 'Programas en C, C++, Java, Python y Rust: lectura y rastreo (expresiones, decisiones, ciclos, funciones, arreglos, apuntadores, estructuras, búsqueda y ordenamiento) y escritura de funciones verificadas con casos de prueba.',
  prog2: 'Estructuras de datos y programación orientada a objetos en C, C++, Java, Python y Rust, con el diagrama de la memoria en cada paso: estructuras enlazadas y recursión; lectura, rastreo, detección de errores (fugas, apuntadores colgantes) y escritura de funciones verificadas con casos de prueba.',
  prog3: 'Programación orientada a objetos avanzada y estructuras de datos avanzadas en C++, Java, Python, Rust y C: clases abstractas e interfaces (traits en Rust) y excepciones (Result en Rust), y después genéricos, colecciones, complejidad, tablas hash, montículos y grafos.',
  music: 'Del pentagrama a la armonía: lectura en todas las claves, ritmo y compases, intervalos, escalas, armaduras, acordes, armonía, contrapunto, bajo cifrado y entrenamiento auditivo, con el nivel que piden los exámenes de ingreso a la Facultad de Música y a los conservatorios.',
};
export const AREA_ORDER: readonly Area[] = ['algebra', 'calculus', 'geometry', 'intro', 'programming', 'prog2', 'prog3', 'music'];
export const areaBySlug = (slug: string): Area | undefined => AREA_ORDER.find(a => AREA_SLUG[a] === slug);

export type AlgebraTopic = 'complex' | 'sets' | 'relations' | 'functions' | 'sequences' | 'binomial' | 'induction' | 'polynomials';
export type CalculusTopic = 'limits' | 'derivatives' | 'applications' | 'integrals' | 'techniques';
export type GeometryTopic = 'line' | 'circle' | 'parabola' | 'conics' | 'vectors' | 'parametric' | 'line3d' | 'plane' | 'quadrics' | 'polar' | 'coords3d';
/** Introducción a la programación (desde 0.55.0). */
export type IntroTopic = 'algorithms' | 'numbers' | 'variables' | 'operators' | 'flowcharts' | 'decisions' | 'repetition' | 'subprocesses' | 'translate' | 'firstprogs';
export type ProgrammingTopic = 'expressions' | 'conditionals' | 'loops' | 'routines' | 'arrays' | 'matrices' | 'pointers' | 'structs' | 'sorting' | 'writing';
/** Programación 2 (desde 0.60.0). */
export type Prog2Topic = 'dynmem' | 'linked' | 'stacks' | 'stackapps' | 'reclists' | 'divide' | 'trees' | 'bst' | 'files' | 'binfiles' | 'classes' | 'encapsulation' | 'inheritance' | 'polymorphism';
/** Programación 3 (desde 0.74.0). */
export type Prog3Topic = 'abstract' | 'exceptions' | 'generics' | 'lists' | 'maps' | 'patterns' | 'observer' | 'complexity' | 'hashing' | 'heaps' | 'graphs' | 'advsort';
export type MusicTopic = 'reading' | 'rhythm' | 'intervals' | 'scales' | 'keys' | 'chords' | 'harmony' | 'chromatic' | 'counterpoint' | 'figured' | 'form' | 'ear';
export type Topic = AlgebraTopic | CalculusTopic | GeometryTopic | IntroTopic | ProgrammingTopic | Prog2Topic | Prog3Topic | MusicTopic;
export const TOPIC_LABEL: Record<Topic, string> = { complex: 'Números complejos', sets: 'Álgebra de conjuntos', relations: 'Relaciones de equivalencia', functions: 'Funciones', sequences: 'Progresiones', binomial: 'Teorema del binomio', induction: 'Inducción matemática', polynomials: 'Polinomios', limits: 'Dominio y límites', derivatives: 'Reglas de derivación', applications: 'Aplicaciones de la derivada', integrals: 'Integral definida', techniques: 'Técnicas de integración', algorithms: 'Algoritmos', numbers: 'Datos y sistemas numéricos', variables: 'Variables, asignación, entrada y salida', operators: 'Operadores y expresiones', flowcharts: 'Diagramas de flujo', decisions: 'Decisiones', repetition: 'Estructuras de repetición', subprocesses: 'Subprocesos', translate: 'Del pseudocódigo al lenguaje', firstprogs: 'Primeros programas', expressions: 'Tipos, operadores y expresiones', conditionals: 'Estructuras de decisión', loops: 'Ciclos', routines: 'Funciones y recursión', arrays: 'Arreglos y cadenas', matrices: 'Matrices', pointers: 'Apuntadores y referencias', structs: 'Estructuras y clases', sorting: 'Búsqueda y ordenamiento', writing: 'Escritura de programas', dynmem: 'Memoria dinámica', linked: 'Listas enlazadas', stacks: 'Pilas y colas', stackapps: 'Aplicaciones de pilas y colas', reclists: 'Recursión en listas', divide: 'Divide y vencerás y vuelta atrás', trees: 'Árboles binarios', bst: 'Árboles binarios de búsqueda', files: 'Archivos de texto', binfiles: 'Archivos binarios', classes: 'Clases y objetos', encapsulation: 'Encapsulamiento', inheritance: 'Herencia', polymorphism: 'Polimorfismo', abstract: 'Clases abstractas e interfaces', exceptions: 'Excepciones', generics: 'Genéricos y plantillas', lists: 'Colecciones: listas', maps: 'Colecciones: mapas y conjuntos', patterns: 'Patrones de diseño', observer: 'Patrón observador', complexity: 'Complejidad de algoritmos', hashing: 'Tablas hash', heaps: 'Montículos y colas de prioridad', graphs: 'Grafos', advsort: 'Ordenamientos avanzados', reading: 'Lectura en claves', rhythm: 'Figuras, compases y ritmo', intervals: 'Intervalos', scales: 'Escalas y grados', keys: 'Armaduras y tonalidades', chords: 'Acordes', harmony: 'Armonía diatónica', chromatic: 'Armonía cromática y modulación', counterpoint: 'Contrapunto por especies', figured: 'Bajo cifrado', form: 'Forma y análisis', ear: 'Entrenamiento auditivo', line: 'La recta', circle: 'La circunferencia', parabola: 'La parábola', conics: 'Elipse, hipérbola y ecuación general', vectors: 'Vectores', parametric: 'Ecuaciones paramétricas', line3d: 'Recta en el espacio', plane: 'El plano', quadrics: 'Superficies cuádricas', polar: 'Coordenadas polares', coords3d: 'Coordenadas cilíndricas y esféricas' };
/** Temas de cada área, en orden de presentación. */
export const AREA_TOPICS: Record<Area, readonly Topic[]> = {
  algebra: ['sets', 'relations', 'functions', 'sequences', 'binomial', 'induction', 'complex', 'polynomials'],
  calculus: ['limits', 'derivatives', 'applications', 'integrals', 'techniques'],
  geometry: ['line', 'circle', 'parabola', 'conics', 'vectors', 'parametric', 'line3d', 'plane', 'quadrics', 'polar', 'coords3d'],
  intro: ['algorithms', 'numbers', 'variables', 'operators', 'flowcharts', 'decisions', 'repetition', 'subprocesses', 'translate', 'firstprogs'],
  programming: ['expressions', 'conditionals', 'loops', 'routines', 'arrays', 'matrices', 'pointers', 'structs', 'sorting', 'writing'],
  prog2: ['dynmem', 'linked', 'stacks', 'stackapps', 'reclists', 'divide', 'trees', 'bst', 'files', 'binfiles', 'classes', 'encapsulation', 'inheritance', 'polymorphism'],
  prog3: ['abstract', 'exceptions', 'generics', 'lists', 'maps', 'patterns', 'observer', 'complexity', 'hashing', 'heaps', 'graphs', 'advsort'],
  music: ['reading', 'rhythm', 'intervals', 'scales', 'keys', 'chords', 'harmony', 'chromatic', 'counterpoint', 'figured', 'form', 'ear'],
};
/**
 * Unidades de cada materia: bloques de temas con un título, para ordenar la página de la materia y el
 * panel lateral. Cubren todos los temas de AREA_TOPICS, en el mismo orden.
 */
export interface Unit { title: string; topics: readonly Topic[] }
export const AREA_UNITS: Record<Area, readonly Unit[]> = {
  algebra: [
    { title: 'Conjuntos, relaciones y funciones', topics: ['sets', 'relations', 'functions'] },
    { title: 'Sucesiones e inducción', topics: ['sequences', 'binomial', 'induction'] },
    { title: 'Números complejos y polinomios', topics: ['complex', 'polynomials'] },
  ],
  calculus: [
    { title: 'Límites y derivadas', topics: ['limits', 'derivatives', 'applications'] },
    { title: 'Integración', topics: ['integrals', 'techniques'] },
  ],
  geometry: [
    { title: 'Geometría analítica plana', topics: ['line', 'circle', 'parabola', 'conics'] },
    { title: 'Vectores y ecuaciones paramétricas', topics: ['vectors', 'parametric'] },
    { title: 'Recta y plano en el espacio', topics: ['line3d', 'plane'] },
    { title: 'Superficies en el espacio', topics: ['quadrics'] },
    { title: 'Coordenadas polares, cilíndricas y esféricas', topics: ['polar', 'coords3d'] },
  ],
  intro: [
    { title: 'Cómo piensa una computadora', topics: ['algorithms', 'numbers'] },
    { title: 'Variables y expresiones', topics: ['variables', 'operators'] },
    { title: 'Diagramas de flujo y decisiones', topics: ['flowcharts', 'decisions'] },
    { title: 'Ciclos y subprocesos', topics: ['repetition', 'subprocesses'] },
    { title: 'Del pseudocódigo al lenguaje', topics: ['translate', 'firstprogs'] },
  ],
  programming: [
    { title: 'Fundamentos', topics: ['expressions', 'conditionals', 'loops', 'routines'] },
    { title: 'Datos en memoria', topics: ['arrays', 'matrices', 'pointers', 'structs'] },
    { title: 'Algoritmos y escritura', topics: ['sorting', 'writing'] },
  ],
  prog2: [
    { title: 'Memoria dinámica y listas enlazadas', topics: ['dynmem', 'linked'] },
    { title: 'Pilas y colas', topics: ['stacks', 'stackapps'] },
    { title: 'Recursión', topics: ['reclists', 'divide'] },
    { title: 'Árboles binarios y de búsqueda', topics: ['trees', 'bst'] },
    { title: 'Archivos', topics: ['files', 'binfiles'] },
    { title: 'Programación orientada a objetos', topics: ['classes', 'encapsulation'] },
    { title: 'Herencia y polimorfismo', topics: ['inheritance', 'polymorphism'] },
  ],
  prog3: [
    { title: 'Clases abstractas e interfaces', topics: ['abstract'] },
    { title: 'Excepciones', topics: ['exceptions'] },
    { title: 'Genéricos y plantillas', topics: ['generics'] },
    { title: 'Colecciones', topics: ['lists', 'maps'] },
    { title: 'Patrones de diseño', topics: ['patterns', 'observer'] },
    { title: 'Complejidad', topics: ['complexity'] },
    { title: 'Tablas hash', topics: ['hashing'] },
    { title: 'Montículos', topics: ['heaps'] },
    { title: 'Grafos', topics: ['graphs'] },
    { title: 'Ordenamientos avanzados', topics: ['advsort'] },
  ],
  music: [
    { title: 'Lectura y ritmo', topics: ['reading', 'rhythm'] },
    { title: 'Intervalos, escalas y tonalidades', topics: ['intervals', 'scales', 'keys'] },
    { title: 'Acordes, armonía y contrapunto', topics: ['chords', 'harmony', 'chromatic', 'counterpoint', 'figured'] },
    { title: 'Forma y oído', topics: ['form', 'ear'] },
  ],
};
/** Una materia está disponible si tiene al menos un tema. */
export const areaAvailable = (a: Area): boolean => AREA_TOPICS[a].length > 0;
/** Orden de presentación de todos los temas (barra lateral, práctica mixta, catálogo). */
export const TOPIC_ORDER: readonly Topic[] = AREA_ORDER.flatMap(a => AREA_TOPICS[a]);
export const areaOf = (t: Topic): Area => AREA_ORDER.find(a => AREA_TOPICS[a].includes(t))!;

/** Una variable en el rastreo paso a paso (ver programming/lang.ts, VarView). */
export interface ExecVar {
  name: string;
  kind: 'val' | 'arr' | 'mat' | 'str' | 'obj' | 'objs' | 'ref' | 'map' | 'set';
  text: string;
  cells?: string[];
  rows?: string[][];
  fields?: [string, string][];
  shared?: boolean;
  /** referencia: marco e índice de lo que señala */
  to?: [number, string];
  /** this: nombre en C (en Python y Rust es self) */
  cName?: string;
}
/** Un paso del rastreo: líneas por lenguaje, nota, pila (de main a la función actual), salida y celdas leídas. */
export interface ExecFrame {
  kind: string;
  line: Partial<Record<ViewLang, number>>;
  note: string;
  stack: { fn: string; vars: ExecVar[] }[];
  out: string;
  reads: [number, string, number][];
  /** Programación 2: los nodos del montón y los apuntadores, para dibujarlos como cajas y flechas */
  heap?: HeapView;
  /** (0.63.0) instrucción que se ejecuta, para resaltar su símbolo en el diagrama de flujo (`ids` de FlowNode) */
  fl?: number;
  /** (0.63.0) en una condición, la rama que se toma: Sí (`y`) o No (`n`) */
  br?: 'y' | 'n';
  /** (0.63.0) llamada actual en el árbol de llamadas (índice en `ExecSpec.calls`; -1: main) */
  cn?: number;
  /** (0.65.0) archivos de texto: lo que hay en el disco, lo que sigue en el búfer y quién los tiene abiertos */
  files?: FileView[];
}
/**
 * Un archivo de texto en un momento del programa (0.65.0): sus renglones en el disco, los que se escribieron y siguen
 * en el búfer (llegan al disco al cerrar el archivo) y las variables que lo tienen abierto, con su modo (leer,
 * escribir desde cero o agregar) y, al leer, el índice del renglón que sigue (igual al número de renglones: ya no
 * queda nada); `fn`, la función de una variable que no es de la función actual.
 */
/**
 * Un archivo en la vista (0.65.0). Uno binario (0.66.0) tiene `bin`: sus registros completos (los valores de cada
 * campo, leídos cada `size` bytes desde el principio), los bytes que sobran al final y los registros que esperan
 * en el búfer; ahí `at` es la posición en bytes de quien lee o modifica (u: "r+b").
 */
export interface FileView {
  name: string; lines: string[]; pending: string[]; open: { h: string; fn?: string; mode: 'r' | 'w' | 'a' | 'u'; at?: number }[];
  bin?: { fields?: string[]; size: number; bytes: number; recs: number[][]; extra: number; pend: number[][]; pendBytes: number };
}
/**
 * Una llamada del árbol de llamadas (0.63.0): quién la hizo (`parent`, -1 si fue main), cómo se escribe con sus
 * argumentos y lo que devolvió. Aparece en el paso `from`, devuelve en el paso `retAt` y su marco se borra en `to`.
 */
export interface CallNode { parent: number; fn: string; label: string; ret?: string; from: number; retAt?: number; to?: number }
/**
 * Memoria con nodos (diagrama de cajas y flechas): cada nodo con los valores de sus campos enteros y a qué nodo
 * apunta cada enlace (null: NULL); `lost`, nodos sin liberar que ya nada alcanza (fuga). Cada apuntador con a qué
 * nodo apunta (`'x'`: a uno ya liberado); `fn`, la función de un apuntador que no es de la función actual.
 */
export interface HeapView {
  fields: string[];
  links: string[];
  nodes: { id: number; vals: string[]; links: (number | null)[]; lost: boolean }[];
  vars: { name: string; fn?: string; to: number | null | 'x' }[];
  /** (0.64.0) árboles: nodos ya visitados por un recorrido (los que ya imprimió), en orden */
  seen?: number[];
}
/** Rastreo paso a paso de un listado (el mismo `code` del ejercicio); `bars`: los arreglos de main se dibujan además como barras (ordenamientos). */
export interface ExecSpec {
  frames: ExecFrame[];
  truncated: boolean;
  bars?: boolean;
  /** (0.63.0) diagrama de flujo de main y de cada función, en cada lenguaje (con el texto de sus líneas) */
  flows?: Partial<Record<ViewLang, FlowSpec[]>>;
  /** (0.63.0) árbol de llamadas, en el orden en que se hacen */
  calls?: CallNode[];
}

export interface Step {
  /** texto con LaTeX en línea entre $...$ */
  text: string;
  /** ecuación centrada (LaTeX) */
  math?: string;
  /** Diagramas de Venn (datos; la interfaz decide cómo dibujarlos) */
  venn?: VennSpec[];
  /** Diagrama sagital (datos; la interfaz decide cómo dibujarlo) */
  arrows?: ArrowSpec;
  /** Grafo dirigido de una relación (datos; la interfaz decide cómo dibujarlo) */
  graph?: GraphSpec;
  /** Tabla (p. ej. el rastreo de un ciclo): celdas con texto, `código` y $LaTeX$ en línea */
  table?: TableSpec;
  /** Programa en cada lenguaje (p. ej. la solución de un ejercicio de escritura de programas) */
  code?: CodeListing;
  /** Rastreo paso a paso de un programa: línea, pila, arreglos y salida en cada paso (Programación) */
  exec?: ExecSpec;
  /** Pentagrama (Teoría musical) */
  staff?: StaffSpec;
  /** Fragmento que se puede escuchar (Teoría musical) */
  audio?: AudioSpec;
  /** Gráfica en el plano o en el espacio (Geometría analítica) */
  plot?: PlotSpec;
  /** Diagrama de flujo (Introducción a la programación) */
  flow?: FlowSpec;
  /** Memoria con nodos como cajas y flechas (Programación 2) */
  heap?: HeapView;
  /** (0.65.0) archivos de texto con su contenido (Programación 2) */
  files?: FileView[];
  /**
   * Texto y tabla del paso cuando el listado se ve en Python o en Rust (desde 0.36.0; p. ej. las opciones de un
   * ejercicio de completar el hueco escritas en ese lenguaje) y, desde 0.59.0, en C++ o Java (Introducción a la
   * programación, Unidad 5: la línea de cada lenguaje). Sin esto, el paso es el mismo en todos.
   */
  byLang?: Partial<Record<OtherLangs, { text?: string; table?: TableSpec }>>;
}

/**
 * Opción de una pregunta de opción múltiple. `langLabel` (desde 0.36.0) es su texto cuando el listado del
 * enunciado se ve en ese lenguaje: el código de la opción escrito en Python o en Rust.
 */
export interface ChoiceOption { id: string; label: string; langLabel?: Partial<Record<CodeLang, string>> }

/** Lenguajes que pueden tener otra versión de un paso (`byLang`): todos menos C. */
export type OtherLangs = 'cpp' | 'java' | 'py' | 'rs';

/** `wrap` (0.86.0): en una pantalla angosta, las celdas después de la primera se pueden partir en los espacios. */
export interface TableSpec { head: string[]; rows: string[][]; caption?: string; wrap?: boolean }

/** Nombres de las notas en Teoría musical: latinos (Do, Re, Mi…) o con letras (C, D, E…). */
export type NoteStyle = 'latin' | 'letter';

/** Lenguajes de los listados de Programación. */
export type CodeLang = 'c' | 'cpp' | 'java' | 'py' | 'rs';
/** Los lenguajes con los que se escriben todos los programas; Python y Rust solo cuando significan lo mismo. */
export type BaseLang = 'c' | 'cpp' | 'java';
/**
 * El mismo programa escrito en C, C++ y Java (mismo significado y misma salida en los tres) y, desde 0.29.0,
 * en Python cuando tiene un equivalente con la misma salida; si no, `noPy` explica por qué. Desde 0.30.0,
 * también en Rust (`rs`, o `noRs` con el motivo).
 */
export interface CodeListing { c: string; /** sin versión en C (0.68.0, clases): `c` repite el programa en C++ y `noC` dice por qué */ noC?: string; cpp: string; /** sin versión en Java (0.66.0, archivos binarios): `noJava` dice por qué */ java?: string; noJava?: string; py?: string; noPy?: string; rs?: string; noRs?: string; /** pseudocódigo (Introducción a la programación, desde 0.55.0) */ ps?: string }
/** Formas en que se puede ver un listado: los cinco lenguajes y, en Introducción a la programación, el pseudocódigo. */
export type ViewLang = CodeLang | 'ps';

/** Grafo dirigido de una relación en un conjunto finito: un vértice por elemento y una flecha por par. */
/**
 * Diagrama de flujo (Introducción a la programación, desde 0.57.0): datos, la interfaz decide cómo dibujarlo.
 * term: óvalo de Inicio o Fin; io: paralelogramo de entrada o salida (Leer, Escribir); proc: rectángulo de
 * proceso (asignaciones); if: rombo con las ramas Sí y No; switch: rombo con una rama por caso (Segun).
 * `tag`: letra en un círculo junto al símbolo (para preguntar por él); `mark`: símbolo resaltado.
 */
/**
 * Desde 0.63.0, el diagrama de un programa con sus líneas de código: call (proceso predefinido, una llamada a
 * otra función), ret (óvalo de return: el camino termina ahí), loop (ciclo: `while` y `for` con la condición
 * antes del cuerpo, `do` después; `head`, el encabezado completo de un for en un hexágono), jump (break o
 * continue; `brk`: es break). `ids`: instrucciones del programa que representa el símbolo (para resaltarlo en el rastreo).
 */
export type FlowNode =
  | { k: 'term' | 'io' | 'proc' | 'call' | 'ret' | 'jump'; text: string; tag?: string; mark?: boolean; ids?: number[]; brk?: boolean }
  | { k: 'if'; text: string; yes: FlowNode[]; no: FlowNode[]; tag?: string; mark?: boolean; ids?: number[] }
  | { k: 'switch'; text: string; cases: { label: string; body: FlowNode[] }[]; tag?: string; mark?: boolean; ids?: number[] }
  | { k: 'loop'; test: 'pre' | 'post' | 'head'; text: string; body: FlowNode[]; tag?: string; mark?: boolean; ids?: number[]; /** la condición es la de salir (Sí termina el ciclo) */ inv?: boolean };
export interface FlowSpec {
  nodes: FlowNode[];
  caption?: string;
  /** (0.63.0) función que dibuja (main o su nombre) */
  fn?: string;
  /** (0.63.0) los textos son líneas de código (renglones más anchos) */
  code?: boolean;
}

export interface GraphSpec {
  /** nombre de la relación (R, S) */
  rname: string;
  set: { name: string; items: string[] };
  /** pares de índices `[i, j]`: flecha de `items[i]` a `items[j]` (lazo si i = j) */
  edges: [number, number][];
  /** flechas resaltadas (por ejemplo, los pares agregados en una clausura); deben estar en `edges` */
  markEdges?: [number, number][];
  /** vértices resaltados (por ejemplo, una clase de equivalencia) */
  markNodes?: number[];
  caption?: string;
  /** (0.83.0) un grafo de Programación 3, no una relación: el texto dice «grafo», no «relación» */
  graph?: true;
  /** (0.83.0) aristas sin dirección: cada par `[i, j]` se dibuja una vez, como línea sin flecha */
  undirected?: true;
  /** (0.83.0) peso de cada arista, en el orden de `edges` */
  weights?: number[];
}

/** Diagrama sagital de una función entre dos conjuntos finitos. */
export interface ArrowSpec {
  /** nombre de la función (f, g, h) */
  fname: string;
  from: { name: string; items: string[] };
  to: { name: string; items: string[] };
  /** `map[i]` es el índice en `to.items` de la imagen de `from.items[i]` */
  map: number[];
  /** elementos resaltados en cada conjunto (p. ej. el rango en la solución) */
  markFrom?: number[];
  markTo?: number[];
  caption?: string;
}

/** Descripción de un diagrama de Venn de 2 o 3 conjuntos. Las regiones siguen el orden de `rows(vars)`. */
export interface VennSpec {
  vars: string[];
  /** región sombreada, una entrada por fila de la tabla de pertenencia */
  shade: boolean[];
  /** texto opcional por región (elementos o cardinalidades) */
  labels?: string[][];
  caption?: string;
}

/**
 * Claves (Teoría musical): sol en 2.ª línea (`treble`) o en 1.ª (`french`); fa en 4.ª (`bass`) o en 3.ª
 * (`baritone`); do en 1.ª (`soprano`), 2.ª (`mezzo`), 3.ª (`alto`) o 4.ª línea (`tenor`).
 */
export type Clef = 'treble' | 'french' | 'bass' | 'baritone' | 'soprano' | 'mezzo' | 'alto' | 'tenor';
/** Figuras: redonda, blanca, negra, corchea, semicorchea y fusa. */
export type Dur = 'w' | 'h' | 'q' | '8' | '16' | '32';
/** Nota de un pentagrama: altura con octava («F#4»), pentagrama (0 = el de arriba) y si va resaltada. */
export interface StaffNote {
  p: string; s?: number; mark?: boolean;
  /** figura de esta nota cuando no es la de la columna (la redonda del cantus firmus bajo dos blancas del contrapunto) */
  d?: Dur;
  /** ligada a la misma nota (mismo pentagrama) de la columna siguiente */
  tie?: boolean;
}
/**
 * Columna de un pentagrama: notas que suenan juntas (acorde), un silencio o una barra de compás.
 * `label` es un texto bajo la columna (con marcas de nota ⟪…⟫); `tuplet`, el número del grupo irregular que empieza ahí.
 */
export interface StaffCol {
  n?: StaffNote[]; dur?: Dur; dots?: number; rest?: boolean; label?: string; bar?: 'single' | 'double' | 'final'; tuplet?: number;
  /** silencio (de la figura de la columna) en ese pentagrama, mientras suenan las notas de los otros */
  rs?: number;
  /** cifrado del bajo (bajo cifrado): líneas de arriba abajo, debajo del último pentagrama («6», «♯6», «4», «♯»…) */
  fig?: string[];
}
/** Pentagrama o sistema de pentagramas: una clave por pentagrama, armadura (+ sostenidos, − bemoles) y compás. */
export interface StaffSpec {
  clefs: Clef[]; key?: number; time?: [number, number]; cols: StaffCol[]; caption?: string;
  /** (Lo pone `splitSystems`.) Notas que llegan ligadas del renglón anterior, como «0:F#4» (pentagrama:altura). */
  tieIn?: string[];
}
/** Fragmento que se puede escuchar: eventos con alturas («C4»), inicio y duración en tiempos y, opcional, intensidad `v` (0–1; acentos). */
export interface AudioSpec { events: { p: string[]; t: number; d: number; v?: number }[]; bpm?: number; label?: string }

/**
 * Gráfica de Geometría analítica, con los elementos ya calculados (curvas como poligonales): en el plano (`dim` 2,
 * `box` = [xmin, xmax, ymin, ymax], misma escala en los dos ejes) o en el espacio (`dim` 3, `box` = largo de los ejes
 * [x, y, z], en perspectiva caballera). `mark` resalta un elemento (el de la respuesta).
 */
export interface PlotSpec { dim: 2 | 3; box: number[]; items: PlotItem[]; caption?: string; /** cuadrícula fina (en el plano), para leer coordenadas en la gráfica */ minor?: number; /** nombres de los ejes del plano (['Re', 'Im']…; por omisión x, y) */ axes?: [string, string]; /** circunferencias de estos radios centradas en el origen, punteadas (plano complejo) */ rings?: number[] }
export type PlotItem =
  /** `open`: punto hueco (el extremo no pertenece a la gráfica) */
  | { t: 'pt'; p: number[]; label?: string; mark?: boolean; open?: boolean }
  /** `src`: la curva en la sintaxis de la graficadora («x^2 + y^2 = 9»), para abrirla allí con exactitud */
  | { t: 'path'; pts: number[][]; closed?: boolean; dash?: boolean; fill?: boolean; mark?: boolean; label?: string; src?: string; /** región bajo el eje (área con signo negativo), con otro color */ neg?: boolean; /** flecha en un extremo (la gráfica sigue indefinidamente) */ arrow?: 'start' | 'end' | 'both' }
  | { t: 'vec'; from: number[]; to: number[]; label?: string; mark?: boolean };

export type AnswerSpec =
  | { kind: 'complex'; target: CS; form: 'binomial' | 'any' }
  | { kind: 'complexList'; targets: CS[]; form: 'binomial' | 'any'; label?: string }
  | { kind: 'polar'; r: Surd; t: Q }                 // t·π (cualquier representante mod 2π)
  | { kind: 'roots'; r: Surd; ts: Q[] }              // argumentos t·π
  /**
   * `noun`: cómo llamar a los elementos en los mensajes (singular, plural), p. ej. pares o clases.
   * `known`: elementos (en forma canónica) que ya da el enunciado; si sobran, el mensaje lo dice.
   */
  | { kind: 'setLiteral'; canon: string; noun?: [string, string]; known?: string[] }
  /** `minimal: false` acepta cualquier expresión equivalente como correcta (por defecto se exige la más corta). */
  | { kind: 'setExpr'; vars: string[]; target: SetAst; minimal?: boolean }
  /** Regiones de un diagrama de Venn, en el orden de `rows(vars)`. */
  | { kind: 'regions'; vars: string[]; shade: boolean[] }
  /** Subconjunto de ℝ escrito con intervalos; se compara de forma exacta. */
  | { kind: 'interval'; target: RealSet; label?: string }
  | { kind: 'integer'; value: bigint; label?: string }
  /** número racional exacto; `traps` asocia errores habituales a un mensaje propio */
  /** `wrong`: mensaje para un valor incorrecto que no es ninguna trampa (p. ej. cómo comprobarlo) */
  | { kind: 'number'; value: Q; label?: string; traps?: Trap<Q>[]; wrong?: string }
  /** polinomio en `variable` (p. ej. el término general a_n); `seq` nombra la sucesión en los mensajes («a» → a_1) */
  | { kind: 'poly'; variable: string; target: Poly; label?: string; seq?: string; traps?: Trap<Poly>[]; expanded?: boolean }
  /** expresión en n (potencias con exponente en n, fracciones con n en el denominador); se compara por sus valores exactos */
  | { kind: 'nexpr'; variable: string; target: NTarget; label?: string; seq?: string; traps?: Trap<NTarget>[] }
  /** lista ordenada de números exactos (p. ej. medios aritméticos) */
  | { kind: 'sequence'; values: Q[]; label?: string }
  /**
   * función real de `variable` (derivadas, primitivas): `target` es el LaTeX de la respuesta oficial y
   * se compara por sus valores en puntos del dominio (`at`, o una muestra fija); con `upToConstant`,
   * salvo una constante aditiva. Las trampas también son LaTeX.
   */
  | { kind: 'fx'; variable: string; target: string; label?: string; name?: string; at?: number[]; upToConstant?: boolean; traps?: Trap<string>[] }
  /**
   * lista de números reales exactos (puntos críticos, dimensiones…): `targets` son LaTeX, se comparan en
   * coma flotante sin importar el orden; lista vacía = «ninguno». Con `single`, se espera un solo número.
   * `noun`: cómo llamar a los valores en los mensajes (singular, plural).
   */
  | { kind: 'reals'; targets: string[]; label?: string; single?: boolean; noun?: [string, string]; traps?: Trap<string[]>[]; /** Geometría: se acepta también una aproximación decimal con este error absoluto (p. ej. 0.01 = dos decimales). */ approx?: number; /** Con `approx`: los valores son ángulos en radianes (la ayuda del campo lo dice; sin `radians`, los ángulos van en grados). */ radians?: boolean }
  /**
   * Geometría analítica: punto o vector, componentes en orden (LaTeX exacto). Con `parallel`, vale cualquier múltiplo
   * no nulo (vector director, vector normal); con `approx`, una aproximación decimal con ese error absoluto.
   */
  | { kind: 'vector'; target: string[]; label?: string; parallel?: boolean; approx?: number; noun?: 'punto' | 'vector'; traps?: Trap<string[]>[]; /** Coordenadas polares (r, θ), cilíndricas (r, θ, z) o esféricas (ρ, θ, φ), con φ medido desde el eje z: `target` está en ese sistema (ángulos en radianes) y se acepta cualquier representación del mismo punto, con los ángulos en radianes o en grados (°). */ coords?: 'polar' | 'cyl' | 'sph' }
  /**
   * Geometría analítica: ecuación en `vars` (x, y; x, y, z). Con `target` (LaTeX «F = G»), una sola ecuación que se compara
   * salvo un factor constante (cualquier forma equivalente: general, ordinaria, punto-pendiente…). Con `affine`, el
   * conjunto de puntos `point` + combinaciones de `dirs` (p. ej. una recta del espacio, en forma simétrica o como dos
   * ecuaciones). `form` nombra la forma pedida (solo para la ayuda). Con `plane` (curva en el plano `v = value`, p. ej.
   * $z = 2$), el alumno puede añadir esa ecuación del plano, separada por una coma. Con `onPts` (coordenadas polares,
   * cilíndricas o esféricas, donde no basta un factor constante: $r\cos\theta = 3$ y $r = 3\sec\theta$ son la misma
   * recta), la ecuación es correcta si se anula en esos puntos de la curva o superficie (dados en `vars`) y no se cumple
   * en todas partes; `target` es entonces solo la respuesta oficial. En `vars`, t es θ, s es φ y p es ρ.
   */
  | { kind: 'eq'; vars: string[]; target?: string; affine?: { point: number[]; dirs: number[][] }; label?: string; form?: string; traps?: Trap<string>[]; plane?: { v: string; value: number }; onPts?: number[][] }
  /**
   * Geometría analítica: parametrización de una curva (1 parámetro) o superficie (2) en `vars`. Es correcta si todos
   * sus puntos cumplen las ecuaciones `on` (LaTeX «F = G») y no es degenerada.
   */
  | { kind: 'param'; vars: string[]; params: 1 | 2; on: string[]; label?: string }
  | { kind: 'choice'; options: ChoiceOption[]; correct: string }
  /**
   * salida de un programa, como texto: se compara línea por línea sin tener en cuenta los espacios al
   * final de cada línea ni las líneas vacías del final
   */
  | { kind: 'output'; expected: string; label?: string; traps?: { expected: string; message: string }[] }
  /**
   * Respuesta corta de texto (desde 0.55.0). `order`: las letras de unas líneas en orden («C A D B»); se acepta
   * cualquiera de los órdenes de `accept` (todos los válidos) y `letters` son las letras de las líneas. `base`: un
   * número escrito en base `base` («1011», «3F»), sin importar ceros a la izquierda, mayúsculas ni el prefijo 0b/0o/0x.
   */
  | {
    kind: 'token'; form: 'order' | 'base'; accept: string[]; base?: number; letters?: string; label?: string; traps?: { value: string; message: string }[];
    /** reglas de orden («la línea `letter` va después de `after`», con el porqué): explican cualquier orden equivocado */
    deps?: { letter: string; after: string; why: string }[];
  }
  /**
   * función que escribe el alumno en C, C++, Java, Python o Rust (Escritura de programas): se lee su código, se ejecuta
   * con el intérprete en cada caso de prueba y se compara con la salida esperada (calculada con la
   * solución oficial). Se envía con las claves `main` (el código) y `lang` ('c', 'cpp', 'java', 'py' o 'rs').
   */
  | CodeSpec
  /**
   * Notas (Teoría musical): `target` son códigos («C#4» con `octave`; si no, «C#»). `mode`: `seq` en orden (escalas,
   * armaduras), `set` sin orden, `chord` sin orden pero con el bajo (la primera nota, o la más grave) fijo. Con
   * `input`, la interfaz ofrece un pentagrama en esa clave para escribirlas con el ratón.
   */
  | { kind: 'notes'; target: string[]; mode: 'seq' | 'set' | 'chord'; octave: boolean; input?: { clef: Clef; key?: number }; label?: string; /** escala: se acepta también con la tónica repetida al final */ scale?: boolean;
      /** contrapunto: se califica con las reglas de la especie (`target` es solo una solución posible) */ cp?: CpAnswer;
      /** bajo cifrado: se escriben tenor, contralto y soprano de cada acorde y se califica con las reglas (`target` es una realización posible) */ fb?: FbAnswer }
  | GraphAnswerSpec
  // Respuesta por partes: demostración estructurada (inducción) o, con `multi`, varios resultados
  // (cociente y residuo, parámetros y raíces…), cada uno con su propia respuesta y calificación.
  | { kind: 'proof'; parts: ProofPart[]; multi?: boolean };

/**
 * Respuesta graficada (desde 0.42.0): el alumno coloca puntos movibles en un plano con cuadrícula de paso `snap`
 * (ventana `box` = [xmin, xmax, ymin, ymax]) y con ellos se construye cada objeto de `targets`. Se envía con la
 * clave `main` como lista de puntos en la sintaxis de la graficadora: «A = (1, 2); B = (3, -1)». `given` son
 * renglones de la graficadora que se dibujan fijos (la función del enunciado, una recta dada…).
 */
/**
 * `given`: objetos fijos en la sintaxis de la graficadora (la función dada…); `givenLabels`: su rótulo en el lienzo
 * si no es su nombre ('' = el nombre), p. ej. «f′» para «g(x) = …».
 */
export interface GraphAnswerSpec {
  kind: 'graph'; box: number[]; snap: number; targets: GraphTarget[]; given?: string[]; givenLabels?: string[]; label?: string;
  /**
   * Cuadrícula polar (desde 0.45.0; plano complejo): los puntos se ajustan a radios múltiplos de `dr` y ángulos
   * múltiplos de `deg` grados en lugar de a la cuadrícula `snap`, y se escriben también como (r; θ°).
   */
  polar?: { dr: number; deg: number };
  /** nombres de los ejes (p. ej. ['Re', 'Im'] en el plano complejo; por omisión x, y) */
  axes?: [string, string];
}
/**
 * Un objeto que el alumno construye con puntos movibles (`names`, sus nombres en la respuesta):
 * - `point`: un punto (un máximo, un vértice…); `what` lo nombra en los mensajes;
 * - `line`: la recta a·x + b·y = c (`abc`), por dos puntos cualesquiera de ella;
 * - `circle`: centro `c` y radio² `r2`, con el centro y un punto de la circunferencia;
 * - `parabola`: vértice `v` y foco `f`, con esos dos puntos;
 * - `values`: puntos con abscisas fijas `xs` (solo se mueven en vertical) cuyas alturas deben ser `ys`, con
 *   tolerancia `tol` (el esbozo de f′ a partir de la gráfica de f…); con `bars` (la base [x₁, x₂] de cada punto), se
 *   dibujan rectángulos desde el eje x hasta cada altura (sumas de Riemann).
 */
export type GraphTarget =
  | { t: 'point'; names: [string]; p: number[]; what: string }
  | { t: 'line'; names: [string, string]; abc: number[]; what: string }
  | { t: 'circle'; names: [string, string]; c: number[]; r2: number; what: string }
  | { t: 'parabola'; names: [string, string]; v: number[]; f: number[]; what: string }
  | { t: 'values'; names: string[]; xs: number[]; ys: number[]; tol: number; what: string; bars?: number[][] }
  /** puntos `ps` en cualquier orden (las raíces de un complejo); con `polygon`, el lienzo los une por ángulo */
  | { t: 'pointset'; names: string[]; ps: number[][]; what: string; polygon?: boolean };

/** Tipos de respuesta que puede tener una parte de una demostración. */
export type ProofPartSpec = Extract<AnswerSpec, { kind: 'number' | 'integer' | 'poly' | 'nexpr' | 'choice' | 'complexList' | 'fx' | 'interval' | 'reals' | 'vector' | 'eq' | 'param' | 'token' }>;
/** Una parte calificable de una demostración: caso base, hipótesis, paso inductivo, conclusión… */
/** Contrapunto que escribe el alumno: cantus firmus, especie, lado y tonalidad (por su armadura). */
/** Bajo cifrado que realiza el alumno: el bajo (con octava), el cifrado de cada nota y la tonalidad (por su armadura). */
export interface FbAnswer { bass: string[]; figs: string[][]; fifths: number; minor: boolean }
/** Contrapunto que escribe el alumno; en la 5.ª especie, `rhythm` es el ritmo dado (compás, posición, figura, ligadura). */
export interface CpAnswer { cf: string[]; species: 1 | 2 | 3 | 4 | 5; above: boolean; fifths: number; minor: boolean; rhythm?: { bar: number; pos: number; d: 'w' | 'h' | 'q'; tie?: boolean }[] }
export interface ProofPart {
  /** clave con la que se envía su respuesta ('base', 'hyp', 'step', 'concl'…) */
  key: string;
  /** título breve («Caso base») */
  title: string;
  /** qué se pide en esta parte (texto + $LaTeX$) */
  prompt: string;
  spec: ProofPartSpec;
  /** respuesta oficial de la parte: LaTeX, o el identificador de la opción correcta */
  answerTex: string;
}

/**
 * Parámetro de la función pedida: entero, arreglo de enteros, cadena (char[] en C, string en C++, String en
 * Java, &str en Rust; solo se lee) o matriz de enteros de `cols` columnas (int m[][cols] en C y C++, int[][]
 * en Java, lista de listas en Python, &[[i32; cols]] en Rust). Desde 0.34.0, también una estructura `st` de
 * campos int: por valor (`S`, solo se lee), por referencia (`S&`: struct X *p en C, X &p en C++, &mut X en
 * Rust; en Java y Python, el objeto) o un arreglo de estructuras (`S[]`).
 */
/** 'P' (Programación 2): una lista enlazada, el apuntador a su primer nodo (en las pruebas, sus valores en orden). */
export interface CodeParam { t: 'int' | 'int[]' | 'string' | 'int[][]' | 'S' | 'S&' | 'S[]' | 'P'; name: string; cols?: number; st?: string }
/** Estructura de la escritura de programas: nombre y campos (todos int); un nodo tiene además sus enlaces. */
export interface CodeStruct { name: string; fields: string[]; links?: string[] }
/** Caso de prueba: los argumentos (enteros, arreglos, cadenas o matrices) y la salida esperada del programa de prueba. */
/** Una estructura es la lista de sus campos (number[]) y un arreglo de estructuras, una lista de esas listas (number[][]). */
/** `files` (0.65.0): archivos del caso, nombre → contenido; el programa de prueba los crea antes de llamar a la función. */
/** `ops` (0.70.0, escritura de clases): los pasos de la prueba con objetos; entonces `args` va vacío. */
export interface CodeTest { args: (number | number[] | string | number[][])[]; expected: string; files?: Record<string, string>; ops?: ClassOp[] }
/**
 * Escritura de clases (0.70.0): un método de la clase, con lo que regresa, sus parámetros (int) y si cambia el objeto
 * (en Rust recibe &mut self; si no, &self).
 */
export interface CodeMethod { name: string; ret: 'int' | 'void'; params: string[]; mut: boolean }
/**
 * La clase que escribe el alumno: sus atributos (int, privados), los parámetros del constructor y sus métodos. Con `base`
 * (0.73.0, escribir una clase hija), la clase hereda de otra que ya está completa en el código inicial: `fields` son los
 * atributos propios (privados o protegidos), `ctor` empieza con el parámetro que va al constructor de la base y
 * `methods` son los que se escriben (el redefinido y los nuevos).
 */
export interface CodeClass { name: string; fields: string[]; ctor: string[]; methods: CodeMethod[]; base?: CodeBase }
/**
 * La clase base de una clase hija (0.73.0): su nombre, sus atributos (protegidos), los parámetros de su constructor, sus
 * métodos (nombres) y los que la hija redefine (en C++, `virtual` en la base).
 */
export interface CodeBase { name: string; fields: string[]; ctor: string[]; methods: string[]; over: string[] }
/**
 * Un paso de una prueba con objetos: crear el objeto `o` (sin `m`) o llamar a su método `m`; con `show`, se imprime lo que
 * regresa. Con herencia (0.73.0): `c` es la clase del objeto que se crea (si no, la del ejercicio) y, con `ref`, `o` es
 * una variable del tipo de la clase `c` (la base) que se refiere al objeto `ref` (Cuenta *p = &b en C++; sin `c`, la
 * variable ya existe y cambia de objeto: p = &c).
 */
export interface ClassOp { o: string; m?: string; args: number[]; show?: boolean; c?: string; ref?: string }
/**
 * Un archivo que escribe la función (0.67.0): después de llamarla, el programa de prueba lo lee renglón por renglón (cada
 * renglón con estos campos: números o una palabra) y lo imprime debajo de «--- nombre ---».
 */
export interface CodeShow { file: string; cols: ('int' | 'str')[] }
export interface CodeSpec {
  kind: 'code';
  /** nombre de la función pedida */
  fn: string;
  /** 'P': regresa una lista (la nueva cabeza), que el programa de prueba imprime nodo por nodo */
  ret: 'int' | 'void' | 'P';
  params: CodeParam[];
  /**
   * qué se compara: el valor que devuelve (`ret`), lo que imprime (`out`) o cómo queda el arreglo del
   * parámetro `arg` (`arr`; si la función devuelve un valor, también se compara)
   */
  mode: 'ret' | 'out' | 'arr';
  arg?: number;
  tests: CodeTest[];
  /** código inicial del editor: la firma de la función en cada lenguaje */
  starter: CodeListing;
  /** se pide una solución recursiva, sin ciclos */
  recursion?: boolean;
  /** estructuras que usan los parámetros (su definición va en el código inicial) */
  structs?: CodeStruct[];
  /**
   * (0.67.0) la función abre archivos: cada caso de prueba trae los archivos que hay al empezar (el programa de prueba
   * los crea antes de llamarla) y, después, el programa de prueba imprime cada archivo de `shows`
   */
  io?: boolean;
  shows?: CodeShow[];
  /**
   * (0.70.0) escritura de clases: se escribe esta clase (no una función; `fn` es su nombre) y cada prueba es una serie de
   * pasos (`ops`) que crean objetos y llaman a sus métodos; se compara lo que regresan los que se muestran
   */
  cls?: CodeClass;
  label?: string;
}

/** Error habitual previsto por el generador: si la respuesta vale `value`, se muestra `message`. */
export interface Trap<T> { value: T; message: string }

export interface Exercise {
  type: string;
  seed: number;
  difficulty: Difficulty;
  /** enunciado (texto + $LaTeX$) */
  prompt: string;
  /** datos del enunciado, uno por línea (texto + $LaTeX$) */
  given?: string[];
  /** expresión principal centrada */
  display?: string;
  /** diagrama de Venn que forma parte del enunciado */
  figure?: VennSpec;
  /** diagrama sagital que forma parte del enunciado */
  arrows?: ArrowSpec;
  /** grafo dirigido de una relación que forma parte del enunciado */
  graph?: GraphSpec;
  /** listado de código que forma parte del enunciado (Programación), en cada lenguaje */
  code?: CodeListing;
  /** pentagrama del enunciado (Teoría musical) */
  staff?: StaffSpec;
  /** fragmento que se escucha (Teoría musical) */
  audio?: AudioSpec;
  /** gráfica del enunciado (Geometría analítica) */
  plot?: PlotSpec;
  /** diagrama de flujo del enunciado (Introducción a la programación) */
  flow?: FlowSpec;
  /** memoria con nodos del enunciado, como cajas y flechas (Programación 2) */
  heap?: HeapView;
  /** (0.65.0) archivos que existen al empezar el programa del enunciado, con su contenido (Programación 2) */
  files?: FileView[];
  answer: AnswerSpec;
  /** LaTeX de la respuesta final */
  answerTex: string;
  hints: string[];
  steps: Step[];
}

/** Datos de un tipo de ejercicio que la interfaz necesita sin cargar su generador. */
export type GeneratorInfo = Pick<Generator, 'id' | 'topic' | 'title' | 'description'>;

export interface Generator {
  id: string;
  topic: Topic;
  title: string;
  description: string;
  /** Ejercicio del grado `d` (1 = Normal, 2 = Intermedio, 3 = Difícil). */
  generate(rng: Rng, d: Tier, seed: number): Exercise;
  /**
   * Nivel Básico: qué ejercicios del grado 1 cuentan como básicos. Sin él, se elige el más sencillo de varios
   * (ver `levels.ts`).
   */
  basic?: (ex: Exercise) => boolean;
  /** Nivel Básico escrito a mano: los casos más directos del grado 1 (subtipos sencillos y datos chicos). */
  generateBasic?: (rng: Rng, seed: number) => Exercise;
}
