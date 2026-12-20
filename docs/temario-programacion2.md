# Programación 2 — temario y diseño

Materia que sigue a Programación 1: estructuras de datos y, después, programación orientada a objetos. Temario
propuesto por el asistente y aprobado por el usuario el 14 de diciembre de 2026, con estas decisiones:

- **Lenguajes:** los cinco. C, C++, Java y Python siempre; **Rust** con `Option<Box<Nodo>>` cuando el código
  idiomático existe (recorridos, insertar al inicio, pilas, árboles). Cuando no (dos apuntadores al mismo nodo,
  cambiar un enlace a mitad de la lista, liberar a mano), la pestaña de Rust explica por qué, como en
  Programación 1.
- **Tipos de ejercicio:** de lectura (rastreo con el diagrama de la memoria, estado final, completar la línea,
  detectar errores como fugas, apuntadores colgantes o perder la lista) y de escritura (funciones calificadas
  con casos de prueba).
- **Una unidad por versión**, a partir de 0.60.0. Cada tema tiene tres tipos de ejercicio con los cuatro
  niveles (Básico, Normal, Intermedio, Difícil).

## Cómo se ve la memoria

Los programas salen del mismo árbol de sintaxis que Programación 1, extendido con nodos: crear un nodo
(`crearNodo` con `malloc` en C, `new` en C++ y Java, `Nodo(…)` en Python, `Box::new` en Rust), leer y cambiar
campos (`p->dato`, `p->sig`), comparar con `NULL` y liberar (`free` en C, `delete` en C++; en Java, Python y
Rust la memoria se libera sola, y el listado lo dice en un comentario). El intérprete lleva el **montón**: qué
nodos existen, sus valores y enlaces, cuáles ya nada alcanza (fugas) y qué apuntadores señalan un nodo ya
liberado (colgantes); usar un nodo liberado, liberarlo dos veces o leer un campo con `NULL` detiene el programa
con el error.

En la solución y en el rastreo paso a paso, el montón se dibuja como **cajas y flechas**: cada nodo es una caja
con su dato y la casilla de su enlace, la lista queda en una fila de izquierda a derecha, los apuntadores van
encima del nodo al que señalan, las fugas en rojo y punteadas, y lo que cambió en el paso, en verde. El mismo
diagrama tiene una versión en texto para lectores de pantalla y para el modo sin interfaz.

Convención de las funciones que cambian la lista: **regresan la nueva cabeza** y quien llama la guarda
(`cab = insertarInicio(cab, 5);`). Así el código es el mismo en los cinco lenguajes (en C no hace falta
`struct Nodo **`) y en Rust la lista se mueve a la función y vuelve.

Los programas en C y C++ de estos temas se compilan además con AddressSanitizer en la verificación
(`npm run verify:programs`): sin errores de memoria y sin fugas, salvo en los ejercicios cuya respuesta es
justamente la fuga.

## Unidades y temas

### Unidad 1. Memoria dinámica y listas enlazadas (0.60.0)
1. **Memoria dinámica** (`dynmem`):
   - *Nodos y apuntadores* (`dm-trace`): qué imprime un programa que crea nodos y los usa con apuntadores;
     dos apuntadores al mismo nodo, nodos enlazados con `sig`, funciones que reciben o regresan un apuntador.
   - *Estado de la memoria* (`dm-state`): elegir cómo queda la memoria (a qué nodos llega cada apuntador y qué
     nodos ya no tienen ninguno) después de unas instrucciones; las opciones incorrectas son errores típicos
     (olvidar el nodo viejo, confundir copiar el apuntador con copiar el nodo).
   - *Errores de memoria* (`dm-errors`): ninguno, usar un nodo liberado, liberar dos veces, una fuga o usar
     `NULL`, en programas con uno o dos apuntadores, al quitar el primero o liberar una lista y en funciones.
2. **Listas enlazadas** (`linked`):
   - *Recorrer una lista* (`ll-trace`): construir insertando al inicio (el orden se invierte) y recorrer con
     `p = p->sig` hasta `NULL`: imprimir, sumar, contar, funciones que leen o cambian cada nodo, comparar con el
     siguiente, buscar la posición, insertar después de la cabeza.
   - *Operaciones con listas* (`ll-ops`): cómo queda la lista después de insertar al inicio, al final y en
     orden, eliminar el primero o un valor e invertir; cada trampa es el resultado de un error típico.
   - *Escribir funciones con listas* (`ll-write`): longitud, suma, contar, contiene, máximo, último, posición,
     sumar a todos, insertar al inicio, al final y en orden, eliminar el primero, un valor o todas sus
     apariciones, invertir; calificadas con casos de prueba (lista vacía, un nodo, el valor al inicio o al
     final), en C, C++, Java o Python.

