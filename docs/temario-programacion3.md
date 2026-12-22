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
     `catch` en `main` (básico), dos o tres con el de cualquier excepción (normal: la atrapa el primero, uno después del
     de la otra hija, el de la base o el de cualquier excepción, los cuatro igual de frecuentes desde 0.86.0), también
     uno en la función de en medio (intermedio), con `finally` (difícil). La solución revisa cada `catch` en orden en una tabla.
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

### Unidad 4, segunda parte (0.78.0: mapas y conjuntos)
5. **Colecciones: mapas y conjuntos** (`maps`). Un mapa guarda parejas clave → valor, cada clave una sola vez; un
   conjunto guarda valores sin repetir. Se usan las versiones ordenadas (`map`/`set`, `TreeMap`/`TreeSet`,
   `BTreeMap`/`BTreeSet`; en Python, `dict` y `set` recorridos con `sorted`), que se recorren de la clave menor a la
   mayor: así la salida es la misma en todos los lenguajes. `unordered_map`, `HashMap` y `HashSet` se mencionan (más
   rápidos, sin un orden que se pueda predecir) y se estudian por dentro en la unidad de tablas hash.
   - *Rastreo con mapas y conjuntos* (`co-trace`): un conjunto creado con un repetido, agregar uno que ya está y quitar
     uno que no está (básico); un mapa en el que se guarda otra vez en una clave (normal); contar cuántas veces aparece
     cada valor de una lista (intermedio); los repetidos con dos conjuntos o la última posición de cada valor con un mapa
     (difícil). Las trampas: recorrer en el orden de llegada, un conjunto con repetidos, no reemplazar, contar en 1. La
     solución tiene una tabla con cada colección después de cada instrucción que la cambia.
   - *¿Cómo queda el mapa?* (`co-final`): guardar, reemplazar y quitar (básico); también contar claves que están y que
     no (normal); valores tomados de otras claves (intermedio); contar los valores de una lista (difícil). Los
     distractores salen de modelos: no reemplazar, una clave dos veces, quitar por valor, contar en 1, no agregar al
     contar una clave nueva, olvidar la última.
   - *Errores al contar con un mapa* (`co-errors`): leer una clave que todavía no está (se detiene), reemplazar en vez
     de sumar, guardar la clave nueva con 0; o ninguno. Contar (básico), también sumar por grupo (normal e intermedio) y
     contar por el último dígito (difícil). La solución muestra el programa corregido.

| | Mapa | Guardar / contar | Leer / ¿está? | Quitar | Recorrer | Clave que no está |
|---|---|---|---|---|---|---|
| C++ | `map<int, int> m;` | `m[k] = x`, `m[k]++` | `m.at(k)`, `m.count(k) > 0` | `erase(k)` | `for (auto [k, v] : m)` | `at` lanza `out_of_range` |
| Java | `new TreeMap<>()` | `put(k, x)`, `put(k, getOrDefault(k, 0) + 1)` | `get(k)`, `containsKey(k)` | `remove(k)` | `for (int k : m.keySet())` | `null` (`NullPointerException`) |
| Python | `{}` | `m[k] = x`, `m[k] = m.get(k, 0) + 1` | `m[k]`, `k in m` | `del m[k]` | `for k, v in sorted(m.items()):` | `KeyError` |
| Rust | `BTreeMap::new()` | `insert(k, x)`, `*m.entry(k).or_insert(0) += 1` | `m[&k]`, `contains_key(&k)` | `remove(&k)` | `for (&k, &v) in &m` | pánico |
| C | — (tabla hash o árbol binario de búsqueda) | | | | | |

Los conjuntos: `set<int> s = {...}` / `insert` / `erase` / `count`; `TreeSet` / `add` / `remove` / `contains`; `set()` /
`add` / `discard` / `in` (recorrido con `sorted`); `BTreeSet` / `insert` / `remove(&x)` / `contains(&x)`.

