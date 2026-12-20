# Programación 3 — temario y diseño

Materia que sigue a Programación 2: primero programación orientada a objetos avanzada y después estructuras de datos
avanzadas. Programación 2 se cerró en su Unidad 7 (herencia y polimorfismo) para que su temario siga a la materia
real; lo que pasa de ese alcance vive aquí. Decisiones del usuario (20 de diciembre de 2026):

- **Programación 2 se cierra en la Unidad 7.** Lo que estaba previsto como su Unidad 8 (interfaces, clases
  abstractas y excepciones) abre Programación 3.
- **Orden:** primero la orientación a objetos avanzada, después las estructuras de datos avanzadas.
- **Lenguajes:** los cinco, como Programación 2. C++, Java y Python siempre; **Rust** cuando tiene la construcción
  (un trait es su interfaz) y, si no, su pestaña explica por qué; **C** no tiene clases, y su pestaña lo explica y
  muestra el programa en C++.
- Si el usuario trae el temario oficial de su escuela, se sigue tal cual.
- **Una unidad por versión**, a partir de 0.74.0, con tres tipos de ejercicio por tema y los cuatro niveles.

## Unidades y temas

### Unidad 1. Clases abstractas e interfaces (0.74.0)
1. **Clases abstractas e interfaces** (`abstract`). Tres familias: la interfaz `Figura` (`area()` y `perimetro()`,
   con `Cuadrado`, `Rectangulo` y `Triangulo`), la interfaz `Descuento` (`aplica(precio)`, con `Porcentaje`, `Monto`
   y `Tope`) y la clase abstracta `Empleado` (horas protegidas, `trabaja`, `getHoras` y `cobra`, que llama al
   abstracto `pago()`; con `PorHora`, `Fijo` y `ConExtras`).
   - *Rastreo con interfaces* (`ab-trace`): qué imprime un programa con una función que recibe la interfaz (básico),
     además una variable de la interfaz que cambia de objeto (normal), un arreglo de la interfaz recorrido con un
     ciclo (intermedio) y la clase abstracta cuyo método normal llama al abstracto, con tres objetos (difícil). Las
     trampas: el arreglo en el orden en que se crearon los objetos, la variable que se queda con el primer objeto,
     `cobra()` sin poner las horas en 0 y la función que recibiera una copia.
   - *¿De qué clases hay objetos?* (`ab-can`): elegir de cuáles clases de un programa se pueden crear objetos. No de
     la interfaz ni de la clase abstracta, ni de la hija a la que le falta un método abstracto (básico) o que lo
     escribe con otro nombre (normal); sí de la nieta que implementa lo que le faltaba (intermedio y difícil). La
     solución tiene una tabla con cada clase y por qué.
   - *Errores con clases abstractas* (`ab-errors`): crear un objeto de la interfaz o de la clase abstracta, una hija
     que no implementa un método abstracto o lo escribe con otro nombre (y sigue siendo abstracta); o ninguno.

Cómo se escribe en cada lenguaje:

| | Método abstracto | Interfaz | Clase que la implementa |
|---|---|---|---|
| C++ | `virtual int area() = 0;` | clase con solo virtuales puros | `class Cuadrado : public Figura`, `override` |
| Java | `public abstract int pago();` en una `abstract class` | `interface Figura { int area(); }` | `class Cuadrado implements Figura`, `@Override` |
| Python | `@abstractmethod` con `pass` (de `abc`) | clase que hereda de `ABC` | `class Cuadrado(Figura)` |
| Rust | — (no hay clases abstractas) | `trait Figura { fn area(&self) -> i32; }` | `impl Figura for Cuadrado`, `&dyn Figura` |

El intérprete no crea objetos de una interfaz, de una clase con un método abstracto sin implementar (propio o
heredado) ni de una hija a la que le falta uno, y lo dice con el error; una nieta que completa a su madre sí es
concreta. En Java, una clase a la que le falta un método se declara `abstract class` (es obligatorio). En Rust, una
función que recibe la interfaz usa `&dyn Figura`, una variable es `let p: &dyn Figura = &a;` y un arreglo
`[&dyn Figura; 2]`; un programa con una clase abstracta con atributos, con una estructura que no implementa todo el
trait o que crea un valor del trait no tiene versión en Rust, y la pestaña explica por qué. Todos los programas se
comprueban con g++, Java, Python y rustc (los que no compilan, porque no compilan; los demás, con la salida del
intérprete).

