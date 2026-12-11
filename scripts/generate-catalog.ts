// Genera docs/catalogo.md a partir del registro de generadores, docs/glosario.md a partir del
// glosario de notación y src/domain/catalog.gen.ts, los metadatos que la web usa sin cargar los
// generadores (npm run docs:catalog). Cada ejemplo es reproducible con su identificador.
import { writeFileSync } from 'node:fs';
import { answerKindsOf, byTopic, GENERATORS, makeExercise, sampleAnswerKinds } from '../src/domain/registry';
import { AREA_LABEL, AREA_ORDER, AREA_TOPICS, TOPIC_LABEL, TOPIC_ORDER, DIFFICULTY_LABEL, type AnswerSpec, type Difficulty } from '../src/domain/types';
import { answerFields } from '../src/domain/answer-fields';
import { glossary } from '../src/headless/api';
import { EDITOR_SHORTCUTS } from '../src/domain/glossary';
import { mdGlossary } from '../src/headless/markdown';

const KIND: Record<AnswerSpec['kind'], string> = {
  complex: 'Número complejo', complexList: 'Lista de números complejos', polar: 'Módulo y argumento',
  roots: 'Módulo común y lista de argumentos', setLiteral: 'Conjunto por extensión', setExpr: 'Expresión de conjuntos',
  integer: 'Número entero', choice: 'Opción múltiple', regions: 'Regiones de un diagrama de Venn',
  interval: 'Intervalo o unión de intervalos', number: 'Número exacto', poly: 'Expresión polinómica', nexpr: 'Expresión en n (potencias o fracciones)', fx: 'Función de x (comparada en puntos del dominio)', reals: 'Lista de números reales exactos (raíces, fracciones, π)',
  token: 'Texto corto: orden de líneas (letras) o número en otra base', sequence: 'Lista ordenada de números', output: 'Salida de un programa (texto, línea por línea)', code: 'Función en C, C++ o Java (verificada con casos de prueba)', proof: 'Demostración por inducción, por partes',
  notes: 'Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava)',
  vector: 'Punto o vector (coordenadas exactas o con decimales)', eq: 'Ecuación en x, y (o x, y, z), en cualquier forma equivalente', param: 'Ecuaciones paramétricas, vectoriales o simétricas (cualquier parametrización válida)',
  graph: 'Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …)',
};

/** Nombre del tipo de respuesta en un generador: las respuestas por partes de polinomios no son demostraciones y sus listas son de raíces exactas. */
function kindLabel(kind: AnswerSpec['kind'], id: string): string {
  const sample: AnswerSpec[] = [];
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= 12; s++) sample.push(makeExercise(id, d, s).answer);
  if (kind === 'proof' && sample.some(a => a.kind === 'proof' && a.multi)) return 'Varios resultados, por partes';
  if (kind === 'complexList' && sample.some(a => a.kind === 'complexList' && a.form === 'any')) return 'Lista de raíces exactas';
  return KIND[kind];
}

/** Ancla de GitHub para un título: minúsculas, sin signos, espacios como guiones. */
const anchor = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');

