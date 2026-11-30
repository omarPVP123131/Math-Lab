// Genera docs/catalogo.md a partir del registro de generadores (npm run docs:catalog).
// Cada ejemplo es reproducible con su identificador.
import { writeFileSync } from 'node:fs';
import { byTopic, makeExercise } from '../src/domain/registry';
import { TOPIC_LABEL, TOPIC_ORDER, DIFFICULTY_LABEL, type Difficulty } from '../src/domain/types';
import { answerFields } from '../src/domain/answer-fields';

const KIND: Record<string, string> = {
  complex: 'Número complejo', complexList: 'Lista de números complejos', polar: 'Módulo y argumento',
  roots: 'Módulo común y lista de argumentos', setLiteral: 'Conjunto por extensión', setExpr: 'Expresión de conjuntos',
  integer: 'Número entero', choice: 'Opción múltiple',
};

const out: string[] = [
  '# Catálogo de ejercicios',
  '',
  '> Documento generado automáticamente con `npm run docs:catalog` a partir de `src/domain`. No se edita a mano.',
  '',
  'Cada tipo de ejercicio admite tres niveles de dificultad. Los ejemplos se identifican como `tipo/dificultad/semilla`;',
  'el mismo identificador produce siempre el mismo ejercicio en la web (`#tipo/dificultad/semilla`) y en el modo sin interfaz.',
  '',
];
for (const topic of TOPIC_ORDER) {
  out.push(`## ${TOPIC_LABEL[topic]}`, '');
  out.push('| Id | Tipo | Respuesta |', '|---|---|---|');
  for (const g of byTopic(topic)) out.push(`| \`${g.id}\` | ${g.title} | ${KIND[makeExercise(g.id, 1, 1).answer.kind]} |`);
  out.push('');
  for (const g of byTopic(topic)) {
    out.push(`### ${g.title} (\`${g.id}\`)`, '', g.description, '');
    for (const d of [1, 3] as Difficulty[]) {
      const ex = makeExercise(g.id, d, 7);
      out.push(`**Ejemplo, nivel ${DIFFICULTY_LABEL[d]}** — \`${g.id}/${d}/7\``, '');
      if (ex.given?.length) out.push(...ex.given.map(x => `> - ${x}`), '>');
      out.push(`> ${ex.prompt}`);
      if (ex.display) out.push('>', `> $$${ex.display}$$`);
      out.push('', `Respuesta: $${ex.answerTex}$ · ${ex.steps.length} pasos de solución · ${ex.hints.length} pistas`, '');
    }
    const fields = answerFields(makeExercise(g.id, 1, 7).answer);
    if (fields.length) {
      out.push('Campos de respuesta:', '');
      for (const f of fields) out.push(`- \`${f.key}\`: ${f.format} Ejemplos: ${f.plainExamples.map(e => `\`${e}\``).join(', ')}.`);
      out.push('');
    }
  }
}
writeFileSync('docs/catalogo.md', out.join('\n'));
console.log('docs/catalogo.md generado');
