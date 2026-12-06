// Funciones con estructuras (desde 0.34.0): escribir una función que recibe una estructura de campos
// enteros (struct en C y C++, una clase con sus campos en Java y Python, struct con #[derive(Clone, Copy)]
// en Rust) o un arreglo de ellas. La definición de la estructura ya está en el código inicial.
// Nivel normal: una estructura por valor (área y perímetro de un rectángulo, una hora en minutos, el cuadrante de
// un punto, el valor de un producto, la distancia entre dos puntos). Nivel intermedio: modificarla por referencia
// (mover un punto, avanzar una hora, escalar un rectángulo, vender un producto) y recorridos sencillos de
// un arreglo de estructuras (aprobados, promedio, valor del inventario, subir notas). Nivel difícil: algoritmos con
// arreglos de estructuras (el mejor alumno, buscar por código, ordenar por nota, aplicar un descuento, el
// punto más cercano al origen y la hora más temprana).
import type { CodeParam, CodeStruct, Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { c } from '../shared';
import { ALUMNO, HORA, PRODUCTO, PUNTO, RECT } from '../structs/lib';
import { examplesFirst, writingExercise, type Args, type Task, basicFns } from './lib';

const S = (x: { name: string; fields: string[] }): CodeStruct => ({ name: x.name, fields: [...x.fields] });
const ST = { punto: S(PUNTO), rect: S(RECT), hora: S(HORA), alumno: S(ALUMNO), producto: S(PRODUCTO) };
/** Definición en C, que va antes de la solución (la lee el analizador de C). */
const def = (s: CodeStruct) => `struct ${s.name} {\n${s.fields.map(f => `  int ${f};\n`).join('')}};\n\n`;
const val = (name: string, s: CodeStruct): CodeParam => ({ t: 'S', name, st: s.name });
const ref = (name: string, s: CodeStruct): CodeParam => ({ t: 'S&', name, st: s.name });
const arrOf = (name: string, s: CodeStruct): CodeParam => ({ t: 'S[]', name, st: s.name });
const N: CodeParam = { t: 'int', name: 'n' };

type Pt = number[];
const rect = (r: Rng): Pt => [r.int(1, 30), r.int(1, 30)];
const hora = (r: Rng): Pt => [r.int(0, 23), r.int(0, 59)];
const punto = (r: Rng, lo = -20, hi = 20): Pt => [r.int(lo, hi), r.int(lo, hi)];
const producto = (r: Rng): Pt => [r.int(100, 999), r.int(1, 500), r.int(0, 50)];
/** n alumnos con id distintos (1 a 40) y notas en [lo, hi]. */
const alumnos = (r: Rng, n: number, lo = 0, hi = 100): Pt[] => r.shuffle(Array.from({ length: 40 }, (_, i) => i + 1)).slice(0, n).map(id => [id, r.int(lo, hi)]);
/** n productos con códigos distintos. */
const productos = (r: Rng, n: number): Pt[] => r.shuffle(Array.from({ length: 900 }, (_, i) => i + 100)).slice(0, n).map(cod => [cod, r.int(1, 500), r.int(0, 50)]);
const puntos = (r: Rng, n: number, lo = -20, hi = 20): Pt[] => Array.from({ length: n }, () => punto(r, lo, hi));
const horas = (r: Rng, n: number): Pt[] => Array.from({ length: n }, () => hora(r));
const withN = (g: Pt[]): Args => [g, g.length];

const L1: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'area', ret: 'int', params: [val('r', ST.rect)], mode: 'ret', structs: [ST.rect],
    what: `devuelve el área del rectángulo ${c('r')} (su ${c('ancho')} por su ${c('alto')}).`,
    sol: `${def(ST.rect)}int area(struct Rect r) {\n  return r.ancho * r.alto;\n}`,
    tests: () => examplesFirst(r, [[rect(r)], [rect(r)], [rect(r)]], [[[1, 1]], [[7, 7]], [[250, 100]], [[1, 30]]]),
    idea: `Los campos de una estructura se leen con un punto: ${c('r.ancho')} y ${c('r.alto')}. El área es su producto. La estructura llega por valor (una copia), así que solo se lee.`,
    hints: ['Un campo se lee con el nombre de la variable, un punto y el campo: r.ancho.', 'Devuelve r.ancho * r.alto.'],
  }),
  r => ({
    fn: 'perimetro', ret: 'int', params: [val('r', ST.rect)], mode: 'ret', structs: [ST.rect],
    what: `devuelve el perímetro del rectángulo ${c('r')}: la suma de sus cuatro lados (dos miden ${c('ancho')} y dos ${c('alto')}).`,
    sol: `${def(ST.rect)}int perimetro(struct Rect r) {\n  return 2 * (r.ancho + r.alto);\n}`,
    tests: () => examplesFirst(r, [[rect(r)], [rect(r)], [rect(r)]], [[[1, 1]], [[5, 5]], [[300, 2]], [[13, 8]]]),
    idea: `Hay dos lados de cada medida: ${c('2 * (r.ancho + r.alto)')}. Sin los paréntesis, ${c('2 * r.ancho + r.alto')} sumaría el alto una sola vez.`,
    hints: ['Hay dos lados de ancho y dos de alto.', 'Devuelve 2 * (r.ancho + r.alto).'],
  }),
  r => ({
    fn: 'aMinutos', ret: 'int', params: [val('t', ST.hora)], mode: 'ret', structs: [ST.hora],
    what: `devuelve cuántos minutos han pasado desde las 0:00 hasta la hora ${c('t')} (${c('h')} horas y ${c('m')} minutos, en formato de 24 horas).`,
    sol: `${def(ST.hora)}int aMinutos(struct Hora t) {\n  return t.h * 60 + t.m;\n}`,
    tests: () => examplesFirst(r, [[hora(r)], [hora(r)], [hora(r)]], [[[0, 0]], [[23, 59]], [[12, 0]], [[0, 45]]]),
    idea: `Cada hora tiene 60 minutos: ${c('t.h * 60')} son los minutos de las horas completas, y se suman los ${c('t.m')} minutos restantes.`,
    hints: ['Cada hora son 60 minutos.', 'Devuelve t.h * 60 + t.m.'],
  }),
  r => ({
    fn: 'cuadrante', ret: 'int', params: [val('p', ST.punto)], mode: 'ret', structs: [ST.punto],
    what: `devuelve el cuadrante del plano en que está el punto ${c('p')}: ${c('1')} si ${c('x')} y ${c('y')} son positivos, ${c('2')} si ${c('x')} es negativo y ${c('y')} positivo, ${c('3')} si ambos son negativos y ${c('4')} si ${c('x')} es positivo y ${c('y')} negativo. Si el punto está sobre un eje (alguna coordenada es 0), devuelve ${c('0')}.`,
    sol: `${def(ST.punto)}int cuadrante(struct Punto p) {\n  if (p.x == 0 || p.y == 0) return 0;\n  if (p.x > 0) {\n    if (p.y > 0) return 1;\n    return 4;\n  }\n  if (p.y > 0) return 2;\n  return 3;\n}`,
    tests: () => examplesFirst(r, [[[r.int(1, 9), r.int(1, 9)]], [[-r.int(1, 9), -r.int(1, 9)]], [[-r.int(1, 9), r.int(1, 9)]], [[r.int(1, 9), -r.int(1, 9)]]], [[[0, 0]], [[0, r.int(1, 9)]], [[-r.int(1, 9), 0]], [[20, -1]]]),
    idea: `Primero se descarta el caso de los ejes (${c('p.x == 0 || p.y == 0')}); después, el signo de ${c('p.x')} separa los cuadrantes 1 y 4 (derecha) de los 2 y 3 (izquierda), y el de ${c('p.y')} decide entre arriba y abajo.`,
    hints: ['Revisa primero si alguna coordenada es 0.', 'Con x > 0 el cuadrante es 1 o 4, según el signo de y; con x < 0, 2 o 3.'],
  }),
  r => ({
    fn: 'valor', ret: 'int', params: [val('p', ST.producto)], mode: 'ret', structs: [ST.producto],
    what: `devuelve cuánto vale en total la existencia del producto ${c('p')}: su ${c('precio')} por su ${c('cantidad')} (el ${c('codigo')} no se usa).`,
    sol: `${def(ST.producto)}int valor(struct Producto p) {\n  return p.precio * p.cantidad;\n}`,
    tests: () => examplesFirst(r, [[producto(r)], [producto(r)], [producto(r)]], [[[101, 35, 0]], [[999, 1, 1]], [[500, 500, 50]]]),
    idea: `Solo intervienen dos campos: ${c('p.precio * p.cantidad')}. El primero, ${c('codigo')}, identifica al producto pero no cambia su valor; con cantidad 0 el valor es 0.`,
    hints: ['El código no interviene en el cálculo.', 'Devuelve p.precio * p.cantidad.'],
  }),
  r => ({
    fn: 'distancia', ret: 'int', params: [val('a', ST.punto), val('b', ST.punto)], mode: 'ret', structs: [ST.punto],
    what: `devuelve la distancia «de taxista» entre los puntos ${c('a')} y ${c('b')}: la diferencia de sus ${c('x')} más la diferencia de sus ${c('y')}, ambas en valor absoluto (${c('|a.x - b.x| + |a.y - b.y|')}).`,
    sol: `${def(ST.punto)}int distancia(struct Punto a, struct Punto b) {\n  int dx = a.x - b.x;\n  int dy = a.y - b.y;\n  if (dx < 0) dx = -dx;\n  if (dy < 0) dy = -dy;\n  return dx + dy;\n}`,
    tests: () => { const p = punto(r); return examplesFirst(r, [[punto(r), punto(r)], [punto(r), punto(r)], [punto(r), punto(r)]], [[p, p], [[0, 0], [3, 4]], [[5, -2], [-5, 2]], [[-20, -20], [20, 20]]]); },
    idea: `Se restan las coordenadas de los dos puntos y cada diferencia se vuelve positiva (si es negativa, se le cambia el signo) antes de sumarlas. Sin el valor absoluto, ${c('(5, -2)')} y ${c('(-5, 2)')} darían 0.`,
    hints: ['Calcula dx = a.x − b.x y dy = a.y − b.y.', 'Si una diferencia es negativa, cámbiale el signo; después súmalas.'],
  }),
];