El intérprete guarda cada mapa y conjunto de `int` (solo en `main`) y los recorre de menor a mayor; el paso a paso
muestra su contenido. Leer una clave que no está detiene el programa con lo que ya imprimió. No acepta cambiar un mapa o
conjunto mientras se recorre, quitar una clave que no está (en Python, `del` lanza `KeyError`), ni imprimir directamente
el valor de una clave que no está (en Java se imprimiría `null` en vez de detenerse; en C++, `cout` ya habría escrito lo
de antes). Las trampas de `co-trace` son opciones del intérprete (`coll`): el orden de llegada, los repetidos, no
reemplazar, contar en 1. Todos los programas se comprueban con g++, Java, Python y rustc; los que leen una clave que no
está, porque se detienen después de imprimir lo mismo que el intérprete. En `co-final`, el programa con el mapa impreso
al final debe dar la opción correcta.

### Unidad 5. Patrones de diseño (0.79.0)
6. **Patrones de diseño** (`patterns`). Dos patrones básicos con las interfaces de la Unidad 1. Dos familias: la
   interfaz `Descuento` (`aplica(precio)`, con `Porcentaje`, `Monto` y `Tope`) con la clase `Caja` (`cobra`, `cambia`,
   `getTotal`) y la interfaz `Envio` (`costo(peso)`, con `Fijo`, `PorKilo` y `Minimo`) con la clase `Paqueteria`
   (`envia`, `cambia`, `getCobrado`). La fábrica es `crea(tipo, x)`: con el código 1, 2 o cualquier otro crea un objeto de
   una de las tres clases y lo regresa como la interfaz.
   - *Rastreo con patrones* (`pt-trace`): la estrategia con un objeto (básico), con dos y `cambia` (normal), la fábrica
     con dos o tres objetos, a veces con un código que no es 1 ni 2 (intermedio) y los dos patrones juntos (difícil). Las
     trampas: que `cambia` no cambiara la estrategia, que el acumulado guardara solo lo último y la fábrica que crea
     otra clase con cada código. La solución tiene la tabla de llamadas y el paso a paso, con el atributo que se
     refiere al objeto (`caja.desc → b`).
   - *¿Qué patrón usa?* (`pt-which`): estrategia, fábrica, los dos o ninguno (una función que recibe la interfaz y
     llamadas directas); el básico no tiene «los dos». La solución explica qué parte del programa es cada patrón.
   - *Errores con estrategia y fábrica* (`pt-errors`): el atributo de la estrategia es de una clase concreta, una
     clase tiene el método pero no implementa la interfaz, el constructor no guarda la estrategia (básico, con
     estrategia); la fábrica crea un objeto de la interfaz o lo que regresa se guarda en una variable de una clase
     concreta (normal, con fábrica); o ninguno. Intermedio y difícil, con los dos patrones. La solución muestra el
     programa corregido.

| | Atributo de la estrategia | Guardarla | Fábrica | Crear y usar |
|---|---|---|---|---|
| C++ | `Descuento *desc;` | `desc = &d;` (parámetro `Descuento &d`) | `Descuento *crea(int tipo, int x)`, `return new Monto(x);` | `Descuento *a = crea(1, 20);` … `delete a;` (destructor virtual en la interfaz) |
| Java | `private Descuento desc;` | `desc = d;` | `static Descuento crea(int tipo, int x)`, `return new Monto(x);` | `Descuento a = crea(1, 20);` |
| Python | `self.__desc` | `self.__desc = d` | `def crea(tipo, x):`, `return Monto(x)` | `a = crea(1, 20)` |
| Rust | `desc: &'a dyn Descuento` (`struct Caja<'a>`) | `Caja { total: 0, desc }`, `self.desc = otro;` | `fn crea(tipo: i32, x: i32) -> Box<dyn Descuento>`, `Box::new(Monto::new(x))` | `let a = crea(1, 20);`, `Caja::new(&*a)` |
| C | — (un apuntador a función en una `struct`) | | | |