### Unidad 2. Excepciones (0.75.0)
2. **Excepciones** (`exceptions`). Tres familias, cada una con una base y dos hijas, y una función que las lanza:
   `ErrorBanco` (`MontoInvalido`, `SaldoInsuficiente`; `retira(saldo, monto)`), `ErrorInventario` (`CantidadInvalida`,
   `SinEspacio`; `agrega(hay, n)`, hasta 50 piezas) y `ErrorNota` (`NotaNegativa`, `NotaAlta`; `suma(total, nota)`).
   - *Rastreo con excepciones* (`ex-trace`): qué imprime un programa con un `try` y dos llamadas (básico), un `try`
     dentro de un ciclo con dos `catch` (normal), una función sin `try` entre `main` y la que lanza (intermedio) y una
     función que atrapa una excepción, vuelve a lanzar la otra y tiene `finally` (difícil). Las trampas: seguir como
     si nada después del `throw`, terminar en el `catch`, olvidar el `finally` y no volver a lanzar.
   - *¿Qué catch la atrapa?* (`ex-catch`): el bloque que atrapa la excepción de una llamada, o ninguno: uno o dos
     `catch` en `main` (básico), dos o tres con el de cualquier excepción (normal), también uno en la función de en
     medio (intermedio), con `finally` (difícil). La solución revisa cada `catch` en orden en una tabla.
   - *Errores con excepciones* (`ex-errors`): falta un `catch` (el programa se detiene), el `try` encierra todo el
     ciclo, o el `catch` de la base va antes que el de la hija (en Java no compila); o ninguno.

| | Clase | Lanzar | Atrapar | Volver a lanzar | finally |
|---|---|---|---|---|---|
| C++ | `: public exception`, `what()` | `throw X();` | `catch (const X &e)` | `throw;` | no hay: `catch (...) { …; throw; }` |
| Java | `extends RuntimeException`, `getMessage()` | `throw new X();` | `catch (X e)` | `throw e;` | `finally` |
| Python | `(Exception)`, `__str__` | `raise X()` | `except X as e:` | `raise` | `finally:` |
| Rust | — | `Err(...)` | `match` | `?` | — |
| C | — | un código de error | `if` después de cada llamada | — | — |

El intérprete usa el primer `catch` que coincide (la clase o una de sus bases), saca la excepción de las funciones
hasta que alguien la atrapa y, si nadie lo hace, detiene el programa con lo que ya imprimió. Rechaza un `catch` que
nunca se usa (en Java no compila; C++ y Python lo aceptan, y `ex-errors` lo ejecuta con `lateCatch`), un `try` sin
`catch` ni `finally` y `return`/`break`/`continue` dentro de un `try` con `finally`. En C++ el `finally` se escribe dos
veces; el intérprete ejecuta en el camino de la excepción una copia (`finEsc`), para que el rastreo marque la línea
correcta. Las excepciones de Java heredan de `RuntimeException` para no declararlas con `throws`. Rust no tiene
excepciones (`Result`) y C tampoco: sus pestañas lo explican. Todos los programas se comprueban con g++, Java y
Python, también los que se detienen (con la salida de antes de la excepción).