### Unidad 2. Pilas y colas (0.61.0)
3. **Pilas y colas** (`stacks`):
   - *Rastrear pilas y colas* (`sq-trace`): qué imprime un programa que usa una pila o una cola: con arreglo
     (`tope`, `frente` y `fin`), solo push (básico) u operaciones mezcladas; con lista enlazada, con el diagrama
     de la memoria; en Difícil, una cola circular de 4 casillas que da la vuelta, convertir a binario u octal con
     una pila y pasar los datos de una pila a otra. La trampa es la salida con la otra disciplina (LIFO o FIFO),
     sin el `%` o con los residuos en el orden en que se calculan.
   - *Completar la línea* (`sq-line`): la instrucción que falta en `push`, `pop`, `encolar` o `desencolar` para
     que el programa imprima una salida dada. Las opciones se escriben en el lenguaje de la pestaña (`p.sig` en
     Java y Python, `nullptr` y `new Nodo{…}` en C++, `as usize` en Rust) y cada una se ejecuta: las incorrectas
     dan otra salida, no terminan, usan un campo de `NULL` o se salen del arreglo.
   - *Escribir funciones de pilas y colas* (`sq-write`): con lista enlazada, calificadas con casos de prueba:
     push, cima, está vacía y tamaño; pop, encolar y fondo; vaciar, sacar hasta un dato y encolar sin repetir.
4. **Aplicaciones de pilas y colas** (`stackapps`), sin programa: se sigue el algoritmo a mano y la solución
   muestra la pila o la cola en cada paso.
   - *Símbolos balanceados* (`sa-balance`): si los paréntesis, corchetes y llaves están balanceados o cuál es el
     primer error (un cierre con la pila vacía, un cierre que no corresponde con la cima, aperturas sin cerrar);
     en Difícil, dentro de una expresión con letras y operadores.
   - *Notación posfija* (`sa-postfix`): evaluar una expresión posfija con una pila de números (la trampa son los
     operandos al revés) y pasar de infija a posfija con la pila de operadores, sin y con paréntesis.
   - *Simulación de una fila* (`sa-queue`): un cajero que atiende en orden de llegada (con esperas y tiempos
     libres) y la planificación por turnos (round robin) con un quantum, con llegadas durante la simulación.

Rust: los programas con arreglo están en Rust; los de lista enlazada que recorren con un segundo apuntador o leen
un campo fuera de un recorrido (encolar al final, `pop` que guarda el siguiente) no, y la pestaña explica por qué.

### Unidad 3. Recursión (0.62.0)
5. **Recursión en listas** (`reclists`): una lista es vacía o un nodo seguido de otra lista.
   - *Rastrear recursión en listas* (`rl-trace`): qué imprime el programa, con la tabla de llamadas (la lista que
     recibe y lo que regresa cada una): suma, longitud y contar (básico); imprimir antes o después de la llamada
     (normal); eliminar todas las apariciones, insertar en orden y quitar el último, que regresan la lista nueva
     (intermedio); invertir, mezclar dos listas ordenadas, duplicar cada nodo e imprimir y devolver a la vez
     (difícil).
   - *Completar la recursión* (`rl-line`): la línea que falta (caso base, paso recursivo o
     `cab->sig = f(cab->sig)`) para que el programa imprima una salida dada, con las opciones en el lenguaje de la
     pestaña; las incorrectas dan otra salida, no llegan al caso base o usan un campo de `NULL`.
   - *Escribir recursión en listas* (`rl-write`): sin ciclos, con casos de prueba: longitud, suma, contar y
     buscar; máximo, último, sumar a todos y comparar dos listas; eliminar todas las apariciones, insertar en
     orden, quitar el último e insertar al final.
6. **Divide y vencerás y vuelta atrás** (`divide`):
   - *Rastrear divide y vencerás* (`dv-trace`): búsqueda binaria recursiva, máximo y suma por mitades, potencia
     rápida, mergesort y quicksort (pivote: el último), con la tabla de llamadas.
   - *Rastrear vuelta atrás* (`dv-back`): cadenas de n dígitos, subconjuntos, subconjuntos con una suma dada (con
     poda), permutaciones y combinaciones; la trampa es el orden al probar las opciones al revés.
   - *Escribir divide y vencerás* (`dv-write`): búsqueda binaria, máximo y suma por mitades; potencia rápida,
     contar por mitades y primera aparición; contar subconjuntos con una suma, caminos en una cuadrícula y si
     existe un subconjunto con una suma.