El intérprete tiene atributos que se refieren a un objeto de otra clase (`refs`, con `refset`): llamar a un método por
uno que todavía no tiene valor detiene el programa (`NullPointerException` en Java, `AttributeError` en Python; en C++,
comportamiento no definido). Una función fábrica regresa un objeto nuevo (`retnew`) y la variable que lo guarda
(`ofact`) es de la interfaz. Los errores de tipos (un objeto de una clase que no implementa la interfaz, el atributo o
la variable de una clase concreta) no compilan en C++, Java ni Rust; Python no declara tipos («duck typing») y esos
programas correrían, así que no tienen versión en Python y su pestaña lo explica. El constructor que no guarda la
estrategia no tiene versión en Rust (todos los campos deben tener valor al crear la estructura), ni la fábrica que crea
un objeto de la interfaz (un trait no tiene valores). Todos los programas se comprueban con g++ (con
AddressSanitizer: cada `new` tiene su `delete`), Java, Python y rustc; los que no compilan, porque no compilan.

### Unidad 5, segunda parte (0.85.0: patrón observador)
7. **Patrón observador** (`observer`). Un sujeto guarda una lista de referencias a objetos de una interfaz (sus
   observadores) y, cada vez que cambia, les avisa a todos en el orden en que se suscribieron. Dos familias: el sujeto
   `Termometro` (`suscribe`, `cambia(t)`) con la interfaz `Observador` (`actualiza(t)`, con `Pantalla`, `Alarma`, que solo
   imprime si se pasa de su límite, y `Diferencia`) y el sujeto `Producto` (`suscribe`, `cambia(nuevo)`) con la interfaz
   `Suscriptor` (`notifica(precio)`, con `Cliente`, `Oferta`, que solo imprime si el precio llega a su máximo, y
   `Ahorro`). `suscribe` agrega al final sin revisar si el objeto ya estaba.
   - *Rastreo con el observador* (`ob-trace`): qué imprime el programa. Todos suscritos desde el principio (básico);
     suscripciones entre los cambios y a veces un objeto suscrito dos veces (normal); dos sujetos que comparten un
     observador (intermedio), y un sujeto que solo avisa si el valor cambia (`if (t != temp)`), con valores repetidos y
     una suscripción tarde (difícil). Las trampas son la salida con el error típico: avisar en el orden contrario,
     guardar un solo observador, dar al que llega tarde los avisos anteriores, no repetir al suscrito dos veces, una sola
     lista para los dos sujetos y avisar aunque el valor no cambie. La solución tiene la tabla «Instrucción / La lista
     queda / Avisos (en orden)», la tabla de llamadas y el paso a paso, con la lista en la memoria (`obs: [→ a, → b]`).
   - *Contar avisos* (`ob-count`): tres números del mismo programa: las llamadas al método de los observadores, los
     renglones impresos, cuántos elementos tiene la lista, cuántos avisos recibe un objeto y en cuántos cambios se avisa.
   - *Errores con el observador* (`ob-errors`): la lista es de una clase concreta (`vector<Pantalla *>`) y no acepta
     observadores de otra clase, una clase tiene el método pero no implementa la interfaz (los dos no compilan), `cambia`
     avisa antes de guardar el valor nuevo (cada aviso llega con un cambio de atraso; desde el nivel normal), un
     observador se suscribe después del cambio que debía recibir, o ninguno. La solución muestra el programa corregido.

| | La lista | Suscribir | Avisar |
|---|---|---|---|
| C++ | `vector<Observador *> obs;` | `obs.push_back(&o);` (parámetro `Observador &o`) | `for (Observador *o : obs) o->actualiza(temp);` |
| Java | `private ArrayList<Observador> obs = new ArrayList<>();` | `obs.add(o);` | `for (Observador o : obs) o.actualiza(temp);` |
| Python | `self.__obs = []` | `self.__obs.append(o)` | `for o in self.__obs: o.actualiza(self.__temp)` |
| Rust | `obs: Vec<&'a dyn Observador>` (`struct Termometro<'a>`) | `self.obs.push(o);` | `for o in &self.obs { o.actualiza(self.temp); }` |
| C | — (un arreglo de apuntadores a función en una `struct`) | | |

