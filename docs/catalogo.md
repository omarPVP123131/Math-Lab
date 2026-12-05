# Catálogo de ejercicios

> Documento generado automáticamente con `npm run docs:catalog` a partir de `src/domain`. No se edita a mano.

Cada tipo de ejercicio admite tres niveles de dificultad. Los ejemplos se identifican como `tipo/dificultad/semilla`;
el mismo identificador produce siempre el mismo ejercicio en la web (`#tipo/dificultad/semilla`) y en el modo sin interfaz.

<!-- Área: Álgebra superior -->

## Álgebra de conjuntos

Notación del tema: [glosario](glosario.md#álgebra-de-conjuntos).

| Id | Tipo | Respuesta |
|---|---|---|
| `s-ext` | De comprensión a extensión | Conjunto por extensión |
| `s-comp` | De extensión a comprensión | Opción múltiple |
| `s-rel` | Igualdad e inclusión | Opción múltiple |
| `s-ops` | Operaciones con conjuntos | Conjunto por extensión |
| `s-simp` | Simplificación con leyes | Expresión de conjuntos |
| `s-ident` | ¿Identidad verdadera? | Opción múltiple |
| `s-vread` | Leer un diagrama de Venn | Expresión de conjuntos |
| `s-vshade` | Sombrear un diagrama de Venn | Regiones de un diagrama de Venn |
| `s-vcount` | Contar con un diagrama de Venn | Número entero |
| `s-card` | Cardinalidad e inclusión–exclusión | Número entero |
| `s-cart` | Producto cartesiano y potencia | Conjunto por extensión; número entero |

### De comprensión a extensión (`s-ext`)

Enumerar los elementos de un conjunto descrito por una propiedad.

**Ejemplo, nivel Básico** — `s-ext/1/7`

> - Se toma $\mathbb{N} = \{1, 2, 3, \dots\}$.
>
> Escribe el conjunto por extensión:
>
> $$A = \{x \in \mathbb{N} \mid x \le 8\}$$

Respuesta: $A = \{1, 2, 3, 4, 5, 6, 7, 8\}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `s-ext/3/7`

> Escribe el conjunto por extensión:
>
> $$A = \{x \in \mathbb{Z} \mid x^{2} + 3x - 4 \le 0\}$$

Respuesta: $A = \{-4, -3, -2, -1, 0, 1\}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b). Ejemplos: `{1, 4, 7}`, `\{1, 4, 7\}`, `∅`, `{}`, `{(1,a), (2,b)}`, `{∅, {1}}`.

### De extensión a comprensión (`s-comp`)

Reconocer la propiedad que define un conjunto dado por sus elementos.

**Ejemplo, nivel Básico** — `s-comp/1/7`

> - Se toma $\mathbb{N} = \{1, 2, 3, \dots\}$.
>
> ¿Qué descripción por comprensión corresponde al conjunto $B$?
>
> $$B = \{1, 2, 3, 4, 5, 6, 7, 8\}$$

Respuesta: $B = \{x \in \mathbb{N} \mid x \le 8\}$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `s-comp/3/7`

> ¿Qué descripción por comprensión corresponde al conjunto $B$?
>
> $$B = \{-4, -3, -2, -1, 0, 1\}$$

Respuesta: $B = \{x \in \mathbb{Z} \mid x^{2} + 3x - 4 \le 0\}$ · 7 pasos de solución · 2 pistas

### Igualdad e inclusión (`s-rel`)

Comparar conjuntos dados por extensión y por comprensión.

**Ejemplo, nivel Básico** — `s-rel/1/7`

> - $A = \{x \in \mathbb{Z} \mid -1 < x < 4\}$
> - $B = \{0, 1, 2, 3\}$
>
> ¿Qué relación hay entre $A$ y $B$? ($\subsetneq$ indica inclusión estricta.)

Respuesta: $A = B$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `s-rel/3/7`

> - $A = \{x \in \mathbb{Z} \mid x^{2} - 8x + 12 \le 0\}$
> - $B = \{2, 3, 4, 5, 6\}$
>
> ¿Qué relación hay entre $A$ y $B$? ($\subsetneq$ indica inclusión estricta.)

Respuesta: $A = B$ · 6 pasos de solución · 2 pistas

### Operaciones con conjuntos (`s-ops`)

Unión, intersección, diferencia, complemento y diferencia simétrica.

**Ejemplo, nivel Básico** — `s-ops/1/7`

> - $U = \{1, 2, 3, 4, 5, 6, 7, 8, 9, 10\}$
> - $A = \{2, 5, 7\}$
> - $B = \{1, 4, 6, 8\}$
>
> Calcula:
>
> $$\left(A \cup B^{c}\right)^{c}$$

Respuesta: $\{1, 4, 6, 8\}$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `s-ops/3/7`

> - $U = \{1, 2, \dots, 15\}$
> - $A = \{4, 8, 9, 12, 15\}$
> - $B = \{1, 6, 7, 11, 13, 15\}$
> - $C = \{3, 4, 5, 6, 7, 12, 14\}$
>
> Calcula:
>
> $$C \,\triangle\, A \,\triangle\, \left(B \setminus \left(B \,\triangle\, C\right)\right)$$

Respuesta: $\{3, 5, 8, 9, 14, 15\}$ · 5 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b). Ejemplos: `{1, 4, 7}`, `\{1, 4, 7\}`, `∅`, `{}`, `{(1,a), (2,b)}`, `{∅, {1}}`.

### Simplificación con leyes (`s-simp`)

Reduce expresiones con De Morgan, absorción, distributiva…

**Ejemplo, nivel Básico** — `s-simp/1/7`

> Simplifica al máximo con las leyes del álgebra de conjuntos:
>
> $$A \cup \left(A \cap C\right)$$

Respuesta: $A$ · 2 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `s-simp/3/7`

> Simplifica al máximo con las leyes del álgebra de conjuntos:
>
> $$A \cup \left(\left(A \cap C\right)^{c} \cap \left(A \cap C \cap B\right)^{c}\right)^{c}$$

Respuesta: $A$ · 5 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Una expresión de conjuntos con las variables A, B, equivalente a la dada y con el menor número de apariciones de variables. Operadores: ∪, ∩, \ o - (diferencia), △, complemento (A' o A^c), paréntesis. Ejemplos: `A ∩ B'`, `A \cap B^{c}`, `A cap B^c`, `(A ∪ B)^c`.

### ¿Identidad verdadera? (`s-ident`)

Decide y justifica con tabla de pertenencia o contraejemplo.

**Ejemplo, nivel Básico** — `s-ident/1/7`

> ¿La siguiente identidad es válida para cualesquiera conjuntos?
>
> $$\left(A \cup B\right)^{c} = A^{c} \cap B^{c}$$

Respuesta: $\text{Verdadera}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `s-ident/3/7`

> ¿La siguiente identidad es válida para cualesquiera conjuntos?
>
> $$\left(A \cup B\right)^{c} = A^{c} \cap B^{c}$$

Respuesta: $\text{Verdadera}$ · 3 pasos de solución · 2 pistas

### Leer un diagrama de Venn (`s-vread`)

Escribe la expresión de conjuntos que representa la región sombreada.

**Ejemplo, nivel Básico** — `s-vread/1/7`

> Escriba una expresión de conjuntos que represente la región sombreada del diagrama.

Respuesta: $A \cap B$ · 2 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `s-vread/3/7`

> Escriba una expresión de conjuntos que represente la región sombreada del diagrama.

Respuesta: $\left(B \cup C\right) \setminus \left(A \cap B \cap C\right)$ · 3 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Una expresión de conjuntos con las variables A, B que describa exactamente la región sombreada. Se acepta cualquier expresión equivalente. Operadores: ∪, ∩, \ o - (diferencia), △, complemento (A' o A^c), paréntesis. Ejemplos: `A ∩ B'`, `A \cap B^{c}`, `(A ∪ B) \ C`, `A △ B`.

### Sombrear un diagrama de Venn (`s-vshade`)

Selecciona en el diagrama las regiones que forman una expresión de conjuntos.

**Ejemplo, nivel Básico** — `s-vshade/1/7`

> Sombree en el diagrama todas las regiones que forman el conjunto:
>
> $$A \cap B$$

Respuesta: $A \cap B$ · 2 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `s-vshade/3/7`

> Sombree en el diagrama todas las regiones que forman el conjunto:
>
> $$\left(B \cup C\right) \setminus \left(A \cap B \cap C\right)$$

Respuesta: $A \cap B \cap C^{c}, A \cap B^{c} \cap C, A^{c} \cap B \cap C, A^{c} \cap B \cap C^{c}, A^{c} \cap B^{c} \cap C$ · 2 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Las regiones del diagrama que forman el conjunto, separadas por comas. Cada región se escribe con un código de 2 cifras, una por conjunto en el orden A, B (1 dentro, 0 fuera; p. ej. 10 = solo en A), o como intersección de todos los conjuntos o sus complementos (p. ej. A ∩ B'). Cada elemento debe ser una sola región. Ejemplos: `10, 01`, `A ∩ B', A' ∩ B`, `11`.

### Contar con un diagrama de Venn (`s-vcount`)

Completa las regiones desconocidas a partir de los totales y cuenta los elementos de una expresión.

**Ejemplo, nivel Básico** — `s-vcount/1/7`

> El diagrama indica el número de elementos de cada región. ¿Cuántos elementos tiene $\left(A \cap B\right)^{c}$?

Respuesta: $28$ · 1 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `s-vcount/3/7`

> - $|A| = 25$
> - $|U| = 49$
>
> El diagrama indica el número de elementos de cada región; las regiones $x$ e $y$ son desconocidas. ¿Cuántos elementos tiene $A \cap \left(B \cup C\right)$?

Respuesta: $16$ · 3 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Un número entero. Ejemplos: `42`.

### Cardinalidad e inclusión–exclusión (`s-card`)

Problemas de encuestas con diagramas de Venn.

**Ejemplo, nivel Básico** — `s-card/1/7`

> - Estudiantes encuestados: $57$
> - Estudian Inglés: $29$
> - Estudian Francés: $23$
> - Estudian Inglés y Francés: $4$
>
> ¿Cuántos no estudian **ninguna** de las dos?

Respuesta: $9$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `s-card/3/7`

> - Estudiantes encuestados: $102$
> - Estudian Inglés: $60$
> - Estudian Francés: $52$
> - Estudian Alemán: $41$
> - Estudian Inglés y Francés: $27$
> - Estudian Inglés y Alemán: $21$
> - Estudian Francés y Alemán: $14$
> - Estudian las tres: $2$
>
> ¿Cuántos estudian Francés o Alemán pero **no** Inglés?

Respuesta: $33$ · 12 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número entero. Ejemplos: `42`.

### Producto cartesiano y potencia (`s-cart`)

A×B, P(A) y combinaciones.

**Ejemplo, nivel Básico** — `s-cart/1/7`

> - $A = \{2, 5\}$
> - $B = \{x, y\}$
>
> Calcula:
>
> $$B \times A$$

Respuesta: $\{(x, 2), (x, 5), (y, 2), (y, 5)\}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `s-cart/3/7`

> - $A = \{2, 3, 5\}$
> - $B = \{1, 4, 5\}$
>
> Calcula:
>
> $$\mathcal{P}(A) \cap \mathcal{P}(B)$$

Respuesta: $\{\varnothing, \{5\}\}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (conjunto por extensión):

- `main`: Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b). Ejemplos: `{1, 4, 7}`, `\{1, 4, 7\}`, `∅`, `{}`, `{(1,a), (2,b)}`, `{∅, {1}}`.

Campos de respuesta (número entero):

- `main`: Un número entero. Ejemplos: `42`.

## Relaciones de equivalencia

Notación del tema: [glosario](glosario.md#relaciones-de-equivalencia).

| Id | Tipo | Respuesta |
|---|---|---|
| `r-props` | Reflexiva, simétrica, transitiva | Opción múltiple |
| `r-close` | Completar una relación | Conjunto por extensión |
| `r-classes` | Clases de equivalencia y cociente | Conjunto por extensión |

### Reflexiva, simétrica, transitiva (`r-props`)

Decidir qué propiedades cumple una relación dada por un grafo, sus pares, su matriz o una regla, con contraejemplos.

**Ejemplo, nivel Básico** — `r-props/1/7`

> La relación $S$ en $A = \{1, 2, 3\}$ está dada por el grafo. ¿Qué propiedades cumple?

Respuesta: $\text{Reflexiva, simétrica y transitiva (de equivalencia)}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `r-props/3/7`

> - $A = \{1, 4, 5, 9, 10, 14\}$
>
> En $A$ se define la relación $R$. ¿Qué propiedades cumple?
>
> $$a \mathrel{R} b \iff a \equiv b \pmod{4}$$

Respuesta: $\text{Reflexiva, simétrica y transitiva (de equivalencia)}$ · 5 pasos de solución · 2 pistas

### Completar una relación (`r-close`)

Pares mínimos que hay que agregar para que una relación sea reflexiva, simétrica, transitiva o de equivalencia (clausuras).

**Ejemplo, nivel Básico** — `r-close/1/7`

> La relación $S$ en $A = \{1, 2, 3\}$ está dada por el grafo. ¿Qué pares hay que agregar, como mínimo, para que sea reflexiva? Escriba el conjunto de los pares que faltan.

Respuesta: $\{(1, 1), (2, 2), (3, 3)\}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `r-close/3/7`

> La relación $R$ en $A = \{1, 2, 3, 4, 5\}$ está dada por sus pares. ¿Qué pares hay que agregar, como mínimo, para que sea una relación de equivalencia? Escriba el conjunto de los pares que faltan.
>
> $$R = \{(3, 2),\ (4, 4),\ (4, 5)\}$$

Respuesta: $\{(1, 1), (2, 2), (2, 3), (3, 3), (5, 4), (5, 5)\}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b). Ejemplos: `{1, 4, 7}`, `\{1, 4, 7\}`, `∅`, `{}`, `{(1,a), (2,b)}`, `{∅, {1}}`.

### Clases de equivalencia y cociente (`r-classes`)

Clase de equivalencia de un elemento y conjunto cociente, con relaciones dadas por un grafo, una matriz o una regla.

**Ejemplo, nivel Básico** — `r-classes/1/7`

> La relación de equivalencia $R$ en $A = \{1, 2, 3, 4\}$ está dada por el grafo. Escriba la clase de equivalencia $[4]$.

Respuesta: $\{1, 3, 4\}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `r-classes/3/7`

> - $A = \{1, 2, 4, 5, 9, 10, 11, 14\}$
>
> En $A$ se define la relación de equivalencia $S$. Escriba el conjunto cociente $A/S$ (el conjunto de las clases de equivalencia).
>
> $$a \mathrel{S} b \iff a \equiv b \pmod{4}$$

Respuesta: $\{\{1, 5, 9\}, \{2, 10, 14\}, \{4\}, \{11\}\}$ · 7 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b). Ejemplos: `{1, 4, 7}`, `\{1, 4, 7\}`, `∅`, `{}`, `{(1,a), (2,b)}`, `{∅, {1}}`.

## Funciones

Notación del tema: [glosario](glosario.md#funciones).

| Id | Tipo | Respuesta |
|---|---|---|
| `f-range` | Dominio, codominio y rango | Conjunto por extensión; intervalo o unión de intervalos |
| `f-img` | Imagen y preimagen | Conjunto por extensión; intervalo o unión de intervalos |
| `f-class` | Inyectiva, sobreyectiva, biyectiva | Opción múltiple |

### Dominio, codominio y rango (`f-range`)

Dominio, codominio y rango de funciones dadas por diagramas sagitales, tablas, pares ordenados o fórmulas reales.

**Ejemplo, nivel Básico** — `f-range/1/7`

> La función $h\colon A\to B$ está dada por el diagrama sagital. ¿Qué elementos del **codominio** no son imagen de ningún elemento? (Escriba $\varnothing$ si no hay ninguno.)

Respuesta: $\{p, q, s, t\}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `f-range/3/7`

> Determine el **dominio natural** de la función real $f$. Escríbalo con intervalos.
>
> $$f(x) = \frac{4}{x-2}$$

Respuesta: $\mathbb{R}\setminus\{2\}$ · 2 pasos de solución · 2 pistas

Campos de respuesta (conjunto por extensión):

- `main`: Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b). Ejemplos: `{1, 4, 7}`, `\{1, 4, 7\}`, `∅`, `{}`, `{(1,a), (2,b)}`, `{∅, {1}}`.

Campos de respuesta (intervalo o unión de intervalos):

- `main`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.

### Imagen y preimagen (`f-img`)

Imagen de un subconjunto y preimagen de un conjunto, en funciones finitas y en funciones reales sobre intervalos.

**Ejemplo, nivel Básico** — `f-img/1/7`

> Para la función $h\colon A\to B$ del diagrama: calcule la **preimagen** $h^{-1}(T)$ del conjunto $T = \{p\}$. (Escriba $\varnothing$ si es vacía.)

Respuesta: $\varnothing$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `f-img/3/7`

> Calcule la **imagen** $f(I)$ del intervalo $I = (-2,\ 2]$. Escríbala con intervalos.
>
> $$f(x) = -2x$$

Respuesta: $[-4,\ 4)$ · 3 pasos de solución · 2 pistas