Rust: la lista prestada se recibe como `&Option<Box<Nodo>>` y se desenvuelve con `let Some(nodo) = cab else`;
la que se regresa se recibe por valor y se rearma con `nodo.sig.take()` y `Some(nodo)`. Los programas que
reenlazan nodos que ya existen (invertir, mezclar, duplicar) no tienen Rust y la pestaña explica por qué.

### Unidad 4. Árboles binarios y de búsqueda (0.64.0)
7. **Árboles binarios** (`trees`): un árbol es vacío o un nodo con dos subárboles; las funciones se llaman con
   cada uno y combinan los resultados.
   - *Rastrear recorridos de árboles* (`bt-trace`): qué imprime el programa, con el árbol dibujado y la tabla de
     llamadas: preorden, inorden y posorden (básico); contar, sumar, la altura, las hojas y los mayores que un
     valor (normal); la profundidad de cada nodo, de mayor a menor, imprimir las hojas y los hijos de cada nodo
     (intermedio); por niveles, la suma de cada camino y el espejo (difícil).
   - *Completar la función del árbol* (`bt-line`): la línea que falta en una función recursiva para que el
     programa imprima una salida dada, con las opciones en el lenguaje de la pestaña.
   - *Escribir funciones con árboles* (`bt-write`): con casos de prueba (árbol vacío, una hoja, árboles
     torcidos): contar, sumar, las hojas y los mayores que un valor; la altura, la suma de las hojas, cuántos
     nodos hay en un nivel y cuántos tienen un solo hijo; si dos árboles son iguales, el espejo, el camino de
     mayor suma y quitar las hojas (que en C y C++ deben liberarse).
8. **Árboles binarios de búsqueda** (`bst`): los menores a la izquierda y los mayores a la derecha.
   - *Insertar, buscar y eliminar* (`bs-trace`): el árbol después de cada operación: insertar con la tabla del
     camino, buscar (y el camino que recorre), los repetidos que no se insertan y eliminar una hoja, un nodo con
     un hijo y uno con dos hijos (por su sucesor; la trampa es el predecesor).
   - *Completar la función del árbol de búsqueda* (`bs-line`): buscar, insertar, el mínimo y el máximo, imprimir
     un rango, contar en un rango y los casos de eliminar.
   - *Escribir funciones de árboles de búsqueda* (`bs-write`): buscar, el mínimo y el máximo; insertar, contar en
     un rango y el nivel de un dato; eliminar, quitar el mínimo y el k-ésimo menor.

El diagrama de la memoria dibuja el árbol (cada nodo en la columna de su lugar en inorden) y, en el rastreo paso a
paso, marca el nodo de la llamada actual, las llamadas que esperan su resultado y el orden en que un recorrido
visita los nodos. En la tabla de llamadas y en los casos de prueba, un árbol se escribe en una línea:
`5(3, 8(7, -))`.

Rust: el árbol prestado se recibe como `&Option<Box<Nodo>>`; el que se regresa (insertar, eliminar), por valor,
y se rearma con `nodo.izq.take()` y `Some(nodo)`. Los programas que copian un enlace en otro apuntador (buscar con
un cursor, el espejo) o comparan apuntadores no tienen Rust y la pestaña explica por qué; la escritura de árboles
se califica en C, C++, Java y Python.

### Unidad 5. Archivos (0.65.0 a 0.67.0)
9. **Archivos de texto** (`files`): abrir con un modo, leer o escribir con la variable del archivo y cerrarlo.
   - *Leer archivos de texto* (`fa-trace`): qué imprime un programa que lee `datos.txt` (el enunciado muestra los
     archivos): un primer renglón que dice cuántos números siguen (básico; la trampa suma también ese renglón);
     leer hasta el final del archivo (normal); registros de dos o tres números por renglón (intermedio); escribir
     `salida.txt`, cerrarlo y volver a leerlo (difícil; las trampas son abrirlo con `"a"` y leerlo antes de
     cerrarlo).
   - *Escribir archivos de texto* (`fa-file`): qué contiene `salida.txt` al terminar: un ciclo que escribe un
     renglón por vuelta (básico; la trampa es olvidar el salto de línea); abrir con `"w"` o con `"a"` un archivo
     que ya tenía algo (normal); copiar solo algunos registros de otro archivo (intermedio); varias aperturas
     seguidas con `"w"` y `"a"` (difícil).
   - *Errores con archivos* (`fa-errors`): el enunciado dice qué debería hacer el programa y se elige su error:
     abrir para leer un archivo que no existe, leer más renglones de los que tiene, leer lo escrito antes de cerrar
     el archivo (sigue en el búfer) o abrir con `"w"` uno que debía conservar; o ninguno.
   - *Registros con nombres* (`fa-names`, 0.66.0): renglones con un nombre y calificaciones: imprimir los nombres
     que cumplen una condición (básico; la trampa es el límite `>=`); buscar un nombre que se repite sin
     confundirlo con otro que empieza igual, como Ana y Anabel (normal); quién tiene la mayor o la menor
     calificación, con un empate (intermedio; las trampas son `>=`, que se queda con el segundo, y copiar el nombre
     en cada vuelta); escribir en `promedios.txt` el promedio entero de cada alumno (difícil).
   - *Escribir funciones con archivos* (`fa-write`, 0.67.0): la función abre los archivos por su nombre y se
     califica con casos de prueba que crean los archivos antes de llamarla (incluido uno vacío): sumar, contar los
     mayores que `k` y el máximo con negativos (básico y normal); copiar a otro archivo los que cumplen una
     condición, escribir una tabla y los nombres de los aprobados (intermedio); el total de cada registro, agregar al
     final con `"a"` sin borrar lo anterior y repartir en dos archivos (difícil).