El intérprete tiene listas de referencias (`lrefs`, que empiezan vacías): `lrefadd` agrega el objeto que recibe un
método y `lreffor` recorre la lista en orden. Agregar un objeto de otra clase detiene el programa como error de tipos
(no compila en C++, Java ni Rust; Python, con «duck typing», no tiene esa versión y su pestaña lo explica), igual que
cambiar la lista mientras se recorre o pasar de 12 elementos. Un simulador aparte (en el generador) rehace cada salida,
con y sin cada error, y el ejercicio se descarta si no coincide con el intérprete. Todos los programas se comprueban con
g++ (con AddressSanitizer), Java, Python y rustc; los que no compilan, porque no compilan.

### Unidad 6. Complejidad de algoritmos (0.80.0)
Primera unidad de estructuras de datos: cuántas operaciones hace un algoritmo en función del tamaño $n$ de los datos y
cómo crece ese número. Los programas son ciclos y funciones, que los cinco lenguajes tienen (C también).

8. **Complejidad de algoritmos** (`complexity`). Una función `cuenta(n)` regresa cuántas veces se ejecuta `cont++`
   (o `cont += 2`, que cuenta dos); en las recursivas, `llamadas(n)` regresa cuántas llamadas hace.
   - *Contar operaciones* (`cx-count`): qué imprime el programa, la fórmula exacta $T(n)$ (un polinomio en $n$, que se
     escribe como `n(n-1)/2` o `3n + 2`) y su orden ($O(1)$, $O(n)$, $O(n^2)$ u $O(n^3)$). Un ciclo con su primera y
     última vuelta (`i = 1; i <= n`, `i < n - 1`…), con `cont += k` y un valor inicial (básico); dos ciclos seguidos (se
     suman), uno dentro de otro (se multiplican), uno interno con límite fijo y una operación en los dos niveles (normal);
     un ciclo interno que depende del externo, con sumas como $0 + 1 + \dots + (n - 1) = \frac{n(n-1)}{2}$ o
     $0 + 2 + \dots + 2(n - 1)$, a veces con otro ciclo después (intermedio); tres ciclos ($n^3$, $n \cdot \frac{n(n-1)}{2}$,
     $\binom{n}{3}$) y dos ciclos con operaciones en los dos niveles (difícil). $T(n)$ no se escribe a mano: el generador
     la interpola con lo que regresa el intérprete para $n = 1, \dots, 4$, la comprueba con $n = 5, \dots, 9$ y exige que
     coincida con la que dice la explicación. Las trampas: la vuelta de más o de menos, multiplicar ciclos seguidos o
     sumar anidados, el límite fijo que no depende de $n$, tomar $n$ vueltas donde son $i$, y el `cont` de fuera.
   - *Notación O grande* (`cx-order`): elegir el orden de una función entre cuatro, ordenados de menor a mayor. Un ciclo
     con límite fijo, un ciclo, uno que avanza de 2 en 2 y dos anidados (básico); ciclos seguidos, un ciclo interno con
     límite fijo, un contador que se duplica o se parte a la mitad ($O(\log n)$) y tres anidados (normal); $n \log n$
     (de las dos formas), `k * k <= n` ($O(\sqrt{n})$) y el ciclo interno que depende del externo (intermedio); funciones
     recursivas con dos llamadas ($O(2^n)$), con una ($O(n)$) o con la mitad ($O(\log n)$), el ciclo de $i$ vueltas con
     $i = n, n/2, n/4, \dots$ ($O(n)$, no $O(n \log n)$) y $n^2 + n$ (difícil). La solución explica el orden y tiene la tabla
     de lo que regresa la función al duplicar $n$.
   - *Comparar algoritmos* (`cx-time`, sin programa): cuánto tarda un algoritmo $O(n)$ u $O(n^2)$ con más datos (básico),
     también $O(n^3)$ y $O(\log n)$ con $n = 2^{10} \to 2^{20}$ (normal); el $n$ más grande que procesa en un tiempo dado
     y cuánto tarda uno $O(n \log n)$ (intermedio), y el menor $n$ con el que un algoritmo hace menos operaciones que
     otro: $an + b$ contra $qn^2$, o $a\,n \log_2 n$ contra $qn^2$ con potencias de 2 (difícil). Las trampas: escalar como
     si fuera lineal, olvidar el factor $\log n$ y quedarse una antes o una después del cruce.

