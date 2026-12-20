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

### Próximas unidades (orientación a objetos)
- **Genéricos y plantillas:** `template<typename T>`, `class Caja<T>`, `def f(x: T)` con tipos, `fn f<T>`.
- **Colecciones:** `vector`, `ArrayList`, `list`, `Vec`; mapas y conjuntos (`map`, `HashMap`, `dict`, `set`).
- **Patrones de diseño:** los básicos (estrategia, fábrica, observador) con las interfaces de la Unidad 1.

### Después (estructuras de datos avanzadas)
- **Complejidad:** contar operaciones, notación O grande, comparar algoritmos.
- **Tablas hash:** función hash, colisiones (encadenamiento y direccionamiento abierto).
- **Montículos y colas de prioridad:** insertar y sacar el mínimo, heapsort.
- **Grafos:** representación (matriz y listas de adyacencia), recorridos en anchura y en profundidad, caminos más
  cortos.
- **Ordenamientos avanzados:** mergesort, quicksort y heapsort con su complejidad; ordenamientos lineales.