10. **Archivos binarios** (`binfiles`, 0.66.0; solo C y C++): estructuras completas, byte por byte.
   - *Leer y escribir estructuras* (`fb-trace`): escribir un arreglo de estructuras con `fwrite` y leerlo hasta
     que `fread` falla (básico; la trampa es la salida de `while (!feof(f))`); leer registros sueltos con
     `fseek(f, k * sizeof(...), SEEK_SET)` (normal; la trampa cuenta los registros desde 1); modificar un registro
     en su lugar con `"r+b"`: leerlo, cambiarlo, regresar y escribirlo (intermedio; las trampas son no escribirlo y
     escribir sin regresar, que reemplaza el siguiente); el ciclo `while (!feof(f))`, que usa dos veces el último
     registro (difícil).
   - *Tamaños y posiciones* (`fb-pos`): `sizeof` y `ftell` después de cada `fwrite` (básico); cuántos registros
     tiene un archivo con `fseek` al final (normal); `SEEK_SET` contra `SEEK_CUR` (intermedio); un `fseek` que no
     es múltiplo del tamaño y lee a la mitad de un registro (difícil).
   - *Errores con archivos binarios* (`fb-errors`): `fseek` en bytes y no en registros (falta `sizeof`), escribir
     sin regresar al registro que se leyó, abrir con `"wb"` un archivo que debía conservar o leer con
     `while (!feof(f))`; o ninguno.

Lo que se escribe queda en el búfer y llega al disco al cerrar el archivo, igual en los cinco lenguajes con
archivos pequeños (comprobado con gcc, g++, Java, Python y Rust: leer un archivo antes de cerrarlo no ve lo
escrito). El intérprete detiene el programa si abre para leer un archivo que no existe, lee después del final,
escribe en uno abierto para leer, abre para escribir uno que ya está abierto, reutiliza la variable de un archivo
cerrado (en C, C++ y Java no compila) o termina (él o una función) sin cerrar un archivo. El rastreo paso a paso
muestra cada archivo como una hoja con sus renglones numerados, quién lo tiene abierto y para qué, el renglón que
sigue al leer (lo ya leído, atenuado) y lo que espera en el búfer.

Cómo se escribe en cada lenguaje: en C, `FILE *` con `fopen`, `fprintf`, `fscanf` (el ciclo
`while (fscanf(...) == n)`) y `fclose`; en C++, `ifstream`/`ofstream` (`ios::app` para agregar) con `>>` y `<<`;
en Java, `Scanner` sobre `File` y `PrintWriter` sobre `FileWriter` (con `true` para agregar), y las funciones
llevan `throws IOException`; en Python, `open`, `for linea in archivo`, `print(..., file=archivo)` y `close`; en
Rust, `BufReader::new(File::open(...)).lines()` y `BufWriter` sobre `File::create` u `OpenOptions` (agregar), con
`writeln!` y `drop` para cerrar. Un programa no lee del teclado y de archivos a la vez.

Registros con nombres (0.66.0): el intérprete tiene cadenas que se pueden leer, copiar y comparar. En C son
`char nombre[20]` con `strcpy` y `strcmp(...) == 0`; en C++, `string`; en Java, `String` con `next()` y
`.equals`; en Python, `linea.split()`; en Rust, `String` y las palabras del renglón.