const L2: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'mueve', ret: 'void', params: [ref('p', ST.punto), { t: 'int', name: 'dx' }, { t: 'int', name: 'dy' }], mode: 'arr', arg: 0, structs: [ST.punto],
    what: `mueve el punto ${c('p')}: le suma ${c('dx')} a su ${c('x')} y ${c('dy')} a su ${c('y')}. No devuelve nada: modifica el punto que recibe.`,
    sol: `${def(ST.punto)}void mueve(struct Punto *p, int dx, int dy) {\n  p->x += dx;\n  p->y += dy;\n}`,
    tests: () => examplesFirst(r, [[punto(r), r.int(1, 9), r.int(-9, -1)], [punto(r), r.int(-9, 9), r.int(-9, 9)], [punto(r), r.int(-9, 9), r.int(1, 9)]], [[[0, 0], 0, 0], [[3, 4], -3, -4], [[-20, 20], 40, -40]]),
    idea: `Para que el cambio se vea fuera de la función, el punto se pasa por referencia: en C, un apuntador (los campos se usan con ${c('p->x')}, que es ${c('(*p).x')}); en C++, ${c('Punto &p')}; en Java y Python, el parámetro ya es el mismo objeto; en Rust, ${c('&mut Punto')}. Si se recibiera por valor, se movería una copia y el punto original quedaría igual.`,
    hints: ['Suma dx al campo x y dy al campo y.', 'En C los campos de un apuntador se usan con ->: p->x += dx.'],
  }),
  r => ({
    fn: 'avanza', ret: 'void', params: [ref('t', ST.hora), { t: 'int', name: 'minutos' }], mode: 'arr', arg: 0, structs: [ST.hora],
    what: `adelanta la hora ${c('t')} (formato de 24 horas) ${c('minutos')} minutos. Al pasar de 59 minutos se suma una hora, y después de las 23:59 sigue las 0:00. No devuelve nada: modifica la hora que recibe.`,
    sol: `${def(ST.hora)}void avanza(struct Hora *t, int minutos) {\n  int total = t->h * 60 + t->m + minutos;\n  t->h = (total / 60) % 24;\n  t->m = total % 60;\n}`,
    tests: () => examplesFirst(r, [[[r.int(1, 10), r.int(0, 20)], r.int(5, 30)], [[r.int(8, 20), r.int(40, 59)], r.int(25, 90)], [hora(r), r.int(0, 600)]], [[[23, 59], 1], [[0, 0], 0], [[22, 30], 150], [[10, 15], 1440], [[5, 5], 55]]),
    idea: `Lo más sencillo es pasar todo a minutos (${c('t->h * 60 + t->m + minutos')}) y volver a separarlo: las horas son ${c('total / 60')} (con ${c('% 24')} para dar la vuelta después de medianoche) y los minutos, ${c('total % 60')}. Sumar los minutos y luego corregir con un if falla cuando se avanza más de una hora.`,
    hints: ['Convierte la hora a minutos desde las 0:00 y suma los minutos.', 'Las horas son total / 60 % 24 y los minutos total % 60.'],
  }),
  r => ({
    fn: 'escala', ret: 'void', params: [ref('r', ST.rect), { t: 'int', name: 'k' }], mode: 'arr', arg: 0, structs: [ST.rect],
    what: `multiplica el ${c('ancho')} y el ${c('alto')} del rectángulo ${c('r')} por ${c('k')}. No devuelve nada: modifica el rectángulo que recibe.`,
    sol: `${def(ST.rect)}void escala(struct Rect *r, int k) {\n  r->ancho *= k;\n  r->alto *= k;\n}`,
    tests: () => examplesFirst(r, [[rect(r), r.int(2, 5)], [rect(r), r.int(2, 9)], [rect(r), 10]], [[[1, 1], 1], [[7, 3], 0], [[30, 30], 100]]),
    idea: `Ambos campos se multiplican por ${c('k')} y, como el rectángulo se pasa por referencia, el cambio queda en el original. En C: ${c('r->ancho *= k')}.`,
    hints: ['Multiplica los dos campos por k.', 'El rectángulo debe pasarse por referencia (en C, con un apuntador y ->).'],
  }),
  r => ({
    fn: 'vende', ret: 'int', params: [ref('p', ST.producto), { t: 'int', name: 'n' }], mode: 'arr', arg: 0, structs: [ST.producto],
    what: `registra la venta de ${c('n')} piezas del producto ${c('p')}: si hay suficientes (${c('n')} no es mayor que su ${c('cantidad')}), le resta ${c('n')} a la cantidad y devuelve ${c('1')}; si no, no cambia nada y devuelve ${c('0')}.`,
    sol: `${def(ST.producto)}int vende(struct Producto *p, int n) {\n  if (n > p->cantidad) return 0;\n  p->cantidad -= n;\n  return 1;\n}`,
    tests: () => {
      const a = producto(r), b = producto(r);
      return examplesFirst(r, [[[a[0], a[1], 20], r.int(1, 19)], [[b[0], b[1], r.int(0, 9)], r.int(10, 30)], [producto(r), r.int(0, 50)]], [[[101, 50, 5], 5], [[202, 9, 0], 1], [[303, 1, 7], 0], [[404, 99, 3], 4]]);
    },
    idea: `Primero se revisa si alcanza: si ${c('n')} es mayor que la cantidad, se devuelve 0 sin tocar nada. Si alcanza (también cuando se vende todo: ${c('n')} igual a la cantidad), se resta y se devuelve 1. El producto se pasa por referencia para que la resta quede en el original.`,
    hints: ['Si n es mayor que la cantidad, devuelve 0 sin modificar nada.', 'Si no, resta n a la cantidad y devuelve 1.'],
  }),
  r => ({
    fn: 'aprobados', ret: 'int', params: [arrOf('g', ST.alumno), N], mode: 'ret', structs: [ST.alumno],
    what: `devuelve cuántos de los ${c('n')} alumnos del arreglo ${c('g')} aprobaron, es decir, tienen ${c('nota')} de 60 o más.`,
    sol: `${def(ST.alumno)}int aprobados(struct Alumno g[], int n) {\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (g[i].nota >= 60) k++;\n  }\n  return k;\n}`,
    tests: () => examplesFirst(r, [withN(alumnos(r, 4)), withN(alumnos(r, 5)), withN(alumnos(r, 6))], [withN([[7, 60]]), withN([[3, 59]]), withN(alumnos(r, 4, 0, 59)), withN(alumnos(r, 3, 60, 100))]),
    idea: `Cada elemento del arreglo es una estructura: su campo se lee con ${c('g[i].nota')} (primero el índice, después el campo). Se cuentan las notas de 60 o más; el 60 sí aprueba.`,
    hints: ['Recorre el arreglo con un índice i de 0 a n − 1.', 'La nota del alumno i es g[i].nota; cuenta las que son >= 60.'],
  }),
  r => ({
    fn: 'promedio', ret: 'int', params: [arrOf('g', ST.alumno), N], mode: 'ret', structs: [ST.alumno],
    what: `devuelve el promedio de las notas de los ${c('n')} alumnos del arreglo ${c('g')}, como entero (la parte decimal se descarta).`,
    sol: `${def(ST.alumno)}int promedio(struct Alumno g[], int n) {\n  int s = 0;\n  for (int i = 0; i < n; i++) {\n    s += g[i].nota;\n  }\n  return s / n;\n}`,
    tests: () => examplesFirst(r, [withN(alumnos(r, 3)), withN(alumnos(r, 4)), withN(alumnos(r, 5))], [withN([[9, 77]]), withN([[1, 100], [2, 99]]), withN([[4, 0], [5, 0], [6, 1]]), withN(alumnos(r, 6, 90, 100))]),
    idea: `Se suman los campos ${c('g[i].nota')} y la suma se divide entre ${c('n')} al final (no en cada paso). La división entera descarta los decimales: 199 / 2 da 99.`,
    hints: ['Suma g[i].nota de todos los alumnos.', 'Divide la suma entre n después del ciclo.'],
  }),
  r => ({
    fn: 'inventario', ret: 'int', params: [arrOf('prod', ST.producto), N], mode: 'ret', structs: [ST.producto],
    what: `devuelve el valor total del inventario: la suma, para los ${c('n')} productos del arreglo ${c('prod')}, de su ${c('precio')} por su ${c('cantidad')}.`,
    sol: `${def(ST.producto)}int inventario(struct Producto prod[], int n) {\n  int s = 0;\n  for (int i = 0; i < n; i++) {\n    s += prod[i].precio * prod[i].cantidad;\n  }\n  return s;\n}`,
    tests: () => examplesFirst(r, [withN(productos(r, 2)), withN(productos(r, 3)), withN(productos(r, 4))], [withN([[111, 10, 0]]), withN([[123, 7, 3]]), withN(productos(r, 5).map(p => [p[0], p[1], 0])), withN(productos(r, 6))]),
    idea: `Para cada producto se multiplica su precio por su cantidad (${c('prod[i].precio * prod[i].cantidad')}) y el resultado se acumula. Sumar todos los precios y todas las cantidades por separado y multiplicar al final da otro número.`,
    hints: ['El valor de un producto es prod[i].precio * prod[i].cantidad.', 'Acumula ese valor para todos los productos.'],
  }),
  r => ({
    fn: 'subeNotas', ret: 'void', params: [arrOf('g', ST.alumno), N, { t: 'int', name: 'k' }], mode: 'arr', arg: 0, structs: [ST.alumno],
    what: `le sube ${c('k')} puntos a la nota de cada uno de los ${c('n')} alumnos del arreglo ${c('g')}, sin pasar de 100 (una nota que quedaría arriba de 100 queda en 100). No devuelve nada: modifica el arreglo.`,
    sol: `${def(ST.alumno)}void subeNotas(struct Alumno g[], int n, int k) {\n  for (int i = 0; i < n; i++) {\n    g[i].nota += k;\n    if (g[i].nota > 100) g[i].nota = 100;\n  }\n}`,
    tests: () => examplesFirst(r, [[...withN(alumnos(r, 3, 40, 80)), r.int(5, 15)], [...withN(alumnos(r, 4, 70, 100)), r.int(10, 20)], [...withN(alumnos(r, 5)), r.int(1, 30)]], [[...withN([[1, 100]]), 5], [...withN([[2, 95], [3, 96]]), 5], [...withN(alumnos(r, 3)), 0], [...withN([[8, 0], [9, 50]]), 100]]),
    idea: `Un arreglo se pasa por referencia, así que modificar ${c('g[i].nota')} cambia el arreglo original. Después de sumar se corrige el tope: si pasó de 100, queda en 100.`,
    hints: ['Suma k a g[i].nota para cada alumno.', 'Si la nota pasa de 100, déjala en 100.'],
  }),
];

