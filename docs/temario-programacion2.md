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

### Unidad 2. Pilas y colas
Pila y cola con arreglo y con lista enlazada; aplicaciones (paréntesis balanceados, notación posfija,
simulación de una fila). Aquí entra el tipo «completar la línea» (la instrucción que falta en `push`, `pop`,
`encolar` o `desencolar`, con las opciones en el lenguaje de la pestaña).

### Unidad 3. Recursión
Recursión sobre listas, divide y vencerás (búsqueda binaria, mergesort, quicksort) y vuelta atrás
(backtracking).

### Unidad 4. Árboles binarios y de búsqueda
Recorridos (preorden, inorden, posorden, por niveles), insertar, buscar y eliminar en un árbol de búsqueda,
altura y conteos.

### Unidad 5. Archivos
Leer y escribir archivos de texto, procesar línea por línea, registros.

### Unidad 6. Clases y objetos
Clases, constructores, métodos, encapsulamiento (atributos privados, getters y setters).

### Unidad 7. Herencia y polimorfismo
Herencia, sobrescritura, enlace dinámico.

### Unidad 8. Interfaces, clases abstractas y excepciones
Interfaces, clases abstractas, lanzar y atrapar excepciones.