Archivos binarios (0.66.0): cada campo es un `int` de 4 bytes y la estructura no tiene relleno, así que `sizeof`
es 4 por campo (como en gcc y g++). En C: `fopen` con `"rb"`, `"wb"`, `"ab"` o `"r+b"`,
`fwrite(&r, sizeof(struct R), 1, f)`, `while (fread(...) == 1)`, `fseek`, `ftell` y `feof`; en C++: `ifstream`,
`ofstream` y `fstream` con `ios::binary`, `read` y `write` con `(char *) &r`, `seekg`/`seekp` y `tellg`/`tellp`.
Java, Python y Rust no guardan una estructura tal como está en la memoria: la pestaña lo explica y muestra el
programa en C. El intérprete detiene el programa si `fseek` sale del archivo, si pasa de leer a escribir con
`"r+b"` sin un `fseek` en medio, si lee un registro incompleto, si usa `ftell` en un archivo abierto para agregar
o si lee como texto un archivo binario. El rastreo muestra cada archivo binario como una tabla con un renglón por
registro (sus bytes y sus campos), la posición de quien lee o modifica (también a la mitad de un registro) y los
registros que esperan en el búfer. Los programas se comprueban con gcc y g++ (con AddressSanitizer): la salida y
los bytes de cada archivo al terminar coinciden con el intérprete.

Escritura de funciones con archivos (0.67.0): cada caso de prueba dice qué archivos existen al empezar y con qué
contenido. El programa de prueba los crea, llama a la función (imprime lo que devuelve) y después lee cada archivo
que la función debía escribir y lo imprime renglón por renglón; así la solución completa se compila y se ejecuta
en los cinco lenguajes. Al calificar, lo que dejó el alumno en cada archivo se compara renglón por renglón (los
espacios al final no cuentan; si solo fallan los espacios o los saltos de línea, la respuesta es parcial). Los
mensajes dicen qué caso falló, con sus archivos, y si el problema es el valor devuelto o el contenido de un archivo;
también si la función no crea un archivo, no lo cierra, sigue leyendo después del final o imprime en la pantalla.
Los lectores de C, C++, Java y Python entienden los archivos: en C, `FILE *`, `fopen`, `fscanf` (también de un
valor a la vez), `fprintf` y `fclose`; en C++, `ifstream`/`ofstream` (`ios::app`) con `>>`, `<<`, `endl` y
`string`; en Java, `Scanner` con `hasNextInt`/`hasNext`, `nextInt`/`next` y `PrintWriter` (sobre `FileWriter`, con
`true` para agregar, o con el nombre); en Python, `open` o `with` (también con dos archivos), `for linea in
archivo` con `int(linea)`, `map(int, linea.split())` o `campos = linea.split()`, `int(archivo.readline())`,
`write` y `print(..., file=...)`. En Rust se muestra la solución, pero la función no se califica: el editor todavía
no lee `BufReader` y sus `Result`, y la pestaña lo explica.

### Unidad 6. Clases y objetos (0.68.0, 0.69.0 y 0.70.0)
Clases, constructores, métodos, encapsulamiento (atributos privados, getters y setters). La primera parte (0.68.0)
trata las clases, los constructores, los métodos, `this` y las referencias; la segunda (0.69.0), el
encapsulamiento; la tercera (0.70.0), la escritura de clases calificada con casos de prueba.

11. **Clases y objetos** (`classes`, 0.68.0): una clase con constructor propio y métodos que trabajan sobre el
    objeto con que se llaman. Las clases de los ejercicios son una cuenta (depositar, retirar si alcanza el saldo y
    transferir a otra), un tanque (llenar hasta su capacidad, vaciar y verter en otro), un contador circular
    (avanzar, avanzar varias veces e igualar a otro) y un rectángulo (escalar, crecer y el área).
   - *Rastreo con objetos* (`cl-trace`): qué imprime el programa: un objeto y una secuencia de llamadas (básico);
     dos objetos (normal); una referencia al mismo objeto (`Cuenta &r = a;` en C++, `r = a` en Java y Python) y otro
     objeto creado con los datos de uno (intermedio); métodos que reciben otro objeto por referencia, ciclos de
     llamadas y un constructor que corrige un valor no válido (difícil). Las trampas: la referencia tomada como
     otro objeto, el objeto nuevo tomado como el mismo, la referencia a otro objeto y el método con el error típico
     de la clase (retirar sin revisar el saldo, llenar sin revisar la capacidad, el contador que no se reinicia).
   - *Estado de los objetos* (`cl-state`): cómo quedan los atributos de cada objeto y a cuál se refiere cada
     referencia (`r → a`), entre cuatro opciones que salen de esas mismas confusiones.
   - *Errores con objetos* (`cl-errors`): el enunciado dice qué debería imprimir el programa y se elige su error:
     el parámetro del constructor se llama igual que el atributo y falta `this` (`saldo = saldo;`), el constructor
     no le da valor a un atributo, se llama un método con una variable que no se refiere a ningún objeto (`null`,
     `nullptr`, `None`) o dos variables son el mismo objeto cuando se querían dos; o ninguno.