Campos de respuesta (conjunto por extensión):

- `main`: Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b). Ejemplos: `{1, 4, 7}`, `\{1, 4, 7\}`, `∅`, `{}`, `{(1,a), (2,b)}`, `{∅, {1}}`.

Campos de respuesta (intervalo o unión de intervalos):

- `main`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.

### Inyectiva, sobreyectiva, biyectiva (`f-class`)

Clasificar funciones dadas por diagramas sagitales, pares, fórmulas en conjuntos finitos y funciones reales entre intervalos.

**Ejemplo, nivel Básico** — `f-class/1/7`

> La función $h\colon A\to B$ está dada por el diagrama sagital. ¿Cómo se clasifica?

Respuesta: $\text{Biyectiva (inyectiva y sobreyectiva)}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `f-class/3/7`

> ¿Cómo se clasifica la función $f$?
>
> $$f\colon (0,\ \infty) \to (-\infty,\ -1),\quad f(x) = \frac{-x-2}{x}$$

Respuesta: $\text{Biyectiva (inyectiva y sobreyectiva)}$ · 6 pasos de solución · 2 pistas

## Progresiones

Notación del tema: [glosario](glosario.md#progresiones).

| Id | Tipo | Respuesta |
|---|---|---|
| `pa-term` | Término general | Número exacto; expresión polinómica |
| `pa-sum` | Suma de términos | Número exacto; expresión polinómica |
| `pa-means` | Medios e incógnitas | Lista ordenada de números; número exacto |
| `pg-term` | Término general (geométrica) | Número exacto; expresión en n (potencias o fracciones); lista ordenada de números |
| `pg-sum` | Suma de términos (geométrica) | Número exacto; expresión en n (potencias o fracciones); lista ordenada de números |
| `pg-means` | Medios y problemas (geométrica) | Número exacto; lista ordenada de números |
| `pg-infinite` | Suma infinita | Número exacto; lista ordenada de números |
| `ph-term` | Término general (armónica) | Número exacto; expresión en n (potencias o fracciones); lista ordenada de números |
| `ph-means` | Medios armónicos y problemas | Lista ordenada de números; número exacto |
| `ph-sum` | Sumas telescópicas | Número exacto; expresión en n (potencias o fracciones) |

### Término general (`pa-term`)

Términos, posiciones y la fórmula a_n = a_1 + (n − 1)d de una progresión aritmética.

**Ejemplo, nivel Básico** — `pa-term/1/7`

> Halla el término $a_{46}$ de la progresión aritmética $-13,\ -4,\ 5,\ 14,\ \dots$

Respuesta: $392$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pa-term/3/7`

> En una progresión aritmética, $a_{3} = 0$ y $a_{7} = 18$. Halla su término general $a_n$.

Respuesta: $a_n = \frac{9}{2}n - \frac{27}{2}$ · 4 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Suma de términos (`pa-sum`)

Suma de los n primeros términos, sumas con puntos suspensivos, múltiplos en un intervalo y número de términos.

**Ejemplo, nivel Básico** — `pa-sum/1/7`

> Calcula la suma de los $40$ primeros términos de la progresión aritmética $-10,\ -17,\ -24,\ -31,\ \dots$

Respuesta: $S_{40} = -5860$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pa-sum/3/7`

> ¿Cuántos términos de la progresión aritmética $1,\ 7,\ 13,\ 19,\ \dots$ hay que sumar, empezando por el primero, para obtener $1541$?

Respuesta: $n = 23$ · 6 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (expresión polinómica):

- `main`: Una expresión polinómica en la variable n con coeficientes exactos (enteros o fracciones). Se acepta cualquier forma equivalente, desarrollada o no, y opcionalmente precedida de «S_n =». Ejemplos: `4n - 1`, `(n + 5)/2`, `3(n - 1) + 7`, `S_n = 4n - 1`.

### Medios e incógnitas (`pa-means`)

Interpolar medios aritméticos, hallar x para que tres expresiones estén en progresión y términos con suma y producto dados.

**Ejemplo, nivel Básico** — `pa-means/1/7`

> Interpola 2 medios aritméticos entre $19$ y $13$, es decir, 2 números que, colocados entre ambos, formen con ellos una progresión aritmética. Escríbelos en orden.

Respuesta: $17,\ 15$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pa-means/3/7`

> Halla $x$ para que los números $5x - 8$, $x + 4$ y $-2x - 2$ estén, en este orden, en progresión aritmética.

Respuesta: $x = 18$ · 4 pasos de solución · 2 pistas

Campos de respuesta (lista ordenada de números):

- `main`: 3 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Término general (geométrica) (`pg-term`)

Términos y la fórmula a_n = a_1·r^(n−1) de una progresión geométrica, términos a partir de otros dos, incógnitas y cotas con logaritmos.

**Ejemplo, nivel Básico** — `pg-term/1/7`

> Halla el término $a_{9}$ de la progresión geométrica $9,\ 18,\ 36,\ 72,\ \dots$

Respuesta: $2304$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pg-term/3/7`

> Halla todos los valores de $x$ para los que $x - 2$, $x$ y $-x - 3$ son, en este orden, tres términos consecutivos de una progresión geométrica. Escríbelos de menor a mayor.

Respuesta: $-2,\ \frac{3}{2}$ · 5 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Suma de términos (geométrica) (`pg-sum`)

La suma S_n de una progresión geométrica: con datos, su fórmula en n, el número de términos, a_1 y r a partir de dos sumas y cotas.

**Ejemplo, nivel Básico** — `pg-sum/1/7`

> Calcula la suma de los 9 primeros términos de la progresión geométrica $9,\ 18,\ 36,\ 72,\ \dots$

Respuesta: $4599$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pg-sum/3/7`

> En una progresión geométrica, $S_3 = 28$ y $S_6 = 252$. Halla los cuatro primeros términos, en orden.

Respuesta: $4,\ 8,\ 16,\ 32$ · 4 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 4 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Medios y problemas (geométrica) (`pg-means`)

Interpolar medios geométricos, interés compuesto y depreciación, tres números con producto y suma dados y problemas mixtos con progresiones aritméticas.

**Ejemplo, nivel Básico** — `pg-means/1/7`

> Interpola 2 medios geométricos entre $9$ y $-1125$, es decir, 2 números que, colocados entre ambos, formen con ellos una progresión geométrica. Escríbelos en orden.

Respuesta: $-45,\ 225$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pg-means/3/7`

> Tres números están en progresión geométrica. Su producto es $512$ y su suma es $28$. Halla los tres números y escríbelos de menor a mayor.

Respuesta: $4,\ 8,\ 16$ · 4 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 2 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Suma infinita (`pg-infinite`)

Suma de infinitos términos de una progresión geométrica con |r| < 1, decimales periódicos, series con Σ y problemas de aplicación.

**Ejemplo, nivel Básico** — `pg-infinite/1/7`

> Calcula la suma de todos los términos (infinitos) de la progresión geométrica $72,\ 36,\ 18,\ 9,\ \dots$

Respuesta: $144$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pg-infinite/3/7`

> Se deja caer una pelota desde $72$ m de altura. Tras cada bote sube hasta $\frac{1}{2}$ de la altura desde la que cayó. Suponiendo que rebota indefinidamente, ¿qué distancia total (en metros) recorre?

Respuesta: $216$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 3 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Término general (armónica) (`ph-term`)

Progresiones armónicas a través de los recíprocos: términos, posiciones, la fórmula del término general, términos a partir de otros dos, incógnitas y cotas.

**Ejemplo, nivel Básico** — `ph-term/1/7`

> Halla el término $a_{25}$ de la progresión armónica $\frac{1}{9},\ \frac{1}{14},\ \frac{1}{19},\ \frac{1}{24},\ \dots$

Respuesta: $\frac{1}{129}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `ph-term/3/7`

> Halla todos los valores de $x$ para los que $x + 3$, $x + 5$ y $3x + 9$ son, en este orden, tres términos consecutivos de una progresión armónica. Escríbelos de menor a mayor.

Respuesta: $1$ · 5 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Medios armónicos y problemas (`ph-means`)

Media armónica, interpolar medios armónicos, la relación entre las medias aritmética, geométrica y armónica, velocidad media y cadenas de progresiones.

**Ejemplo, nivel Básico** — `ph-means/1/7`

> Calcula la media armónica de $\frac{3}{2}$ y $\frac{5}{4}$, es decir, el número $H$ tal que $\frac{3}{2}$, $H$, $\frac{5}{4}$ están en progresión armónica.

Respuesta: $\frac{15}{11}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `ph-means/3/7`

> Un ciclista va de un pueblo a otro a $120$ km/h y regresa por el mismo camino a $35$ km/h. ¿Cuál es su velocidad media en el viaje de ida y vuelta, en km/h?

Respuesta: $\frac{1680}{31}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (lista ordenada de números):

- `main`: 2 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Sumas telescópicas (`ph-sum`)

Sumas de inversos de productos de términos consecutivos de una progresión aritmética (productos de términos de una progresión armónica): valor, fórmula en n, suma infinita y cotas.

**Ejemplo, nivel Básico** — `ph-sum/1/7`

> Calcula la suma exacta:
>
> $$\frac{1}{7\cdot 8} + \frac{1}{8\cdot 9} + \frac{1}{9\cdot 10} + \cdots + \frac{1}{29\cdot 30}$$

Respuesta: $\frac{23}{210}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `ph-sum/3/7`

> Calcula la suma de la serie:
>
> $$\sum_{k=1}^{\infty} \frac{3}{(k + 6)(k + 7)}$$

Respuesta: $\frac{3}{7}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (expresión en n (potencias o fracciones)):

- `main`: Una expresión en la variable n con números exactos, operaciones y fracciones que pueden tener n en el denominador (p. ej. 6/(3n - 1)). Se acepta cualquier forma equivalente, opcionalmente precedida de «S_n =». Se compara por sus valores exactos para n = 1, …, 10, 15 y 20. Ejemplos: `6/(3n - 1)`, `n/(2n + 4)`, `S_n = 1/(n*(n + 1))`.

## Teorema del binomio

Notación del tema: [glosario](glosario.md#teorema-del-binomio).

| Id | Tipo | Respuesta |
|---|---|---|
| `bn-coef` | Números combinatorios | Número exacto; lista ordenada de números |
| `bn-term` | Término general | Número exacto; lista ordenada de números |
| `bn-expand` | Desarrollo del binomio | Expresión polinómica; lista ordenada de números; número exacto |
| `bn-problems` | Problemas con el binomio | Número exacto; lista ordenada de números |

### Números combinatorios (`bn-coef`)

Valores de C(n, k) y regla de Pascal, ecuaciones con factoriales y con números combinatorios, sumas de una fila del triángulo de Pascal, identidades y coeficientes consecutivos en una razón.

**Ejemplo, nivel Básico** — `bn-coef/1/7`

> Calcula el número combinatorio $\binom{7}{5}$.

Respuesta: $21$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `bn-coef/3/7`

> Halla todos los enteros $k \ge 0$ que cumplen $\binom{19}{k + 4} = \binom{19}{2k}$. Escríbelos de menor a mayor.

Respuesta: $4,\ 5$ · 4 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 2 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Término general (`bn-term`)

Coeficiente de un término o de una potencia de x en el desarrollo de un binomio, término independiente, términos centrales, potencias que no aparecen, productos de binomios y el mayor coeficiente.

**Ejemplo, nivel Básico** — `bn-term/1/7`

> Halla el coeficiente del tercer término ($T_{3}$) del desarrollo de $\left(-1 + 3x\right)^{7}$, ordenado como está escrito el binomio.

Respuesta: $-189$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `bn-term/3/7`

> Halla el coeficiente de $x^{-14}$ en el desarrollo de $\left(2x + \frac{2}{x^{3}}\right)^{10}$. Si ningún término tiene $x^{-14}$, responde $0$.

Respuesta: $215040$ · 5 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 2 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Desarrollo del binomio (`bn-expand`)

Desarrollos completos de un binomio, filas del triángulo de Pascal, sumas y diferencias de binomios, potencias numéricas exactas y potencias con radicales.

**Ejemplo, nivel Básico** — `bn-expand/1/7`

> Desarrolla $\left(x - 1\right)^{6}$.

Respuesta: $x^{6} - 6x^{5} + 15x^{4} - 20x^{3} + 15x^{2} - 6x + 1$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `bn-expand/3/7`

> Escribe $\left(3 + 2\sqrt{2}\right)^{5}$ en la forma $A + B\sqrt{2}$ con $A$ y $B$ enteros. Responde $A$ y $B$, en este orden.

Respuesta: $3363,\ 2378$ · 3 pasos de solución · 2 pistas

Campos de respuesta (expresión polinómica):

- `main`: El polinomio desarrollado en la variable x: una suma de términos con coeficientes exactos (enteros o fracciones), en cualquier orden y sin paréntesis que contengan x (p. ej. 8x^3 - 12x^2 + 6x - 1). Ejemplos: `4x - 1`, `(x + 5)/2`, `3(x - 1) + 7`, `a_x = 4x - 1`.

Campos de respuesta (lista ordenada de números):

- `main`: 6 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Problemas con el binomio (`bn-problems`)

Suma de coeficientes, restos de potencias grandes y últimas cifras, n y a a partir de coeficientes, coeficientes en progresión aritmética y problemas en dos pasos.

**Ejemplo, nivel Básico** — `bn-problems/1/7`

> Halla la suma de todos los coeficientes del desarrollo de $\left(5x + 2\right)^{8}$.

Respuesta: $5764801$ · 1 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `bn-problems/3/7`

> En el desarrollo de $(x + 1)^{n}$, los coeficientes de los términos $T_{2}$, $T_{3}$ y $T_{4}$ están en progresión aritmética. Halla todos los valores posibles de $n$, de menor a mayor.

Respuesta: $7$ · 6 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

## Inducción matemática

Notación del tema: [glosario](glosario.md#inducción-matemática).

| Id | Tipo | Respuesta |
|---|---|---|
| `in-sum` | Fórmulas de sumas | Demostración por inducción, por partes |
| `in-div` | Divisibilidad | Demostración por inducción, por partes |
| `in-ineq` | Desigualdades | Demostración por inducción, por partes |
| `in-rec` | Sucesiones recurrentes | Demostración por inducción, por partes |

### Fórmulas de sumas (`in-sum`)

Demostrar por inducción fórmulas cerradas de sumas: aritméticas, de cuadrados y cubos, geométricas, con i·rⁱ y telescópicas.

**Ejemplo, nivel Básico** — `in-sum/1/7`

> - Es decir: $7 + 8 + 9 + \cdots + \left(n + 6\right) = \frac{n\left(n + 13\right)}{2}$.
>
> Demuestra por inducción que, para todo entero $n \ge 1$, se cumple la fórmula:
>
> $$\sum_{i=1}^{n} \left(i + 6\right) = \frac{n\left(n + 13\right)}{2}$$

Respuesta: $\begin{aligned}&\text{Caso base: } 7 \\ &\text{Paso inductivo: } \frac{\left(k + 1\right)\left(k + 14\right)}{2}\end{aligned}$ · 7 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `in-sum/3/7`

> - Es decir: $6 + 24 + 60 + \cdots + n\left(n + 1\right)\left(n + 2\right) = \frac{n\left(n + 1\right)\left(n + 2\right)\left(n + 3\right)}{4}$.
>
> Demuestra por inducción que, para todo entero $n \ge 1$, se cumple la fórmula:
>
> $$\sum_{i=1}^{n} i\left(i + 1\right)\left(i + 2\right) = \frac{n\left(n + 1\right)\left(n + 2\right)\left(n + 3\right)}{4}$$

Respuesta: $\begin{aligned}&\text{Caso base: } 6 \\ &\text{Paso inductivo: } \frac{\left(k + 1\right)\left(k + 2\right)\left(k + 3\right)\left(k + 4\right)}{4}\end{aligned}$ · 7 pasos de solución · 2 pistas

Campos de respuesta:

- `base`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `hyp`: Una de las opciones: "a" (Se supone que el enunciado es verdadero solo para $k = 1$.); "b" (Se supone que $\sum_{i=1}^{k+1} i^{2} = \frac{\left(k + 1\right)\left(k + 2\right)\left(2k + 3\right)}{6}$.); "c" (Se supone que $\sum_{i=1}^{k} i^{2} = \frac{k\left(k + 1\right)\left(2k + 1\right)}{6}$ para **todo** entero $k \ge 1$.); "d" (Para un entero $k \ge 1$ fijo, se supone que el enunciado es verdadero en $n = k$: $\sum_{i=1}^{k} i^{2} = \frac{k\left(k + 1\right)\left(2k + 1\right)}{6}$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `step`: Una expresión en la variable k con números exactos, productos, fracciones y potencias cuyo exponente puede depender de k (p. ej. k(k+1)(2k+1)/6). Se acepta cualquier forma equivalente, factorizada o desarrollada. Se compara por sus valores exactos para k = 1, …, 10, 15 y 20. Ejemplos: `k(k+1)/2`, `(k+1)^2`, `k^2 + 3k + 2`.
- `concl`: Una de las opciones: "a" (Basta probar $P(k) \Rightarrow P(k+1)$; el caso base no hace falta.); "b" (Basta haber comprobado $P(1)$, $P(2)$ y $P(3)$: si se cumple en varios casos, se cumple siempre.); "c" (Como $P(1)$ es verdadera y $P(k) \Rightarrow P(k+1)$ para todo $k \ge 1$, por el principio de inducción $P(n)$ es verdadera para todo entero $n \ge 1$.); "d" ($P(n)$ es verdadera solo para $n \ge 2$, porque el paso inductivo empieza en $k+1$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Divisibilidad (`in-div`)

Demostrar por inducción que una expresión con potencias o polinomios en n es divisible entre un entero, escribiendo g(k+1) como múltiplo de la hipótesis más un múltiplo del divisor.

**Ejemplo, nivel Básico** — `in-div/1/7`

> Demuestra por inducción que $13^{n} + 5$ es divisible entre $6$ para todo entero $n \ge 1$.
>
> $$6 \mid 13^{n} + 5$$

Respuesta: $\begin{aligned}&\text{Caso base: } 18 \\ &\text{Paso inductivo: } -10\end{aligned}$ · 7 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `in-div/3/7`

> Demuestra por inducción que $3^{2n + 2} + 6^{2n + 1}$ es divisible entre $27$ para todo entero $n \ge 1$.
>
> $$27 \mid 3^{2n + 2} + 6^{2n + 1}$$

Respuesta: $\begin{aligned}&\text{Caso base: } 297 \\ &\text{Paso inductivo: } 6\cdot 36^{k}\end{aligned}$ · 7 pasos de solución · 2 pistas

Campos de respuesta:

- `base`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `hyp`: Una de las opciones: "a" (Para un entero $k \ge 1$ fijo, se supone que el enunciado es verdadero en $n = k$: $3 \mid k^{3} - k$.); "b" (Se supone que $3 \mid k^{3} - k$ para **todo** entero $k \ge 1$.); "c" (Se supone que el enunciado es verdadero solo para $k = 1$.); "d" (Se supone que $3 \mid (k+1)^{3} - (k+1)$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `step`: Una expresión en la variable k con números exactos, productos, fracciones y potencias cuyo exponente puede depender de k (p. ej. k(k+1)(2k+1)/6). Se acepta cualquier forma equivalente, factorizada o desarrollada. Se compara por sus valores exactos para k = 1, …, 10, 15 y 20. Ejemplos: `k(k+1)/2`, `(k+1)^2`, `k^2 + 3k + 2`.
- `concl`: Una de las opciones: "a" (Como $P(1)$ es verdadera y $P(k) \Rightarrow P(k+1)$ para todo $k \ge 1$, por el principio de inducción $P(n)$ es verdadera para todo entero $n \ge 1$.); "b" (Basta probar $P(k) \Rightarrow P(k+1)$; el caso base no hace falta.); "c" ($P(n)$ es verdadera solo para $n \ge 2$, porque el paso inductivo empieza en $k+1$.); "d" (Basta haber comprobado $P(1)$, $P(2)$ y $P(3)$: si se cumple en varios casos, se cumple siempre.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Desigualdades (`in-ineq`)

Encontrar desde qué entero se cumple una desigualdad (2ⁿ > n², n! > aⁿ, Bernoulli…) y demostrarla por inducción, reduciendo el paso inductivo a una desigualdad polinómica.

**Ejemplo, nivel Básico** — `in-ineq/1/7`

> Determina desde qué entero se cumple la desigualdad y demuéstrala por inducción:
>
> $$2^{n} > 7n + 6$$

Respuesta: $\begin{aligned}&\text{Caso base: } 6 \\ &\text{Paso inductivo: } 7k - 1\end{aligned}$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `in-ineq/3/7`

> Determina desde qué entero se cumple la desigualdad y demuéstrala por inducción:
>
> $$2^{n} > 2n^{3} + 2$$

Respuesta: $\begin{aligned}&\text{Caso base: } 12 \\ &\text{Paso inductivo: } 2k^{3} - 6k^{2} - 6k\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `base`: Un número entero. Ejemplos: `42`.
- `hyp`: Una de las opciones: "a" (Se supone que $2^{k+1} > 4(k+1) + 9$.); "b" (Se supone que $2^{k} > 4k + 9$ para **todo** entero $k \ge 5$.); "c" (Para un entero $k \ge 5$ fijo, se supone que el enunciado es verdadero en $n = k$: $2^{k} > 4k + 9$.); "d" (Se supone que el enunciado es verdadero solo para $k = 5$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `step`: Una expresión polinómica en la variable k con coeficientes exactos (enteros o fracciones). Se acepta cualquier forma equivalente, desarrollada o no, y opcionalmente precedida de «f(k) =». Ejemplos: `4k - 1`, `(k + 5)/2`, `3(k - 1) + 7`, `a_k = 4k - 1`.
- `concl`: Una de las opciones: "a" (Como $P(5)$ es verdadera y $P(k) \Rightarrow P(k+1)$ para todo $k \ge 5$, por el principio de inducción $P(n)$ es verdadera para todo entero $n \ge 5$.); "b" (Como el paso inductivo vale, $P(n)$ es verdadera para todo entero $n \ge 1$.); "c" (Basta haber comprobado $P(5)$, $P(6)$ y $P(7)$: si se cumple en varios casos, se cumple siempre.); "d" (Basta probar $P(k) \Rightarrow P(k+1)$; el caso base no hace falta.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Sucesiones recurrentes (`in-rec`)

Demostrar por inducción la fórmula cerrada de una sucesión definida por recurrencia: de primer orden (aₙ₊₁ = p·aₙ + q(n)) y de segundo orden, con inducción fuerte.

**Ejemplo, nivel Básico** — `in-rec/1/7`

> La sucesión $(a_n)$ está definida por $a_{1} = 6$ y $a_{n+1} = 2a_{n} - 2$ para $n \ge 1$. Demuestra por inducción que, para todo $n \ge 1$:
>
> $$a_{n} = 4\cdot 2^{n-1} + 2$$

Respuesta: $\begin{aligned}&\text{Caso base: } 6 \\ &\text{Paso inductivo: } 4\cdot 2^{k} + 2\end{aligned}$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `in-rec/3/7`

> La sucesión $(a_n)$ está definida por $a_{1} = 6,\ a_{2} = 20$ y $a_{n+1} = 6a_{n} - 8a_{n-1}$ para $n \ge 2$. Demuestra por inducción que, para todo $n \ge 1$:
>
> $$a_{n} = 4^{n} + 2^{n}$$

Respuesta: $\begin{aligned}&\text{Caso base: } 20 \\ &\text{Paso inductivo: } 4^{k+1} + 2^{k+1}\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `base`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `hyp`: Una de las opciones: "a" (Se supone que $a_{k+1} = 2^{k} + 5$.); "b" (Se supone que $a_{k} = 2^{k-1} + 5$ para **todo** entero $k \ge 1$.); "c" (Para un entero $k \ge 1$ fijo, se supone que el enunciado es verdadero en $n = k$: $a_{k} = 2^{k-1} + 5$.); "d" (Se supone que el enunciado es verdadero solo para $k = 1$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `step`: Una expresión en la variable k con números exactos, productos, fracciones y potencias cuyo exponente puede depender de k (p. ej. (k-1)*2^(k+1) + 2). Se acepta cualquier forma equivalente, factorizada o desarrollada. Se compara por sus valores exactos para k = 1, …, 10, 15 y 20. Ejemplos: `3*2^k - 1`, `(k-1)*2^(k+1) + 2`, `7*7^k - 1`.
- `concl`: Una de las opciones: "a" (Como $P(1)$ es verdadera y $P(k) \Rightarrow P(k+1)$ para todo $k \ge 1$, por el principio de inducción $P(n)$ es verdadera para todo entero $n \ge 1$.); "b" ($P(n)$ es verdadera solo para $n \ge 2$, porque el paso inductivo empieza en $k+1$.); "c" (Basta haber comprobado $P(1)$, $P(2)$ y $P(3)$: si se cumple en varios casos, se cumple siempre.); "d" (Basta probar $P(k) \Rightarrow P(k+1)$; el caso base no hace falta.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

## Números complejos

Notación del tema: [glosario](glosario.md#números-complejos).

| Id | Tipo | Respuesta |
|---|---|---|
| `c-ops` | Operaciones en forma binómica | Número complejo |
| `c-div` | División de complejos | Número complejo |
| `c-powi` | Potencias de i | Número complejo |
| `c-polar` | Forma polar y exponencial | Módulo y argumento; número complejo |
| `c-moivre` | Potencias (De Moivre) | Número complejo |
| `c-roots` | Raíces n-ésimas | Módulo común y lista de argumentos |
| `c-eq` | Ecuaciones en ℂ | Lista de números complejos; número complejo |

### Operaciones en forma binómica (`c-ops`)

Suma, resta, producto, conjugado y potencias pequeñas.

**Ejemplo, nivel Básico** — `c-ops/1/7`

> Calcula y expresa el resultado en forma binómica $a+bi$:
>
> $$-5 + 5i + \left(2 - i\right)$$

Respuesta: $-3 + 4i$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `c-ops/3/7`

> Calcula y expresa el resultado en forma binómica $a+bi$:
>
> $$\left(-3 + 3i\right)^{3}$$

Respuesta: $54 + 54i$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado). Ejemplos: `3 - 2i`, `3/5 + 4/5 i`, `\frac{3}{5}+\frac{4}{5}i`, `sqrt(3) + i`, `-1 + √3 i`.

### División de complejos (`c-div`)

Cocientes usando el conjugado del denominador.

**Ejemplo, nivel Básico** — `c-div/1/7`

> Calcula y expresa el resultado en forma binómica $a+bi$:
>
> $$\dfrac{3 - i}{-3 - 3i}$$

Respuesta: $-\frac{1}{3} + \frac{2}{3}i$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `c-div/3/7`

> Calcula y expresa el resultado en forma binómica $a+bi$:
>
> $$\dfrac{-4 + 4i}{1 - i} + \dfrac{2i}{-1 - 2i}$$

Respuesta: $-\frac{24}{5} - \frac{2}{5}i$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado). Ejemplos: `3 - 2i`, `3/5 + 4/5 i`, `\frac{3}{5}+\frac{4}{5}i`, `sqrt(3) + i`, `-1 + √3 i`.

### Potencias de i (`c-powi`)

Ciclo de las potencias de la unidad imaginaria.

**Ejemplo, nivel Básico** — `c-powi/1/7`

> Simplifica:
>
> $$i^{11}$$

Respuesta: $-i$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Avanzado** — `c-powi/3/7`

> Simplifica:
>
> $$i + i^2 + i^3 + \cdots + i^{13}$$

Respuesta: $i$ · 4 pasos de solución · 1 pistas

Campos de respuesta:

- `main`: Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado). Ejemplos: `3 - 2i`, `3/5 + 4/5 i`, `\frac{3}{5}+\frac{4}{5}i`, `sqrt(3) + i`, `-1 + √3 i`.

### Forma polar y exponencial (`c-polar`)

Módulo, argumento y conversión entre formas.

**Ejemplo, nivel Básico** — `c-polar/1/7`

> Escribe en forma polar: indica el **módulo** $r$ y un **argumento** $\theta$ de
>
> $$z = 5$$

Respuesta: $r = 5,\quad \theta = 0 \;(+2k\pi)$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `c-polar/3/7`

> - $z_1 = 6e^{\pi i/6}$
> - $z_2 = 4e^{-2\pi i/3}$
>
> Calcula el **módulo** y un **argumento** de
>
> $$z_1 \cdot z_2$$

Respuesta: $r = 24,\quad \theta = -\frac{\pi}{2}\;(+2k\pi)$ · 4 pasos de solución · 1 pistas

Campos de respuesta (módulo y argumento):

- `r`: El módulo exacto (entero, fracción o radical). Ejemplos: `2`, `2sqrt(2)`, `2\sqrt{2}`, `3/2`.
- `t`: Un argumento en radianes (múltiplo de π) o en grados con °. Se acepta cualquier representante módulo 2π. Ejemplos: `3pi/4`, `\frac{3\pi}{4}`, `-5π/4`, `135°`.

Campos de respuesta (número complejo):

- `main`: Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado). Ejemplos: `3 - 2i`, `3/5 + 4/5 i`, `\frac{3}{5}+\frac{4}{5}i`, `sqrt(3) + i`, `-1 + √3 i`.

### Potencias (De Moivre) (`c-moivre`)

Potencias grandes vía forma polar.

**Ejemplo, nivel Básico** — `c-moivre/1/7`

> Calcula con el teorema de De Moivre y expresa el resultado en forma binómica $a+bi$:
>
> $$\left(1 + i\right)^{4}$$

Respuesta: $-4$ · 7 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `c-moivre/3/7`

> Calcula con el teorema de De Moivre y expresa el resultado en forma binómica $a+bi$:
>
> $$\left(1 + i\right)^{24}$$

Respuesta: $4096$ · 7 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado). Ejemplos: `3 - 2i`, `3/5 + 4/5 i`, `\frac{3}{5}+\frac{4}{5}i`, `sqrt(3) + i`, `-1 + √3 i`.

### Raíces n-ésimas (`c-roots`)

Todas las raíces de un complejo (fórmula de De Moivre).

**Ejemplo, nivel Básico** — `c-roots/1/7`

> Encuentra las 2 raíces de la ecuación: indica su **módulo común** y sus **2 argumentos**.
>
> $$z^{2} = -i$$

Respuesta: $r = 1,\quad \theta \in \left\{\frac{3\pi}{4},\ \frac{7\pi}{4}\right\}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `c-roots/3/7`

> Encuentra las 4 raíces de la ecuación: indica su **módulo común** y sus **4 argumentos**.
>
> $$z^{4} = \frac{\sqrt{3}}{2} - \frac{1}{2}i$$

Respuesta: $r = 1,\quad \theta \in \left\{\frac{11\pi}{24},\ \frac{23\pi}{24},\ \frac{35\pi}{24},\ \frac{47\pi}{24}\right\}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `r`: El módulo común de todas las raíces (exacto). Ejemplos: `2`, `sqrt(2)`, `2sqrt(2)`.
- `t`: Los n argumentos separados por comas, en radianes o grados. Cada uno se compara módulo 2π; el orden no importa. Ejemplos: `pi/6, 5pi/6, 3pi/2`, `30°, 150°, 270°`.

### Ecuaciones en ℂ (`c-eq`)

Lineales y cuadráticas con soluciones complejas.

**Ejemplo, nivel Básico** — `c-eq/1/7`

> Resuelve en $\mathbb{C}$:
>
> $$z^2 + 10z + 26 = 0$$

Respuesta: $z = -5 \pm i$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `c-eq/3/7`

> Resuelve en $\mathbb{C}$:
>
> $$z^2 + 2iz + \left(-6 - 12i\right) = 0$$

Respuesta: $z_1 = -3 - 3i,\quad z_2 = 3 + i$ · 5 pasos de solución · 2 pistas

Campos de respuesta (lista de números complejos):

- `main`: Todas las soluciones separadas por comas, cada una en forma binómica a + bi. Se admite ± para abreviar pares de soluciones. El orden no importa; no repita soluciones. Ejemplos: `2 + 3i, 2 - 3i`, `2 ± 3i`, `2 \pm 3i`, `-1/2, 3i`.

Campos de respuesta (número complejo):

- `main`: Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado). Ejemplos: `3 - 2i`, `3/5 + 4/5 i`, `\frac{3}{5}+\frac{4}{5}i`, `sqrt(3) + i`, `-1 + √3 i`.

## Polinomios

Notación del tema: [glosario](glosario.md#polinomios).

| Id | Tipo | Respuesta |
|---|---|---|
| `po-div` | División de polinomios | Varios resultados, por partes |
| `po-rem` | Teoremas del residuo y del factor | Número exacto; varios resultados, por partes; expresión polinómica |
| `po-roots` | Raíces racionales y factorización | Lista de raíces exactas |
| `po-vieta` | Relaciones de Cardano-Vieta | Varios resultados, por partes; expresión polinómica |
| `po-fta` | Raíces complejas conjugadas | Lista de raíces exactas; expresión polinómica; varios resultados, por partes |

### División de polinomios (`po-div`)

Regla de Ruffini, división larga entre cuadráticos, divisores no mónicos y coeficientes para que la división sea exacta.

**Ejemplo, nivel Básico** — `po-div/1/7`

> Divide con la regla de Ruffini (división sintética) y escribe el cociente y el residuo:
>
> $$\left(-x^{3} + 3x^{2} - 6\right) \div \left(x - 2\right)$$

Respuesta: $\begin{aligned}&\text{Cociente: } -x^{2} + x + 2 \\ &\text{Residuo: } -2\end{aligned}$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `po-div/3/7`

> Divide y escribe el cociente y el residuo (el divisor no es mónico):
>
> $$\left(-4x^{4} - 10x^{3} - 2x^{2} - 5x + 1\right) \div \left(2x + 5\right)$$

Respuesta: $\begin{aligned}&\text{Cociente: } -2x^{3} - x \\ &\text{Residuo: } 1\end{aligned}$ · 4 pasos de solución · 3 pistas

Campos de respuesta:

- `q`: El polinomio desarrollado en la variable x: una suma de términos con coeficientes exactos (enteros o fracciones), en cualquier orden y sin paréntesis que contengan x (p. ej. 8x^3 - 12x^2 + 6x - 1). Ejemplos: `4x - 1`, `(x + 5)/2`, `3(x - 1) + 7`, `a_x = 4x - 1`.
- `r`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Teoremas del residuo y del factor (`po-rem`)

Residuos sin dividir (también con exponentes grandes), parámetros para que un binomio sea factor o deje un residuo dado y residuos entre divisores de grado 2.

**Ejemplo, nivel Básico** — `po-rem/1/7`

> Sin efectuar la división, halla el residuo:
>
> $$\left(x^{54} - 2x^{48} - 5x^{9} + 4\right) \div \left(x - 1\right)$$

Respuesta: $-2$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `po-rem/3/7`

> Sin efectuar la división, halla el residuo $R(x)$:
>
> $$\left(-3x^{54} + x^{35} - 2x^{24} - 9\right) \div \left(x^{2} - 1\right)$$

Respuesta: $x - 14$ · 4 pasos de solución · 3 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (varios resultados, por partes):

- `m`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `n`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Raíces racionales y factorización (`po-roots`)

Teorema de las raíces racionales, Ruffini y fórmula general: raíces enteras, fraccionarias, irracionales, complejas y múltiples.

**Ejemplo, nivel Básico** — `po-roots/1/7`

> Halla todas las raíces del polinomio (son enteras):
>
> $$P(x) = x^{3} - 3x^{2} - 36x + 108$$

Respuesta: $3,\ -6,\ 6$ · 7 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `po-roots/3/7`

> Halla todas las raíces del polinomio en $\mathbb{C}$:
>
> $$P(x) = 2x^{4} - 7x^{3} + 13x^{2} - 28x + 20$$

Respuesta: $1,\ \frac{5}{2},\ 2i,\ -2i$ · 8 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Todos los valores distintos, exactos, separados por comas: enteros, fracciones (3/2), radicales (sqrt(2)) o complejos (a + bi). Se admite ± para abreviar pares. El orden no importa; no repita valores aunque la raíz sea múltiple. Ejemplos: `-2, 1/3, 1 ± sqrt(2)`, `3, 1 + 2i, 1 - 2i`, `-1/2, \frac{5}{2}`.

### Relaciones de Cardano-Vieta (`po-vieta`)

Suma, productos y producto de las raíces sin resolver, expresiones simétricas, raíces en progresión y polinomios con raíces transformadas.

**Ejemplo, nivel Básico** — `po-vieta/1/7`

> Sean $\alpha, \beta, \gamma$ las raíces de $P(x)$. Sin resolver la ecuación, calcula:
>
> $$P(x) = x^{3} - 8x^{2} + 9x - 2$$

Respuesta: $\begin{aligned}&\text{Suma: } 8 \\ &\text{Productos dos a dos: } 9 \\ &\text{Producto: } 2\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `po-vieta/3/7`

> Las tres raíces de $P(x)$ están en progresión aritmética. Halla $k$ y las raíces:
>
> $$P(x) = x^{3} - 12x^{2} + kx - 28$$

Respuesta: $\begin{aligned}&\text{Valor de k: } 39 \\ &\text{Raíces: } 1,\ 4,\ 7\end{aligned}$ · 4 pasos de solución · 3 pistas

Campos de respuesta (varios resultados, por partes):

- `s1`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `s2`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `s3`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (expresión polinómica):

- `main`: El polinomio desarrollado en la variable x: una suma de términos con coeficientes exactos (enteros o fracciones), en cualquier orden y sin paréntesis que contengan x (p. ej. 8x^3 - 12x^2 + 6x - 1). Ejemplos: `4x - 1`, `(x + 5)/2`, `3(x - 1) + 7`, `a_x = 4x - 1`.

### Raíces complejas conjugadas (`po-fta`)

Teorema fundamental del álgebra: completar las raíces a partir de una raíz compleja, polinomio de menor grado con raíces dadas y coeficientes reales desconocidos.

**Ejemplo, nivel Básico** — `po-fta/1/7`

> Sabiendo que $-3 + i$ es raíz de $P(x)$, halla todas sus raíces:
>
> $$P(x) = x^{3} + 4x^{2} - 2x - 20$$

Respuesta: $-3 + i,\ -3 - i,\ 2$ · 7 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `po-fta/3/7`

> Sabiendo que $-3 + i$ es raíz de $P(x)$, halla todas sus raíces en $\mathbb{C}$:
>
> $$P(x) = x^{4} + 6x^{3} + 14x^{2} + 24x + 40$$

Respuesta: $-3 + i,\ -3 - i,\ 2i,\ -2i$ · 8 pasos de solución · 3 pistas

Campos de respuesta (lista de raíces exactas):

- `main`: Todos los valores distintos, exactos, separados por comas: enteros, fracciones (3/2), radicales (sqrt(2)) o complejos (a + bi). Se admite ± para abreviar pares. El orden no importa; no repita valores aunque la raíz sea múltiple. Ejemplos: `-2, 1/3, 1 ± sqrt(2)`, `3, 1 + 2i, 1 - 2i`, `-1/2, \frac{5}{2}`.

Campos de respuesta (expresión polinómica):

- `main`: El polinomio desarrollado en la variable x: una suma de términos con coeficientes exactos (enteros o fracciones), en cualquier orden y sin paréntesis que contengan x (p. ej. 8x^3 - 12x^2 + 6x - 1). Ejemplos: `4x - 1`, `(x + 5)/2`, `3(x - 1) + 7`, `a_x = 4x - 1`.

Campos de respuesta (varios resultados, por partes):

- `m`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `n`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `x`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

<!-- Área: Cálculo -->

## Dominio y límites

Notación del tema: [glosario](glosario.md#dominio-y-límites).

| Id | Tipo | Respuesta |
|---|---|---|
| `lim-dom` | Dominio de funciones | Intervalo o unión de intervalos |
| `lim-fact` | Límites 0/0 por factorización | Número exacto |
| `lim-rad` | Límites 0/0 con radicales | Número exacto |
| `lim-def` | Derivada por definición | Número exacto |

### Dominio de funciones (`lim-dom`)

Raíces cuadradas, denominadores y logaritmos: desigualdades lineales, tablas de signos y uniones de intervalos.

**Ejemplo, nivel Básico** — `lim-dom/1/7`

> Determina el dominio natural de la función. Escríbelo como intervalo o unión de intervalos.
>
> $$f(x) = \dfrac{x + 1}{\sqrt{x - 8}}$$

Respuesta: $\operatorname{Dom} f = (8,\ \infty)$ · 3 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `lim-dom/3/7`

> Determina el dominio natural de la función. Escríbelo como intervalo o unión de intervalos.
>
> $$f(x) = \ln\left(\dfrac{\sqrt{x^{2} + 9}}{(x + 5)^{2}}\right)$$

Respuesta: $\operatorname{Dom} f = \mathbb{R}\setminus\{-5\}$ · 4 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.

### Límites 0/0 por factorización (`lim-fact`)

Cocientes de polinomios que dan 0/0: factor común con Ruffini, diferencias de potencias y raíces dobles.

**Ejemplo, nivel Básico** — `lim-fact/1/7`

> Calcula el límite. Si al sustituir aparece $\frac{0}{0}$, factoriza y simplifica.
>
> $$\lim_{x \to -5} \dfrac{3x^{2} + 10x - 25}{x^{2} + 5x}$$

Respuesta: $\lim_{x \to -5} \dfrac{3x^{2} + 10x - 25}{x^{2} + 5x} = 4$ · 5 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `lim-fact/3/7`

> Calcula el límite. Si al sustituir aparece $\frac{0}{0}$, factoriza y simplifica.
>
> $$\lim_{x \to -3} \dfrac{x^{4} - 81}{x^{3} + 27}$$

Respuesta: $\lim_{x \to -3} \dfrac{x^{4} - 81}{x^{3} + 27} = -4$ · 5 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Límites 0/0 con radicales (`lim-rad`)

Racionalización con el conjugado: una o dos raíces, radicandos cuadráticos y raíces en el numerador y el denominador.

**Ejemplo, nivel Básico** — `lim-rad/1/7`

> Calcula el límite racionalizando: multiplica por el conjugado de la expresión con raíces.
>
> $$\lim_{x \to -4} \dfrac{\sqrt{-x - 3} - 1}{x + 4}$$

Respuesta: $\lim_{x \to -4} \dfrac{\sqrt{-x - 3} - 1}{x + 4} = -\frac{1}{2}$ · 6 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `lim-rad/3/7`

> Calcula el límite racionalizando: multiplica por el conjugado de la expresión con raíces.
>
> $$\lim_{x \to -3} \dfrac{\sqrt{4x + 37} - 5}{\sqrt{2x + 15} - 3}$$

Respuesta: $\lim_{x \to -3} \dfrac{\sqrt{4x + 37} - 5}{\sqrt{2x + 15} - 3} = \frac{6}{5}$ · 7 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Derivada por definición (`lim-def`)

f'(a) como límite del cociente incremental: polinomios, funciones racionales y raíces cuadradas.

**Ejemplo, nivel Básico** — `lim-def/1/7`

> Calcula $f'(-3)$ usando la **definición** de derivada (límite del cociente incremental).
>
> $$f(x) = -x^{2} + 6x - 6$$

Respuesta: $f'(-3) = 12$ · 6 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `lim-def/3/7`

> Calcula $f'(-3)$ usando la **definición** de derivada (límite del cociente incremental).
>
> $$f(x) = \sqrt{5x + 40}$$

Respuesta: $f'(-3) = \frac{1}{2}$ · 5 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

## Reglas de derivación

Notación del tema: [glosario](glosario.md#reglas-de-derivación).

| Id | Tipo | Respuesta |
|---|---|---|
| `der-prod` | Regla del producto con exponencial | Función de x (comparada en puntos del dominio) |
| `der-coc` | Regla del cociente con logaritmo | Función de x (comparada en puntos del dominio) |
| `der-cad` | Regla de la cadena (potencias) | Función de x (comparada en puntos del dominio) |
| `der-exp` | Exponencial de base a | Función de x (comparada en puntos del dominio) |
| `der-log` | Logaritmo: dominio y derivada | Varios resultados, por partes |

### Regla del producto con exponencial (`der-prod`)

f(x) = p(x)·eᵍ⁽ˣ⁾: regla del producto, regla de la cadena en la exponencial y factorización de la exponencial.

**Ejemplo, nivel Básico** — `der-prod/1/7`

> Deriva la función con la regla del producto. Factoriza la exponencial y simplifica.
>
> $$f(x) = x^{2}e^{-3x}$$

Respuesta: $f'(x) = -xe^{-3x}\left(3x - 2\right)$ · 6 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `der-prod/3/7`

> Deriva la función con la regla del producto. Factoriza la exponencial y simplifica.
>
> $$f(x) = \left(x - 5\right)e^{-2x^{2} + 3x}$$

Respuesta: $f'(x) = -e^{-2x^{2} + 3x}\left(4x^{2} - 23x + 14\right)$ · 6 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

### Regla del cociente con logaritmo (`der-coc`)

(u/v)' = (u'v − uv')/v² con ln x en el numerador o en el denominador; simplificación de fracciones compuestas.

**Ejemplo, nivel Básico** — `der-coc/1/7`

> Deriva la función con la regla del cociente y simplifica el resultado.
>
> $$f(x) = \frac{3\ln x}{x}$$

Respuesta: $f'(x) = \frac{3\left(1 - \ln x\right)}{x^{2}}$ · 6 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `der-coc/3/7`

> Deriva la función con la regla del cociente y simplifica el resultado.
>
> $$f(x) = \frac{-4 + 2\ln x}{2 + \ln x}$$

Respuesta: $f'(x) = \frac{8}{x\left(2 + \ln x\right)^{2}}$ · 6 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

### Regla de la cadena (potencias) (`der-cad`)

Potencias de un polinomio con exponente entero, negativo o fraccionario (raíces): [g(x)ⁿ]' = n·g(x)ⁿ⁻¹·g'(x).

**Ejemplo, nivel Básico** — `der-cad/1/7`

> Deriva la función con la regla de la cadena. Simplifica (sin exponentes negativos ni fraccionarios en el resultado).
>
> $$f(x) = \left(5x^{2} - 8\right)^{5}$$

Respuesta: $f'(x) = 50x\left(5x^{2} - 8\right)^{4}$ · 3 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `der-cad/3/7`

> Deriva la función con la regla de la cadena. Simplifica (sin exponentes negativos ni fraccionarios en el resultado).
>
> $$f(x) = \sqrt{\left(x^{2} + 1\right)^{3}}$$

Respuesta: $f'(x) = 3x\sqrt{x^{2} + 1}$ · 4 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

### Exponencial de base a (`der-exp`)

(aᵘ)' = aᵘ·ln a·u': bases enteras y fraccionarias, exponentes polinómicos o con raíz, y productos.

**Ejemplo, nivel Básico** — `der-exp/1/7`

> Deriva la función y simplifica el resultado.
>
> $$f(x) = 5^{x^{2} - x}$$

Respuesta: $f'(x) = \left(2x - 1\right)\cdot 5^{x^{2} - x}\ln 5$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `der-exp/3/7`

> Deriva la función y simplifica el resultado.
>
> $$f(x) = 2^{\sqrt{x^{2} + 9}}$$

Respuesta: $f'(x) = \frac{x\cdot 2^{\sqrt{x^{2} + 9}}\ln 2}{\sqrt{x^{2} + 9}}$ · 3 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

### Logaritmo: dominio y derivada (`der-log`)

f(x) = ln(A(x)) con raíces, potencias y cocientes: dominio exacto (A > 0) y derivada usando las propiedades del logaritmo.

**Ejemplo, nivel Básico** — `der-log/1/7`

> Para la función dada: (a) determina su dominio; (b) calcula su derivada, usando las propiedades de los logaritmos antes de derivar.
>
> $$f(x) = \ln\left(\frac{\sqrt[3]{x^{2} + 1}}{\left(x + 5\right)^{4}}\right)$$

Respuesta: $\begin{aligned}&\text{Dominio: } \mathbb{R}\setminus\{-5\} \\ &\text{Derivada: } f'(x) = \frac{2x}{3\left(x^{2} + 1\right)} - \frac{4}{x + 5}\end{aligned}$ · 9 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `der-log/3/7`

> Para la función dada: (a) determina su dominio; (b) calcula su derivada, usando las propiedades de los logaritmos antes de derivar.
>
> $$f(x) = \ln\left(\left(x^{2} + 3\right)^{3}\sqrt{\frac{x - 1}{x + 1}}\right)$$

Respuesta: $\begin{aligned}&\text{Dominio: } (-\infty,\ -1) \cup (1,\ \infty) \\ &\text{Derivada: } f'(x) = \frac{6x}{x^{2} + 3} + \frac{1}{2\left(x - 1\right)} - \frac{1}{2\left(x + 1\right)}\end{aligned}$ · 8 pasos de solución · 3 pistas

Campos de respuesta:

- `dom`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.
- `der`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

## Aplicaciones de la derivada

Notación del tema: [glosario](glosario.md#aplicaciones-de-la-derivada).

| Id | Tipo | Respuesta |
|---|---|---|
| `app-tan` | Recta tangente y normal | Función de x (comparada en puntos del dominio); varios resultados, por partes |
| `app-crit` | Puntos críticos y concavidad | Varios resultados, por partes |
| `app-opt` | Optimización: tanque de peso mínimo | Varios resultados, por partes |

### Recta tangente y normal (`app-tan`)

Ecuación de la recta tangente (y, en el nivel 3, la normal) a la gráfica de f en x = a, con polinomios, exponenciales, logaritmos, raíces y cocientes.

**Ejemplo, nivel Básico** — `app-tan/1/7`

> Halla la ecuación de la recta tangente a la gráfica de $f$ en $x = 0$. Escríbela en la forma $y = mx + b$.
>
> $$f(x) = -x^{3} + x^{2} + 5x - 4$$

Respuesta: $y = 5x - 4$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `app-tan/3/7`

> Halla las ecuaciones de la recta tangente y de la recta normal a la gráfica de $f$ en $x = 1$, en la forma $y = mx + b$.
>
> $$f(x) = \left(-x + 3\right)e^{-x + 1}$$

Respuesta: $\begin{aligned}&\text{Recta tangente: } y = -3x + 5 \\ &\text{Recta normal: } y = \frac{1}{3}x + \frac{5}{3}\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta (función de x (comparada en puntos del dominio)):

- `main`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

Campos de respuesta (varios resultados, por partes):

- `tan`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.
- `norm`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

### Puntos críticos y concavidad (`app-crit`)

Puntos críticos, máximos y mínimos locales (criterios de la primera y segunda derivada), crecimiento, concavidad y puntos de inflexión de un polinomio.

**Ejemplo, nivel Básico** — `app-crit/1/7`

> Encuentra los puntos críticos de $f$ y clasifícalos (criterio de la primera derivada). Después estudia la concavidad y los puntos de inflexión. Da valores exactos.
>
> $$f(x) = 2x^{3} + 15x^{2} + 36x + 5$$

Respuesta: $\begin{aligned}&\text{Puntos críticos: } x = -3,\ x = -2 \\ &\text{Máximos locales: } x = -3 \\ &\text{Mínimos locales: } x = -2 \\ &\text{Crecimiento: } (-\infty,\ -3) \cup (-2,\ \infty) \\ &\text{Puntos de inflexión: } x = -\frac{5}{2} \\ &\text{Concavidad: } (-\frac{5}{2},\ \infty)\end{aligned}$ · 9 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `app-crit/3/7`

> Encuentra los puntos críticos de $f$ y clasifícalos (criterio de la primera derivada). Después estudia la concavidad y los puntos de inflexión. Da valores exactos.
>
> $$f(x) = -3x^{4} + 28x^{3} - 90x^{2} + 108x + 1$$

Respuesta: $\begin{aligned}&\text{Puntos críticos: } x = 1,\ x = 3 \\ &\text{Máximos locales: } x = 1 \\ &\text{Mínimos locales: } \text{ninguno} \\ &\text{Crecimiento: } (-\infty,\ 1) \\ &\text{Puntos de inflexión: } x = \frac{5}{3},\ x = 3 \\ &\text{Concavidad: } (\frac{5}{3},\ 3)\end{aligned}$ · 10 pasos de solución · 3 pistas

Campos de respuesta:

- `crit`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.
- `max`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.
- `min`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.
- `inc`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.
- `infl`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.
- `up`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.

### Optimización: tanque de peso mínimo (`app-opt`)

Tanque de acero de volumen fijo (base cuadrada, abierto o cerrado; placas de distinto peso; cilíndrico) con el menor peso posible: dimensiones exactas, justificación del mínimo y del papel del peso.

**Ejemplo, nivel Básico** — `app-opt/1/7`

> Se va a construir un tanque de acero **abierto** (sin tapa) de base rectangular, con el largo igual al doble del ancho, con un volumen de $2304\ \text{m}^{3}$. Todas las placas tienen el mismo espesor. ¿Qué dimensiones hacen que el tanque pese lo menos posible? Da valores exactos (con raíces si hace falta) y justifica que es un mínimo.

Respuesta: $\begin{aligned}&\text{Ancho de la base: } 12\ \text{m} \\ &\text{Altura: } 8\ \text{m} \\ &\text{Área mínima: } 864\ \text{m}^{2}\end{aligned}$ · 8 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `app-opt/3/7`

> Un tanque de acero **abierto** de base cuadrada debe contener $750\ \text{ft}^{3}$. La placa de la base es más gruesa y pesa $2\ \text{lb/ft}^{2}$; las paredes pesan $3\ \text{lb/ft}^{2}$. ¿Qué dimensiones dan el tanque más ligero? Da valores exactos (con raíces si hace falta) y justifica que es un mínimo.

Respuesta: $\begin{aligned}&\text{Lado de la base: } 5\sqrt[3]{18}\ \text{ft} \\ &\text{Altura: } \frac{5\sqrt[3]{18}}{3}\ \text{ft} \\ &\text{Peso mínimo: } 450\sqrt[3]{12}\ \text{lb}\end{aligned}$ · 8 pasos de solución · 3 pistas

Campos de respuesta:

- `x`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.
- `h`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.
- `best`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.
- `why`: Una de las opciones: "a" (Se maximizó el área para que las paredes soporten el peso del agua.); "b" (Las placas tienen el mismo espesor, así que el peso es proporcional al área de acero: minimizar el peso equivale a minimizar el área.); "c" (Se minimizó el volumen del tanque, porque un tanque más pequeño pesa menos.); "d" (El peso es proporcional al volumen, que está fijo, así que no influye en el resultado.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

## Integral definida

Notación del tema: [glosario](glosario.md#integral-definida).

| Id | Tipo | Respuesta |
|---|---|---|
| `int-riem` | Sumas de Riemann | Varios resultados, por partes |
| `int-def` | Integral definida | Varios resultados, por partes |
| `int-ftc` | Derivada de una integral (teorema fundamental) | Función de x (comparada en puntos del dominio) |
| `int-area` | Área entre curvas | Varios resultados, por partes |

### Sumas de Riemann (`int-riem`)

Suma de Riemann de un polinomio con extremos derechos, izquierdos o puntos medios: Δx, los puntos xᵢ, la suma escrita con Σ y su valor exacto; con n cualquiera, Rₙ y su límite.

**Ejemplo, nivel Básico** — `int-riem/1/7`

> Aproxima el área bajo la gráfica de $f$ en el intervalo $[0,\ 2]$ con una suma de Riemann de $n = 8$ subintervalos iguales y extremos derechos. Escribe la suma con notación sigma y calcula su valor exacto.
>
> $$f(x) = 2x^{2} - 4x - 2$$

Respuesta: $\begin{aligned}&\text{Ancho de los subintervalos: } \Delta x = \frac{1}{4} \\ &\text{Puntos de evaluación: } x_i = \frac{1}{4}i \\ &\text{Término de la suma: } f(x_i)\,\Delta x = \frac{1}{32}i^{2} - \frac{1}{4}i - \frac{1}{2} \\ &\text{Valor de la suma: } R_{8} = -\frac{53}{8}\end{aligned}$ · 8 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `int-riem/3/7`

> Para $f$ en el intervalo $[1,\ 4]$, halla la suma de Riemann $R_n$ con $n$ subintervalos iguales y extremos derechos, simplificada como función de $n$, y calcula el área exacta como $\lim_{n \to \infty} R_n$.
>
> $$f(x) = -x^{3} + x^{2} + 3x - 3$$

Respuesta: $\begin{aligned}&\text{Ancho de los subintervalos: } \Delta x = \frac{3}{n} \\ &\text{Suma de Riemann: } R_n = -\frac{117}{4} - \frac{117}{2n} - \frac{117}{4n^{2}} \\ &\text{Límite de la suma: } \lim_{n \to \infty} R_n = -\frac{117}{4}\end{aligned}$ · 8 pasos de solución · 3 pistas

Campos de respuesta:

- `dx`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `xi`: Una expresión polinómica en la variable i con coeficientes exactos (enteros o fracciones). Se acepta cualquier forma equivalente, desarrollada o no, y opcionalmente precedida de «f(i) =». Ejemplos: `4i - 1`, `(i + 5)/2`, `3(i - 1) + 7`, `a_i = 4i - 1`.
- `term`: Una expresión polinómica en la variable i con coeficientes exactos (enteros o fracciones). Se acepta cualquier forma equivalente, desarrollada o no, y opcionalmente precedida de «f(i) =». Ejemplos: `4i - 1`, `(i + 5)/2`, `3(i - 1) + 7`, `a_i = 4i - 1`.
- `sum`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Integral definida (`int-def`)

Integrales definidas con el teorema fundamental del cálculo: polinomios, potencias con exponente negativo o fraccionario (raíces), 1/x, exponenciales y valor absoluto partido en sus raíces.

**Ejemplo, nivel Básico** — `int-def/1/7`

> Calcula la integral definida. Escribe una primitiva del integrando y el valor exacto de la integral.
>
> $$\int_{-1}^{1} \left(3x^{3} + x^{2} + 4x - 5\right)dx$$

Respuesta: $\begin{aligned}&\text{Primitiva: } F(x) = \frac{3}{4}x^{4} + \frac{1}{3}x^{3} + 2x^{2} - 5x \\ &\text{Valor de la integral: } -\frac{28}{3}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `int-def/3/7`

> Calcula la integral definida. Escribe una primitiva del integrando y el valor exacto de la integral (con logaritmos o potencias de $e$ si hace falta).
>
> $$\int_{1}^{3} \left(4x - 2 + \frac{1}{x}\right)dx$$

Respuesta: $\begin{aligned}&\text{Primitiva: } F(x) = 2x^{2} - 2x + \ln x \\ &\text{Valor de la integral: } \ln 3 + 12\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `F`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.
- `val`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.

### Derivada de una integral (teorema fundamental) (`int-ftc`)

Derivar funciones definidas por una integral con el teorema fundamental del cálculo y la regla de la cadena: límite superior x, una función de x, o los dos límites variables.

**Ejemplo, nivel Básico** — `int-ftc/1/7`

> Halla $F'(x)$ usando el teorema fundamental del cálculo (no hace falta calcular la integral).
>
> $$F(x) = \int_{5}^{x} \sqrt{1 + t^{4}}\,dt$$

Respuesta: $F'(x) = \sqrt{1 + x^{4}}$ · 1 pasos de solución · 1 pistas

**Ejemplo, nivel Avanzado** — `int-ftc/3/7`

> Halla $F'(x)$ usando el teorema fundamental del cálculo (no hace falta calcular la integral).
>
> $$F(x) = \int_{2x - 1}^{x^{2}} \sqrt{1 + t^{4}}\,dt$$

Respuesta: $F'(x) = 2x\sqrt{1 + \left(x^{2}\right)^{4}} - 2\sqrt{1 + \left(2x - 1\right)^{4}}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

### Área entre curvas (`int-area`)

Área de la región entre dos curvas: puntos de corte, qué curva queda arriba y la integral de la diferencia; también cortes irracionales y área total cuando las curvas se cruzan (frente a la integral con signo).

**Ejemplo, nivel Básico** — `int-area/1/7`

> Halla los puntos de corte de las dos curvas, indica cuál queda arriba entre ellos y calcula el área exacta de la región que limitan.
>
> $$y = -3x^{2} + 10x - 4 \qquad y = x - 4$$

Respuesta: $\begin{aligned}&\text{Puntos de corte: } x = 0,\ x = 3 \\ &\text{Área: } \frac{27}{2}\end{aligned}$ · 5 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `int-area/3/7`

> Halla los puntos de corte de las curvas, la integral con signo de la diferencia entre el primer y el último corte, y el área total de la región que encierran.
>
> $$y = x^{3} - 9x^{2} + 13x \qquad y = -x^{2} - 2x$$

Respuesta: $\begin{aligned}&\text{Puntos de corte: } x = 0,\ x = 3,\ x = 5 \\ &\text{Integral con signo: } \frac{125}{12} \\ &\text{Área total: } \frac{253}{12}\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `pts`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.
- `top`: Una de las opciones: "a" ($y = x + 1$); "b" (Se cruzan entre los puntos de corte, así que ninguna queda siempre arriba.); "c" ($y = 2x^{2} - 17x + 29$). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.
- `area`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.

## Técnicas de integración

Notación del tema: [glosario](glosario.md#técnicas-de-integración).

| Id | Tipo | Respuesta |
|---|---|---|
| `tec-sub` | Sustitución | Varios resultados, por partes |
| `tec-parts` | Integración por partes | Varios resultados, por partes |
| `tec-trig` | Potencias de tangente y secante | Varios resultados, por partes |

### Sustitución (`tec-sub`)

Integrales por cambio de variable u = g(x): potencias (también negativas), raíces, 1/u, exponenciales y trigonométricas de polinomios, de ln x, de cos x, de sen x y de eˣ; definidas con cambio de límites.

**Ejemplo, nivel Básico** — `tec-sub/1/7`

> Calcula la integral indefinida por sustitución. Indica el cambio de variable $u$ y una primitiva.
>
> $$\int x^{2}\left(4 + 3x^{3}\right)^{5}\,dx$$

Respuesta: $\begin{aligned}&\text{Sustitución: } u = 4 + 3x^{3} \\ &\text{Primitiva: } F(x) = \frac{1}{54}\left(4 + 3x^{3}\right)^{6} + C\end{aligned}$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `tec-sub/3/7`

> Calcula la integral definida con un cambio de variable. Da los nuevos límites de integración y el valor exacto.
>
> $$\int_{0}^{1} -x\sqrt{5 + 2x^{2}}\,dx$$

Respuesta: $\begin{aligned}&\text{Nuevos límites: } u(0) = 5,\quad u(1) = 7 \\ &\text{Valor de la integral: } \frac{5\sqrt{5}}{6} - \frac{7\sqrt{7}}{6}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `u`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.
- `F`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.

### Integración por partes (`tec-parts`)

Integrales por partes: polinomio por exponencial, seno o coseno (repitiendo el método o con el método tabular), polinomio por ln x, ∫ln x dx, e^{ax}·sen(bx) y e^{ax}·cos(bx), donde la integral reaparece, e integrales definidas.

**Ejemplo, nivel Básico** — `tec-parts/1/7`

> Calcula la integral por partes. Elige $u$ y $dv$ y da una primitiva.
>
> $$\int \left(-2x - 4\right)e^{-x}\,dx$$

Respuesta: $\begin{aligned}&\text{Elección de u: } u = -2x - 4,\quad dv = e^{-x}\,dx \\ &\text{Primitiva: } F(x) = 2e^{-x}\left(x + 3\right) + C\end{aligned}$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Avanzado** — `tec-parts/3/7`

> Calcula la integral por partes. Elige $u$ y $dv$ y da una primitiva.
>
> $$\int \left(x^{3} - x^{2} + 2\right)e^{2x}\,dx$$

Respuesta: $\begin{aligned}&\text{Elección de u: } u = x^{3} - x^{2} + 2,\quad dv = e^{2x}\,dx \\ &\text{Primitiva: } F(x) = \frac{1}{8}e^{2x}\left(4x^{3} - 10x^{2} + 10x + 3\right) + C\end{aligned}$ · 5 pasos de solución · 3 pistas

Campos de respuesta:

- `u`: Una de las opciones: "a" (No hace falta integrar por partes: basta con una sustitución.); "b" ($u = \cos x,\quad dv = 3x - 4\,dx$); "c" ($u = 3x - 4,\quad dv = \cos x\,dx$). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.
- `F`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.

### Potencias de tangente y secante (`tec-trig`)

Integrales de potencias de tangente y secante: u = tan x con sec²x, u = sec x con sec x tan x, reducción de tanⁿx con tan²x = sec²x − 1, potencias pares de la secante e impares de la tangente, e integrales definidas con π y ln 2.

**Ejemplo, nivel Básico** — `tec-trig/1/7`

> Calcula la integral. Indica la estrategia y da una primitiva.
>
> $$\int \tan^{8}x\sec^{2}x\,dx$$

Respuesta: $\begin{aligned}&\text{Sustitución: } u = \tan x \\ &\text{Primitiva: } F(x) = \frac{1}{9}\tan^{9}x + C\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `tec-trig/3/7`

> Calcula la integral. Indica la estrategia y da una primitiva.
>
> $$\int \tan^{6}2x\,dx$$

Respuesta: $\begin{aligned}&\text{Primitiva: } F(x) = \frac{1}{10}\tan^{5}2x - \frac{1}{6}\tan^{3}2x + \frac{1}{2}\tan 2x - x + C\end{aligned}$ · 3 pasos de solución · 3 pistas

Campos de respuesta:

- `met`: Una de las opciones: "a" ($u = \sec^{2}2x$); "b" ($u = \sec 2x$); "c" ($u = \tan 2x$); "d" (Ninguna: primero hay que usar $\tan^{2}x = \sec^{2}x - 1$). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `F`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.

<!-- Área: Programación 1 -->

## Tipos, operadores y expresiones

Notación del tema: [glosario](glosario.md#tipos-operadores-y-expresiones).

| Id | Tipo | Respuesta |
|---|---|---|
| `pe-eval` | Evaluar expresiones enteras | Número exacto |
| `pe-cast` | Tipos y conversiones | Número exacto; varios resultados, por partes |
| `pe-assign` | Asignaciones e incrementos | Varios resultados, por partes |

### Evaluar expresiones enteras (`pe-eval`)

Valor de una expresión con +, -, *, / y % entre enteros: precedencia, asociatividad de izquierda a derecha, división entera y residuo con negativos; con variables y paréntesis en el nivel avanzado.

**Ejemplo, nivel Básico** — `pe-eval/1/7`

> ¿Qué valor queda guardado en `r` al ejecutar el programa?

Respuesta: $\texttt{r} = 38$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pe-eval/3/7`

> ¿Qué valor queda guardado en `r` al ejecutar el programa?

Respuesta: $\texttt{r} = 1$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Tipos y conversiones (`pe-cast`)

División entera guardada en un double, alcance de un cast ((double) a / b frente a (double) (a / b)), orden de evaluación con decimales y conversión a int, que trunca hacia cero.

**Ejemplo, nivel Básico** — `pe-cast/1/7`

> Al ejecutar el programa, ¿qué valor queda en `q`?

Respuesta: $\texttt{q} = -4$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pe-cast/3/7`

> Al ejecutar el programa, ¿qué valor queda en cada variable?

Respuesta: $\begin{aligned}&\texttt{x} = 5.5 \\ &\texttt{n} = -4 \\ &\texttt{m} = 1\end{aligned}$ · 7 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (varios resultados, por partes):

- `x`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `y`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Asignaciones e incrementos (`pe-assign`)

Valores finales tras una secuencia de asignaciones: asignación compuesta (+=, *=, %=…), intercambio con una variable auxiliar, ++ y -- prefijos y posfijos dentro de una expresión y a *= b - 3, que multiplica por todo el lado derecho.

**Ejemplo, nivel Básico** — `pe-assign/1/7`

> Al terminar el programa, ¿qué valor tiene cada variable?

Respuesta: $\begin{aligned}&\texttt{a} = 0 \\ &\texttt{b} = 6\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pe-assign/3/7`

> Al terminar el programa, ¿qué valor tiene cada variable?

Respuesta: $\begin{aligned}&\texttt{a} = 0 \\ &\texttt{b} = 11 \\ &\texttt{c} = 17\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `a`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `b`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

## Estructuras de decisión

Notación del tema: [glosario](glosario.md#estructuras-de-decisión).

| Id | Tipo | Respuesta |
|---|---|---|
| `pc-if` | if, else if y else | Salida de un programa (texto, línea por línea) |
| `pc-logic` | Operadores lógicos y cortocircuito | Varios resultados, por partes |
| `pc-switch` | switch y break | Salida de un programa (texto, línea por línea) |

### if, else if y else (`pc-if`)

Salida de un programa con decisiones: cadenas if / else if / else (rangos y divisibilidad, con ramas inalcanzables), varios if seguidos que cambian las variables e if anidados con condiciones compuestas.

**Ejemplo, nivel Básico** — `pc-if/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{C} \\ \texttt{fin}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pc-if/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{este} \\ \texttt{gris} \\ \texttt{x~=~5,~y~=~4,~z~=~7}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Operadores lógicos y cortocircuito (`pc-logic`)

Valor de verdad de condiciones con &&, || y !, precedencia (&& antes que ||) y leyes de De Morgan; en el nivel avanzado, cortocircuito con ++ y -- dentro de la condición.

**Ejemplo, nivel Básico** — `pc-logic/1/7`

> Con los valores del programa, indica si cada condición es verdadera o falsa.

Respuesta: $\begin{aligned}&\text{Condición 1: falsa} \\ &\text{Condición 2: verdadera} \\ &\text{Condición 3: verdadera}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pc-logic/3/7`

> Al terminar el programa, ¿qué valor tiene cada variable? Ten en cuenta qué partes de cada condición llegan a evaluarse.

Respuesta: $\begin{aligned}&\texttt{i} = 6 \\ &\texttt{j} = 1 \\ &\texttt{k} = 12\end{aligned}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `c1`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.
- `c2`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.
- `c3`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.

### switch y break (`pc-switch`)

Salida de un switch: a qué case salta la ejecución, default, etiquetas agrupadas y case sin break que continúan en los siguientes (fall-through); en el nivel avanzado, dentro de un ciclo for.

**Ejemplo, nivel Básico** — `pc-switch/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{viernes}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pc-switch/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~2~5~6~} \\ \texttt{s~=~20}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

## Ciclos

Notación del tema: [glosario](glosario.md#ciclos).

| Id | Tipo | Respuesta |
|---|---|---|
| `pl-count` | Conteo de iteraciones | Varios resultados, por partes |
| `pl-trace` | Rastreo de ciclos | Salida de un programa (texto, línea por línea) |
| `pl-nested` | Ciclos anidados y patrones | Salida de un programa (texto, línea por línea) |
| `pl-complete` | Completar el ciclo | Opción múltiple |

### Conteo de iteraciones (`pl-count`)

Cuántas veces se ejecuta el cuerpo de un ciclo y con qué valor queda el contador: for con paso constante, ciclos que bajan, multiplican o dividen, ciclos anidados con límites que dependen del externo y while con dos variables.

**Ejemplo, nivel Básico** — `pl-count/1/7`

> Al terminar el programa, ¿qué valor tiene cada variable?

Respuesta: $\begin{aligned}&\texttt{cont} = 21 \\ &\texttt{i} = 21\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pl-count/3/7`

> Al terminar el programa, ¿qué valor tiene cada variable?

Respuesta: $\begin{aligned}&\texttt{cont} = 12 \\ &\texttt{i} = 4 \\ &\texttt{j} = 6\end{aligned}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `cont`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `i`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Rastreo de ciclos (`pl-trace`)

Salida de algoritmos con ciclos: sumas parciales y factoriales con for, dígitos de un número, algoritmo de Euclides, Collatz y potencias con while, do-while que se ejecuta al menos una vez y ciclos con break y continue.

**Ejemplo, nivel Básico** — `pl-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~3~6~10~} \\ \texttt{total:~10}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pl-trace/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~2~4~5~7~8~} \\ \texttt{i~=~10,~s~=~27}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Ciclos anidados y patrones (`pl-nested`)

Patrones que imprimen dos ciclos anidados: rectángulos, triángulos y pirámides de símbolos o de números, tablas de productos y patrones con condiciones, break y continue en el ciclo interno.

**Ejemplo, nivel Básico** — `pl-nested/1/7`

> ¿Qué imprime el programa? Respeta los espacios al inicio de cada línea (los del final no importan).

Respuesta: $\begin{array}{l}\texttt{1} \\ \texttt{22} \\ \texttt{333}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pl-nested/3/7`

> ¿Qué imprime el programa? Respeta los espacios al inicio de cada línea (los del final no importan).

Respuesta: $\begin{array}{l}\texttt{1~2~3~} \\ \texttt{2~4~6~} \\ \texttt{3~6~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar el ciclo (`pl-complete`)

Elegir el encabezado de un for que produce una salida dada, entre opciones con los errores típicos: < en lugar de <=, otro valor inicial, otro paso o la comparación al revés; en el nivel avanzado, el ciclo interno de un patrón.

**Ejemplo, nivel Básico** — `pl-complete/1/7`

> ¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{0~1~2~3~4~5~6~}\end{array}$$

Respuesta: $\texttt{int~i~=~0;~i~<~7;~i++}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pl-complete/3/7`

> ¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{+} \\ \texttt{++} \\ \texttt{+++} \\ \texttt{++++}\end{array}$$

Respuesta: $\texttt{int~j~=~1;~j~<=~i;~j++}$ · 2 pasos de solución · 2 pistas

## Funciones y recursión

Notación del tema: [glosario](glosario.md#funciones-y-recursión).

| Id | Tipo | Respuesta |
|---|---|---|
| `pf-calls` | Llamadas y valor de retorno | Salida de un programa (texto, línea por línea) |
| `pf-value` | Paso por valor y alcance | Salida de un programa (texto, línea por línea) |
| `pf-rec` | Recursión | Número exacto; salida de un programa (texto, línea por línea) |
| `pf-complete` | Completar la función | Opción múltiple |

### Llamadas y valor de retorno (`pf-calls`)

Salida de programas que llaman a funciones: argumentos que son expresiones, llamadas anidadas, funciones con ciclos (suma, factorial, potencia, cifras, divisores, primos, mcd) dentro de un for, funciones que llaman a otras (mcm, contar primos, raíz digital, combinaciones) y funciones void que imprimen.

**Ejemplo, nivel Básico** — `pf-calls/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{9} \\ \texttt{36~81} \\ \texttt{r~=~228} \\ \texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pf-calls/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{16~14:~mcd~=~2,~mcm~=~112} \\ \texttt{10~10:~mcd~=~10,~mcm~=~10} \\ \texttt{10~6:~mcd~=~2,~mcm~=~30}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Paso por valor y alcance (`pf-value`)

Funciones que modifican sus parámetros sin cambiar las variables de quien llama: resultados descartados frente a asignados, el intercambio que no intercambia, variables locales con el mismo nombre que las de main, una función que llama a otra y un contador de for pasado a una función.

**Ejemplo, nivel Básico** — `pf-value/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{valor~=~2} \\ \texttt{valor~=~4} \\ \texttt{valor~=~4,~y~=~7}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pf-value/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{en~suma:~n~=~0} \\ \texttt{n~=~3,~s~=~9,~t~=~6} \\ \texttt{en~suma:~n~=~0} \\ \texttt{n~=~10}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Recursión (`pf-rec`)

Valor que devuelve una función recursiva (factorial, suma, potencia, cifras, mcd, Fibonacci, mitades) con la tabla de llamadas; orden de la salida cuando se imprime antes o después de la llamada recursiva (cuentas, cifras al revés, binario); dos llamadas recursivas (árbol de Fibonacci, Hanoi).

**Ejemplo, nivel Básico** — `pf-rec/1/7`

> ¿Qué valor devuelve `factorial(4)`?

Respuesta: $24$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pf-rec/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{3~2~1~0~1~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (salida de un programa (texto, línea por línea)):

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar la función (`pf-complete`)

Elegir lo que va en el espacio en blanco de una función para que el programa imprima una salida dada: la expresión que devuelve (nivel básico), la condición del caso base de una función recursiva (intermedio) o el paso recursivo (avanzado), entre opciones con los errores típicos.

**Ejemplo, nivel Básico** — `pf-complete/1/7`

> ¿Qué debe ir en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{1~2~5~10~17~}\end{array}$$

Respuesta: $\texttt{x~*~x~+~1}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pf-complete/3/7`

> ¿Qué debe ir en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{1~3~6~10~15~21~}\end{array}$$

Respuesta: $\texttt{n~+~suma(n~-~1)}$ · 2 pasos de solución · 2 pistas

## Arreglos y cadenas

Notación del tema: [glosario](glosario.md#arreglos-y-cadenas).

| Id | Tipo | Respuesta |
|---|---|---|
| `pa-trace` | Recorridos de arreglos | Salida de un programa (texto, línea por línea) |
| `pa-bounds` | Índices válidos | Opción múltiple |
| `pa-param` | Arreglos como parámetros | Salida de un programa (texto, línea por línea) |
| `pa-str` | Cadenas y caracteres | Salida de un programa (texto, línea por línea) |

### Recorridos de arreglos (`pa-trace`)

Salida de programas que recorren un arreglo con un for sobre los índices: suma, máximo y su posición, posiciones pares y a[a[1]] (básico); sumas acumuladas, la copia hacia adelante que repite el primer elemento y conteos en un arreglo de ceros (intermedio); invertir en el lugar, una pasada de burbuja y los récords (avanzado).

**Ejemplo, nivel Básico** — `pa-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{suma~=~62} \\ \texttt{mayor~=~28~en~la~posicion~1}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pa-trace/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~22~33~38~18~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Índices válidos (`pa-bounds`)

Elegir el encabezado del for que recorre un arreglo para producir una salida dada, entre opciones con los errores típicos (empezar en 1, i <= n, bajar desde n) y sus consecuencias en cada lenguaje: recorrido completo o de índices pares (básico), al revés (intermedio), vecinos y simétricos (avanzado).

**Ejemplo, nivel Básico** — `pa-bounds/1/7`

> ¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo sin salirse del arreglo?
>
> $$\begin{array}{l}\texttt{19~39~4~15~7~1~}\end{array}$$

Respuesta: $\texttt{int~i~=~0;~i~<~n;~i++}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pa-bounds/3/7`

> ¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo sin salirse del arreglo?
>
> $$\begin{array}{l}\texttt{20~-5~-11~-21~}\end{array}$$

Respuesta: $\texttt{int~i~=~0;~i~<~n~-~1;~i++}$ · 2 pasos de solución · 2 pistas

### Arreglos como parámetros (`pa-param`)

Salida de programas que pasan arreglos a funciones, que sí los modifican (a diferencia de los int, que se copian): una función void que cambia los elementos y su parámetro n (básico), intercambiar dos elementos frente a intercambiar dos int (intermedio), llamadas repetidas sobre el arreglo ya modificado (avanzado).

**Ejemplo, nivel Básico** — `pa-param/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~9~7~5~} \\ \texttt{4~12~10~8~} \\ \texttt{n~=~4}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pa-param/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{5~9~12~15~} \\ \texttt{5~14~26~41~} \\ \texttt{x~=~15,~y~=~41}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Cadenas y caracteres (`pa-str`)

Salida de programas con cadenas (char[] en C, string en C++, String en Java): longitud, primer y último carácter y posiciones de una letra (básico); al revés con conteo de vocales, palíndromos con dos índices y clasificación por rangos de caracteres (intermedio); cifrado César, convertir dígitos en número, frecuencias con f[s[i] - 'a'] y contar palabras con cortocircuito (avanzado).

**Ejemplo, nivel Básico** — `pa-str/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{longitud:~8} \\ \texttt{primero:~p,~ultimo:~a} \\ \texttt{s[6]~=~m}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pa-str/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{mddqsxa}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

## Matrices

Notación del tema: [glosario](glosario.md#matrices).

| Id | Tipo | Respuesta |
|---|---|---|
| `pm-fill` | Llenar matrices | Salida de un programa (texto, línea por línea) |
| `pm-trace` | Recorridos de matrices | Salida de un programa (texto, línea por línea) |
| `pm-cond` | Condiciones sobre índices | Opción múltiple |
| `pm-param` | Matrices y funciones | Salida de un programa (texto, línea por línea) |

### Llenar matrices (`pm-fill`)

Salida de programas que llenan una matriz con dos for anidados y la imprimen: fórmulas en i y j (básico); identidad, tablero, triangulares, diagonal secundaria y borde (intermedio); triángulo de Pascal, caminos en una cuadrícula y serpentina (avanzado).

**Ejemplo, nivel Básico** — `pm-fill/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{0~-1~-2~} \\ \texttt{4~3~2~}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pm-fill/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~} \\ \texttt{1~1~} \\ \texttt{1~2~1~} \\ \texttt{1~3~3~1~} \\ \texttt{1~4~6~4~1~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Recorridos de matrices (`pm-trace`)

Salida de programas que leen una matriz: suma de filas o de columnas y máximo con su posición (básico); diagonales, triángulos y recorrido por columnas (intermedio); transponer en el lugar, producto de matrices y rotar 90° (avanzado).

**Ejemplo, nivel Básico** — `pm-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{mayor~=~6~en~m[0][0]}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pm-trace/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{9~4~5~} \\ \texttt{7~5~7~} \\ \texttt{5~3~3~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Condiciones sobre índices (`pm-cond`)

Elegir la condición sobre i y j que selecciona una figura dentro de una matriz: diagonales, triángulos, una fila o una columna (básico); respecto a la diagonal secundaria, la X, filas pares y tablero (intermedio); borde, interior, banda y cuartos (avanzado).

**Ejemplo, nivel Básico** — `pm-cond/1/7`

> ¿Qué condición debe ir en el espacio en blanco para que el programa imprima la figura de abajo?
>
> $$\begin{array}{l}\texttt{1~.~.~.~} \\ \texttt{5~.~.~.~} \\ \texttt{9~.~.~.~} \\ \texttt{13~.~.~.~}\end{array}$$

Respuesta: $\texttt{j~==~0}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pm-cond/3/7`

> ¿Qué condición debe ir en el espacio en blanco para que el programa imprima la figura de abajo?
>
> $$\begin{array}{l}\texttt{1~2~3~4~} \\ \texttt{.~6~7~.~} \\ \texttt{.~.~.~.~} \\ \texttt{.~.~.~.~}\end{array}$$

Respuesta: $\texttt{i~<=~j~\&\&~i~+~j~<=~n~-~1}$ · 2 pasos de solución · 2 pistas

### Matrices y funciones (`pm-param`)

Salida de programas que pasan matrices a funciones (int m[][3] en C y C++, int[][] m en Java), que las modifican a diferencia de los int: escalar la matriz (básico), sumar una fila e intercambiar filas (intermedio), sumas acumuladas por fila seguidas de sumas por columna o de otra llamada (avanzado).

**Ejemplo, nivel Básico** — `pm-param/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{6~4~2~} \\ \texttt{1~2~0~} \\ \texttt{q~=~3,~filas~=~2}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pm-param/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{6~11~15~} \\ \texttt{3~6~8~} \\ \texttt{6~17~32~} \\ \texttt{3~9~17~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

## Apuntadores y referencias

Notación del tema: [glosario](glosario.md#apuntadores-y-referencias).

| Id | Tipo | Respuesta |
|---|---|---|
| `pp-ptr` | Apuntadores | Salida de un programa (texto, línea por línea) |
| `pp-ref` | Paso por referencia | Salida de un programa (texto, línea por línea) |
| `pp-alias` | Arreglos y alias | Salida de un programa (texto, línea por línea) |
| `pp-fn` | Arreglos y referencias en funciones | Salida de un programa (texto, línea por línea) |

### Apuntadores (`pp-ptr`)

Salida de programas con apuntadores (int *p = &a, *p) en C y C++; en Java, la variable compartida es un arreglo de un elemento y el apuntador otra referencia a él. Modificar a través de *p y cambiar a dónde apunta (básico); dos apuntadores al mismo lugar, compararlos e intercambiar apuntadores frente a valores (intermedio); apuntadores a arreglos con *(p + i) (avanzado).

**Ejemplo, nivel Básico** — `pp-ptr/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a~=~8,~x~=~6,~*p~=~8}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pp-ptr/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{s~=~22} \\ \texttt{2~9~17~5~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Paso por referencia (`pp-ref`)

Salida de programas con parámetros por referencia: int *x en C, int &x en C++ y un arreglo de un elemento en Java. Un parámetro por referencia junto a uno por valor (básico); el intercambio que sí intercambia y funciones con dos resultados (intermedio); la misma variable en dos parámetros y contadores por referencia en un ciclo (avanzado).

**Ejemplo, nivel Básico** — `pp-ref/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a~=~3,~y~=~9} \\ \texttt{a~=~4,~y~=~12}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pp-ref/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{x~=~5,~y~=~18} \\ \texttt{x~=~24}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Arreglos y alias (`pp-alias`)

Salida de programas donde dos nombres se refieren al mismo arreglo (int *b = a en C y C++, int[] b = a en Java): alias frente a copia (básico); una función que reasigna su parámetro a un arreglo local (intermedio); intercambiar apuntadores a arreglos, en main o dentro de una función (avanzado).

**Ejemplo, nivel Básico** — `pp-alias/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a:~1~100~7~5~} \\ \texttt{c:~1~200~7~5~}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pp-alias/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a:~2~9~7~} \\ \texttt{b:~0~18~19~} \\ \texttt{p:~0~18~19~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Arreglos y referencias en funciones (`pp-fn`)

Salida de programas cuyas funciones reciben un arreglo y además variables por referencia para sus resultados: modificar el arreglo con *(x + i) y devolver la suma (básico); posición y valor del máximo (intermedio); compactar un arreglo y actualizar su tamaño por referencia (avanzado).

**Ejemplo, nivel Básico** — `pp-fn/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{s~=~42} \\ \texttt{18~14~10~}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pp-fn/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{quedan~3} \\ \texttt{8~8~5~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

## Estructuras y clases

Notación del tema: [glosario](glosario.md#estructuras-y-clases).

| Id | Tipo | Respuesta |
|---|---|---|
| `ps-copy` | Campos, copias y referencias | Salida de un programa (texto, línea por línea) |
| `ps-array` | Arreglos de estructuras | Salida de un programa (texto, línea por línea) |
| `ps-func` | Estructuras y funciones | Salida de un programa (texto, línea por línea) |
| `ps-class` | Clases y métodos | Salida de un programa (texto, línea por línea) |

### Campos, copias y referencias (`ps-copy`)

Salida de programas con estructuras: en C y C++ asignar una estructura copia sus campos, mientras que un apuntador (struct Punto *r = &a) o una referencia (Punto &r = a) dan otro nombre al mismo objeto; en Java los objetos siempre se manejan por referencia y la copia se hace con new. Copiar y modificar la copia (básico); una copia y una referencia al mismo objeto (intermedio); copias y referencias a elementos de un arreglo de estructuras (avanzado).

**Ejemplo, nivel Básico** — `ps-copy/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a:~x~=~5,~y~=~9} \\ \texttt{b:~x~=~1,~y~=~18}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `ps-copy/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{103~97} \\ \texttt{102~55} \\ \texttt{103~90} \\ \texttt{t:~103~0}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Arreglos de estructuras (`ps-array`)

Salida de programas que recorren un arreglo de registros con g[i].campo: filtrar, contar y promediar alumnos (básico); el producto de mayor o menor valor, con un empate (intermedio); ordenar por un campo con la burbuja, intercambiando registros completos (avanzado).

**Ejemplo, nivel Básico** — `ps-array/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{101~102~} \\ \texttt{aprobados:~2} \\ \texttt{promedio:~55}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `ps-array/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{102~84} \\ \texttt{101~73} \\ \texttt{103~55} \\ \texttt{104~49}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Estructuras y funciones (`ps-func`)

Salida de programas que pasan estructuras a funciones: por valor (una copia: struct Punto p, Punto p) o por referencia (struct Punto *p con p->x en C, Punto &p en C++); en Java la función recibe siempre una referencia y la copia se hace con new. La misma operación por valor y por referencia (básico); funciones que calculan y que modifican, con una copia (intermedio); un arreglo de estructuras compartido y un elemento por valor (avanzado).

**Ejemplo, nivel Básico** — `ps-func/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{dentro:~x~=~4,~y~=~36} \\ \texttt{a:~x~=~1,~y~=~9} \\ \texttt{a:~x~=~4,~y~=~36} \\ \texttt{dentro:~x~=~14,~y~=~72} \\ \texttt{a:~x~=~7,~y~=~36}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `ps-func/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{mejor:~103~con~81} \\ \texttt{55~49~81~66~}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Clases y métodos (`ps-class`)

Salida de programas con objetos y métodos: c.deposita(50) en C++ y Java; en C, una estructura y funciones que reciben su dirección, deposita(&c, 50). Una cuenta o un contador con una secuencia de llamadas (básico); dos cuentas, una referencia, una copia y transferencias (intermedio); un arreglo de cuentas con transferencias en cadena (avanzado).

**Ejemplo, nivel Básico** — `ps-class/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{valor~=~0,~vueltas~=~3} \\ \texttt{valor~=~1,~vueltas~=~3}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `ps-class/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{cuenta~1:~20} \\ \texttt{cuenta~2:~10} \\ \texttt{cuenta~3:~120}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

## Búsqueda y ordenamiento

Notación del tema: [glosario](glosario.md#búsqueda-y-ordenamiento).

| Id | Tipo | Respuesta |
|---|---|---|
| `po-linear` | Búsqueda lineal | Salida de un programa (texto, línea por línea) |
| `po-binary` | Búsqueda binaria | Salida de un programa (texto, línea por línea) |
| `po-sort` | Ordenamiento paso a paso | Salida de un programa (texto, línea por línea) |
| `po-complete` | Completar el algoritmo | Opción múltiple |

### Búsqueda lineal (`po-linear`)

Salida de programas que buscan un valor recorriendo el arreglo: con break (primera aparición) o sin él (última), contando comparaciones (básico); funciones busca y cuenta, o la búsqueda con el error de devolver -1 dentro del ciclo (intermedio); búsqueda en un arreglo ordenado que se detiene en el primer elemento no menor, con el cortocircuito de i < n && a[i] < x (avanzado).

**Ejemplo, nivel Básico** — `po-linear/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{pos~=~3} \\ \texttt{comparaciones~=~4}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `po-linear/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{10:~esta~en~1} \\ \texttt{33:~no~esta,~iria~en~7} \\ \texttt{13:~no~esta,~iria~en~4}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Búsqueda binaria (`po-binary`)

Salida de programas con búsqueda binaria en un arreglo ordenado, que imprimen lo, mid y hi en cada vuelta: un valor que está (básico); uno que no está, con la posición donde iría (intermedio); la primera aparición en un arreglo con repetidos, que sigue buscando a la izquierda al encontrarlo (avanzado). Trampas: redondear mid hacia arriba, while (lo < hi) y detenerse en la primera coincidencia.

**Ejemplo, nivel Básico** — `po-binary/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{lo~=~0,~mid~=~3,~hi~=~7} \\ \texttt{lo~=~0,~mid~=~1,~hi~=~2} \\ \texttt{lo~=~2,~mid~=~2,~hi~=~2} \\ \texttt{pos~=~2}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `po-binary/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{4~1~2~3~} \\ \texttt{primera(24)~=~3} \\ \texttt{4~7~8~9~} \\ \texttt{primera(37)~=~-1}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Ordenamiento paso a paso (`po-sort`)

Salida de programas que imprimen el arreglo después de cada pasada: burbuja o selección (básico); inserción, o la burbuja que termina cuando una pasada no intercambia nada (intermedio); selección descendente sobre arreglos paralelos, o selección que cuenta solo los intercambios necesarios (avanzado). Las trampas son las salidas de los otros algoritmos con los mismos datos.

**Ejemplo, nivel Básico** — `po-sort/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{2~34~12~27~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `po-sort/3/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{102:~96} \\ \texttt{103:~93} \\ \texttt{104:~77} \\ \texttt{105:~76} \\ \texttt{101:~67}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar el algoritmo (`po-complete`)

Elegir la condición o la instrucción que falta para que el programa imprima la salida dada: la comparación de la burbuja o de la selección (básico); la condición del while de la inserción, donde importa el orden de j >= 0 && a[j] > t (intermedio); una línea de la búsqueda binaria: lo <= hi, lo = mid + 1 o hi = mid - 1 (avanzado).

**Ejemplo, nivel Básico** — `po-complete/1/7`

> ¿Qué va en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{2~34~12~27~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~}\end{array}$$

Respuesta: $\texttt{a[j]~>~a[j~+~1]}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `po-complete/3/7`

> ¿Qué va en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{32:~0} \\ \texttt{50:~9} \\ \texttt{47:~8}\end{array}$$

Respuesta: $\texttt{lo~<=~hi}$ · 2 pasos de solución · 2 pistas

## Escritura de programas

Notación del tema: [glosario](glosario.md#escritura-de-programas).

| Id | Tipo | Respuesta |
|---|---|---|
| `pw-num` | Funciones numéricas | Función en C, C++ o Java (verificada con casos de prueba) |
| `pw-print` | Patrones e impresión | Función en C, C++ o Java (verificada con casos de prueba) |
| `pw-arr` | Funciones con arreglos | Función en C, C++ o Java (verificada con casos de prueba) |
| `pw-str` | Funciones con cadenas | Función en C, C++ o Java (verificada con casos de prueba) |
| `pw-mat` | Funciones con matrices | Función en C, C++ o Java (verificada con casos de prueba) |
| `pw-st` | Funciones con estructuras | Función en C, C++ o Java (verificada con casos de prueba) |
| `pw-rec` | Funciones recursivas | Función en C, C++ o Java (verificada con casos de prueba) |

### Funciones numéricas (`pw-num`)

Escribir una función que recibe enteros y devuelve un entero, verificada con casos de prueba: decisiones sin ciclos como el mayor o la mediana de tres, el signo o el año bisiesto (básico); ciclos sobre dígitos o rangos: suma de dígitos, número invertido, factorial, potencia, divisores, máximo común divisor (intermedio); primos, números perfectos, Fibonacci, Collatz, capicúas, combinaciones y la suma de primos con una función auxiliar (avanzado).

**Ejemplo, nivel Básico** — `pw-num/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `mayor(13, 33, 6)` devuelve `33`.
> - Ejemplo: `mayor(-5, -16, -26)` devuelve `-5`.
> - Ejemplo: `mayor(-4, 0, -8)` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `mayor`, que devuelve el mayor de los tres enteros `a`, `b` y `c`.

Respuesta: $\begin{array}{l}\texttt{mayor(13,~33,~6)}\;\to\;\texttt{33} \\[2pt] \texttt{mayor(-5,~-16,~-26)}\;\to\;\texttt{-5} \\[2pt] \texttt{mayor(-4,~0,~-8)}\;\to\;\texttt{0} \\[2pt] \texttt{mayor(5,~9,~9)}\;\to\;\texttt{9} \\[2pt] \texttt{mayor(32,~11,~7)}\;\to\;\texttt{32} \\[2pt] \texttt{mayor(3,~16,~35)}\;\to\;\texttt{35} \\[2pt] \texttt{mayor(7,~7,~7)}\;\to\;\texttt{7}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pw-num/3/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `esPrimo(13)` devuelve `1`.
> - Ejemplo: `esPrimo(33)` devuelve `0`.
> - Ejemplo: `esPrimo(2)` devuelve `1`.
> - Además de los ejemplos, se prueba con otros casos (10 en total), incluidos los extremos.
>
> Escribe la función `esPrimo`, que devuelve `1` si `n` es primo y `0` si no (`n` ≥ 0; 0 y 1 no son primos).

Respuesta: $\begin{array}{l}\texttt{esPrimo(13)}\;\to\;\texttt{1} \\[2pt] \texttt{esPrimo(33)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(2)}\;\to\;\texttt{1} \\[2pt] \texttt{esPrimo(4)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(0)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(7907)}\;\to\;\texttt{1} \\[2pt] \texttt{esPrimo(169)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(9991)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(1)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(3)}\;\to\;\texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función bisiesto en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 8 casos de prueba. Ejemplos: `#include <stdio.h>

int bisiesto(int anio) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Patrones e impresión (`pw-print`)

Escribir una función void que imprime, verificada con su salida exacta: una línea o una lista como contar hasta n, los pares, una cuenta regresiva o la tabla de multiplicar (básico); ciclos anidados: triángulos, rectángulos, filas de números y divisores (intermedio); patrones con espacios y condiciones: pirámide centrada, cuadrado hueco, tablero, equis y triángulo de Floyd (avanzado).

**Ejemplo, nivel Básico** — `pw-print/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `cuentaHasta(4)` imprime `1 2 3 4`.
> - Ejemplo: `cuentaHasta(12)` imprime `1 2 3 4 5 6 7 8 9 10 11 12`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `cuentaHasta`, que imprime los números de 1 a `n` en una línea, separados por un espacio (`n` ≥ 1).

Respuesta: $\begin{array}{l}\texttt{cuentaHasta(4)}\;\to\;\texttt{1~2~3~4} \\[2pt] \texttt{cuentaHasta(12)}\;\to\;\texttt{1~2~3~4~5~6~7~8~9~10~11~12} \\[2pt] \texttt{cuentaHasta(20)}\;\to\;\texttt{1~2~3~4~5~6~7~8~9~10~11~12~13~14~15~16~17~18~19~20} \\[2pt] \texttt{cuentaHasta(1)}\;\to\;\texttt{1} \\[2pt] \texttt{cuentaHasta(2)}\;\to\;\texttt{1~2} \\[2pt] \texttt{cuentaHasta(3)}\;\to\;\texttt{1~2~3} \\[2pt] \texttt{cuentaHasta(15)}\;\to\;\texttt{1~2~3~4~5~6~7~8~9~10~11~12~13~14~15}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pw-print/3/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `piramide(3)` imprime $\begin{array}{l}\texttt{~~*} \\ \texttt{~***} \\ \texttt{*****}\end{array}$.
> - Ejemplo: `piramide(5)` imprime $\begin{array}{l}\texttt{~~~~*} \\ \texttt{~~~***} \\ \texttt{~~*****} \\ \texttt{~*******} \\ \texttt{*********}\end{array}$.
> - Además de los ejemplos, se prueba con otros casos (5 en total), incluidos los extremos.
>
> Escribe la función `piramide`, que imprime una pirámide centrada de `n` filas con el símbolo `*`: la fila `i` (de 1 a `n`) tiene `n - i` espacios y luego `2i - 1` símbolos.

Respuesta: $\begin{array}{l}\texttt{piramide(3)}\;\to\;\begin{array}{l}\texttt{~~*} \\ \texttt{~***} \\ \texttt{*****}\end{array} \\[2pt] \texttt{piramide(5)}\;\to\;\begin{array}{l}\texttt{~~~~*} \\ \texttt{~~~***} \\ \texttt{~~*****} \\ \texttt{~*******} \\ \texttt{*********}\end{array} \\[2pt] \texttt{piramide(1)}\;\to\;\texttt{*} \\[2pt] \texttt{piramide(2)}\;\to\;\begin{array}{l}\texttt{~*} \\ \texttt{***}\end{array} \\[2pt] \texttt{piramide(6)}\;\to\;\begin{array}{l}\texttt{~~~~~*} \\ \texttt{~~~~***} \\ \texttt{~~~*****} \\ \texttt{~~*******} \\ \texttt{~*********} \\ \texttt{***********}\end{array}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función tabla en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 7 casos de prueba. Ejemplos: `#include <stdio.h>

void tabla(int n) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones con arreglos (`pw-arr`)

Escribir una función que recibe un arreglo de int y su tamaño, verificada con casos de prueba: un recorrido que acumula, como la suma, el máximo, el mínimo, el promedio o cuántos cumplen una condición (básico); posición del máximo, apariciones, si está ordenado, e invertir o rotar el arreglo en su lugar (intermedio); ordenar, segundo mayor, el más frecuente, búsqueda binaria, la mayor suma consecutiva y mover los ceros al final (avanzado).

**Ejemplo, nivel Básico** — `pw-arr/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `suma({2, 20, 14, 11, 9}, 5)` devuelve `56`.
> - Ejemplo: `suma({-1, -5, 1, 5, -5, -7}, 6)` devuelve `-12`.
> - Ejemplo: `suma({0, 0, 0}, 3)` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `suma`, que devuelve la suma de los `n` elementos del arreglo `a`.

Respuesta: $\begin{array}{l}\texttt{suma(\{2,~20,~14,~11,~9\},~5)}\;\to\;\texttt{56} \\[2pt] \texttt{suma(\{-1,~-5,~1,~5,~-5,~-7\},~6)}\;\to\;\texttt{-12} \\[2pt] \texttt{suma(\{0,~0,~0\},~3)}\;\to\;\texttt{0} \\[2pt] \texttt{suma(\{75,~59,~68,~64,~76,~64,~98,~62,~93,~59\},~10)}\;\to\;\texttt{718} \\[2pt] \texttt{suma(\{-5,~-5,~-5,~-5\},~4)}\;\to\;\texttt{-20} \\[2pt] \texttt{suma(\{5\},~1)}\;\to\;\texttt{5}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pw-arr/3/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `ordena({4, 49, 35, 27, 21, 24}, 6)` deja el arreglo en `{4, 21, 24, 27, 35, 49}`.
> - Ejemplo: `ordena({-11, 2, 9, -10, -14, 11, 1}, 7)` deja el arreglo en `{-14, -11, -10, 1, 2, 9, 11}`.
> - Ejemplo: `ordena({36, 29, 53, 29, 97, 24, 87, 19, 14, 15, 29, 54}, 12)` deja el arreglo en `{14, 15, 19, 24, 29, 29, 29, 36, 53, 54, 87, 97}`.
> - Además de los ejemplos, se prueba con otros casos (8 en total), incluidos los extremos.
>
> Escribe la función `ordena`, que ordena los elementos de `a` de menor a mayor, en el mismo arreglo, con el método que prefieras (burbuja, selección, inserción…).

Respuesta: $\begin{array}{l}\texttt{ordena(\{4,~49,~35,~27,~21,~24\},~6)}\;\to\;\texttt{4~21~24~27~35~49} \\[2pt] \texttt{ordena(\{-11,~2,~9,~-10,~-14,~11,~1\},~7)}\;\to\;\texttt{-14~-11~-10~1~2~9~11} \\[2pt] \texttt{ordena(\{36,~29,~53,~29,~97,~24,~87,~19,~14,~15,~29,~54\},~12)}\;\to\;\texttt{14~15~19~24~29~29~29~36~53~54~87~97} \\[2pt] \texttt{ordena(\{1,~2,~3,~4\},~4)}\;\to\;\texttt{1~2~3~4} \\[2pt] \texttt{ordena(\{2,~1\},~2)}\;\to\;\texttt{1~2} \\[2pt] \texttt{ordena(\{5,~4,~3,~2,~1\},~5)}\;\to\;\texttt{1~2~3~4~5} \\[2pt] \texttt{ordena(\{2\},~1)}\;\to\;\texttt{2} \\[2pt] \texttt{ordena(\{3,~1,~3,~1,~3\},~5)}\;\to\;\texttt{1~1~3~3~3}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función promedio en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

int promedio(int a[], int n) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones con cadenas (`pw-str`)

Escribir una función que recibe una cadena (char s[] en C, string en C++, String en Java, &str en Rust) y la recorre carácter por carácter, verificada con casos de prueba: contar una letra, las vocales, los dígitos o las mayúsculas (básico); primera y última posición de una letra, palíndromo, suma de los dígitos y número de palabras (intermedio); convertir a entero como atoi, la palabra más larga, la racha más larga, anagramas, comparar dos cadenas como strcmp y cuántas letras distintas (avanzado).

**Ejemplo, nivel Básico** — `pw-str/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `cuentaLetra("examen codigo ciudad nube")` devuelve `2`.
> - Ejemplo: `cuentaLetra("camino arbol")` devuelve `2`.
> - Ejemplo: `cuentaLetra("AaA")` devuelve `1`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `cuentaLetra`, que devuelve cuántas veces aparece la letra `'a'` (minúscula) en la cadena `s`.

Respuesta: $\begin{array}{l}\texttt{cuentaLetra("examen~codigo~ciudad~nube")}\;\to\;\texttt{2} \\[2pt] \texttt{cuentaLetra("camino~arbol")}\;\to\;\texttt{2} \\[2pt] \texttt{cuentaLetra("AaA")}\;\to\;\texttt{1} \\[2pt] \texttt{cuentaLetra("libro~luna~lista~ciudad~mar~fuego")}\;\to\;\texttt{4} \\[2pt] \texttt{cuentaLetra("")}\;\to\;\texttt{0} \\[2pt] \texttt{cuentaLetra("aaaaa")}\;\to\;\texttt{5} \\[2pt] \texttt{cuentaLetra("verde")}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pw-str/3/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `aEntero("6289")` devuelve `6289`.
> - Ejemplo: `aEntero("-9769")` devuelve `-9769`.
> - Ejemplo: `aEntero("-0")` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (9 en total), incluidos los extremos.
>
> Escribe la función `aEntero`, que devuelve el número entero que representa `s`: uno o más dígitos, quizá precedidos de un signo `'-'` (como `atoi`; el valor cabe en un int). No uses funciones de conversión.

Respuesta: $\begin{array}{l}\texttt{aEntero("6289")}\;\to\;\texttt{6289} \\[2pt] \texttt{aEntero("-9769")}\;\to\;\texttt{-9769} \\[2pt] \texttt{aEntero("-0")}\;\to\;\texttt{0} \\[2pt] \texttt{aEntero("0")}\;\to\;\texttt{0} \\[2pt] \texttt{aEntero("000120")}\;\to\;\texttt{120} \\[2pt] \texttt{aEntero("2147483647")}\;\to\;\texttt{2147483647} \\[2pt] \texttt{aEntero("7")}\;\to\;\texttt{7} \\[2pt] \texttt{aEntero("569300741")}\;\to\;\texttt{569300741} \\[2pt] \texttt{aEntero("-7")}\;\to\;\texttt{-7}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función cuentaDigitos en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 7 casos de prueba. Ejemplos: `#include <stdio.h>
#include <string.h>

int cuentaDigitos(char s[]) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones con matrices (`pw-mat`)

Escribir una función que recibe una matriz de enteros (int m[][C] en C y C++, int[][] en Java, lista de listas en Python, &[[i32; C]] en Rust) y la recorre con dos índices, verificada con casos de prueba: suma total, cuántos pares, suma de un renglón o de una columna (básico); máximo, traza, diagonal secundaria, renglón de mayor suma, multiplicar por un número y suma del borde (intermedio); simétrica, triangular superior, cuadrado mágico, transponer en su lugar y puntos silla (avanzado).

**Ejemplo, nivel Básico** — `pw-mat/1/7`

> - La matriz tiene 3 columnas: en C y C++ se recibe como `int m[][3]` (el número de columnas va en la firma), en Java como `int[][] m`, en Python como una lista de listas y en Rust como `&[[i32; 3]]`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `sumaTotal({{9, 6, 5}, {4, 4, 2}}, 2, 3)` devuelve `30`.
> - Ejemplo: `sumaTotal({{1, 4, -5}, {-7, 5, 0}, {-6, -3, -4}}, 3, 3)` devuelve `-15`.
> - Ejemplo: `sumaTotal({{5, 3, 9}}, 1, 3)` devuelve `17`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `sumaTotal`, que devuelve la suma de todos los elementos de la matriz `m`, de `f` renglones y `c` columnas.

Respuesta: $\begin{array}{l}\texttt{sumaTotal(\{\{9,~6,~5\},~\{4,~4,~2\}\},~2,~3)}\;\to\;\texttt{30} \\[2pt] \texttt{sumaTotal(\{\{1,~4,~-5\},~\{-7,~5,~0\},~\{-6,~-3,~-4\}\},~3,~3)}\;\to\;\texttt{-15} \\[2pt] \texttt{sumaTotal(\{\{5,~3,~9\}\},~1,~3)}\;\to\;\texttt{17} \\[2pt] \texttt{sumaTotal(\{\{-16,~-3,~-17\},~\{-18,~-17,~-15\},~\{-10,~-5,~-19\},~\{-2,~-9,~-8\}\},~4,~3)}\;\to\;\texttt{-139} \\[2pt] \texttt{sumaTotal(\{\{18,~47,~13\},~\{43,~33,~-46\},~\{-33,~-14,~-8\},~\{-48,~-42,~27\}\},~4,~3)}\;\to\;\texttt{-10} \\[2pt] \texttt{sumaTotal(\{\{7,~7,~7\},~\{7,~7,~7\},~\{7,~7,~7\}\},~3,~3)}\;\to\;\texttt{63} \\[2pt] \texttt{sumaTotal(\{\{0,~0,~0\},~\{0,~0,~0\}\},~2,~3)}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pw-mat/3/7`

> - La matriz tiene 3 columnas: en C y C++ se recibe como `int m[][3]` (el número de columnas va en la firma), en Java como `int[][] m`, en Python como una lista de listas y en Rust como `&[[i32; 3]]`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `esSimetrica({{9, 5, 2}, {5, 1, -2}, {2, -2, -2}}, 3)` devuelve `1`.
> - Ejemplo: `esSimetrica({{-3, 6, 2}, {7, 0, -1}, {2, -1, 9}}, 3)` devuelve `0`.
> - Ejemplo: `esSimetrica({{9, 5, 2}, {7, 1, -2}, {2, -2, -2}}, 3)` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (8 en total), incluidos los extremos.
>
> Escribe la función `esSimetrica`, que devuelve `1` si la matriz cuadrada `m` de `n` × `n` es simétrica (`m[i][j] == m[j][i]` para todo `i` y `j`) y `0` si no.

Respuesta: $\begin{array}{l}\texttt{esSimetrica(\{\{9,~5,~2\},~\{5,~1,~-2\},~\{2,~-2,~-2\}\},~3)}\;\to\;\texttt{1} \\[2pt] \texttt{esSimetrica(\{\{-3,~6,~2\},~\{7,~0,~-1\},~\{2,~-1,~9\}\},~3)}\;\to\;\texttt{0} \\[2pt] \texttt{esSimetrica(\{\{9,~5,~2\},~\{7,~1,~-2\},~\{2,~-2,~-2\}\},~3)}\;\to\;\texttt{0} \\[2pt] \texttt{esSimetrica(\{\{8,~9,~-5\},~\{7,~0,~1\},~\{-5,~1,~6\}\},~3)}\;\to\;\texttt{0} \\[2pt] \texttt{esSimetrica(\{\{1,~0,~0\},~\{0,~1,~0\},~\{0,~0,~1\}\},~3)}\;\to\;\texttt{1} \\[2pt] \texttt{esSimetrica(\{\{9,~1,~2\},~\{1,~4,~3\},~\{2,~3,~3\}\},~3)}\;\to\;\texttt{1} \\[2pt] \texttt{esSimetrica(\{\{3,~6,~-4\},~\{6,~3,~4\},~\{-4,~4,~4\}\},~3)}\;\to\;\texttt{1} \\[2pt] \texttt{esSimetrica(\{\{0,~0,~0\},~\{0,~0,~0\},~\{0,~0,~0\}\},~3)}\;\to\;\texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función sumaTotal en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 7 casos de prueba. Ejemplos: `#include <stdio.h>

int sumaTotal(int m[][4], int f, int c) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones con estructuras (`pw-st`)

Escribir una función que recibe una estructura de campos enteros (struct en C y C++, una clase en Java y Python, struct en Rust) o un arreglo de ellas, verificada con casos de prueba: área y perímetro de un rectángulo, una hora en minutos, el cuadrante de un punto, el valor de un producto y la distancia entre dos puntos (básico); mover un punto, avanzar una hora, escalar un rectángulo y vender un producto por referencia, y aprobados, promedio, valor del inventario y subir notas en un arreglo (intermedio); el mejor alumno, buscar un producto, ordenar por nota, aplicar un descuento, el punto más cercano al origen y la hora más temprana (avanzado).

**Ejemplo, nivel Básico** — `pw-st/1/7`

> - La estructura `Rect` tiene los campos `ancho` y `alto` (enteros, en ese orden) y ya está definida en el código inicial (en Java y Python, como una clase con su constructor). En las llamadas de ejemplo, `{4, 7}` es un Rect con `ancho` = 4, `alto` = 7.
> - Se recibe por valor (una copia): `struct Rect r` en C, `Rect r` en C++ y Java, y `r: Rect` en Rust; los campos se leen con `r.ancho`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `area({2, 30})` devuelve `60`.
> - Ejemplo: `area({21, 16})` devuelve `336`.
> - Ejemplo: `area({1, 30})` devuelve `30`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `area`, que devuelve el área del rectángulo `r` (su `ancho` por su `alto`).

Respuesta: $\begin{array}{l}\texttt{area(\{2,~30\})}\;\to\;\texttt{60} \\[2pt] \texttt{area(\{21,~16\})}\;\to\;\texttt{336} \\[2pt] \texttt{area(\{1,~30\})}\;\to\;\texttt{30} \\[2pt] \texttt{area(\{13,~14\})}\;\to\;\texttt{182} \\[2pt] \texttt{area(\{250,~100\})}\;\to\;\texttt{25000} \\[2pt] \texttt{area(\{7,~7\})}\;\to\;\texttt{49} \\[2pt] \texttt{area(\{1,~1\})}\;\to\;\texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pw-st/3/7`

> - La estructura `Alumno` tiene los campos `id` y `nota` (enteros, en ese orden) y ya está definida en el código inicial (en Java y Python, como una clase con su constructor). En las llamadas de ejemplo, `{12, 85}` es un Alumno con `id` = 12, `nota` = 85, y `{{…}, {…}}` un arreglo de ellos.
> - El arreglo se recibe como `struct Alumno g[]` en C, `Alumno g[]` en C++, `Alumno[] g` en Java, una lista de objetos en Python y `&[Alumno]` en Rust; el campo de un elemento se lee con `g[i].nota`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `mejorAlumno({{4, 86}, {26, 19}, {2, 56}, {31, 48}}, 4)` devuelve `4`.
> - Ejemplo: `mejorAlumno({{21, 48}, {20, 83}, {26, 40}, {31, 98}, {28, 55}}, 5)` devuelve `31`.
> - Ejemplo: `mejorAlumno({{32, 0}, {23, 0}, {14, 0}}, 3)` devuelve `32`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `mejorAlumno`, que devuelve el `id` del alumno con la nota más alta del arreglo `g` (de `n` alumnos). Si varios empatan, el que aparece primero.

Respuesta: $\begin{array}{l}\texttt{mejorAlumno(\{\{4,~86\},~\{26,~19\},~\{2,~56\},~\{31,~48\}\},~4)}\;\to\;\texttt{4} \\[2pt] \texttt{mejorAlumno(\{\{21,~48\},~\{20,~83\},~\{26,~40\},~\{31,~98\},~\{28,~55\}\},~5)}\;\to\;\texttt{31} \\[2pt] \texttt{mejorAlumno(\{\{32,~0\},~\{23,~0\},~\{14,~0\}\},~3)}\;\to\;\texttt{32} \\[2pt] \texttt{mejorAlumno(\{\{33,~69\},~\{30,~39\},~\{37,~58\},~\{19,~30\},~\{35,~88\}\},~5)}\;\to\;\texttt{35} \\[2pt] \texttt{mejorAlumno(\{\{2,~34\},~\{35,~95\},~\{33,~7\},~\{32,~95\}\},~4)}\;\to\;\texttt{35} \\[2pt] \texttt{mejorAlumno(\{\{17,~0\}\},~1)}\;\to\;\texttt{17} \\[2pt] \texttt{mejorAlumno(\{\{17,~76\},~\{31,~62\},~\{23,~73\},~\{3,~62\},~\{7,~60\},~\{20,~27\}\},~6)}\;\to\;\texttt{17}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función cuadrante en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 8 casos de prueba. Ejemplos: `#include <stdio.h>

struct Punto {
    int x;
    int y;
};

int cuadrante(struct Punto p) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones recursivas (`pw-rec`)

Escribir una función recursiva, sin ciclos, verificada con casos de prueba y revisando que se llame a sí misma: factorial, suma de 1 a n, potencia y producto por sumas (básico); suma y cantidad de dígitos, máximo común divisor, Fibonacci y la representación binaria (intermedio); suma, máximo y apariciones en un arreglo, palíndromo entre dos índices, combinaciones con el triángulo de Pascal y las torres de Hanoi (avanzado).

**Ejemplo, nivel Básico** — `pw-rec/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `factorial(4)` devuelve `24`.
> - Ejemplo: `factorial(9)` devuelve `362880`.
> - Ejemplo: `factorial(10)` devuelve `3628800`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `factorial`, que devuelve `n!`, para 0 ≤ `n` ≤ 12 (0! = 1). Debe ser **recursiva**, sin ciclos.

Respuesta: $\begin{array}{l}\texttt{factorial(4)}\;\to\;\texttt{24} \\[2pt] \texttt{factorial(9)}\;\to\;\texttt{362880} \\[2pt] \texttt{factorial(10)}\;\to\;\texttt{3628800} \\[2pt] \texttt{factorial(0)}\;\to\;\texttt{1} \\[2pt] \texttt{factorial(1)}\;\to\;\texttt{1} \\[2pt] \texttt{factorial(2)}\;\to\;\texttt{2} \\[2pt] \texttt{factorial(12)}\;\to\;\texttt{479001600}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Avanzado** — `pw-rec/3/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `sumaArreglo({2, 20, 14, 11, 9}, 5)` devuelve `56`.
> - Ejemplo: `sumaArreglo({-1, -5, 1, 5, -5, -7}, 6)` devuelve `-12`.
> - Ejemplo: `sumaArreglo({7}, 1)` devuelve `7`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `sumaArreglo`, que devuelve la suma de los primeros `n` elementos de `a` (`n` ≥ 0). Debe ser **recursiva**, sin ciclos.

Respuesta: $\begin{array}{l}\texttt{sumaArreglo(\{2,~20,~14,~11,~9\},~5)}\;\to\;\texttt{56} \\[2pt] \texttt{sumaArreglo(\{-1,~-5,~1,~5,~-5,~-7\},~6)}\;\to\;\texttt{-12} \\[2pt] \texttt{sumaArreglo(\{7\},~1)}\;\to\;\texttt{7} \\[2pt] \texttt{sumaArreglo(\{0,~0\},~2)}\;\to\;\texttt{0} \\[2pt] \texttt{sumaArreglo(\{52,~20,~37,~30,~53,~30,~97,~25,~87,~19,~15,~16\},~12)}\;\to\;\texttt{481} \\[2pt] \texttt{sumaArreglo(\{4,~5,~6\},~0)}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función potencia en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 8 casos de prueba. Ejemplos: `#include <stdio.h>

int potencia(int b, int e) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.