const out: string[] = [
  '# Catálogo de ejercicios',
  '',
  '> Documento generado automáticamente con `npm run docs:catalog` a partir de `src/domain`. No se edita a mano.',
  '',
  'Cada tipo de ejercicio admite cuatro niveles de dificultad: Básico (1), Normal (2), Intermedio (3) y Difícil (4). Las',
  'descripciones nombran lo que hay en Normal, Intermedio y Difícil; Básico toma los casos más directos de Normal, con',
  'números chicos y pocos pasos. Los ejemplos (de Básico y de Difícil) se identifican como `tipo/dificultad/semilla`;',
  'el mismo identificador produce siempre el mismo ejercicio en la web (`#tipo/dificultad/semilla`) y en el modo sin interfaz.',
  '',
];
for (const area of AREA_ORDER) for (const topic of AREA_TOPICS[area]) {
  if (topic === AREA_TOPICS[area][0]) out.push(`<!-- Área: ${AREA_LABEL[area]} -->`, '');
  out.push(`## ${TOPIC_LABEL[topic]}`, '', `Notación del tema: [glosario](glosario.md#${anchor(TOPIC_LABEL[topic])}).`, '');
  out.push('| Id | Tipo | Respuesta |', '|---|---|---|');
  for (const g of byTopic(topic)) out.push(`| \`${g.id}\` | ${g.title} | ${answerKindsOf(g.id).map((k, i) => i ? kindLabel(k, g.id).toLowerCase() : kindLabel(k, g.id)).join('; ')} |`);
  out.push('');
  for (const g of byTopic(topic)) {
    out.push(`### ${g.title} (\`${g.id}\`)`, '', g.description, '');
    for (const d of [1, 4] as Difficulty[]) {
      const ex = makeExercise(g.id, d, 7);
      out.push(`**Ejemplo, nivel ${DIFFICULTY_LABEL[d]}** — \`${g.id}/${d}/7\``, '');
      if (ex.given?.length) out.push(...ex.given.map(x => `> - ${x}`), '>');
      out.push(`> ${ex.prompt}`);
      if (ex.display) out.push('>', `> $$${ex.display}$$`);
      out.push('', `Respuesta: $${ex.answerTex}$ · ${ex.steps.length} pasos de solución · ${ex.hints.length} pistas`, '');
    }
    const kinds = answerKindsOf(g.id);
    for (const kind of kinds) {
      let spec = null;
      for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= 6 && !spec; s++) { const a = makeExercise(g.id, d, s).answer; if (a.kind === kind) spec = a; }
      const fields = spec ? answerFields(spec) : [];
      if (!fields.length) continue;
      out.push(kinds.length > 1 ? `Campos de respuesta (${kindLabel(kind, g.id).toLowerCase()}):` : 'Campos de respuesta:', '');
      for (const f of fields) out.push(`- \`${f.key}\`: ${f.format} Ejemplos: ${f.plainExamples.map(e => `\`${e}\``).join(', ')}.`);
      out.push('');
    }
  }
}
writeFileSync('docs/catalogo.md', out.join('\n'));
console.log('docs/catalogo.md generado');

writeFileSync('docs/glosario.md', mdGlossary(glossary(), {
  intro: [
    '> Documento generado automáticamente con `npm run docs:catalog` a partir de `src/domain/glossary.ts`. No se edita a mano.',
    '',
    'Significado de la notación que aparece en los enunciados, las pistas y las soluciones de Math Lab, organizada por tema,',
    'con un ejemplo de uso y la forma de escribir en una respuesta la que puede formar parte de ella: en el editor de la web',
    '(palabras que se convierten al teclearlas y teclas del teclado matemático) y en texto plano, en el modo sin interfaz.',
    '',
    'La misma referencia está disponible en la aplicación web (botón *Notación y abreviaturas* junto al título del ejercicio, o Alt+G), con los símbolos del',
    'ejercicio actual destacados, y en el modo sin interfaz (`math-lab glossary`, método `glossary`, herramienta MCP',
    '`get_notation_glossary` y recurso `math-lab://glossary`).',
    '',
    'Math Lab no usa abreviaturas de texto en los enunciados (como «ec.» o «c.q.d.»); las únicas abreviaturas son las de la',
    'notación matemática y las de los identificadores de ejercicio, que se recogen al final.',
    '',
    `Temas: ${['general', ...TOPIC_ORDER].map(s => s === 'general' ? '[Notación común](#notación-común)' : `[${TOPIC_LABEL[s as keyof typeof TOPIC_LABEL]}](#${anchor(TOPIC_LABEL[s as keyof typeof TOPIC_LABEL])})`).join(' · ')} · [Símbolos con varios significados](#símbolos-con-varios-significados) · [Abreviaturas](#abreviaturas).`,
  ],
}) + '\n');
console.log('docs/glosario.md generado');

export {};
writeFileSync('src/domain/catalog.gen.ts', [
  '// Generado por `npm run docs:catalog` a partir del registro de generadores. No se edita a mano.',
  "import type { GeneratorInfo } from './types';",
  '',
  'export const CATALOG_DATA: readonly GeneratorInfo[] = [',
  ...GENERATORS.map(g => `  ${JSON.stringify({ id: g.id, topic: g.topic, title: g.title, description: g.description })},`),
  '];',
  '',
].join('\n'));
writeFileSync('src/domain/answer-kinds.gen.ts', [
  '// Generado por `npm run docs:catalog` a partir del registro de generadores. No se edita a mano:',
  '// el catálogo del modo sin interfaz lo usa para no generar 80 ejercicios por tipo al arrancar.',
  "import type { AnswerSpec } from './types';",
  '',
  "export const ANSWER_KINDS_DATA: Readonly<Record<string, readonly AnswerSpec['kind'][]>> = {",
  ...GENERATORS.map(g => `  ${JSON.stringify(g.id)}: ${JSON.stringify(sampleAnswerKinds(g.id))},`),
  '};',
  '',
].join('\n'));
writeFileSync('src/domain/shortcuts.gen.ts', [
  '// Generado por `npm run docs:catalog` a partir del glosario (EDITOR_SHORTCUTS). No se edita a mano:',
  '// el editor lo usa para no cargar el glosario completo.',
  '',
  'export const EDITOR_SHORTCUTS_DATA: Readonly<Record<string, string>> = {',
  ...Object.entries(EDITOR_SHORTCUTS).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`),
  '};',
  '',
].join('\n'));