Las pruebas (`tests/prog3.test.ts`) miden el orden de cada plantilla de `cx-order` con el intérprete (cómo crece lo que
regresa la función al multiplicar $n$ por 4) y rehacen las respuestas de `cx-time` desde el enunciado. Los programas
de `cx-count` y `cx-order` se compilan y se ejecutan con gcc, g++, Java, Python y rustc.

### Unidad 7. Tablas hash (0.81.0)
Una función hash convierte la clave en el número de una casilla; aquí, $h(k) = k \bmod m$ con $m$ casillas. Cuando dos
claves caen en la misma casilla hay una colisión, que se resuelve con encadenamiento (cada casilla guarda una lista) o con
direccionamiento abierto (se busca otra casilla libre). Es lo que hay dentro de `unordered_map`, `HashMap` y `dict`. Los
programas guardan la tabla en un arreglo de enteros (`-1` es una casilla vacía), así que están en los cinco lenguajes.

9. **Tablas hash** (`hashing`).
   - *Rastreo con una tabla hash* (`ht-trace`): qué imprime un programa con `inserta(t, m, x)` (y `busca`). Sondeo lineal
     con una sola colisión (básico); varias colisiones, una racha de casillas ocupadas o la vuelta de la última casilla a
     la 0, imprimiendo la tabla o la casilla donde queda cada clave (normal); buscar claves que están y que no están,
     contando las casillas revisadas o regresando la casilla o `-1` (intermedio), y sondeo cuadrático
     (`(x % m + j * j) % m`) o doble hash (`paso = 1 + x % (m - 1)`) (difícil). Las trampas son la salida del mismo
     programa con el error típico: sobrescribir la casilla en vez de buscar otra, sondeo lineal en vez del cuadrático o
     el doble hash, contar las colisiones en vez de las casillas revisadas y buscar solo en la casilla de origen.
   - *¿Dónde queda cada clave?* (`ht-place`, sin programa): con encadenamiento, la casilla de una clave, cuántas claves
     tiene la casilla más llena y el factor de carga $\alpha = \frac{n}{m}$ (básico); con sondeo lineal (normal),
     cuadrático (intermedio) o doble hash (difícil), la casilla de la clave que más casillas revisa, cuántas revisa y
     qué clave queda en una casilla que no es la suya. La solución tiene la tabla de cada inserción (clave, $h(k)$,
     casillas revisadas, dónde queda) y la tabla final.
   - *Factor de carga y rehash* (`ht-cost`, sin programa): el factor de carga y cuántas claves caben antes de agrandar la
     tabla (básico); el promedio de comparaciones con encadenamiento para las claves que están y para las que no
     (normal); el promedio de casillas revisadas con sondeo lineal y las de una clave que no está (intermedio), y el
     rehash: la tabla crece al primer primo desde $2m$ y las claves se reinsertan; el tamaño nuevo y dónde queda una
     clave (difícil).

Las pruebas (`tests/prog3.test.ts`) tienen un simulador aparte que rehace la salida de `ht-trace` desde el listado y las
respuestas de `ht-place` y `ht-cost` desde el enunciado. Los programas de `ht-trace` se compilan y se ejecutan con gcc,
g++, Java, Python y rustc.

### Unidad 8. Montículos y colas de prioridad (0.82.0)
Un montículo binario es un árbol binario completo guardado en un arreglo, nivel por nivel: los hijos de la posición $i$
están en $2i + 1$ y $2i + 2$, y su padre en $\left\lfloor \frac{i - 1}{2} \right\rfloor$. En un montículo de mínimos cada clave es
menor o igual que sus hijos (en uno de máximos, mayor o igual), así que la raíz es la menor (o la mayor): es una cola de
prioridad, lo que hay dentro de `priority_queue`, `PriorityQueue`, `heapq` y `BinaryHeap`. Los programas usan un arreglo
de enteros y funciones, así que están en los cinco lenguajes. La solución dibuja el montículo como árbol.

