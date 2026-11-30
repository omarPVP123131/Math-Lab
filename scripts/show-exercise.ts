import { makeExercise } from '../src/domain/registry';
const [id, d, seed] = process.argv.slice(2);
const ex = makeExercise(id, Number(d) as any, Number(seed));
console.log('PROMPT:', ex.prompt); console.log('DISPLAY:', ex.display); console.log('ANS:', ex.answerTex);
ex.steps.forEach((s, i) => console.log(`#${i}`, s.text, '\n   ', s.math ?? '', s.html ? '[html]' : ''));