12. **Encapsulamiento** (`encapsulation`, 0.69.0): una clase con un atributo privado que solo se lee con su getter
    y solo cambia con su setter, que lo guarda si es válido (si no, no cambia nada). El constructor empieza con un
    valor fijo y llama al setter con el valor inicial, y los demás métodos calculan el valor nuevo y también lo
    guardan con el setter. Las clases son una cuenta (saldo no negativo; depositar, retirar y transferir), un
    termostato (entre 10 y 30; subir, bajar e igualar a otro), un alumno (calificación entre 0 y 100) y una bocina
    (volumen entre 0 y 10). Privado se escribe `private:` en C++, `private int` en Java (la clase va fuera de
    `Main`), `self.__saldo` en Python (con una nota: Python solo cambia el nombre, y existe `@property`) y, en Rust,
    con la estructura dentro de un `mod` y `pub` solo en la estructura, el constructor y los métodos. La pestaña de C
    explica que C no tiene `private`; el rastreo básico y normal muestra el equivalente con una estructura.
   - *Rastreo con getters y setters* (`en-trace`): qué imprime el programa: un objeto (básico); uno o dos, con un
     constructor que puede recibir un valor no válido (normal); una referencia al mismo objeto (intermedio); ciclos y
     métodos que reciben otro objeto (difícil). Las trampas: el setter que guarda cualquier valor, el constructor que
     no valida, el setter que ajusta al límite en lugar de rechazar y la referencia tomada como otro objeto.
   - *Completar el setter* (`en-line`): la instrucción que falta para que el programa imprima una salida dada: la
     asignación del setter (`this->saldo = saldo;` frente a `saldo = saldo;`) o un método que debe usar el setter
     (básico y normal); la condición que valida (con los límites incluidos, sobre el parámetro y no sobre el
     atributo) y el constructor que usa el setter (intermedio y difícil).
   - *Errores de encapsulamiento* (`en-errors`): el enunciado dice qué debería imprimir el programa y se elige su
     error: usa el atributo privado fuera de la clase (no compila; en Python, `AttributeError`), el setter no valida,
     el constructor guarda el valor sin el setter o el setter no guarda nada porque falta `this`; o ninguno.
   - *Escribir una clase* (`en-write`, 0.70.0): el editor trae la clase con sus atributos privados y las firmas del
     constructor y de los métodos, y el alumno escribe los cuerpos en C++, Java, Python o Rust (C no tiene clases).
     Se verifica con siete pruebas que crean uno o dos objetos y llaman a sus métodos, comparando lo que regresan:
     un contador, una cuenta y un rectángulo sin validación (básico y normal); las clases de arriba, con un setter
     que valida y que usan el constructor y los demás métodos (intermedio); un reloj que da la vuelta, una alcancía
     con capacidad y una cuenta que cuenta sus retiros, con métodos que regresan un resultado y cambian el objeto
     (difícil). La verificación revisa el nombre de la clase, sus atributos, el constructor y cada método (nombre,
     parámetros, lo que regresa y que se pueda llamar desde fuera: `public:`, sin `private`, `pub fn` dentro del
     `mod`), ejecuta las pruebas e indica la primera llamada que regresa otra cosa; si todo pasa pero un atributo es
     público, la respuesta queda casi correcta. Un atributo que se lee sin que el constructor le dé valor detiene la
     prueba en C++ y en Python; en Java vale 0, como en el lenguaje.

Cómo se escribe en cada lenguaje: en C++, `class` con `public:`, el constructor `Cuenta(int id, int saldo)` (con
`this->saldo` solo donde un parámetro tapa al atributo) y los objetos `Cuenta a(1, 50);`; en Java, una clase con su
constructor, `this.saldo` y `new Cuenta(1, 50)`; en Python, `__init__` y `self.saldo` siempre; en Rust, `struct` con
`impl`, el constructor `fn new(...) -> Cuenta` y `Cuenta::new(1, 50)`, y `&mut a` como referencia. C no tiene
clases: la pestaña lo explica y muestra el programa en C++, salvo en el rastreo básico y normal, que muestra el
equivalente con una estructura y funciones que reciben su dirección (`iniciarCuenta(&a, 1, 50)`,
`deposita(&a, 20)`).

