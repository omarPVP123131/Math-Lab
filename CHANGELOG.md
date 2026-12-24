# Registro de cambios

Este documento recoge los cambios relevantes de cada versión.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto utiliza [Versionado Semántico](https://semver.org/lang/es/).
Las fechas corresponden a la hora de Ciudad de México (UTC−6); en las etiquetas de git, que usan UTC, las versiones publicadas por la tarde aparecen con el día siguiente.

## [Sin publicar]

## [0.89.0] — 2026-12-24

**Interfaz: apariencia.** Última de las tres versiones de mejoras de la interfaz. Revisión visual de todas las pantallas (inicio, materia, ejercicio, simulacro, graficadora, piano, calculadora y acceso), en claro y en oscuro, en escritorio y en teléfono. Sin tipos nuevos (311 tipos en 82 temas).

### Cambiado

- **Avisos arriba en el teléfono.** Los avisos («disponible sin conexión», «enlace no válido», «sin conexión»…) salían abajo y tapaban «Pista», «Solución» y «Siguiente» durante unos segundos. En pantallas de hasta 640 px ahora salen bajo la barra superior, y un toque los cierra. En escritorio siguen abajo, donde no tapan nada.
- **Pantalla de acceso más corta.** Bajo el formulario aparecían los 82 temas uno por uno: en un teléfono, cuatro pantallas de etiquetas. Ahora son las ocho materias con su número de temas («Álgebra superior · 8 temas»).
- **Tarjetas de las materias.** La flecha ocupaba una columna propia y le quitaba ancho al texto; ahora va en la esquina, junto al nombre, y el resumen («8 temas · 0 de 53 tipos resueltos») cabe en un renglón en el teléfono.
- **Calculadora en el teléfono.** Las 25 teclas van en cinco columnas, cinco filas completas; con seis, «C» quedaba sola en la última fila.
- **Botonera de notas en el teléfono** (Teoría musical): botones de 44 px de alto, alteraciones (𝄪 ♯ ♮ ♭ 𝄫) más grandes, y la fila de la octava, cuando baja a su renglón, alineada con las de arriba (quedaba sangrada).
- **Textos de ejemplo que no se cortaban.** El buscador del panel decía «Buscar ejercicio, tema o ma…»; ahora, «Buscar tema o ejercicio» (sigue encontrando también por materia). La calculadora, «Por ejemplo: sqrt(12) + 1,…» en el teléfono; ahora, «Ej.: sqrt(12) + 1/3».

### Pruebas

- Prueba nueva en el teléfono: el aviso queda bajo la barra y en la mitad de arriba, y un toque lo cierra; la fila de la octava empieza donde las de arriba y los botones de notas miden 44 px; la calculadora tiene filas completas de cinco teclas. La de acceso comprueba las ocho materias con su número de temas.

## [0.88.0] — 2026-12-22

**Interfaz: navegación.** Segunda de tres versiones de mejoras de la interfaz (la siguiente, apariencia). Se trata de saber por dónde empezar y de llegar más rápido a lo que se busca. Sin tipos nuevos (311 tipos en 82 temas).

### Añadido

- **Primeros pasos en el inicio.** Quien llegaba por primera vez veía ocho materias y ninguna indicación. Ahora, antes de las materias, *Cómo se usa, en tres pasos*: elegir una materia, elegir un tema y pulsar «Empezar», responder y pulsar «Verificar» (con lo que hacen «Pista», «Solución» y «Siguiente»). *Entendido* la cierra para siempre; también desaparece sola tras el primer ejercicio.
- **Botón «Temas».** En pantallas angostas, el panel de temas y ejercicios se abría con un ☰ sin texto; ahora el botón dice «Temas». En pantallas de menos de 480 px, el indicador de progreso deja el icono de la gráfica para que quepa (sigue diciendo «N resueltos»); en las de 360 px o menos, los botones de la barra quedan un poco más juntos (en 320 px faltaban 2 px).

### Cambiado

- **«Continuar donde te quedaste» va primero.** Estaba después de las ocho tarjetas de materia; en un teléfono, a cuatro pantallas de distancia.
- **Panel de temas sin materia.** En el inicio (y en la calculadora y la graficadora), sin ejercicios hechos, el panel mostraba los temas de Álgebra superior sin que nadie la hubiera elegido. Ahora dice «Elige una materia para ver aquí sus temas y ejercicios». Con ejercicios hechos, sigue mostrando la materia del último.
- **El buscador encuentra también por materia** («teoría musical», «cálculo»), además de por tipo y por tema, y solo muestra las materias con coincidencias; antes, las demás dejaban un hueco vacío antes de los resultados.
- **Progreso por materia.** El panel de progreso tenía una sola tabla con los 311 tipos. Ahora hay una sección plegable por materia, con su resumen a la vista («1 de 53 tipos resueltos · 25 % de precisión»); se abren solas la materia actual y las que tienen ejercicios intentados.
- **Ruta del ejercicio en el teléfono.** «Álgebra superior › Relaciones de equivalencia» se partía en dos columnas, con cada nombre en dos renglones; ahora sigue el renglón y pasa entera al siguiente.

### Pruebas

- Prueba de extremo a extremo nueva, en escritorio y en teléfono: la guía aparece la primera vez, antes de las materias, y *Entendido* la cierra también tras recargar; el panel sin materia no muestra tipos; el botón «Temas» (con su nombre accesible de siempre); tras un ejercicio, «Continuar» va antes de las materias; la búsqueda por materia; nada se sale a lo ancho. La de progreso comprueba las secciones por materia (abierta la actual, cerrada Teoría musical) y su resumen. La de accesibilidad del inicio cubre la guía (el gris del texto se oscureció un poco para llegar a 4.5:1 sobre el fondo lila).

## [0.87.0] — 2026-12-22

**Interfaz: lo que confundía.** Primera de tres versiones de mejoras de la interfaz (la siguiente, navegación; después, apariencia). Se recorrió la aplicación en escritorio y en un teléfono, pantalla por pantalla, y se corrigió lo que no se entendía a la primera. Sin tipos nuevos (311 tipos en 82 temas).

### Cambiado

- **Herramientas del ejercicio con nombre.** Los cuatro botones junto a la dificultad mostraban solo un icono (un libro, una Σ, una calculadora, una flecha) y su nombre aparecía solo al pasar el ratón, que en un teléfono no existe. Ahora dicen *Notación*, *Fórmulas*, *Calculadora* y *Compartir*; en el teléfono, el nombre va debajo del icono y los cuatro ocupan su propio renglón. El nombre accesible no cambia.
- **Símbolos que caben.** En el inicio, los recuadros de Programación 2 y 3 mostraban «p->s» e «inte» (el texto era más ancho que el recuadro); ahora son `p->` y ⟨T⟩. En el panel de temas, 25 símbolos se encimaban con el nombre del tema («throw», «v.add», «virtual», «G = (V, E)»…): la columna es más ancha y el código va en letra un poco menor. En la página de cada materia, el recuadro del tema crece con su símbolo. *Clases abstractas e interfaces* cambia «= 0» por `impl`; *Grafos*, *Superficies cuádricas* y *Coordenadas cilíndricas y esféricas*, por símbolos más cortos.
- **Un nombre por materia.** La barra superior decía «Prog. 1», el panel de temas «Programación» y el inicio «Programación 1». Ahora el panel usa las mismas abreviaturas que la barra superior («Prog. 1/2/3», «Intro.») en una cuadrícula de 4 × 2, y en todas partes la materia es «Programación 1» (también en los selectores de la calculadora y del formulario).
- **Un solo selector de materia en escritorio.** En pantallas anchas había dos a la vista (las pestañas de la barra superior y las del panel). El panel ya no repite el selector y, en su lugar, dice de qué materia es la lista («Teoría musical»). En el teléfono, donde la barra superior no tiene pestañas, el selector sigue en el panel.
- **Cerrar sesión.** El icono era una flecha que entraba por una puerta, el de «iniciar sesión»; ahora sale.
- **Progreso en el teléfono.** La barra superior mostraba un icono de gráfica, una llama y un número, sin decir qué contaban; ahora dice «N resueltos» (en pantallas de menos de 380 px, solo el número). En pantallas de menos de 480 px el nombre «Math Lab» se oculta a la vista para dejar sitio; el logotipo sigue llevando al inicio, con un objetivo táctil de 44 px.
- **Página de una materia.** Decía «Elige un tema para empezar», pero lo primero era la invitación al simulacro; ahora los temas van primero y el simulacro (y, en Teoría musical, el piano) después. Un simulacro en curso de esa materia sigue arriba, para retomarlo. En el teléfono, «Unidad 1» y «1 tema · 3 tipos» ya no se parten en dos renglones.
- **Nombres de las notas.** El selector «Do | C» de Teoría musical dice «Notas».
- **Pie de página.** Decía «verificados con aritmética exacta» también en Programación y en Teoría musical; ahora dice «comprobados automáticamente».

### Pruebas

- Prueba de extremo a extremo nueva, en escritorio y en teléfono: las herramientas muestran su nombre, nada se sale a lo ancho, los temas van antes del simulacro y ningún símbolo (inicio, página de materia y panel de temas) es más ancho que su recuadro. La del panel lateral comprueba el selector en el teléfono y el nombre de la materia en escritorio.
- Las pruebas que hacen clic en un dibujo (el pentagrama de respuesta, el diagrama de Venn) lo llevan antes a la vista: en Teoría musical, el renglón de las herramientas baja el pentagrama y en 800 px de alto quedaba debajo de la pantalla.

## [0.86.0] — 2026-12-22

**Pendientes.** Sin tipos nuevos (311 tipos en 82 temas). Se cierran los pendientes que eran defectos; los demás se revisaron y son decisiones de diseño (ver abajo).

### Cambiado

- *Estado de la lista* (`dm-state`) y *Rastreo con memoria dinámica* (`dm-trace`): en la tabla «Instrucción / Memoria», cada apuntador va en su propio renglón, en lugar de todos en una línea separados por «;». En un teléfono (390 px), con tres cadenas la tabla medía 650 px y había que desplazarla; ahora cabe: la tabla lleva la marca `wrap` y, en pantallas angostas, una cadena larga se parte en las flechas.
- *¿Qué catch la atrapa?* (`ex-catch`), nivel normal: antes, casi la mitad de los ejercicios los atrapaba el primer `catch` y solo el 7 % el de cualquier excepción. Ahora los cuatro casos salen igual de seguido: el primero, uno después del de la otra hija, el de la base y el de cualquier excepción.
- *Grados, matriz y listas* (`gf-repr`) y *Recorridos y caminos más cortos* (`gf-search`): todas las partes tienen al menos una trampa con su explicación. Nuevas: contar la fila y la columna para el grado (el doble) o los 0 de la fila; los vértices desde los que se llega en lugar de a los que se llega, o todos; en Dijkstra, el inicio o el último vértice fijado como el anterior en el camino, y no contar al inicio en el orden.

### Revisado (se queda como está)

- Los programas sin versión en Rust de herencia (`he-*`), polimorfismo (`pv-*`), clases abstractas (`ab-can` y parte de `ab-*`) y excepciones (`ex-*`) usan algo que Rust no tiene (herencia, clases abstractas, excepciones), y su pestaña lo explica. Lo mismo los de nodos con más de un apuntador (`dm-*`, `ll-*`, `sq-*`…), por el dueño único de cada nodo.
- El código que el alumno escribe en Python rechaza `sum`, `sorted`, `readlines` y `open()` dentro de una expresión con un mensaje que dice cómo escribirlo (con un ciclo, renglón por renglón, el archivo en su propia línea): los ejercicios piden justo eso.
- El pseudocódigo del curso no tiene listas, mapas ni archivos; esos programas lo dicen en su pestaña.

### Pruebas

- Programación 2 comprueba que la tabla de la memoria tiene un apuntador por renglón y la marca `wrap`; la prueba de extremo a extremo abre `dm-state` en 390 px y revisa que la tabla cabe sin desplazarse.
- Programación 3 comprueba los cuatro casos del nivel normal de `ex-catch` (cada uno entre el 15 % y el 35 %) y que cada parte de `gf-repr` y `gf-search` tiene trampa.

## [0.85.0] — 2026-12-22

**Programación 3, Unidad 5 (segunda parte): el patrón observador.** Tres tipos nuevos (311 tipos en 82 temas). Era la unidad que quedaba pendiente porque necesitaba algo que el intérprete no tenía: una lista de referencias a objetos. Un sujeto (`Termometro`, `Producto`) guarda en `obs` a sus observadores, objetos de una interfaz (`Observador`, `Suscriptor`), y cada vez que cambia les avisa a todos, en el orden en que se suscribieron. Los programas están en C++, Java, Python y Rust; C no tiene clases y su pestaña lo explica.

### Añadido

- Tema *Patrón observador* (`observer`), en la unidad *Patrones de diseño*, después de *Patrones de diseño*.
- *Rastreo con el observador* (`ob-trace`): qué imprime un programa. Por nivel:
  - básico: todos se suscriben desde el principio y el sujeto cambia dos o tres veces;
  - normal: suscripciones entre los cambios y, a veces, un objeto suscrito dos veces (recibe dos avisos por cambio);
  - intermedio: dos sujetos que comparten un observador, cada uno con su propia lista;
  - difícil: el sujeto solo avisa si el valor cambia (`if (t != temp)`), con valores repetidos y una suscripción tarde.

  Las trampas son la salida con el error típico: avisar en el orden contrario, guardar un solo observador, dar al que llega tarde los avisos anteriores, no repetir al suscrito dos veces, una sola lista para los dos sujetos y avisar aunque el valor no cambie. La solución tiene la tabla de cómo queda la lista y a quién se avisa después de cada instrucción, la tabla de llamadas y el paso a paso.
- *Contar avisos* (`ob-count`): tres números del mismo programa: las llamadas al método de los observadores, los renglones impresos, el tamaño de la lista, los avisos que recibe un objeto y en cuántos cambios se avisa. Las trampas: contar un aviso por objeto y por cambio, olvidar al que se suscribió dos veces o que el que llega tarde no recibe lo anterior, y suponer que cada aviso imprime.
- *Errores con el observador* (`ob-errors`): la lista es de una clase concreta (`vector<Pantalla *>`) y no acepta observadores de otra clase, una clase tiene el método pero no implementa la interfaz (los dos no compilan; no tienen versión en Python, que no declara tipos), `cambia` avisa antes de guardar el valor nuevo (desde el nivel normal), un observador se suscribe después del cambio que debía recibir, o ninguno. La solución muestra el programa corregido y su tabla.
- El intérprete tiene listas de referencias a objetos: `lrefadd` agrega el objeto que recibe un método y `lreffor` recorre la lista en orden. Se emiten como `vector<Observador *>` y `push_back(&o)` en C++, `ArrayList<Observador>` en Java, una lista en Python y `Vec<&'a dyn Observador>` en Rust. La memoria del paso a paso muestra la lista (`obs: [→ a, → b]`). El diagrama de flujo de `cambia` dibuja el recorrido de la lista como un ciclo, con el encabezado del `for`. Agregar un objeto de otra clase es un error de tipos; cambiar la lista mientras se recorre o pasar de 12 elementos detiene el programa.
- Formulario (3 entradas) y glosario (3 entradas: patrón observador, lista de referencias, *duck typing*) de *Patrón observador*.
- Las pruebas tienen un simulador aparte. Rehace desde el listado de Python la salida de `ob-trace`, las cuentas de `ob-count` y la salida con error de `ob-errors`, y comprueba que cada nivel tenga sus casos. La verificación con compiladores reales ejecuta los programas con g++ (con AddressSanitizer), Java, Python y rustc, y comprueba que los que tienen un error de tipos no compilan.

## [0.84.0] — 2026-12-22

**Programación 3, Unidad 10: ordenamientos avanzados.** Tres tipos nuevos (308 tipos en 81 temas). Programación 2 ya rastrea mergesort y quicksort recursivos (con el último elemento como pivote), y la Unidad 8 tiene heapsort; esta unidad estudia lo que faltaba: la mezcla y sus comparaciones, mergesort sin recursión, quicksort con el pivote del centro y su peor caso, y los ordenamientos lineales (por conteo y radix), que no comparan. Los programas usan arreglos de enteros, así que están en los cinco lenguajes, C incluido. Con esta unidad se completan las estructuras de datos avanzadas previstas para Programación 3.

### Añadido

- Tema *Ordenamientos avanzados* (`advsort`), en su propia unidad, después de *Grafos*.
- *Rastreo de un ordenamiento* (`so-trace`): qué imprime un programa. Por nivel:
  - básico: `mezclar` junta dos arreglos ordenados y regresa cuántas comparaciones hizo;
  - normal: mergesort de abajo hacia arriba, que mezcla tramos de 1, 2, 4, … (`w *= 2`) e imprime el arreglo después de cada pasada;
  - intermedio: quicksort con el pivote del centro, `a[(lo + hi) / 2]`, y dos índices que se cruzan; imprime el tramo, el pivote y el arreglo después de cada partición;
  - difícil: radix sort, una pasada por dígito (`(a[i] / e) % 10`) con un conteo estable, de las unidades al dígito más alto.

  Las trampas son la salida del mismo programa con el error típico: no copiar lo que sobra, contar todos los elementos como comparaciones, `w < n / 2`, saltarse el tramo incompleto, el primer elemento como pivote, ordenar primero la parte derecha, colocar de izquierda a derecha (no es estable) y empezar por el dígito más alto. La solución tiene la tabla de las comparaciones, de las pasadas, de las particiones (con los intercambios y dónde se cruzan `i` y `j`) o de los grupos por dígito.
- *Ordenar a mano* (`so-step`), sin programa:
  - básico: mezclar dos listas: las comparaciones, un número del resultado y cuántos se copian sin comparar;
  - normal: mergesort recursivo: las mezclas ($n - 1$), las comparaciones de todas y las de la última;
  - intermedio: una partición con el pivote del centro: el pivote, los intercambios y un número de cómo queda;
  - difícil: el ordenamiento por conteo con sumas acumuladas: el conteo, la suma acumulada y dónde queda el primero de un valor repetido (es estable).
- *Costo de los ordenamientos* (`so-cost`), sin programa:
  - básico: el mínimo y el máximo de comparaciones al mezclar dos listas;
  - normal: mergesort con $n = 2^k$: niveles, mezclas y el peor caso, $n \log_2 n - n + 1$;
  - intermedio: quicksort con el último como pivote: las comparaciones de un arreglo y, con uno ya ordenado, $\frac{n(n-1)}{2}$ comparaciones en $n - 1$ particiones;
  - difícil: radix sort ($d$ pasadas, $d \cdot n$ colocaciones) contra mergesort.
- Formulario (4 fórmulas) y glosario (3 entradas) de *Ordenamientos avanzados*: los niveles de mergesort ($\lceil \log_2 n \rceil$), ordenar comparando ($O(n \log n)$) y el peor caso de quicksort.
- Las pruebas tienen un simulador aparte. Rehace la salida de `so-trace` desde el listado de Python, y las respuestas de `so-step` y `so-cost` desde el enunciado. También comprueban que cada nivel tenga su caso y dos trampas. La verificación con compiladores reales ejecuta los programas de `so-trace` con gcc, g++ (con AddressSanitizer), Java, Python y rustc.

## [0.83.0] — 2026-12-22

**Programación 3, Unidad 9: grafos.** Tres tipos nuevos (305 tipos en 80 temas). Un grafo tiene vértices unidos por aristas, sin dirección, o por flechas, en un grafo dirigido. Los programas lo guardan en una matriz de adyacencia `g` (`g[i][j]` vale 1 si hay arista o flecha de $i$ a $j$), un arreglo de enteros que se pasa a las funciones, así que están en los cinco lenguajes, C incluido. Los vecinos se revisan de menor a mayor. La solución dibuja el grafo, con o sin flechas y con sus pesos.

### Añadido

- Tema *Grafos* (`graphs`), en la unidad *Grafos*, después de *Montículos*.
- *Rastreo con un grafo* (`gf-trace`): qué imprime un programa con la matriz de adyacencia. Por nivel:
  - básico: los vecinos de cada vértice de un grafo dirigido (su fila);
  - normal: el recorrido en profundidad recursivo `dfs(g, n, visto, v)`;
  - intermedio: el recorrido en anchura `bfs(g, n, s)`, con la cola en un arreglo (`cola`, `ini`, `fin`);
  - difícil: las distancias desde un vértice con un recorrido en anchura en un grafo dirigido (`-1` si no se llega), o las componentes conexas con `marca`.

  Las trampas son la salida del mismo programa con el error típico: leer la columna en vez de la fila, imprimir al terminar con los vecinos (posorden), marcar al sacar de la cola (un vértice entra dos veces), ignorar la dirección de las flechas, llamar a `marca` sin revisar `comp[v] == 0`, y el otro recorrido. La solución tiene la matriz, el grafo y la tabla del recorrido (las llamadas con su profundidad, o la cola después de cada paso).
- *Grados, matriz y listas* (`gf-repr`), sin programa:
  - básico: con la lista de aristas, el grado de un vértice, las aristas y la suma de los grados ($\sum \deg(v) = 2m$);
  - normal: en un grafo dirigido, los grados de salida y de entrada y los 1 de la matriz;
  - intermedio: con la matriz, las aristas, un grado, las $n \times n$ casillas y los $2m$ vecinos de las listas de adyacencia;
  - difícil: en un grafo dirigido, los caminos de dos flechas ($(A^2)_{ij}$, con la tabla de los productos) y cuántos vértices se alcanzan.
- *Recorridos y caminos más cortos* (`gf-search`), sin programa:
  - básico: la distancia a un vértice y cuántos quedan en una capa del recorrido en anchura;
  - normal e intermedio: el vértice que se visita en un lugar y el padre de otro, en profundidad y en anchura;
  - difícil: Dijkstra en un grafo con pesos (distancias distintas, un solo camino más corto): la distancia, el vértice anterior y en qué lugar se fija; la trampa es el peso del camino con menos aristas.
- El dibujo de grafos acepta grafos de Programación 3: aristas sin flecha cuando no tienen dirección y el peso de cada arista en una etiqueta a la mitad. La descripción accesible y la vista sin interfaz (`GraphView`, con `graph` y `undirected`; los pesos van en cada par) dicen si el grafo es dirigido.
- Formulario (4 fórmulas) y glosario (4 entradas) de *Grafos*: grado, suma de los grados, matriz de adyacencia y caminos de dos flechas.
- Las pruebas tienen un simulador aparte. Rehace la salida de `gf-trace` desde el listado de Python, y las respuestas de `gf-repr` y `gf-search` desde el enunciado. También comprueban que cada nivel tenga sus casos y que el grafo se dibuje con o sin flechas. La verificación con compiladores reales ejecuta los programas de `gf-trace` con gcc, g++ (con AddressSanitizer), Java, Python y rustc.

## [0.82.0] — 2026-12-21

**Programación 3, Unidad 8: montículos y colas de prioridad.** Tres tipos nuevos (302 tipos en 79 temas). Un montículo binario es un árbol binario completo guardado en un arreglo, nivel por nivel (los hijos de la posición $i$ están en $2i + 1$ y $2i + 2$; su padre, en $\left\lfloor \frac{i - 1}{2} \right\rfloor$). En él, cada clave es menor o igual que sus hijos (de mínimos) o mayor o igual (de máximos), así que la raíz es siempre la menor (o la mayor). Es la cola de prioridad de `priority_queue`, `PriorityQueue`, `heapq` y `BinaryHeap`. Los programas usan un arreglo de enteros, así que están en los cinco lenguajes, C incluido, y la solución dibuja el montículo como árbol.

### Añadido

- Tema *Montículos y colas de prioridad* (`heaps`), en la unidad *Montículos*, después de *Tablas hash*.
- *Rastreo con un montículo* (`pq-trace`): qué imprime un programa con `inserta(t, n, x)`, que pone la clave al final y la sube, `baja(t, n, i)`, `sacar(t, n)` y `construir(t, n)`. Por nivel:
  - básico: insertar en un montículo de mínimos, con a lo más una subida por clave;
  - normal: de mínimos o de máximos, con claves que suben varios niveles; imprime el arreglo o cuántos intercambios hace cada inserción;
  - intermedio: sacar la raíz dos veces (la última clave pasa a la raíz y baja por el hijo que gana) e imprimir lo que queda;
  - difícil: construir el montículo de abajo hacia arriba (bajar las posiciones $\left\lfloor \frac{n}{2} \right\rfloor - 1, \dots, 0$) y sacar la raíz.

  Las trampas son la salida del mismo programa con el error típico: no subir la clave, subir un solo nivel (un `if` en vez del `while`), el orden al revés, bajar siempre por el hijo izquierdo, no bajar la clave que pasa a la raíz y recorrer `construir` de la raíz hacia abajo. Una trampa más es el montículo que queda insertando las claves una por una, que también es válido pero distinto. La solución tiene la tabla de cada inserción, bajada o paso de la construcción, el arreglo después de cada uno y el árbol.
- *¿Cómo queda el montículo?* (`pq-place`), sin programa, con el arreglo de un montículo:
  - básico: la posición del padre, el hijo derecho y el nivel de una clave; las trampas son las fórmulas con posiciones desde 1;
  - normal: dónde queda una clave al insertarla, cuántas veces sube y qué clave queda en la última posición;
  - intermedio: la raíz nueva al sacarla, cuántas veces baja la última clave y dónde queda;
  - difícil: la raíz, los intercambios y la clave de una posición al construirlo de abajo hacia arriba.
- *Niveles y costo de un montículo* (`pq-cost`), sin programa:
  - básico: cuántos niveles tiene con $n$ claves ($\lfloor \log_2 n \rfloor + 1$) y cuántas claves caben en $L$ niveles;
  - normal: el peor caso de intercambios al insertar y al sacar la raíz;
  - intermedio: el peor caso al construirlo de abajo hacia arriba (la suma de las alturas, $O(n)$) o insertando una por una (la suma de los niveles, $O(n \log n)$), con una tabla por nivel;
  - difícil: heapsort, con los intercambios al construir el montículo de máximos o al bajar la nueva raíz en la segunda fase.
- Formulario (5 fórmulas) y glosario (3 entradas) de *Montículos*: montículo de mínimos y de máximos, el padre de una posición (el piso) y los niveles.
- Las pruebas tienen un simulador aparte. Rehace la salida de `pq-trace` desde el listado de Python, y las respuestas de `pq-place` y `pq-cost` desde el enunciado. También comprueban que cada nivel tenga sus casos: de mínimos y de máximos, insertar, sacar, construir y heapsort. La verificación con compiladores reales ejecuta los programas de `pq-trace` con gcc, g++ (con AddressSanitizer), Java, Python y rustc.

## [0.81.0] — 2026-12-21

**Programación 3, Unidad 7: tablas hash.** Tres tipos nuevos (299 tipos en 78 temas): cómo una función hash reparte las claves en las casillas de un arreglo, qué pasa cuando dos claves chocan (encadenamiento y direccionamiento abierto con sondeo lineal, cuadrático o doble hash) y cuánto cuesta buscar (factor de carga, promedio de comparaciones, rehash). Los programas guardan la tabla en un arreglo de enteros, así que están en los cinco lenguajes, C incluido.

### Añadido

- Tema *Tablas hash* (`hashing`), en la unidad *Tablas hash*, después de *Complejidad de algoritmos*. La función hash es siempre $h(k) = k \bmod m$, con $m$ casillas.
- *Rastreo con una tabla hash* (`ht-trace`): qué imprime un programa con `inserta(t, m, x)` (y `busca`), con la tabla en un arreglo donde `-1` es una casilla vacía. Por nivel:
  - básico: sondeo lineal con una sola colisión;
  - normal: varias colisiones, con una racha de casillas ocupadas o la vuelta de la última casilla a la 0; imprime la tabla o la casilla donde queda cada clave;
  - intermedio: buscar claves que están y que no están, contando las casillas revisadas o regresando la casilla (o `-1`);
  - difícil: sondeo cuadrático (`(x % m + j * j) % m`) o doble hash (`paso = 1 + x % (m - 1)`).

  Las trampas no se escriben a mano: son la salida del mismo programa con el error típico (sobrescribir la casilla en vez de buscar otra, sondeo lineal en vez del cuadrático o el doble hash, contar solo las colisiones, buscar solo en la casilla de origen). La solución tiene la tabla de cada inserción (clave, $h(k)$, casillas revisadas, dónde queda), la tabla final y el paso a paso.
- *¿Dónde queda cada clave?* (`ht-place`), sin programa: con encadenamiento, la casilla de una clave, la lista más larga y el factor de carga $\alpha = \frac{n}{m}$ (básico); con sondeo lineal (normal), cuadrático (intermedio) o doble hash (difícil), la casilla de la clave que más casillas revisa, cuántas revisa y qué clave queda en una casilla que no es la suya.
- *Factor de carga y rehash* (`ht-cost`), sin programa:
  - el factor de carga y cuántas claves caben antes de agrandar la tabla con un límite de 0.75 o 0.5 (básico);
  - el promedio de comparaciones con encadenamiento, para las claves que están (comparado con $1 + \frac{\alpha}{2}$) y para las que no ($\alpha$) (normal);
  - el promedio de casillas revisadas con sondeo lineal, y las que revisa una clave que no está (intermedio);
  - el rehash: la tabla crece al primer primo desde $2m$ y las claves se reinsertan en el orden de sus casillas; el tamaño nuevo y dónde queda una clave (difícil).
- Formulario y glosario de *Tablas hash*: la función hash, el factor de carga y la segunda función hash del doble hash; en el formulario, también los tres sondeos y el rehash.
- Las pruebas tienen un simulador aparte que rehace la salida de `ht-trace` desde el listado y las respuestas de `ht-place` y `ht-cost` desde el enunciado, y comprueban que cada nivel tenga sus casos. La verificación con compiladores reales ejecuta los programas de `ht-trace` con gcc, g++ (con AddressSanitizer), Java, Python y rustc.

## [0.80.0] — 2026-12-21

**Programación 3, Unidad 6: complejidad de algoritmos.** El primer tema de estructuras de datos, con tres tipos (296 tipos en 77 temas): cuántas operaciones hace un algoritmo en función del tamaño $n$ de los datos, la fórmula exacta $T(n)$, su orden en notación O grande y cómo usarlo para comparar algoritmos. Los programas son ciclos y funciones, así que están en los cinco lenguajes, C incluido.

### Añadido

- Tema *Complejidad de algoritmos* (`complexity`), en la unidad *Complejidad*, después de los patrones de diseño.
- *Contar operaciones* (`cx-count`): una función `cuenta(n)` regresa cuántas veces se ejecuta `cont++`. Se pide qué imprime el programa, la fórmula $T(n)$ (un polinomio en $n$, como `n(n-1)/2`) y su orden. Por nivel:
  - básico: un ciclo, con su primera y última vuelta, `cont += k` y un valor inicial;
  - normal: dos ciclos seguidos (se suman), uno dentro de otro (se multiplican), un ciclo interno con límite fijo y operaciones en los dos niveles;
  - intermedio: un ciclo interno que depende del externo ($0 + 1 + \dots + (n - 1) = \frac{n(n-1)}{2}$ y parecidas), a veces con otro ciclo después;
  - difícil: tres ciclos ($n^3$, $n \cdot \frac{n(n-1)}{2}$, $\binom{n}{3}$) y dos ciclos con operaciones en los dos niveles.

  $T(n)$ no se escribe a mano: el generador la interpola con lo que regresa el intérprete para $n = 1, \dots, 4$, la comprueba con $n = 5, \dots, 9$ y exige que coincida con la fórmula de la explicación. Las trampas explican la vuelta de más o de menos, multiplicar ciclos seguidos, el límite fijo que no depende de $n$ y tomar $n$ vueltas donde son $i$. La solución tiene la tabla de $T(1), \dots, T(5)$, la suma y el paso a paso.
- *Notación O grande* (`cx-order`): elegir el orden de una función entre cuatro opciones, de menor a mayor, de $O(1)$ a $O(2^n)$:
  - básico: un ciclo con límite fijo, un ciclo, uno que avanza de 2 en 2 y dos anidados;
  - normal: ciclos seguidos (no son $O(n^2)$), un ciclo interno con límite fijo, contadores que se duplican o se parten a la mitad ($O(\log n)$) y tres anidados;
  - intermedio: $O(n \log n)$ de dos formas, `k * k <= n` ($O(\sqrt{n})$) y el ciclo interno que depende del externo;
  - difícil: funciones recursivas con dos llamadas ($O(2^n)$), con una ($O(n)$) o con la mitad de $n$ ($O(\log n)$), $n + n/2 + n/4 + \dots$ (que es $O(n)$, no $O(n \log n)$) y $n^2 + n$.

  La solución explica el orden y muestra la tabla de lo que regresa la función al duplicar $n$.
- *Comparar algoritmos* (`cx-time`), sin programa:
  - cuánto tarda un algoritmo $O(n)$ u $O(n^2)$ con más datos (básico), también $O(n^3)$ y $O(\log n)$ (normal);
  - el $n$ más grande que procesa en un tiempo dado, y cuánto tarda uno $O(n \log n)$ con $n = 2^{10} \to 2^{20}$ (intermedio);
  - el menor $n$ con el que un algoritmo hace menos operaciones que otro ($an + b$ contra $qn^2$, o $a\,n \log_2 n$ contra $qn^2$ con potencias de 2) (difícil).

  Las trampas: escalar como si fuera lineal, olvidar el factor $\log n$ y quedarse una antes o una después del cruce. Cada solución tiene al menos dos pasos: el cálculo y su comprobación, o lo que enseña (por ejemplo, que con $O(n^3)$ diez veces más datos son mil veces más tiempo).
- Formulario y glosario de *Complejidad*: la notación O grande, $T(n)$, el logaritmo base 2, las combinaciones $\binom{n}{3}$ y las sumas útiles.
- Las pruebas miden el orden de cada plantilla de `cx-order` con el intérprete (cómo crece lo que regresa la función al multiplicar $n$ por 4) y rehacen las respuestas de `cx-time` desde el enunciado. La verificación con compiladores reales ejecuta los programas de `cx-count` y `cx-order` con gcc, g++ (con AddressSanitizer), Java, Python y rustc.

## [0.79.0] — 2026-12-20

**Programación 3, Unidad 5: patrones de diseño.** Un tema nuevo con tres tipos (293 tipos en 76 temas) que usa las interfaces de la Unidad 1 en los dos patrones más comunes. En la **estrategia**, una clase guarda en un atributo una referencia a un objeto de la interfaz y le pasa una parte de su trabajo; `cambia(otro)` le da otra forma de hacerlo sin tocar la clase. En la **fábrica**, una función decide con un código de qué clase es el objeto que crea y lo regresa como la interfaz. Hay dos familias: `Descuento` (`Porcentaje`, `Monto`, `Tope`) con la clase `Caja`, y `Envio` (`Fijo`, `PorKilo`, `Minimo`) con la clase `Paqueteria`. La pestaña de C explica que allá se usan apuntadores a función.

### Añadido

- Tema *Patrones de diseño* (`patterns`), en la unidad *Patrones de diseño*, después de las colecciones.
- *Rastreo con patrones* (`pt-trace`): qué imprime un programa. Por nivel:
  - básico: la estrategia con un objeto;
  - normal: la estrategia con dos objetos y `cambia`;
  - intermedio: la fábrica con dos o tres objetos, a veces con un código que no es 1 ni 2;
  - difícil: la fábrica crea los objetos que usa la estrategia.

  Las trampas explican tres errores: que `cambia` no cambiara la estrategia, que el acumulado guardara solo lo último y confundir qué clase crea la fábrica con cada código. La solución tiene la tabla de llamadas y el paso a paso.
- *¿Qué patrón usa?* (`pt-which`): estrategia, fábrica, los dos o ninguno (una función que recibe la interfaz y llamadas directas). El nivel básico no tiene «los dos».
- *Errores con estrategia y fábrica* (`pt-errors`): el atributo de la estrategia es de una clase concreta, una clase tiene el método pero no implementa la interfaz, el constructor no guarda la estrategia (básico); la fábrica crea un objeto de la interfaz, o lo que regresa se guarda en una variable de una clase concreta (normal); los dos patrones en intermedio y difícil; o ningún error. La solución muestra el programa corregido y su tabla de llamadas.
- **El intérprete tiene atributos que se refieren a otro objeto** (la estrategia): se les da valor en el constructor o en un método con un parámetro de la interfaz, y llamar a un método por uno que todavía no tiene valor detiene el programa. **Y funciones fábrica**, que regresan un objeto nuevo de una clase que implementa la interfaz; la variable que lo guarda es de la interfaz. Rechaza crear un objeto de la interfaz y los errores de tipos.
- **Los listados:**
  - C++: `Descuento *desc;`, `desc = &d;`, `desc->aplica(p)`; `Descuento *crea(int tipo, int x)` con `return new Monto(x);`, y `delete` de cada objeto al final (la interfaz tiene `virtual ~Descuento() {}`);
  - Java: `private Descuento desc;` y `static Descuento crea(...)`;
  - Python: `self.__desc` y `def crea(tipo, x)`;
  - Rust: `struct Caja<'a>` con `desc: &'a dyn Descuento`, y `fn crea(...) -> Box<dyn Descuento>` (el objeto se pasa como `&*a`);
  - C: su pestaña explica que no hay clases y muestra el programa en C++.
- Los programas con un error de tipos no tienen versión en Python (no declara tipos: correrían), y su pestaña lo explica; el de Rust sí se muestra, porque tampoco compila.
- El paso a paso muestra el atributo que se refiere al objeto (`caja.desc → b`) y el objeto que creó la fábrica en la variable que lo guarda.
- Formulario y glosario de *Patrones de diseño*: la estrategia, la fábrica y el «duck typing» de Python.
- La verificación con compiladores reales comprueba los programas con g++ (con AddressSanitizer: cada `new` tiene su `delete`), Java, Python y rustc. En `pt-errors`, los programas con error de tipos o que crean un objeto de la interfaz no deben compilar, el que no guarda la estrategia solo se compila, y el corregido se ejecuta.

### Pendiente

- El patrón observador (una lista de objetos a los que se les avisa) queda para después: necesita listas de referencias a objetos.

## [0.78.1] — 2026-12-20

### Corregido

- Los tipos de *Colecciones: mapas y conjuntos* se llamaban `mp-trace`, `mp-final` y `mp-errors`, y las pruebas de Teoría musical toman todos los tipos cuyo identificador empieza con una `m` y otra letra (`ma-`, `mr-`…): la prueba de pentagramas en el navegador intentaba resolver `mp-trace` como un ejercicio de música y fallaba en la integración continua. Ahora se llaman `co-trace`, `co-final` y `co-errors` (y las entradas del glosario, `co-map`, `co-set`, `co-order` y `co-key`). Los ejercicios son los mismos.
- Una prueba nueva (`subjects.test.ts`) comprueba que solo los tipos de música empiezan con `m` y otra letra.

## [0.78.0] — 2026-12-20

**Programación 3, Unidad 4: colecciones, segunda parte: mapas y conjuntos.** Un tema nuevo con tres tipos (290 tipos en 75 temas), que completa la unidad. Un mapa guarda parejas clave → valor, cada clave una sola vez, y un conjunto guarda valores sin repetir. Se usan las versiones ordenadas, para que la salida sea la misma en todos los lenguajes: `map` y `set` en C++, `TreeMap` y `TreeSet` en Java, `BTreeMap` y `BTreeSet` en Rust y, en Python, `dict` y `set` recorridos con `sorted`. La pestaña de C explica que allá se programa una tabla hash o un árbol.

### Añadido

- Tema *Colecciones: mapas y conjuntos* (`maps`), en la unidad *Colecciones*, después de las listas.
- *Rastreo con mapas y conjuntos* (`mp-trace`): qué imprime un programa. Por nivel:
  - básico: un conjunto creado con un valor repetido, al que se agrega uno que ya está y se le quita uno que no está, con su tamaño, si contiene un valor y su recorrido;
  - normal: un mapa en el que se guarda otra vez en una clave (se reemplaza su valor), con el valor de una clave, el tamaño, si está una clave y el recorrido;
  - intermedio: contar cuántas veces aparece cada valor de una lista (`m[x]++`);
  - difícil: los repetidos de una lista con dos conjuntos, o la última posición de cada valor con un mapa.

  Las trampas explican cuatro errores: recorrer en el orden en que se agregaron, que el conjunto guarde los repetidos, que guardar en una clave que ya está no la cambie y que contar ponga el valor en 1. La solución tiene una tabla con cada mapa o conjunto después de cada instrucción que lo cambia.
- *¿Cómo queda el mapa?* (`mp-final`): elegir el mapa que queda después de guardar, reemplazar y quitar (básico), también contar claves que están y que no (normal), con valores tomados de otras claves (intermedio) y contando los valores de una lista (difícil). Los distractores salen de modelos de quien se equivoca: no reemplazar, una clave dos veces, quitar por valor, contar en 1, no agregar al contar una clave nueva, olvidar la última.
- *Errores al contar con un mapa* (`mp-errors`): un programa que cuenta o suma por clave lee una clave que todavía no está (y se detiene), reemplaza el valor en vez de sumarle, o guarda la clave nueva con 0; o no tiene error. Contar los valores de una lista (básico), también sumar por grupo (normal e intermedio) y contar por el último dígito (difícil). La solución muestra el programa corregido.
- **El intérprete tiene mapas y conjuntos de `int`:** guardar (reemplaza), contar, quitar, leer, preguntar si está, el tamaño y el `for` que recorre de la clave menor a la mayor. Leer una clave que no está detiene el programa (como una posición que no existe), y el paso a paso muestra el contenido de cada mapa y conjunto. No acepta cambiarlos mientras se recorren, quitar una clave que no está (`KeyError` en Python), ni imprimir directamente el valor de una clave que no está (Java imprimiría `null`). Las trampas (`coll`) son opciones del intérprete.
- **Los listados:**
  - C++: `map<int, int>`, `m[k] = x`, `m[k]++`, `m.at(k)`, `m.count(k) > 0`, `erase`, `for (auto [k, v] : m)`; `set<int> s = {...}`, `insert`;
  - Java: `TreeMap<Integer, Integer>`, `put`, `getOrDefault`, `containsKey`, `for (int k : m.keySet())`; `TreeSet<Integer>`, `add`, `contains`;
  - Python: `{}`, `m.get(k, 0) + 1`, `k in m`, `del m[k]`, `for k, v in sorted(m.items())`; `set()`, `add`, `discard`, `sorted(s)`;
  - Rust: `BTreeMap<i32, i32>`, `insert`, `*m.entry(k).or_insert(0) += 1`, `m[&k]`, `contains_key`, `for (&k, &v) in &m`; `BTreeSet::from([...])`;
  - C: su pestaña explica que no hay mapas ni conjuntos y muestra el programa en C++.
- Formulario y glosario de *Colecciones: mapas y conjuntos*: el mapa, el conjunto, el orden de recorrido y la clave que no está.
- La verificación con compiladores reales comprueba los programas con g++, Java, Python y rustc. Los que leen una clave que no está deben detenerse (`out_of_range` en C++, `NullPointerException` en Java, `KeyError` en Python, un pánico en Rust) después de imprimir lo mismo que el intérprete. En `mp-final`, el programa con el mapa impreso al final debe dar la opción correcta, y en `mp-errors` también se ejecuta el programa corregido.
- Pruebas del intérprete, las trampas, los listados y los generadores (`prog3.test.ts`) y de la interfaz (`programacion3.spec.ts`).

## [0.77.0] — 2026-12-20

**Programación 3, Unidad 4: colecciones, primera parte: listas.** Un tema nuevo con tres tipos (287 tipos en 74 temas). Una lista guarda valores en orden y crece o se encoge mientras el programa corre: `vector<int>` en C++, `ArrayList<Integer>` en Java, la lista de Python y `Vec<i32>` en Rust, todas clases genéricas de la biblioteca. La pestaña de C explica que allá se usa un arreglo con `realloc` o una lista enlazada.

### Añadido

- Tema *Colecciones: listas* (`lists`), en la unidad *Colecciones*.
- *Rastreo con listas* (`li-trace`): qué imprime un programa. Por nivel:
  - básico: agregar al final y leer posiciones, también la última con el tamaño;
  - normal: insertar, quitar y cambiar en una posición, con impresiones de por medio;
  - intermedio: el `for` de cada elemento, que llena otra lista, impresa al derecho o al revés;
  - difícil: quitar los que cumplen una condición dentro de un `while`, sin saltarse ninguno.

  Las trampas explican cinco errores: agregar al principio, contar desde 1, insertar después de la posición, quitar el valor en vez de la posición y avanzar `i` después de quitar. La solución tiene una tabla con la lista después de cada instrucción que la cambia.
- *¿Cómo queda la lista?* (`li-final`): elegir la lista que queda después de agregar, insertar, quitar y cambiar: dos operaciones (básico), tres (normal), posiciones calculadas con el tamaño (intermedio) y también valores tomados de la lista (difícil). Los distractores salen de modelos de quien se equivoca (las posiciones que no se recorren, quitar el valor, insertar después, agregar al principio, cambiar como si insertara, olvidar la última), y la solución dice qué error da cada uno.
- *Errores al recorrer una lista* (`li-errors`): el ciclo con índices llega a la posición del tamaño (y el programa se detiene), nunca procesa la posición 0, o se salta elementos al quitar dentro del ciclo; o no tiene error. Los cuatro son igual de probables. La solución muestra el programa corregido.
- **El intérprete tiene listas:** crearlas (vacías o con valores), agregar, insertar, quitar y cambiar por posición, el tamaño y el `for` de cada elemento. Leer o cambiar una posición que no existe detiene el programa con lo que ya imprimió; ningún `catch` lo atrapa, y el paso a paso explica por qué se detiene. No acepta lo que en C++ no está definido (insertar más allá del final, quitar una posición que no existe, cambiar una lista mientras se recorre con el `for` de cada elemento) ni comparar con `==` dos elementos (en Java serían dos objetos `Integer`).
- **Los listados:**
  - C++: `vector<int> v = {...};`, `push_back`, `insert(v.begin() + i, x)`, `erase`, y `at`, que revisa la posición;
  - Java: `ArrayList<Integer> v = new ArrayList<>(List.of(...));`, `add`, `add(i, x)`, `remove(i)`, `set`;
  - Python: `append`, `insert`, `del v[i]`, `len(v)`;
  - Rust: `Vec<i32>`, `push`, `insert`, `remove`, `for &x in &v`; `v[v.len() - 1] = x` no compila en Rust, y un programa así no tiene versión en Rust;
  - C: su pestaña explica que no hay listas y muestra el programa en C++.
- Formulario y glosario de *Colecciones: listas*: la lista, insertar y quitar por posición, y la posición fuera de rango.
- La verificación con compiladores reales comprueba los programas con g++, Java, Python y rustc. Los que se salen de la lista deben detenerse (`out_of_range` en C++, `IndexOutOfBoundsException` en Java, `IndexError` en Python, un pánico en Rust) después de imprimir lo mismo que el intérprete. En `li-final`, el programa con la lista impresa al final debe dar la opción correcta, y en `li-errors` también se ejecuta el programa corregido.
- Pruebas del intérprete, los listados y los generadores (`prog3.test.ts`) y de la interfaz (`programacion3.spec.ts`).

### Pendiente

- Los mapas y los conjuntos (`map`, `HashMap`, `dict`, `set`) completan la unidad en la versión siguiente (hecho en 0.78.0).

## [0.76.0] — 2026-12-20

**Programación 3, Unidad 3: genéricos y plantillas.** Un tema nuevo con tres tipos (284 tipos en 73 temas). Una función genérica se escribe una vez con un parámetro de tipo `T` y sirve para `int`, `double` y `char`; en cada llamada, `T` toma el tipo de los argumentos. C++, Java, Python y Rust la tienen; la pestaña de C explica que allá se escribe una función por tipo o una macro.

### Añadido

- Tema *Genéricos y plantillas* (`generics`), con cuatro funciones genéricas: `mayor(a, b)`, `menor(a, b)`, `limita(x, lo, hi)` y `mayorDe3(a, b, c)`, que usa una variable local de tipo `T` o llama dos veces a `mayor`.
- *Rastreo con funciones genéricas* (`gn-trace`): qué imprime un programa. Por nivel:
  - básico: tres llamadas con números, una de cada tipo;
  - normal: con variables, y quizá la función de tres parámetros;
  - intermedio: llamadas anidadas, con letras mayúsculas y minúsculas (las mayúsculas van antes);
  - difícil: una genérica que llama a otra y asignaciones en `main`.

  Las trampas explican dos errores: tratar la función como si solo trabajara con `int` (los `double` sin decimales y los `char` como su código) y las comparaciones al revés. La solución tiene una tabla con cada llamada, el tipo que toma `T` y lo que regresa.
- *¿Qué tipo toma T?* (`gn-type`): el tipo de `T` en una llamada que se agrega a `main` (`int`, `double` o `char`), o «no compila» si sus argumentos son de dos tipos. Con números (básico), variables (normal), expresiones (intermedio: `c + 1` y `n / 2` son `int`; `4.0` y `(double) n`, `double`) y llamadas anidadas (difícil). La solución explica el tipo de cada argumento en una tabla y muestra el programa con la llamada.
- *Versiones de una plantilla* (`gn-inst`): cuántas versiones de `mayor` genera el compilador de C++ y cuáles: una por cada tipo, no por cada llamada; en el nivel difícil, también la que pide `mayorDe3` al llamar a `mayor`. Los distractores son una versión por llamada, una sola (como en Java) y los tipos equivocados de las expresiones. La solución compara con Java (borrado de tipos), Rust (monomorfización) y Python.
- **El intérprete** tiene funciones genéricas: los parámetros, el valor de regreso y las variables locales pueden ser de tipo `T`, y en cada llamada `T` toma el tipo de los argumentos. Si son de dos tipos, rechaza la llamada («T no puede ser int y double a la vez»).
- **El intérprete imprime `double`** por primera vez, solo si los cinco lenguajes lo escriben igual: que no sea entero (C++ escribe `3` y Java `3.0`), que sea exacto en binario (`7.25` sí, `0.1` no) y que tenga seis cifras a lo más. En C se imprime con `%g`.
- **Los listados:**
  - C++: `template <typename T>` antes de la función;
  - Java: `static <T extends Comparable<T>> T mayor(T a, T b)`; dos valores de tipo `T` se comparan con `compareTo`;
  - Python: la función sin tipos;
  - Rust: `fn mayor<T: PartialOrd + Copy>(a: T, b: T) -> T`;
  - C: su pestaña explica que no hay funciones genéricas y muestra el programa en C++.
- Formulario y glosario de *Genéricos y plantillas*: la función genérica, el tipo que toma `T` y las versiones (instanciación).
- La verificación con compiladores reales comprueba los programas con g++, Java, Python y rustc. En `gn-type`, el programa con la llamada de la solución también se comprueba: si mezcla dos tipos, no debe compilar en C++, Java ni Rust.
- Pruebas del intérprete, los listados y los generadores (`prog3.test.ts`) y de la interfaz (`programacion3.spec.ts`).

### Pendiente

- Las clases genéricas (`class Caja<T>`, `vector<T>`, `ArrayList<T>`) llegan con las colecciones, en la unidad siguiente.

## [0.75.0] — 2026-12-20

**Programación 3, Unidad 2: excepciones.** Un tema nuevo con tres tipos (281 tipos en 72 temas). Una función que no puede hacer lo que se le pide lanza una excepción, y quien la llama la atrapa o la deja pasar; las excepciones son clases que heredan unas de otras. C++, Java y Python las tienen; las pestañas de C y Rust explican cómo se hace allá (códigos de error, `Result`).

### Añadido

- Tema *Excepciones* (`exceptions`), con tres familias, cada una con una base y dos hijas:
  - `ErrorBanco`, con `MontoInvalido` y `SaldoInsuficiente`, que lanza `retira(saldo, monto)`;
  - `ErrorInventario`, con `CantidadInvalida` y `SinEspacio`, que lanza `agrega(hay, n)`;
  - `ErrorNota`, con `NotaNegativa` y `NotaAlta`, que lanza `suma(total, nota)`.
- *Rastreo con excepciones* (`ex-trace`): qué imprime un programa. Por nivel:
  - básico: un `try` con dos llamadas;
  - normal: un `try` dentro de un ciclo, con dos `catch`;
  - intermedio: una función sin `try` entre `main` y la que lanza;
  - difícil: una función que atrapa una excepción, vuelve a lanzar la otra con `throw;` y tiene `finally`.

  Las trampas explican cuatro errores: seguir como si nada después del `throw`, terminar el programa en el `catch`, olvidar el `finally` y no volver a lanzar. La solución tiene la tabla de llamadas, con la excepción que lanza cada una.
- *¿Qué catch la atrapa?* (`ex-catch`): elegir el bloque que atrapa la excepción de una llamada, o «ninguno» si el programa se detiene. Los `catch` pueden estar en `main` o en la función de en medio, incluir el de cualquier excepción y, en el nivel difícil, un `finally` (que no atrapa nada). Las opciones se escriben como en el lenguaje elegido. La solución tiene una tabla con cada `catch` en el orden en que se revisan y por qué atrapa o no.
- *Errores con excepciones* (`ex-errors`): un programa que procesa una lista de datos puede tener uno de tres errores, o ninguno:
  - le falta un `catch` y el programa se detiene;
  - el `try` encierra todo el ciclo y la primera excepción lo termina;
  - el `catch` de la base va antes que el de la hija, que nunca se usa (en Java no compila).

  La solución muestra el programa corregido.
- **El intérprete** tiene `throw`, `try` / `catch` / `finally`, volver a lanzar y clases de excepción con herencia y mensaje:
  - se usa el primer `catch` que coincide (la clase de la excepción o una de sus bases);
  - la excepción sale de las funciones hasta que alguien la atrapa;
  - si nadie la atrapa, el programa se detiene con lo que ya imprimió;
  - rechaza un `catch` que nunca se usa, un `try` sin `catch` ni `finally` y un `return` dentro de un `try` con `finally`.
- **El rastreo paso a paso** dice dónde se lanza la excepción, dónde se atrapa (y por qué herencia), cuándo se vuelve a lanzar y cuándo se ejecuta el `finally`, y la detiene si nadie la atrapa. En C++ el `finally` tiene dos lugares (dentro del `catch (...)` y después del `try`), y el paso marca el que corresponde. El diagrama de flujo dibuja el `try` con un rombo de opción múltiple: «¿Salió una excepción?», con una rama por `catch` y otra para «ninguna».
- **Los listados:**
  - C++: clases que heredan de `exception` y redefinen `what()`, `throw X();`, `catch (const X &e)` y `throw;`; el `finally` se escribe con `catch (...)`;
  - Java: clases que heredan de `RuntimeException` y redefinen `getMessage()`, `throw new X();`, `catch (X e)`, `throw e;` y `finally`;
  - Python: clases que heredan de `Exception` con `__str__`, `raise X()`, `except X as e`, `raise` y `finally`;
  - Rust (`Result`, `match` y `?`) y C (códigos de error): su pestaña explica cómo se hace allá; la de C muestra el programa en C++.
- Formulario y glosario de *Excepciones*: lanzar y atrapar, el bloque `catch`, `finally` y volver a lanzar.
- La verificación con compiladores reales comprueba los programas con g++ (con AddressSanitizer), Java y Python:
  - los que atrapan sus excepciones imprimen lo que dice el intérprete;
  - los que no, imprimen lo mismo hasta la excepción y se detienen por ella;
  - en `ex-errors`, el `catch` que nunca se usa no compila en Java, y el programa corregido de la solución también se ejecuta.
- Pruebas del intérprete, los listados, el rastreo y los generadores (`prog3.test.ts`) y de la interfaz (`programacion3.spec.ts`).

## [0.74.1] — 2026-12-20

### Corregido

- Con ocho materias, las pestañas de la barra superior ya no cabían entre 1280 y 1500 px de ancho y la página se desplazaba de lado. En la barra, «Programación 1», «Programación 2» y «Programación 3» se ven como «Prog. 1», «Prog. 2» y «Prog. 3»; el nombre que lee el lector de pantalla sigue siendo el completo.

## [0.74.0] — 2026-12-20

**Programación 3: abre la materia con clases abstractas e interfaces.** Programación 2 se cierra en su Unidad 7, para que su temario siga a la materia real, y lo que estaba previsto como su Unidad 8 abre una materia nueva: primero orientación a objetos avanzada y después estructuras de datos avanzadas, en los cinco lenguajes ([temario](docs/temario-programacion3.md)). La Unidad 1 trae un tema con tres tipos (278 tipos en 71 temas, ocho materias).

### Añadido

- **Programación 3** (`#materia/programacion-3`): página de la materia, panel lateral, simulacro, formulario, glosario, páginas para buscadores, catálogo y modo sin interfaz. Su primer tema es *Clases abstractas e interfaces*, con tres familias:
  - la interfaz `Figura` (`area()` y `perimetro()`), con `Cuadrado`, `Rectangulo` y `Triangulo`;
  - la interfaz `Descuento` (`aplica(precio)`), con `Porcentaje`, `Monto` y `Tope`;
  - la clase abstracta `Empleado`, cuyo `cobra()` llama al abstracto `pago()`, con `PorHora`, `Fijo` y `ConExtras`.
- *Rastreo con interfaces* (`ab-trace`): qué imprime un programa con una función que recibe la interfaz (básico), además una variable de la interfaz que cambia de objeto (normal), un arreglo de la interfaz con un ciclo (intermedio) y la clase abstracta con tres objetos (difícil). Las trampas explican el arreglo en otro orden, la variable que se queda con el primer objeto, `cobra()` sin poner las horas en 0 y la función que recibiera una copia.
- *¿De qué clases hay objetos?* (`ab-can`): no de la interfaz ni de la clase abstracta, ni de la hija a la que le falta un método abstracto (básico) o que lo escribe con otro nombre (normal); sí de la nieta que implementa lo que faltaba (intermedio y difícil). La solución tiene una tabla con cada clase y por qué.
- *Errores con clases abstractas* (`ab-errors`): crear un objeto de la interfaz o de la clase abstracta, una hija que no implementa un método abstracto o que lo escribe con otro nombre; o ninguno. La solución muestra el programa corregido.
- **El intérprete** tiene métodos abstractos e interfaces. No crea objetos de una interfaz, de una clase con un método abstracto sin implementar (propio o heredado) ni de una hija a la que le falta uno, y lo dice con el error; una nieta que completa a su madre sí es concreta.
- **Los listados:**
  - C++: `virtual int area() = 0;`;
  - Java: `interface Figura`, `implements`, `abstract class` y `public abstract int pago();` (una clase a la que le falta un método también se declara `abstract`);
  - Python: `from abc import ABC, abstractmethod`, la base hereda de `ABC` y cada método abstracto lleva `@abstractmethod` y `pass`;
  - Rust: la interfaz es un `trait` con las firmas, cada estructura la implementa con `impl Figura for Cuadrado`, y la función, la variable y el arreglo usan `&dyn Figura`. Una clase abstracta con atributos, una estructura que no implementa todo el trait o un valor del trait no tienen versión en Rust, y la pestaña explica por qué;
  - C no tiene clases: su pestaña lo explica y muestra el programa en C++.
- Formulario y glosario de *Clases abstractas e interfaces*: método y clase abstractos, interfaz y trait.
- La verificación con compiladores reales comprueba los programas de los tres tipos con g++, Java, Python y rustc: los que tienen el error no compilan (en Python se detienen) y los demás imprimen lo que dice el intérprete. Renombra también las interfaces y las clases abstractas de Java para compilar todo junto.
- Pruebas de la materia, el intérprete, los listados y los generadores (`prog3.test.ts`, con su paso en la integración continua) y de la interfaz (`programacion3.spec.ts`).

### Cambiado

- Programación 2 se cierra en la Unidad 7: su temario, la hoja de ruta y el README lo dicen, y lo que seguía pasa a Programación 3.
- La tarjeta de una materia con un solo tema dice «1 tema». La calculadora solo muestra las materias que tienen herramientas (Programación 3 aún no tiene).

## [0.73.0] — 2026-12-19

**Programación 2: escribir una clase hija.** Un tipo nuevo en Polimorfismo (275 tipos en 70 temas): con la clase base completa en el código inicial, el alumno escribe el constructor de la hija, que llama al de la base, y el método que redefine, en C++, Java o Python. Se califica con pruebas que usan variables del tipo de la base, con las que cada llamada debe usar la versión de la hija.

### Añadido

- *Escribir una clase hija* (`pv-write`): con las jerarquías de Herencia. El código inicial trae la base (atributos protegidos y, en C++, el método que se redefine con `virtual`) y la hija con la herencia escrita, sus atributos y las firmas de su constructor y sus métodos. Por nivel:
  - básico: un gerente con bono, un contador que avanza de varios en varios o una cuenta de cheques;
  - normal: además un contador con tope y un becario, y las pruebas usan también un objeto de la base;
  - intermedio: la cuenta de ahorro (límite de retiros y un método nuevo que usa uno heredado), con dos objetos de la hija;
  - difícil: la base con un método que llama al redefinido.
- Las pruebas crean objetos y los usan con una variable de la base: `Cuenta *p = &b;` y `p->retira(30)` en C++, `Cuenta p = b;` en Java y `p = b` en Python. La variable también puede pasar a otro objeto. Cada ejercicio tiene pruebas que distinguen tres errores: la hija que no redefine el método, el método que no usa la versión de la base y lo que haría C++ sin `virtual`.
- **Herencia en los analizadores** de C++, Java y Python (escritura de clases):
  - la herencia: `: public Cuenta`, `extends Cuenta`, `class Ahorro(Cuenta)`;
  - la llamada al constructor de la base: en la lista de inicialización, `super(…)` como primera instrucción o `super().__init__(…)`;
  - `protected` (en Python, `self._x`), `virtual`, `override` y `@Override`;
  - las llamadas a la versión de la base: `Cuenta::retira`, `super.retira`, `super().retira`;
  - los atributos y los métodos heredados.
- Los analizadores rechazan, con línea y columna, los errores que no compilan:
  - el constructor que no llama al de la base;
  - `super(…)` después de otra instrucción;
  - `override` o `@Override` en un método que no redefine nada, o `override` sobre uno que no es `virtual`;
  - un método redefinido con otros parámetros.
- **La verificación de una clase hija** revisa varias cosas antes de las pruebas:
  - que la base siga como en el código inicial (en C++, con `virtual`);
  - que la hija herede de ella y no repita los atributos que hereda;
  - en Python, que `__init__` llame al de la base.

  Además explica el método que se llama a sí mismo en lugar de a la versión de la base y el atributo privado de la base que la hija no puede usar. Los atributos de la hija pueden ser privados o protegidos. Rust y C no se ofrecen: no tienen herencia.
- Glosario de Polimorfismo: la prueba con una variable de la base.
- La verificación con compiladores reales ejecuta las pruebas de `pv-write` con la solución en C++, Java y Python.
- Pruebas de los analizadores, la verificación y el generador (`prog2.test.ts`) y una prueba de la interfaz (`programacion2.spec.ts`).

### Cambiado

- En Java, una clase que hereda de una clase que no está en el programa (`extends Object`) ya no se rechaza diciendo que las clases no heredan. Ahora el mensaje dice que solo se hereda de otra clase del programa.
- El temario y la hoja de ruta describen la clase hija con pruebas, con la que termina la Unidad 7.

## [0.72.0] — 2026-12-19

**Programación 2: Unidad 7, segunda parte: polimorfismo.** Un tema y tres tipos nuevos (274 tipos en 70 temas): con las jerarquías de Herencia, una función, una variable o un arreglo del tipo de la base se refiere a objetos de las hijas y cada llamada usa la versión de la clase del objeto; y lo propio de C++: `virtual` y las copias que pierden la parte de la hija.

### Añadido

- **Polimorfismo** (`polymorphism`): una función que recibe una referencia a la base (`void cobra(Cuenta &x, int m)`; en Java y Python el parámetro ya es una referencia), una variable de la base que cambia de objeto (`Cuenta *p = &b;`, `Cuenta p = b;`, `p = b`) y un arreglo de referencias recorrido con un ciclo (`Cuenta *cuentas[] = {&a, &b};`, `Cuenta[] cuentas = {a, b};`, `cuentas = [a, b]`).
  - *Rastreo con polimorfismo* (`pv-trace`): la función (básico); además la variable (normal); el arreglo (intermedio); un método de la base que llama al redefinido (difícil). Trampas: la versión de la clase de la variable, la hija que no redefine y la función que recibiera una copia.
  - *¿Qué versión se ejecuta?* (`pv-version`): de qué clase es la versión del método redefinido en cada llamada, en orden; una de las opciones es la de la clase de cada variable. La solución trae la tabla de las llamadas con su versión.
  - *Polimorfismo en C++: virtual y copias* (`pv-cpp`): un método sin `virtual` se busca en la clase del apuntador (básico); un objeto pasado por valor a un parámetro de la base se copia sin la parte de la hija (normal); las dos cosas con el arreglo (intermedio) y un método de la base que llama a uno sin `virtual` (difícil). Las pestañas de Java y Python explican por qué ahí no pasa.
- **En el intérprete y los listados:** arreglos de referencias (sus elementos son los objetos mismos; el diagrama de la memoria los muestra como `{→ a, → b}`), parámetros por valor de la base que copian solo sus atributos (la copia es de la base), y métodos sin `virtual` que se buscan en la clase de la variable. C++ declara `virtual` solo los métodos que alguna hija redefine.
- Fórmulas y glosario de Polimorfismo (polimorfismo, método virtual, copia rebanada).
- La verificación con compiladores reales comprueba los programas de los tres tipos en C++, Java y Python (en `pv-version`, que la salida coincida con el intérprete).
- Pruebas del intérprete, los listados y los generadores (`prog2.test.ts`).

### Cambiado

- La tabla de llamadas muestra un objeto de una hija pasado a un parámetro de la base con todos sus atributos.
- El temario y la hoja de ruta describen la segunda parte de la Unidad 7; escribir una jerarquía calificada con pruebas pasa a la siguiente versión.

## [0.71.0] — 2026-12-19

**Programación 2: Unidad 7, primera parte: herencia.** Un tema y tres tipos nuevos (271 tipos en 69 temas): una clase base con atributos protegidos y clases hijas que llaman a su constructor, redefinen un método usando la versión de la base y lo heredan todo lo demás, con el enlace dinámico.

### Añadido

- **Herencia** (`inheritance`), con tres jerarquías: una cuenta con una de ahorro (límite de retiros) y una de cheques (comisión); un empleado con un gerente (bono) y un becario (tope de horas); un contador con uno que no pasa de un tope y otro que avanza de varios en varios. En C++ con `: public`, lista de inicialización, `protected:`, `virtual`/`override` y `Cuenta::retira`; en Java con `extends`, `super(…)`, `@Override` y `super.retira`; en Python con `class Ahorro(Cuenta)`, `super().__init__` y `self._saldo`. Las pestañas de C y de Rust explican que no tienen herencia.
  - *Rastreo con herencia* (`he-trace`): un objeto de la hija (básico); de la base y de la hija (normal); dos hijas (intermedio); un método de la base que llama al redefinido (difícil). Trampas: la hija que no redefine, el método que no usa la versión de la base y, en el difícil, el método de la base que usa siempre su propia versión (C++ sin `virtual`).
  - *Completar la clase hija* (`he-line`): la llamada a la versión de la base dentro del método redefinido (frente a llamarse a sí mismo, que no termina) y, desde el normal, la llamada al constructor de la base.
  - *Errores con herencia* (`he-errors`): el método redefinido que se llama a sí mismo, el atributo privado de la base usado en la hija, el método con otro nombre que no redefine nada, el constructor que no llama al de la base, o ninguno.
- **Herencia en el intérprete y en los listados:** cada objeto guarda su clase; los métodos se buscan en la clase del objeto salvo con `super`; privado (solo la clase) y protegido (la clase y sus hijas). La tabla de llamadas incluye la llamada al constructor de la base y, dentro de un método, dice de qué clase es la versión que se usa (`Cuenta::retira`).
- Fórmulas y glosario de Herencia (clase hija, llamada a la base, atributo protegido, redefinir y enlace dinámico).
- La verificación con compiladores reales comprueba los programas con herencia en C++, Java y Python: los que tienen un error que no compila no compilan (y en Python se detienen), el que no termina se compila y el corregido imprime lo esperado.
- Pruebas del intérprete, los listados y los generadores (`prog2.test.ts`) y en el navegador (`programacion2.spec.ts`, `materias.spec.ts`).

### Cambiado

- El temario de Programación 2 describe la Unidad 7 y la hoja de ruta marca como disponibles las Unidades 4 a 6 y la primera parte de la 7.

### Corregido

- La fecha de 0.70.0 en este registro (era el 19 de diciembre, no el 20).

## [0.70.0] — 2026-12-19

**Programación 2: escribir una clase.** Un tipo nuevo en Encapsulamiento (268 tipos en 68 temas): el alumno escribe el constructor y los métodos de una clase con atributos privados en C++, Java, Python o Rust, y se califica con pruebas que crean objetos y llaman a sus métodos, todo en el navegador.

### Añadido

- **Escribir una clase** (`en-write`): el editor trae la clase con sus atributos privados y las firmas del constructor y de los métodos (sin pestaña de C: C no tiene clases). Siete pruebas por ejercicio crean uno o dos objetos y llaman a sus métodos; se compara lo que regresan. Básico y normal: un contador, una cuenta y un rectángulo sin validación; intermedio: las cuatro clases de Encapsulamiento, con un setter que valida y que usan el constructor y los demás métodos; difícil: un reloj que da la vuelta, una alcancía con capacidad y una cuenta que cuenta sus retiros, con métodos que regresan un resultado y cambian el objeto. La solución muestra la clase con un `main` que hace el primer ejemplo, y la tabla de las pruebas.
- **Clases en los analizadores** (solo para este tipo): C++ con `private:`/`public:` y lista de inicialización; Java con la clase fuera de `Main`; Python con `__init__`, `self.__x` y los atributos creados en `__init__`; Rust con la estructura y su `impl` (en un `mod` o no), `new` con `Self { … }` o con una variable `let mut` que se regresa al final, `&self` y `&mut self`. Errores con línea y columna para lo que no compila o no se admite: dos constructores, herencia, `static`, `impl … for`, un método con `&self` que cambia el objeto, un atributo creado fuera de `__init__`, entre otros.
- **La verificación de una clase** revisa el nombre de la clase, sus atributos, el constructor y cada método (nombre —con una pista si solo cambia la forma, como `get_saldo` en lugar de `getSaldo`—, parámetros, lo que regresa y que se pueda llamar desde fuera: `public:`, sin `private`, `pub fn` dentro del `mod`), ejecuta las pruebas e indica la primera llamada que regresa otra cosa, con los pasos hasta ella en el lenguaje del alumno. Un atributo que se lee sin valor detiene la prueba en C++ (basura) y en Python (`AttributeError`); en Java vale 0, como en el lenguaje. Si todo pasa pero un atributo es público (en Rust, fuera de un `mod`), la respuesta queda casi correcta, con cómo encapsularlo.
- La interfaz sin navegador (`math-lab`) describe la respuesta de una clase (los lenguajes y el código inicial).
- Glosario: prueba de una clase (los pasos y, después de la flecha, lo que regresan las llamadas que se revisan).
- La verificación con compiladores reales compila la clase de la solución con un `main` que hace todas las pruebas, en C++, Java, Python y Rust, y compara cada prueba con el intérprete.
- Pruebas de los analizadores, de los mensajes de la verificación y del generador (`prog2.test.ts`), y en el navegador (`programacion2.spec.ts`).

### Cambiado

- El editor de código abre en el primer lenguaje con código inicial si el ejercicio no tiene el que se eligió (una clase no tiene C), y coloca el cursor en el primer cuerpo vacío también en Python y dentro de una clase.
- El temario de Programación 2 describe el tipo nuevo.

## [0.69.1] — 2026-12-19

**Corrección: «Completar el setter» con algunas semillas.** Con la prueba de la integración continua (1000 semillas por nivel), una semilla del nivel Básico de `en-line` no encontraba opciones que se distinguieran y el ejercicio no se generaba.

### Corregido

- `en-line`: si con el hueco elegido no salen cuatro opciones que hagan cosas distintas, se cambia el hueco (antes se rendía después de 300 intentos con el mismo).

## [0.69.0] — 2026-12-19

**Programación 2: Unidad 6, segunda parte: encapsulamiento.** Un tema y tres tipos nuevos (267 tipos en 68 temas): atributos privados, getters y setters que validan, y los errores típicos al encapsular.

### Añadido

- **Tema nuevo: Encapsulamiento** (`encapsulation`), en C++, Java, Python y Rust, con los cuatro niveles en cada tipo y cuatro clases con un atributo privado y un setter que lo guarda solo si es válido (una cuenta, un termostato, un alumno y una bocina). El constructor y los demás métodos guardan el valor con el setter:
  - **Rastreo con getters y setters** (`en-trace`): qué imprime el programa con un objeto, con dos y un constructor que recibe un valor no válido, con una referencia al mismo objeto, y con ciclos y métodos que reciben otro objeto. Las trampas: el setter que guarda cualquier valor, el constructor que no valida, el setter que ajusta al límite en lugar de rechazar y la referencia tomada como otro objeto.
  - **Completar el setter** (`en-line`): la instrucción que falta para que el programa imprima una salida dada: la asignación del setter (con `this`), un método que debe usar el setter en lugar de cambiar el atributo directamente, la condición que valida y el constructor que usa el setter. Las opciones cambian con la pestaña (`self.set_saldo(...)` en Rust).
  - **Errores de encapsulamiento** (`en-errors`): el enunciado dice qué debería imprimir el programa y se elige su error: usa el atributo privado fuera de la clase (no compila), el setter no valida, el constructor guarda el valor sin el setter o el setter no guarda nada porque falta `this`; o ninguno. La solución muestra el programa corregido.
- **Atributos privados en el intérprete y en los lenguajes:** `private:` y `public:` en C++; `private int` y métodos `public` en Java, con la clase fuera de `Main` (dentro, `Main` podría usar sus atributos privados); `self.__saldo` en Python, con una nota sobre lo que hace Python (solo cambia el nombre, a `_Cuenta__saldo`) y `@property`; en Rust, la estructura y su `impl` dentro de un `mod`, con `pub` en la estructura, el constructor y los métodos, y `use cuenta::Cuenta;`. El intérprete detiene el programa si un atributo privado se usa fuera de su clase.
- La pestaña de C explica que C no tiene `private`; en el rastreo básico y normal muestra el equivalente con una estructura, una nota en el programa y los prototipos de las funciones (el constructor llama al setter, que se escribe después).
- Glosario: atributo privado, getter y setter; formulario: atributo privado, getter y setter que valida, usar el setter y Python.
- La verificación con compiladores reales ejecuta los programas de los tres tipos con g++, Java, Python y Rust (y gcc, el equivalente en C), y comprueba que un programa que usa el atributo privado fuera de la clase no compila en C++, Java y Rust y se detiene en Python; el programa corregido imprime lo que dice el intérprete.
- Pruebas del intérprete, de los listados en cada lenguaje y de los generadores (`prog2.test.ts`), y en el navegador (`programacion2.spec.ts`).

### Cambiado

- En Rust, los métodos se escriben en snake_case (`get_saldo`, `avanza_varias`), y el constructor escribe la estructura con sus valores aunque después llame a otros métodos.
- «Completar la línea» admite ejercicios sin versión en C: las opciones se escriben como en C++.
- El temario de Programación 2 describe la segunda parte de la Unidad 6.

## [0.68.0] — 2026-12-18

**Programación 2: Unidad 6, primera parte: clases y objetos.** Un tema y tres tipos nuevos (264 tipos en 67 temas): clases con constructor propio y métodos, `this` y `self`, y la diferencia entre una referencia al mismo objeto y otro objeto.

### Añadido

- **Tema nuevo: Clases y objetos** (`classes`), en C++, Java, Python y Rust, con los cuatro niveles en cada tipo y cuatro clases (una cuenta, un tanque, un contador circular y un rectángulo):
  - **Rastreo con objetos** (`cl-trace`): qué imprime el programa con un objeto, con dos, con una referencia al mismo objeto y otro creado con los datos de uno, y con métodos que reciben otro objeto, ciclos de llamadas y un constructor que corrige un valor no válido. Las trampas toman la referencia como otro objeto (o al revés), la refieren a otro objeto o usan el método con el error típico de la clase.
  - **Estado de los objetos** (`cl-state`): cómo quedan los atributos de cada objeto y a cuál se refiere cada referencia (`r → a`).
  - **Errores con objetos** (`cl-errors`): el enunciado dice qué debería imprimir el programa y se elige su error: falta `this` en el constructor (`saldo = saldo;`), el constructor no le da valor a un atributo, un método llamado con `null` (`nullptr`, `None`) o dos variables que son el mismo objeto cuando se querían dos; o ninguno. La solución muestra el programa corregido.
- **Clases en el intérprete y en los lenguajes:** constructores con cuerpo propio (valores fijos, validaciones con `if`), `this->` / `this.` solo donde un parámetro tapa al atributo (en Python, `self.` siempre), objetos creados con `Cuenta a(1, 50);`, `new Cuenta(1, 50)`, `Cuenta(1, 50)` y `Cuenta::new(1, 50)`, referencias (`Cuenta &r = a;`, `r = a`, `&mut a`) y variables sin objeto (`Cuenta *e = nullptr;`, `null`, `None`). El intérprete detiene el programa si se lee un atributo al que el constructor no le dio valor o si se usa una variable sin objeto.
- **La pestaña de C explica que C no tiene clases** y muestra el programa en C++; en el rastreo básico y normal muestra el equivalente con una estructura y funciones que reciben su dirección (`iniciarCuenta(&a, 1, 50)`). En Rust, la pestaña explica los programas que no se pueden escribir: un atributo sin valor, `null` o usar un objeto mientras una referencia `&mut` sigue en uso.
- La solución muestra la tabla de los objetos después de cada instrucción y la tabla de llamadas incluye al constructor.
- Glosario: constructor, `this` y `self`, referencia al mismo objeto y variable sin objeto; formulario: clase y objeto, constructor, `this` y `self`, crear y referirse.
- La verificación con compiladores reales ejecuta los programas de los tres tipos con g++, Java, Python y Rust (y gcc, el equivalente en C): la salida y los atributos de cada objeto al terminar coinciden con el intérprete; los programas con errores se compilan.
- Pruebas del intérprete, de los listados en cada lenguaje y de los generadores (`prog2.test.ts`), y en el navegador (`programacion2.spec.ts`): la nota de la pestaña de C, la trampa de la referencia, la tabla de objetos y el programa corregido.

### Cambiado

- El temario de Programación 2 describe la primera parte de la Unidad 6.

## [0.67.0] — 2026-12-18

**Programación 2: fin de la Unidad 5: escribir funciones con archivos.** Un tipo nuevo (261 tipos en 66 temas): la función abre los archivos por su nombre y se califica con casos de prueba que crean los archivos antes de llamarla y revisan, renglón por renglón, lo que deja en los que escribe.

### Añadido

- **Escribir funciones con archivos** (`fa-write`, en el tema de archivos de texto), en C, C++, Java y Python: sumar los números de `datos.txt`, contar los mayores que `k` y el máximo con negativos (básico y normal); copiar a `salida.txt` los mayores que `k`, escribir una tabla de cuadrados y los nombres de los aprobados (intermedio); el total de cada registro, agregar al final de `resumen.txt` con `"a"` sin borrar lo anterior y repartir en `pares.txt` e `impares.txt` (difícil). Entre los casos hay un archivo vacío y, donde importa, un archivo de salida que ya tenía algo.
- **Casos de prueba con archivos:** cada caso dice qué archivos existen al empezar. En la solución, el `main` crea los archivos de cada ejemplo, llama a la función y después imprime cada archivo escrito bajo `--- salida.txt ---`; la tabla de las pruebas tiene una columna por archivo de entrada.
- **Los lectores de código entienden los archivos.** En C: `FILE *`, `fopen`, `fscanf` (todo el renglón o un valor a la vez), `fprintf`, `fclose` y `char nombre[20]`. En C++: `ifstream`/`ofstream` (con `ios::app`), `>>`, `<<`, `endl` y `string`. En Java: `Scanner` con `hasNextInt`/`hasNext` y `nextInt`/`next`, `PrintWriter` (sobre `FileWriter`, con `true` para agregar, o con el nombre del archivo), `throws IOException` e `import`. En Python: `open` o `with` (también con dos archivos), `for linea in archivo` con `int(linea)`, `map(int, linea.split())` o `campos = linea.split()`, `int(archivo.readline())`, `write` y `print(..., file=...)`.
- **Mensajes para archivos:** el caso que falla con el contenido de sus archivos y si falló el valor devuelto o un archivo (con el contenido esperado y el que quedó); también si la función no crea un archivo, no lo cierra, sigue leyendo después del final, escribe en uno abierto para leer o imprime en la pantalla lo que debía ir al archivo. Si solo fallan los saltos de línea (todo en un renglón), la respuesta es parcial. Con `open` dentro de una expresión, `sum` o `readlines` en Python, el mensaje dice cómo escribirlo.
- En Rust se muestra la solución completa, pero la función no se califica (el editor todavía no lee `BufReader` y sus `Result`); la pestaña lo explica.
- La verificación con compiladores reales ejecuta los programas de prueba de `fa-write` en los cinco lenguajes, cada uno en su propia carpeta.
- Pruebas de los lectores con archivos, de la calificación (soluciones aceptadas, errores típicos rechazados con su mensaje) y en el navegador (`programacion2.spec.ts`).

### Cambiado

- En el intérprete, una cadena declarada dentro de un ciclo (`String nombre = ent.next();`) se vuelve a crear en cada vuelta; antes la segunda vuelta la daba por declarada dos veces.
- El temario de Programación 2 cierra la Unidad 5 con la escritura de funciones con archivos.

## [0.66.0] — 2026-12-17

**Programación 2: Unidad 5, segunda parte: registros con nombres y archivos binarios.** Un tema y cuatro tipos nuevos (260 tipos en 66 temas). En el rastreo, cada archivo binario es una tabla con sus registros, sus bytes y la posición de quien lo lee.

### Añadido

- **Registros con nombres** (`fa-names`, en el tema de archivos de texto): renglones con un nombre y calificaciones. Imprimir los nombres que cumplen una condición (la trampa es el límite `>=`), buscar un nombre que se repite sin confundirlo con otro que empieza igual (Ana y Anabel), quién tiene la mayor o la menor calificación con un empate (las trampas: `>=` se queda con el segundo; copiar el nombre en cada vuelta) y escribir en `promedios.txt` el promedio entero de cada alumno.
- **Cadenas modificables en el intérprete y en los cinco lenguajes:** leerlas de un archivo, copiarlas y compararlas. En C, `char nombre[20]` con `strcpy` y `strcmp(...) == 0`; en C++, `string`; en Java, `String` con `next()` y `.equals`; en Python, `linea.split()`; en Rust, `String`.
- **Tema nuevo: Archivos binarios** (`binfiles`, solo C y C++), con los cuatro niveles en cada tipo:
  - **Leer y escribir estructuras** (`fb-trace`): escribir un arreglo de estructuras con `fwrite` y leerlo hasta que `fread` falla, leer registros sueltos con `fseek(f, k * sizeof(...), SEEK_SET)`, modificar un registro en su lugar con `"r+b"` (leerlo, cambiarlo, regresar y escribirlo) y el ciclo `while (!feof(f))`, que usa dos veces el último registro. Las trampas: la salida con `feof`, contar los registros desde 1, no escribir el registro, escribir sin regresar (reemplaza el siguiente) y creer que `fread` deja la estructura en ceros cuando falla.
  - **Tamaños y posiciones** (`fb-pos`): `sizeof` y `ftell` después de cada `fwrite`, cuántos registros tiene un archivo con `fseek` al final, `SEEK_SET` contra `SEEK_CUR` y un `fseek` que no es múltiplo del tamaño y lee a la mitad de un registro. Las trampas confunden bytes con registros o con campos.
  - **Errores con archivos binarios** (`fb-errors`): el enunciado dice qué debería hacer el programa (modificar un registro, agregar uno o las dos cosas) y se elige su error: `fseek` en bytes y no en registros (falta `sizeof`), escribir sin regresar, abrir con `"wb"` un archivo que debía conservar, `while (!feof(f))`, o ninguno.
- **Archivos binarios en el intérprete:** cada campo es un `int` de 4 bytes y la estructura no tiene relleno (`sizeof` es 4 por campo, como en gcc y g++). En C, `fopen` con `"rb"`, `"wb"`, `"ab"` o `"r+b"`, `fwrite`, `fread`, `fseek`, `ftell` y `feof`; en C++, `ifstream`, `ofstream` y `fstream` con `ios::binary`, `read`, `write`, `seekg`/`seekp` y `tellg`/`tellp`. El intérprete detiene el programa si `fseek` sale del archivo, si pasa de leer a escribir con `"r+b"` sin un `fseek` en medio, si lee un registro incompleto, si usa `ftell` en un archivo abierto para agregar o si lee como texto un archivo binario.
- **Sin versión en Java:** Java, Python y Rust no guardan una estructura tal como está en la memoria. La pestaña lo explica y muestra el programa en C, también en el rastreo, en la versión impresa y en el modo sin interfaz.
- **Vista de los archivos binarios:** una tabla con un renglón por registro (sus bytes y el valor de cada campo), quién lo tiene abierto y para qué (lee, escribe, agrega, modifica), la posición de quien lee o modifica (en amarillo si está a la mitad de un registro), los registros que esperan en el búfer y lo que cambió en verde. Cada paso del rastreo dice qué hizo `fwrite`, `fread` o `fseek` y en qué posición quedó.
- La verificación con compiladores reales escribe los archivos binarios del enunciado y compara los bytes que quedan, con gcc y g++ (con AddressSanitizer). Los programas sin versión en Java no se compilan con javac. Los errores de `fb-errors` se comprueban como salidas.
- Glosario del tema (archivo binario, `sizeof`, `fseek` y `ftell`), resumen del tema y pruebas del intérprete, de los listados y de la vista, y en el navegador (`programacion2.spec.ts`).

### Cambiado

- En C, `ftell` se imprime con `%ld` y `sizeof` con `%zu`. Una expresión impresa que los contiene se rechaza: primero se guarda en un `int`.
- En el rastreo, una variable declarada sin valor dice «todavía sin valor» en lugar de `= ?`.
- El temario de Programación 2 deja para 0.67.0 la escritura de funciones que leen y escriben archivos, calificada con casos de prueba (los cinco lectores todavía no entienden los archivos).

### Corregido

- En «Errores con archivos» (`fa-errors`), cuando el programa se detiene a propósito (un archivo que no existe, leer de más), la solución dice además con qué error se detiene; antes tenía un solo paso.
- En el diagrama de flujo, el paso del rastreo de una cadena declarada sin valor cae en el símbolo de Inicio (o en el de la función).

## [0.65.0] — 2026-12-17

**Programación 2: Unidad 5, archivos de texto.** Un tema y tres tipos nuevos (256 tipos en 65 temas), con cada archivo visible en el rastreo paso a paso: sus renglones, el que sigue al leer, lo que espera en el búfer y quién lo tiene abierto.

### Añadido

- **Unidad 5. Archivos de texto** (primera parte), con los cuatro niveles en cada tipo:
  - **Leer archivos de texto** (`fa-trace`): qué imprime un programa que lee `datos.txt` (el enunciado muestra los archivos): un primer renglón que dice cuántos números siguen, leer hasta el final del archivo, registros de dos o tres números por renglón y escribir `salida.txt`, cerrarlo y volver a leerlo. Las trampas: sumar también el renglón de la cantidad, cambiar `>` por `>=`, abrir con `"a"` en lugar de `"w"` y leer antes de cerrar (la lectura no ve nada).
  - **Escribir archivos de texto** (`fa-file`): qué contiene `salida.txt` al terminar: un ciclo que escribe un renglón por vuelta (la trampa es olvidar el salto de línea), abrir con `"w"` o con `"a"` un archivo que ya tenía algo, copiar solo algunos registros de otro archivo y varias aperturas seguidas con `"w"` y `"a"`. La respuesta se escribe renglón por renglón, como en la salida de un programa.
  - **Errores con archivos** (`fa-errors`): el enunciado dice qué debería hacer el programa y se elige su error: abrir para leer un archivo que no existe, leer más renglones de los que tiene, leer lo escrito antes de cerrar el archivo (sigue en el búfer), abrir con `"w"` uno que debía conservar, o ninguno; también con una función que suma el archivo después de escribirlo y de agregarle más.
- **Archivos en el intérprete y en los cinco lenguajes:** abrir con `"r"`, `"w"` o `"a"`, escribir, leer un renglón, leer hasta el final y cerrar. En C, `fopen`, `fprintf`, `fscanf` y `fclose`; en C++, `ifstream` y `ofstream`; en Java, `Scanner` y `PrintWriter` (con `throws IOException`); en Python, `open`, `for linea in archivo` y `print(..., file=...)`; en Rust, `BufReader` y `BufWriter` con `drop` para cerrar. Lo escrito llega al disco al cerrar el archivo, igual que en los cinco lenguajes con archivos pequeños. El intérprete detiene el programa si abre para leer un archivo que no existe, lee después del final, escribe en uno abierto para leer o termina sin cerrar un archivo.
- **Vista de los archivos:** cada archivo como una hoja con sus renglones numerados; en el rastreo, quién lo tiene abierto y para qué (lee, escribe, agrega), una flecha en el renglón que sigue al leer (lo ya leído, atenuado), el fin del archivo, lo que espera en el búfer (con «vacío en el disco» mientras no se cierra) y lo que cambió en verde. En el enunciado y en el modo sin interfaz, los archivos al empezar; en el modo sin interfaz, también los archivos al terminar el rastreo.
- La verificación con compiladores reales crea los archivos del enunciado en una carpeta por programa y compara los archivos que quedan con los del intérprete (en Java, cada programa con archivos en su propia máquina virtual); los programas de `fa-errors` que se detienen a propósito solo se compilan.
- Las pruebas de flujo (`test:flow`) y de la vista (`test:visual`) ahora corren en la integración continua.
- Glosario del tema (modo de apertura, búfer, fin del archivo), resumen del tema, pruebas del intérprete con archivos, del rastreo y de las vistas, y en el navegador (`programacion2.spec.ts`).

### Cambiado

- El README lista todos los temas de Programación 2 (faltaban los de recursión y árboles).
- El temario de Programación 2 deja para 0.66.0 los archivos binarios (C y C++), los registros con nombres y la escritura de funciones con archivos.

## [0.64.0] — 2026-12-17

**Programación 2: Unidad 4, árboles binarios y de búsqueda.** Dos temas y seis tipos nuevos (253 tipos en 64 temas), con el árbol dibujado paso a paso.

### Añadido

- **Unidad 4. Árboles binarios y de búsqueda**, con los cuatro niveles en cada tipo:
  - **Árboles binarios**:
    - **Rastrear recorridos de árboles** (`bt-trace`): qué imprime un programa que arma un árbol con inserciones y lo recorre con funciones recursivas, con el árbol dibujado y la tabla de llamadas: preorden, inorden y posorden; contar, sumar, la altura, las hojas y los mayores que un valor; la profundidad de cada nodo, de mayor a menor, solo las hojas y los hijos de cada nodo; por niveles, la suma de cada camino y el espejo. Las trampas salen de confundir los recorridos, contar aristas en vez de nodos o contar de más.
    - **Completar la función del árbol** (`bt-line`): la línea que falta en una función recursiva para que el programa imprima una salida dada, con las opciones en el lenguaje de la pestaña; cada opción incorrecta da otra salida, no termina o usa un campo de `NULL`.
    - **Escribir funciones con árboles** (`bt-write`): calificadas con casos de prueba (árbol vacío, una hoja, árboles torcidos): contar, sumar, las hojas y los mayores que un valor; la altura, la suma de las hojas, los nodos de un nivel y los que tienen un solo hijo; si dos árboles son iguales, el espejo, el camino de mayor suma y quitar las hojas.
  - **Árboles binarios de búsqueda**:
    - **Insertar, buscar y eliminar** (`bs-trace`): el árbol después de cada operación; insertar con la tabla del camino de cada dato, buscar imprimiendo el camino, los repetidos que no se insertan y eliminar una hoja, un nodo con un hijo y uno con dos hijos (por su sucesor; la trampa explica la salida del predecesor).
    - **Completar la función del árbol de búsqueda** (`bs-line`): buscar, insertar, el mínimo y el máximo, imprimir y contar un rango y los casos de eliminar.
    - **Escribir funciones de árboles de búsqueda** (`bs-write`): buscar, el mínimo y el máximo; insertar, contar en un rango y el nivel de un dato; eliminar, quitar el mínimo y el k-ésimo menor.
- **El árbol en el diagrama de la memoria:** un nodo con dos enlaces se dibuja como árbol, cada nodo en la columna de su lugar en inorden (un árbol de búsqueda queda ordenado de izquierda a derecha). En el rastreo paso a paso cambia con cada inserción o eliminación y, en un recorrido, marca el nodo de la llamada actual, con línea punteada los nodos de las llamadas que esperan su resultado y con un número el orden en que se visitan.
- **Árboles en una línea:** `5(3, 8(7, -))` en la tabla de llamadas, en los casos de prueba y en los mensajes de la calificación; en C y C++ quitar nodos sin liberarlos se marca como fuga con el caso que la produce.
- Rust en los árboles: el árbol prestado como `&Option<Box<Nodo>>` y el que se regresa por valor, rearmado con `nodo.izq.take()` y `Some(nodo)`; los programas que copian un enlace en otro apuntador o comparan apuntadores explican por qué no tienen Rust.
- Glosario de los dos temas y pruebas de los árboles (dibujo, texto, orden de visita, opciones distintas, fugas) y en el navegador (`programacion2.spec.ts`).

### Cambiado

- Al regresar un apuntador (el nodo nuevo, la lista o el árbol que queda), el rastreo lo señala como «devuelve» en lugar de marcarlo como fuga mientras todavía no está enganchado.
- En «completar la línea», una opción que empieza con `} else if` muestra solo la condición.
- Los motivos por los que un programa no tiene Rust ya no hablan solo de listas.

## [0.63.0] — 2026-12-17

**Herramientas visuales para entender los algoritmos.** El rastreo paso a paso de los programas ahora muestra, junto al código, el diagrama de flujo de la función que se ejecuta y el árbol de llamadas, sincronizados con cada instrucción.

### Añadido

- **Diagrama de flujo junto al código** en el rastreo paso a paso de todos los ejercicios de Programación 1 y 2 que leen un programa:
  - Un diagrama por función: main, cada función y cada método. Cada símbolo dice la línea del lenguaje elegido (C, C++, Java, Python o Rust), así que el diagrama y el código dicen lo mismo, y cambia al cambiar de lenguaje.
  - Ciclos con su flecha de regreso: rombo para `while`, hexágono con el encabezado completo de un `for` y do-while con la condición al final (en Python y Rust se escribe con la condición para salir, y el rombo lo dice así).
  - Llamadas a funciones del programa como proceso predefinido, `return` como óvalo donde el camino termina, y `break` y `continue` con su flecha a la salida o al regreso del ciclo; `switch` con un renglón por caso.
  - En cada paso se resalta el símbolo que se ejecuta (y el anterior, más tenue) y la rama que toma la condición (Sí o No, «vuelta» o «fin»). Al entrar a otra función, el diagrama cambia a esa función; los botones con el nombre de cada función permiten ver cualquier otra.
- **Árbol de llamadas** cuando el programa hace varias llamadas (recursión, divide y vencerás, vuelta atrás, funciones que se llaman entre sí): las llamadas aparecen al hacerse, la actual se resalta, las que esperan un resultado van marcadas, lo que devuelve cada una aparece junto a su flecha al regresar y las que terminaron quedan en gris. Con recursión, el rastreo empieza mostrando el árbol. Los arreglos largos de las etiquetas se abrevian y el árbol se ajusta al ancho.
- **Vista lado a lado o en pestañas:** por omisión el código y el diagrama van lado a lado (uno debajo del otro en el celular) y abajo la memoria y la salida; con «Pestañas», el código, el diagrama de flujo y el árbol se ven uno a la vez junto a la memoria. La elección se guarda en el navegador.
- Accesibilidad: el diagrama tiene como nombre su descripción en texto, el árbol enumera las llamadas hechas; las pestañas siguen el patrón de WAI-ARIA y las flechas no mueven el rastreo dentro de ellas ni en los diagramas desplazables.
- Pruebas: `npm run test:visual` (diagramas en cada lenguaje para todos los programas rastreados, cada paso cae en un símbolo, árbol consistente) y, en el navegador, el resaltado sincronizado, el árbol, las pestañas con teclado y la vista apilada en el celular (`rastreo-paso-a-paso.spec.ts`).

### Cambiado

- Los diagramas de flujo dibujan ciclos, llamadas, return, break y continue (antes, solo los de Introducción a la programación, sin ciclos); los de Introducción no cambian.
- La descripción en texto de un do-while con la condición para salir dice que Sí termina el ciclo.

## [0.62.0] — 2026-12-16

**Programación 2: Unidad 3, recursión.** Dos temas y seis tipos nuevos: 247 tipos en 62 temas.

### Añadido

- **Unidad 3. Recursión**, con los cuatro niveles en cada tipo:
  - **Recursión en listas**:
    - **Rastrear recursión en listas** (`rl-trace`): qué imprime un programa con una función recursiva sobre una lista enlazada, con la tabla de llamadas (la lista que recibe y lo que regresa cada una) y, si la función cambia los nodos, la memoria al final: suma, longitud y contar; imprimir antes o después de la llamada; eliminar todas las apariciones, insertar en orden y quitar el último, que regresan la lista nueva; en Difícil, invertir, mezclar dos listas ordenadas, duplicar cada nodo e imprimir y devolver a la vez. Las trampas salen de imprimir en el otro momento, contar de más y olvidar enganchar lo que regresa la llamada.
    - **Completar la recursión** (`rl-line`): la línea que falta (caso base, paso recursivo o el enganche `cab->sig = f(cab->sig)`) para que el programa imprima una salida dada, con las opciones en el lenguaje de la pestaña; la solución ejecuta cada opción y dice qué hace: otra salida, no llega al caso base o usa un campo de `NULL`.
    - **Escribir recursión en listas** (`rl-write`): funciones recursivas sin ciclos, calificadas con casos de prueba (vacía, un nodo, varios): longitud, suma, contar y buscar; el máximo y el último (caso base de un nodo), sumar a todos y comparar dos listas; eliminar todas las apariciones, insertar en orden, quitar el último e insertar al final, que regresan la nueva cabeza. Una solución con ciclos pasa las pruebas pero se marca como no recursiva.
  - **Divide y vencerás y vuelta atrás**:
    - **Rastrear divide y vencerás** (`dv-trace`): búsqueda binaria recursiva que imprime `lo`, `mid` y `hi`, el máximo y la suma por mitades, potencia rápida, mergesort (cada tramo después de mezclarlo) y quicksort con el último como pivote (el arreglo después de cada partición), con la tabla de llamadas.
    - **Rastrear vuelta atrás** (`dv-back`): todas las cadenas de n dígitos, todos los subconjuntos, los subconjuntos con una suma dada (con poda y cuántos son), permutaciones con un arreglo de usados y combinaciones con poda. La trampa es el orden que sale al probar las opciones al revés.
    - **Escribir divide y vencerás** (`dv-write`): búsqueda binaria, máximo y suma por mitades; potencia rápida, contar por mitades y la primera aparición; contar subconjuntos con una suma, caminos en una cuadrícula y si existe un subconjunto con una suma.
- Rust en la recursión sobre listas: la lista prestada se desenvuelve con `let Some(nodo) = cab else { … }` y el resto se presta como `&nodo.sig` (o `&mut`); la que se regresa se recibe por valor, se toma el resto con `nodo.sig.take()`, se libera con `drop` y se regresa con `Some(nodo)`. Los programas que reenlazan nodos ya existentes (invertir, mezclar, duplicar) no tienen versión en Rust y la pestaña explica por qué; los de arreglos sí.
- Glosario (recursión sobre una lista, caso base, antes y después de la llamada, enganchar lo que regresa, divide y vencerás, búsqueda binaria, mergesort, quicksort, vuelta atrás, poda) y formulario de los dos temas.
- Pruebas de los seis tipos en `npm run test:prog2` (programas en C convertidos a los cinco lenguajes, patrones de Rust, tabla de llamadas con listas, opciones de completar la línea, soluciones con ciclo, mergesort ordenado y número de cadenas) y en el navegador (`programacion2.spec.ts`).

### Cambiado

- Los programas de Programación 2 pueden escribirse como texto en C y convertirse a los cinco lenguajes; la tabla de llamadas muestra las listas que regresan las funciones (`5 → 3 → NULL`) en lugar de «→ nodo».
- «Completar la línea» es común a las unidades 2 y 3.

## [0.61.0] — 2026-12-16

**Programación 2: Unidad 2, pilas y colas.** Dos temas y seis tipos nuevos: 241 tipos en 60 temas.

### Añadido

- **Unidad 2. Pilas y colas**, con los cuatro niveles en cada tipo:
  - **Pilas y colas**:
    - **Rastrear pilas y colas** (`sq-trace`): qué imprime un programa que usa una pila o una cola con arreglo (`tope`, `frente` y `fin`) o con lista enlazada (con el diagrama de la memoria). En Difícil, una cola circular de 4 casillas que da la vuelta, convertir a binario u octal con una pila y pasar los datos de una pila a otra. Las trampas son la salida con la otra disciplina (LIFO o FIFO), los índices sin el `%` y los residuos en el orden en que se calculan.
    - **Completar la línea** (`sq-line`): la instrucción que falta en `push`, `pop`, `encolar` o `desencolar` para que el programa imprima una salida dada. Las opciones se escriben en el lenguaje de la pestaña (`p.sig` en Java y Python, `nullptr` y `new Nodo{…}` en C++, `as usize` en Rust); la solución ejecuta cada opción y dice qué hace: otra salida, no termina, usa un campo de `NULL` o se sale del arreglo.
    - **Escribir funciones de pilas y colas** (`sq-write`): con lista enlazada, calificadas con casos de prueba (vacía, un dato, varios): push, cima, está vacía y tamaño; pop, encolar y fondo; vaciar, sacar hasta un dato y encolar sin repetir.
  - **Aplicaciones de pilas y colas** (sin programa: la solución muestra la pila o la cola en cada paso):
    - **Símbolos balanceados** (`sa-balance`): si los paréntesis, corchetes y llaves están balanceados o cuál es el primer error (un cierre con la pila vacía, un cierre que no corresponde con la cima, aperturas sin cerrar); en Difícil, dentro de una expresión con letras y operadores.
    - **Notación posfija** (`sa-postfix`): evaluar con una pila (la trampa son los operandos al revés) y pasar de infija a posfija con la pila de operadores, sin y con paréntesis; las opciones equivocadas salen de ignorar la precedencia o los paréntesis.
    - **Simulación de una fila** (`sa-queue`): un cajero que atiende en orden de llegada, con esperas y tiempos libres, y la planificación por turnos (round robin) con un quantum, con llegadas durante la simulación. Trampas: el minuto en que empieza, olvidar los tiempos libres, atender sin turnos y formar al que vuelve antes que a los que acaban de llegar.
- Glosario (pila y cola, cola circular, pilas escritas con flechas, símbolos balanceados, notación posfija, round robin) y formulario de los dos temas.
- Pruebas de los seis tipos en `npm run test:prog2` (simulación, operaciones al azar, opciones de completar la línea en cada lenguaje, balanceo, posfija y filas) y en el navegador (`programacion2.spec.ts`).

### Cambiado

- La verificación de los programas (`npm run verify:programs`) llena el hueco de C++ y Java con la opción escrita en ese lenguaje, y omite los ejercicios sin programa.

## [0.60.2] — 2026-12-16

**Descripciones generales.** Los textos escritos a mano ya no enumeran materias, lenguajes ni cifras, para que no haya que cambiarlos al crecer el proyecto; lo concreto se genera a partir del registro.

### Cambiado

- Título, descripción, Open Graph, Twitter y pantalla de carga de `index.html`, descripción del manifiesto y de `package.json`, y título de la página de inicio: Math Lab como plataforma para practicar «matemáticas, programación, música y más».
- JSON-LD: descripción general con la lista de materias y palabras clave generadas a partir del registro.
- Páginas de ejercicios resueltos: la descripción del índice enumera las materias a partir del registro y el título es general.
- Instrucciones del servidor MCP: la lista de materias se genera a partir del registro; la ayuda de la CLI remite a `math-lab types`.
- README: la tabla de materias ya no lleva cifras ni temas futuros, y remite al catálogo generado.

### Documentación

- `docs/despliegue.md`: sección «Textos para buscadores», con qué textos son generales (y dónde están) y cuáles se generan.

## [0.60.1] — 2026-12-16

**Descripción y metadatos para buscadores.** Los textos que leen los buscadores y las vistas previas al compartir ahora presentan Math Lab como lo que es: práctica de matemáticas, programación en cinco lenguajes y teoría musical, no solo álgebra.

### Cambiado

- Título, descripción, Open Graph y Twitter de `index.html` reescritos para cubrir las siete materias; texto de presentación de la carga inicial y título de la página de inicio («Math Lab · Matemáticas, programación y teoría musical»).
- Imagen de vista previa (`public/og-image.jpg`, generada con `scripts/og-image.mjs`): ejemplos de cálculo, listas enlazadas, teoría musical y geometría en lugar de solo álgebra, con su texto alternativo.
- Datos estructurados (JSON-LD): descripción generada a partir de las materias, con `keywords`, `audience` y `featureList`; se quita la mención «Geometría analítica, próximamente», que ya no era cierta.
- Páginas de ejercicios resueltos: introducción real de Geometría analítica y descripción del índice con todas las materias.
- Descripción del manifiesto de la aplicación web, descripción y palabras clave de `package.json`, ayuda de la CLI e instrucciones del servidor MCP con todas las materias.
- README: presentación breve con una tabla de materias (temas, tipos y contenido) y a quién va dirigida, en lugar del párrafo único.

## [0.60.0] — 2026-12-14

**Programación 2: Unidad 1, memoria dinámica y listas enlazadas.** Materia nueva, la séptima: 235 tipos en 58 temas.

### Añadido

- **Programación 2**, con su página, su lugar en el inicio, en la barra superior y en el panel lateral, y su [temario](docs/temario-programacion2.md) de ocho unidades (una por versión). Cada programa está en C, C++, Java y Python y, cuando el código es idiomático, en Rust con `Option<Box<Nodo>>`; si no, la pestaña de Rust explica por qué (por ejemplo, dos apuntadores al mismo nodo).
- **Unidad 1. Memoria dinámica y listas enlazadas**, con los cuatro niveles en cada tipo:
  - **Memoria dinámica**:
    - **Nodos y apuntadores** (`dm-trace`): qué imprime un programa que crea nodos (`crearNodo` con `malloc` en C, `new` en C++ y Java, `Nodo(…)` en Python) y los usa con apuntadores: dos apuntadores al mismo nodo, nodos enlazados con `sig` y funciones que reciben o regresan un apuntador.
    - **Estado de la memoria** (`dm-state`): elegir cómo queda la memoria (a qué nodos llega cada apuntador y qué nodos ya no tienen ninguno) después de unas instrucciones. Las opciones equivocadas salen de errores típicos, como olvidar que el nodo viejo sigue en memoria al reasignar su único apuntador.
    - **Errores de memoria** (`dm-errors`): ninguno, usar un nodo ya liberado, liberarlo dos veces, una fuga o leer un campo con `NULL`, en programas con uno o dos apuntadores, al quitar el primero de una lista o liberarla y en ciclos y funciones.
  - **Listas enlazadas**:
    - **Recorrer una lista** (`ll-trace`): construirla insertando al inicio (el orden se invierte, y esa es la trampa) y recorrerla hasta `NULL`: imprimir, sumar, contar, funciones que la leen o cambian cada nodo, comparar cada nodo con el siguiente, buscar la posición de un dato e insertar después de la cabeza.
    - **Operaciones con listas** (`ll-ops`): cómo queda la lista después de insertar al inicio, al final y en orden, eliminar el primero o un valor e invertir. Cada función regresa la nueva cabeza (`cab = f(cab, x)`), y cada trampa es la salida de un error típico, con su explicación.
    - **Escribir funciones con listas** (`ll-write`): longitud, suma, contar, contiene, máximo, último, posición, sumar a todos, insertar al inicio, al final y en orden, eliminar el primero, un valor o todas sus apariciones, e invertir, en C, C++, Java o Python. Se califican con casos de prueba que incluyen la lista vacía, la de un nodo y el valor al inicio o al final; en C, `crearNodo` ya viene escrita.
- **Diagrama de la memoria**: en la solución y en el rastreo paso a paso, el montón se dibuja como cajas (los nodos, con su dato y la casilla del enlace) y flechas (los enlaces y los apuntadores). La lista queda en una fila, las fugas aparecen en rojo y punteadas, los apuntadores colgantes y los que valen `NULL` se listan debajo, y lo que cambió en el paso se marca en verde. Tiene una versión en texto para lectores de pantalla y para el modo sin interfaz.
- El intérprete ejecuta programas con nodos: crear, leer y cambiar campos, comparar con `NULL` y liberar (`free` en C, `delete` en C++). Detiene el programa con el error al usar un nodo liberado, liberarlo dos veces o leer un campo con `NULL`, y lleva la cuenta de los nodos que ya nada alcanza. Los analizadores de C, C++, Java y Python leen funciones con parámetros y resultados de tipo nodo.
- Glosario (memoria dinámica, liberar, `NULL`, el campo con `->`, fuga, nodo, recorrido, la nueva cabeza, listas escritas con flechas), formulario de los dos temas, la herramienta **Operaciones en una lista enlazada** en la calculadora (cómo queda la lista, cuántos nodos se crean y se liberan y cuántos enlaces se recorren) y el simulacro de examen de Programación 2.
- Pruebas: `npm run test:prog2` (intérprete con nodos, listados, diagrama y los seis generadores; también en la integración continua) y pruebas en el navegador de la materia (`programacion2.spec.ts`).

### Cambiado

- La verificación de los programas (`npm run verify:programs`) compila los de Programación 2 en C y C++ con AddressSanitizer: deben terminar sin errores de memoria y sin fugas, salvo en «Estado de la memoria», donde la fuga es parte de la respuesta. Con `NO_RS=1` se omite Rust en una máquina sin `rustc`.
- Con siete materias, la barra superior es más compacta entre 1261 y 1440 px de ancho y, en pantallas más angostas, las materias pasan al panel lateral, como antes por debajo de 1100 px.
- El texto de las opciones de respuesta va en un solo bloque, así que las opciones con varias partes de código pasan de renglón como texto normal en lugar de partirse en columnas.

## [0.59.0] — 2026-12-14

**Introducción a la programación: Unidad 5, del pseudocódigo al lenguaje.** Con ella queda completa la materia.

### Añadido

- **Unidad 5. Del pseudocódigo al lenguaje**, con los cuatro niveles en cada tipo. Desde aquí el alumno trabaja en el lenguaje que elige (C, C++, Java, Python o Rust): las opciones, las explicaciones y la plantilla del editor cambian con la pestaña.
  - **Del pseudocódigo al lenguaje**:
    - **La línea equivalente** (`it-line`): al programa le falta la línea que traduce una instrucción del pseudocódigo (`Escribir`, `Leer`, asignación; `trunc`, `MOD` y escrituras de varias partes; la condición de un `Si` o un `Mientras`; en Difícil, el encabezado de un `Para` con paso o hacia abajo). La opción correcta tiene la misma letra en todos los lenguajes. Las equivocadas son líneas que hacen otra cosa, comprobadas al ejecutarlas con datos de prueba, o errores de escritura propios de cada lenguaje.
    - **Errores típicos** (`it-errors`): en cada lenguaje, una línea del programa tiene un error típico de ese lenguaje: `=` en lugar de `==`, el `;` o los dos puntos que faltan, la sangría en Python, `/` en Python, `scanf` sin `&`, `MOD`, `<>` o `<-` del pseudocódigo, `range` o `a..b` sin el límite, mayúsculas. La solución da la línea corregida y el programa corregido en pseudocódigo y en cada lenguaje.
    - **Traducir a código** (`it-write`): se traduce una función en pseudocódigo. La plantilla trae la firma y lo ya traducido, y lo que falta va como comentarios con las líneas del pseudocódigo. Se califica con casos de prueba.
  - **Primeros programas** (`ip-seq`, `ip-dec`, `ip-loop`): escribir funciones cortas con una fórmula, con decisiones y con ciclos, calificadas con casos de prueba. En Básico y Normal la plantilla trae los pasos como comentarios; en Intermedio, una pista; en Difícil, solo la firma.
- Glosario (traducir una instrucción, errores típicos, sangría en Python, salto de línea en una cadena, caso de prueba y plantilla guiada) y formulario de los temas nuevos; la calculadora y el simulacro de examen los incluyen.

### Cambiado

- Los pasos de la solución con una versión distinta por lenguaje (`byLang`) admiten también C++ y Java, y el modo sin interfaz nombra cada lenguaje («C++», «Python») en las opciones y en los pasos de la solución, en lugar de su clave (`cpp`, `py`).

## [0.58.0] — 2026-12-12

**Introducción a la programación: Unidad 4, ciclos y subprocesos.**

### Añadido

- **Unidad 4. Ciclos y subprocesos**, con los cuatro niveles en cada tipo; cada algoritmo, en pseudocódigo y en C, C++, Java, Python y Rust:
  - **Estructuras de repetición**:
    - **¿Cuántas vueltas da?** (`ir-count`): `Para` de uno en uno y `Mientras` con `<` o `<=`; `Con Paso` hacia arriba y hacia abajo; contadores que se multiplican o se dividen, `Repetir` que da al menos una vuelta y dos variables que se acercan; en Difícil, cuántos asteriscos escriben dos ciclos anidados (rectángulo y triángulos). La solución rastrea el ciclo en una tabla, y las respuestas típicas equivocadas (una vuelta de más o de menos, olvidar el paso, sumar en lugar de multiplicar los ciclos anidados) tienen su explicación.
    - **Prueba de escritorio de un ciclo** (`ir-trace`): qué escribe un algoritmo con un ciclo con los datos dados (cuenta regresiva, tablas, centinela con `Repetir`, paso, cifras de un número, el mayor, Fibonacci, Euclides, Collatz, triángulo de números, divisores). La solución es la tabla de rastreo vuelta por vuelta, con lo que escribe cada vuelta; en `Repetir` la tabla muestra la condición de `Hasta Que`.
    - **Contadores y acumuladores** (`ir-acc`): completar la actualización de un contador o un acumulador, su valor inicial (0 para sumar, 1 para multiplicar, el primer dato para el mayor o el menor), la condición de un `Mientras` o de un `Hasta Que` y el límite de un `Para`. Cada opción equivocada se ejecuta con datos de prueba y se muestra lo que escribiría (o que el ciclo nunca termina).
  - **Subprocesos**:
    - **Qué escribe** (`is-call`): algoritmos que llaman a funciones (`Funcion`) y subprocesos (`SubProceso`): fórmulas, funciones con `Si` o con ciclos, llamadas dentro de un ciclo, llamadas anidadas y parámetros que se modifican. La solución es la tabla de llamadas con lo que recibe y regresa cada una; los argumentos al revés y creer que el subproceso cambia la variable original tienen su explicación.
    - **Parámetros y argumentos** (`is-params`): qué valor recibe un parámetro (el argumento se calcula primero), que los argumentos se asignan por posición y no por nombre, el paso por valor y, en Difícil, cuál llamada está bien escrita (número de argumentos, un `SubProceso` no regresa valor, no se le asigna a una llamada).
    - **Completar el subproceso** (`is-write`): la fórmula que regresa una función, la llamada con sus argumentos en orden, el límite o el valor inicial del ciclo dentro de la función y la condición de un `Si`, refutando cada opción equivocada con datos de prueba.
- Glosario (`Mientras`, `Repetir`, `Para`, contador y acumulador, prueba de escritorio, `Funcion`, `SubProceso`, parámetros y argumentos, paso por valor) y formulario de los temas nuevos; la calculadora y el simulacro de examen los incluyen.

## [0.57.0] — 2026-12-12

**Introducción a la programación: Unidad 3, diagramas de flujo y decisiones.**

### Añadido

- **Diagramas de flujo**, dibujados del mismo árbol que el pseudocódigo y los cinco lenguajes (óvalo, paralelogramo, rectángulo y rombo; un `Segun` es un rombo con una salida por caso). Las cadenas `Si … SiNo Si …` y los casos de un `Segun` se dibujan como una lista vertical, y los textos largos se parten en renglones, para que el diagrama quepa en un celular. El modo sin interfaz los da como texto (`flow`) y los lectores de pantalla los leen en la descripción del dibujo.
- **Unidad 3. Diagramas de flujo y decisiones**, con los cuatro niveles en cada tipo:
  - **Diagramas de flujo**:
    - **Símbolos del diagrama de flujo** (`fc-symbols`): qué indica cada símbolo marcado, cuál está dibujado con la forma equivocada y, en Difícil, cuántas decisiones y cuántos caminos de Inicio a Fin tiene (en serie se multiplican, en ramas se suman).
    - **Leer un diagrama de flujo** (`fc-read`): qué escribe el algoritmo de un diagrama con los datos dados; la solución decide rombo por rombo, resalta el camino recorrido y da el mismo algoritmo en pseudocódigo y en los cinco lenguajes.
    - **Del diagrama al pseudocódigo** (`fc-convert`): qué va en el símbolo vacío, qué va en cada rama del `Si` (Sí es `Entonces`, No es `SiNo`), la condición contraria cuando las ramas están al revés (ley de De Morgan) y, en Difícil, dos huecos con decisiones anidadas.
  - **Decisiones**:
    - **Qué escribe** (`id-output`): algoritmos con `Si`, `SiNo`, `Si` anidados, cadenas de `SiNo Si` y `Segun`; la solución explica cada decisión con los valores sustituidos y resalta el camino en el diagrama de flujo. Las respuestas típicas equivocadas (seguir la otra rama, quedarse con el primer mensaje, seguir de largo en una cadena) tienen su explicación.
    - **Con qué datos** (`id-branch`): cuál de cuatro datos llega a una rama, con la tabla de decisiones de cada uno, y en Intermedio la condición que describe exactamente cuándo se llega a ella, con un contraejemplo para cada opción equivocada.
    - **Completar la condición** (`id-cond`): límites incluidos o no (`>=` contra `>`), `MOD` para par, múltiplo o última cifra, rangos con `Y` y `O`, y en Difícil año bisiesto, desigualdad del triángulo, descuentos con varias condiciones y la ley de De Morgan.
- Glosario (símbolos, rombo, caminos, `Si`, `Segun`, De Morgan) y formulario de los temas nuevos; la calculadora y el simulacro de examen los incluyen.
- Pruebas de los diagramas de flujo: cubren todas las instrucciones, el camino resaltado, el texto y el ancho en el celular.

### Cambiado

- Un pseudocódigo con renglones numerados en los datos del enunciado (también en **Errores típicos**) se muestra como un bloque de código que se desplaza entero, sin viñetas ni renglones partidos.
- La respuesta de una opción que es código se muestra en letra monoespaciada.

## [0.56.0] — 2026-12-11

**Introducción a la programación: Unidad 2, variables y expresiones.**

### Añadido

- **Unidad 2. Variables y expresiones**, con los cuatro niveles en cada tipo; cada algoritmo, en pseudocódigo y en C, C++, Java, Python y Rust:
  - **Variables, asignación, entrada y salida**:
    - **Seguir las asignaciones** (`iv-trace`): el valor final de cada variable después de una serie de asignaciones (contadores, acumuladores, el intercambio con variable auxiliar, la división entera y el residuo, datos que se leen del teclado). La solución trae la tabla de valores después de cada instrucción.
    - **Entrada y salida** (`iv-io`): qué escribe exactamente el programa en la pantalla, con `Escribir` y `Sin Saltar`, textos y valores pegados o separados, y varios `Leer`.
    - **Errores típicos** (`iv-errors`): nombres de variable válidos e inválidos, qué asignación no corresponde al tipo de la variable, la línea con el error en un algoritmo corto (la asignación al revés, un nombre mal escrito, un `Leer` después del cálculo, comillas sin cerrar, texto en una variable numérica) y, en Difícil, con qué tipo hay que definir una variable según cómo se calcula.
  - **Operadores y expresiones**:
    - **Evaluar una expresión** (`io-eval`): la precedencia de `*`, `/` y `MOD` sobre `+` y `-`, los paréntesis, la división entera (`trunc`) y el residuo. La solución hace una operación a la vez en una tabla.
    - **Condiciones lógicas** (`io-logic`): si cada condición es verdadera o falsa (comparaciones, `Y`, `O`, `NO`) y, en Difícil, qué condición dice exactamente una frase («n es par», «x está entre 1 y 10»), con un contraejemplo para cada opción equivocada.
    - **De la fórmula a la expresión** (`io-formula`): escribir una fórmula (fracciones, potencias, raíces) en una sola línea con sus paréntesis, y en Difícil también al revés. Cada opción equivocada se comprueba con valores concretos.
- Glosario (escribir sin saltar, tipos de variable, intercambio, precedencia, potencia y raíz, valores lógicos) y formulario de los temas nuevos; la calculadora y el simulacro de examen los incluyen.
- Pruebas: los paréntesis de `trunc( )` en el pseudocódigo y pruebas en el navegador de la unidad nueva.

### Corregido

- **Pseudocódigo: paréntesis de la división entera.** Una división entera cuyo dividendo era una suma o una resta se escribía `trunc(a - b / 3)` en lugar de `trunc((a - b) / 3)`, así que el pseudocódigo decía otra cosa que los otros cinco lenguajes. Afectaba a algunos listados de **Seguir un algoritmo** (`ia-follow`) de la versión 0.55.0; la respuesta y la calificación eran correctas.

## [0.55.0] — 2026-12-11

**Materia nueva: Introducción a la programación (Unidad 1).**

### Añadido

- **Materia nueva: Introducción a la programación**, para quien nunca ha programado y antes de Programación 1. Empieza en «qué es un algoritmo» y avanza paso a paso. Los programas se escriben en **pseudocódigo** (estilo PSeInt) y cada uno se ve también en C, C++, Java, Python y Rust con pestañas. El temario completo y el plan de publicaciones están en [docs/temario-introduccion.md](docs/temario-introduccion.md).
- **Unidad 1. Cómo piensa una computadora**, con los cuatro niveles en cada tipo:
  - **Algoritmos**:
    - **Entrada, proceso y salida** (`ia-ipo`): los datos, el proceso y el resultado de un problema de la vida diaria; qué dato sobra o cuál falta; qué algoritmo en pseudocódigo lo resuelve.
    - **Ordenar los pasos** (`ia-order`): las líneas de un algoritmo vienen revueltas y se escribe el orden de sus letras. Se acepta **cualquier orden que funcione**. Si el orden falla, la verificación dice qué regla rompe; por ejemplo, «la línea B debe ir después de la D: las variables se definen antes de usarlas».
    - **Seguir un algoritmo** (`ia-follow`): qué escribe en la pantalla con los datos que teclea el usuario. La solución trae la tabla de valores y el rastreo paso a paso.
  - **Datos y sistemas numéricos**:
    - **Sistemas numéricos** (`in-base`): binario, octal, decimal y hexadecimal. La respuesta se escribe en la base pedida; se aceptan prefijos (`0x`, `0b`), minúsculas y ceros a la izquierda.
    - **Bits y bytes** (`in-bits`): cuántos valores caben en n bits, el valor máximo, bytes y kilobytes, bits de un texto y, en Difícil, enteros con signo en complemento a dos.
    - **Tipos de dato y caracteres** (`in-types`): el tipo adecuado para cada dato, códigos ASCII.
- **Pseudocódigo en los listados**: una pestaña «Pseudocódigo», además de C, C++, Java, Python y Rust. Sale del mismo árbol de sintaxis que los otros cinco lenguajes y que ejecuta el intérprete, así que las seis versiones siempre dicen lo mismo. El rastreo paso a paso también marca la línea del pseudocódigo.
- **Lectura de datos del teclado** (`Leer`): `scanf`, `cin`, `Scanner`, `input()` y `read_line` en los listados, en el intérprete y en el rastreo, con los datos que escribe el usuario.
- **Respuesta corta de texto**: orden de líneas (letras) o un número en otra base, con mensajes para las letras repetidas o que faltan y para los dígitos que no existen en la base.
- Glosario y formulario de los temas nuevos; la calculadora y el simulacro de examen incluyen la materia.
- Pruebas: escritor de pseudocódigo, `Leer` en los seis lenguajes, la respuesta corta (las reglas de orden valen en todo orden aceptado) y pruebas en el navegador de la materia nueva.

## [0.54.0] — 2026-12-11

**Teoría musical: contrapunto de quinta especie (florido).**

### Añadido

- **Quinta especie (contrapunto florido)** en el tema Contrapunto por especies, en el nivel Difícil:
  - **Escribe el contrapunto** (`mc-write`): el ritmo se da compás por compás (blancas, negras, blancas ligadas al compás siguiente y la redonda final, con el silencio de blanca inicial cuando empieza a contratiempo) y el alumno escribe solo las alturas, una por ataque. Se califica con las reglas de cada figura: primer tiempo consonante, blanca disonante solo como nota de paso, negras como en la tercera especie (nota de paso, bordadura, cambiata), blanca ligada preparada y, si es disonante, resuelta bajando un grado; nada de notas repetidas (se prolonga con ligadura) ni quintas u octavas de un primer tiempo al siguiente con una sola blanca en medio. Cualquier solución correcta vale.
  - **Encuentra el error** (`mc-err`): un contrapunto florido con exactamente un error.
  - **Intervalos, movimiento y disonancias** (`mc-int`): el retardo y su resolución también dentro de un contrapunto florido.
  - Los ritmos se generan con variedad (negras en los compases interiores, al menos una síncopa, sin tres compases de negras seguidos) y casi siempre terminan con la cadencia del retardo, como en el contrapunto clásico.
- Pentagrama: una ligadura que cruza el salto de renglón se dibuja en los dos renglones (medio arco al final de uno y medio arco al principio del siguiente), también en la cuarta especie.

## [0.53.0] — 2026-12-11

**Teoría musical: bajo cifrado a cuatro voces.**

### Añadido

- **Tema nuevo: Bajo cifrado** (en la unidad «Acordes, armonía y contrapunto»), con los cuatro niveles, sistema de piano (bajo con su cifrado debajo) y sonido:
  - **Lee el cifrado** (`mb-read`): escribir el acorde que indica una nota del bajo con su cifrado (5/3, 6, 6/4, 7, 6/5, 4/3, 4/2, con las alteraciones: la sensible en menor y las dominantes secundarias en Difícil). La solución nombra el acorde y su grado.
  - **Encuentra el error** (`mb-err`): una realización a cuatro voces con exactamente un error; se elige el acorde y el tipo de error: nota que no pide el cifrado, nota que falta, quintas u octavas paralelas, quinta u octava directa, tercera mayor duplicada, sensible duplicada, seis-cuatro sin duplicar el bajo, voces demasiado separadas, sensible o séptima sin resolver. La solución marca las notas y muestra el acorde corregido.
  - **Realiza el bajo cifrado** (`mb-write`): escribir tenor, contralto y soprano de 4 a 7 acordes. Se califica con las **reglas de la armonía**, no contra una sola solución: cualquier realización correcta vale y, si no, la verificación dice el acorde y la regla de cada falta.
  - Niveles: Básico, I, IV y V en estado fundamental en mayor; Normal añade ii, vi, acordes de sexta y V7; Intermedio, menor (la sensible en el cifrado), seis-cuatro cadencial, inversiones del V7 y vii°6; Difícil, ii6/5, vii°7 y dominantes secundarias (V/V, V7/V, V7/IV, vii°7/V) y la cadencia rota.
- Pentagrama: **cifrado debajo del bajo** (una línea por cifra, también al partir el sistema en renglones). En los sistemas con cifrado, el número de cada acorde va arriba, para que no se confunda con las cifras. La descripción accesible lee el cifrado («cifrado seis sobre cuatro»).
- Núcleo `src/core/music/figured.ts`: cifrado de un acorde y acorde de un cifrado (con la armadura y las alteraciones), papel de cada acorde (sensible, séptima y resolución, también en las secundarias) y reglas de la realización con el acorde de cada falta. Generador de progresiones en `src/domain/music/fb-prog.ts`: toda progresión se comprueba contra su cifrado, y su realización modelo, contra las mismas reglas con que se califica.
- Formulario y glosario del tema (cifrado del bajo, duplicaciones y disposición, seis-cuatro cadencial).
- Pruebas: el oráculo independiente (`tests/music-oracle.test.ts`) lee el cifrado del pentagrama y realiza su propio análisis; además compara la calificación de `mb-write` con su análisis en variantes de cada solución. El lector de pentagramas lee las cifras y el revisor visual comprueba que no se encimen.

## [0.52.0] — 2026-12-10

**Teoría musical: contrapunto por especies y dictado melódico escrito.**

### Añadido

- **Tema nuevo: Contrapunto por especies** (en la unidad «Acordes, armonía y contrapunto»), con los cuatro niveles, pentagrama de dos voces y sonido:
  - **Intervalos, movimiento y disonancias** (`mc-int`): intervalo armónico y movimiento (paralelo, directo, contrario, oblicuo) en primera especie; si un enlace es correcto o tiene quintas u octavas paralelas, una directa o una disonancia; intervalo y papel de una nota de un tiempo débil (consonancia, nota de paso, bordadura, cambiata) en segunda y tercera especie; en Difícil, el retardo de una síncopa de cuarta especie (7-6, 4-3, 9-8; abajo 2-3, 4-5) y la nota a la que resuelve.
  - **Encuentra el error** (`mc-err`): un contrapunto de primera a cuarta especie con exactamente una falta (quintas u octavas paralelas o directas, de tiempo fuerte a tiempo fuerte, disonancia mal tratada, salto prohibido, nota repetida, unísono, cruce, retardo mal resuelto); la solución la marca y muestra el contrapunto corregido.
  - **Escribe el contrapunto** (`mc-write`): sobre un cantus firmus generado, arriba o abajo, en primera (Básico y Normal), segunda (Intermedio), tercera o cuarta especie (Difícil). Se califica con las **reglas de la especie**, no contra una sola solución: cualquier contrapunto correcto vale y, si no, la verificación dice el compás y la regla de cada falta. La solución muestra un contrapunto modelo con los intervalos bajo cada nota y el análisis de sus disonancias.
- **Dictado melódico** (`mo-dict`, Entrenamiento auditivo): suena el acorde de tónica y una melodía de 5 a 8 notas; se escriben todas con su octava (la primera viene escrita). Pasos y terceras en Básico y Normal; saltos por el acorde de tónica y modo menor con la sensible en Intermedio y Difícil (en Difícil, también en clave de fa).
- Pentagrama: figuras distintas en cada pentagrama de un mismo tiempo (la redonda del cantus bajo dos blancas o cuatro negras), **ligaduras de prolongación** (la nota ligada no repite su alteración) y silencios en un solo pentagrama. Los pentagramas de contrapunto numeran cada compás debajo, también en los fragmentos.
- Pruebas de pentagramas (`tests/staff-reader.ts`): el lector del SVG lee la figura de cada pentagrama por separado dentro de una columna, los silencios de un solo pentagrama y las ligaduras a través de la barra (la nota ligada conserva su alteración).
- Núcleo `src/core/music/counterpoint.ts`: reglas de cada especie con el compás de cada falta, búsqueda de soluciones, generación de cantus firmus y análisis de disonancias; formulario y glosario del tema; oráculo independiente de los tipos nuevos en `tests/music-oracle.test.ts` y pruebas de las reglas y la calificación en `tests/music.test.ts`.


## [0.51.0] — 2026-12-10

**Calculadora y formulario por tema (todas las materias).**

### Añadido

- **Calculadora exacta** (`#calculadora`, en el menú y en la página de inicio; desde cualquier ejercicio con el botón de la calculadora o Alt+C):
  - resultados **exactos** mientras se puede (fracciones, radicales simplificados y desanidados como $\sqrt{3 + 2\sqrt{2}} = 1 + \sqrt{2}$, números complejos, múltiplos de π, enteros enormes como `100!`) y siempre el decimal con 10 cifras; los complejos también en forma polar;
  - trigonometría en **grados o radianes** con valores exactos en los ángulos notables (`sen(30) = 1/2`, `tan(15) = 2 − √3`, `arccos(−√2/2) = 3π/4`) y un aviso cuando el modo parece equivocado (`cos(pi/6)` en grados);
  - **vectores y puntos**: producto punto y cruz, norma, ángulo, distancia, punto medio y proyección;
  - **variables** (`a = 2/3`) y `ans`, historial que se recalcula al cambiar de modo y se guarda en el navegador, botonera para pantallas táctiles, «Copiar» el resultado en texto listo para pegar en una respuesta;
  - nombres en español y en inglés (`sen`/`sin`, `raiz`/`sqrt`, `mcd`/`gcd`…) y mensajes que dicen qué corregir («Para decimales usa punto (1.5)…»).
- **Herramientas por materia**, en la misma página (en el ejercicio se abren las de su materia):
  - **Álgebra:** combinatoria exacta; polinomios (valor, división sintética, raíces racionales exactas, complejas y numéricas); números complejos (módulo, argumento, forma polar y raíces n-ésimas); progresiones aritméticas y geométricas con fracciones.
  - **Cálculo:** límites por tabla (también al infinito, con ±∞), derivada en un punto con la recta tangente, integral definida (Simpson adaptativo que avisa de asíntotas dentro del intervalo).
  - **Geometría:** dos puntos (distancia, punto medio, pendiente, ángulo y la recta en sus formas; en el espacio, las paramétricas), operaciones con vectores, sistemas de 2 o 3 ecuaciones lineales con fracciones (solución única, infinitas o ninguna).
  - **Programación:** división entera y residuo en cada lenguaje (C, C++, Java, Python y Rust no coinciden con negativos), bases y desbordamiento en 8, 16, 32 y 64 bits, operadores de bits.
  - **Música:** nota ↔ frecuencia con la desviación en cents, intervalo entre dos notas (con su inversión y consonancia), tempo y duración.
- **Formulario por tema** (Alt+F o el botón Σ en el ejercicio, y en la página de la calculadora): 249 fórmulas, reglas y tablas de los 44 temas de las cinco materias, con el tema del ejercicio ya elegido; en Programación con el código de cada lenguaje y en Teoría musical con los nombres de notas elegidos (Do/C).
- `tests/calc.test.ts`: casos exactos de la calculadora, mensajes de error, todas las herramientas, 6000 expresiones y 6400 consultas de herramientas al azar (sin excepciones ni cuelgues) y el LaTeX del formulario; `tests/e2e/calculadora.spec.ts`.

### Cambiado

- En pantallas de hasta 560 px, la dificultad ocupa su propia línea y los botones del ejercicio pasan debajo.

## [0.50.0] — 2026-12-10

**Teoría musical: teclado de piano, metrónomo y afinador de intervalos.**

### Añadido

- **Escribir notas tocándolas en el piano:** en todos los ejercicios con campo de notas, el botón «🎹 Piano» abre un teclado de dos octavas que escribe la nota con su octava (`Do4`, `Fa#3`); se elige la octava y si las teclas negras se escriben con ♯ o con ♭, cada tecla suena al tocarla y «▶ Escuchar» reproduce lo escrito. La preferencia se recuerda entre ejercicios; se toca con el ratón, el dedo o el teclado (flechas e Intro, o A S D F G H J K L para las blancas y W E T Y U O P para las negras).
- **Página «Piano y metrónomo»** (`#instrumentos`, en el menú y en la página de Teoría musical):
  - **Piano:** cada nota tocada aparece con su enarmónico y su frecuencia, y las últimas ocho se escriben en el pentagrama; se pueden volver a escuchar.
  - **Intervalos:** al tocar dos teclas se nombra el intervalo (con la escritura elegida), sus semitonos, su inversión, si es consonante y el intervalo enarmónico que suena igual; también se construye un intervalo desde una nota, ascendente o descendente, y se escucha melódico o armónico para afinarlo con la voz.
  - **Metrónomo** de 30 a 240 pulsos por minuto, con el término de tempo (Grave… Prestissimo), compases 2/4, 3/4, 4/4, 5/4, 6/8, 9/8 y 12/8 con el primer tiempo más agudo y los acentos secundarios, puntos que marcan el pulso, «Marcar el tempo con golpes» y una tabla de términos de tempo. Se detiene al salir de la página.

## [0.49.0] — 2026-12-09

**Programación 1: visualizador de memoria y animación de ordenamientos.**

### Añadido

- **Rastreo paso a paso** al final de la solución de los ejercicios que leen un programa (rastreo de ciclos, decisiones, funciones y recursión, arreglos, matrices, apuntadores, estructuras, búsqueda y ordenamiento), como en un depurador:
  - el listado con la línea que se ejecuta marcada, en el lenguaje elegido (C, C++, Java, Python o Rust);
  - la **pila de llamadas**: un marco por función activa, encima la actual, con sus variables; los arreglos como casillas con su índice, las matrices como cuadrícula, las estructuras con sus campos;
  - los **apuntadores, referencias y arreglos pasados a funciones** como «→ a (main)»: se ve que la función modifica la variable de quien la llamó; `int *` e `int &` de main aparecen como variables compartidas; `this` se llama como el parámetro de la estructura en C y `self` en Python y Rust;
  - en verde lo que cambió en el paso y en amarillo las casillas que compara la condición; una nota dice qué pasó («La condición es falsa: el ciclo termina», «Ahora `a[1] = 32`, `a[2] = 35`», «`fact` devuelve `6`; al regresar, su marco se borra») y la salida se acumula abajo;
  - en **Ordenamiento paso a paso** (`po-sort`) los arreglos se dibujan además como **barras**, para ver cada comparación e intercambio;
  - botones para avanzar, retroceder, ir al inicio o al final y **reproducir** (con pausa), un control deslizante para saltar a cualquier paso y las flechas del teclado; funciona sin conexión y en pantallas de 390 px.
- En el modo sin interfaz, la solución trae `trace` con la línea en C y la nota de cada paso (como máximo 200) y el Markdown lo muestra como tabla.

### Cambiado

- Los escritores de C, C++, Java, Python y Rust pueden marcar la línea de cada instrucción; sin marcas, los listados salen idénticos a los de antes.

## [0.48.0] — 2026-12-09

**Álgebra superior: leer gráficas de funciones y relaciones.**

### Añadido

- Tres tipos nuevos en el tema **Funciones**, todos con la gráfica como enunciado (puntos rellenos y huecos, flechas donde la gráfica sigue indefinidamente y asíntotas punteadas):
  - **Dominio y rango en la gráfica** (`f-gread`): segmentos y arcos de parábola; en Normal, dos tramos con saltos o puntos aislados; en Intermedio, semirrectas y parábolas que siguen indefinidamente; en Difícil, ramas de hipérbola con sus asíntotas. La solución tabula cada tramo con sus valores de $x$ y de $y$ y resalta el dominio y el rango sobre los ejes.
  - **Valores y signo en la gráfica** (`f-gvals`): $f(a)$ (en un salto, el punto relleno y no el hueco), ceros y las soluciones de $f(x) = k$; en Intermedio, dónde $f$ es positiva o negativa; en Difícil, dónde crece, el conjunto $\{x : f(x) \ge k\}$ y la composición $f(f(a))$.
  - **¿Es función? Prueba de la recta vertical** (`f-vline`): circunferencias, parábolas «acostadas», segmentos verticales, tramos que se enciman y saltos con los dos extremos rellenos frente a funciones de verdad; desde Normal, el conjunto de los $x$ donde falla la prueba; en Difícil, la prueba de la recta horizontal (inyectividad, o «no aplica» si no es función).
  - Mensajes para los errores típicos: el corchete en un punto hueco, leer el hueco en lugar del punto relleno, quedarse en $f(a)$ al calcular $f(f(a))$.
- Las gráficas dibujan puntos huecos y flechas en los extremos de las curvas; la descripción para lectores de pantalla enumera los puntos rellenos y huecos y las curvas con flecha.

### Cambiado

- El catálogo tiene 192 tipos en 44 temas.
- Un campo de conjunto puede llevar su propia etiqueta («Dominio», «Rango»…); sin ella sigue diciendo «Conjunto».
- «Abrir en la graficadora» omite los puntos huecos (no pertenecen a la gráfica).

### Corregido

- Teorema del binomio, «suma de los coeficientes» (`bn-problems`, Normal): la solución tenía un solo paso; ahora cierra con la conclusión (el simulacro exige al menos dos).

## [0.47.0] — 2026-12-08

**Geometría analítica: unidad 5 de la guía oficial — superficies cuádricas, superficies de revolución, intersecciones y parametrización. Con ella, Math Lab cubre las seis unidades de la guía.**

### Añadido

- Tema **Superficies cuádricas** (4 tipos, en una nueva unidad de Geometría, «Superficies en el espacio»):
  - **Identifica la cuádrica** (`gsq-id`): esferas, elipsoides, hiperboloides de una y dos hojas, conos, paraboloides elípticos e hiperbólicos y cilindros elípticos, hiperbólicos y parabólicos por su ecuación; su eje, sus semiejes o su radio; en Normal, la curva que deja el corte con un plano; en Intermedio y Difícil, con la ecuación en forma general (completar cuadrados para el centro o vértice) y la ecuación de la traza.
  - **Trazas e intersecciones** (`gsq-trace`): la ecuación y el tipo de la curva que deja un plano paralelo a uno coordenado (elipse, circunferencia, hipérbola, parábola, rectas); en Intermedio, los dos puntos donde una recta corta a la cuádrica; en Difícil, la circunferencia en que se cortan dos superficies (esfera y paraboloide, esfera y cono, dos paraboloides o dos esferas): su plano, su radio y su proyección sobre el plano $xy$.
  - **Superficies de revolución, cilindros y conos** (`gsq-rev`): la ecuación de la superficie que genera una curva de un plano coordenado al girar alrededor de un eje, y qué cuádrica es; en Intermedio, al revés (el eje de giro y una generatriz); en Difícil, cilindros oblicuos y conos a partir de su directriz, con el corte por un plano horizontal.
  - **Parametriza curvas y superficies** (`gsq-param`): elipses de un plano; cilindros y paraboloides como gráficas; esferas, elipsoides, conos y paraboloides con coordenadas esféricas o cilíndricas (lo que faltaba de la unidad 6); y la curva en que se cortan dos superficies (cilindro y plano, cilindro y silla, esfera y plano, paraboloide y plano). Vale cualquier parametrización correcta.
- Cada solución trae la superficie en alambre con la traza, la recta, la generatriz o la curva resaltada; con «Abrir en la graficadora» la superficie llega como ecuación.
- **Graficadora: superficies del espacio.** Cualquier ecuación en $x$, $y$, $z$ que no sea un plano (esferas, conos, paraboloides, hiperboloides…) se dibuja con sus cortes por planos paralelos a los coordenados; antes solo se dibujaban planos. Las ecuaciones sin deslizadores se compilan para muestrearlas rápido (unos 20 ms por superficie).
- Glosario: parámetros cilíndricos y esféricos, parámetro de una recta ($\lambda$) y números reales; las funciones trigonométricas, $\pi$ y los vectores también en el nuevo tema.

### Cambiado

- El catálogo tiene 189 tipos en 44 temas; Geometría analítica, 11 temas y 36 tipos en 5 unidades.
- Los enlaces a la graficadora reducen los vértices de una poligonal larga para que cada renglón quepa en el límite de 2000 caracteres.
- Al parametrizar una superficie con un solo parámetro, el mensaje habla de superficies (antes, solo de planos); una ecuación cartesiana que no pasa por los puntos de la figura ya no sugiere sustituir coordenadas polares.
- Los ejemplos bajo un campo de ecuación usan las variables de ese campo (por ejemplo, $y$ y $z$ para el corte con un plano $x = k$), no siempre $x$ y $y$.
- En la graficadora, la descripción de una superficie dice cómo se dibuja (con sus cortes) en lugar de repetir la ecuación.

## [0.46.0] — 2026-12-08

**Geometría analítica: unidad 6 de la guía oficial — coordenadas polares, cilíndricas y esféricas, con gráficas polares en la cuadrícula polar.**

### Añadido

- Tema **Coordenadas polares** (4 tipos, en una cuarta unidad de Geometría, «Coordenadas polares, cilíndricas y esféricas»):
  - **Puntos en coordenadas polares** (`gpo-pt`): polares ⇄ cartesianas con $r$ negativo, ángulos negativos o con vueltas de más; en Intermedio, ángulos no notables con calculadora; en Difícil, distancia entre dos puntos polares (ley de cosenos) y área del triángulo que forman con el polo.
  - **Ecuaciones polares y cartesianas** (`gpo-eq`): de polar a cartesiana (rectas, circunferencias por el polo, parábolas, hipérbolas) e identificar la curva; de cartesiana a polar; en Difícil, cónicas con foco en el polo $r = \frac{ed}{1 \pm e\cos\theta}$ (excentricidad, tipo, directriz y ecuación cartesiana).
  - **Gráfica polar: tabula y ubica** (`gpo-plot`): tabular $r = f(\theta)$ y colocar los puntos en la cuadrícula polar (con $r < 0$ van en la dirección opuesta); en Difícil, los puntos de intersección de dos curvas polares.
  - **Curvas polares: identifica y analiza** (`gpo-curve`): circunferencias, cardioides, caracoles, rosas, lemniscatas y espirales; distancia máxima al polo, número de pétalos, simetrías y ángulos en que la curva pasa por el polo.
- Tema **Coordenadas cilíndricas y esféricas** (2 tipos):
  - **Puntos en cilíndricas y esféricas** (`gcc-pt`): cartesianas ⇄ cilíndricas ⇄ esféricas, con $\varphi$ medido desde el eje $z$; en Difícil, con calculadora.
  - **Superficies en cilíndricas y esféricas** (`gcc-eq`): cilindros, conos, paraboloides, esferas y planos de cilíndricas o esféricas a cartesianas (e identificarlos) y al revés; en Difícil, esferas fuera del origen (centro y radio).
- Respuestas en coordenadas curvilíneas: los puntos polares, cilíndricos y esféricos se califican como el mismo punto del espacio, así que también valen otras representaciones ($r < 0$, ángulos con vueltas de más, grados con °), con un aviso de cuál es la usual. Hay medio crédito con mensaje propio cuando solo la distancia es correcta o el punto es el opuesto, y un aviso cuando un ángulo en grados no lleva °.
- Ecuaciones en $r, \theta$ o $\rho, \theta, \varphi$ en cualquier forma equivalente: se comparan en puntos de la curva o superficie (`r = 4cos(theta)`, `r^2 = 4 r cos θ` y `r - 4\cos\theta = 0` valen igual); las identidades como $0 = 0$ se rechazan.
- Teclado: en la capa de Geometría, teclas θ, ρ y φ, y la tecla de variable escribe la del ejercicio.
- Glosario: coordenadas polares, cilíndricas y esféricas, ángulo de referencia, pruebas de simetría ($\theta \to -\theta$) y funciones trigonométricas.

### Cambiado

- El catálogo tiene 185 tipos en 43 temas; Geometría analítica, 10 temas y 32 tipos en 4 unidades.
- El temario de Geometría y la hoja de ruta incluyen la unidad 6; la unidad 5 (superficies cuádricas) sigue pendiente.

### Corregido

- La descripción del tipo de ejercicio (bajo el título) y los títulos de cada parte mostraban el LaTeX sin dar formato («Coordenada $x$» en la cicloide, «$Ax^2 + Bxy + \dots$» en la ecuación general); ahora se ven como fórmulas.
- Los campos de ángulos en radianes (paso por el polo) ya no dicen «Los ángulos, en grados», y si se escriben en grados se avisa con un mensaje propio.

## [0.45.0] — 2026-12-08

**Álgebra superior: el plano complejo con respuesta graficada — ubicar complejos, la forma polar y las raíces n-ésimas como polígono regular.**

### Añadido

- **Ubica en el plano complejo** (`c-plane`, Números complejos): colocar puntos en el plano de Argand (ejes Re e Im). Básico: $z$, su conjugado y su opuesto (reflejos); Normal: $z + w$ (regla del paralelogramo), $z - w$ e $iz$ (giro de 90°) con $z$ y $w$ dibujados; Intermedio: $zw$, $z^2$ y $(1 \pm i)z$ (giro de 45° y estiramiento por $\sqrt{2}$); Difícil: resolver $\alpha z + \beta \bar{z} = \gamma$ (sistema 2×2 por partes real e imaginaria, regla de Cramer) y ubicar $z$ y $z^2$.
- **Ubica en forma polar** (`c-polarg`): con la **cuadrícula polar** (circunferencias de radio entero y rayos cada 15°). Básico: complejos en forma trigonométrica y exponencial (ángulos negativos incluidos) y el conjugado; Normal: producto, cociente y cuadrado sin pasar a binómica; Intermedio: potencias por De Moivre de $1 \pm i$, $\sqrt{3} \pm i$, $\tfrac{1}{2} + \tfrac{\sqrt{3}}{2}i$…; Difícil: $w = \dfrac{u^a v^b}{s^c}$ y su conjugado.
- **Dibuja las raíces n-ésimas** (`c-rootsg`): colocar las $n$ raíces en cualquier orden; el lienzo las une en el polígono regular. Hasta $n = 8$, ecuaciones que hay que despejar ($\alpha z^n = \beta$, $z^n + c = 0$) y, en Difícil, raíces quintas con rayos cada 18°.
- Respuestas graficadas: cuadrícula polar (`polar`, los puntos se ajustan al radio y al ángulo; con las flechas, ↑↓ cambian el radio y ←→ el ángulo), conjuntos de puntos en cualquier orden (`pointset`, con medio crédito si algunos están bien) y nombres de los ejes (`axes`). Las coordenadas se escriben también en polares, como en GeoGebra: `(2; 30°)` o `(2; pi/6)`; `(1; 2)` sigue siendo el punto cartesiano.
- Gráficas de las soluciones con ejes Re e Im y circunferencias punteadas (`rings`).

### Cambiado

- El catálogo tiene 179 tipos en 41 temas.
- Pasar a forma polar (en todos los ejercicios de complejos): el módulo y el ángulo de referencia se escriben en dos renglones, para que quepan en el celular.

### Corregido

- Al abrir la gráfica de una solución en la graficadora, un vector rotulado $z$ (o $x$, $y$, $e$, $i$) ya no choca con las variables y constantes: se escribe sin nombre.

## [0.44.0] — 2026-12-08

**Cálculo: leer gráficas — la de f′ para estudiar f, y la de f para calcular integrales.**

### Añadido

- **Lee la gráfica de f′** (`cg-sign`, Aplicaciones de la derivada): solo con la gráfica de la derivada (como en los exámenes), dónde crece $f$, sus máximos y mínimos locales, su concavidad (dónde sube $f'$) y sus puntos de inflexión (los picos y valles de $f'$). La solución arma las tablas de signos de $f'$ y $f''$ y dibuja una $f$ posible. Básico: $f'$ lineal; Normal: parabólica (a veces toca el eje sin cruzarlo: punto crítico que no es extremo); Intermedio: $f' = a(x - p)^2(x - s)$, con un cero doble que sí es inflexión; Difícil: $f'$ formada por segmentos en $[-4, 4]$. Mensajes para los errores típicos: confundir ceros de $f'$ con inflexiones, máximos con mínimos o contar como extremo un cero sin cambio de signo.
- **Integral a partir de la gráfica** (`cg-int`, Integral definida): integrales definidas con áreas de trapecios y triángulos leídas en la gráfica de $f$, con signo. Intermedio: además, el área total (con los cortes del eje por triángulos semejantes) y una integral con los límites invertidos; Difícil: con un semicírculo (respuestas con $\pi$) y la linealidad $\int (k f + m)\,dx$. La solución sombrea en otro color lo que queda debajo del eje.
- Las gráficas de las soluciones pueden sombrear regiones con signo negativo (`neg`).

### Cambiado

- El catálogo tiene 176 tipos en 41 temas.

## [0.43.0] — 2026-12-07

**Cálculo: dos ejercicios graficados más para la integral definida.**

### Añadido

- **Esboza f a partir de f′** (`cg-anti`, Integral definida): con la gráfica de la derivada y un punto $f(x_0) = y_0$, colocar las alturas de $f$ en cinco abscisas. Básico y Normal: antiderivada de un polinomio con $f(0)$; Intermedio: la condición está en $x_0 = \pm 3$, fuera de los puntos que se colocan; Difícil: $f'$ formada por segmentos (solo su gráfica, como en los exámenes) y $f$ se reconstruye con áreas con signo de trapecios y triángulos.
- **Dibuja la suma de Riemann** (`cg-riem`, Integral definida): colocar la altura de cada rectángulo con extremos izquierdos, derechos o puntos medios; el lienzo dibuja los rectángulos al mover los puntos. La solución calcula $\Delta x$, los $x_i$, las alturas y la suma, y la compara con la integral exacta. Difícil: $\Delta x = \tfrac{1}{2}$, 6 u 8 rectángulos y alturas negativas (suma con signo).
- Respuestas graficadas: rectángulos desde el eje para las alturas (`bars`) y rótulos propios de los objetos fijos (`givenLabels`, p. ej. «f′»).

### Cambiado

- El catálogo tiene 174 tipos en 41 temas.

### Corregido

- *Derivada de una integral* (`int-ftc`): con el límite superior $x$ y sin cambio de orden, la solución tenía un solo paso; ahora empieza identificando el integrando y los límites.

## [0.42.1] — 2026-12-07

### Corregido

- *Grafica la recta* (Difícil, tangente a una circunferencia): cuando el punto de tangencia quedaba cerca de una esquina, la recta podía no tener un segundo punto de la cuadrícula dentro de la ventana. Ahora el segundo punto de la solución siempre se ve.
- Las ecuaciones que se abren en la graficadora desde las gráficas de parábolas, circunferencias y parábolas en el espacio ya no escriben coeficientes 1 (`1y`) ni sumas de negativos (`+ -2t^2`).
- La prueba de generadores acepta `ONLY=prefijo,…` para revisar solo algunos tipos con muchas semillas.

## [0.42.0] — 2026-12-07

**Graficadora propia** con exportación a GeoGebra y **ejercicios en los que el alumno grafica**, para Geometría analítica y Cálculo.

### Añadido

- **Graficadora** (`#graficadora`, en la barra superior y en el panel lateral): una lista de objetos con sintaxis compatible con GeoGebra (funciones, ecuaciones implícitas en x, y, puntos y vectores, deslizadores, `Line`, `Segment`, `Circle`, `Polygon`, `Curve`, `Midpoint`, `Distance`, `Tangent`, `Derivative`, `Extremum`, `Root`, `Intersect`, `Integral`, `IntegralBetween`, sumas de Riemann `LeftSum`, `RectangleSum`, `UpperSum`, `LowerSum` y `TrapezoidalSum`) y un lienzo que se desplaza, se acerca y permite arrastrar los puntos. Vista en el espacio (rectas, planos, `Plane`, `PerpendicularPlane`, curvas y puntos) con rotación. Valores calculados en cada renglón, deslizadores con animación, 20 ejemplos de Geometría y Cálculo, ayuda de sintaxis y enlace para compartir (la dirección guarda los objetos). Funciona sin conexión y con teclado.
- **«Abrir en GeoGebra»** y **«Copiar para GeoGebra»**: copian los objetos como un comando `Execute({…})` para pegarlo en la barra de Entrada de GeoGebra. Math Lab no incluye ni distribuye código de GeoGebra (su licencia, CC BY-NC-SA, no es compatible con la AGPL).
- Cada gráfica de una solución tiene **«Abrir en la graficadora»**, que la abre con sus objetos para explorarla.
- **Respuesta graficada** (`graph`): el alumno arrastra puntos sobre una cuadrícula (o los mueve con las flechas, o escribe `A = (1, 2); B = …`). Se califican rectas (dos puntos cualesquiera de la recta), circunferencias (centro y un punto), parábolas (vértice y foco), puntos y alturas en abscisas fijas, con crédito parcial y mensajes que dicen qué falla.
- **7 tipos de ejercicio nuevos**, todos en los cuatro niveles:
  - Geometría analítica: *Grafica la recta* (pendiente-ordenada, forma general, paralelas y perpendiculares, mediatriz y tangente), *Grafica la circunferencia* (ordinaria, general, por un diámetro o tangente a una recta, por tres puntos), *Grafica la parábola* (vértice y foco desde la ecuación ordinaria o general, o desde el vértice y un punto) y *Ecuación a partir de la gráfica* (leer una recta, circunferencia, parábola, elipse o hipérbola dibujada en el enunciado y escribir su ecuación).
  - Cálculo: *Esboza la derivada* (colocar f′ en cinco abscisas a partir de la gráfica de f; regla de la potencia y del producto), *Traza la recta tangente* (y la normal, en polinomios, √ y k/x) y *Marca los extremos en la gráfica* (máximos, mínimos e inflexión con la segunda derivada).
- Las gráficas tienen cuadrícula fina opcional para leer coordenadas.
- Pruebas `tests/graph.test.ts`: expresiones, muestreo, intersecciones, exportación a GeoGebra, enlaces, la calificación de las respuestas graficadas y la solución oficial de cada ejercicio graficado.

### Cambiado

- El enunciado de un ejercicio muestra su gráfica cuando la trae (antes solo se veía en la solución).
- El teclado en pantalla se oculta en las respuestas graficadas.
- El catálogo tiene 172 tipos en 41 temas.

## [0.41.0] — 2026-12-07

**Geometría analítica**: la última materia que faltaba deja de ser «Próximamente». Cubre las unidades 1 a 4 de la guía oficial de la UAEMéx (Ingeniería en Computación) con el nivel de los dos exámenes parciales del curso.

### Añadido

- **8 temas y 22 tipos de ejercicio**, todos en los cuatro niveles: la recta, la circunferencia, la parábola, elipse, hipérbola y ecuación general de segundo grado, vectores, ecuaciones paramétricas, recta en el espacio y el plano. El temario y sus fuentes están en `docs/temario-geometria.md`.
- **Tres tipos de respuesta nuevos**: `vector` (puntos y vectores, también con $\hat{i}, \hat{j}, \hat{k}$ o `<a, b, c>`; acepta múltiplos cuando se pide una dirección), `eq` (ecuaciones en cualquier forma equivalente, comparadas como conjuntos de puntos; rectas en $\mathbb{R}^3$ en forma simétrica; curvas en un plano con la ecuación del plano opcional) y `param` (cualquier parametrización válida de una recta, curva o plano, con `sen`/`sin`, θ o `t`).
- **Gráficas en las soluciones** (`ui/components/plot.ts`): SVG en el plano y en perspectiva caballera para el espacio, con rectas, cónicas, vectores, planos y puntos rotulados sin encimarse. También en las páginas estáticas `/ejercicios/`.
- Capa «xyz» del teclado en pantalla para Geometría analítica (variables, unitarios, raíces, funciones trigonométricas, °), que se elige sola en estos ejercicios.
- 26 símbolos nuevos en el glosario de notación (77 entradas) ($\overrightarrow{AB}$, $\lVert \vec{u} \rVert$, $\times$, $\operatorname{proy}$, $\Pi$, $\ell$, ángulos, $\approx$…) repartidas en las 8 secciones nuevas.
- Simulacro de examen de Geometría analítica (12 minutos sugeridos por pregunta).
- Prueba de extremo a extremo `geometria.spec.ts`: la página de la materia, respuestas escritas en formas equivalentes, la capa «xyz» del teclado, las gráficas y axe.

### Cambiado

- Las materias se ordenan Álgebra superior, Cálculo, Geometría analítica, Programación 1 y Teoría musical.
- En las respuestas por partes, una opción de texto corto se muestra en el resumen de la respuesta, y cada valor se compone por separado (el signo de un número negativo ya no se espacia como resta).
- El modo sin interfaz describe la materia nueva; el catálogo tiene 165 tipos en 41 temas.

## [0.40.0] — 2026-12-07

**Páginas de ejercicios resueltos para buscadores y medición anónima de visitas**, para que Math Lab llegue a más estudiantes.

### Añadido

- **`/ejercicios/`**: índice por materias y una página estática por tema (33), generadas en la compilación (`scripts/seo-pages.ts`) a partir del registro de generadores. Cada una trae un ejemplo resuelto de cada tipo de ejercicio (nivel Normal, semilla fija), con las fórmulas compuestas por KaTeX, los pentagramas, diagramas y código ya dibujados, la solución paso a paso desplegable y un enlace que abre ese mismo ejercicio en la aplicación. Tienen título y descripción propios, URL canónica, datos estructurados (`LearningResource`, `CollectionPage`, migas de pan) y se ven bien sin JavaScript y en el móvil.
- `sitemap.xml` incluye las 34 páginas nuevas, y la portada enlaza cada tema con su página.
- **Medición de visitas con Vercel Web Analytics**: anónima y sin cookies, solo en el sitio publicado por HTTPS; respeta «No rastrear» y Global Privacy Control. El diálogo de ayuda y el pie de las páginas lo indican. Se activa en el panel de Vercel (véase `docs/despliegue.md`).
- Prueba de extremo a extremo `paginas-temas.spec.ts`: todas las páginas existen, sin errores de KaTeX ni desbordes en el móvil, accesibles con axe, en el sitemap y con enlaces que abren el ejercicio.

### Cambiado

- Los datos estructurados de la portada declaran la licencia AGPL-3.0, el autor y las cuatro materias.
- `splitTexList` ya no parte una fórmula en las comas que están dentro de un entorno `\begin…\end`.

## [0.39.3] — 2026-12-07

**Math Lab vuelve a ser gratuito y de código abierto, ahora con la GNU AGPL versión 3 o posterior** y un término adicional de atribución (sección 7 b): toda copia o versión modificada, incluida la que se publique como sitio web, debe conservar el crédito «Basado en Math Lab, © 2026 omarPVP123131» y publicar su código con la misma licencia. Además se corrigen los hallazgos del informe del modo sin interfaz sobre la versión 0.39.1.

### Cambiado

- `LICENSE` contiene el texto oficial de la GNU AGPL 3.0; el aviso de copyright, el término de atribución y el historial de licencias están en `NOTICE`. `package.json` declara `AGPL-3.0-or-later`.
- La guía de contribución explica que lo aportado se publica con esa licencia y que el titular puede distribuirlo también con otras.
- Vuelven los enlaces al código fuente en la pantalla de carga y en la descripción del modo sin interfaz; el diálogo de ayuda muestra el crédito y la licencia. La imagen para compartir dice «Software libre».

### Corregido

- **RPC y MCP por stdio** (H-01): al cerrarse stdin justo después de enviar las peticiones, el proceso salía antes de vaciar stdout; las respuestas de más de 64 KB llegaban cortadas en 65 536 bytes y las siguientes se perdían, con código de salida 0. Ahora sale cuando stdout entregó todo.
- **Escritura de programas** (H-02): la solución del modo sin interfaz anunciaba el código y no lo traía. Cada paso incluye ahora su programa (`code`, en C, C++, Java y, si tiene versión, Python y Rust) y, cuando difieren, el texto y la tabla en Python o Rust (`byLang`); el Markdown los muestra en bloques de código.
- **Catálogo en frío** (H-03): tardaba entre 11 y 17 s en cada proceso nuevo porque generaba 80 ejercicios por tipo para conocer sus tipos de respuesta. Ahora se leen de `src/domain/answer-kinds.gen.ts`, que `npm run docs:catalog` regenera y las pruebas comparan con la muestra: `math-lab types` responde en menos de 0,1 s.
- **Textos desactualizados** (H-04): la ayuda de la CLI, la sugerencia de `types` (`--difficulty <1-4>`), las instrucciones y el prompt de MCP, el mensaje de dificultad no válida, la descripción del manifiesto y `docs/headless.md` (tipos, temas, dificultades, tamaño del archivo y campos de cada paso de la solución) describen ya las cuatro materias y los cuatro niveles.
- MCP: una herramienta desconocida devuelve un resultado con `isError` y la lista de herramientas, en lugar de un error de protocolo.
- El sitio sirve `/favicon.ico`.

## [0.39.2] — 2026-12-06

**Cambio de licencia: Math Lab pasa a ser software propietario.** Desde esta versión el código, los generadores procedurales y los algoritmos de verificación son © 2026 omarPVP123131, con todos los derechos reservados (véase [LICENSE](LICENSE)). Las versiones 0.39.1 y anteriores se publicaron bajo la licencia MIT, que sigue rigiendo solo las copias de esas versiones.

### Cambiado

- `LICENSE`, `package.json` (`UNLICENSED`), README y guía de contribución reflejan la nueva licencia; solo se aceptan contribuciones autorizadas con cesión de derechos.
- La pantalla de carga y la imagen para compartir enlaces ya no enlazan al repositorio ni dicen «código abierto».

## [0.39.1] — 2026-12-06

**Pentagramas bien dibujados en cualquier pantalla.** Revisión visual completa de la parte musical: se corrigió la clave de do y una serie de defectos de grabado, y los pentagramas largos ahora se parten en renglones como en una partitura. La revisión es automática (véase [Verificación, Teoría musical](docs/verificacion.md#teoría-musical)).

### Corregido

- **Clave de do** (soprano, mezzosoprano, contralto y tenor): se redibujó con su forma clásica (dos barras y los dos arcos que se juntan en la línea del do central) y queda centrada en su línea.
- **Alteraciones:** en acordes densos (dobles bemoles, segundas, cuatro alteraciones seguidas) las alteraciones ya no se enciman; se acomodan en columnas según el ancho real de cada signo.
- **Armaduras y claves que se salían del dibujo:** los bemoles agudos de la armadura en clave de soprano y barítono, y la clave de do en primera línea, ya no se cortan por arriba o por abajo.
- **Plicas y barras:** las corcheas y semicorcheas se unen con barras por tiempos (y en tresillos y quintillos); las plicas de dos voces en un pentagrama van hacia arriba (soprano, tenor) y hacia abajo (contralto, bajo); los silencios con puntillo muestran su puntillo.
- **Sistema de dos pentagramas:** lleva llave a la izquierda y el espacio entre pentagramas depende de lo que realmente sobresale (cabezas y plicas).
- Al final de un renglón, las líneas del pentagrama terminan justo en la barra.
- **Respuesta final en teléfonos:** las respuestas que son sobre todo texto («separación mayor que una octava entre voces superiores», «Inversión: séptima menor / Semitonos: 10», listas de notas) se parten en renglones en vez de obligar a desplazarse de lado. Las fórmulas largas siguen como fórmula, cada una en su renglón.
- **Editor de código en pantallas de 320 px:** el botón «Código inicial» se aplastaba hasta quedar ilegible y la pestaña Rust se cortaba; ahora las pestañas caben y el botón pasa a otro renglón si hace falta.

### Cambiado

- **Pentagramas largos en renglones:** un fragmento que no cabe en el ancho disponible (compases al oído, forma, motivos, escalas largas) se parte tras una barra de compás en varios renglones, cada uno con su clave y armadura; en pantallas angostas también se reduce un poco el tamaño. Se recalcula al girar el teléfono o cambiar el ancho de la ventana.

### Verificación

- Nueva revisión visual automática de cada pentagrama (`tests/staff-lint.ts`) dentro de `npm run test:music`, también sobre los pentagramas partidos en renglones.
- El lector de pentagramas entiende barras de corcheas, puntillos de silencios, la llave del sistema y pentagramas en varios renglones (`readSystems`).

## [0.39.0] — 2026-12-06

**Teoría musical: toda nota escrita lleva su octava.** En todos los ejercicios donde se escriben notas (leer notas, cambiar de clave, construir intervalos, escalas, grados, armaduras, acordes, dominantes secundarias, napolitana y sextas aumentadas, motivos) la respuesta se escribe con su octava en índice científico (Do4 = do central; `C4`, `F#5`…) y se califica por altura exacta. Las soluciones muestran siempre la octava.

### Cambiado

- **Escalas:** la ascendente se escribe desde la tónica en la octava 4 y la descendente desde la tónica en la 5 (el enunciado lo dice: «desde Re4…»). Al final se acepta la tónica una octava arriba.
- **Grados de la escala:** la nota se pide en la escala ascendente que empieza en la tónica de la octava 4.
- **Acordes** (construir por especie e inversión, por grado, dominantes secundarias, napolitana y sextas aumentadas): en posición cerrada, cada nota la más cercana por encima de la anterior, desde la octava que indica el enunciado. La napolitana se pide en primera inversión, como se usa.
- **Armaduras:** cada alteración se escribe con la octava de la línea o el espacio donde se graba, en clave de sol (Fa♯5, Do♯5, Sol♯5…; Si♭4, Mi♭5, La♭4…) o, desde el nivel Intermedio, en clave de fa (Fa♯3, Do♯3…; Si♭2, Mi♭3…).
- **Leer notas y cambio de clave:** la octava, que antes era opcional según el nivel, se pide siempre.
- El nombre correcto en otra octava cuenta como parcialmente correcto, con la explicación; la botonera de respuesta recuerda que el do central es Do4 y que − y + cambian la octava.

### Verificación

- El oráculo de música calcula por su cuenta la octava de cada respuesta (apila por nombre de nota y usa su propia tabla de posiciones de armadura) y falla si alguna respuesta con notas no pide octava.

## [0.38.1] — 2026-12-06

**Teoría musical sin errores: lo que se pide es lo que se califica.** Revisión completa de la parte musical con tres verificaciones nuevas que leen los pentagramas dibujados como un músico y recalculan cada respuesta desde cero (véase [Verificación, Teoría musical](docs/verificacion.md#teoría-musical)). Corrige las preguntas que daban por buena una respuesta distinta de la pedida o con más de una opción correcta.

### Corregido

- **Escribir armaduras:** «Escribe la armadura de Do mayor» (sin alteraciones) fallaba al verificar. En cualquier sucesión de notas que no fuera una escala ascendente, una nota de más igual a la primera se daba por buena.
- **Conducción de voces:** quintas u octavas por movimiento contrario se calificaban como «quintas paralelas»; ya no se presentan como tales.
- **Acordes de séptima a cuatro voces:** ya no se omite la 5.ª disminuida de un ø7 (sin ella el acorde no se distingue de un m7); solo se omite una 5.ª justa.
- **Dominantes secundarias:** en menor se pedía el «V/vii°», que no existe (el vii° es disminuido y no se toniciza).
- **Acorde pivote:** los distractores podían ser acordes comunes a las dos tonalidades (v o VII de la menor natural, acordes disminuidos), con lo que había varias respuestas correctas.
- **Modulación enarmónica:** los distractores eran tonalidades imposibles (Sol♭♭, Mi♯ o Si♯ menor) que delataban la respuesta; ahora son las otras resoluciones del mismo acorde de séptima disminuida, con su nombre usual.
- **Cadencias:** la frigia y la semicadencia (la frigia es un tipo de semicadencia) ya no aparecen juntas como opciones, en armonía ni al oído.
- **Consonancia de la 4.ª justa:** «disonancia» y «consonancia perfecta» eran ambas en parte correctas junto a la respuesta oficial.
- **Transformaciones del motivo:** se descartan los motivos cuya transformación admite otra lectura (por ejemplo, una disminución que también es retrogradación de la inversión, o una transposición de un motivo simétrico).
- **Tonalidades relacionadas:** ya no se piden ni se ofrecen tonalidades teóricas (Do♭ menor, Re♯ mayor…).
- **Pentagrama:** la armadura se dibujaba desplazada en algunas claves, las líneas adicionales de notas en el pentagrama inferior se mezclaban con las del superior y los unísonos y dobles bemoles se superponían.
- **Vista previa de la respuesta:** una escala descendente escrita sin octavas se dibujaba subiendo; ahora cada nota va a la altura más cercana a la anterior (y los acordes se apilan hacia arriba).
- **Clic en el pentagrama de respuesta:** respeta la armadura (en Re mayor, la 5.ª línea de la clave de sol es Fa♯), salvo que se elija otra alteración; el ♮ la anula.

### Añadido

- `tests/staff-reader.ts` y `tests/music-render.test.ts`: lectura independiente de cada pentagrama dibujado.
- `tests/music-oracle.test.ts`: oráculo que recalcula la respuesta de todas las preguntas de música desde el enunciado, el pentagrama y el audio; falla también si hay más de una opción correcta. Forma parte de `npm run test:music`.
- `tests/e2e/musica-pentagramas.spec.ts`: cada tipo de música en el navegador, en los 4 niveles, con «Siguiente» sin recargar, simulacros de Teoría musical calificados con 10 y el clic en el pentagrama.

## [0.38.0] — 2026-12-06

**Teoría musical, segunda parte: armonía, forma y más oído.** Tres temas nuevos y 13 tipos de ejercicio que completan el temario de armonía del examen de ingreso a la Facultad de Música (UNAM) y a los conservatorios: armonía diatónica a cuatro voces, armonía cromática con modulación, forma y análisis, y cuatro tipos nuevos de entrenamiento auditivo.

### Añadido

- **Armonía diatónica** (4 tipos): grado, cifrado (con inversiones de tríadas y de séptimas) y función tonal de un acorde a cuatro voces; cadencias dentro de una progresión (auténtica perfecta e imperfecta, plagal, semicadencia, rota y, en Difícil, frigia y con el 6/4 cadencial); notas de adorno en una melodía cifrada (de paso, bordadura, apoyatura, retardo, anticipación y escapada); y el error de conducción de voces de un enlace (quintas y octavas paralelas, quinta u octava directa, cruzamiento, separación, sensible duplicada o sin resolver, 7.ª que no baja) o «ninguno».
- **Armonía cromática y modulación** (3 tipos): dominantes secundarias V/x, V7/x, vii°7/x y viiø7/x (escribirlas, reconocerlas y decir a qué acorde resuelven); sexta napolitana y sextas aumentadas italiana, francesa y alemana (escribirlas y reconocerlas en el pentagrama); y modulación a tonalidades vecinas: reconocer la tonalidad nueva en un fragmento a cuatro voces (acorde pivote, V7 y tónica nueva), encontrar el acorde común de dos tonalidades y, en Difícil, modular por el séptimo disminuido enarmónico.
- **Forma y análisis** (2 tipos): transformaciones de un motivo (transposición tonal y real, inversión tonal y real, retrogradación, retrogradación de la inversión, aumentación y disminución), para reconocerlas o escribirlas; formas (binaria, ternaria, rondó, tema con variaciones, binaria redondeada), frase y periodo (paralelo, contrastante, doble) y procedimientos en el pentagrama (repetición, secuencia, ostinato, nota pedal).
- **Entrenamiento auditivo** (4 tipos nuevos): cadencias al oído, grados de la escala después de una cadencia I – IV – V – I (tres notas en Difícil), compás por sus acentos (binario, ternario, cuaternario; simple o compuesto) y comparar una melodía escrita con la que suena para encontrar la nota distinta.
- Motor de armonía a cuatro voces (`src/core/music/harmony.ts`): acordes de cada grado con la sensible en menor, disposiciones que respetan tesituras y duplicaciones, detección de errores de conducción y búsqueda de una realización correcta para cada progresión.
- El audio admite intensidad por nota, para marcar los acentos del compás.
- Glosario: funciones tonales, cadencias, notas de adorno, conducción de voces, dominantes secundarias, napolitana y sextas aumentadas, modulación, transformaciones del motivo, formas y periodo.

### Cambiado

- Unidades de Teoría musical: «Lectura y ritmo», «Intervalos, escalas y tonalidades», «Acordes y armonía» y «Forma y oído».

## [0.37.0] — 2026-12-05

**Teoría musical, primera parte, y una interfaz más ordenada.** Materia nueva con pentagrama dibujado, respuestas con notas y sonido en el navegador, desde lo básico hasta el nivel de los exámenes de ingreso a la Facultad de Música (UNAM) y a los conservatorios. Programación 2 se pospone. El panel lateral muestra ahora solo la materia actual, agrupada por unidades.

### Añadido

- **Materia Teoría musical**, con 7 temas, 23 tipos de ejercicio y los cuatro niveles: lectura en claves, figuras y compases, intervalos, escalas y grados, armaduras y tonalidades, acordes y entrenamiento auditivo (detalle en el README y en el [catálogo](docs/catalogo.md)). Básico usa notas naturales en clave de sol e intervalos mayores, menores y justos; Normal añade la clave de fa y los intervalos descendentes; Intermedio, alteraciones e intervalos aumentados y disminuidos; Difícil, las ocho claves, dobles alteraciones, intervalos compuestos, acordes de séptima y modos.
- **Pentagrama en SVG**, sin fuentes musicales ni archivos externos: claves de sol, fa y do en cualquier línea, armaduras, compases, figuras con plica, corchetes y puntillo, silencios, tresillos, acordes (con las segundas desplazadas), líneas adicionales, barras y textos bajo las notas. Las alteraciones se escriben solo cuando cambian respecto a la armadura o a una alteración anterior del compás. Para los lectores de pantalla se describe por posiciones (línea o espacio), sin revelar los nombres de las notas.
- **Respuestas con notas.** Un campo nuevo acepta `Do# Mi Sol#`, `C#4 E4 G#4`, `fa sostenido`, `Sib3` o `Bb3`; una botonera escribe notas, alteraciones y octavas, y un clic en el pentagrama agrega la nota de esa línea o espacio. Lo escrito se dibuja debajo antes de verificar. La ortografía cuenta: una nota enarmónica, la octava equivocada, el orden cambiado o el bajo equivocado en un acorde son parcialmente correctos, con su explicación.
- **Sonido en el navegador** (Web Audio, sin archivos de audio) para el entrenamiento auditivo: intervalos melódicos y armónicos, acordes arpegiados y juntos y escalas, con el pentagrama en la solución. Funciona sin conexión.
- **Nombres de las notas a elección:** el botón «Do / C» de los ejercicios de música cambia todos los textos, opciones, pentagramas y soluciones entre Do, Re, Mi… y C, D, E…, y se recuerda. El modo sin interfaz muestra los dos («Fa♯4 (F♯4)»), describe el pentagrama en palabras y da las notas del audio.
- Glosario de Teoría musical (alteraciones, nombres, índice acústico, claves, figuras, compás, intervalos, inversión, enarmonía, consonancia, escalas, grados, modos, armadura, tonalidades vecinas, tríadas, cifrado y números romanos).
- Pruebas: `npm run test:music` (teoría, lectura de notas y verificación), comprobación de pentagramas y audio en `test:generators` y prueba de interfaz `musica.spec.ts`.

### Cambiado

- **Panel lateral:** muestra solo la materia actual (la de la página o el ejercicio; en el inicio, la del último ejercicio), con sus temas agrupados por unidad y un selector de materia arriba, también en el móvil. La búsqueda sigue abarcando todas las materias.
- **Inicio más breve:** las tarjetas de las materias, con su descripción y progreso, «Continuar donde te quedaste» y el simulacro. Los temas están en la página de cada materia.
- **Página de materia por unidades** (por ejemplo, en Cálculo, «Límites y derivadas» e «Integración»), con el número de temas y tipos de cada una.
- **Pestañas de materia de la barra superior:** con cinco materias se muestran desde 1100 px de ancho (antes, desde 860 px); por debajo se usa el selector del panel lateral.
- Guía de uso, arquitectura y metadatos de la página (título, descripción) incluyen Teoría musical.
- Al responder una opción múltiple con texto, el identificador de una opción tiene prioridad sobre la etiqueta de otra que sea igual.

## [0.36.0] — 2026-12-05

**Completar el hueco en Python y Rust.** Los ejercicios de elegir lo que falta en un programa (el encabezado de un ciclo, el caso base de una recursión, la comparación de un ordenamiento, los índices válidos de un arreglo, la condición sobre una matriz) estaban solo en C, C++ y Java, porque sus opciones se escribían con la sintaxis de C. Ahora cada opción se escribe también en Python y en Rust.

### Añadido

- **Versión en Python y Rust** de `pl-complete`, `pf-complete`, `po-complete`, `pa-bounds` y `pm-cond`, en los cuatro niveles. En la pestaña de Python, las opciones de «Completar el ciclo» son `for i in range(5, 9)` o `for i in range(0, 11, 2)`; en la de Rust, `for i in 5..9` o `for i in (0..=10).step_by(2)`; las condiciones usan `and` y `or` en Python y `a[j as usize]` en Rust. Al cambiar de pestaña cambian el listado, las opciones, la tabla de la solución y la respuesta (también en el simulacro, en su revisión y en la versión impresa).
- Un ciclo que en Python o Rust se escribe con `while` (por ejemplo, `i *= 2`) deja varios huecos: el valor inicial, la condición y el cambio de `i`. Cada opción los llena en orden, separados por «; », y un comentario al inicio del listado lo indica.
- **Las reglas de cada lenguaje cuentan.** Cada opción se ejecuta con las de Python: un índice negativo no es un error (`a[-1]` es el último elemento) y `//` y `%` redondean hacia abajo. Si por eso una opción hace otra cosa, la tabla de la solución lo muestra y la explicación lo dice (en la burbuja, `a[j - 1]` con `j = 0` lee el último elemento en lugar de salirse del arreglo). Si la opción correcta deja de ser la única, ese ejercicio no se ofrece en Python y la pestaña explica por qué; ocurre en parte de los ejercicios de inserción de `po-complete`, donde `a[j] > t && j >= 0` lee `a[-1]`. Las salidas del arreglo se explican en cada lenguaje: `IndexError` en Python, un `panic` en Rust.
- `pp-alias` tiene versión en Rust en Básico y Normal (`let b = &mut a;`). En Intermedio y Difícil sigue sin ella, porque el verificador de préstamos de Rust no permite esos programas.
- Modo sin interfaz: las opciones incluyen `langLabel` con su texto en Python y Rust, y la respuesta se puede dar con la etiqueta de cualquier lenguaje, con o sin comillas invertidas.
- `npm run verify:programs` llena el hueco con la opción correcta escrita en Python y en Rust y ejecuta esos programas con `python3` y `rustc`. Hay pruebas nuevas en `npm run test:programming` y en la prueba de interfaz de «Completar el ciclo».

### Cambiado

- `pl-complete`, nivel Intermedio: ya no hay una opción con la comparación al revés en los ciclos que bajan (`i <= …`, que no imprime nada), y en los que multiplican todas las opciones multiplican (antes una sumaba). Así todas se escriben igual en Python y Rust. Algunos enlaces de ese nivel abren un ejercicio con otras opciones.
- `pp-alias`, nivel Normal: la copia `c` se hace antes de tomar el alias `b`. La salida es la misma.

## [0.35.0] — 2026-12-05

**Cuatro niveles de dificultad en todos los tipos de ejercicio: Básico, Normal, Intermedio y Difícil.** Muchos ejercicios del antiguo Básico eran demasiado para empezar; ahora ese contenido es el nivel Normal y el nuevo Básico se queda con los casos más directos.

### Añadido

- **Nivel Básico nuevo** (1). Toma los ejercicios más directos del antiguo Básico, sin escribirlos aparte: se dejan fuera las clases de ejercicio más laboriosas de cada tipo (por ejemplo, en `bn-coef` quedan los números combinatorios y la regla de Pascal, y las ecuaciones con factoriales pasan a Normal; en `pw-st`, área, perímetro y horas en minutos) y los datos se eligen inclinados hacia números chicos y las variantes más sencillas (`SimpleRng`). En «Escritura de programas» cada tipo indica qué funciones son básicas: `signo`, `absoluto` y `mayor`; `linea`, `cuentaHasta` y `cuentaRegresiva`; `suma`, `promedio` y `cuentaPares`; `cuentaLetra`, `cuentaVocales` y `cuentaMayusculas`; `sumaTotal`, `sumaRenglon` y `sumaColumna`; `area`, `perimetro` y `aMinutos`; `sumaHasta`, `factorial` y `producto`. El resto empieza en Normal.
- Los botones de nivel muestran al pasar el puntero qué hay en cada uno: casos más directos, un solo procedimiento, combinan ideas o tienen trampas, problemas de examen exigentes.
- Atajo **Alt+4** para el nivel Difícil.
- **Simulacro**: se puede elegir cualquiera de los cuatro niveles; el mixto reparte las preguntas 15 % Básico, 35 % Normal, 30 % Intermedio y 20 % Difícil (antes 30/40/30 con tres niveles). En la dirección, `nivel=basico`, `normal`, `intermedio`, `dificil` o `mixto`; las direcciones guardadas con `nivel=avanzado` abren el nivel Difícil.

### Cambiado

- **Los niveles anteriores se renombran y suben uno**: Básico pasa a ser Normal (2), Intermedio sigue siendo Intermedio (3) y Avanzado pasa a ser Difícil (4). Para una misma semilla, el nivel nuevo d da el mismo ejercicio que el anterior d − 1. Las descripciones del catálogo nombran Normal, Intermedio y Difícil.
- **Progreso guardado**: al abrir la nueva versión, el historial y la dificultad preferida del navegador suben un nivel una sola vez, para que cada ejercicio resuelto siga siendo el mismo. Lo mismo al importar un archivo de progreso o una sesión de la terminal de una versión anterior (el archivo nuevo indica `"levels": 4`). Un simulacro a medias de la versión anterior se descarta, porque sus preguntas ya no coinciden.
- **Enlaces compartidos**: un enlace `#tipo/d/semilla` de una versión anterior no se convierte; con `d = 2` o `3` abre ahora un ejercicio un nivel más fácil que antes (por ejemplo, el antiguo Avanzado `…/3/…` abre Intermedio). Para obtener el mismo ejercicio, sume 1 al nivel.
- Modo sin interfaz: `difficulty` admite de 1 a 4 en la CLI (`--difficulty`, `-d`), en JSON-RPC y en MCP. Sin indicarla, sigue siendo 1 (ahora Básico).
- El catálogo muestra un ejemplo de Básico y otro de Difícil de cada tipo.

## [0.34.0] — 2026-12-05

**Funciones con estructuras** en «Escritura de programas»: el alumno escribe una función que recibe una estructura de campos enteros (o un arreglo de ellas), en cualquiera de los cinco lenguajes, verificada con casos de prueba. La definición de la estructura ya está en el código inicial.

### Añadido

- **Tipo `pw-st`, «Funciones con estructuras»**, con 20 funciones en tres niveles sobre `Punto`, `Rect`, `Hora`, `Alumno` y `Producto`. Básico, una estructura por valor: área y perímetro de un rectángulo, una hora en minutos, el cuadrante de un punto (0 sobre los ejes), el valor de un producto y la distancia «de taxista» entre dos puntos. Intermedio, por referencia: mover un punto, avanzar una hora (con la vuelta después de las 23:59), escalar un rectángulo y vender un producto (solo si alcanza); y recorridos de un arreglo de estructuras: aprobados, promedio, valor del inventario y subir notas con tope de 100. Avanzado: el `id` del mejor alumno (el primero si empatan), buscar un producto por código, ordenar por nota y desempatar por `id`, un descuento por porcentaje a los productos con al menos 10 piezas, el punto más cercano al origen y la hora más temprana.
- **Estructuras en la firma.** Por valor: `struct Punto p` en C, `Punto p` en C++ y Java, `p: Punto` en Rust. Para modificarla: `struct Punto *p` en C (con `p->x` o `(*p).x`), `Punto &p` en C++, el objeto en Java y Python y `&mut Punto` en Rust. Un arreglo: `struct Alumno g[]`, `Alumno g[]`, `Alumno[] g`, una lista de objetos en Python y `&[Alumno]` (o `&mut [Alumno]`) en Rust. En C también se acepta `typedef struct { … } Alumno;`, y en C++ `const Rect &r`.
- **Los cinco analizadores leen estructuras**: la definición (solo campos `int`, que deben coincidir en nombre y orden con el código inicial), los campos en expresiones y asignaciones (`g[i].nota += k`, `p->x++`), variables locales (`struct Alumno t = g[j];`, `Punto q = new Punto(1, 2);`, `Punto(1, 2)` en Python, `Punto { x: 1, y: 2 }` en Rust), asignar una estructura completa y pasarla a funciones auxiliares. En Java y Python `t = g[j]` es otra referencia al mismo objeto, como en el lenguaje real; en Java también `g[j] = new Alumno(…)`. En Python se reconocen el intercambio con tuplas y `for a in g`. En Rust: `#[derive(Clone, Copy)]` (sin él, copiar una estructura es un error, como en `rustc`), `for a in g.iter()`, `g.swap(i, j)`, `g.len()` y las reglas de `mut` y `&mut`.
- Las llamadas de las pruebas muestran cada estructura entre llaves (`ordena({{1, 80}, {2, 50}}, 2)`), y el resultado de una función que modifica estructuras se muestra con sus campos: «el arreglo debe quedar `{{id = 2, nota = 50}, …}`».
- **Mensajes para los errores habituales**: campos distintos o en otro orden, `->` con un elemento del arreglo (`g[j]` es una estructura, no un apuntador) o `.` con un apuntador, `Alumno` sin `struct` en C, una estructura recibida por valor cuando la función debe modificarla, reasignar el parámetro en Python (`p = …` no cambia el objeto de quien llama), falta la clase en Python, falta `#[derive(Clone, Copy)]` en Rust, modificar un parámetro por valor o un `&[X]` en Rust. En Java y Python, si un arreglo de estructuras queda con registros repetidos, el mensaje explica que `t = g[j]` no copia el objeto.
- Pruebas en `npm run test:writing`: 44 casos de los cinco lenguajes (correctos y errores con su mensaje) y las llamadas con llaves; las soluciones de `pw-st` se leen y pasan en los cinco lenguajes y se compilan y ejecutan con gcc, g++, javac, python3 y rustc (`npm run verify:programs`).

### Cambiado

- El intercambio de dos estructuras de un arreglo se lista como intercambio de referencias en Java y Python (`Alumno t = g[j]; g[j] = g[j + 1]; g[j + 1] = t;`), sin crear copias con `new`.
- Con una sola prueba, el mensaje dice «pasa la prueba» en lugar de «pasa las 1 pruebas».
- `npm run verify:programs` incluye las estructuras de la solución en los programas que compila.

## [0.33.0] — 2026-12-05

**Funciones con matrices** en «Escritura de programas»: el alumno escribe una función que recibe una matriz de enteros y la recorre con dos índices, en cualquiera de los cinco lenguajes, verificada con casos de prueba.

### Añadido

- **Tipo `pw-mat`, «Funciones con matrices»**, con 15 funciones en tres niveles. Básico: suma de todos los elementos, cuántos son pares (con negativos), suma de un renglón y suma de una columna. Intermedio: el máximo (con todos negativos), la traza, la diagonal secundaria, el renglón de mayor suma (el primero si hay empate), multiplicar todo por un número (la función modifica la matriz) y la suma del borde sin repetir las esquinas. Avanzado: simétrica, triangular superior, cuadrado mágico (con cuadrados latinos, que fallan solo en las diagonales), transponer en su lugar y puntos silla. Cada ejercicio fija el número de columnas (3 o 4); las pruebas incluyen matrices de un renglón, de ceros, con todos iguales y la identidad.
- **Matrices en la firma.** Se escriben `int m[][3]` en C y C++ (el número de columnas es obligatorio; también `int m[2][3]`), `int[][] m` (o `int m[][]`) en Java, sin tipo en Python (una lista de listas) y `&[[i32; 3]]` en Rust (`&mut [[i32; 3]]` si la función la modifica). Se usan con `m[i][j]`, en expresiones y asignaciones (`m[i][j] += x`, `m[i][j]++`), y se pasan a funciones auxiliares que reciben una matriz con las mismas columnas. En Python también `len(m)` y en Rust `m.len()` (los renglones).
- Las llamadas de las pruebas muestran la matriz con llaves anidadas (`traza({{1, 2}, {3, 4}}, 2)`), y una función que modifica la matriz se compara renglón por renglón: «la matriz debe quedar `{{2, 4, 6}, {8, 10, 12}}` y queda …». Un índice fuera de rango dice si es el del renglón o el de la columna.
- **Mensajes para los errores habituales**: falta el número de columnas en C y C++, `int **m`, columnas distintas de las del enunciado, `m[i]` solo (un renglón completo), una matriz donde se espera un arreglo, `m.length` y `m[i].length` en Java, `m[i].len()` en Rust (se usan los parámetros), recorrer la matriz con `for fila in m` (se piden índices), `sum(m[i])` en Python, `&[Vec<i32>]` o el número de renglones en el tipo de Rust, y modificar una matriz recibida como `&[[i32; C]]`.
- Pruebas en `npm run test:writing`: 14 variantes idiomáticas, 21 errores con su mensaje, el mensaje de la matriz que queda y la llamada con llaves anidadas; las soluciones de `pw-mat` se leen y pasan en los cinco lenguajes y se compilan y ejecutan con gcc, g++, javac, python3 y rustc.

## [0.32.0] — 2026-12-05

**Funciones con cadenas** en «Escritura de programas»: el alumno escribe una función que recibe una cadena y la recorre carácter por carácter, en cualquiera de los cinco lenguajes, verificada con casos de prueba.

### Añadido

- **Tipo `pw-str`, «Funciones con cadenas»**, con 15 funciones en tres niveles. Básico: contar una letra (elegida al azar), las vocales, los dígitos o las mayúsculas. Intermedio: primera y última posición de una letra (o −1), palíndromo con dos índices, suma de los dígitos y número de palabras con espacios repetidos o en los extremos. Avanzado: convertir a entero como `atoi` (con signo y ceros a la izquierda, hasta 2147483647), la palabra más larga, la racha más larga de caracteres iguales, anagramas con 26 contadores, comparar dos cadenas como `strcmp` (−1, 0 o 1) y cuántas letras distintas. Las pruebas incluyen la cadena vacía, mayúsculas que no deben contar y las posiciones extremas.
- **Cadenas en la firma.** Un parámetro cadena se escribe `char s[]` en C (también `char *s` y `const char *s`), `string s` en C++ (también `const string &s` y `std::string`), `String s` en Java, `&str` en Rust, y en Python sin tipo (o `s: str`). Las llamadas de las pruebas se muestran entre comillas: `cuentaVocales("hola mundo")`. Una función puede recibir dos cadenas.
- **C, C++ y Java.** Caracteres con `s[i]`, `s.at(i)` o `s.charAt(i)`; longitud con `strlen` (pide `#include <string.h>`), `s.length()` o `s.size()`; el `'\0'` del final en C y C++ (para `while (s[i] != '\0')`; un índice más allá se informa como fuera de la cadena); variables `char`, la conversión `(char)` y las funciones de `ctype.h` y de `Character` (`isdigit`, `isalpha`, `isalnum`, `isupper`, `islower`, `isspace`, `toupper`, `tolower` y sus equivalentes `Character.isDigit`, `isLetter`…).
- **Python.** `s[i]`, `len(s)`, `for c in s`, variables con un carácter, comparaciones con `'a'` (también encadenadas: `'a' <= c <= 'z'`), `c in "aeiou"`, `ord` y `chr`, y los métodos de un carácter (`isdigit`, `isalpha`, `isalnum`, `isupper`, `islower`, `isspace`, `upper`, `lower`). Una función auxiliar que recibe la cadena o uno de sus caracteres se reconoce por su uso.
- **Rust**, con las reglas del compilador: `s.len()`, `s.as_bytes()[i]` (un `u8`, que se compara con `b'a'`), `let b = s.as_bytes();`, `for c in s.chars()`, `for b in s.bytes()` y `for &b in s.as_bytes()`, parámetros y variables `char`, `"aeiou".contains(c)`, `as i32`, `as u8`, `as char` (solo desde un `u8`) y los métodos de `char` y `u8` (`is_ascii_digit`, `is_alphabetic`, `to_ascii_uppercase`…). No deja comparar un `u8` con un `char` ni operar con caracteres sin convertirlos, como `rustc`.
- **Mensajes para los errores habituales**: `s[i]` en Java (se usa `charAt`), indexar una cadena en Rust (`as_bytes()[i]` o `chars()`), `to_digit` y `nth` en Rust (devuelven un `Option`), rebanadas y métodos de cadena en Python (`s[::-1]`, `s.count`), modificar la cadena (en Python es inmutable), `strlen` sin `string.h` o en C++, comparar un carácter con un número en Python (se usa `ord`), y una función que devuelve `char`.
- Pruebas en `npm run test:writing`: las variantes idiomáticas de cada lenguaje, 23 errores con su mensaje, el `'\0'` y la llamada con comillas; las soluciones de `pw-str` se leen y pasan en los cinco lenguajes y se compilan y ejecutan con gcc, g++, javac, python3 y rustc (`npm run verify:programs`).

### Cambiado

- El código del alumno puede usar la longitud de una cadena directamente en una condición (`i < strlen(s)`, `i < s.length()`); los programas generados la siguen guardando antes en un `int`, para que compilen sin avisos.
- Un carácter entre comillas simples en el código del alumno es un `char` (antes, su código como `int`), así que se imprime como carácter y se guarda en una variable `char` sin conversión.

## [0.31.0] — 2026-12-05

**Simulacro de examen**: preguntas de varios temas de una materia, con tiempo límite y sin pistas ni soluciones, que se califican al final de 0 a 10. También se puede imprimir (o guardar en PDF) con su clave de respuestas.

### Añadido

- **Configuración** (`#simulacro`, también desde el inicio, la página de cada materia y el panel lateral): materia, temas, número de preguntas (5 a 20), nivel (básico, intermedio, avanzado o mixto: 30 % / 40 % / 30 %) y tiempo, con una duración sugerida (unos 6 minutos por pregunta; 8 en Programación) o sin límite.
- **Preguntas como en un examen real.** Se reparten parejas entre los temas elegidos, con tipos distintos dentro de cada tema mientras alcancen, y se ordenan por tema en el orden del programa. La dirección (`#simulacro/calculo?temas=limits,derivatives&n=8&nivel=mixto&min=45&semilla=…`) determina el examen: compartirla da a otra persona exactamente las mismas preguntas.
- **Examen con reloj.** Barra fija con el tiempo restante (avisos a los 10, 5 y 1 minutos; en rojo los últimos 5), navegación entre preguntas con su estado (respondida, marcada para revisar), «Anterior» y «Siguiente». Las respuestas se guardan al escribirlas, también el código de cada lenguaje: si se recarga o se cierra la página, el examen continúa donde estaba y el reloj sigue corriendo. Al acabarse el tiempo se entrega solo (aunque la página estuviera cerrada, a la hora límite).
- **Entrega con confirmación**, que enumera las preguntas sin responder y las marcadas, con enlaces a cada una. El código inicial sin cambios cuenta como sin responder.
- **Resultados:** calificación de 0 a 10 (correcta 1 punto, correcta pero incompleta ½; se aprueba con 6), conteo por resultado, tiempo empleado, puntos por tema y la revisión de cada pregunta: el enunciado, la respuesta del alumno, el motivo del verificador, la respuesta correcta y la solución paso a paso. Desde ahí, otro simulacro igual con preguntas nuevas, resolver de nuevo el mismo, imprimirlo o copiar el enlace. Las preguntas respondidas cuentan en el progreso como intentos.
- **Historial** de los últimos 20 simulacros en la página de configuración, con su calificación y un enlace para volver a presentarlos.
- **Versión para imprimir** (`#simulacro/imprimir/…`): hoja con nombre, fecha y calificación, cada pregunta con su espacio para responder (las opciones y las partes de las demostraciones, enumeradas) y, en hoja aparte, la clave de respuestas, opcionalmente con las soluciones paso a paso. «Guardar como PDF» en el cuadro de impresión da el archivo.
- Pruebas `npm run test:exam` (dirección, plan de preguntas en todas las materias, tamaños, niveles y semillas, sesión, reloj, calificación, historial y validación de lo guardado; también en la integración continua) y `tests/e2e/simulacro.spec.ts` (configuración, examen sin pistas, recarga, entrega, calificación 5 y 10, tiempo agotado con reloj simulado, código, impresión y accesibilidad).

### Cambiado

- Durante el simulacro, los atajos que abren o resuelven ejercicios (Alt+N, Alt+H, Alt+S, Alt+M, Alt+1–3) no hacen nada; Alt+K, Alt+P y Alt+G siguen disponibles.
- El enunciado de un ejercicio es un componente propio (`statement.ts`), y los campos de respuesta pueden guardarse y restaurarse tal cual se escribieron (`snapshot` y `restore`).

## [0.30.1] — 2026-12-05

Revisión de la presentación: las fórmulas de las soluciones se escriben como las escribiría un profesor.

### Corregido

- **Coeficiente 1 delante de una variable o una función.** La regla del producto con $e^{-x}$ mostraba $v' = -1e^{-x}$ y la respuesta $-1e^{-x}(\dots)$ (ahora $-e^{-x}$); también la recta tangente con exponencial ($-1e^{-x + 1}$), el dominio con $-1x \ge 9$, la ecuación $d^2 + 1d - 12 = 0$ en los medios geométricos, el término independiente del binomio ($x^{1(10 - k)}\cdot x^{-1k}$, ahora $x^{10 - k}\cdot x^{-k}$), el sistema de los coeficientes consecutivos ($= 1k$) y un mensaje de las raíces conjugadas ($-1r$).
- **Paréntesis sobrantes.** Un número positivo ya no va entre paréntesis bajo un exponente o tras una función: $9^{\frac{3}{2}}$ y $\ln 9$ en el cambio de límites de la sustitución (antes $\left(9\right)^{\frac{3}{2}}$), $3^{n}$ en las desigualdades de Bernoulli, $\cos\left(1^{2}\right)$ en el teorema fundamental, $i^{2}$ en las sumas de Riemann con $x_i = i$ y $\pm 2$ en las raíces cuadradas de un complejo. $e^{1}$ se escribe $e$.
- **Sumas de negativos.** $\frac{-4}{r} + -4 + -4\,r$ en los tres números en progresión geométrica se escribe $-\frac{4}{r} - 4 - 4r$, y en los ciclos que calculan una sucesión, `t = t * 3 + (-1)` (y `+ -1` en Python) es ahora `t = t * 3 - 1`, sin `+ 0` cuando no se suma nada.
- La suma geométrica con denominador $1$ ya no repite $\frac{-4092}{1}$, y $r^{1}$ se escribe $r$ en el término de una progresión geométrica.
- Las trampas de alias en estructuras y clases nombran el objeto del programa (`struct Cuenta *r = &b`, `r = g[2]`) en lugar de un `struct ... *r = &a` fijo, y la de la función que recibe por referencia habla de su parámetro.

### Añadido

- Prueba `npm run test:format` (también en la integración continua): recorre los enunciados, pistas, soluciones y mensajes de todos los tipos de Álgebra superior y Cálculo y falla si encuentra un coeficiente 1 delante de una variable o una función, un entero positivo entre paréntesis bajo un exponente o tras una función, «+ -4» o un exponente 1 sobre una variable. Con el código anterior encontraba 212 casos.

## [0.30.0] — 2026-12-05

Programación 1 suma **Rust** como quinto lenguaje, junto a C, C++, Java y Python: en los listados de todos los temas y en la escritura de programas.

### Añadido

- **Pestaña Rust** en los programas de los diez temas. La versión en Rust se escribe a partir del mismo programa: `i32`, `f64` y `char` con conversiones explícitas (`as`), `let` y `let mut` solo donde la variable cambia, `for` con rangos (`0..n`, `(a..=b).rev()`, `.step_by(k)`), `do-while` como `loop` con `break`, `switch` como `match`, arreglos como `&[i32]` o `&mut [i32]`, paso por referencia con `&mut i32` y estructuras como `struct` con `#[derive(Clone, Copy)]` y métodos en un `impl`. Como la división entera y el residuo truncan hacia cero igual que en C, la salida es la misma. Cuando no hay versión equivalente, la pestaña dice por qué (sobre todo, lo que el verificador de préstamos de Rust no permite, como usar una variable mientras un apuntador a ella la modifica; también `a++` dentro de una expresión y `switch` con caídas) y muestra el programa en C. El 73 % de los ejercicios tiene versión en Rust; 25 de los 38 tipos, en todas sus variantes.
- **Escritura de programas en Rust**: el editor tiene la pestaña Rust con la firma (`fn suma(a: &[i32], n: i32) -> i32`, o `&mut [i32]` si la función modifica el arreglo) ya escrita. El código se lee con un analizador de Rust propio (`let` y `let mut`, también con sombreado; `if` como valor y la expresión final sin `return`; `while`, `loop`, `for` sobre un rango o sobre `a.iter()`; `[0; N]` y `vec![0; n]`; `a.swap(i, j)`, `x.abs()`, `a.max(b)`, `std::cmp::min`, `len()`, `i32::MAX`; `print!` y `println!` con `{}` y `{nombre}`; `"*".repeat(n)`) y se ejecuta con las mismas pruebas. Como el compilador, rechaza las condiciones que no son `bool`, modificar una variable declarada sin `mut`, escribir en un `&[i32]` y pasar un arreglo sin `&mut`, con la línea, la columna y la corrección.
- En el modo sin interfaz, `lang` admite `"rs"` (o `"rust"`), el código inicial incluye `starter.rs` y los listados en Markdown agregan la versión en Rust (o la razón de que no la haya).

### Cambiado

- La verificación de programas (`npm run verify:programs`, también en la integración continua) compila además con `rustc` cada versión en Rust, sin optimizar para que un desbordamiento detenga el programa, y compara su salida con la respuesta oficial.

## [0.29.0] — 2026-12-05

Programación 1 suma **Python** como cuarto lenguaje, junto a C, C++ y Java: en los listados de todos los temas y en la escritura de programas.

### Añadido

- **Pestaña Python** en los programas de los diez temas. La versión en Python se escribe a partir del mismo programa (división entera con `//`, `for` con `range`, `do-while` como `while True` con `break`, `switch` como `match`, estructuras como clases, paso por referencia con una lista de un elemento) y solo se muestra si da exactamente la misma salida: el intérprete la ejecuta con las reglas de Python y la verificación de programas la corre con `python3`. Cuando no hay versión equivalente, la pestaña dice por qué (por ejemplo, con números negativos `//` y `%` redondean hacia abajo en Python; `a++` dentro de una expresión no existe; las opciones de «completar» están escritas con la sintaxis de C) y muestra el programa en C. Alrededor del 80 % de los ejercicios de lectura tiene versión en Python; 29 de los 38 tipos, en todas sus variantes.
- **Escritura de programas en Python**: el editor tiene la pestaña Python con la firma `def …:` ya escrita, y Enter sangra después de «:». El código se lee con un analizador de Python propio (funciones auxiliares, `if`/`elif`/`else`, `while`, `for` con `range` o sobre una lista, asignación múltiple como `a, b = b, a + b`, listas con `[0] * n`, `len`, `abs`, `max`, `min`, la expresión condicional, `print` con `sep`, `end` y f-strings, repetición de cadenas como `"*" * i` y variables de texto que se van juntando con `+=`) y se ejecuta con las mismas pruebas, con `//` y `%` de Python. Los errores dicen la línea y la columna y explican las diferencias con C (`/` da decimales, no existe `++`, tabuladores en la sangría, índices negativos, `and`/`or` con números).
- Un ejercicio de escritura no se ofrece en Python si la misma solución daría otro resultado en alguna prueba (números negativos con `//` o `%`).
- En el modo sin interfaz, `lang` admite `"py"`, el código inicial incluye `starter.py` y los listados en Markdown agregan la versión en Python (o la razón de que no la haya).

### Cambiado

- La verificación de programas (`npm run verify:programs`, también en la integración continua) ejecuta además con `python3` cada versión en Python.

## [0.28.0] — 2026-12-04

Programación 1 suma su décimo tema: **Escritura de programas**. Hasta ahora los ejercicios eran de lectura (rastrear, predecir la salida, completar); ahora el alumno escribe la función en C, C++ o Java y se califica con casos de prueba, en el navegador y sin conexión.

### Añadido

- **Programación 1 · Escritura de programas**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Funciones numéricas** (devuelven un `int`): mayor de tres, valor absoluto, signo, año bisiesto, días del mes, mediana de tres; suma y cantidad de dígitos, invertir un número, factorial, potencia, divisores, MCD, suma de un rango; ¿es primo?, ¿es perfecto?, Fibonacci, pasos de Collatz, capicúas, combinaciones y suma de primos.
  - **Patrones e impresión** (se compara la salida, línea por línea): contar, pares, cuenta regresiva, tabla de multiplicar, una línea de asteriscos; triángulos, rectángulos, filas de números, divisores; pirámide centrada, cuadrado hueco, tablero, X y triángulo de Floyd.
  - **Funciones con arreglos**: suma, máximo, mínimo, promedio, cuántos cumplen una condición; posición del máximo, apariciones, ¿está ordenado?, invertir y rotar en el lugar; ordenar, mover los ceros al final, segundo mayor, el más frecuente, búsqueda binaria y la suma consecutiva máxima.
  - **Funciones recursivas** (la función debe llamarse a sí misma): factorial, suma hasta n, potencia, producto por sumas; dígitos, MCD, Fibonacci, imprimir en binario; suma, máximo y apariciones en un arreglo, palíndromos, combinaciones y Torres de Hanói.
- **Editor de código** con la firma ya escrita en cada lenguaje, pestañas C, C++ y Java (un borrador por lenguaje), números de línea, sangría con Tab, Enter que conserva la sangría, «}» que la quita, Ctrl + Enter para verificar y el botón «Código inicial».
- **Verificación con casos de prueba**: el código se analiza (los errores dicen la línea y la columna, y también lo que el lenguaje elegido no compilaría, como una condición entera en Java) y se ejecuta con todas las pruebas, incluidos los casos extremos. Si una falla, se muestra la llamada, lo esperado y lo obtenido, y cuántas pasan; un ciclo que no termina, un índice fuera del arreglo y una recursión sin caso base se explican como tales. Si solo difieren los espacios, la respuesta es parcial.
- La solución explica la idea, trae un programa completo con `main` en cada lenguaje y la tabla de todas las pruebas.
- 3 entradas nuevas en el glosario (236 en total): firma de una función, caso de prueba y caso base.
- En el modo sin interfaz, la respuesta es `{ "main": "<código>", "lang": "c" | "cpp" | "java" }` y la vista del ejercicio incluye el código inicial (`answer.starter`).

### Cambiado

- El verificador de código se descarga solo al abrir un ejercicio de escritura; el resto de la aplicación no crece.

## [0.27.0] — 2026-12-04

Programación 1 suma su noveno tema: **Búsqueda y ordenamiento**, en C, C++ y Java. Con él queda completo el temario de comprensión y rastreo; lo siguiente es la escritura de programas calificados con casos de prueba.

### Añadido

- **Programación 1 · Búsqueda y ordenamiento**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Búsqueda lineal:** buscar con `break` (primera aparición) o sin él (última), contando comparaciones; funciones `busca` (posición o −1) y `cuenta`, o la búsqueda con el error clásico de devolver −1 en un `else` dentro del ciclo; búsqueda en un arreglo ordenado que se detiene en el primer elemento no menor que `x`, con el cortocircuito de `i < n && a[i] < x`. Trampas: con o sin `break`, posiciones contadas desde 1, la función con o sin el error y `<=` en lugar de `<`.
  - **Búsqueda binaria:** el programa imprime `lo`, `mid` y `hi` en cada vuelta; un valor que está, uno que no está (y dónde iría: `lo` al terminar), y la primera aparición en un arreglo con repetidos. Trampas: redondear `mid` hacia arriba, `while (lo < hi)` y detenerse en la primera coincidencia. La solución trae la tabla de vueltas con la decisión de cada una.
  - **Ordenamiento paso a paso:** el arreglo después de cada pasada de la burbuja, la selección o la inserción; la burbuja con salida temprana; la selección descendente sobre arreglos paralelos (identificador y nota) y la que solo cuenta los intercambios necesarios. Trampas: la salida de los otros algoritmos con los mismos datos, la burbuja sin `break`, intercambiar solo las notas y contar un intercambio por pasada. La solución explica qué hace cada pasada.
  - **Completar el algoritmo** (opción múltiple): la comparación de la burbuja o de la selección; la condición del `while` de la inserción (`j > 0` nunca compara con `a[0]`; `a[j] > t && j >= 0` lee `a[-1]`); una línea de la búsqueda binaria (`lo <= hi`, `lo = mid + 1`, `hi = mid - 1`). La solución dice qué hace el programa con cada opción, incluidos los ciclos que no terminan y los índices fuera de rango.
- 6 entradas nuevas en el glosario (233 en total): búsqueda lineal, el resultado −1, búsqueda binaria, burbuja, selección e inserción.

### Cambiado

- Los commits del repositorio, incluidos los anteriores, están a nombre de omarPVP123131 (con su correo `noreply` de GitHub). El contenido, las fechas, los mensajes y las etiquetas no cambiaron.

## [0.26.0] — 2026-12-04

Programación 1 suma su octavo tema: **Estructuras y clases**, en C, C++ y Java. Los tres lenguajes difieren justo en lo que más se pregunta: en C y C++ asignar una estructura (o pasarla por valor) copia todos sus campos, mientras que en Java `Punto q = p;` da otro nombre al mismo objeto. Por eso el listado de Java hace las copias con `new` y lo explica en un comentario, y la salida es la misma en los tres.

### Añadido

- **Programación 1 · Estructuras y clases**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Copia y alias de estructuras:** copiar una estructura y modificar la copia; una copia y un alias (`struct Rect *r = &a` en C, `Rect &r = a` en C++, `Rect r = a` en Java) del mismo objeto; un arreglo de estructuras con una copia y un alias de un elemento. Trampas: la salida si la copia compartiera el objeto y si el alias fuera una copia. La solución trae una tabla de objetos: el valor de cada uno después de cada instrucción, o a cuál se refiere.
  - **Arreglos de estructuras:** contar aprobados (con `>=`) y promediar; el producto con el mayor y el menor `precio * cantidad`, con empates; ordenar registros completos con burbuja. Trampas: `>` en lugar de `>=`, el empate resuelto al revés e intercambiar solo las notas (los datos se separan de su dueño).
  - **Estructuras y funciones:** una función que recibe la estructura por valor (devuelve una copia escalada) frente a una que la recibe por referencia (`struct Rect *p` en C, `Rect &p` en C++; en Java el objeto mismo); área y perímetro por valor y crecer por referencia; arreglos de estructuras como parámetro y un elemento pasado por valor. Trampas: la salida si el paso por valor compartiera el objeto y si la referencia fuera una copia.
  - **Clases y métodos:** `c.deposita(50)` en C++ y Java; en C, una estructura y funciones que reciben su dirección, `deposita(&c, 50)`. Una cuenta con retiros que revisan el saldo o un contador circular; dos cuentas con una copia de respaldo, una referencia y transferencias; un arreglo de cuentas con transferencias en cadena. Trampas: el retiro sin revisar el saldo, el contador sin reinicio, la copia compartida y la referencia tomada por copia. La solución trae la tabla de llamadas a métodos y la de objetos.
- 5 entradas nuevas en el glosario (227 en total): estructura, campo (`.` y `->`), copia de una estructura, arreglo de estructuras, y clase y método.

### Cambiado

- El intérprete admite estructuras y clases con campos `int`: declaración con valores o en arreglo, campos por nombre, por apuntador o referencia y desde un método, copias, alias, intercambio de registros, parámetros por valor, por referencia y arreglos de estructuras, y métodos (funciones con `struct S *self` en C). Rechaza reemplazar o intercambiar un objeto al que se refiere un alias, y una llamada que modifica un objeto que la misma instrucción lee (en C el orden de evaluación no está definido). Las opciones `copyStructs` y `shareStructs` calculan las trampas y `RunResult.mem` guarda también los objetos.

## [0.25.0] — 2026-12-04

Programación 1 suma su séptimo tema: **Apuntadores y referencias**, en C, C++ y Java. Cada lenguaje lo escribe distinto y los ejercicios lo muestran en cada pestaña: en C se usan apuntadores (`int *p = &a`, `*p`, `void f(int *x)` y la llamada `f(&a)`); en C++, referencias (`void f(int &x)` y la llamada `f(a)`); en Java, que no tiene apuntadores ni paso por referencia de un `int`, la variable que se comparte es un arreglo de un elemento y el apuntador, otra referencia al mismo arreglo (el listado lo explica en un comentario).

### Añadido

- **Programación 1 · Apuntadores y referencias**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Apuntadores:** modificar una variable a través de `*p` y cambiar a dónde apunta `p`; copiar el valor (`int x = *p`) frente a guardar la dirección; dos apuntadores al mismo lugar y `p == q` (compara direcciones); intercambiar apuntadores frente a intercambiar valores; apuntadores a arreglos con `*(p + i)`. Trampas: la salida si el apuntador guardara una copia del valor, el intercambio confundido y el apuntador que «sigue» en el arreglo anterior. La solución trae una tabla de memoria: el valor de cada variable y a cuál apunta cada apuntador después de cada instrucción.
  - **Paso por referencia:** un parámetro por referencia junto a uno por valor; el intercambio que sí intercambia; funciones con dos resultados (cociente y residuo, menor y mayor); la misma variable en dos parámetros (alias) y contadores por referencia dentro de un ciclo. Trampa: la salida si faltara el `&` (C++) o el `*` (C).
  - **Arreglos y alias:** `int *b = a` (`int[] b = a` en Java) no copia el arreglo; una función que reasigna su parámetro a un arreglo local (desde ahí sus cambios ya no llegan a main, el error clásico de Java); intercambiar apuntadores a arreglos en main o dentro de una función. Trampas: el alias tomado por copia, la reasignación tomada por copia del contenido y el intercambio de contenidos.
  - **Arreglos y referencias en funciones:** duplicar un arreglo con `*(x + i)` y devolver la suma por referencia; posición y valor del máximo; compactar un arreglo y actualizar su tamaño por referencia. Trampa: la salida si las variables `int` se pasaran por valor.
- 4 entradas nuevas en el glosario (222 en total): apuntador, desreferenciar, paso por referencia y alias de un arreglo.

### Cambiado

- El intérprete admite variables compartidas, apuntadores a ellas y a arreglos, `*(p + i)`, comparación de apuntadores y parámetros por referencia (`int *x` en C, `int &x` en C++, arreglo de un elemento en Java). Rechaza `&` sobre una variable que no se comparte, `int *p = a` con `a` entero (falta el `&`) y reasignar un arreglo. Un parámetro arreglo se puede reasignar, como en los tres lenguajes. La opción `refAsValue` calcula la trampa del `&` olvidado y `RunResult.mem` guarda la memoria después de cada instrucción de main.

## [0.24.0] — 2026-12-04

Programación 1 suma su sexto tema: **Matrices**, en C, C++ y Java.

### Añadido

- **Programación 1 · Matrices**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Llenar matrices:** fórmulas en i y j (numerar casillas, tabla de multiplicar), con la trampa de intercambiar filas y columnas; identidad, tablero, triangulares (trampa: el otro triángulo), diagonal secundaria y borde; triángulo de Pascal, caminos en una cuadrícula y serpentina.
  - **Recorridos de matrices:** suma de filas o de columnas (trampa: la otra), máximo con su fila y columna (trampas: contar desde 1, invertir fila y columna); diagonales, triángulo superior o inferior (trampas: el otro triángulo, incluir la diagonal) y recorrido por columnas; transponer en el lugar desde `j = i + 1` o, con el error clásico, desde `j = 0` (la matriz vuelve a ser la original), producto de matrices y rotar 90° (trampas: el giro al revés y la transpuesta).
  - **Condiciones sobre índices:** elegir la condición sobre i y j que dibuja una figura en una matriz con los números 1 … n²: diagonales, triángulos, filas y columnas; la X, los triángulos de la diagonal secundaria, filas pares y tablero; borde, interior, banda y cuartos. La solución dice qué figura selecciona cada opción.
  - **Matrices y funciones:** el parámetro se escribe `int m[][3]` en C y C++ (el compilador necesita las columnas) e `int[][] m` en Java; escalar la matriz, sumar una fila e intercambiar filas, sumas acumuladas por fila seguidas de sumas por columna. Trampa: la salida si la matriz se copiara.
- Las soluciones muestran la matriz como tabla con los índices de fila y columna.
- 4 entradas nuevas en el glosario (218 en total): matriz, elemento de una matriz, diagonales y matriz como parámetro.

### Cambiado

- El intérprete admite matrices de `int` (con valores iniciales o de ceros) y parámetros matriz con su número de columnas. Revisa cada índice con su propio límite: `m[0][cols]` se rechaza aunque en la memoria de C caería en la fila siguiente.
- Una matriz larga se escribe con una fila por línea en los listados.
- Las opciones de código largas (como las condiciones de Matrices) se parten en varias líneas dentro de su botón en vez de salirse de él.

## [0.23.0] — 2026-12-04

Programación 1 suma su quinto tema: **Arreglos y cadenas**, en C, C++ y Java. Es el primer tema donde los tres lenguajes se escriben de forma visiblemente distinta (`int a[]` frente a `int[] a`, `char s[]` frente a `string` y `String`, `s[i]` frente a `s.charAt(i)`), y los ejercicios lo muestran en cada pestaña.

### Añadido

- **Programación 1 · Arreglos y cadenas**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Recorridos de arreglos:** suma, máximo y su posición (con la trampa de contar desde 1), índices pares y `a[a[1]]`; sumas acumuladas en el mismo arreglo (trampa: usar los valores originales), la «copia hacia adelante» que repite el primer elemento (trampa: creer que recorre a la derecha) y conteos en un arreglo de ceros; invertir en el lugar hasta `n / 2` o, con el error clásico, hasta `n`, una pasada de burbuja (trampa: creer que ordena todo) y los récords. La solución rastrea el ciclo con el contenido del arreglo en cada vuelta.
  - **Índices válidos:** elegir el encabezado del for que produce una salida dada sin salirse del arreglo (recorrido completo, índices pares, al revés, vecinos `a[i + 1] − a[i]` y simétricos `a[i] + a[n − 1 − i]`), entre opciones con `i <= n`, empezar en 1 o bajar desde `n`. La solución explica qué pasa con un índice fuera de rango en cada lenguaje: `ArrayIndexOutOfBoundsException` en Java, comportamiento no definido en C y C++.
  - **Arreglos como parámetros:** una función que modifica los elementos y su parámetro `n`; intercambiar dos elementos del arreglo (funciona) frente a intercambiar dos `int` (no funciona); llamadas repetidas sobre el arreglo ya modificado. Trampas: la salida si el arreglo se copiara como un `int` y, en el nivel intermedio, si los `int` también cambiaran.
  - **Cadenas y caracteres:** longitud, primer y último carácter y posiciones de una letra (trampas: contar desde 1 y contar el carácter nulo); imprimir al revés contando vocales, palíndromos con dos índices y clasificar caracteres por rangos; cifrado César (trampa: olvidar el `% 26`), convertir `"4096"` en número con `s[i] - '0'`, frecuencias con `f[s[i] - 'a']++` y contar palabras con `s[i - 1]` protegido por el cortocircuito. La solución muestra la tabla de índices de la cadena y, cuando hace falta, los códigos ASCII.
- 5 entradas nuevas en el glosario (214 en total): arreglo, índice de un arreglo, arreglo como parámetro, cadena de caracteres y carácter.
- `SOLO=pa- npm run verify:programs` verifica solo los tipos cuyo id empieza con ese prefijo.

### Cambiado

- El intérprete de Programación 1 admite el tipo `char`, arreglos de `int` (con valores iniciales o de ceros) y cadenas de solo lectura. Un arreglo pasado a una función es el mismo arreglo (la opción `copyArrays` simula la copia para calcular la trampa) y rechaza los índices fuera de rango, así que ningún ejercicio depende de un comportamiento no definido. La longitud de una cadena solo se guarda en un `int` (`int n = strlen(s);`): compararla o imprimirla directamente produce avisos de signo en gcc y g++.
- El emisor escribe cada lenguaje con su forma: `#include <string.h>` en C solo si se usa `strlen`, `#include <string>` en C++ solo si hay cadenas, `printf` con `%c` para los caracteres.
- Las tablas de rastreo pueden incluir columnas con el contenido de arreglos.

## [0.22.0] — 2026-12-03

Programación 1 suma su cuarto tema: **Funciones y recursión**, en C, C++ y Java como los demás.

### Añadido

- **Programación 1 · Funciones y recursión**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Llamadas y valor de retorno:** salida de programas con funciones sin ciclos (cuadrado, mayor, valor absoluto, lineal, signo) llamadas con expresiones y llamadas anidadas; funciones con ciclos (suma, factorial, potencia, cifras, divisores, primos, mcd) llamadas dentro de un for; funciones que llaman a otras (mcm con mcd, contar primos, raíz digital, combinaciones) y funciones void que imprimen.
  - **Paso por valor y alcance:** resultados descartados frente a asignados, el intercambio que no intercambia (también con los argumentos cruzados), variables locales con el mismo nombre que las de main, una función que llama a otra y un contador de for pasado a una función. Si la respuesta es la salida que daría el paso por referencia, el mensaje lo explica.
  - **Recursión:** el valor que devuelve una función recursiva (factorial, suma, potencia, cifras, mcd, Fibonacci, mitades), con las trampas del caso base corrido; el orden de la salida cuando se imprime antes o después de la llamada recursiva (cuentas, cifras al revés, binario), con la trampa del orden invertido; dos llamadas recursivas (árbol de Fibonacci, Hanoi) y una función que imprime y devuelve.
  - **Completar la función:** la expresión que devuelve una función, la condición del caso base o el paso recursivo, entre opciones con errores típicos (incluidas recursiones que no terminan).
- Las soluciones de funciones incluyen una **tabla de llamadas**: cada llamada en el orden en que empieza, con sangría según la profundidad, lo que devuelve y lo que imprime.
- La respuesta de tipo salida admite **trampas**: salidas de errores típicos con su propia explicación.
- 4 entradas nuevas en el glosario (209 en total): definición de una función, valor de retorno, función void y recursión.

### Cambiado

- El intérprete de Programación 1 admite funciones con parámetros por valor, variables locales, `return` y recursión. Rechaza, además, lo que no daría la misma salida en los tres lenguajes: dos llamadas en la misma expresión cuando alguna imprime (el orden no está definido en C), una función que imprime llamada dentro de una impresión (C++ imprime lo anterior antes de llamarla), una función que termina sin `return` y la recursión que no termina.
- El verificador con compiladores reales también comprueba los programas con funciones (javac exige que toda función devuelva un valor en todos los caminos).
- Pruebas de accesibilidad: si las únicas infracciones de axe son de contraste de color, se espera a que terminen las animaciones y se repite el análisis (un aviso que aparece durante el análisis daba fallos intermitentes; un contraste insuficiente de verdad sigue fallando).

## [0.21.1] — 2026-12-03

### Corregido

- Programación 1: en Evaluar expresiones, Tipos y conversiones, Asignaciones e incrementos, Operadores lógicos y Conteo de iteraciones, el listado era un fragmento sin `main` y su texto era idéntico en C, C++ y Java, así que cambiar de pestaña no cambiaba nada. Ahora todos los ejercicios muestran el programa completo en cada lenguaje (`#include <stdio.h>` e `int main(void)`, `#include <iostream>` e `int main()`, `public class Main`), y una prueba comprueba que los tres listados son distintos y tienen `main`.

## [0.21.0] — 2026-12-03

Nueva materia: **Programación 1**, con C, C++ y Java. Cada ejercicio muestra el mismo programa en los tres lenguajes y su salida es la misma en los tres. Esta versión trae ejercicios de lectura y rastreo de programas; la escritura de programas completos, calificados con casos de prueba, vendrá después.

### Añadido

- **Programación 1 · Tipos, operadores y expresiones**, con tres tipos de ejercicio y tres niveles cada uno:
  - **Evaluar expresiones enteras:** precedencia, división entera y residuo, también con negativos (`-7 / 2` vale `-3` y `-7 % 2` vale `-1`), y paréntesis que cambian el orden. La solución reduce la expresión paso a paso.
  - **Tipos y conversiones:** `int` y `double`, `(int)` que trunca hacia cero, la división entera que se hace antes de guardar el resultado en un `double` y declaraciones que dependen de las anteriores.
  - **Asignaciones e incrementos:** `+=` y las demás asignaciones compuestas, `x++` frente a `++x` dentro de una expresión e intercambios de variables, con tabla de rastreo.
- **Programación 1 · Estructuras de decisión**:
  - **if, else if y else:** cadenas por rangos (también con ramas que nunca se alcanzan), divisibilidad, ifs separados que modifican las variables, ifs anidados con `&&`, `||` y `!`.
  - **Operadores lógicos y cortocircuito:** verdadera o falsa por condición, precedencia de `&&` sobre `||` y leyes de De Morgan; en el nivel avanzado, `++` y `--` en el lado derecho de `&&` o `||`, que solo se ejecutan si hace falta.
  - **switch y break:** el `case` al que salta la ejecución, `default` (también en medio), etiquetas agrupadas, `case` sin `break` que continúan en los siguientes y un `switch` dentro de un `for`.
- **Programación 1 · Ciclos**:
  - **Conteo de iteraciones:** cuántas veces se ejecuta el cuerpo y con qué valor queda el contador, con pasos constantes, ciclos que bajan, multiplican o dividen el contador, ciclos anidados con límites que dependen del externo y un while con dos variables que se acercan.
  - **Rastreo de ciclos:** salida de sumas parciales, factoriales, múltiplos, dígitos de un número (suma, inversión), algoritmo de Euclides, Collatz, potencias, do-while (que se ejecuta al menos una vez) y ciclos con `break` y `continue`.
  - **Ciclos anidados y patrones:** rectángulos, triángulos y pirámides de símbolos o de números, tablas de productos, tableros y diagonales, y patrones con `break` o `continue` en el ciclo interno.
  - **Completar el ciclo:** el encabezado de un for que produce una salida dada, entre opciones con los errores típicos (`<` en lugar de `<=`, otro valor inicial, otro paso); en el nivel avanzado, el ciclo interno de un patrón.
- Nuevo tipo de respuesta: **la salida de un programa**, escrita en un área de texto (Enter agrega una línea y Ctrl + Enter verifica). Se compara línea por línea; los espacios al final de una línea y los saltos de línea finales no cuentan. Si solo fallan los espacios o los saltos de línea, la respuesta es parcial; si no, el mensaje indica la primera línea distinta o si faltan o sobran líneas.
- Listados con pestañas **C, C++ y Java**, resaltado de sintaxis y números de línea. El lenguaje elegido se recuerda para los siguientes ejercicios. El código entre comillas invertidas se muestra en letra monoespaciada en enunciados, pistas y soluciones, y los lectores de pantalla lo leen tal cual.
- Las soluciones pueden incluir **tablas**: tablas de rastreo de ciclos (valores de las variables en cada evaluación de la condición y lo que se imprime), de decisiones de los if y de vueltas de los ciclos anidados. También en el modo sin interfaz, como tablas Markdown, y el listado del enunciado en los tres lenguajes como bloques de código.
- 16 entradas nuevas en el glosario (205 en total): código y salida de un programa, división entera, residuo, conversión explícita, incrementos, asignación compuesta, igualdad, `&&`, `||`, negación, cadenas else if, switch, for, while, do-while, break y continue.
- `npm run verify:programs` compila con gcc, g++ y javac los programas de todos los ejercicios en los tres lenguajes, los ejecuta y compara la salida con la respuesta oficial; la integración continua lo ejecuta en un trabajo propio. `tests/programming.test.ts` comprueba la semántica del intérprete con casos fijos.

### Cambiado

- La página de inicio, la barra superior y el panel lateral muestran cuatro materias: Álgebra superior, Cálculo, Programación 1 y Geometría (próximamente).
- El título, la descripción y el manifiesto del sitio mencionan la programación.

## [0.20.0] — 2026-12-03

Quinto tema de Cálculo y segundo de cálculo integral: las preguntas de técnicas de integración del segundo parcial. Con él, todas las preguntas de los tres exámenes de Cálculo tienen ejercicios.

### Añadido

- **Cálculo · Técnicas de integración**, con tres tipos de ejercicio y tres niveles cada uno. Cada ejercicio pide también el método (la u, la elección de u y dv o la estrategia), y las primitivas se aceptan en cualquier forma equivalente y con cualquier constante:
  - **Sustitución:** en el nivel básico, u = axᵐ + b con potencias enteras de u, también negativas, como ∫x²/(2 + x³)³ dx = −1/(6(2 + x³)²) + C, y e^u. En el intermedio, raíces cuadradas y cúbicas de u, 1/u con ln|u|, cos u y sen u, con u = x² + 2hx + c, ln x, cos x, sen x o eˣ + b. En el avanzado, integrales definidas con cambio de límites, como ∫₀² x√(5 + x²) dx = 9 − 5√5/3: los nuevos límites u(a) y u(b) y el valor exacto.
  - **Integración por partes:** polinomio por e^(kx), sen kx o cos kx y c·xⁿ·ln x; en el intermedio, polinomios de grado 2 (dos veces por partes), p(x)·ln x y ∫ln x dx; en el avanzado, grados 3 y 4 con el método tabular, como ∫x⁴e^(2x) dx = e^(2x)(x⁴/2 − x³ + 3x²/2 − 3x/2 + 3/4) + C, e^(ax)·sen bx y e^(ax)·cos bx, donde la integral reaparece y se despeja, e integrales definidas en [0, 1] y [1, e].
  - **Potencias de tangente y secante:** tanⁿx·sec²x (u = tan x, como ∫tan⁴x sec²x dx = tan⁵x/5 + C) y secⁿx·tan x (u = sec x); tanⁿx reduciendo con tan²x = sec²x − 1, como ∫tan⁴x dx = tan³x/3 − tan x + x + C, y tanᵐx·secⁿx con potencia par de la secante; en el avanzado, potencias mayores, potencia impar de la tangente e integrales definidas en [0, π/4] y [0, π/3].
- Los cinco ejercicios del examen que cubre el tema salen tal cual con estas direcciones: `#tec-sub/1/4746` (ejercicio 3), `#tec-parts/3/131` (5), `#tec-trig/2/56` (6), `#tec-sub/3/385` (7) y `#tec-trig/1/8` (9). Las pruebas comprueban el enunciado y que se aceptan las respuestas del examen.
- 13 entradas nuevas en el glosario (189 en total): integral indefinida, cambio de variable, cambio de límites, regla de la potencia, ln|u|, seno y coseno, π, integración por partes, método tabular, integral que reaparece, tangente y secante, la identidad tan²x = sec²x − 1 e ∫tan x dx.
- `tests/techniques.test.ts` rehace cada ejercicio desde el enunciado: la derivada numérica de la primitiva debe dar el integrando, los valores definidos coinciden con la regla de Simpson y los nuevos límites con u(a) y u(b).

### Cambiado

- En la respuesta final de los ejercicios por partes, una parte de elección muestra la opción correcta cuando es una fórmula (antes mostraba su letra) y se omite cuando es una frase.

### Corregido

- En «Integral definida», algunas integrales de exponenciales del nivel avanzado mostraban el valor como «1e²/2» en lugar de «e²/2».
- Las opciones de una parte de elección que eran solo una fórmula no tenían nombre accesible para axe. Ahora su nombre es la lectura hablada de la fórmula.
- Los lectores de pantalla leían «barra coseno de x barra» en ln|cos x|; ahora leen «valor absoluto de».

## [0.19.0] — 2026-12-03

Cuarto tema de Cálculo y primero de cálculo integral: las preguntas de sumas de Riemann, integral definida, teorema fundamental y área del segundo parcial de Cálculo integral.

### Añadido

- **Cálculo · Integral definida**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Sumas de Riemann**, por partes: Δx, el punto xᵢ en función de i, el término f(xᵢ)Δx y el valor exacto de la suma, como la del examen (f(x) = 2x² + 1 en [0, 4] con n = 8: Δx = 1/2, xᵢ = i/2, R₈ = 55). En el nivel intermedio, extremos izquierdos o puntos medios y cúbicas; en el avanzado, n cualquiera: Rₙ simplificada con las fórmulas de Σi, Σi² y Σi³, y su límite, que es la integral.
  - **Integral definida**, por partes (una primitiva y el valor): polinomios como ∫₋₁² (2x³ − 3x + 4) dx; raíces, potencias negativas y cocientes que se separan en potencias; en el nivel avanzado, 1/x con ln, exponenciales e^(kx) y valores absolutos que hay que partir en sus raíces. La primitiva se acepta con cualquier constante; el valor, con e y ln, debe ser exacto.
  - **Derivada de una integral (teorema fundamental):** F(x) = ∫ₐˣ h(t) dt; con la regla de la cadena, como el ∫₀^(x²+1) √(1 + t⁴) dt del examen; en el nivel avanzado, los dos límites variables. Doce integrandos, la mayoría sin primitiva elemental (√(1 + t⁴), cos(t²), e^(−t²)…), para que se use el teorema en lugar de calcular la integral.
  - **Área entre curvas**, por partes: puntos de corte, la curva de arriba y el área, como entre y = 4 − x² y y = x + 2. En el nivel intermedio, cortes irracionales y dos parábolas. En el avanzado, curvas que se cruzan, como y = x³ y y = x en [−1, 1]: la integral con signo y el área total, partiendo en los cortes.
- Los cinco ejercicios del examen que cubre el tema salen tal cual con estas direcciones: `#int-def/1/74821`, `#int-ftc/2/1329`, `#int-area/1/2722`, `#int-area/3/42445` y `#int-riem/1/181`. Las pruebas comprueban que el enunciado es el del examen y que se aceptan sus respuestas.
- Las respuestas polinómicas aceptan la letra i como índice de una suma (xᵢ = i/2), y la tecla de variable del teclado virtual escribe i en esos campos.
- 17 entradas nuevas en el glosario (176 en total): sumatoria, Δx, suma de Riemann, fórmulas de Σi, Σi² y Σi³, límite de la suma, integral definida, primitiva, evaluación [F]ₐᵇ, teorema fundamental y su versión con la regla de la cadena, ∫1/x, ∫eᵏˣ, área entre curvas e integral con signo, entre otras.
- `tests/integrals.test.ts` rehace cada ejercicio desde el enunciado: sumas término a término, integrales y áreas con la regla de Simpson, el teorema fundamental con diferencias centradas y extrapolación de Richardson, y cortes por bisección.

### Corregido

- Los lectores de pantalla leían mal integrales, sumas y límites: «int sub menos 1 al cuadrado» en lugar de «integral de menos 1 a 2 de», y «big» en los corchetes. Ahora se leen «integral de a a b de…», «suma desde i igual a 1 hasta n de…», «límite cuando n tiende a infinito de…» y «[F] evaluado entre a y b». También ln, sec, csc, cot y «si y solo si». La lectura está en `src/ui/speech.ts`, sin dependencias del DOM, con su propia prueba.
- El enunciado de una parte que no cabía a lo ancho en el móvil se podía desplazar, pero no recibía el foco del teclado. Ahora lo recibe, como el resto de las fórmulas desplazables.
- En las soluciones con varias fórmulas que pasan a otra línea en pantallas estrechas, las fórmulas altas (integrales con sus límites) ya no se tocan.
- Las pruebas de accesibilidad repiten el análisis cuando solo falla el aviso «disponible sin conexión» a mitad de su transición, también cuando axe lo identifica con un selector corto (`span`). Antes, esto hacía fallar de vez en cuando la prueba de relaciones.

## [0.18.0] — 2026-12-02

Tercer tema de Cálculo: las preguntas de aplicaciones de la derivada de los exámenes de Cálculo diferencial (recta tangente, puntos críticos y concavidad, y el tanque de mínimo peso).

### Añadido

- **Cálculo · Aplicaciones de la derivada**, con tres tipos de ejercicio y tres niveles cada uno:
  - **Recta tangente:** a un polinomio como x³ − 2x en x = 1; en el nivel intermedio, a p(x)·e^(kx + b), p(x)·ln x, √(x² + k), √(bx + c) y cocientes (ax + b)/(x + d); en el avanzado, la tangente y la normal. La solución calcula el punto y la pendiente, escribe la forma punto-pendiente y despeja y = mx + b.
  - **Puntos críticos y concavidad**, por partes: puntos críticos, máximos y mínimos locales, puntos de inflexión, intervalos de crecimiento y de concavidad. Cúbicas con puntos críticos enteros (x³ − 6x² + 9x + 1), bicuadradas (x⁴ − 4x², con ±√k) y polinomios de grado 4 con una raíz doble de f′, donde hay un punto crítico que no es ni máximo ni mínimo. Con tablas de signos de f′ y f″ y el criterio de la segunda derivada.
  - **Optimización:** tanque abierto o cerrado de base cuadrada o rectangular (x × 2x) con volumen fijo en ft³ o m³ y mínimo material, como el de 500 ft³ (base 10 × 10, altura 5) o el de 800 ft³ (x = 2∛200, h = ∛200); en el nivel avanzado, chapas de distinto peso para la base y las paredes (mínimo peso) o un tanque cilíndrico abierto (radio igual a la altura, con π en el resultado). Pide el lado, la altura y el valor mínimo exactos, y explicar cómo interviene el peso.
- Nuevo tipo de respuesta **lista de números reales** (`reals`): valores exactos con fracciones, raíces cuadradas y cúbicas, π y e, separados por comas y en cualquier orden. «±√2» cuenta como dos valores; «ninguno», «no hay» o ∅ es la lista vacía. Si faltan o sobran valores la calificación es parcial y lo dice; un decimal aproximado recibe «Casi: da el valor exacto». Las unidades (ft, m, ft², lb…) son opcionales.
- Grupo «Números reales» (ℝ) en el teclado virtual: fracción, potencia, raíces cuadrada, cúbica y n-ésima, π, e, ln, coma, ± y «Ninguno». En los ejercicios por partes, cada campo abre su grupo (intervalos, números reales o funciones).
- 16 entradas nuevas en el glosario (159 en total): punto crítico, criterios de la primera y la segunda derivada, concavidad, punto de inflexión, recta tangente y normal, optimización, raíz cúbica simplificada, ± y «ninguno», entre otras.
- `tests/applications.test.ts` rehace cada ejercicio a partir del enunciado: derivada numérica para la tangente, signos de f′ y f″ en una malla fina para los puntos críticos, la inflexión y los intervalos, y búsqueda numérica del mínimo para la optimización (unas 830 000 comprobaciones).

### Cambiado

- Las unidades al final de una respuesta numérica se reconocen en un solo lugar, que ahora también acepta `\text{ft}`, ft², m³ y lb.

### Corregido

- Una fórmula que desbordaba su recuadro por un solo píxel (pasaba con algunos polinomios largos en pantallas de móvil) se podía desplazar pero no recibía el foco del teclado. Ahora cualquier desbordamiento la hace accesible con las flechas.
## [0.17.1] — 2026-12-02

### Corregido

- En «Logaritmo: dominio y derivada», cuando el dominio era estrecho, como (5, ∞), la derivada se comparaba solo en 4 puntos. Ahora siempre son entre 8 y 12: si no hay suficientes semienteros, se usan cuartos. Esto es lo que ya decía `docs/verificacion.md`, que ahora además describe bien qué puntos se usan.
- La prueba de derivadas comprueba que cada ejercicio tiene entre 8 y 12 puntos de comparación distintos.

## [0.17.0] — 2026-12-02

Segundo tema de Cálculo: las preguntas de derivación de los exámenes de Cálculo diferencial.

### Añadido

- **Cálculo · Reglas de derivación**, con cinco tipos de ejercicio y tres niveles cada uno:
  - **Regla del producto con exponencial:** p(x)·e^(kx) y, en el nivel avanzado, (ax + b)·e^(cx² + dx), con la regla de la cadena dentro del producto. La solución factoriza la exponencial y saca el factor común.
  - **Regla del cociente con logaritmo:** ln x / xⁿ, xⁿ / ln x, ln x / (ax + b), (ln x)² / x, ln x / √x, ln x / (x² + c) y (p + q ln x)/(r + s ln x), donde los logaritmos se cancelan en el numerador.
  - **Regla de la cadena (potencias):** potencias de polinomios con exponente entero, negativo (k/gⁿ) o fraccionario escrito como raíz (√g, ∛g², 1/√g, √g³). El resultado se pide sin exponentes negativos ni fraccionarios.
  - **Exponencial de base a:** 2^(x² − x) y similares, bases 3, 5, 7 y 10, bases fraccionarias (ln(1/2) = −ln 2), a^√(x² + k) y x·a^(bx²).
  - **Logaritmo: dominio y derivada**, por partes: el dominio de ln(√(x² + 1)/(x − 1)²) y funciones parecidas (raíces de x − a, cubos, raíces cúbicas, raíces de cocientes con tabla de signos) y la derivada desarrollando antes con las propiedades del logaritmo, con el valor absoluto cuando hace falta y la derivada también como una sola fracción.
- Nuevo tipo de respuesta **función de x** (`fx`): cualquier forma equivalente es correcta; se compara en puntos del dominio y, si no coincide, el mensaje da un contraejemplo concreto. Ya admite primitivas salvo una constante (con «+ C» opcional) para los temas de integración.
- Mensajes para los errores habituales: (uv)′ = u′v′, olvidar un término o el signo de la regla del producto, invertir el numerador de la regla del cociente o no elevar v al cuadrado, olvidar la regla de la cadena o no bajar el exponente, olvidar ln a, aplicar la regla de las potencias con la variable en el exponente, y no bajar los exponentes o sumar en lugar de restar al desarrollar logaritmos.
- Grupo «Funciones (Cálculo)» en el teclado virtual: ln, eˣ, raíz cuadrada y n-ésima, seno, coseno, tangente, secante, π y la constante C. En texto plano se aceptan `ln(x)`, `exp(2x)`, `e^(3x)`, `sen x` y `tan^2 x`.
- Glosario del tema: derivada, reglas del producto, del cociente y de la cadena, exponenciales, logaritmo y sus propiedades, raíces como potencias y logaritmo del valor absoluto.
- `tests/derivatives.test.ts`, que deriva numéricamente la función del enunciado y comprueba también cada igualdad de los pasos intermedios, y `tests/e2e/derivadas.spec.ts`.

### Cambiado

- El lector de expresiones entiende `\sin^2 x` como (sen x)² (antes era un error) y ya no mete en el argumento de una función un paréntesis que va después: `\ln 2(2x − 1)` es ln 2 · (2x − 1).
- En pantallas estrechas, la barra de pestañas del teclado virtual se desplaza en horizontal y el botón de cerrar queda siempre visible.
- Los títulos para compartir (Open Graph y Twitter) y la descripción de la página mencionan Cálculo.

## [0.16.0] — 2026-12-02

Primer tema de Cálculo, a partir de exámenes reales de Cálculo diferencial.

### Añadido

- **Cálculo · Dominio y límites**, con cuatro tipos de ejercicio y tres niveles cada uno:
  - **Dominio de funciones:** raíces cuadradas, denominadores y logaritmos, como √(2x − 1)/(x − 3) o ln(√(x² + 1)/(x − 1)²). Desigualdades lineales (con el cambio de sentido al dividir entre un negativo), radicandos cuadráticos, cocientes de factores lineales y tablas de signos en la solución. La respuesta es un intervalo o una unión de intervalos y se compara como conjunto.
  - **Límites 0/0 por factorización:** factor común con Ruffini, diferencias de cubos y de cuartas potencias, y raíces dobles que obligan a dividir dos veces.
  - **Límites 0/0 con radicales:** conjugado en el numerador, en el denominador o en ambos, radicandos cuadráticos y diferencias de dos raíces.
  - **Derivada por definición:** f′(a) como límite del cociente incremental para polinomios, funciones racionales y raíces cuadradas, con la comprobación por las reglas de derivación.
- Mensajes para los errores habituales: responder 0 o 1 ante 0/0, sustituir −a, contar el conjugado como s en lugar de 2s, confundir f(a) con f′(a) o dejar h sin hacer h → 0.
- Glosario de la notación del tema (límite, indeterminación, conjugado, tabla de signos, logaritmo natural, derivada por definición).
- `tests/limits.test.ts`, que verifica cada respuesta evaluando la función del enunciado, y `tests/e2e/calculo.spec.ts`.

### Cambiado

- Cálculo deja de aparecer como «Próximamente»: el inicio, la barra superior y el panel lateral muestran su tema.
- La hoja de ruta detalla los temas de Cálculo y su versión prevista: reglas de derivación (0.17.0), aplicaciones de la derivada (0.18.0), sumas de Riemann e integral definida (0.19.0) y técnicas de integración (0.20.0).

## [0.15.0] — 2026-12-02

Organización por materias, una página de inicio y un arranque más rápido.

### Añadido

- **Materias:** el contenido se organiza en **Álgebra superior** (los ocho temas actuales), **Cálculo** y **Geometría**. Cálculo y Geometría ya tienen su espacio y aparecen como «Próximamente» hasta que se publiquen sus temas.
- **Página de inicio:** la dirección principal abre una página con las tres materias, las tarjetas de los temas de Álgebra superior (con su progreso, «Empezar» y «Mezclar») y el acceso «Continuar donde te quedaste» al último tipo practicado. Se vuelve a ella con el logotipo o con «Inicio» en el panel lateral.
- **Página de cada materia** (`#materia/algebra`, `#materia/calculo`, `#materia/geometria`): sus temas con todos sus tipos de ejercicio, o el aviso de «Próximamente».
- **Pestañas de materia** en la barra superior (en pantallas anchas) que marcan la materia actual, y la **ruta del ejercicio** («Álgebra superior › Polinomios»), con enlace a la página de la materia.
- **«Empezar»** en un tema abre el primer tipo que aún no tiene ningún ejercicio resuelto.

### Cambiado

- **Arranque más rápido:** KaTeX, MathLive y sus fuentes se sirven desde el propio sitio en lugar de jsDelivr. El navegador ya no abre una conexión con otro dominio antes de pintar el primer ejercicio, y los archivos reciben la caché inmutable del resto de la aplicación. La integridad (SRI) se sigue comprobando, y la compilación verifica que los archivos copiados coinciden con su hash.
- **Seguridad:** la política de contenido (CSP) ya no permite ningún dominio externo.
- La dirección principal sin ejercicio abre la página de inicio en lugar de un ejercicio de Conjuntos. Los enlaces a ejercicios (`#tipo/dificultad/semilla`) no cambian.
- El panel lateral muestra un encabezado por materia (enlace a su página) y la práctica mixta agrupa los temas por materia.
- El contenido que se ve mientras carga la aplicación y la descripción para buscadores se organizan también por materias.

## [0.14.1] — 2026-12-02

Pulido de la interfaz de los ejercicios por partes y del panel lateral.

### Cambiado

- **Respuestas por partes más limpias:** si el enunciado de una parte solo repite la etiqueta de su campo (por ejemplo, «El valor de k.» encima de «k», o la misma fórmula dos veces), se muestra solo la etiqueta. Si añade algo, como «de grado menor que el divisor», se sigue mostrando.
- **Residuo incorrecto en la división:** en lugar de «Revisa tus operaciones», el mensaje sugiere comprobarlo con el teorema del residuo, R = P(a), con el valor de a del ejercicio.

### Corregido

- **Panel lateral en escritorio:** al cambiar a un tipo de ejercicio de un tema del final de la lista, el tipo actual podía quedar fuera de la vista del panel. Ahora el panel se desplaza hasta él, sin mover la página.
- **Registro de cambios de la 0.13.0:** se quitó de *Corregido* una corrección de código nuevo en esa misma versión, que no había llegado a publicarse.

## [0.14.0] — 2026-12-02

Nuevo tema **Polinomios**, con cinco tipos de ejercicio de nivel de examen. Con él se completa la hoja de ruta de Álgebra superior. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **División de polinomios** (`po-div`):
  - Básico: regla de Ruffini, con potencias que faltan en el dividendo.
  - Intermedio: división larga entre un cuadrático mónico.
  - Avanzado: divisor ax + b (el cociente de Ruffini se divide entre a), cuadráticos no mónicos con cociente fraccionario, o los coeficientes m y n que hacen exacta la división.
  - Se responden el cociente y el residuo por separado.
- **Teoremas del residuo y del factor** (`po-rem`):
  - Básico: el residuo sin dividir, también con exponentes como x⁵⁷ y divisores 2x − c.
  - Intermedio: el valor de k para que x − a sea factor o el residuo tenga un valor dado.
  - Avanzado: el residuo αx + β entre (x − a)(x − b), o dos parámetros con una condición de factor y otra de residuo.
- **Raíces racionales y factorización** (`po-roots`):
  - Básico: cúbicas con raíces enteras.
  - Intermedio: cúbicas no mónicas con raíces fraccionarias o con un par irracional p ± √m.
  - Avanzado: grado 4 y 5 con raíces dobles y pares irracionales o complejos.
  - La solución recorre los candidatos del teorema de las raíces racionales, las tablas de Ruffini, la fórmula general y la factorización final.
- **Relaciones de Cardano-Vieta** (`po-vieta`):
  - Básico: suma, suma de productos dos a dos y producto de las raíces.
  - Intermedio: expresiones simétricas como α² + β² + γ², α³ + β³ + γ³, la suma de los inversos o (α + 1)(β + 1)(γ + 1).
  - Avanzado: raíces en progresión aritmética o geométrica (el parámetro y las raíces), o el polinomio cuyas raíces son α + h, hα, 1/α o α².
- **Raíces complejas conjugadas** (`po-fta`):
  - Básico: completar las raíces de una cúbica real a partir de una compleja.
  - Intermedio: el polinomio mónico de menor grado con coeficientes racionales y raíces dadas (con radicales, complejos o una raíz doble).
  - Avanzado: los coeficientes reales m y n de una cúbica a partir de una raíz compleja, junto con la raíz real, o todas las raíces de una cuártica en ℂ.
- **Respuestas por partes con varios resultados:** como las demostraciones, pero para pedir varios resultados (cociente y residuo, m y n, k y las raíces). Cada parte se califica por separado, y el mensaje habla de partes en lugar de demostración. En el modo sin interfaz se responde con un objeto que lleva una clave por parte.
- **Listas de raíces exactas:** las raíces se escriben en cualquier forma exacta (fracciones, radicales, complejos y ± para un par). Una raíz escrita dos veces se avisa en lugar de contarse como error.
- **Mensajes para los errores típicos:**
  - Usar el signo contrario del divisor en Ruffini o al evaluar el residuo, o restar al revés en la división larga.
  - Olvidar dividir el cociente entre a con un divisor ax + b, o dividir también el residuo.
  - Confundir los signos de Cardano-Vieta, o tomar el cubo de la suma por la suma de los cubos y el inverso de la suma por la suma de los inversos.
  - Sustituir al revés al transformar las raíces, o no dar el polinomio mónico.
- **Glosario:** once entradas en la nueva sección *Polinomios*: división, esquema de Ruffini, teorema del residuo, implicación, letras griegas de las raíces, relaciones de Cardano-Vieta, ±, discriminante, ℂ, conjugado y ρ. Hay 118 entradas en total.
- **Pruebas:**
  - `tests/polynomials.test.ts`, con unas 19 000 comprobaciones. Lee el polinomio del enunciado y verifica las respuestas con su propia división larga, evaluación exacta en radicales y complejos y todas las raíces numéricas, sin las funciones de los generadores (véase [verificación](docs/verificacion.md)).
  - `tests/e2e/polinomios.spec.ts`: crédito parcial por partes, raíces repetidas, partes con número y lista, tecla de variable x, uso sin conexión y axe en ambos temas.
  - La prueba de generadores rechaza caracteres de control en cualquier texto, que delatan una orden de LaTeX con una sola barra (un `\right` escrito con una sola barra se convierte en un retorno de carro).

### Cambiado

- Las comprobaciones del modo sin interfaz y la integración continua incluyen el nuevo tema: 47 tipos en total, en ocho temas.

### Corregido

- **Tecla de variable en el desarrollo del binomio:** el teclado en pantalla escribía n en lugar de x en los desarrollos del binomio (`bn-expand`), cuya respuesta es un polinomio en x. Ahora la tecla escribe la variable de la respuesta.

## [0.13.0] — 2026-12-02

Nuevo tema **Inducción matemática**, con demostraciones que se responden y califican por partes. La aplicación arranca más rápido y el código queda organizado por áreas, para añadir más adelante otras áreas además de Álgebra superior. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **Demostraciones por partes:** caso base, hipótesis de inducción, paso inductivo y conclusión, cada parte con su propio campo o sus opciones. Cada parte se califica con aritmética exacta. Con algunas partes bien, la respuesta es parcialmente correcta y el mensaje explica cada parte que falla. Una parte vacía se pide sin calificar y no cuenta como intento. Elegir una opción no envía la respuesta.
- **Fórmulas de sumas** (`in-sum`):
  - Básico: aritméticas, de cuadrados y geométricas desde 0 o desde 1.
  - Intermedio: productos de consecutivos, cubos, cuadrados de impares, Σ i·rⁱ y la telescópica Σ 1/((i + b)(i + b + 1)).
  - Avanzado: Σ i(i + 1)(i + 2), telescópicas Σ 1/((ai + b)(ai + a + b)), Σ i²·2ⁱ, cubos de impares y Σ 1/(i² − 1) desde i = 2.
  - En el paso se pide el lado derecho de P(k + 1), y la solución muestra cada paso de la simplificación.
- **Divisibilidad** (`in-div`):
  - Básico: aⁿ + c y n³ + cn.
  - Intermedio: aⁿ + cn + e (como 4ⁿ + 15n − 1, múltiplo de 9), aⁿ − bⁿ y a^{2n+1} + 1.
  - Avanzado: dos bases como 3^{2n+1} + 2^{n+2}, nᵖ − n con p primo (con el binomio) y aⁿ − (a − 1)n − 1, múltiplo de (a − 1)².
  - En el paso se pide el cociente h(k) de g(k + 1) = b·g(k) + m·h(k).
- **Desigualdades** (`in-ineq`):
  - Básico: aⁿ > bn + c y Bernoulli con x concreto.
  - Intermedio: aⁿ frente a polinomios de grado 2 y n! > aⁿ.
  - Avanzado: aⁿ frente a polinomios de grado 3, n! > aⁿ con a = 5 o 6, y n! > nʲ.
  - El caso base pide el primer n₀ desde el que se cumple siempre (2ⁿ > n² − 1 falla en n = 3), y el paso pide la diferencia polinómica que debe ser no negativa.
- **Sucesiones recurrentes** (`in-rec`):
  - Básico: aₙ₊₁ = p·aₙ + q y aₙ₊₁ = aₙ + αn + β.
  - Intermedio: término independiente lineal o exponencial, como aₙ = (A + cn)·rⁿ.
  - Avanzado: segundo orden con raíces distintas o doble, con inducción fuerte y dos casos base, y primer orden con término cuadrático.
- **Mensajes para los errores típicos:**
  - No sumar el término siguiente, o sumar el término k en lugar del k + 1.
  - No sacar el factor del divisor, o equivocar el signo o el coeficiente de la hipótesis.
  - Hacer la resta al revés.
  - Olvidar el factor k + 1 del factorial.
  - Dar aₖ en lugar de aₖ₊₁.
  - Empezar en otro índice.
  - En la hipótesis y la conclusión, las opciones incluyen los errores de lógica clásicos: suponer lo que se quiere probar, dar por buena una comprobación de varios casos u omitir el caso base.
- **Modo sin interfaz:** las demostraciones se responden con un objeto que lleva una clave por parte (`base`, `hyp`, `step`, `concl`). Las instrucciones del ejercicio las indican, y la validación de sintaxis funciona por parte.
- **Glosario:** ocho entradas en la nueva sección *Inducción matemática*: enunciado P(n), hipótesis y paso inductivo, sumatorio, «divide a», número combinatorio, factorial, primer valor n₀ e inducción fuerte. Hay 107 entradas en total.
- **Pruebas:**
  - `tests/induction.test.ts`, con unas 198 000 comprobaciones. Analiza el LaTeX que ve el estudiante y lo verifica por fuerza bruta, sin las fórmulas de los generadores (véase [verificación](docs/verificacion.md)).
  - `tests/e2e/induccion.spec.ts`: crédito parcial, opciones que no envían, parte vacía, teclado en k, inducción fuerte, uso sin conexión y axe en ambos temas.

### Cambiado

- **Arranque más rápido.** Medido con un teléfono lento simulado, frente a la 0.12.0:
  - El ejercicio aparece en 1,9 s (antes 2,4 s).
  - El editor está listo en 2,8 s (antes 3,1 s).
  - La pantalla de acceso aparece en 0,6 s (antes 1,6 s).
  - El JavaScript inicial pasa de un archivo de 141 kB a una entrada mínima de unos 11 kB comprimida con gzip. La interfaz y cada tema se descargan aparte, solo el que se abre, y KaTeX, la interfaz y el tema de la ruta se piden en paralelo.
  - El arranque se reparte en tareas cortas: el teclado en pantalla se crea al abrirlo; la cabecera, el panel lateral y el foco del editor van en tareas propias; y los diálogos y el glosario se cargan al usarlos.
- **Organización por áreas:** el dominio se organiza en `src/domain/<área>/<tema>`, con las áreas declaradas en `types.ts`, y el catálogo de tipos se genera aparte para no cargar los generadores. La barra lateral muestra el encabezado del área. [docs/arquitectura.md](docs/arquitectura.md) explica cómo añadir un área nueva.
- **Diseño:**
  - En el móvil, los avisos ocupan todo el ancho y un aviso repetido no se apila.
  - La pantalla de acceso tiene un fondo con degradado, la lista de temas y un botón «Mostrar lo escrito» para la contraseña, fuera de la etiqueta del campo.
  - Los mensajes de varias partes se muestran en párrafos.
- Las comprobaciones del modo sin interfaz y la integración continua incluyen el nuevo tema: 42 tipos en total, en siete temas.

### Corregido

- **Accesibilidad de las fórmulas anchas:** una fórmula que había dejado de desbordar al cambiar de ejercicio conservaba su etiqueta accesible sin rol, lo que axe señala como atributo no permitido.
- **Medida de las fórmulas desplazables:** comprobar si una fórmula desbordaba obligaba al navegador a recalcular la maquetación durante el arranque. Ahora solo se mide cuando cambia de tamaño.

## [0.12.0] — 2026-12-01

Nuevo tema **Teorema del binomio**, con cuatro tipos de ejercicio de nivel de examen. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **Números combinatorios** (`bn-coef`): valores de C(n, k), la regla de Pascal y ecuaciones con factoriales como (n + 2)!/n! = 182 (básico); ecuaciones de segundo grado con números combinatorios, en las que se descarta la raíz negativa, y sumas de una fila del triángulo, completas, parciales o de índices pares o impares (intermedio); las soluciones de C(n, a) = C(n, b), sumas ponderadas como Σ k·C(n, k) o Σ 2ᵏC(n, k), sumas de una columna y de cuadrados, y tres coeficientes consecutivos en una razón dada (avanzado).
- **Término general** (`bn-term`): un término concreto T_{k+1} y el coeficiente de una potencia de x (básico); el término independiente, el coeficiente de una potencia negativa y los términos centrales (intermedio); potencias que no aparecen en el desarrollo, el coeficiente de una potencia en un producto de binomios y el mayor coeficiente (avanzado).
- **Desarrollo del binomio** (`bn-expand`): desarrollos completos y filas del triángulo de Pascal (básico); binomios con coeficientes fraccionarios o decimales, (a + b)ⁿ ± (a − b)ⁿ y valores exactos como 996⁴ = (1000 − 4)⁴ o 1.2⁴ = (1 + 0.2)⁴ (intermedio); una potencia con raíces en la forma A + B√c, el valor exacto de (3 + 2√2)ⁿ + (3 − 2√2)ⁿ y trinomios cuadrados perfectos o productos (c + x)ⁿ(c − x)ⁿ desarrollados (avanzado).
- **Problemas con el binomio** (`bn-problems`): la suma de los coeficientes de un desarrollo y el resto de una potencia grande escribiendo la base como un múltiplo más o menos 1 (básico); n a partir de un coeficiente, restos con una potencia de la base, últimas cifras y la suma de los coeficientes de las potencias pares (intermedio); n para que tres coeficientes consecutivos estén en progresión aritmética, el término independiente cuando n se deduce de un coeficiente binomial y la constante a de un binomio a partir de su término independiente (avanzado).
- **El desarrollo se pide desarrollado:** las respuestas polinómicas pueden exigir la forma desarrollada. Copiar el binomio del enunciado o dejar un producto sin multiplicar se rechaza con un mensaje que lo explica, aunque el valor sea el mismo; el orden de los términos es libre.
- **Mensajes para los errores típicos:** tomar el exponente k en lugar de k − 1 para el término T_k, olvidar el signo o la potencia del segundo término, sumar las potencias en lugar de desarrollar, confundir el número combinatorio con el coeficiente del término, contar mal la posición del término central, no duplicar los términos que se repiten en (a + b)ⁿ ± (a − b)ⁿ, usar solo x = 1 para las potencias pares, tomar el resto negativo y aproximar con los primeros términos en lugar del valor exacto.
- **Glosario:** nueve entradas en la nueva sección *Teorema del binomio* (factorial, número combinatorio, triángulo de Pascal, teorema del binomio, término general, término independiente, coeficiente máximo, fórmula de la ecuación de segundo grado y restos con el binomio; 99 en total).
- Pruebas: `tests/binomial.test.ts` (unas 31 000 comprobaciones: el triángulo de Pascal construido sumando hasta la fila 90, los coeficientes y desarrollos de los generadores frente a un motor de polinomios de Laurent independiente y, para 2 935 de los 3 600 ejercicios revisados, la respuesta recalculada a partir del enunciado: el binomio escrito se multiplica término a término, los restos se calculan con potencias modulares y las ecuaciones se comprueban sustituyendo la solución) y `tests/e2e/binomio.spec.ts` (desarrollo exigido, trampa de signos, valor exacto, el par n, k, restos y axe en ambos temas).

### Cambiado

- En texto plano, un exponente de varias cifras se toma completo: `x^10` es x¹⁰ y `2^10` es 1024. Antes se leía como en TeX, x¹ seguido de un 0. El editor visual ya escribía siempre las llaves.
- El catálogo llama «Expresión polinómica» a las respuestas de tipo polinomio, que ahora pueden ser en n o en x.
- Las comprobaciones del modo sin interfaz y la integración continua incluyen el nuevo tema (38 tipos en total, en seis temas).
- Las comprobaciones de accesibilidad de las pruebas de extremo a extremo esperan también a las animaciones (no solo a las transiciones). El teclado en pantalla entra deslizándose y, medido a mitad del movimiento, daba contrastes falsos que hacían fallar de forma intermitente la prueba del teclado abierto.
- El JavaScript principal pasa de 121 kB a 141 kB comprimido con gzip, por los enunciados, pistas y soluciones de los nuevos ejercicios.

### Corregido

- La entrada del glosario de la suma telescópica volvió a no destacarse en las sumas escritas con Σ o como lista de fracciones: la corrección de la 0.11.1 quitó también las barras dobles de su patrón de búsqueda, donde sí hacían falta. La prueba del glosario comprueba ahora esos patrones.
- Las fórmulas del enunciado que no caben a lo ancho, frecuentes en los teléfonos, no siempre podían desplazarse con el teclado: el contenedor solo se volvía enfocable si cambiaba su tamaño, y no al cambiar de ejercicio ni al terminar de cargar las fuentes de las fórmulas.

## [0.11.1] — 2026-12-01

### Corregido

- Las tres entradas del glosario añadidas en la 0.11.0 (progresión armónica, media armónica y suma telescópica) mostraban mal sus fórmulas: cada comando de LaTeX aparecía como un salto de línea seguido de su nombre en texto («frac», «cdot»). La entrada de la suma telescópica tampoco se destacaba en las sumas escritas con Σ o como lista de fracciones, solo cuando la solución mencionaba la palabra «telescópica».

### Cambiado

- La prueba del glosario rechaza las barras invertidas dobles delante de un comando, el error que KaTeX compila sin avisar.

## [0.11.0] — 2026-12-01

Progresión armónica dentro del tema **Progresiones**, con tres tipos de ejercicio de nivel de examen. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **Término general (armónica)** (`ph-term`): un término concreto o la posición de un valor (básico); el término general aₙ como fracción en n, o un término a partir de otros dos no consecutivos (intermedio); todos los valores de x para que tres expresiones estén en progresión armónica, con una ecuación de segundo grado y el descarte de las raíces que anulan un término, la propiedad clásica aₚ = q y a_q = p, que da a_{p+q} = pq/(p + q), o el primer término menor que una cota (avanzado).
- **Medias armónicas** (`ph-means`): la media armónica de dos números y medios armónicos entre dos números (básico); medios armónicos con más términos, los dos números a partir de sus medias aritmética y armónica, y la media armónica a partir de la aritmética y la geométrica con A·H = G² (intermedio); la velocidad media de un trayecto con dos o tres tramos iguales y una cadena de tres números en progresión aritmética, geométrica y armónica (avanzado).
- **Sumas telescópicas** (`ph-sum`): sumas escritas como 1/(2·5) + 1/(5·8) + ⋯ y sumas con Σ (básico); Sₙ como expresión en n y la suma a₁a₂ + a₂a₃ + ⋯ + aₙ₋₁aₙ de una progresión armónica (intermedio); la suma de una serie telescópica y el menor n para el que S − Sₙ baja de una cota (avanzado).
- **El tipo de respuesta `nexpr` admite fracciones con n en el denominador**, como `6/(3n - 1)` o `n/(4n + 16)`. Cualquier forma equivalente es correcta; si la expresión divide entre cero para algún n, el mensaje lo dice. Con respuestas oficiales racionales, la comparación en doce valores de n demuestra la equivalencia (véase [verificación](docs/verificacion.md)).
- **Mensajes para los errores típicos:** sumar una diferencia fija a los términos en lugar de a los recíprocos, dar el recíproco sin invertir, contar n saltos en lugar de n − 1, tomar la media aritmética (también de las velocidades), olvidar el factor 2 de H = 2ab/(a + b), no elevar G al cuadrado, confundir la última fracción que queda en la suma telescópica, olvidar el factor 1/d de la descomposición, dar la suma infinita en lugar de la finita y quedarse con el último n que no cumple la cota.
- **Glosario:** tres entradas nuevas en *Progresiones* (progresión armónica, media armónica y suma telescópica; 90 en total).
- Pruebas: `tests/harmonic.test.ts` (unas 11 000 comprobaciones con 300 semillas: cocientes de polinomios exactos, expresiones con n en el denominador, calificación de `nexpr` con fracciones y, para cada ejercicio, el problema rehecho a partir de los datos del enunciado: recíprocos, ecuaciones resueltas de nuevo, sumas término a término y restos de series) y `tests/e2e/armonica.spec.ts` (trampa, expresión no definida y forma equivalente; suma infinita frente a Sₙ; lista de valores de x; velocidad media; axe en ambos temas).

### Cambiado

- El tema *Progresiones* tiene diez tipos de ejercicio (34 en total).
- El paso «Progresiones» de la integración continua ejecuta también las pruebas de la progresión armónica.
- Las comprobaciones de accesibilidad de las pruebas de extremo a extremo repiten el análisis cuando solo falla un aviso emergente medido a mitad de su transición de entrada, lo que hacía fallar de forma intermitente la prueba de la pantalla de acceso.
- El JavaScript principal pasa de 112 kB a 121 kB comprimido con gzip, por los enunciados, pistas y soluciones de los nuevos ejercicios.

## [0.10.0] — 2026-12-01

Progresión geométrica dentro del tema **Progresiones**, con cuatro tipos de ejercicio de nivel de examen, e inicio de sesión de demostración. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **Término general (geométrica)** (`pg-term`): un término concreto o la posición de un valor con razón entera, también negativa (básico); el término general aₙ con razón fraccionaria, o un término a partir de otros dos no consecutivos; con un salto par el enunciado indica el signo de la razón (intermedio); todos los valores de x para que tres expresiones estén en progresión, con una ecuación de segundo grado y la comprobación de que ningún término se anula, o el primer término que supera una cota, con logaritmos (avanzado).
- **Suma de términos (geométrica)** (`pg-sum`): Sₙ a partir de los primeros términos y sumas escritas hasta un último término, que obligan a averiguar cuántos términos hay (básico); Sₙ como expresión en n, o cuántos términos dan una suma (intermedio); los cuatro primeros términos a partir de S₃ y S₆ o de a₁ + a₂ y a₃ + a₄, y el menor número de términos cuya suma supera una cota (avanzado).
- **Medios y problemas (geométrica)** (`pg-means`): medios geométricos con razón entera e interés compuesto o depreciación (básico); medios con razón fraccionaria y salto par, y ahorro periódico con depósitos al principio de cada año (intermedio); tres números con producto y suma dados, y tres números en progresión aritmética que, al sumarles ciertas cantidades, quedan en progresión geométrica (avanzado).
- **Suma infinita** (`pg-infinite`): S∞ a partir de los primeros términos, o a₁ o r a partir de S∞ (básico); decimales periódicos puros y mixtos como fracción, y series escritas con Σ que empiezan en k = 0, 1 o 2 (intermedio); la pelota que rebota, los tres primeros términos a partir de la suma de los términos y la de sus cuadrados, y todas las razones posibles a partir de S∞ y a₂ (avanzado).
- **Tipo de respuesta `nexpr`:** expresiones con potencias cuyo exponente depende de n, como `3*2^(n-1)`, `5*(1/2)^n` o `(2^n - 1)/3`. Cualquier forma equivalente es correcta (3·2ⁿ⁻¹ y (3/2)·2ⁿ, por ejemplo); se compara con racionales exactos en n = 1, …, 10, 15 y 20 y, si no coincide, el mensaje da el primer valor de n en el que difiere. Véase [verificación](docs/verificacion.md).
- **Mensajes para los errores típicos:** usar rⁿ en lugar de rⁿ⁻¹ (o al revés en la suma), sumar como en una progresión aritmética, elevar (a₁·r) en lugar de r, invertir la razón, olvidar el signo de una razón negativa, dividir entre el exponente en lugar de sacar la raíz, tomar la raíz con el signo contrario al pedido, quedarse con el último término que no supera la cota, empezar la serie en el índice equivocado, contar una sola vez los rebotes, usar interés simple o depositar al final del año.
- **Inicio de sesión de demostración:** la aplicación web pide usuario (**OI**, sin distinguir mayúsculas) y contraseña (**cux**). El error se anuncia al lector de pantalla y deja el foco en la contraseña. La sesión se recuerda en el navegador, el botón *Cerrar sesión* de la barra superior la termina, y la dirección pedida (`#tipo/nivel/semilla`) se conserva tras entrar. Es una simulación sin valor de seguridad (las credenciales están en el código del cliente); el modo sin interfaz no la pide.
- **Glosario:** seis entradas nuevas en *Progresiones* (razón r, suma de una progresión geométrica, suma infinita, sumatorio Σ, decimal periódico y logaritmo; 87 en total) y el uso de la barra como periodo de un decimal en la tabla de símbolos con varios significados.
- Pruebas: `tests/geometric.test.ts` (unas 14 000 comprobaciones con 300 semillas: sumas de exponenciales exactas, parser de expresiones con potencias de n, fórmulas comparadas con productos y sumas término a término, calificación de `nexpr` y, para cada ejercicio, el problema rehecho a partir de los datos del enunciado: series sumadas numéricamente, decimales desarrollados, saldos año a año y rebotes simulados), `tests/e2e/geometrica.spec.ts` (trampa del exponente, contraejemplo y forma equivalente; decimal periódico; lista en otro orden; axe en ambos temas) y `tests/e2e/login.spec.ts` (credenciales incorrectas, entrada, ruta conservada, recarga, cierre de sesión y axe en la pantalla de acceso en ambos temas).

### Cambiado

- El tema *Progresiones* tiene siete tipos de ejercicio (31 en total).
- Las pruebas de extremo a extremo empiezan con la sesión iniciada (`tests/e2e/sesion.json`), salvo las del inicio de sesión.
- El paso «Progresiones» de la integración continua ejecuta también las pruebas de la progresión geométrica.
- El README incluye la fila de *Progresiones* en la tabla de contenido, que faltaba desde la 0.9.0, y explica el inicio de sesión de demostración.
- `docs/verificacion.md` describe los criterios de los tipos de respuesta `number`, `poly`, `nexpr` y `sequence`.
- En pantallas de hasta 400 px el nombre «Math Lab» de la barra superior se oculta a la vista (antes, hasta 340 px) para dejar sitio al botón de cerrar sesión; sigue siendo el título de la página para los lectores de pantalla, que antes lo perdían.
- El JavaScript principal pasa de 98 kB a 112 kB comprimido con gzip, sobre todo por los enunciados, pistas y soluciones de los nuevos ejercicios.

## [0.9.0] — 2026-12-01

Nuevo tema: **Progresiones** (progresión aritmética), con tres tipos de ejercicio y tres niveles cada uno. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **Término general** (`pa-term`): un término concreto o la posición de un valor a partir de los primeros términos (básico); el término general aₙ como expresión en n, o un término a partir de otros dos (intermedio); aₙ a partir de dos términos no consecutivos con diferencia fraccionaria, o el primer término que supera (o queda por debajo de) una cota (avanzado). En este último, la solución explica por qué la desigualdad cambia de sentido al dividir entre una diferencia negativa.
- **Suma de términos** (`pa-sum`): suma de los n primeros términos (básico); sumas escritas con puntos suspensivos y suma de los múltiplos de un número entre dos cotas (intermedio); Sₙ como expresión en n, o cuántos términos hay que sumar para obtener un valor, con una ecuación de segundo grado cuya solución negativa o fraccionaria se descarta (avanzado).
- **Medios e incógnitas** (`pa-means`): interpolar medios aritméticos con diferencia entera (básico) o fraccionaria o negativa (intermedio); hallar x para que tres expresiones estén en progresión, y tres números en progresión con suma y producto dados (avanzado).
- **Tres tipos de respuesta nuevos.** `number`: un número exacto (entero, fracción o decimal finito); un decimal que aproxima una fracción periódica recibe «se pide el valor exacto». `poly`: una expresión en n; cualquier forma equivalente es correcta (`3(n − 1) + 7`, `(9n − 27)/2`, `aₙ = …`) y, si no lo es, el mensaje da el primer valor de n en el que difiere o avisa si el grado no coincide. `sequence`: una lista ordenada separada por comas, punto y coma o espacios; con algunos números bien, o todos en otro orden, la respuesta es parcialmente correcta y el mensaje señala la posición que falla.
- **Mensajes para los errores típicos:** contar n saltos en lugar de n − 1, olvidar dividir entre 2 en la suma, confundir a₁ con d, dar el término general cuando se pide la suma, quedarse a un término de la cota o usar b = a + c en lugar de 2b = a + c. Si dos errores dan el mismo valor, se muestra el primero.
- **Teclado:** nuevo grupo *Sucesiones* (aₙ =, Sₙ =, n, n², fracción, paréntesis), que se selecciona automáticamente en estos ejercicios.
- **Glosario:** sección *Progresiones* (6 entradas: término general aₙ, diferencia d, suma Sₙ, medios aritméticos, ≈ y discriminante Δ), el prefijo `pa-` en las abreviaturas y el uso de Δ en este tema en la tabla de símbolos con varios significados.
- Pruebas: `tests/sequences.test.ts` (unas 2 100 comprobaciones: polinomios exactos, parser de expresiones y de listas, fórmulas de aₙ y Sₙ comparadas con la suma término a término, mensajes de los tres tipos de respuesta, coherencia de las respuestas oficiales y variedad) y `tests/e2e/progresiones.spec.ts` (menú y búsqueda, trampa de la suma, expresión con el teclado propio, lista en otro orden, axe en ambos temas y uso sin conexión). La prueba de generadores comprueba además cada respuesta en texto plano y que cada trampa produzca su propio mensaje. La integración continua tiene un paso propio para las progresiones.

### Cambiado

- El tema se sitúa entre *Funciones* y *Números complejos* en la barra lateral, la práctica mixta y el catálogo.
- La descripción de la página, del manifiesto, del README y de las instrucciones del servidor MCP nombra los cinco temas.
- Las listas de números aceptan también la lista entre paréntesis o llaves y los números separados solo por espacios.
- El catálogo y el modo sin interfaz deducen los tipos de respuesta de cada ejercicio con una muestra de 20 semillas por nivel (antes 6, que podía omitir una variante).

### Corregido

- Los exponentes escritos como superíndice (n², z³) se ignoraban sin aviso: `7/2n²` se leía como `7/2n`. Ahora equivalen a `^2`, `^3` en todas las respuestas.
- El parámetro `topic` del prompt MCP `practice-session` se describía como «complex o sets»; ahora enumera los cinco temas.

## [0.8.1] — 2026-12-01

Corrección de errores y pulido de la interfaz en teléfonos.

### Corregido

- **El panel de temas no se podía desplazar en el teléfono.** Los navegadores actuales ajustaban la altura del panel a su contenido (más alto que la pantalla) y, con la página bloqueada detrás, los temas de abajo quedaban fuera de alcance. El panel ocupa ahora exactamente la altura de la pantalla y se desplaza.
- Al abrir el panel en una pantalla táctil, el foco iba al buscador y en Android se abría el teclado del sistema, que tapaba medio panel. Ahora va al ejercicio actual, que además queda a la vista.
- Las listas de los pasos de la solución (por ejemplo, los inversos que hay que agregar) se cortaban en el borde de la pantalla sin indicar que había más. Ahora se reparten en varias líneas cuando no caben.
- El símbolo f(x) de *Funciones* se montaba sobre el nombre del tema en el panel.

### Cambiado

- **Panel de temas:** al abrirse en el teléfono solo queda desplegado el tema actual; los demás se ven como encabezados, de modo que cambiar de tema no exige recorrer los 24 tipos.
- **Cabecera en el teléfono:** botones sin borde, con fondo solo al pulsarlos.
- **Opciones de respuesta:** alineadas a la izquierda, con un indicador de selección como el de un botón de radio; en el teléfono, una por fila.
- **Fórmulas desplazables:** una sombra en el borde indica que hay más contenido a un lado.
- En el teléfono, menos recuadros anidados en el enunciado y un grafo de relación más compacto.

## [0.8.0] — 2026-12-01

Nuevo tema: **Relaciones de equivalencia**, con tres tipos de ejercicio y tres niveles cada uno. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **Reflexiva, simétrica, transitiva** (`r-props`): decidir qué propiedades cumple una relación dada por su grafo (básico), por su matriz o sus pares (intermedio) o por una regla sobre un conjunto de enteros (avanzado: a ≤ b, a ∣ b, a ≡ b (mod n), |a − b| ≤ 1, ab > 0…). Las opciones son la combinación correcta y las tres que difieren de ella en una sola propiedad, así que hay que decidir cada una. La solución da un contraejemplo para cada propiedad que falla (incluido el caso (a, b), (b, a) sin (a, a)) y, con reglas, la justificación general de las que se cumplen.
- **Completar una relación** (`r-close`): pares mínimos que hay que agregar para que sea reflexiva o simétrica (básico), transitiva o reflexiva y simétrica (intermedio) o de equivalencia (avanzado). La clausura transitiva se explica por rondas, con la cadena que exige cada par nuevo; la de equivalencia, agrupando los elementos conectados en clases.
- **Clases de equivalencia y cociente** (`r-classes`): clase de un elemento con la relación dada por un grafo o por una regla, y conjunto cociente A/R como conjunto de conjuntos.
- **Grafos dirigidos** en el enunciado y en la solución, con lazos, flechas de ida y vuelta separadas y los pares agregados, los contraejemplos o la clase resaltados. El nombre accesible enumera los elementos y cada flecha. En la interfaz sin pantalla, campo `graph` en `ExerciseView` y en los pasos de la solución.
- **Mensajes de conjuntos con su nombre:** en las respuestas de pares y de clases, el mensaje habla de pares o de clases en lugar de elementos, y avisa si se incluyen pares que ya estaban en la relación («solo se piden los que hay que agregar»).
- **Glosario:** sección *Relaciones de equivalencia* (13 entradas: a R b, (a, b) ∈ R, ∉, matriz M_R, ⟺, congruencia, divide, producto, valor absoluto, producto cartesiano, unión, clase [a] y conjunto cociente A/R), abreviaturas R, S, mod y M, y tres notaciones con varios significados: (a, b) (par de una relación o intervalo abierto), ∣ («tal que» o «divide a») y [a] (clase de equivalencia o intervalo cerrado).
- Pruebas: `tests/relations.test.ts` (unas 125 000 comprobaciones: propiedades y clausuras comparadas con las definiciones en las 512 relaciones de un conjunto de tres elementos y en relaciones aleatorias mayores, clases, coherencia de las reglas y de sus justificaciones, mensajes y variedad) y `tests/e2e/relaciones.spec.ts` (propiedades con el grafo, clausura con un par ya dado, conjunto cociente, axe en ambos temas y uso sin conexión).

### Cambiado

- El tema se sitúa entre *Álgebra de conjuntos* y *Funciones* en la barra lateral, la práctica mixta y el catálogo.
- La descripción de la página y del manifiesto nombra los cuatro temas.

### Corregido

- `docs/headless.md` mostraba `R` seguido de dos barras invertidas como forma de escribir ℝ ∖ {1, 2} en texto plano; la forma correcta lleva una sola barra.

## [0.7.0] — 2026-11-30

Nuevo tema: **Funciones**, con tres tipos de ejercicio y tres niveles cada uno. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **Dominio, codominio y rango** (`f-range`): rango de una función dada por un diagrama sagital (básico) o por una tabla o un conjunto de pares (intermedio), o los elementos del codominio que no son imagen de ninguno. En el nivel avanzado, dominio natural y rango de funciones reales racionales y cuadráticas.
- **Imagen y preimagen** (`f-img`): imagen f(S) de un subconjunto y preimagen f⁻¹(T) en funciones finitas (por diagrama o por fórmula sobre un conjunto de enteros); en el nivel avanzado, imagen y preimagen de intervalos por funciones afines, cuadráticas y racionales simples.
- **Inyectiva, sobreyectiva, biyectiva** (`f-class`): clasificación por diagrama sagital, pares o fórmula en conjuntos finitos, y de funciones reales f: I → J entre intervalos. La solución da un contraejemplo cuando falla una propiedad (dos elementos con la misma imagen, o un elemento del codominio sin preimagen).
- **Respuestas con intervalos.** Nuevo tipo de respuesta `interval`: uniones de intervalos con extremos racionales, puntos aislados, ℝ, ℝ ∖ {a} y ∅. La comparación es exacta: dos escrituras del mismo conjunto, como (−∞, 1) ∪ (1, ∞) y ℝ ∖ {1}, son igualmente correctas. Si los extremos son correctos pero no los cierres, el mensaje lo dice; también indica si faltan o sobran números. La validación en vivo señala un intervalo al revés, vacío o con un corchete junto a ∞. En texto plano se acepta `[2, inf)`, `(-inf, 1) U (1, inf)` o `R \ {3}`.
- Las imágenes y preimágenes se calculan de forma exacta por tramos monótonos (en el vértice o en la asíntota vertical); las preimágenes de las cuadráticas se generan con extremos racionales.
- **Diagramas sagitales** en el enunciado y en la solución, con el rango o la preimagen resaltados y un nombre accesible que enumera los conjuntos y cada flecha. En la interfaz sin pantalla, campo `arrows` en `ExerciseView` y en los pasos de la solución.
- **Teclado *Intervalos*** con corchetes, paréntesis, ∞, ∪, ℝ, ∖ y llaves; se elige solo en las respuestas de intervalos. Las respuestas de conjuntos con letras abren el grupo *Letras*.
- **Glosario:** sección *Funciones* (14 entradas: f: A → B, imagen de un elemento y de un conjunto, dominio, codominio y rango, preimagen, ℝ, intervalos, ∞, unión de intervalos, ℝ ∖ {a}, vacío, ⟺ y valor absoluto), abreviatura *Dom* y el doble significado de (a, b): par ordenado o intervalo abierto.
- **Tipos de respuesta por nivel.** `TypeInfo` incluye `answerKinds`, con los tipos de respuesta de todos los niveles (`answerKind` sigue indicando el del nivel básico). El catálogo y `math-lab types` los muestran todos, con los campos de respuesta de cada uno; antes solo aparecía el del nivel básico, también en tipos existentes como `s-cart`, `c-polar` y `c-eq`.
- Pruebas: `tests/functions.test.ts` (unas 83 000 comprobaciones: parser de intervalos, aritmética de subconjuntos de ℝ, imagen y preimagen comparadas punto a punto con la evaluación directa, calificación y variedad de los ejercicios) y `tests/e2e/funciones.spec.ts` (intervalos con el teclado físico y con el propio, diagrama sagital, letras, axe en ambos temas y uso sin conexión).

## [0.6.2] — 2026-11-30

Progreso portátil, pistas en las estadísticas y repaso. No añade temas.

### Añadido

- **Exportar e importar el progreso.** En el diálogo *Progreso*, *Exportar* descarga `math-lab-progreso-AAAA-MM-DD.json` con las estadísticas, las pistas y el historial. *Importar…* lee un archivo, muestra lo que contiene y, tras confirmar, sustituye el progreso del navegador. Los totales deben ser válidos; las entradas sueltas dañadas se descartan y se indica cuántas, y un archivo de una versión futura del formato se rechaza con un mensaje claro.
- **El mismo archivo sirve en la terminal:** `math-lab export [ARCHIVO]` y `math-lab import ARCHIVO`, y los métodos `progress.export` y `progress.import` (herramientas MCP `export_progress` e `import_progress`, esta marcada como destructiva). También se puede importar un `session.json` de la terminal.
- **Repaso.** El diálogo *Progreso* muestra *Para repasar*: hasta tres tipos con al menos dos intentos y menos del 80 % de precisión, del peor al mejor, con un botón *Practicar*. La práctica mixta tiene un modo *Repaso: tipos con más fallos*, que se desactiva solo cuando ningún tipo queda por debajo del 80 %. En la terminal, `stats` incluye `review` y `new --review` (`review: true` en `exercise.new`) genera un ejercicio de esos tipos.
- **Pistas en las estadísticas.** Cada tipo cuenta las pistas vistas (columna *Pistas* del desglose y campo `hints` en `byType`). Ver una pista sigue sin contar como intento; si el ejercicio ya está en el historial, su entrada se actualiza con el nuevo número de pistas.
- Pruebas: `tests/progress.test.ts` (45 comprobaciones de pistas, repaso, saneado e ida y vuelta, también por el protocolo) y `tests/e2e/progreso.spec.ts` (repaso, repaso mixto, exportación, importación confirmada, cancelada y no válida, y axe del diálogo).

### Corregido

- Una pista vista después de responder no se reflejaba en el historial, que mostraba el número de pistas del momento de la última respuesta.

## [0.6.1] — 2026-11-30

Versión de rendimiento. No añade temas.

### Cambiado

- **Menos bloqueo durante la carga.** El tiempo total de bloqueo en Lighthouse para móvil baja de 426 ms a 92 ms (mediana de tres ejecuciones) y la puntuación de rendimiento pasa de 89 a 98. Una traza mostró que la evaluación de MathLive ocupa solo unos 30 ms con la CPU a 1/4; el bloqueo venía de hacer todo el arranque en una sola tarea. Ahora:
  - los diálogos *Ayuda*, *Notación* y *Progreso* se construyen al abrirlos por primera vez o cuando el navegador queda inactivo, uno por tarea, en lugar de al arrancar;
  - el arranque se reparte en tareas cortas: evaluación de KaTeX, composición del ejercicio y montaje del resto de la interfaz, que sustituye el contenido estático de una vez;
  - el campo del editor se crea y se monta en tareas distintas de la evaluación de MathLive;
  - en pantallas estrechas, la barra lateral cerrada no se compone (`content-visibility: hidden`), lo que reduce el primer cálculo de diseño.
- Al abrir la dirección sin ejercicio (`/`), la dirección completada sustituye a la original en el historial: el botón Atrás ya no vuelve a una página que generaba otro ejercicio.

### Corregido

- **El ejercicio se desplazaba al cargar la página sin dirección de ejercicio.** La página se pintaba sin ejercicio y este se insertaba un instante después, desplazando el contenido (desplazamiento acumulado de diseño de 0,24 en un móvil emulado; el umbral de «bueno» es 0,1). Ahora el ejercicio se abre en la misma tarea y el desplazamiento es de 0,002.
- El indicador «Cargando el editor…» tiene la altura del campo que lo sustituye, así que el resto del ejercicio ya no salta unos píxeles cuando aparece el editor.

### Añadido

- Prueba de extremo a extremo de la carga sin dirección de ejercicio: sin desplazamiento de diseño y sin entrada adicional en el historial.

## [0.6.0] — 2026-11-30

Diagramas de Venn: tres tipos de ejercicio nuevos en *Álgebra de conjuntos*, en los que el diagrama forma parte del enunciado o de la respuesta. Ejemplos en el [catálogo](docs/catalogo.md).

### Añadido

- **Leer un diagrama de Venn** (`s-vread`): escribir una expresión que represente la región sombreada de un diagrama de dos o tres conjuntos. Se acepta cualquier expresión equivalente; si hay una más breve, el mensaje la muestra.
- **Sombrear un diagrama de Venn** (`s-vshade`): seleccionar las regiones que forman una expresión. Nuevo tipo de respuesta, «regiones», con un diagrama interactivo: clic o toque sobre cada región y una lista de casillas sincronizada («Solo en A», «En A y B, fuera de C»…) para teclado y lector de pantalla. El mensaje indica cuántas regiones sobran o faltan. La solución construye la tabla de pertenencia de cada parte de la expresión.
- **Contar con un diagrama de Venn** (`s-vcount`): el diagrama indica los elementos de cada región, con hasta dos incógnitas que se deducen de los totales dados; se pide el número de elementos de una expresión.
- Los diagramas tienen un nombre accesible que describe las regiones sombreadas y el contenido de cada región, también en las soluciones.
- **Interfaz sin pantalla:** campo `figure` en `ExerciseView` con el diagrama del enunciado y respuestas de tipo `regions` con códigos de región (`110, 000`) o intersecciones (`A ∩ B ∩ C'`). Cada elemento debe ser una sola región, de modo que copiar la expresión del enunciado no basta.
- Pruebas: `tests/e2e/venn.spec.ts` (los tres tipos, clic y casillas, axe en ambos temas), casos de regiones en `tests/parser.test.ts` y del modo sin interfaz en `tests/headless.test.ts`.

### Corregido

- La diferencia de conjuntos escrita como `A \ B`, `A\B` o `A menos B` no se reconocía en texto plano, aunque el formato de los campos de expresiones de conjuntos indicaba `\` como operador.
- La documentación del modo sin interfaz decía que había doce tipos de ejercicio; antes de esta versión había quince y ahora hay dieciocho.

## [0.5.5] — 2026-11-30

Versión de rendimiento y robustez. No añade temas.

### Cambiado

- **El enunciado ya no espera al editor.** La aplicación arranca con KaTeX y muestra el ejercicio; MathLive (188 KB comprimidos, tres cuartas partes del código externo) se descarga mientras tanto y se ejecuta después del primer pintado. Mientras carga, cada campo muestra «Cargando el editor…». En un móvil emulado con 4G lenta y CPU a 1/4, el enunciado aparece en 1,4 s en lugar de 2,6 s y las preguntas de opción múltiple quedan listas un 39 % antes; en las de respuesta escrita el campo está disponible unos 0,35 s más tarde, el tiempo que tarda MathLive en evaluarse tras el pintado.

### Añadido

- **Respuesta en texto si el editor no carga.** Si MathLive no se puede descargar (CDN bloqueada por un filtro de contenido, por ejemplo), los campos pasan a ser de texto plano con la misma escritura que el modo sin interfaz (`sqrt(3)`, `pi/6`, `{1, 2}`, `A union B`), con validación en vivo. Antes, la aplicación mostraba una pantalla de error.
- Prueba de extremo a extremo `tests/e2e/editor.spec.ts`: enunciado visible con el editor retenido y resolución completa en texto plano con el editor bloqueado.
- Lista de revisión manual con NVDA y VoiceOver en [docs/accesibilidad.md](docs/accesibilidad.md).
- Nota sobre la zona horaria de las fechas de este registro.

## [0.5.4] — 2026-11-30

Glosario de notación y abreviaturas, propuesto en [#1](https://github.com/omarPVP123131/Math-Lab/issues/1). No añade temas. La referencia completa está en [docs/glosario.md](docs/glosario.md).

### Añadido

- **Diálogo *Notación*** (botón con icono de libro junto al selector de dificultad, o Alt+G). Muestra primero los símbolos del ejercicio actual («En este ejercicio»), que llevan a su entrada, y después la referencia del tema: símbolo, nombre, significado en lenguaje llano, ejemplo de uso y forma de escribirlo en la respuesta. Incluye los símbolos que cambian de significado según el contexto y las abreviaturas, con su significado y cómo interpretarlas. Se puede cambiar de tema dentro del diálogo.
- **Glosario por tema** en `src/domain/glossary.ts`: 48 símbolos agrupados en *General*, *Álgebra de conjuntos* y *Números complejos*, 11 abreviaturas y la tabla de símbolos ambiguos. Es la fuente única del diálogo, de la interfaz sin pantalla, de los atajos de escritura del editor y de la tabla de sintaxis de la ayuda.
- Documento generado [docs/glosario.md](docs/glosario.md), con índice general y un bloque por tema. `npm run docs:catalog` lo regenera y la integración continua comprueba que está actualizado.
- **Interfaz sin pantalla:** método JSON-RPC `glossary` (completo, por tema o con los símbolos de un ejercicio), herramienta MCP `get_notation_glossary`, recurso `math-lab://glossary`, comando `glossary [ID | TEMA]` (alias `notacion`) en la línea de órdenes, `:notacion` en el modo interactivo y campo `notation` en `ExerciseView`, que lista los símbolos de cada ejercicio.
- Prueba `tests/glossary.test.ts` (`npm run test:glossary`): toda la notación de los ejercicios generados tiene entrada en el glosario de su tema, cada entrada aparece en algún ejercicio, el LaTeX compila, las formas en texto plano documentadas se aceptan como respuesta y cada atajo del editor está registrado.
- Prueba de extremo a extremo `tests/e2e/notacion.spec.ts`, con análisis de axe del diálogo en los temas claro y oscuro.
- La guía de uso documenta los atajos `vacio`/`empty` y `menos`/`setminus`, y la referencia de respuestas de la interfaz sin pantalla, `-` y `symdiff`.

### Cambiado

- **Lectura de fórmulas:** el complemento (`A^c`), la barra superior, las raíces n-ésimas, la congruencia módulo, seno, coseno, arco tangente, argumento, parte real e imaginaria, delta, prima y `\mathcal`/`\mathbf` se leen en español en lugar de como comandos LaTeX.
- En pantallas de menos de 380 px, el selector de dificultad ocupa su propia línea y los botones de herramientas pasan debajo.

## [0.5.3] — 2026-11-30

Versión de accesibilidad y pruebas de extremo a extremo. No añade temas. La guía completa está en [docs/accesibilidad.md](docs/accesibilidad.md).

### Añadido

- **Anuncios para lectores de pantalla** del resultado de cada verificación, de cada pista («Pista 2 de 3: …») y de cada paso de la solución, mediante regiones vivas permanentes. Las respuestas incorrectas se anuncian con prioridad.
- **Lectura en español de las fórmulas** de enunciados, pistas, soluciones y etiquetas de los campos.
- Enlace *Saltar al ejercicio* como primer elemento de la página.
- **Gestión del foco:** al mostrar la solución, el foco pasa a ella; en el último paso, a la respuesta final; con *Mostrar todo*, al primer paso nuevo.
- Las fórmulas anchas que se desplazan horizontalmente pueden recibir el foco y desplazarse con el teclado.
- **Pruebas de extremo a extremo con Playwright** sobre la compilación de producción, en escritorio y en móvil emulado: flujo de práctica con respuesta escrita, opción múltiple y campos múltiples, pistas, enlaces reproducibles y no válidos, persistencia del progreso, uso sin conexión, uso con teclado, anuncios, análisis con axe en los temas claro y oscuro, ausencia de desplazamiento horizontal de 320 a 1366 px y tamaño de los objetivos táctiles.
- Nuevo trabajo `e2e` en la integración continua, que publica el informe de Playwright como artefacto.
- Documento [docs/accesibilidad.md](docs/accesibilidad.md).

### Cambiado

- **Teclado virtual:** las pestañas siguen el patrón de pestañas de WAI-ARIA (flechas, Inicio y Fin; un único punto de tabulación) y tienen nombres descriptivos («Números complejos», «Conjuntos»…).
- **Dificultad:** botones de alternancia (`aria-pressed`) en lugar de un grupo de opciones, de modo que desplazarse con el teclado no genera ejercicios nuevos.
- **Panel lateral en pantallas estrechas:** se comporta como un diálogo modal. El resto de la página queda inerte, el foco pasa al buscador y vuelve al botón de menú al cerrarlo, que indica su estado con `aria-expanded`.
- **Objetivos táctiles de 44 px** con puntero impreciso en botones, pestañas, teclas del teclado virtual y campos. En pantallas de poca altura el teclado virtual conserva su tamaño compacto.
- La integración continua prueba 1 000 semillas por tipo y nivel de dificultad (antes 200).

### Corregido

- El nombre accesible de los campos matemáticos incluía marcas SSML (`<mark name="…"/>`) que algunos lectores de pantalla leían en voz alta.
- Contraste insuficiente del estado «Escritura correcta» y de la marca «exacto».
- La etiqueta de cada campo se leía como código LaTeX.
- Los iconos decorativos de la lista de temas se anunciaban como contenido.

## [0.5.2] — 2026-11-30

Versión de presentación: contenido sin JavaScript, metadatos para compartir y README. No añade temas.

### Añadido

- **Pantalla de carga con contenido.** Mientras cargan las bibliotecas se muestra qué es Math Lab y la lista de temas y tipos de ejercicio. La lista se genera en la compilación a partir del registro de generadores, por lo que no puede quedar desactualizada. Este contenido es también el que leen los buscadores y los servicios de vista previa.
- **Mensaje sin JavaScript** que explica por qué se necesita y ofrece como alternativa el modo sin interfaz (`math-lab.mjs`), en lugar del aviso de una línea.
- **Metadatos para compartir:**
  - URL canónica, `og:url`, `og:site_name` y `og:locale`;
  - imagen de vista previa `og-image.jpg` (1200 × 630, 83 KB) con texto alternativo, y tarjeta grande de Twitter;
  - datos estructurados JSON-LD (`WebApplication`) con la versión publicada.
- La URL pública se toma de `SITE_URL`, del dominio de producción de Vercel o, en su defecto, del despliegue oficial.
- `robots.txt` y `sitemap.xml` generados en la compilación.
- `scripts/og-image.mjs`, que regenera la imagen de vista previa con KaTeX y Playwright.
- README con capturas de escritorio y de móvil, enlace a la aplicación e insignia de estado del sitio.

### Cambiado

- La pantalla de carga respeta las zonas seguras de los dispositivos con muesca (`env(safe-area-inset-*)`) y usa `100dvh`.

## [0.5.1] — 2026-11-30

Versión de robustez: uso sin conexión real, cabeceras de seguridad y manejo de errores. No añade temas.

### Corregido

- **Uso sin conexión en la primera visita.** El service worker solo guardaba los recursos que se solicitaban cuando ya controlaba la página, de modo que tras la primera visita faltaban el JavaScript y el CSS de la aplicación, KaTeX, MathLive y sus fuentes, y la aplicación no arrancaba sin red. Ahora todos ellos se descargan durante la instalación.

### Añadido

- Precaché generada en la compilación: el complemento `math-lab-precache` completa `sw.js` con los archivos de `assets/` y los recursos de la CDN. La caché toma su nombre de un hash de esa lista, por lo que ya no hay que incrementar ninguna constante a mano.
- Aviso «Hay una versión nueva de Math Lab» con el botón *Actualizar*. La versión nueva no se activa hasta que el usuario la acepta, para no interrumpir un ejercicio. Comprobación de actualizaciones cada hora en sesiones largas.
- Aviso «Math Lab ya está disponible sin conexión» cuando termina la primera instalación, y aviso al perder la conexión.
- Cabeceras de seguridad en `vercel.json`:
  - `Content-Security-Policy` limitada al propio sitio y a `cdn.jsdelivr.net`, sin `'unsafe-inline'` ni `'unsafe-eval'` en scripts; el script en línea del tema se autoriza por su hash;
  - `frame-ancestors *`, para permitir explícitamente la incrustación en otros sitios;
  - `Permissions-Policy`, `Strict-Transport-Security` y `Cross-Origin-Opener-Policy`.
- `vite preview` aplica las mismas cabeceras que Vercel, para probar la CSP en local.
- Prueba `tests/headers.test.ts` (también en la integración continua): exige las cabeceras de seguridad, que la CSP permita exactamente los orígenes que usa la aplicación y que incluya el hash vigente del script en línea.
- Mensajes claros ante errores:
  - enlace con un tipo, una dificultad o una semilla no válidos: se abre un ejercicio equivalente y se indica;
  - fallo al generar un ejercicio: se genera otro del mismo tipo en lugar de dejar la pantalla vacía;
  - almacenamiento bloqueado (modo privado) o lleno: se avisa de que el progreso no se guardará;
  - primera visita sin conexión: la pantalla de error lo explica en lugar de culpar a la CDN;
  - errores no previstos: aviso único que sugiere recargar.
- Los avisos admiten un botón de acción y de cierre, y los importantes se anuncian de inmediato a los lectores de pantalla.

### Cambiado

- MathLive usa las fuentes de KaTeX, que son idénticas byte a byte; se descarga y guarda un único juego (unos 250 KB menos).
- Las versiones, hashes y fuentes de la CDN pasan a `src/services/cdn-manifest.ts`, un módulo sin DOM que comparten la aplicación, la compilación y las pruebas.
- Se elimina la cabecera redundante `Service-Worker-Allowed`.

## [0.5.0] — 2026-11-30

Primera versión de tema de la hoja de ruta: conjuntos por extensión y por comprensión.

### Añadido

- **De comprensión a extensión** (`s-ext`): escribir por extensión un conjunto definido por una propiedad.
  - Básico: intervalos de enteros, múltiplos, divisores y paridad.
  - Intermedio: primos, cuadrados acotados, valor absoluto, ecuaciones de segundo grado e imágenes de la forma {f(k) | k ∈ ℤ, a ≤ k ≤ b}.
  - Avanzado: inecuaciones cuadráticas, ecuaciones cúbicas, condiciones compuestas y ecuaciones con coeficiente principal distinto de 1.
- **De extensión a comprensión** (`s-comp`): elegir, entre cuatro descripciones, la que define el conjunto dado. Las opciones incorrectas son, preferentemente, de la misma familia y siempre tienen una extensión distinta.
- **Igualdad e inclusión** (`s-rel`): decidir si A = B, A ⊊ B, B ⊊ A o ninguna, con un conjunto por comprensión y otro por extensión; en el nivel avanzado, ambos por comprensión.
- Pistas graduales y solución paso a paso que justifican qué elementos cumplen la propiedad.
- Las opciones de respuesta con fórmulas se muestran a ancho completo, con su letra, y se ajustan en pantallas estrechas.
- Prueba `tests/comprehension.test.ts`, que contrasta cada extensión declarada con su predicado en un intervalo veinte veces mayor que el de búsqueda.
- Convenciones de notación (ℕ sin el cero, inclusión estricta) en la guía de uso, y garantías de estos ejercicios en la documentación de verificación.

## [0.4.0] — 2026-11-30

Versión dedicada a la interfaz. No añade temas nuevos.

### Cambiado

- **Enunciados más legibles.**
  - Los datos se presentan en un recuadro propio, uno por línea, separados de la pregunta (nuevo campo `given` del ejercicio, también disponible en el modo sin interfaz).
  - Se han acortado los enunciados: las instrucciones de formato pasan al campo de respuesta.
  - Los números aislados se componen con la fuente del texto en lugar de la fuente matemática, y las fórmulas se muestran a mayor tamaño.
  - Los problemas de cardinalidad presentan cada dato en una línea.
  - Las exponenciales complejas se escriben con el exponente en una sola línea ($e^{2\pi i/3}$).
- **Escritura de respuestas más sencilla.**
  - Cada campo muestra una indicación breve del formato y ejemplos legibles a tamaño normal.
  - La validación en vivo solo aparece cuando hay texto escrito.
  - El botón del teclado matemático se sitúa junto al campo de respuesta.
  - Al abrir el teclado, el campo activo se desplaza para quedar visible.
- **Interfaz simplificada.**
  - La cabecera queda reducida a la marca, un indicador de progreso (resueltos, racha y precisión) que abre el panel de progreso, el tema y la ayuda.
  - La barra lateral agrupa los tipos en secciones plegables por tema, con una línea por tipo, el recuento de tipos resueltos y un buscador que no distingue tildes.
  - La práctica mixta pasa a ser un selector que admite cualquier tema.
  - El encabezado del ejercicio muestra el tema, el título y la descripción, con la dificultad y el botón de compartir al lado.
  - Los botones de acción se reducen a Verificar, Pista (con el número de pistas restantes), Solución y Siguiente.
  - La retroalimentación incluye un título breve (Correcto, Casi, Incorrecto) y mensajes con concordancia de número («falta 1 solución», «faltan 2 soluciones»).
- **Adaptación completa a pantallas**, verificada desde 320 px hasta escritorio y en horizontal:
  - panel lateral desplegable por debajo de 960 px;
  - botones en cuadrícula y diálogos a pantalla completa por debajo de 640 px;
  - teclado compacto en pantallas bajas;
  - expresiones largas con desplazamiento horizontal sin desbordar la página;
  - objetivos táctiles de al menos 40 px;
  - márgenes seguros en pantallas con muesca.
- Los temas se presentan en el orden del programa (`TOPIC_ORDER`): primero conjuntos, después números complejos.
- Texto base de 16 px y jerarquía tipográfica revisada.

### Añadido

- Encabezado con botón de cierre en el panel lateral móvil.
- `docs/hoja-de-ruta.md`: plan de publicación de los temas restantes, uno por versión.

### Eliminado

- El botón «Limpiar» del panel de ejercicio; el teclado matemático conserva la tecla equivalente.

## [0.3.0] — 2026-11-30

### Añadido

- **Modo sin interfaz** (`src/headless`), que expone todas las funciones de la aplicación sin navegador:
  - línea de comandos `math-lab` con los comandos `types`, `new`, `show`, `hint`, `validate`, `check`, `solution`, `stats`, `syntax`, `call` y `play`;
  - servidor JSON-RPC 2.0 por stdin/stdout (`math-lab rpc`), con lotes, notificaciones, validación de parámetros por esquema JSON y autodescripción (`rpc.describe`);
  - servidor Model Context Protocol por stdio (`math-lab mcp`) con diez herramientas, dos recursos y un prompt de sesión de práctica; negocia las versiones de protocolo 2024-11-05 a 2025-11-25;
  - salida en Markdown o JSON, sesión persistente opcional y enlaces a la versión web;
  - compilación en un único archivo sin dependencias (`bin/math-lab.mjs`), publicado también en cada despliegue como `/math-lab.mjs`.
- **Normalización de respuestas en texto plano** (`src/checking/normalize.ts`): `sqrt(3)`, `√3`, `pi`, `±`, `°`, `{1,2}`, `∪`, `∩`, `A'`, `cis(θ)`, `e^(iθ)` y equivalentes se traducen al LaTeX del verificador.
- **Práctica mixta**: tipos de ejercicio aleatorios de todo el catálogo, solo de números complejos o solo de conjuntos (Alt+M).
- **Panel de progreso** (Alt+P): resumen, precisión por tipo de ejercicio e historial de los últimos ejercicios con acceso directo.
- **Uso sin conexión e instalación** como aplicación web progresiva: service worker, manifiesto e iconos.
- Sección «Modo sin interfaz» en el diálogo de ayuda, con descarga de la CLI.
- Documentación en `docs/`: guía de uso, modo sin interfaz, verificación matemática, arquitectura, despliegue y catálogo de ejercicios generado automáticamente (`npm run docs:catalog`).
- `SECURITY.md`, `.editorconfig`, `.nvmrc` y plantillas de GitHub revisadas.
- Pruebas del modo sin interfaz (`tests/headless.test.ts`): normalización sobre miles de respuestas oficiales, ejemplos documentados, reglas de práctica, sesión, JSON-RPC, MCP y la CLI como proceso real.

### Cambiado

- **Nuevo nombre: Math Lab** (antes Álgebra Lab). Nuevo logotipo e iconos.
- Las reglas de práctica (intentos, rachas, historial) se trasladan a `src/domain/practice.ts` y la descripción de los campos de respuesta a `src/domain/answer-fields.ts`, compartidas por la web y el modo sin interfaz.
- Iconos SVG propios en lugar de emojis y símbolos tipográficos en toda la interfaz.
- Textos de la interfaz y de la documentación revisados con registro formal.
- El enlace de «Compartir» se construye a partir del ejercicio y no de la dirección actual.
- Claves de almacenamiento `math-lab:stats:v1` y `math-lab:prefs:v1`; los datos de versiones anteriores se migran automáticamente.
- La integración continua se ejecuta en Node 20 y 22 e incluye las pruebas del modo sin interfaz.
- Comprobación de tipos separada para el código del navegador (`tsconfig.json`) y el de Node (`tsconfig.node.json`).

### Corregido

- La etiqueta «Práctica mixta» del ejercicio se actualiza al activar o desactivar el modo.
- El formato documentado de las respuestas en forma binómica describe con exactitud lo que se comprueba.

### Eliminado

- `scripts/show-exercise.ts`, sustituido por `math-lab show` y `math-lab solution`.

## [0.2.0] — 2026-11-30

Versión de consolidación, sin temas nuevos.

### Corregido

- **El teclado virtual no funcionaba.** Cuando la página se ejecuta dentro de un marco incrustado, MathLive delega su teclado en la ventana superior, que nunca lo mostraba. Se sustituyó por un teclado propio que inserta en el campo activo sin retirarle el foco.
- En dispositivos táctiles, con el teclado virtual abierto ya no aparece también el teclado del sistema.
- El teclado virtual ya no oculta el contenido: la página reserva su altura y la retroalimentación se desplaza a la vista.
- El dibujo de diagramas de Venn fallaba con conjuntos con nombres distintos de A, B y C.

### Añadido

- Teclado virtual con capas 123, ℂ, ∪ ∩ y abc, seleccionada automáticamente según el ejercicio.
- Validación de sintaxis en tiempo real y ejemplo de formato en cada campo.
- Atajos de teclado globales, diálogo de ayuda y sustituciones de escritura en el editor.
- Revelado progresivo de la solución e indicación de comparación exacta o numérica.
- Botón para compartir el ejercicio, tema claro, oscuro o automático, menú lateral en móvil y contador de resueltos por tipo.
- Pantalla de carga y pantalla de error con reintento.
- Archivos del proyecto: registro de cambios, guía de contribución, licencia, integración continua y plantillas.
- Prueba de separación por capas.

### Cambiado

- Arquitectura por capas: `core`, `domain`, `checking`, `services`, `ui` y `app`; un archivo por generador.
- Interfaz reescrita en componentes sin framework con un store observable.
- KaTeX y MathLive se cargan desde jsDelivr con versión fija y SRI; el paquete de la aplicación pasa de 1 145 KB a 98 KB.
- Los diagramas de Venn de las soluciones se describen como datos y la interfaz los dibuja.
- Claves de almacenamiento con espacio de nombres y migración automática.

### Eliminado

- Fuentes de MathLive copiadas en `public/`.

## [0.1.0] — 2026-11-29

### Añadido

- Primera versión: doce tipos de ejercicio procedurales en dos temas.
  - Números complejos: operaciones, división, potencias de i, forma polar y exponencial, De Moivre, raíces n-ésimas y ecuaciones.
  - Conjuntos: operaciones, simplificación con leyes, identidades, cardinalidad, producto cartesiano y conjunto potencia.
- Núcleo de aritmética exacta: racionales sobre `BigInt`, radicales y ángulos múltiplos de π/12.
- Editor MathLive, verificación exacta con respaldo numérico, pistas y solución paso a paso con diagramas de Venn.
- Estadísticas y racha en `localStorage`; ejercicios reproducibles por URL.
- Despliegue estático en Vercel.

[Sin publicar]: https://github.com/omarPVP123131/Math-Lab/compare/v0.70.0...HEAD
[0.70.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.69.1...v0.70.0
[0.69.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.69.0...v0.69.1
[0.69.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.68.0...v0.69.0
[0.68.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.67.0...v0.68.0
[0.67.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.66.0...v0.67.0
[0.66.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.65.0...v0.66.0
[0.65.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.64.0...v0.65.0
[0.64.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.63.0...v0.64.0
[0.63.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.62.0...v0.63.0
[0.62.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.61.0...v0.62.0
[0.61.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.60.2...v0.61.0
[0.60.2]: https://github.com/omarPVP123131/Math-Lab/compare/v0.60.1...v0.60.2
[0.60.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.60.0...v0.60.1
[0.60.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.59.0...v0.60.0
[0.59.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.58.0...v0.59.0
[0.58.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.57.0...v0.58.0
[0.57.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.56.0...v0.57.0
[0.56.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.55.0...v0.56.0
[0.55.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.54.0...v0.55.0
[0.54.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.53.0...v0.54.0
[0.53.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.52.0...v0.53.0
[0.52.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.51.0...v0.52.0
[0.51.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.50.0...v0.51.0
[0.50.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.49.0...v0.50.0
[0.49.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.48.0...v0.49.0
[0.48.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.47.0...v0.48.0
[0.47.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.46.0...v0.47.0
[0.46.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.45.0...v0.46.0
[0.45.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.44.0...v0.45.0
[0.44.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.43.0...v0.44.0
[0.43.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.42.1...v0.43.0
[0.42.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.42.0...v0.42.1
[0.42.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.41.0...v0.42.0
[0.41.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.40.0...v0.41.0
[0.40.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.39.3...v0.40.0
[0.39.3]: https://github.com/omarPVP123131/Math-Lab/compare/v0.39.2...v0.39.3
[0.39.2]: https://github.com/omarPVP123131/Math-Lab/compare/v0.39.1...v0.39.2
[0.39.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.39.0...v0.39.1
[0.39.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.38.1...v0.39.0
[0.38.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.38.0...v0.38.1
[0.38.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.37.0...v0.38.0
[0.37.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.36.0...v0.37.0
[0.36.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.35.0...v0.36.0
[0.35.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.34.0...v0.35.0
[0.34.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.33.0...v0.34.0
[0.33.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.32.0...v0.33.0
[0.32.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.31.0...v0.32.0
[0.31.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.30.1...v0.31.0
[0.30.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.30.0...v0.30.1
[0.30.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.29.0...v0.30.0
[0.29.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.28.0...v0.29.0
[0.28.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.27.0...v0.28.0
[0.27.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.25.0...v0.26.0
[0.25.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.24.0...v0.25.0
[0.24.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.23.0...v0.24.0
[0.23.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.21.1...v0.22.0
[0.21.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.21.0...v0.21.1
[0.21.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.17.1...v0.18.0
[0.17.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.17.0...v0.17.1
[0.17.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.14.1...v0.15.0
[0.14.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.14.0...v0.14.1
[0.14.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.11.1...v0.12.0
[0.11.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.11.0...v0.11.1
[0.11.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.8.1...v0.9.0
[0.8.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.6.2...v0.7.0
[0.6.2]: https://github.com/omarPVP123131/Math-Lab/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.5.5...v0.6.0
[0.5.5]: https://github.com/omarPVP123131/Math-Lab/compare/v0.5.4...v0.5.5
[0.5.4]: https://github.com/omarPVP123131/Math-Lab/compare/v0.5.3...v0.5.4
[0.5.3]: https://github.com/omarPVP123131/Math-Lab/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/omarPVP123131/Math-Lab/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/omarPVP123131/Math-Lab/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/omarPVP123131/Math-Lab/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/omarPVP123131/Math-Lab/releases/tag/v0.1.0
