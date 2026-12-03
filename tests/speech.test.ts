// Lectura hablada de fórmulas (src/ui/a11y.ts): integrales con límites, sumas, límites, evaluaciones
// [F]_a^b y modificadores de tamaño, que no deben leerse como subíndices ni potencias.
import { richToSpeech, texToSpeech } from '../src/ui/speech';

const CASES: [string, string][] = [
  [String.raw`\int_{-1}^{2} \big[x^3 - x\big]dx`, 'integral de menos 1 a 2 de [x al cubo menos x ]dx'],
  [String.raw`\int_0^2 x\sqrt{5+x^2}\,dx`, 'integral de 0 a 2 de x raíz cuadrada de 5 más x al cuadrado dx'],
  [String.raw`F(x) = \int_{x^{3} + 1}^{2x^{2} + 2} \sqrt{1 + t^{4}}\,dt`, 'F(x) igual a integral de x al cubo más 1 a 2x al cuadrado más 2 de raíz cuadrada de 1 más t elevado a 4 dt'],
  [String.raw`R_n = \sum_{i=1}^{n} f(x_i)\,\Delta x`, 'R sub n igual a suma desde i igual a 1 hasta n de f(x sub i ) delta x'],
  [String.raw`\lim_{n \to \infty} R_n = \frac{100}{3}`, 'límite cuando n tiende a infinito de R sub n igual a 100 entre 3'],
  [String.raw`\left[2x^{3} - 4x\right]_{2}^{4} = 104`, '[2x al cubo menos 4x ] evaluado entre 2 y 4 igual a 104'],
  [String.raw`3\ln x`, '3 logaritmo natural de x'],
  [String.raw`\tan^{4}x\sec^{2}x`, 'tangente elevado a 4 x secante al cuadrado x'],
  [String.raw`\ln\left|\cos 3x\right| + C`, 'logaritmo natural de valor absoluto de coseno 3x más C'],
  [String.raw`\left|x\right|_{0}^{1}`, 'barra x barra evaluado entre 0 y 1'],
];

let fails = 0;
for (const [tex, want] of CASES) {
  const got = texToSpeech(tex);
  if (got !== want) { fails++; console.error(`FALLO ${tex}\n   esperado: ${want}\n   obtenido: ${got}`); }
}
const rich = richToSpeech('Valor de $\\int_{-1}^{2} \\big[x^3 - x\\big]dx$ (sin valor absoluto)');
if (/\bbig\b|\bsub\b/.test(rich)) { fails++; console.error('FALLO richToSpeech:', rich); }
console.log(`lectura hablada: ${CASES.length + 1} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