### Unidad 3. Genéricos y plantillas (0.76.0)
3. **Genéricos y plantillas** (`generics`). Funciones genéricas cuyos parámetros y lo que regresan son de tipo `T`:
   `mayor(a, b)`, `menor(a, b)`, `limita(x, lo, hi)` y `mayorDe3(a, b, c)` (con una variable local de tipo `T`, o
   llamando dos veces a `mayor`), con `int`, `double` y `char`.
   - *Rastreo con funciones genéricas* (`gn-trace`): qué imprime un programa con números (básico), con variables y una
     función de tres parámetros (normal), con llamadas anidadas y letras mayúsculas y minúsculas (intermedio) y con una
     genérica que llama a otra y asignaciones en `main` (difícil). Las trampas: la función que solo trabajara con `int`
     (los `double` sin decimales y los `char` como su código) y las comparaciones al revés. La solución tiene una tabla
     con cada llamada, el tipo que toma `T` y lo que regresa.
   - *¿Qué tipo toma T?* (`gn-type`): el tipo de `T` en una llamada que se agrega a `main` (`int`, `double`, `char`) o
     «no compila» si sus argumentos son de dos tipos: con números (básico), variables (normal), expresiones como `c + 1`
     (`int`), `n / 2` (`int`), `4.0` y `(double) n` (`double`) (intermedio) y llamadas anidadas (difícil). La solución
     explica el tipo de cada argumento y muestra el programa con la llamada.
   - *Versiones de una plantilla* (`gn-inst`): cuántas versiones de `mayor` genera el compilador de C++, y cuáles: una
     por cada tipo, no por cada llamada; en el nivel difícil, también la que pide `mayorDe3` al llamar a `mayor`. Los
     distractores: una por llamada, una sola (como en Java), y los tipos equivocados de las expresiones.

| | Función genérica | Comparar dos `T` | Versiones |
|---|---|---|---|
| C++ | `template <typename T>` `T mayor(T a, T b)` | `a > b` | una por tipo (instanciación) |
| Java | `static <T extends Comparable<T>> T mayor(T a, T b)` | `a.compareTo(b) > 0` | una sola (borrado de tipos; `Integer`, `Double`, `Character`) |
| Python | `def mayor(a, b):` (sin tipos) | `a > b` | una sola |
| Rust | `fn mayor<T: PartialOrd + Copy>(a: T, b: T) -> T` | `a > b` | una por tipo (monomorfización) |
| C | — (una función por tipo o una macro) | — | — |

El intérprete instancia la función en cada llamada: `T` toma el tipo de los argumentos de tipo `T`, que debe ser el
mismo en todos (si no, «T no puede ser int y double a la vez», que no compila en C++, Java ni Rust; Python sí lo
ejecuta, y su versión se conserva). Las variables de tipo `T` se declaran con ese tipo. Para estos ejercicios el
intérprete imprime por primera vez valores `double`, solo si los cinco lenguajes los escriben igual: que no sean
enteros (C++ escribe `3` y Java `3.0`), que sean exactos en binario (denominador potencia de 2: `7.25` sí, `0.1` no) y
de seis cifras a lo más (lo que muestran `cout` y `%g`). En Java, dos valores de tipo `T` se comparan con `compareTo`.
Todos los programas se comprueban con g++, Java, Python y rustc; los de `gn-type` con argumentos de dos tipos, porque no
compilan en C++, Java ni Rust.

Las clases genéricas (`class Caja<T>`, `vector<T>`, `ArrayList<T>`) llegan con las colecciones de la unidad siguiente,
donde se usan.

### Unidad 4. Colecciones (0.77.0: listas)
4. **Colecciones: listas** (`lists`). Las clases genéricas de la biblioteca, empezando por la lista que crece y se
   encoge: `vector<int>`, `ArrayList<Integer>`, la lista de Python y `Vec<i32>`. Agregar al final, insertar, quitar y
   cambiar por posición, el tamaño, el `for` de cada elemento y la posición que no existe.
   - *Rastreo con listas* (`li-trace`): qué imprime un programa: agregar al final y leer posiciones, también la última
     con el tamaño (básico); insertar, quitar y cambiar en una posición (normal); recorrer con el `for` de cada elemento
     y llenar otra lista, impresa al derecho o al revés (intermedio); quitar los que cumplen una condición dentro de un
     ciclo, sin saltarse ninguno (difícil). Las trampas: agregar al principio, contar desde 1, insertar después de la
     posición, quitar el valor en vez de la posición y avanzar `i` después de quitar. La solución tiene una tabla con la
     lista después de cada instrucción que la cambia.
   - *¿Cómo queda la lista?* (`li-final`): elegir la lista que queda después de agregar, insertar, quitar y cambiar:
     dos operaciones (básico), tres (normal), posiciones calculadas con el tamaño (intermedio) y también valores tomados
     de la lista (difícil). Los distractores salen de modelos de quien se equivoca: las posiciones que no se recorren,
     quitar el valor, insertar después, agregar al principio, cambiar como si insertara, olvidar la última.
   - *Errores al recorrer una lista* (`li-errors`): un ciclo con índices que llega a la posición del tamaño (se detiene),
     que nunca procesa la posición 0, que se salta elementos al quitar dentro del ciclo; o ninguno. Imprimir y sumar
     (básico), también del último al primero (normal) y quitar los que cumplen una condición (intermedio y difícil). La
     solución muestra el programa corregido.