10. **Montículos y colas de prioridad** (`heaps`).
   - *Rastreo con un montículo* (`pq-trace`): qué imprime un programa con `inserta(t, n, x)` (la clave va al final y
     sube), `baja(t, n, i)`, `sacar(t, n)` y `construir(t, n)`. Insertar en un montículo de mínimos con una subida por
     clave (básico); de mínimos o de máximos, con claves que suben varios niveles, imprimiendo el arreglo o los
     intercambios de cada inserción (normal); sacar la raíz dos veces (la última clave pasa a la raíz y baja por el hijo
     que gana) (intermedio), y construir el montículo de abajo hacia arriba y sacar la raíz (difícil). Las trampas son la
     salida del mismo programa con el error típico: no subir la clave, subir un solo nivel, el orden al revés, bajar
     siempre por el hijo izquierdo, no bajar la clave, el ciclo de `construir` de la raíz hacia abajo, y el montículo que
     queda insertando las claves una por una.
   - *¿Cómo queda el montículo?* (`pq-place`, sin programa): con el arreglo de un montículo, la posición del padre, el
     hijo derecho y el nivel de una clave (básico); dónde queda una clave al insertarla, cuántas veces sube y qué clave
     queda en la última posición (normal); la raíz nueva al sacarla, cuántas veces baja la última clave y dónde queda
     (intermedio), y la raíz, los intercambios y una posición al construirlo de abajo hacia arriba (difícil).
   - *Niveles y costo de un montículo* (`pq-cost`, sin programa): cuántos niveles tiene con $n$ claves
     ($\lfloor \log_2 n \rfloor + 1$) y cuántas claves caben en $L$ niveles (básico); el peor caso de intercambios al
     insertar y al sacar la raíz (normal); el peor caso al construirlo de abajo hacia arriba (la suma de las alturas,
     $O(n)$) o insertando una por una (la suma de los niveles, $O(n \log n)$) (intermedio), y los intercambios de heapsort
     en cada fase (difícil).

Las pruebas (`tests/prog3.test.ts`) tienen un simulador aparte que rehace la salida de `pq-trace` desde el listado y las
respuestas de `pq-place` y `pq-cost` desde el enunciado. Los programas de `pq-trace` se compilan y se ejecutan con gcc,
g++, Java, Python y rustc.

### Unidad 9. Grafos (0.83.0)
Un grafo tiene vértices (0, 1, 2, …) unidos por aristas, sin dirección, o por flechas, en un grafo dirigido. Los
programas lo guardan en una matriz de adyacencia `g` (`g[i][j]` vale 1 si hay arista o flecha de $i$ a $j$; un arreglo
`int[][]` que se pasa a las funciones), así que están en los cinco lenguajes. Los vecinos se revisan de menor a mayor,
que es el orden en que los recorre el ciclo `for w`. La solución dibuja el grafo, con o sin flechas y con sus pesos.

11. **Grafos** (`graphs`).
   - *Rastreo con un grafo* (`gf-trace`): qué imprime un programa con la matriz de adyacencia. Los vecinos de cada
     vértice de un grafo dirigido, leyendo su fila (básico); el recorrido en profundidad recursivo `dfs(g, n, visto, v)`
     (normal); el recorrido en anchura `bfs(g, n, s)` con una cola en un arreglo (`cola`, `ini`, `fin`) (intermedio), y
     las distancias desde un vértice con un recorrido en anchura en un grafo dirigido (`-1` si no se llega) o las
     componentes conexas con `marca` (difícil). Las trampas son la salida del mismo programa con el error típico: leer la
     columna, imprimir al terminar (posorden), marcar al sacar de la cola (un vértice entra dos veces), ignorar la
     dirección de las flechas y llamar a `marca` sin revisar `comp[v] == 0`; y el otro recorrido.
   - *Grados, matriz y listas* (`gf-repr`, sin programa): con la lista de aristas, el grado de un vértice, las aristas y
     la suma de los grados ($\sum \deg(v) = 2m$) (básico); en un grafo dirigido, los grados de salida y de entrada y los
     1 de la matriz (normal); con la matriz, las aristas, un grado, las $n \times n$ casillas y los $2m$ vecinos de las
     listas de adyacencia (intermedio), y en un grafo dirigido, los caminos de dos flechas ($(A^2)_{ij}$) y cuántos
     vértices se alcanzan (difícil).
   - *Recorridos y caminos más cortos* (`gf-search`, sin programa): la distancia de un vértice y cuántos quedan en una
     capa del recorrido en anchura (básico); el vértice que se visita en un lugar y el padre de otro en el recorrido en
     profundidad (normal) y en anchura (intermedio), y Dijkstra en un grafo con pesos: la distancia, el vértice anterior y
     en qué lugar se fija (difícil). Las trampas: el otro recorrido, el camino con menos aristas en vez del más ligero.