const L3: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'mejorAlumno', ret: 'int', params: [arrOf('g', ST.alumno), N], mode: 'ret', structs: [ST.alumno],
    what: `devuelve el ${c('id')} del alumno con la nota más alta del arreglo ${c('g')} (de ${c('n')} alumnos). Si varios empatan, el que aparece primero.`,
    sol: `${def(ST.alumno)}int mejorAlumno(struct Alumno g[], int n) {\n  int k = 0;\n  for (int i = 1; i < n; i++) {\n    if (g[i].nota > g[k].nota) k = i;\n  }\n  return g[k].id;\n}`,
    tests: () => {
      const tie = alumnos(r, 4, 0, 80); tie[1][1] = 95; tie[3][1] = 95;
      const last = alumnos(r, 5, 0, 70); last[4][1] = 88;
      return examplesFirst(r, [withN(alumnos(r, 4)), withN(alumnos(r, 5)), withN(alumnos(r, 6))], [withN([[17, 0]]), withN(tie), withN(last), withN(alumnos(r, 3, 0, 0))]);
    },
    idea: `Se guarda la posición ${c('k')} del mejor hasta el momento (empieza en 0) y se compara cada nota con ${c('g[k].nota')}; con ${c('>')} estricto, un empate no cambia al que apareció primero. Al final se devuelve ${c('g[k].id')}: el id, no la nota ni la posición.`,
    hints: ['Guarda la posición del mejor alumno visto hasta ahora.', 'Compara con > (no >=) para que gane el primero en un empate, y devuelve su id.'],
  }),
  r => ({
    fn: 'buscaProducto', ret: 'int', params: [arrOf('prod', ST.producto), N, { t: 'int', name: 'codigo' }], mode: 'ret', structs: [ST.producto],
    what: `devuelve la posición (desde 0) del producto con el ${c('codigo')} dado en el arreglo ${c('prod')} de ${c('n')} productos, o ${c('-1')} si no está. Los códigos no se repiten.`,
    sol: `${def(ST.producto)}int buscaProducto(struct Producto prod[], int n, int codigo) {\n  for (int i = 0; i < n; i++) {\n    if (prod[i].codigo == codigo) return i;\n  }\n  return -1;\n}`,
    tests: () => {
      const g = productos(r, 5), h = productos(r, 4);
      const absent = (x: Pt[]) => { let k = r.int(100, 999); while (x.some(p => p[0] === k)) k = r.int(100, 999); return k; };
      return examplesFirst(r, [[g, 5, g[r.int(1, 3)][0]], [h, 4, absent(h)], [g, 5, g[4][0]]], [[g, 5, g[0][0]], [[[555, 10, 1]], 1, 555], [[[555, 10, 1]], 1, 556], [h, 4, h[0][1]]]);
    },
    idea: `Búsqueda lineal: se compara el campo ${c('prod[i].codigo')} de cada producto y, al encontrarlo, se devuelve ${c('i')} de inmediato. El ${c('return -1')} va después del ciclo: solo se llega a él si ninguno coincidió. Un precio igual al código buscado no cuenta.`,
    hints: ['Compara prod[i].codigo con el código buscado.', 'Devuelve i al encontrarlo; el -1 va después del ciclo.'],
  }),
  r => ({
    fn: 'ordena', ret: 'void', params: [arrOf('g', ST.alumno), N], mode: 'arr', arg: 0, structs: [ST.alumno],
    what: `ordena los ${c('n')} alumnos del arreglo ${c('g')} de la nota más alta a la más baja; si dos tienen la misma nota, va primero el de menor ${c('id')}. Cada alumno se mueve completo (su ${c('id')} junto con su ${c('nota')}). No devuelve nada: modifica el arreglo.`,
    sol: `${def(ST.alumno)}void ordena(struct Alumno g[], int n) {\n  for (int i = 0; i < n - 1; i++) {\n    for (int j = 0; j < n - 1 - i; j++) {\n      if (g[j].nota < g[j + 1].nota || (g[j].nota == g[j + 1].nota && g[j].id > g[j + 1].id)) {\n        struct Alumno t = g[j];\n        g[j] = g[j + 1];\n        g[j + 1] = t;\n      }\n    }\n  }\n}`,
    tests: () => {
      const tie = alumnos(r, 5, 50, 90); tie[0][1] = 77; tie[3][1] = 77;
      const sorted = alumnos(r, 4).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
      return examplesFirst(r, [withN(alumnos(r, 4)), withN(tie), withN(alumnos(r, 6))], [withN([[12, 70]]), withN(sorted), withN(sorted.slice().reverse()), withN(alumnos(r, 3, 80, 80))]);
    },
    idea: `Sirve cualquier ordenamiento (aquí, burbuja) comparando por nota y, si empatan, por id. Lo importante es intercambiar la estructura completa con una variable temporal del mismo tipo (${c('struct Alumno t = g[j];')}); intercambiar solo las notas dejaría cada nota con otro alumno. En Java y Python ${c('t = g[j]')} no copia: ${c('t')} es otro nombre para el mismo objeto, y las tres asignaciones intercambian las referencias (pero cambiar los campos de ${c('g[j]')} cambiaría también ${c('t')}). En Rust, como ${c('Alumno')} es Copy, ${c('let t = g[j];')} sí copia; también sirve ${c('g.swap(j, j + 1)')}.`,
    hints: ['Compara por nota (de mayor a menor) y, si empatan, por id (de menor a mayor).', 'Intercambia los alumnos completos con una variable temporal del tipo de la estructura.'],
  }),
  r => ({
    fn: 'descuento', ret: 'void', params: [arrOf('prod', ST.producto), N, { t: 'int', name: 'pct' }], mode: 'arr', arg: 0, structs: [ST.producto],
    what: `aplica un descuento del ${c('pct')} por ciento al precio de cada uno de los ${c('n')} productos del arreglo ${c('prod')}, solo a los que tienen al menos 10 piezas (${c('cantidad >= 10')}). El descuento se calcula con división entera: el precio baja ${c('precio * pct / 100')}. No devuelve nada: modifica el arreglo.`,
    sol: `${def(ST.producto)}void descuento(struct Producto prod[], int n, int pct) {\n  for (int i = 0; i < n; i++) {\n    if (prod[i].cantidad >= 10) {\n      prod[i].precio -= prod[i].precio * pct / 100;\n    }\n  }\n}`,
    tests: () => examplesFirst(r, [[...withN(productos(r, 3)), r.pick([10, 20, 25])], [...withN(productos(r, 4)), r.pick([15, 30, 50])], [...withN(productos(r, 5)), r.int(1, 99)]], [[...withN([[100, 99, 10]]), 10], [...withN([[200, 99, 9]]), 50], [...withN(productos(r, 3)), 0], [...withN([[300, 7, 40], [301, 400, 12]]), 100]]),
    idea: `El descuento se calcula sobre el precio de cada producto (${c('prod[i].precio * pct / 100')}) y se resta del mismo campo, solo si ${c('prod[i].cantidad >= 10')}. El orden importa: con división entera, ${c('pct / 100')} vale 0 (si ${c('pct')} es menor que 100) y ${c('precio * (pct / 100)')} nunca descontaría nada; por eso se multiplica primero y se divide después.`,
    hints: ['Revisa la cantidad de cada producto antes de cambiar su precio.', 'El precio baja precio * pct / 100 (multiplica primero y divide después).'],
  }),
  r => ({
    fn: 'masCercano', ret: 'int', params: [arrOf('pts', ST.punto), N], mode: 'ret', structs: [ST.punto],
    what: `devuelve la posición (desde 0) del punto del arreglo ${c('pts')} (de ${c('n')} puntos) más cercano al origen. Compara ${c('x * x + y * y')} (el cuadrado de la distancia, que ordena igual sin raíces). Si varios empatan, el primero.`,
    sol: `${def(ST.punto)}int masCercano(struct Punto pts[], int n) {\n  int k = 0;\n  int mejor = pts[0].x * pts[0].x + pts[0].y * pts[0].y;\n  for (int i = 1; i < n; i++) {\n    int d = pts[i].x * pts[i].x + pts[i].y * pts[i].y;\n    if (d < mejor) {\n      mejor = d;\n      k = i;\n    }\n  }\n  return k;\n}`,
    tests: () => {
      const tie = puntos(r, 4, 5, 20); tie[1] = [3, -4]; tie[2] = [-5, 0];
      const last = puntos(r, 5, 6, 20); last[4] = [1, -1];
      return examplesFirst(r, [withN(puntos(r, 3)), withN(puntos(r, 4)), withN(puntos(r, 5))], [withN([[9, -9]]), withN(tie), withN(last), withN([[2, 2], [0, 0], [0, 0]])]);
    },
    idea: `Se calcula ${c('x * x + y * y')} para cada punto y se guarda la posición del menor. No hace falta la raíz: si un cuadrado es menor, la distancia también. Con ${c('<')} estricto gana el primero en un empate; se devuelve la posición, no la distancia.`,
    hints: ['La distancia al cuadrado es pts[i].x * pts[i].x + pts[i].y * pts[i].y.', 'Guarda la menor y su posición; actualiza solo si encuentras una estrictamente menor.'],
  }),
  r => ({
    fn: 'masTemprana', ret: 'int', params: [arrOf('hs', ST.hora), N], mode: 'ret', structs: [ST.hora],
    what: `devuelve la posición (desde 0) de la hora más temprana del día en el arreglo ${c('hs')} de ${c('n')} horas (formato de 24 horas). Si varias son iguales, la primera.`,
    sol: `${def(ST.hora)}int masTemprana(struct Hora hs[], int n) {\n  int k = 0;\n  for (int i = 1; i < n; i++) {\n    if (hs[i].h < hs[k].h || (hs[i].h == hs[k].h && hs[i].m < hs[k].m)) k = i;\n  }\n  return k;\n}`,
    tests: () => {
      const same: Pt[] = [[r.int(8, 23), r.int(0, 59)], [7, 50], [7, 5], [r.int(8, 23), r.int(0, 4)]];
      const tie = horas(r, 3).map(x => [Math.max(x[0], 12), x[1]]); tie[0] = [9, 30]; tie[2] = [9, 30];
      return examplesFirst(r, [withN(horas(r, 3)), withN(horas(r, 4)), withN(horas(r, 5))], [withN([[23, 59]]), withN(same), withN(tie), withN([[0, 1], [0, 0], [23, 59]])]);
    },
    idea: `Una hora es anterior a otra si su ${c('h')} es menor o, con la misma ${c('h')}, su ${c('m')} es menor (o se comparan ${c('h * 60 + m')}). Comparar solo los minutos, o solo las horas, falla con 7:50 y 7:05.`,
    hints: ['Compara primero las horas; si son iguales, los minutos.', 'Guarda la posición de la más temprana; actualízala solo si encuentras una estrictamente anterior.'],
  }),
];