| | Crear | Agregar / insertar | Quitar / cambiar | Tamaño | Recorrer | Fuera de rango |
|---|---|---|---|---|---|---|
| C++ | `vector<int> v = {4, 9};` | `push_back(x)`, `insert(v.begin() + i, x)` | `erase(v.begin() + i)`, `v.at(i) = x` | `v.size()` | `for (int x : v)` | `at` lanza `out_of_range` |
| Java | `new ArrayList<>(List.of(4, 9))` | `add(x)`, `add(i, x)` | `remove(i)`, `set(i, x)` | `size()` | `for (int x : v)` | `IndexOutOfBoundsException` |
| Python | `[4, 9]` | `append(x)`, `insert(i, x)` | `del v[i]`, `v[i] = x` | `len(v)` | `for x in v:` | `IndexError` |
| Rust | `vec![4, 9]` (`Vec<i32>`) | `push(x)`, `insert(i, x)` | `remove(i)`, `v[i] = x` | `v.len()` | `for &x in &v` | pánico |
| C | — (arreglo con `realloc` o lista enlazada) | | | | | |

El intérprete guarda cada lista con sus valores y, al insertar o quitar, recorre a los demás. Leer o cambiar una
posición que no existe detiene el programa con lo que ya imprimió (ningún `catch` lo atrapa: se corrige el índice), y el
paso a paso lo explica; las operaciones que en C++ no están definidas (insertar más allá del final, quitar una posición
que no existe, cambiar una lista mientras se recorre con el `for` de cada elemento) y comparar con `==` dos elementos
(en Java serían dos `Integer`) no se aceptan. En C++ se lee con `at`, que sí revisa la posición. En Rust,
`v[v.len() - 1] = x` no compila (el índice pide `v` prestado mientras se cambia): un programa así no tiene versión en
Rust, y los ejercicios cambian solo posiciones fijas. Todos los programas se comprueban con g++, Java, Python y rustc;
los que se salen de la lista, porque se detienen (`terminate called … out_of_range`, la excepción de Java, `IndexError`,
el pánico de Rust) después de imprimir lo mismo que el intérprete. En `li-final`, el programa con la lista impresa al
final debe dar la opción correcta.

Los mapas y los conjuntos (`map`, `HashMap`, `dict`, `set`) completan la unidad en la versión siguiente.

### Próximas unidades (orientación a objetos)
- **Colecciones (segunda parte):** mapas y conjuntos (`map`/`unordered_map`, `HashMap`, `dict`, `set`).
- **Patrones de diseño:** los básicos (estrategia, fábrica, observador) con las interfaces de la Unidad 1.

### Después (estructuras de datos avanzadas)
- **Complejidad:** contar operaciones, notación O grande, comparar algoritmos.
- **Tablas hash:** función hash, colisiones (encadenamiento y direccionamiento abierto).
- **Montículos y colas de prioridad:** insertar y sacar el mínimo, heapsort.
- **Grafos:** representación (matriz y listas de adyacencia), recorridos en anchura y en profundidad, caminos más
  cortos.
- **Ordenamientos avanzados:** mergesort, quicksort y heapsort con su complejidad; ordenamientos lineales.