Las pruebas (`tests/prog3.test.ts`) tienen un simulador aparte que rehace la salida de `gf-trace` desde el listado y las
respuestas de `gf-repr` y `gf-search` desde el enunciado. Los programas de `gf-trace` se compilan y se ejecutan con gcc,
g++, Java, Python y rustc.

### Unidad 10. Ordenamientos avanzados (0.84.0)
Programación 2 ya rastrea mergesort (cada tramo después de mezclarlo) y quicksort con el último elemento como pivote
(divide y vencerás), y la Unidad 8 tiene heapsort. Esta unidad estudia lo que faltaba: la mezcla y sus comparaciones,
mergesort sin recursión, quicksort con el pivote del centro y su peor caso, y los ordenamientos lineales, que no comparan.
Los programas usan arreglos de enteros y funciones, así que están en los cinco lenguajes.

12. **Ordenamientos avanzados** (`advsort`).
   - *Rastreo de un ordenamiento* (`so-trace`): qué imprime un programa. Mezclar dos arreglos ordenados contando las
     comparaciones (básico); mergesort de abajo hacia arriba, que mezcla tramos de 1, 2, 4, … e imprime el arreglo
     después de cada pasada (normal); quicksort con el pivote del centro, `a[(lo + hi) / 2]`, y dos índices que se
     cruzan, que imprime el tramo, el pivote y el arreglo después de cada partición (intermedio), y radix sort por dígitos,
     de las unidades al más alto, con un conteo estable (difícil). Las trampas son la salida del mismo programa con el
     error típico: no copiar lo que sobra, contar todos los elementos como comparaciones, detener las pasadas en `n / 2`
     o saltarse el tramo incompleto, tomar el primer elemento como pivote, ordenar primero la parte derecha, colocar de
     izquierda a derecha (no estable) y empezar por el dígito más alto.
   - *Ordenar a mano* (`so-step`, sin programa): mezclar dos listas: comparaciones, un número del resultado y cuántos se
     copian sin comparar (básico); las mezclas y comparaciones de mergesort recursivo (normal); una partición con el
     pivote del centro: el pivote, los intercambios y cómo queda (intermedio), y el ordenamiento por conteo con sumas
     acumuladas: el conteo, la suma acumulada y dónde queda el primero de un valor repetido (difícil).
   - *Costo de los ordenamientos* (`so-cost`, sin programa): el mínimo y el máximo de comparaciones al mezclar (básico);
     mergesort con $n = 2^k$: niveles, mezclas y el peor caso $n \log_2 n - n + 1$ (normal); quicksort con el último como
     pivote: las comparaciones de un arreglo y el peor caso, con uno ya ordenado ($\frac{n(n-1)}{2}$, $n - 1$
     particiones) (intermedio), y radix sort ($d$ pasadas, $d \cdot n$ colocaciones) contra mergesort (difícil).

Las pruebas (`tests/prog3.test.ts`) tienen un simulador aparte que rehace la salida de `so-trace` desde el listado y las
respuestas de `so-step` y `so-cost` desde el enunciado. Los programas de `so-trace` se compilan y se ejecutan con gcc,
g++, Java, Python y rustc.

### Próximas unidades
Con el patrón observador quedan cubiertas todas las unidades previstas. Lo siguiente se decide con el usuario o con el
temario oficial de su escuela.