El intérprete crea cada objeto con su constructor y detiene el programa si se lee un atributo al que el constructor
no le dio valor (en Java valdría 0, en C++ tendría basura y en Python ni siquiera existiría) o si se usa una
variable que no se refiere a ningún objeto. Esos dos errores no se pueden escribir en Rust (todos los campos deben
tener valor al crear la estructura, y no hay `null`), y la pestaña lo explica; tampoco tienen versión en Rust los
programas que usan un objeto mientras una referencia `&mut` a él sigue en uso. La tabla de la solución muestra los
objetos después de cada instrucción y la tabla de llamadas incluye al constructor. Los programas se comprueban con
g++, Java, Python y Rust (y gcc, el equivalente en C): la salida y los atributos de cada objeto al terminar
coinciden con el intérprete.

### Unidad 7. Herencia y polimorfismo (0.71.0–0.72.0)
Herencia, sobrescritura, enlace dinámico. La primera parte (0.71.0) trata la herencia: la clase hija, la llamada al
constructor de la base, los atributos protegidos, la redefinición de un método con la versión de la base y el
enlace dinámico. La segunda (0.72.0), el polimorfismo: variables, parámetros y arreglos del tipo de la base que se
refieren a objetos de las hijas, y lo propio de C++ (`virtual` y las copias que pierden la parte de la hija).

13. **Herencia** (`inheritance`, 0.71.0): una clase base con atributos protegidos y una o dos clases hijas que
    heredan sus atributos y sus métodos, agregan los suyos, llaman primero al constructor de la base y redefinen
    (sobrescriben) un método, casi siempre usando la versión de la base. Las jerarquías son una cuenta (depositar y
    retirar si alcanza) con una cuenta de ahorro que limita los retiros y una de cheques que cobra comisión; un
    empleado (horas y tarifa) con un gerente que suma un bono al pago y un becario con tope de horas; y un contador
    con uno que no pasa de un tope y otro que avanza de varios en varios (este último reemplaza el método sin usar
    el de la base).
   - *Rastreo con herencia* (`he-trace`): qué imprime el programa: un objeto de la hija (básico); uno de la base y uno
     de la hija (normal); dos hijas distintas (intermedio); un método escrito en la base que llama al método
     redefinido, con ciclos (difícil). Las trampas: la hija que no redefine el método, el método redefinido que no
     usa la versión de la base y, en el difícil, el método de la base que siempre usaría su propia versión (lo que
     pasa en C++ si el método no es `virtual`).
   - *Completar la clase hija* (`he-line`): la instrucción que falta: la llamada a la versión de la base dentro del
     método redefinido, frente a llamarse a sí mismo (no termina) u otras dos instrucciones (básico y siguientes);
     desde el normal, también la llamada al constructor de la base con el argumento que le toca.
   - *Errores con herencia* (`he-errors`): el enunciado dice qué debería imprimir el programa y se elige su error: el
     método redefinido se llama a sí mismo en lugar de a la base (no termina: `StackOverflowError`,
     `RecursionError`), la hija usa un atributo privado de la base (no compila; en Python, `AttributeError` porque
     `self.__saldo` cambia de nombre dentro de la hija), el método de la hija tiene otro nombre y no redefine nada
     (la salida cambia) o el constructor de la hija no llama al de la base (no compila; en Python el atributo no
     existe); o ninguno.

Cómo se escribe en cada lenguaje: en C++, `class Ahorro : public Cuenta`, el constructor con lista de
inicialización (`: Cuenta(saldo)`), `protected:`, el método de la base `virtual` y el de la hija con `override`, y
`Cuenta::retira(m)` para la versión de la base; en Java, `extends`, `super(saldo);` como primera instrucción,
`protected`, `@Override` y `super.retira(m)` (las clases van fuera de `Main`); en Python, `class Ahorro(Cuenta):`,
`super().__init__(saldo)`, un guion bajo para los atributos protegidos (`self._saldo`, con una nota: es una
costumbre) y `super().retira(m)`. C no tiene clases ni herencia y Rust no tiene herencia (usa composición y
traits): sus pestañas lo explican y la de C muestra el programa en C++.

El intérprete guarda la clase de cada objeto: un método se busca en la clase del objeto (enlace dinámico) salvo con
`super`, que usa la versión de la base, y un atributo privado solo lo usa su clase, mientras que uno protegido lo
usan también las hijas. La tabla de llamadas incluye la llamada al constructor de la base y, dentro de un método,
dice de qué clase es la versión que se usa (`Cuenta::retira`). Los programas se comprueban con g++, Java y Python:
la salida coincide con el intérprete; los que tienen un error que no compila no compilan en C++ ni en Java (y en
Python se detienen), y el corregido de la solución imprime lo esperado.