/** Cómo se recibe cada clase de parámetro en cada lenguaje. */
function given(t: Task): string[] {
  const s = t.structs![0];
  const ex = t.params.find(p => p.st === s.name)!;
  const sample = ({ Punto: [3, -2], Rect: [4, 7], Hora: [9, 30], Alumno: [12, 85], Producto: [101, 25, 4] } as Record<string, number[]>)[s.name] ?? s.fields.map((_, i) => i + 1);
  const lines = [`La estructura ${c(s.name)} tiene los campos ${s.fields.map(f => c(f)).join(s.fields.length === 2 ? ' y ' : ', ')} (enteros, en ese orden) y ya está definida en el código inicial (en Java y Python, como una clase con su constructor). En las llamadas de ejemplo, ${c(`{${sample.join(', ')}}`)} es un ${s.name} con ${s.fields.map((f, i) => `${c(f)} = ${sample[i]}`).join(', ')}${ex.t === 'S[]' ? `, y ${c('{{…}, {…}}')} un arreglo de ellos` : ''}.`];
  if (ex.t === 'S&') lines.push(`Para modificarla, en C se recibe un apuntador (${c(`struct ${s.name} *${ex.name}`)}, y los campos se usan con ${c(`${ex.name}->${s.fields[0]}`)}); en C++, una referencia (${c(`${s.name} &${ex.name}`)}); en Java y Python, el objeto, que es el mismo de quien llama; en Rust, ${c(`&mut ${s.name}`)}.`);
  else if (ex.t === 'S[]') lines.push(`El arreglo se recibe como ${c(`struct ${s.name} ${ex.name}[]`)} en C, ${c(`${s.name} ${ex.name}[]`)} en C++, ${c(`${s.name}[] ${ex.name}`)} en Java, una lista de objetos en Python y ${c(`&${t.mode === 'arr' ? 'mut ' : ''}[${s.name}]`)} en Rust; el campo de un elemento se lee con ${c(`${ex.name}[i].${s.fields[s.fields.length - 1]}`)}.`);
  else lines.push(`Se recibe por valor (una copia): ${c(`struct ${s.name} ${ex.name}`)} en C, ${c(`${s.name} ${ex.name}`)} en C++ y Java, y ${c(`${ex.name}: ${s.name}`)} en Rust; los campos se leen con ${c(`${ex.name}.${s.fields[0]}`)}.`);
  return lines;
}

export const pwSt: Generator = {
  id: 'pw-st',
  topic: 'writing',
  title: 'Funciones con estructuras',
  description: 'Escribir una función que recibe una estructura de campos enteros (struct en C y C++, una clase en Java y Python, struct en Rust) o un arreglo de ellas, verificada con casos de prueba: área y perímetro de un rectángulo, una hora en minutos, el cuadrante de un punto, el valor de un producto y la distancia entre dos puntos (normal); mover un punto, avanzar una hora, escalar un rectángulo y vender un producto por referencia, y aprobados, promedio, valor del inventario y subir notas en un arreglo (intermedio); el mejor alumno, buscar un producto, ordenar por nota, aplicar un descuento, el punto más cercano al origen y la hora más temprana (difícil).',
  basic: basicFns('area', 'perimetro', 'aMinutos'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? L1 : d === 2 ? L2 : L3;
      const t = r.pick(pool)(r);
      const ex = writingExercise(base, r, t, given(t));
      if (ex) return ex;
    }
  },
};