14. **Polimorfismo** (`polymorphism`, 0.72.0): con las mismas jerarquías, una referencia del tipo de la base se refiere
    a objetos de la base y de las hijas, y cada llamada usa la versión de la clase del objeto. Las formas: una función
    que recibe una referencia a la base (`void cobra(Cuenta &x, int m)`), una variable de la base que se refiere a un
    objeto y luego a otro (`Cuenta *p = &b;`) y un arreglo de referencias recorrido con un ciclo
    (`Cuenta *cuentas[] = {&a, &b, &c};`).
   - *Rastreo con polimorfismo* (`pv-trace`): qué imprime el programa: la función con la referencia (básico); además
     la variable que cambia de objeto (normal); el arreglo (intermedio); un método de la base que llama al
     redefinido, con el arreglo (difícil). Las trampas: la versión de la clase de la variable (lo que haría C++ sin
     `virtual`), la hija que no redefine y la función que recibiera una copia.
   - *¿Qué versión se ejecuta?* (`pv-version`): de qué clase es la versión de un método redefinido en cada llamada,
     en orden (las de `main`, las de la función y las de otros métodos, sin las que usan `super`). Una opción es
     siempre la de la clase de cada variable.
   - *Polimorfismo en C++: virtual y copias* (`pv-cpp`): solo en C++ (las pestañas de Java y Python explican por qué
     ahí no pasa): un método sin `virtual` en la base se busca en la clase del apuntador o la referencia (básico); un
     objeto que se pasa por valor a un parámetro de la base se copia con solo la parte de la base, «se rebana», y es
     un objeto de la base (normal); las dos cosas con el arreglo (intermedio) y un método de la base que llama a uno
     sin `virtual` (difícil).
   - *Escribir una clase hija* (`pv-write`, 0.73.0): el código inicial trae la clase base completa (atributos
     protegidos y, en C++, el método que se redefine con `virtual`) y la hija con la herencia ya escrita, sus atributos
     y las firmas de su constructor y de sus métodos; el alumno escribe los cuerpos en C++, Java o Python (C no tiene
     clases y Rust no tiene herencia). El constructor llama al de la base (`: Cuenta(saldo)`, `super(saldo);`,
     `super().__init__(saldo)`) y el método redefinido casi siempre usa la versión de la base. Se califica con pruebas
     que crean objetos y, sobre todo, los usan con una variable del tipo de la base (`Cuenta *p = &b;` y `p->retira(30)`
     en C++, `Cuenta p = b;` en Java, `p = b` en Python): un gerente, un contador que avanza de varios en varios o una
     cuenta de cheques (básico); un contador con tope o un becario, también con objetos de la base (normal); la cuenta
     de ahorro, con un método nuevo y dos objetos de la hija (intermedio); y la base con un método que llama al
     redefinido (difícil). Las pruebas distinguen a la hija que no redefine, a la que no usa la versión de la base y lo
     que haría C++ sin `virtual`.

En C++ el polimorfismo necesita apuntadores o referencias y que el método de la base sea `virtual`; el listado lo
declara así solo en los métodos que alguna hija redefine (y en `pv-cpp`, a veces sin él, y entonces la hija no lleva
`override`). En Java (`Cuenta[] cuentas = {a, b, c};`) y Python (`cuentas = [a, b, c]`) toda variable de un objeto es
una referencia y todos los métodos se enlazan dinámicamente. El intérprete tiene arreglos de referencias (sus
elementos son los objetos mismos, no copias), parámetros por valor de la base que copian solo sus atributos y métodos
sin `virtual`; el diagrama de la memoria muestra el arreglo como `{→ a, → b}`. Los programas se comprueban con g++,
Java y Python: la salida coincide con el intérprete.

Para calificar una clase hija, los analizadores de C++, Java y Python leen la herencia (`: public Cuenta`,
`extends Cuenta`, `class Ahorro(Cuenta)`), la llamada al constructor de la base (en la lista de inicialización, como
primera instrucción o con `super().__init__`), `protected`, `virtual`, `override` y `@Override`, y las llamadas a la
versión de la base. La verificación revisa que la base siga como en el código inicial (en C++, con `virtual`), que la
hija no repita los atributos que hereda y que sus atributos sean privados o protegidos, y explica los errores
propios de la herencia: el constructor que no llama al de la base, el método que se llama a sí mismo en lugar de a la
versión de la base, `override` en un método que no redefine nada y un atributo privado de la base.

## Cierre de la materia

Programación 2 termina en la Unidad 7 (decisión del usuario, 20 de diciembre de 2026), para que el temario siga a la
materia real. Lo que estaba previsto como Unidad 8 (interfaces, clases abstractas y excepciones) abre
[Programación 3](temario-programacion3.md), junto con genéricos, colecciones, patrones y estructuras de datos
avanzadas.
