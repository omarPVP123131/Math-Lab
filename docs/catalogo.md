# Catálogo de ejercicios

> Documento generado automáticamente con `npm run docs:catalog` a partir de `src/domain`. No se edita a mano.

Cada tipo de ejercicio admite cuatro niveles de dificultad: Básico (1), Normal (2), Intermedio (3) y Difícil (4). Las
descripciones nombran lo que hay en Normal, Intermedio y Difícil; Básico toma los casos más directos de Normal, con
números chicos y pocos pasos. Los ejemplos (de Básico y de Difícil) se identifican como `tipo/dificultad/semilla`;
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
> $$A = \{x \in \mathbb{N} \mid x \text{ es múltiplo de } 6,\ x \le 23\}$$

Respuesta: $A = \{6, 12, 18\}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `s-ext/4/7`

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
> $$B = \{1, 2, 3, 4, 5, 6, 7\}$$

Respuesta: $B = \{x \in \mathbb{N} \mid x < 8\}$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `s-comp/4/7`

> ¿Qué descripción por comprensión corresponde al conjunto $B$?
>
> $$B = \{-4, -3, -2, -1, 0, 1\}$$

Respuesta: $B = \{x \in \mathbb{Z} \mid x^{2} + 3x - 4 \le 0\}$ · 7 pasos de solución · 2 pistas

### Igualdad e inclusión (`s-rel`)

Comparar conjuntos dados por extensión y por comprensión.

**Ejemplo, nivel Básico** — `s-rel/1/7`

> - $A = \{x \in \mathbb{Z} \mid -3 < x < 0\}$
> - $B = \{-2, -1\}$
>
> ¿Qué relación hay entre $A$ y $B$? ($\subsetneq$ indica inclusión estricta.)

Respuesta: $A = B$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `s-rel/4/7`

> - $A = \{x \in \mathbb{Z} \mid x^{2} - 8x + 12 \le 0\}$
> - $B = \{2, 3, 4, 5, 6\}$
>
> ¿Qué relación hay entre $A$ y $B$? ($\subsetneq$ indica inclusión estricta.)

Respuesta: $A = B$ · 6 pasos de solución · 2 pistas

### Operaciones con conjuntos (`s-ops`)

Unión, intersección, diferencia, complemento y diferencia simétrica.

**Ejemplo, nivel Básico** — `s-ops/1/7`

> - $U = \{1, 2, 3, 4, 5, 6, 7, 8, 9, 10\}$
> - $A = \{4, 5, 7\}$
> - $B = \{3, 6, 8\}$
>
> Calcula:
>
> $$A^{c} \cap B$$

Respuesta: $\{3, 6, 8\}$ · 3 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `s-ops/4/7`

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

**Ejemplo, nivel Difícil** — `s-simp/4/7`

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

**Ejemplo, nivel Difícil** — `s-ident/4/7`

> ¿La siguiente identidad es válida para cualesquiera conjuntos?
>
> $$\left(A \cup B\right)^{c} = A^{c} \cap B^{c}$$

Respuesta: $\text{Verdadera}$ · 3 pasos de solución · 2 pistas

### Leer un diagrama de Venn (`s-vread`)

Escribe la expresión de conjuntos que representa la región sombreada.

**Ejemplo, nivel Básico** — `s-vread/1/7`

> Escriba una expresión de conjuntos que represente la región sombreada del diagrama.

Respuesta: $A \cap B$ · 2 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `s-vread/4/7`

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

**Ejemplo, nivel Difícil** — `s-vshade/4/7`

> Sombree en el diagrama todas las regiones que forman el conjunto:
>
> $$\left(B \cup C\right) \setminus \left(A \cap B \cap C\right)$$

Respuesta: $A \cap B \cap C^{c}, A \cap B^{c} \cap C, A^{c} \cap B \cap C, A^{c} \cap B \cap C^{c}, A^{c} \cap B^{c} \cap C$ · 2 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Las regiones del diagrama que forman el conjunto, separadas por comas. Cada región se escribe con un código de 2 cifras, una por conjunto en el orden A, B (1 dentro, 0 fuera; p. ej. 10 = solo en A), o como intersección de todos los conjuntos o sus complementos (p. ej. A ∩ B'). Cada elemento debe ser una sola región. Ejemplos: `10, 01`, `A ∩ B', A' ∩ B`, `11`.

### Contar con un diagrama de Venn (`s-vcount`)

Completa las regiones desconocidas a partir de los totales y cuenta los elementos de una expresión.

**Ejemplo, nivel Básico** — `s-vcount/1/7`

> El diagrama indica el número de elementos de cada región. ¿Cuántos elementos tiene $A \,\triangle\, B$?

Respuesta: $17$ · 1 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `s-vcount/4/7`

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

> - Estudiantes encuestados: $35$
> - Estudian Inglés: $29$
> - Estudian Francés: $8$
> - Estudian Inglés y Francés: $4$
>
> ¿Cuántos no estudian **ninguna** de las dos?

Respuesta: $2$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `s-card/4/7`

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

**Ejemplo, nivel Difícil** — `s-cart/4/7`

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

**Ejemplo, nivel Difícil** — `r-props/4/7`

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

**Ejemplo, nivel Difícil** — `r-close/4/7`

> La relación $R$ en $A = \{1, 2, 3, 4, 5\}$ está dada por sus pares. ¿Qué pares hay que agregar, como mínimo, para que sea una relación de equivalencia? Escriba el conjunto de los pares que faltan.
>
> $$R = \{(3, 2),\ (4, 4),\ (4, 5)\}$$

Respuesta: $\{(1, 1), (2, 2), (2, 3), (3, 3), (5, 4), (5, 5)\}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b). Ejemplos: `{1, 4, 7}`, `\{1, 4, 7\}`, `∅`, `{}`, `{(1,a), (2,b)}`, `{∅, {1}}`.

### Clases de equivalencia y cociente (`r-classes`)

Clase de equivalencia de un elemento y conjunto cociente, con relaciones dadas por un grafo, una matriz o una regla.

**Ejemplo, nivel Básico** — `r-classes/1/7`

> La relación de equivalencia $R$ en $A = \{1, 2, 3, 4\}$ está dada por el grafo. Escriba la clase de equivalencia $[3]$.

Respuesta: $\{1, 3, 4\}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `r-classes/4/7`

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
| `f-gread` | Dominio y rango en la gráfica | Varios resultados, por partes |
| `f-gvals` | Valores y signo en la gráfica | Varios resultados, por partes |
| `f-vline` | ¿Es función? Prueba de la recta vertical | Opción múltiple; varios resultados, por partes |

### Dominio, codominio y rango (`f-range`)

Dominio, codominio y rango de funciones dadas por diagramas sagitales, tablas, pares ordenados o fórmulas reales.

**Ejemplo, nivel Básico** — `f-range/1/7`

> La función $h\colon A\to B$ está dada por el diagrama sagital. Escriba su **rango** (conjunto imagen).

Respuesta: $\{p, r\}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `f-range/4/7`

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

> Para la función $h\colon A\to B$ del diagrama: calcule la **preimagen** $h^{-1}(T)$ del conjunto $T = \{q\}$. (Escriba $\varnothing$ si es vacía.)

Respuesta: $\varnothing$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `f-img/4/7`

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

**Ejemplo, nivel Difícil** — `f-class/4/7`

> ¿Cómo se clasifica la función $f$?
>
> $$f\colon (0,\ \infty) \to (-\infty,\ -1),\quad f(x) = \frac{-x-2}{x}$$

Respuesta: $\text{Biyectiva (inyectiva y sobreyectiva)}$ · 6 pasos de solución · 2 pistas

### Dominio y rango en la gráfica (`f-gread`)

Leer el dominio y el rango de una función en su gráfica: segmentos y arcos de parábola con puntos rellenos o huecos; en Normal, dos tramos con saltos o puntos aislados; en Intermedio, semirrectas y parábolas que siguen indefinidamente y huecos; en Difícil, ramas de hipérbola con sus asíntotas.

**Ejemplo, nivel Básico** — `f-gread/1/7`

> La figura es la gráfica de una función $f$. Un punto relleno pertenece a la gráfica y uno hueco no; una flecha indica que la gráfica sigue indefinidamente en esa dirección. Escriba su **dominio** y su **rango** con intervalos.

Respuesta: $\begin{aligned}&\text{Dominio: } {(-1,\ 2)} \\ &\text{Rango: } {(-2,\ 1)}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `f-gread/4/7`

> La figura es la gráfica de una función $f$. Un punto relleno pertenece a la gráfica y uno hueco no; una flecha indica que la gráfica sigue indefinidamente en esa dirección. Las rectas punteadas son asíntotas (no forman parte de la gráfica). Escriba su **dominio** y su **rango** con intervalos.

Respuesta: $\begin{aligned}&\text{Dominio: } {[-4,\ \infty)} \\ &\text{Rango: } {[-3,\ \infty)}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `dom`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.
- `ran`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.

### Valores y signo en la gráfica (`f-gvals`)

Leer en la gráfica de una función sus valores (el punto relleno, no el hueco, en un salto) y sus ceros; en Normal, las soluciones de f(x) = k con una recta horizontal; en Intermedio, dónde es positiva o negativa; en Difícil, dónde crece, el conjunto {x : f(x) ≥ k} y la composición f(f(a)).

**Ejemplo, nivel Básico** — `f-gvals/1/7`

> La figura es la gráfica de una función $f$. Un punto relleno pertenece a la gráfica y uno hueco no; una flecha indica que la gráfica sigue indefinidamente en esa dirección. Responda leyendo la gráfica.

Respuesta: $\begin{aligned}&\text{Valor en x = 1: } {2} \\ &\text{Valor en x = 4: } {5} \\ &\text{Ceros: } {-1}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `f-gvals/4/7`

> La figura es la gráfica de una función $f$. Un punto relleno pertenece a la gráfica y uno hueco no; una flecha indica que la gráfica sigue indefinidamente en esa dirección. Responda leyendo la gráfica.

Respuesta: $\begin{aligned}&\text{Crecimiento: } {(-\infty,\ -5) \cup (-3,\ \infty)} \\ &\text{Desigualdad: } {(-\infty,\ -1]} \\ &\text{f(f(-4)): } {3}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `fa`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `fb`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `zeros`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.

### ¿Es función? Prueba de la recta vertical (`f-vline`)

Decidir con la prueba de la recta vertical si una gráfica es la de una función (circunferencias, parábolas acostadas, segmentos verticales y funciones por tramos); desde Normal, los valores de x donde falla; en Intermedio, tramos encimados y saltos con los dos extremos rellenos; en Difícil, también la prueba de la recta horizontal (inyectividad).

**Ejemplo, nivel Básico** — `f-vline/1/7`

> La figura es la gráfica de una relación entre $x$ y $y$. Un punto relleno pertenece a la gráfica y uno hueco no; una flecha indica que la gráfica sigue indefinidamente en esa dirección. Decida si es la gráfica de una función.

Respuesta: $\text{Sí es función}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `f-vline/4/7`

> La figura es la gráfica de una relación entre $x$ y $y$. Un punto relleno pertenece a la gráfica y uno hueco no; una flecha indica que la gráfica sigue indefinidamente en esa dirección. Decida si es la gráfica de una función y, si lo es, si es inyectiva.

Respuesta: $\begin{aligned}&\text{Función: } {\text{Sí es función}} \\ &\text{Recta vertical: } {\varnothing} \\ &\text{Inyectividad: } {\text{Sí es inyectiva}} \\ &\text{Recta horizontal: } {\varnothing}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta (varios resultados, por partes):

- `fn`: Una de las opciones: "si" (Sí es función); "no" (No es función). También se acepta el texto de la opción. Ejemplos: `si`, `no`.
- `bad`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.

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
| `ph-means` | Medios armónicos y problemas | Número exacto; lista ordenada de números |
| `ph-sum` | Sumas telescópicas | Número exacto; expresión en n (potencias o fracciones) |

### Término general (`pa-term`)

Términos, posiciones y la fórmula a_n = a_1 + (n − 1)d de una progresión aritmética.

**Ejemplo, nivel Básico** — `pa-term/1/7`

> Halla el término $a_{27}$ de la progresión aritmética $0,\ -9,\ -18,\ -27,\ \dots$

Respuesta: $-234$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pa-term/4/7`

> En una progresión aritmética, $a_{3} = 0$ y $a_{7} = 18$. Halla su término general $a_n$.

Respuesta: $a_n = \frac{9}{2}n - \frac{27}{2}$ · 4 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Suma de términos (`pa-sum`)

Suma de los n primeros términos, sumas con puntos suspensivos, múltiplos en un intervalo y número de términos.

**Ejemplo, nivel Básico** — `pa-sum/1/7`

> Calcula la suma de los $19$ primeros términos de la progresión aritmética $0,\ -8,\ -16,\ -24,\ \dots$

Respuesta: $S_{19} = -1368$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pa-sum/4/7`

> ¿Cuántos términos de la progresión aritmética $1,\ 7,\ 13,\ 19,\ \dots$ hay que sumar, empezando por el primero, para obtener $1541$?

Respuesta: $n = 23$ · 6 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (expresión polinómica):

- `main`: Una expresión polinómica en la variable n con coeficientes exactos (enteros o fracciones). Se acepta cualquier forma equivalente, desarrollada o no, y opcionalmente precedida de «S_n =». Ejemplos: `4n - 1`, `(n + 5)/2`, `3(n - 1) + 7`, `S_n = 4n - 1`.

### Medios e incógnitas (`pa-means`)

Interpolar medios aritméticos, hallar x para que tres expresiones estén en progresión y términos con suma y producto dados.

**Ejemplo, nivel Básico** — `pa-means/1/7`

> Interpola 2 medios aritméticos entre $1$ y $-5$, es decir, 2 números que, colocados entre ambos, formen con ellos una progresión aritmética. Escríbelos en orden.

Respuesta: $-1,\ -3$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pa-means/4/7`

> Halla $x$ para que los números $5x - 8$, $x + 4$ y $-2x - 2$ estén, en este orden, en progresión aritmética.

Respuesta: $x = 18$ · 4 pasos de solución · 2 pistas

Campos de respuesta (lista ordenada de números):

- `main`: 3 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Término general (geométrica) (`pg-term`)

Términos y la fórmula a_n = a_1·r^(n−1) de una progresión geométrica, términos a partir de otros dos, incógnitas y cotas con logaritmos.

**Ejemplo, nivel Básico** — `pg-term/1/7`

> Halla el término $a_{7}$ de la progresión geométrica $3,\ 6,\ 12,\ 24,\ \dots$

Respuesta: $192$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pg-term/4/7`

> Halla todos los valores de $x$ para los que $x - 2$, $x$ y $-x - 3$ son, en este orden, tres términos consecutivos de una progresión geométrica. Escríbelos de menor a mayor.

Respuesta: $-2,\ \frac{3}{2}$ · 5 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Suma de términos (geométrica) (`pg-sum`)

La suma S_n de una progresión geométrica: con datos, su fórmula en n, el número de términos, a_1 y r a partir de dos sumas y cotas.

**Ejemplo, nivel Básico** — `pg-sum/1/7`

> Calcula la suma:
>
> $$-1 - 3 - 9 + \cdots - 243$$

Respuesta: $-364$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pg-sum/4/7`

> En una progresión geométrica, $S_3 = 28$ y $S_6 = 252$. Halla los cuatro primeros términos, en orden.

Respuesta: $4,\ 8,\ 16,\ 32$ · 4 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 4 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Medios y problemas (geométrica) (`pg-means`)

Interpolar medios geométricos, interés compuesto y depreciación, tres números con producto y suma dados y problemas mixtos con progresiones aritméticas.

**Ejemplo, nivel Básico** — `pg-means/1/7`

> Se invierten $4000$ pesos a un interés compuesto del $10\,\%$ anual (los intereses se suman al capital al final de cada año). ¿Cuánto dinero hay al cabo de 3 años? Da el valor exacto.

Respuesta: $5324$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pg-means/4/7`

> Tres números están en progresión geométrica. Su producto es $512$ y su suma es $28$. Halla los tres números y escríbelos de menor a mayor.

Respuesta: $4,\ 8,\ 16$ · 4 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 2 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Suma infinita (`pg-infinite`)

Suma de infinitos términos de una progresión geométrica con |r| < 1, decimales periódicos, series con Σ y problemas de aplicación.

**Ejemplo, nivel Básico** — `pg-infinite/1/7`

> Calcula la suma de todos los términos (infinitos) de la progresión geométrica $-875,\ -350,\ -140,\ -56,\ \dots$

Respuesta: $-\frac{4375}{3}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pg-infinite/4/7`

> Se deja caer una pelota desde $72$ m de altura. Tras cada bote sube hasta $\frac{1}{2}$ de la altura desde la que cayó. Suponiendo que rebota indefinidamente, ¿qué distancia total (en metros) recorre?

Respuesta: $216$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 3 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Término general (armónica) (`ph-term`)

Progresiones armónicas a través de los recíprocos: términos, posiciones, la fórmula del término general, términos a partir de otros dos, incógnitas y cotas.

**Ejemplo, nivel Básico** — `ph-term/1/7`

> Halla el término $a_{30}$ de la progresión armónica $3,\ 2,\ \frac{3}{2},\ \frac{6}{5},\ \dots$

Respuesta: $\frac{6}{31}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ph-term/4/7`

> Halla todos los valores de $x$ para los que $x + 3$, $x + 5$ y $3x + 9$ son, en este orden, tres términos consecutivos de una progresión armónica. Escríbelos de menor a mayor.

Respuesta: $1$ · 5 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Medios armónicos y problemas (`ph-means`)

Media armónica, interpolar medios armónicos, la relación entre las medias aritmética, geométrica y armónica, velocidad media y cadenas de progresiones.

**Ejemplo, nivel Básico** — `ph-means/1/7`

> Calcula la media armónica de $\frac{9}{5}$ y $1$, es decir, el número $H$ tal que $\frac{9}{5}$, $H$, $1$ están en progresión armónica.

Respuesta: $\frac{9}{7}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ph-means/4/7`

> Un ciclista va de un pueblo a otro a $120$ km/h y regresa por el mismo camino a $35$ km/h. ¿Cuál es su velocidad media en el viaje de ida y vuelta, en km/h?

Respuesta: $\frac{1680}{31}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 2 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Sumas telescópicas (`ph-sum`)

Sumas de inversos de productos de términos consecutivos de una progresión aritmética (productos de términos de una progresión armónica): valor, fórmula en n, suma infinita y cotas.

**Ejemplo, nivel Básico** — `ph-sum/1/7`

> Calcula la suma exacta:
>
> $$\sum_{k=1}^{99} \frac{1}{(5k - 4)(5k + 1)}$$

Respuesta: $\frac{99}{496}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ph-sum/4/7`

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

**Ejemplo, nivel Difícil** — `bn-coef/4/7`

> Halla todos los enteros $k \ge 0$ que cumplen $\binom{19}{k + 4} = \binom{19}{2k}$. Escríbelos de menor a mayor.

Respuesta: $4,\ 5$ · 4 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 2 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Término general (`bn-term`)

Coeficiente de un término o de una potencia de x en el desarrollo de un binomio, término independiente, términos centrales, potencias que no aparecen, productos de binomios y el mayor coeficiente.

**Ejemplo, nivel Básico** — `bn-term/1/7`

> Halla el coeficiente del tercer término ($T_{3}$) del desarrollo de $\left(1 + 2x\right)^{5}$, ordenado como está escrito el binomio.

Respuesta: $40$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bn-term/4/7`

> Halla el coeficiente de $x^{-14}$ en el desarrollo de $\left(2x + \frac{2}{x^{3}}\right)^{10}$. Si ningún término tiene $x^{-14}$, responde $0$.

Respuesta: $215040$ · 5 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (lista ordenada de números):

- `main`: 2 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

### Desarrollo del binomio (`bn-expand`)

Desarrollos completos de un binomio, filas del triángulo de Pascal, sumas y diferencias de binomios, potencias numéricas exactas y potencias con radicales.

**Ejemplo, nivel Básico** — `bn-expand/1/7`

> Escribe, en orden, los coeficientes del desarrollo de $\left(x + 4\right)^{4}$ según las potencias decrecientes de $x$, desde $x^{4}$ hasta el término independiente.

Respuesta: $1,\ 16,\ 96,\ 256,\ 256$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bn-expand/4/7`

> Escribe $\left(3 + 2\sqrt{2}\right)^{5}$ en la forma $A + B\sqrt{2}$ con $A$ y $B$ enteros. Responde $A$ y $B$, en este orden.

Respuesta: $3363,\ 2378$ · 3 pasos de solución · 2 pistas

Campos de respuesta (expresión polinómica):

- `main`: El polinomio desarrollado en la variable x: una suma de términos con coeficientes exactos (enteros o fracciones), en cualquier orden y sin paréntesis que contengan x (p. ej. 8x^3 - 12x^2 + 6x - 1). Ejemplos: `4x - 1`, `(x + 5)/2`, `3(x - 1) + 7`, `a_x = 4x - 1`.

Campos de respuesta (lista ordenada de números):

- `main`: 7 números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto. Ejemplos: `5, 9, 13`, `1/2, 1, 3/2`, `5; 9; 13`.

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Problemas con el binomio (`bn-problems`)

Suma de coeficientes, restos de potencias grandes y últimas cifras, n y a a partir de coeficientes, coeficientes en progresión aritmética y problemas en dos pasos.

**Ejemplo, nivel Básico** — `bn-problems/1/7`

> Halla el resto de dividir $13^{12}$ entre $3$.

Respuesta: $1$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bn-problems/4/7`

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

> - Es decir: $3 + 4 + 5 + \cdots + \left(n + 2\right) = \frac{n\left(n + 5\right)}{2}$.
>
> Demuestra por inducción que, para todo entero $n \ge 1$, se cumple la fórmula:
>
> $$\sum_{i=1}^{n} \left(i + 2\right) = \frac{n\left(n + 5\right)}{2}$$

Respuesta: $\begin{aligned}&\text{Caso base: } 3 \\ &\text{Paso inductivo: } \frac{\left(k + 1\right)\left(k + 6\right)}{2}\end{aligned}$ · 7 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `in-sum/4/7`

> - Es decir: $6 + 24 + 60 + \cdots + n\left(n + 1\right)\left(n + 2\right) = \frac{n\left(n + 1\right)\left(n + 2\right)\left(n + 3\right)}{4}$.
>
> Demuestra por inducción que, para todo entero $n \ge 1$, se cumple la fórmula:
>
> $$\sum_{i=1}^{n} i\left(i + 1\right)\left(i + 2\right) = \frac{n\left(n + 1\right)\left(n + 2\right)\left(n + 3\right)}{4}$$

Respuesta: $\begin{aligned}&\text{Caso base: } 6 \\ &\text{Paso inductivo: } \frac{\left(k + 1\right)\left(k + 2\right)\left(k + 3\right)\left(k + 4\right)}{4}\end{aligned}$ · 7 pasos de solución · 2 pistas

Campos de respuesta:

- `base`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `hyp`: Una de las opciones: "a" (Se supone que el enunciado es verdadero solo para $k = 1$.); "b" (Se supone que $\sum_{i=1}^{k+1} \left(i + 4\right) = \frac{\left(k + 1\right)\left(k + 10\right)}{2}$.); "c" (Para un entero $k \ge 1$ fijo, se supone que el enunciado es verdadero en $n = k$: $\sum_{i=1}^{k} \left(i + 4\right) = \frac{k\left(k + 9\right)}{2}$.); "d" (Se supone que $\sum_{i=1}^{k} \left(i + 4\right) = \frac{k\left(k + 9\right)}{2}$ para **todo** entero $k \ge 1$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `step`: Una expresión en la variable k con números exactos, productos, fracciones y potencias cuyo exponente puede depender de k (p. ej. k(k+1)(2k+1)/6). Se acepta cualquier forma equivalente, factorizada o desarrollada. Se compara por sus valores exactos para k = 1, …, 10, 15 y 20. Ejemplos: `k(k+1)/2`, `(k+1)^2`, `k^2 + 3k + 2`.
- `concl`: Una de las opciones: "a" (Basta haber comprobado $P(1)$, $P(2)$ y $P(3)$: si se cumple en varios casos, se cumple siempre.); "b" (Como $P(1)$ es verdadera y $P(k) \Rightarrow P(k+1)$ para todo $k \ge 1$, por el principio de inducción $P(n)$ es verdadera para todo entero $n \ge 1$.); "c" (Basta probar $P(k) \Rightarrow P(k+1)$; el caso base no hace falta.); "d" ($P(n)$ es verdadera solo para $n \ge 2$, porque el paso inductivo empieza en $k+1$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Divisibilidad (`in-div`)

Demostrar por inducción que una expresión con potencias o polinomios en n es divisible entre un entero, escribiendo g(k+1) como múltiplo de la hipótesis más un múltiplo del divisor.

**Ejemplo, nivel Básico** — `in-div/1/7`

> Demuestra por inducción que $13^{n} - 1$ es divisible entre $3$ para todo entero $n \ge 1$.
>
> $$3 \mid 13^{n} - 1$$

Respuesta: $\begin{aligned}&\text{Caso base: } 12 \\ &\text{Paso inductivo: } 4\end{aligned}$ · 7 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `in-div/4/7`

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
> $$2^{n} > 7n$$

Respuesta: $\begin{aligned}&\text{Caso base: } 6 \\ &\text{Paso inductivo: } 7k - 7\end{aligned}$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `in-ineq/4/7`

> Determina desde qué entero se cumple la desigualdad y demuéstrala por inducción:
>
> $$2^{n} > 2n^{3} + 2$$

Respuesta: $\begin{aligned}&\text{Caso base: } 12 \\ &\text{Paso inductivo: } 2k^{3} - 6k^{2} - 6k\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `base`: Un número entero. Ejemplos: `42`.
- `hyp`: Una de las opciones: "a" (Se supone que el enunciado es verdadero solo para $k = 5$.); "b" (Se supone que $2^{k+1} > 5(k+1)$.); "c" (Para un entero $k \ge 5$ fijo, se supone que el enunciado es verdadero en $n = k$: $2^{k} > 5k$.); "d" (Se supone que $2^{k} > 5k$ para **todo** entero $k \ge 5$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `step`: Una expresión polinómica en la variable k con coeficientes exactos (enteros o fracciones). Se acepta cualquier forma equivalente, desarrollada o no, y opcionalmente precedida de «f(k) =». Ejemplos: `4k - 1`, `(k + 5)/2`, `3(k - 1) + 7`, `a_k = 4k - 1`.
- `concl`: Una de las opciones: "a" (Basta haber comprobado $P(5)$, $P(6)$ y $P(7)$: si se cumple en varios casos, se cumple siempre.); "b" (Como $P(5)$ es verdadera y $P(k) \Rightarrow P(k+1)$ para todo $k \ge 5$, por el principio de inducción $P(n)$ es verdadera para todo entero $n \ge 5$.); "c" (Basta probar $P(k) \Rightarrow P(k+1)$; el caso base no hace falta.); "d" (Como el paso inductivo vale, $P(n)$ es verdadera para todo entero $n \ge 1$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Sucesiones recurrentes (`in-rec`)

Demostrar por inducción la fórmula cerrada de una sucesión definida por recurrencia: de primer orden (aₙ₊₁ = p·aₙ + q(n)) y de segundo orden, con inducción fuerte.

**Ejemplo, nivel Básico** — `in-rec/1/7`

> La sucesión $(a_n)$ está definida por $a_{1} = 2$ y $a_{n+1} = 2a_{n} - 1$ para $n \ge 1$. Demuestra por inducción que, para todo $n \ge 1$:
>
> $$a_{n} = 2^{n-1} + 1$$

Respuesta: $\begin{aligned}&\text{Caso base: } 2 \\ &\text{Paso inductivo: } 2^{k} + 1\end{aligned}$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `in-rec/4/7`

> La sucesión $(a_n)$ está definida por $a_{1} = 6,\ a_{2} = 20$ y $a_{n+1} = 6a_{n} - 8a_{n-1}$ para $n \ge 2$. Demuestra por inducción que, para todo $n \ge 1$:
>
> $$a_{n} = 4^{n} + 2^{n}$$

Respuesta: $\begin{aligned}&\text{Caso base: } 20 \\ &\text{Paso inductivo: } 4^{k+1} + 2^{k+1}\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `base`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `hyp`: Una de las opciones: "a" (Se supone que $a_{k} = -2^{k-1} + 5$ para **todo** entero $k \ge 1$.); "b" (Para un entero $k \ge 1$ fijo, se supone que el enunciado es verdadero en $n = k$: $a_{k} = -2^{k-1} + 5$.); "c" (Se supone que el enunciado es verdadero solo para $k = 1$.); "d" (Se supone que $a_{k+1} = -2^{k} + 5$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `step`: Una expresión en la variable k con números exactos, productos, fracciones y potencias cuyo exponente puede depender de k (p. ej. (k-1)*2^(k+1) + 2). Se acepta cualquier forma equivalente, factorizada o desarrollada. Se compara por sus valores exactos para k = 1, …, 10, 15 y 20. Ejemplos: `3*2^k - 1`, `(k-1)*2^(k+1) + 2`, `7*7^k - 1`.
- `concl`: Una de las opciones: "a" (Basta probar $P(k) \Rightarrow P(k+1)$; el caso base no hace falta.); "b" (Como $P(1)$ es verdadera y $P(k) \Rightarrow P(k+1)$ para todo $k \ge 1$, por el principio de inducción $P(n)$ es verdadera para todo entero $n \ge 1$.); "c" (Basta haber comprobado $P(1)$, $P(2)$ y $P(3)$: si se cumple en varios casos, se cumple siempre.); "d" ($P(n)$ es verdadera solo para $n \ge 2$, porque el paso inductivo empieza en $k+1$.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

## Números complejos

Notación del tema: [glosario](glosario.md#números-complejos).

| Id | Tipo | Respuesta |
|---|---|---|
| `c-ops` | Operaciones en forma binómica | Número complejo |
| `c-plane` | Ubica en el plano complejo | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |
| `c-div` | División de complejos | Número complejo |
| `c-powi` | Potencias de i | Número complejo |
| `c-polar` | Forma polar y exponencial | Módulo y argumento; número complejo |
| `c-polarg` | Ubica en forma polar | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |
| `c-moivre` | Potencias (De Moivre) | Número complejo |
| `c-roots` | Raíces n-ésimas | Módulo común y lista de argumentos |
| `c-rootsg` | Dibuja las raíces n-ésimas | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |
| `c-eq` | Ecuaciones en ℂ | Lista de números complejos; número complejo |

### Operaciones en forma binómica (`c-ops`)

Suma, resta, producto, conjugado y potencias pequeñas.

**Ejemplo, nivel Básico** — `c-ops/1/7`

> Calcula y expresa el resultado en forma binómica $a+bi$:
>
> $$5i + i$$

Respuesta: $6i$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `c-ops/4/7`

> Calcula y expresa el resultado en forma binómica $a+bi$:
>
> $$\left(-3 + 3i\right)^{3}$$

Respuesta: $54 + 54i$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado). Ejemplos: `3 - 2i`, `3/5 + 4/5 i`, `\frac{3}{5}+\frac{4}{5}i`, `sqrt(3) + i`, `-1 + √3 i`.

### Ubica en el plano complejo (`c-plane`)

Colocar complejos en el plano de Argand: z, su conjugado y su opuesto; la suma (regla del paralelogramo), la resta y el producto por i (un giro de 90°); productos y cuadrados; y la solución de una ecuación con z y su conjugado.

**Ejemplo, nivel Básico** — `c-plane/1/7`

> Ubica en el plano complejo $z = -5 + i$ (punto $A$), su conjugado $\bar{z}$ (punto $B$) y su opuesto $-z$ (punto $C$).

Respuesta: $\begin{gathered} z = -5 + i \\ \bar{z} = -5 - i \\ -z = 5 - i \end{gathered}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `c-plane/4/7`

> Resuelve la ecuación y ubica su solución $z$ (punto $A$) y $z^{2}$ (punto $B$) en el plano complejo.
>
> $$2z - \bar{z} = -1 - 6i$$

Respuesta: $\begin{gathered} z = -1 - 2i \\ z^{2} = -3 + 4i \end{gathered}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos A, B, C en la sintaxis de la graficadora, separadas con punto y coma: «A = (0, 2); B = (1, -1); C = (2, 2)». Se admiten fracciones (1/2) y decimales con punto. A: z. B: el conjugado z̄. C: el opuesto −z. La ventana es x ∈ [-6, 6], y ∈ [-6, 6]. Ejemplos: `A = (0, 2); B = (1, -1); C = (2, 2)`.

### División de complejos (`c-div`)

Cocientes usando el conjugado del denominador.

**Ejemplo, nivel Básico** — `c-div/1/7`

> Calcula y expresa el resultado en forma binómica $a+bi$:
>
> $$\dfrac{-3 + 3i}{3i}$$

Respuesta: $1 + i$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `c-div/4/7`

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
> $$i^{21}$$

Respuesta: $i$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `c-powi/4/7`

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
> $$z = 4$$

Respuesta: $r = 4,\quad \theta = 0 \;(+2k\pi)$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `c-polar/4/7`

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

### Ubica en forma polar (`c-polarg`)

Colocar complejos dados en forma polar o exponencial (distancia al origen y ángulo) y, con la cuadrícula polar, productos y cocientes (se multiplican los módulos y se suman los argumentos), potencias por De Moivre y expresiones con varias potencias.

**Ejemplo, nivel Básico** — `c-polarg/1/7`

> Ubica $z_1$ (punto $A$), $z_2$ (punto $B$) y el conjugado $\bar{z}_1$ (punto $C$) en el plano complejo. La cuadrícula es polar: circunferencias de radio 1, 2, 3… y rayos cada 15°.
>
> $$\begin{gathered} z_{1} = \left(\cos \frac{11\pi}{6} + i\sin \frac{11\pi}{6}\right) \\ z_{2} = e^{\pi i} \end{gathered}$$

Respuesta: $\begin{gathered} z_{1}:\ r = 1,\ \theta = 330^{\circ} \\ z_{2}:\ r = 1,\ \theta = 180^{\circ} \\ \bar{z}_{1}:\ r = 1,\ \theta = 30^{\circ} \end{gathered}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `c-polarg/4/7`

> Sin desarrollar las potencias, ubica $w$ (punto $A$) y su conjugado $\bar{w}$ (punto $B$) en la cuadrícula polar.
>
> $$w = \dfrac{\left(-\sqrt{3} + i\right)^{4}\left(\frac{\sqrt{2}}{2} + \frac{\sqrt{2}}{2}i\right)^{2}}{\left(\sqrt{3} - i\right)^{3}}$$

Respuesta: $\begin{gathered} w:\ r = 2,\ \theta = 60^{\circ} \\ \bar{w}:\ r = 2,\ \theta = 300^{\circ} \end{gathered}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos A, B, C en la sintaxis de la graficadora, separadas con punto y coma: «A = (1; 0°); B = (2; 45°); C = (3; 90°)». Se admiten fracciones (1/2) y decimales con punto; en polares, (r; θ°) con el ángulo en grados o (r; θ) en radianes, como en GeoGebra. A: z₁. B: z₂. C: el conjugado de z₁. La ventana es x ∈ [-3.5, 3.5], y ∈ [-3.5, 3.5]. Ejemplos: `A = (1; 0°); B = (2; 45°); C = (3; 90°)`.

### Potencias (De Moivre) (`c-moivre`)

Potencias grandes vía forma polar.

**Ejemplo, nivel Básico** — `c-moivre/1/7`

> Calcula con el teorema de De Moivre y expresa el resultado en forma binómica $a+bi$:
>
> $$\left(1 + i\right)^{4}$$

Respuesta: $-4$ · 7 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `c-moivre/4/7`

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

**Ejemplo, nivel Difícil** — `c-roots/4/7`

> Encuentra las 4 raíces de la ecuación: indica su **módulo común** y sus **4 argumentos**.
>
> $$z^{4} = \frac{\sqrt{3}}{2} - \frac{1}{2}i$$

Respuesta: $r = 1,\quad \theta \in \left\{\frac{11\pi}{24},\ \frac{23\pi}{24},\ \frac{35\pi}{24},\ \frac{47\pi}{24}\right\}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `r`: El módulo común de todas las raíces (exacto). Ejemplos: `2`, `sqrt(2)`, `2sqrt(2)`.
- `t`: Los n argumentos separados por comas, en radianes o grados. Cada uno se compara módulo 2π; el orden no importa. Ejemplos: `pi/6, 5pi/6, 3pi/2`, `30°, 150°, 270°`.

### Dibuja las raíces n-ésimas (`c-rootsg`)

Dibujar las n raíces de un complejo en la cuadrícula polar: todas tienen el mismo módulo y están separadas por 360°/n, así que son los vértices de un polígono regular. Incluye las raíces de la unidad y ecuaciones que hay que despejar.

**Ejemplo, nivel Básico** — `c-rootsg/1/7`

> Dibuja en la cuadrícula polar las 2 raíces de la ecuación: coloca los puntos $Z_0, \ldots, Z_{1}$ (en cualquier orden). La cuadrícula tiene circunferencias de radio 1, 2, 3 y rayos cada 15°.
>
> $$z^{2} = -i$$

Respuesta: $\begin{gathered} |z_k| = 1 \\ \theta_k = 315^{\circ} + k\cdot 180^{\circ} \end{gathered}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `c-rootsg/4/7`

> Dibuja en la cuadrícula polar las 6 raíces de la ecuación: coloca los puntos $Z_0, \ldots, Z_{5}$ (en cualquier orden). La cuadrícula tiene circunferencias de radio 1, 2, 3 y rayos cada 15°.
>
> $$2i\,z^{6} = 128$$

Respuesta: $\begin{gathered} |z_k| = 2 \\ \theta_k = 345^{\circ} + k\cdot 60^{\circ} \end{gathered}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos Z_0, Z_1, Z_2 en la sintaxis de la graficadora, separadas con punto y coma: «Z_0 = (1; 0°); Z_1 = (2; 45°); Z_2 = (3; 90°)». Se admiten fracciones (1/2) y decimales con punto; en polares, (r; θ°) con el ángulo en grados o (r; θ) en radianes, como en GeoGebra. Z₀…Z₂: las 3 raíces, en cualquier orden. La ventana es x ∈ [-3.5, 3.5], y ∈ [-3.5, 3.5]. Ejemplos: `Z_0 = (1; 0°); Z_1 = (2; 45°); Z_2 = (3; 90°)`.

### Ecuaciones en ℂ (`c-eq`)

Lineales y cuadráticas con soluciones complejas.

**Ejemplo, nivel Básico** — `c-eq/1/7`

> Resuelve en $\mathbb{C}$:
>
> $$z^2  + 1 = 0$$

Respuesta: $z =  \pm i$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `c-eq/4/7`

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
> $$\left(x^{3} + 1\right) \div \left(x - 1\right)$$

Respuesta: $\begin{aligned}&\text{Cociente: } {x^{2} + x + 1} \\ &\text{Residuo: } {2}\end{aligned}$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `po-div/4/7`

> Divide y escribe el cociente y el residuo (el divisor no es mónico):
>
> $$\left(-4x^{4} - 10x^{3} - 2x^{2} - 5x + 1\right) \div \left(2x + 5\right)$$

Respuesta: $\begin{aligned}&\text{Cociente: } {-2x^{3} - x} \\ &\text{Residuo: } {1}\end{aligned}$ · 4 pasos de solución · 3 pistas

Campos de respuesta:

- `q`: El polinomio desarrollado en la variable x: una suma de términos con coeficientes exactos (enteros o fracciones), en cualquier orden y sin paréntesis que contengan x (p. ej. 8x^3 - 12x^2 + 6x - 1). Ejemplos: `4x - 1`, `(x + 5)/2`, `3(x - 1) + 7`, `a_x = 4x - 1`.
- `r`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Teoremas del residuo y del factor (`po-rem`)

Residuos sin dividir (también con exponentes grandes), parámetros para que un binomio sea factor o deje un residuo dado y residuos entre divisores de grado 2.

**Ejemplo, nivel Básico** — `po-rem/1/7`

> Sin efectuar la división, halla el residuo:
>
> $$\left(x^{7} - x^{6} + x^{4} - 6\right) \div \left(x + 2\right)$$

Respuesta: $-182$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `po-rem/4/7`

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
> $$P(x) = x^{3} - 3x^{2} - 6x + 8$$

Respuesta: $1,\ -2,\ 4$ · 7 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `po-roots/4/7`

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
> $$P(x) = x^{3} - 9x + 1$$

Respuesta: $\begin{aligned}&\text{Suma: } {0} \\ &\text{Productos dos a dos: } {-9} \\ &\text{Producto: } {-1}\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `po-vieta/4/7`

> Las tres raíces de $P(x)$ están en progresión aritmética. Halla $k$ y las raíces:
>
> $$P(x) = x^{3} - 12x^{2} + kx - 28$$

Respuesta: $\begin{aligned}&\text{Valor de k: } {39} \\ &\text{Raíces: } {1,\ 4,\ 7}\end{aligned}$ · 4 pasos de solución · 3 pistas

Campos de respuesta (varios resultados, por partes):

- `s1`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `s2`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `s3`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (expresión polinómica):

- `main`: El polinomio desarrollado en la variable x: una suma de términos con coeficientes exactos (enteros o fracciones), en cualquier orden y sin paréntesis que contengan x (p. ej. 8x^3 - 12x^2 + 6x - 1). Ejemplos: `4x - 1`, `(x + 5)/2`, `3(x - 1) + 7`, `a_x = 4x - 1`.

### Raíces complejas conjugadas (`po-fta`)

Teorema fundamental del álgebra: completar las raíces a partir de una raíz compleja, polinomio de menor grado con raíces dadas y coeficientes reales desconocidos.

**Ejemplo, nivel Básico** — `po-fta/1/7`

> Sabiendo que $i$ es raíz de $P(x)$, halla todas sus raíces:
>
> $$P(x) = x^{3} + 3x^{2} + x + 3$$

Respuesta: $i,\ -i,\ -3$ · 7 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `po-fta/4/7`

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
> $$f(x) = \dfrac{x - 1}{\sqrt{x}}$$

Respuesta: $\operatorname{Dom} f = (0,\ \infty)$ · 3 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `lim-dom/4/7`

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
> $$\lim_{x \to -5} \dfrac{x^{2} + 6x + 5}{x + 5}$$

Respuesta: $\lim_{x \to -5} \dfrac{x^{2} + 6x + 5}{x + 5} = -4$ · 5 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `lim-fact/4/7`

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
> $$\lim_{x \to 0} \dfrac{\sqrt{-x + 1} - 1}{x}$$

Respuesta: $\lim_{x \to 0} \dfrac{\sqrt{-x + 1} - 1}{x} = -\frac{1}{2}$ · 6 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `lim-rad/4/7`

> Calcula el límite racionalizando: multiplica por el conjugado de la expresión con raíces.
>
> $$\lim_{x \to -3} \dfrac{\sqrt{4x + 37} - 5}{\sqrt{2x + 15} - 3}$$

Respuesta: $\lim_{x \to -3} \dfrac{\sqrt{4x + 37} - 5}{\sqrt{2x + 15} - 3} = \frac{6}{5}$ · 7 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Derivada por definición (`lim-def`)

f'(a) como límite del cociente incremental: polinomios, funciones racionales y raíces cuadradas.

**Ejemplo, nivel Básico** — `lim-def/1/7`

> Calcula $f'(3)$ usando la **definición** de derivada (límite del cociente incremental).
>
> $$f(x) = 2x^{2} + x$$

Respuesta: $f'(3) = 13$ · 6 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `lim-def/4/7`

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
| `cg-deriv` | Esboza la derivada | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |

### Regla del producto con exponencial (`der-prod`)

f(x) = p(x)·eᵍ⁽ˣ⁾: regla del producto, regla de la cadena en la exponencial y factorización de la exponencial.

**Ejemplo, nivel Básico** — `der-prod/1/7`

> Deriva la función con la regla del producto. Factoriza la exponencial y simplifica.
>
> $$f(x) = x^{2}e^{-3x}$$

Respuesta: $f'(x) = -xe^{-3x}\left(3x - 2\right)$ · 6 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `der-prod/4/7`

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

**Ejemplo, nivel Difícil** — `der-coc/4/7`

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
> $$f(x) = \left(x^{2} + 9\right)^{4}$$

Respuesta: $f'(x) = 8x\left(x^{2} + 9\right)^{3}$ · 3 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `der-cad/4/7`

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

**Ejemplo, nivel Difícil** — `der-exp/4/7`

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
> $$f(x) = \ln\left(\frac{\sqrt{x^{2} + 1}}{\left(x - 5\right)^{2}}\right)$$

Respuesta: $\begin{aligned}&\text{Dominio: } {\mathbb{R}\setminus\{5\}} \\ &\text{Derivada: } {f'(x) = \frac{x}{x^{2} + 1} - \frac{2}{x - 5}}\end{aligned}$ · 9 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `der-log/4/7`

> Para la función dada: (a) determina su dominio; (b) calcula su derivada, usando las propiedades de los logaritmos antes de derivar.
>
> $$f(x) = \ln\left(\left(x^{2} + 3\right)^{3}\sqrt{\frac{x - 1}{x + 1}}\right)$$

Respuesta: $\begin{aligned}&\text{Dominio: } {(-\infty,\ -1) \cup (1,\ \infty)} \\ &\text{Derivada: } {f'(x) = \frac{6x}{x^{2} + 3} + \frac{1}{2\left(x - 1\right)} - \frac{1}{2\left(x + 1\right)}}\end{aligned}$ · 8 pasos de solución · 3 pistas

Campos de respuesta:

- `dom`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.
- `der`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =». Se compara por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `e^(3x)*(3x^2 + 2x)`, `(1 - ln(x))/x^2`, `2^(x^2-x)*ln(2)*(2x-1)`, `f'(x) = x/sqrt(x^2+1)`.

### Esboza la derivada (`cg-deriv`)

Esbozar la gráfica de f′ a partir de la de f: colocar la altura f′(x) en varias abscisas (la pendiente de la tangente), con polinomios de grado 2 a 4 y un producto que se deriva con la regla del producto.

**Ejemplo, nivel Básico** — `cg-deriv/1/7`

> Esboza la gráfica de la derivada de $f(x) = -\frac{1}{2}x^{2}$ (dibujada en gris): sube o baja cada punto $P_1, \ldots, P_5$ (en $x = -2, -1, 0, 1, 2$) hasta la altura $f'(x)$.

Respuesta: $\begin{gathered} f'(x) = -x \\ f'(-2) = 2,\quad f'(-1) = 1,\quad f'(0) = 0,\quad f'(1) = -1,\quad f'(2) = -2 \end{gathered}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cg-deriv/4/7`

> Esboza la gráfica de la derivada de $f(x) = -\frac{1}{2}\left(x - 2\right)\left(x + 1\right)^{2}$ (dibujada en gris): sube o baja cada punto $P_1, \ldots, P_5$ (en $x = -2, -1, 0, 1, 2$) hasta la altura $f'(x)$. La cuadrícula es de media unidad.

Respuesta: $\begin{gathered} f'(x) = -\frac{3}{2}x^{2} + \frac{3}{2} \\ f'(-2) = -\frac{9}{2},\quad f'(-1) = 0,\quad f'(0) = \frac{3}{2},\quad f'(1) = 0,\quad f'(2) = -\frac{9}{2} \end{gathered}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos P_1, P_2, P_3, P_4, P_5 en la sintaxis de la graficadora, separadas con punto y coma: «P_1 = (0, 2); P_2 = (1, -1); P_3 = (2, 2); P_4 = (3, -1); P_5 = (4, 2)». Se admiten fracciones (1/2) y decimales con punto. P₁…P₅: la gráfica de f′ en x = −2, −1, 0, 1, 2 (solo suben o bajan). La ventana es x ∈ [-5, 5], y ∈ [-7, 7]. Ejemplos: `P_1 = (0, 2); P_2 = (1, -1); P_3 = (2, 2); P_4 = (3, -1); P_5 = (4, 2)`.

## Aplicaciones de la derivada

Notación del tema: [glosario](glosario.md#aplicaciones-de-la-derivada).

| Id | Tipo | Respuesta |
|---|---|---|
| `app-tan` | Recta tangente y normal | Función de x (comparada en puntos del dominio); varios resultados, por partes |
| `app-crit` | Puntos críticos y concavidad | Varios resultados, por partes |
| `app-opt` | Optimización: tanque de peso mínimo | Varios resultados, por partes |
| `cg-tan` | Traza la recta tangente | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |
| `cg-ext` | Marca los extremos en la gráfica | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |
| `cg-sign` | Lee la gráfica de f′ | Varios resultados, por partes |

### Recta tangente y normal (`app-tan`)

Ecuación de la recta tangente (y, en el nivel difícil, la normal) a la gráfica de f en x = a, con polinomios, exponenciales, logaritmos, raíces y cocientes.

**Ejemplo, nivel Básico** — `app-tan/1/7`

> Halla la ecuación de la recta tangente a la gráfica de $f$ en $x = 0$. Escríbela en la forma $y = mx + b$.
>
> $$f(x) = x^{3} + 5x$$

Respuesta: $y = 5x$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `app-tan/4/7`

> Halla las ecuaciones de la recta tangente y de la recta normal a la gráfica de $f$ en $x = 1$, en la forma $y = mx + b$.
>
> $$f(x) = \left(-x + 3\right)e^{-x + 1}$$

Respuesta: $\begin{aligned}&\text{Recta tangente: } {y = -3x + 5} \\ &\text{Recta normal: } {y = \frac{1}{3}x + \frac{5}{3}}\end{aligned}$ · 6 pasos de solución · 2 pistas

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
> $$f(x) = x^{3} + 3x^{2}$$

Respuesta: $\begin{aligned}&\text{Puntos críticos: } {x = -2,\ x = 0} \\ &\text{Máximos locales: } {x = -2} \\ &\text{Mínimos locales: } {x = 0} \\ &\text{Crecimiento: } {(-\infty,\ -2) \cup (0,\ \infty)} \\ &\text{Puntos de inflexión: } {x = -1} \\ &\text{Concavidad: } {(-1,\ \infty)}\end{aligned}$ · 9 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `app-crit/4/7`

> Encuentra los puntos críticos de $f$ y clasifícalos (criterio de la primera derivada). Después estudia la concavidad y los puntos de inflexión. Da valores exactos.
>
> $$f(x) = -3x^{4} + 28x^{3} - 90x^{2} + 108x + 1$$

Respuesta: $\begin{aligned}&\text{Puntos críticos: } {x = 1,\ x = 3} \\ &\text{Máximos locales: } {x = 1} \\ &\text{Mínimos locales: } {\text{ninguno}} \\ &\text{Crecimiento: } {(-\infty,\ 1)} \\ &\text{Puntos de inflexión: } {x = \frac{5}{3},\ x = 3} \\ &\text{Concavidad: } {(\frac{5}{3},\ 3)}\end{aligned}$ · 10 pasos de solución · 3 pistas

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

> Se va a construir un tanque de acero **abierto** (sin tapa) de base rectangular, con el largo igual al doble del ancho, con un volumen de $288\ \text{ft}^{3}$. Todas las placas tienen el mismo espesor. ¿Qué dimensiones hacen que el tanque pese lo menos posible? Da valores exactos (con raíces si hace falta) y justifica que es un mínimo.

Respuesta: $\begin{aligned}&\text{Ancho de la base: } 6\ \text{ft} \\ &\text{Altura: } 4\ \text{ft} \\ &\text{Área mínima: } 216\ \text{ft}^{2}\end{aligned}$ · 8 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `app-opt/4/7`

> Un tanque de acero **abierto** de base cuadrada debe contener $750\ \text{ft}^{3}$. La placa de la base es más gruesa y pesa $2\ \text{lb/ft}^{2}$; las paredes pesan $3\ \text{lb/ft}^{2}$. ¿Qué dimensiones dan el tanque más ligero? Da valores exactos (con raíces si hace falta) y justifica que es un mínimo.

Respuesta: $\begin{aligned}&\text{Lado de la base: } 5\sqrt[3]{18}\ \text{ft} \\ &\text{Altura: } \frac{5\sqrt[3]{18}}{3}\ \text{ft} \\ &\text{Peso mínimo: } 450\sqrt[3]{12}\ \text{lb}\end{aligned}$ · 8 pasos de solución · 3 pistas

Campos de respuesta:

- `x`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.
- `h`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.
- `best`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.
- `why`: Una de las opciones: "a" (Se minimizó el volumen del tanque, porque un tanque más pequeño pesa menos.); "b" (Se maximizó el área para que las paredes soporten el peso del agua.); "c" (El peso es proporcional al volumen, que está fijo, así que no influye en el resultado.); "d" (Las placas tienen el mismo espesor, así que el peso es proporcional al área de acero: minimizar el peso equivale a minimizar el área.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Traza la recta tangente (`cg-tan`)

Trazar la recta tangente (o la normal) a la gráfica de una función en un punto: se calcula la pendiente con la derivada y se colocan dos puntos de la recta. Polinomios, raíz cuadrada y k/x.

**Ejemplo, nivel Básico** — `cg-tan/1/7`

> Traza la recta tangente a la gráfica de $f(x) = -x^{2}$ en el punto $T$ de abscisa $x = -1$: coloca $P$ y $Q$ en dos puntos de la recta.

Respuesta: $y = 2x + 1$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cg-tan/4/7`

> Traza la recta normal a la gráfica de $f(x) = -x^{2} + 3x - 3$ en el punto $T$ de abscisa $x = 0$: coloca $P$ y $Q$ en dos puntos de la recta.

Respuesta: $y = -\frac{1}{3}x - 3$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos P, Q en la sintaxis de la graficadora, separadas con punto y coma: «P = (0, 2); Q = (1, -1)». Se admiten fracciones (1/2) y decimales con punto. P y Q: dos puntos de la recta tangente. La ventana es x ∈ [-6, 6], y ∈ [-6, 6]. Ejemplos: `P = (0, 2); Q = (1, -1)`.

### Marca los extremos en la gráfica (`cg-ext`)

Colocar en la gráfica los máximos y mínimos locales (y el punto de inflexión) de un polinomio: puntos críticos con f′ = 0, criterio de la segunda derivada y valores de f.

**Ejemplo, nivel Básico** — `cg-ext/1/7`

> En la gráfica de $f(x) = x^{2} - 4$, coloca $V$ en el vértice (el mínimo de f).

Respuesta: $V = \left(0,\ -4\right)$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cg-ext/4/7`

> En la gráfica de $f(x) = \frac{1}{2}x^{4} - 2x^{3} - x^{2} + 6x - 1$, coloca $A$ en el máximo local, $B$ en el mínimo de la izquierda y $C$ en el mínimo de la derecha. La cuadrícula es de media unidad.

Respuesta: $A = \left(1,\ \frac{5}{2}\right),\quad B = \left(-1,\ -\frac{11}{2}\right),\quad C = \left(3,\ -\frac{11}{2}\right)$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos V en la sintaxis de la graficadora, separadas con punto y coma: «V = (0, 2)». Se admiten fracciones (1/2) y decimales con punto. V: el vértice (el mínimo de f). La ventana es x ∈ [-6, 6], y ∈ [-7, 7]. Ejemplos: `V = (0, 2)`.

### Lee la gráfica de f′ (`cg-sign`)

A partir de la gráfica de la derivada (no la de f): dónde crece o decrece f, sus máximos y mínimos locales, su concavidad (dónde crece f′) y sus puntos de inflexión, con las tablas de signos de f′ y f″; en el nivel difícil, f′ formada por segmentos.

**Ejemplo, nivel Básico** — `cg-sign/1/7`

> La figura es la gráfica de la **derivada** $f'$ de una función $f$ (no la de $f$); $f'$ es un polinomio y todos sus ceros se ven en la ventana. Di dónde crece $f$ y dónde tiene sus máximos y mínimos locales.

Respuesta: $\begin{aligned}&\text{Crecimiento: } {(0,\ \infty)} \\ &\text{Máximos locales: } {\text{ninguno}} \\ &\text{Mínimos locales: } {x = 0}\end{aligned}$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `cg-sign/4/7`

> La figura es la gráfica de la **derivada** $f'$ de una función $f$ definida en $[-4, 4]$ (no la de $f$): $f'$ está formada por segmentos con vértices en abscisas enteras. Los puntos que se piden están en el interior, $(-4, 4)$. Estudia el crecimiento, los extremos locales, la concavidad y los puntos de inflexión de $f$.

Respuesta: $\begin{aligned}&\text{Puntos críticos: } {x = -2,\ x = 0,\ x = \frac{3}{2}} \\ &\text{Crecimiento: } {(-4,\ -2) \cup (0,\ \frac{3}{2})} \\ &\text{Máximos locales: } {x = -2,\ x = \frac{3}{2}} \\ &\text{Mínimos locales: } {x = 0} \\ &\text{Concavidad: } {(-4,\ -3) \cup (-1,\ 1)} \\ &\text{Puntos de inflexión: } {x = -3,\ x = -1,\ x = 1}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `inc`: Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2. Ejemplos: `[2, inf)`, `(-inf, 1) U (1, inf)`, `R \ {3}`, `[-1/2, 4]`, `(-∞, 0] ∪ [4, ∞)`, `∅`.
- `max`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.
- `min`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.

## Integral definida

Notación del tema: [glosario](glosario.md#integral-definida).

| Id | Tipo | Respuesta |
|---|---|---|
| `int-riem` | Sumas de Riemann | Varios resultados, por partes |
| `int-def` | Integral definida | Varios resultados, por partes |
| `int-ftc` | Derivada de una integral (teorema fundamental) | Función de x (comparada en puntos del dominio) |
| `int-area` | Área entre curvas | Varios resultados, por partes |
| `cg-anti` | Esboza f a partir de f′ | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |
| `cg-riem` | Dibuja la suma de Riemann | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |
| `cg-int` | Integral a partir de la gráfica | Número exacto; varios resultados, por partes |

### Sumas de Riemann (`int-riem`)

Suma de Riemann de un polinomio con extremos derechos, izquierdos o puntos medios: Δx, los puntos xᵢ, la suma escrita con Σ y su valor exacto; con n cualquiera, Rₙ y su límite.

**Ejemplo, nivel Básico** — `int-riem/1/7`

> Aproxima el área bajo la gráfica de $f$ en el intervalo $[0,\ 4]$ con una suma de Riemann de $n = 8$ subintervalos iguales y extremos derechos. Escribe la suma con notación sigma y calcula su valor exacto.
>
> $$f(x) = 2x^{2} + 1$$

Respuesta: $\begin{aligned}&\text{Ancho de los subintervalos: } {\Delta x = \frac{1}{2}} \\ &\text{Puntos de evaluación: } {x_i = \frac{1}{2}i} \\ &\text{Término de la suma: } {f(x_i)\,\Delta x = \frac{1}{4}i^{2} + \frac{1}{2}} \\ &\text{Valor de la suma: } {R_{8} = 55}\end{aligned}$ · 8 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `int-riem/4/7`

> Para $f$ en el intervalo $[1,\ 4]$, halla la suma de Riemann $R_n$ con $n$ subintervalos iguales y extremos derechos, simplificada como función de $n$, y calcula el área exacta como $\lim_{n \to \infty} R_n$.
>
> $$f(x) = -x^{3} + x^{2} + 3x - 3$$

Respuesta: $\begin{aligned}&\text{Ancho de los subintervalos: } {\Delta x = \frac{3}{n}} \\ &\text{Suma de Riemann: } {R_n = -\frac{117}{4} - \frac{117}{2n} - \frac{117}{4n^{2}}} \\ &\text{Límite de la suma: } {\lim_{n \to \infty} R_n = -\frac{117}{4}}\end{aligned}$ · 8 pasos de solución · 3 pistas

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
> $$\int_{0}^{2} \left(2x^{3} + 4x\right)dx$$

Respuesta: $\begin{aligned}&\text{Primitiva: } {F(x) = \frac{1}{2}x^{4} + 2x^{2}} \\ &\text{Valor de la integral: } {16}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `int-def/4/7`

> Calcula la integral definida. Escribe una primitiva del integrando y el valor exacto de la integral (con logaritmos o potencias de $e$ si hace falta).
>
> $$\int_{1}^{3} \left(4x - 2 + \frac{1}{x}\right)dx$$

Respuesta: $\begin{aligned}&\text{Primitiva: } {F(x) = 2x^{2} - 2x + \ln x} \\ &\text{Valor de la integral: } {\ln 3 + 12}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `F`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.
- `val`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.

### Derivada de una integral (teorema fundamental) (`int-ftc`)

Derivar funciones definidas por una integral con el teorema fundamental del cálculo y la regla de la cadena: límite superior x, una función de x, o los dos límites variables.

**Ejemplo, nivel Básico** — `int-ftc/1/7`

> Halla $F'(x)$ usando el teorema fundamental del cálculo (no hace falta calcular la integral).
>
> $$F(x) = \int_{0}^{x} t\,e^{t}\,dt$$

Respuesta: $F'(x) = x\,e^{x}$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `int-ftc/4/7`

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
> $$y = -3x^{2} + 4x \qquad y = x$$

Respuesta: $\begin{aligned}&\text{Puntos de corte: } x = 0,\ x = 1 \\ &\text{Área: } \frac{1}{2}\end{aligned}$ · 5 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `int-area/4/7`

> Halla los puntos de corte de las curvas, la integral con signo de la diferencia entre el primer y el último corte, y el área total de la región que encierran.
>
> $$y = x^{3} - 9x^{2} + 13x \qquad y = -x^{2} - 2x$$

Respuesta: $\begin{aligned}&\text{Puntos de corte: } x = 0,\ x = 3,\ x = 5 \\ &\text{Integral con signo: } \frac{125}{12} \\ &\text{Área total: } \frac{253}{12}\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `pts`: Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8). Ejemplos: `1, 3`, `-sqrt(2), 0, sqrt(2)`, `±sqrt(6)/3`, `ninguno`.
- `top`: Una de las opciones: "a" ($y = -x^{2} + x + 1$); "b" ($y = 1$); "c" (Se cruzan entre los puntos de corte, así que ninguna queda siempre arriba.). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.
- `area`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.

### Esboza f a partir de f′ (`cg-anti`)

Esbozar la gráfica de f conociendo la de su derivada y un punto: antiderivada término a término, constante de integración con la condición f(x₀) = y₀ y alturas de f en varias abscisas.

**Ejemplo, nivel Básico** — `cg-anti/1/7`

> La curva en gris es la gráfica de la derivada, $f'(x) = x$. Esboza $f$ sabiendo que $f(0) = -3$ (el punto $T$): sube o baja cada punto $P_1, \ldots, P_5$ (en $x = -2, -1, 0, 1, 2$) hasta la altura $f(x)$. La cuadrícula es de media unidad.

Respuesta: $\begin{gathered} f(x) = \frac{1}{2}x^{2} - 3 \\ f(-2) = -1,\quad f(-1) = -\frac{5}{2},\quad f(0) = -3,\quad f(1) = -\frac{5}{2},\quad f(2) = -1 \end{gathered}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cg-anti/4/7`

> La gráfica en gris, formada por segmentos, es la de la derivada $f'$. Sabiendo que $f(-3) = 0$ (el punto $T$), esboza $f$: sube o baja cada punto $P_1, \ldots, P_5$ (en $x = -2, -1, 0, 1, 2$) hasta la altura $f(x)$. La cuadrícula es de media unidad.

Respuesta: $f(-2) = \frac{3}{2},\quad f(-1) = 2,\quad f(0) = \frac{5}{2},\quad f(1) = \frac{7}{2},\quad f(2) = 4$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos P_1, P_2, P_3, P_4, P_5 en la sintaxis de la graficadora, separadas con punto y coma: «P_1 = (0, 2); P_2 = (1, -1); P_3 = (2, 2); P_4 = (3, -1); P_5 = (4, 2)». Se admiten fracciones (1/2) y decimales con punto. P₁…P₅: la gráfica de f en x = −2, −1, 0, 1, 2 (solo suben o bajan). La ventana es x ∈ [-5, 5], y ∈ [-7, 7]. Ejemplos: `P_1 = (0, 2); P_2 = (1, -1); P_3 = (2, 2); P_4 = (3, -1); P_5 = (4, 2)`.

### Dibuja la suma de Riemann (`cg-riem`)

Dibujar los rectángulos de una suma de Riemann (extremos izquierdos, derechos o puntos medios) colocando la altura de cada uno, y calcular la suma; con Δx entero o de media unidad y alturas negativas en el nivel difícil.

**Ejemplo, nivel Básico** — `cg-riem/1/7`

> Dibuja la suma de Riemann de $f(x) = x + 1$ en $[-1, 3]$ con $n = 4$ rectángulos y extremos derechos: sube o baja la altura de cada rectángulo $R_1, \ldots, R_{4}$ (cada punto está en su $x_i$).

Respuesta: $\begin{gathered} \text{alturas: } 1,\ 2,\ 3,\ 4 \\ S_{4} = 10 \end{gathered}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cg-riem/4/7`

> Dibuja la suma de Riemann de $f(x) = 2x^{2} + x - 1$ en $[-2, 1]$ con $n = 6$ rectángulos y extremos izquierdos: sube o baja la altura de cada rectángulo $R_1, \ldots, R_{6}$ (cada punto está en su $x_i$). La cuadrícula es de media unidad.

Respuesta: $\begin{gathered} \text{alturas: } 5,\ 2,\ 0,\ -1,\ -1,\ 0 \\ S_{6} = \frac{5}{2} \end{gathered}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos R_1, R_2, R_3, R_4 en la sintaxis de la graficadora, separadas con punto y coma: «R_1 = (0, 2); R_2 = (1, -1); R_3 = (2, 2); R_4 = (3, -1)». Se admiten fracciones (1/2) y decimales con punto. R₁…R₄: los rectángulos en x = −1, 0, 1, 2 (solo suben o bajan). La ventana es x ∈ [-2, 4], y ∈ [-2, 7]. Ejemplos: `R_1 = (0, 2); R_2 = (1, -1); R_3 = (2, 2); R_4 = (3, -1)`.

### Integral a partir de la gráfica (`cg-int`)

Calcular integrales definidas leyendo la gráfica de f: áreas de trapecios, triángulos y semicírculos con signo (lo que está bajo el eje resta), área total frente a integral, límites invertidos y linealidad.

**Ejemplo, nivel Básico** — `cg-int/1/7`

> La figura es la gráfica de $f$, formada por segmentos. Calcula $\int_{-3}^{1} f(x)\,dx$ con áreas de figuras geométricas.

Respuesta: $\int_{-3}^{1} f(x)\,dx = \frac{17}{2}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cg-int/4/7`

> La figura es la gráfica de $f$, formada por segmentos y una semicircunferencia centrada en el eje $x$. Calcula con áreas de figuras geométricas (valores exactos, con $\pi$):

Respuesta: $\begin{aligned}&\text{Integral: } {\frac{3}{2} - \frac{\pi}{2}} \\ &\text{Área total: } {\frac{13}{2} + \frac{\pi}{2}} \\ &\text{Linealidad: } {13 + \pi}\end{aligned}$ · 4 pasos de solución · 3 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (varios resultados, por partes):

- `int`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.
- `area`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.
- `rev`: Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m). Ejemplos: `10`, `2*\sqrt[3]{200}`, `5\sqrt[3]{4}/2`, `10 ft`.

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
> $$\int 3xe^{3x^{2}}\,dx$$

Respuesta: $\begin{aligned}&\text{Sustitución: } {u = 3x^{2}} \\ &\text{Primitiva: } {F(x) = \frac{1}{2}e^{3x^{2}} + C}\end{aligned}$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `tec-sub/4/7`

> Calcula la integral definida con un cambio de variable. Da los nuevos límites de integración y el valor exacto.
>
> $$\int_{0}^{1} -x\sqrt{5 + 2x^{2}}\,dx$$

Respuesta: $\begin{aligned}&\text{Nuevos límites: } {u(0) = 5,\quad u(1) = 7} \\ &\text{Valor de la integral: } {\frac{5\sqrt{5}}{6} - \frac{7\sqrt{7}}{6}}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `u`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.
- `F`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.

### Integración por partes (`tec-parts`)

Integrales por partes: polinomio por exponencial, seno o coseno (repitiendo el método o con el método tabular), polinomio por ln x, ∫ln x dx, e^{ax}·sen(bx) y e^{ax}·cos(bx), donde la integral reaparece, e integrales definidas.

**Ejemplo, nivel Básico** — `tec-parts/1/7`

> Calcula la integral por partes. Elige $u$ y $dv$ y da una primitiva.
>
> $$\int \left(x + 3\right)e^{-x}\,dx$$

Respuesta: $\begin{aligned}&\text{Elección de u: } {u = x + 3,\quad dv = e^{-x}\,dx} \\ &\text{Primitiva: } {F(x) = -e^{-x}\left(x + 4\right) + C}\end{aligned}$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `tec-parts/4/7`

> Calcula la integral por partes. Elige $u$ y $dv$ y da una primitiva.
>
> $$\int \left(x^{3} - x^{2} + 2\right)e^{2x}\,dx$$

Respuesta: $\begin{aligned}&\text{Elección de u: } {u = x^{3} - x^{2} + 2,\quad dv = e^{2x}\,dx} \\ &\text{Primitiva: } {F(x) = \frac{1}{8}e^{2x}\left(4x^{3} - 10x^{2} + 10x + 3\right) + C}\end{aligned}$ · 5 pasos de solución · 3 pistas

Campos de respuesta:

- `u`: Una de las opciones: "a" (No hace falta integrar por partes: basta con una sustitución.); "b" ($u = \cos x,\quad dv = 2x\,dx$); "c" ($u = 2x,\quad dv = \cos x\,dx$). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.
- `F`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.

### Potencias de tangente y secante (`tec-trig`)

Integrales de potencias de tangente y secante: u = tan x con sec²x, u = sec x con sec x tan x, reducción de tanⁿx con tan²x = sec²x − 1, potencias pares de la secante e impares de la tangente, e integrales definidas con π y ln 2.

**Ejemplo, nivel Básico** — `tec-trig/1/7`

> Calcula la integral. Indica la estrategia y da una primitiva.
>
> $$\int 2\sec x\tan x\,dx$$

Respuesta: $\begin{aligned}&\text{Sustitución: } {u = \sec x} \\ &\text{Primitiva: } {F(x) = 2\sec x + C}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `tec-trig/4/7`

> Calcula la integral. Indica la estrategia y da una primitiva.
>
> $$\int \tan^{6}2x\,dx$$

Respuesta: $\begin{aligned}&\text{Primitiva: } {F(x) = \frac{1}{10}\tan^{5}2x - \frac{1}{6}\tan^{3}2x + \frac{1}{2}\tan 2x - x + C}\end{aligned}$ · 3 pasos de solución · 3 pistas

Campos de respuesta:

- `met`: Una de las opciones: "a" (Ninguna: primero hay que usar $\tan^{2}x = \sec^{2}x - 1$); "b" ($u = \sec^{2}x$); "c" ($u = \tan x$); "d" ($u = \sec x$). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `F`: Una función real de la variable x: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(x) =», y con «+ C» opcional al final. Se compara salvo una constante aditiva por sus valores en varios puntos del dominio (tolerancia relativa 1e-8). Ejemplos: `x^3/3 + C`, `-1/(6(2+x^3)^2)`, `ln(x^2+1)/2`.

<!-- Área: Geometría analítica -->

## La recta

Notación del tema: [glosario](glosario.md#la-recta).

| Id | Tipo | Respuesta |
|---|---|---|
| `gr-basic` | Distancia, punto medio y pendiente | Lista de números reales exactos (raíces, fracciones, π); punto o vector (coordenadas exactas o con decimales); varios resultados, por partes |
| `gr-eq` | Ecuación de la recta | Ecuación en x, y (o x, y, z), en cualquier forma equivalente |
| `gr-tri` | Triángulo con vértices dados | Varios resultados, por partes |
| `gr-rel` | Intersección, distancia y ángulo entre rectas | Punto o vector (coordenadas exactas o con decimales); varios resultados, por partes; lista de números reales exactos (raíces, fracciones, π) |
| `gg-line` | Grafica la recta | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |

### Distancia, punto medio y pendiente (`gr-basic`)

Distancia entre dos puntos, punto medio, punto que divide un segmento en una razón dada, pendiente y ángulo de inclinación.

**Ejemplo, nivel Básico** — `gr-basic/1/7`

> - $A\left(-2,\ 0\right)$ y $B\left(5,\ 0\right)$
>
> Calcula la pendiente de la recta que pasa por $A$ y $B$.

Respuesta: $m = 0$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gr-basic/4/7`

> - $A\left(-9,\ -8\right)$ y $B\left(9,\ 4\right)$
>
> Halla el punto $P$ del segmento $\overline{AB}$ tal que $\frac{AP}{PB} = \frac{3}{1}$, la longitud del segmento y el ángulo de inclinación de la recta $AB$ (en grados).

Respuesta: $\begin{aligned}&\text{Punto $P$: } {\left(\frac{9}{2},\ 1\right)} \\ &\text{Longitud: } {6\sqrt{13} \approx 21.63} \\ &\text{Ángulo de inclinación: } {33.69^{\circ}}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta (lista de números reales exactos (raíces, fracciones, π)):

- `main`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

Campos de respuesta (punto o vector (coordenadas exactas o con decimales)):

- `main`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.

Campos de respuesta (varios resultados, por partes):

- `d`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `m`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `t`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### Ecuación de la recta (`gr-eq`)

Ecuación general de la recta por dos puntos, por un punto con pendiente dada, paralela o perpendicular a otra recta, mediatriz de un segmento y altura de un triángulo.

**Ejemplo, nivel Básico** — `gr-eq/1/7`

> - $P\left(0,\ 1\right)$
>
> Halla la ecuación general de la recta que pasa por $P$ y tiene pendiente $m = -1$.

Respuesta: $x + y - 1 = 0$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gr-eq/4/7`

> - $A\left(-8,\ 9\right)$, $B\left(4,\ 0\right)$
>
> Halla la ecuación general de la mediatriz del segmento $\overline{AB}$ (la perpendicular que pasa por su punto medio).

Respuesta: $8x - 6y + 43 = 0$ · 4 pasos de solución · 1 pistas

Campos de respuesta:

- `main`: Una ecuación en las variables x, y con un signo = (se pide la forma general, pero se acepta cualquier forma equivalente). Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.

### Triángulo con vértices dados (`gr-tri`)

Lados, perímetro, área (con el determinante) y ángulos interiores de un triángulo dado por sus vértices, como en el examen.

**Ejemplo, nivel Básico** — `gr-tri/1/7`

> - $A\left(0,\ 0\right)$, $B\left(-6,\ 2\right)$, $C\left(1,\ -2\right)$
>
> Calcula el perímetro y el área del triángulo con vértices $A$, $B$ y $C$ (valores exactos o con dos decimales).

Respuesta: $\begin{aligned}&\text{Perímetro: } {16.62} \\ &\text{Área: } {5}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gr-tri/4/7`

> - $A\left(-1,\ -5\right)$, $B\left(1,\ 4\right)$, $C\left(-5,\ -7\right)$
>
> Analiza el triángulo con vértices $A$, $B$ y $C$: halla su perímetro, su área, sus tres ángulos interiores (en grados) y la longitud de la altura trazada desde $C$.

Respuesta: $\begin{aligned}&\text{Perímetro: } {26.22} \\ &\text{Área: } {16} \\ &\text{Ángulos interiores: } {129.09^{\circ},\ 16.08^{\circ},\ 34.82^{\circ}} \\ &\text{Altura desde $C$: } {\frac{32\sqrt{85}}{85} \approx 3.47}\end{aligned}$ · 6 pasos de solución · 3 pistas

Campos de respuesta:

- `p`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `a`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### Intersección, distancia y ángulo entre rectas (`gr-rel`)

Punto de intersección de dos rectas, distancia de un punto a una recta, distancia entre rectas paralelas y ángulo entre dos rectas.

**Ejemplo, nivel Básico** — `gr-rel/1/7`

> - $\ell_1:\ x = 0$
> - $\ell_2:\ x + y = 0$
>
> Halla el punto de intersección de las rectas $\ell_1$ y $\ell_2$.

Respuesta: $\left(0,\ 0\right)$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gr-rel/4/7`

> - $\ell_1:\ 5x - 5y - 4 = 0$
> - $\ell_2:\ y + 1 = 0$
>
> Para las rectas $\ell_1$ y $\ell_2$, halla su punto de intersección y el ángulo agudo que forman (en grados).

Respuesta: $\begin{aligned}&\text{Intersección: } {\left(-\frac{1}{5},\ -1\right)} \\ &\text{Ángulo: } {45^{\circ}}\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (punto o vector (coordenadas exactas o con decimales)):

- `main`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.

Campos de respuesta (varios resultados, por partes):

- `p`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `t`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

Campos de respuesta (lista de números reales exactos (raíces, fracciones, π)):

- `main`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### Grafica la recta (`gg-line`)

Graficar una recta colocando dos de sus puntos en el plano: a partir de la forma pendiente-ordenada o de la general, la paralela o la perpendicular a una recta por un punto, la mediatriz de un segmento y la tangente a una circunferencia.

**Ejemplo, nivel Básico** — `gg-line/1/7`

> Grafica la recta $y = -3x + 1$: coloca $P$ y $Q$ en dos de sus puntos.

Respuesta: $y = -3x + 1$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gg-line/4/7`

> - $A\left(-6,\ 6\right)$ y $B\left(-4,\ 6\right)$
>
> Grafica la mediatriz del segmento $\overline{AB}$ (la recta perpendicular al segmento por su punto medio): coloca $P$ y $Q$ en dos de sus puntos.

Respuesta: $x + 5 = 0 \quad\Longleftrightarrow\quad x = -5$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos P, Q en la sintaxis de la graficadora, separadas con punto y coma: «P = (0, 2); Q = (1, -1)». Se admiten fracciones (1/2) y decimales con punto. P y Q: dos puntos de la recta. La ventana es x ∈ [-8, 8], y ∈ [-8, 8]. Ejemplos: `P = (0, 2); Q = (1, -1)`.

## La circunferencia

Notación del tema: [glosario](glosario.md#la-circunferencia).

| Id | Tipo | Respuesta |
|---|---|---|
| `gc-eq` | Ecuación de la circunferencia | Ecuación en x, y (o x, y, z), en cualquier forma equivalente; varios resultados, por partes |
| `gc-gen` | Centro y radio desde la ecuación general | Varios resultados, por partes |
| `gc-three` | Circunferencia por tres puntos e intersección con una recta | Ecuación en x, y (o x, y, z), en cualquier forma equivalente; varios resultados, por partes |
| `gg-circle` | Grafica la circunferencia | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |

### Ecuación de la circunferencia (`gc-eq`)

Ecuación ordinaria y general de la circunferencia dados el centro y el radio, el centro y un punto, los extremos de un diámetro o el centro y una recta tangente; área y perímetro.

**Ejemplo, nivel Básico** — `gc-eq/1/7`

> Halla la ecuación de la circunferencia con centro $C\left(0,\ 0\right)$ y radio $r = 7$. Escríbela en forma ordinaria o general.

Respuesta: $x^{2} + y^{2} = 49 \quad\text{o}\quad x^{2} + y^{2} - 49 = 0$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gc-eq/4/7`

> - $C\left(-6,\ -6\right)$
>
> Halla el radio, la ecuación y el área de la circunferencia con centro $C$ que es tangente a la recta $\ell:\ 4x + 2y + 1 = 0$, y el punto de tangencia.

Respuesta: $\begin{aligned}&\text{Radio: } {\frac{7\sqrt{5}}{2} \approx 7.83} \\ &\text{Ecuación: } {\left(x + 6\right)^{2} + \left(y + 6\right)^{2} = \frac{245}{4}} \\ &\text{Área: } {\frac{245}{4}\pi \approx 192.42} \\ &\text{Punto de tangencia: } {\left(1,\ -\frac{5}{2}\right)}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta (ecuación en x, y (o x, y, z), en cualquier forma equivalente):

- `main`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.

Campos de respuesta (varios resultados, por partes):

- `c`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `e`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.
- `a`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### Centro y radio desde la ecuación general (`gc-gen`)

Centro, radio, área y perímetro de una circunferencia dada en forma general (completando cuadrados), y qué representa la ecuación cuando no es una circunferencia real.

**Ejemplo, nivel Básico** — `gc-gen/1/7`

> Halla el centro y el radio de la circunferencia.
>
> $$x^{2} + y^{2} - 49 = 0$$

Respuesta: $\begin{aligned}&\text{Centro: } {\left(0,\ 0\right)} \\ &\text{Radio: } {7}\end{aligned}$ · 4 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gc-gen/4/7`

> Halla el centro, el radio, el área y el perímetro de la circunferencia.
>
> $$2x^{2} + 2y^{2} - 14x - 6y - 13 = 0$$

Respuesta: $\begin{aligned}&\text{Centro: } {\left(\frac{7}{2},\ \frac{3}{2}\right)} \\ &\text{Radio: } {\sqrt{21} \approx 4.58} \\ &\text{Área: } {21\pi \approx 65.97} \\ &\text{Perímetro: } {28.79}\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `c`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `r`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### Circunferencia por tres puntos e intersección con una recta (`gc-three`)

Ecuación de la circunferencia que pasa por tres puntos (sistema de ecuaciones con la forma general) y puntos de intersección de una circunferencia con una recta.

**Ejemplo, nivel Básico** — `gc-three/1/7`

> - $P\left(0,\ 5\right)$, $Q\left(4,\ 3\right)$, $R\left(-4,\ 3\right)$
>
> Halla la ecuación de la circunferencia que pasa por los puntos $P$, $Q$ y $R$.

Respuesta: $x^{2} + y^{2} - 25 = 0 \quad\text{o}\quad x^{2} + y^{2} = 25$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gc-three/4/7`

> Halla los puntos de intersección de la circunferencia $x^{2} + y^{2} + 10x + 10y - 15 = 0$ con la recta $\ell:\ x - 3y - 35 = 0$.

Respuesta: $\begin{aligned}&\text{Primer punto: } {\left(-4,\ -13\right)} \\ &\text{Segundo punto: } {\left(-1,\ -12\right)}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta (ecuación en x, y (o x, y, z), en cualquier forma equivalente):

- `main`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.

Campos de respuesta (varios resultados, por partes):

- `e`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.
- `c`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `r`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### Grafica la circunferencia (`gg-circle`)

Graficar una circunferencia colocando su centro y uno de sus puntos: a partir de la ecuación ordinaria o de la general (completando cuadrados), de los extremos de un diámetro, del centro y una recta tangente, o de tres de sus puntos.

**Ejemplo, nivel Básico** — `gg-circle/1/7`

> Grafica la circunferencia $x^{2} + y^{2} = 16$: coloca $O$ en su centro y $P$ en uno de sus puntos.

Respuesta: $O = \left(0,\ 0\right),\quad r = 4\qquad x^{2} + y^{2} = 16$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gg-circle/4/7`

> - $A\left(-5,\ 1\right)$, $B\left(-1,\ -7\right)$ y $C\left(-7,\ -5\right)$
>
> Grafica la circunferencia que pasa por los puntos $A$, $B$ y $C$: coloca $O$ en su centro y $P$ en uno de sus puntos.

Respuesta: $O = \left(-3,\ -3\right),\quad r = 2\sqrt{5} \approx 4.47\qquad \left(x + 3\right)^{2} + \left(y + 3\right)^{2} = 20$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos O, P en la sintaxis de la graficadora, separadas con punto y coma: «O = (0, 2); P = (1, -1)». Se admiten fracciones (1/2) y decimales con punto. O: el centro de la circunferencia; P: un punto de ella. La ventana es x ∈ [-9, 9], y ∈ [-9, 9]. Ejemplos: `O = (0, 2); P = (1, -1)`.

## La parábola

Notación del tema: [glosario](glosario.md#la-parábola).

| Id | Tipo | Respuesta |
|---|---|---|
| `gp-elem` | Elementos de la parábola | Varios resultados, por partes |
| `gp-eq` | Ecuación de la parábola | Ecuación en x, y (o x, y, z), en cualquier forma equivalente; varios resultados, por partes |
| `gg-parab` | Grafica la parábola | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |

### Elementos de la parábola (`gp-elem`)

Vértice, foco, directriz y lado recto de una parábola dada en forma ordinaria o general (completando el cuadrado).

**Ejemplo, nivel Básico** — `gp-elem/1/7`

> Para la parábola, halla el foco, la ecuación de la directriz y la longitud del lado recto.
>
> $$x^{2} = 4y$$

Respuesta: $\begin{aligned}&\text{Foco: } {\left(0,\ 1\right)} \\ &\text{Directriz: } {y = -1} \\ &\text{Lado recto: } {4}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gp-elem/4/7`

> Para la parábola, halla el vértice, el foco, la ecuación de la directriz y la longitud del lado recto.
>
> $$x^{2} - 6x - 20y + 9 = 0$$

Respuesta: $\begin{aligned}&\text{Vértice: } {\left(3,\ 0\right)} \\ &\text{Foco: } {\left(3,\ 5\right)} \\ &\text{Directriz: } {y = -5} \\ &\text{Lado recto: } {20}\end{aligned}$ · 6 pasos de solución · 2 pistas

Campos de respuesta:

- `f`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `d`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.
- `l`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### Ecuación de la parábola (`gp-eq`)

Ecuación ordinaria y general de la parábola a partir del vértice y el foco, del foco y la directriz, o del vértice, la dirección del eje y un punto.

**Ejemplo, nivel Básico** — `gp-eq/1/7`

> - Vértice $V\left(0,\ 0\right)$
> - Foco $F\left(0,\ 1\right)$
>
> Halla la ecuación de la parábola (en forma ordinaria o general).

Respuesta: $x^{2} = 4y \quad\text{o}\quad x^{2} - 4y = 0$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gp-eq/4/7`

> - $V\left(3,\ 0\right)$, $P\left(-2,\ -1\right)$
>
> Una parábola tiene vértice $V$, su eje es paralelo al eje $y$ y pasa por el punto $P$. Halla su ecuación y su foco.

Respuesta: $\begin{aligned}&\text{Ecuación: } {x^{2} - 6x + 25y + 9 = 0} \\ &\text{Foco: } {\left(3,\ -\frac{25}{4}\right)}\end{aligned}$ · 4 pasos de solución · 1 pistas

Campos de respuesta (ecuación en x, y (o x, y, z), en cualquier forma equivalente):

- `main`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.

Campos de respuesta (varios resultados, por partes):

- `e`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.
- `f`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.

### Grafica la parábola (`gg-parab`)

Graficar una parábola colocando su vértice y su foco: a partir de la ecuación con vértice en el origen, de la ordinaria, de la general (completando el cuadrado) o del vértice y un punto por el que pasa.

**Ejemplo, nivel Básico** — `gg-parab/1/7`

> Grafica la parábola $x^{2} = 4y$: coloca $V$ en su vértice y $F$ en su foco.

Respuesta: $V = \left(0,\ 0\right),\quad F = \left(0,\ 1\right)\qquad x^{2} = 4y$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gg-parab/4/7`

> - $A\left(3,\ -2\right)$
>
> Una parábola de eje vertical tiene su vértice en $V_0\left(1,\ 0\right)$ y pasa por el punto $A$. Grafícala: coloca $V$ en su vértice y $F$ en su foco. La cuadrícula es de media unidad.

Respuesta: $V = \left(1,\ 0\right),\quad F = \left(1,\ -\frac{1}{2}\right)\qquad \left(x - 1\right)^{2} = -2y$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos V, F en la sintaxis de la graficadora, separadas con punto y coma: «V = (0, 2); F = (1, -1)». Se admiten fracciones (1/2) y decimales con punto. V: el vértice de la parábola; F: su foco. La ventana es x ∈ [-9, 9], y ∈ [-9, 9]. Ejemplos: `V = (0, 2); F = (1, -1)`.

## Elipse, hipérbola y ecuación general

Notación del tema: [glosario](glosario.md#elipse-hipérbola-y-ecuación-general).

| Id | Tipo | Respuesta |
|---|---|---|
| `ge-ell` | La elipse | Varios resultados, por partes |
| `ge-hyp` | La hipérbola | Varios resultados, por partes |
| `ge-gen` | Ecuación general de segundo grado | Opción múltiple; varios resultados, por partes |
| `gg-read` | Ecuación a partir de la gráfica | Ecuación en x, y (o x, y, z), en cualquier forma equivalente |

### La elipse (`ge-ell`)

Centro, vértices, focos, ejes, excentricidad y lado recto de una elipse en forma ordinaria o general, y su ecuación a partir de sus elementos.

**Ejemplo, nivel Básico** — `ge-ell/1/7`

> Para la elipse, halla los vértices y los focos y la excentricidad. Los valores pueden ser exactos o con dos decimales.
>
> $$\frac{x^{2}}{25} + \frac{y^{2}}{16} = 1$$

Respuesta: $\begin{aligned}&\text{Vértice $V_1$: } {\left(-5,\ 0\right)} \\ &\text{Vértice $V_2$: } {\left(5,\ 0\right)} \\ &\text{Foco $F_1$: } {\left(-3,\ 0\right)} \\ &\text{Foco $F_2$: } {\left(3,\ 0\right)} \\ &\text{Excentricidad: } {\frac{3}{5} \approx 0.6}\end{aligned}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ge-ell/4/7`

> Para la elipse, halla el centro, los vértices y los focos y la excentricidad. Los valores pueden ser exactos o con dos decimales.
>
> $$13x^{2} + 20y^{2} + 156x - 240y + 928 = 0$$

Respuesta: $\begin{aligned}&\text{Centro: } {\left(-6,\ 6\right)} \\ &\text{Vértice $V_1$: } {\left(-6 - 2\sqrt{5},\ 6\right)} \\ &\text{Vértice $V_2$: } {\left(-6 + 2\sqrt{5},\ 6\right)} \\ &\text{Foco $F_1$: } {\left(-6 - \sqrt{7},\ 6\right)} \\ &\text{Foco $F_2$: } {\left(-6 + \sqrt{7},\ 6\right)} \\ &\text{Excentricidad: } {\frac{\sqrt{7}}{2\sqrt{5}} \approx 0.592}\end{aligned}$ · 8 pasos de solución · 2 pistas

Campos de respuesta:

- `v1`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `v2`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `f1`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `f2`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `e`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### La hipérbola (`ge-hyp`)

Centro, vértices, focos, excentricidad y asíntotas de una hipérbola en forma ordinaria o general, y su ecuación a partir de sus elementos.

**Ejemplo, nivel Básico** — `ge-hyp/1/7`

> Para la hipérbola, halla los vértices y los focos. Los valores pueden ser exactos o con dos decimales.
>
> $$\frac{x^{2}}{16} - \frac{y^{2}}{9} = 1$$

Respuesta: $\begin{aligned}&\text{Vértice $V_1$: } {\left(-4,\ 0\right)} \\ &\text{Vértice $V_2$: } {\left(4,\ 0\right)} \\ &\text{Foco $F_1$: } {\left(-5,\ 0\right)} \\ &\text{Foco $F_2$: } {\left(5,\ 0\right)}\end{aligned}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ge-hyp/4/7`

> Para la hipérbola, halla el centro, los vértices y los focos y las ecuaciones de sus asíntotas. Los valores pueden ser exactos o con dos decimales.
>
> $$13x^{2} - 20y^{2} + 156x + 240y - 512 = 0$$

Respuesta: $\begin{aligned}&\text{Centro: } {\left(-6,\ 6\right)} \\ &\text{Vértice $V_1$: } {\left(-6 - 2\sqrt{5},\ 6\right)} \\ &\text{Vértice $V_2$: } {\left(-6 + 2\sqrt{5},\ 6\right)} \\ &\text{Foco $F_1$: } {\left(-6 - \sqrt{33},\ 6\right)} \\ &\text{Foco $F_2$: } {\left(-6 + \sqrt{33},\ 6\right)} \\ &\text{Asíntota de pendiente positiva: } {y - 6 = \frac{\sqrt{13}}{2\sqrt{5}}\left(x + 6\right)} \\ &\text{Asíntota de pendiente negativa: } {y - 6 = -\frac{\sqrt{13}}{2\sqrt{5}}\left(x + 6\right)}\end{aligned}$ · 8 pasos de solución · 2 pistas

Campos de respuesta:

- `v1`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `v2`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `f1`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `f2`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.

### Ecuación general de segundo grado (`ge-gen`)

Tipo de cónica de $Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0$ por sus coeficientes y por el discriminante $B^2 - 4AC$, y ángulo de rotación que elimina el término $xy$.

**Ejemplo, nivel Básico** — `ge-gen/1/7`

> Sin completar cuadrados, indica qué cónica representa la ecuación (suponiendo que no es degenerada).
>
> $$x^{2} + y^{2} + 10y + 21 = 0$$

Respuesta: $\text{Circunferencia}$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `ge-gen/4/7`

> Para la ecuación, calcula el discriminante, indica qué cónica representa (suponiendo que no es degenerada) y halla el ángulo de rotación $\theta$ (entre $0^{\circ}$ y $90^{\circ}$) que elimina el término $xy$.
>
> $$3x^{2} - xy + 3y^{2} - 9x + 5y - 9 = 0$$

Respuesta: $\begin{aligned}&\text{Discriminante: } {-35} \\ &\text{Tipo de cónica: } {\text{Elipse}} \\ &\text{Ángulo de rotación: } {45^{\circ}}\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (varios resultados, por partes):

- `d`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `t`: Una de las opciones: "circ" (Circunferencia); "ell" (Elipse); "par" (Parábola); "hyp" (Hipérbola). También se acepta el texto de la opción. Ejemplos: `circ`, `ell`, `par`, `hyp`.

### Ecuación a partir de la gráfica (`gg-read`)

Leer en una gráfica los elementos de una recta, una circunferencia, una parábola, una elipse o una hipérbola (puntos sobre la cuadrícula, centro, vértices, asíntotas) y escribir su ecuación.

**Ejemplo, nivel Básico** — `gg-read/1/7`

> La gráfica muestra una recta que pasa por los puntos marcados $A$ y $B$. Escribe su ecuación.

Respuesta: $y = -\frac{1}{5}x \quad\text{o}\quad x + 5y = 0$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gg-read/4/7`

> La gráfica muestra una hipérbola con su centro $C$, sus vértices $V_1$ y $V_2$ y sus asíntotas (en línea punteada, las diagonales del rectángulo auxiliar). Escribe su ecuación ordinaria.

Respuesta: $\frac{\left(x - 2\right)^{2}}{16} - \frac{\left(y - 1\right)^{2}}{4} = 1$ · 3 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.

## Vectores

Notación del tema: [glosario](glosario.md#vectores).

| Id | Tipo | Respuesta |
|---|---|---|
| `gv-ops` | Operaciones, producto punto y ángulos | Lista de números reales exactos (raíces, fracciones, π); punto o vector (coordenadas exactas o con decimales); varios resultados, por partes |
| `gv-proj` | Proyección ortogonal y componente | Varios resultados, por partes |
| `gv-cross` | Producto cruz, áreas y volúmenes | Punto o vector (coordenadas exactas o con decimales); varios resultados, por partes |

### Operaciones, producto punto y ángulos (`gv-ops`)

Combinaciones lineales, magnitud, vector unitario, producto punto, ángulo entre dos vectores, ángulos directores y condición de perpendicularidad.

**Ejemplo, nivel Básico** — `gv-ops/1/7`

> - $\vec{u} = \left(0,\ -5\right)$
>
> Calcula la magnitud (norma) del vector $\vec{u}$ (valor exacto o con dos decimales).

Respuesta: $5$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gv-ops/4/7`

> - $\vec{u} = \left(-5,\ -5,\ 5\right)$
>
> Para $\vec{u}$, halla sus ángulos directores $\alpha$, $\beta$, $\gamma$ (en grados) y el valor de $k$ para que $\vec{u}$ sea perpendicular a $\vec{w} = \left(-3,\ 1,\ k\right)$.

Respuesta: $\begin{aligned}&\text{Ángulo $\alpha$: } {125.26^{\circ}} \\ &\text{Ángulo $\beta$: } {125.26^{\circ}} \\ &\text{Ángulo $\gamma$: } {54.74^{\circ}} \\ &\text{Valor de $k$: } {-2}\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (lista de números reales exactos (raíces, fracciones, π)):

- `main`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

Campos de respuesta (punto o vector (coordenadas exactas o con decimales)):

- `main`: Un vector de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)), y también la forma 3i - j + 2k. Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`, `3i - j + 2k`.

Campos de respuesta (varios resultados, por partes):

- `d`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `a`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `u`: Un vector de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)), y también la forma 3i - j + 2k. Se aceptan aproximaciones decimales con error menor que 0.01. Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`, `3i - j + 2k`.

### Proyección ortogonal y componente (`gv-proj`)

Proyección ortogonal de un vector sobre otro, componente escalar y descomposición en una parte paralela y otra perpendicular.

**Ejemplo, nivel Básico** — `gv-proj/1/7`

> - $\vec{u} = \left(-2,\ 0\right)$
> - $\vec{v} = \left(4,\ 0\right)$
>
> Halla la proyección ortogonal de $\vec{u}$ sobre $\vec{v}$ y la componente escalar de $\vec{u}$ en la dirección de $\vec{v}$.

Respuesta: $\begin{aligned}&\text{Proyección: } {\left(-2,\ 0\right)} \\ &\text{Componente: } {-2}\end{aligned}$ · 4 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gv-proj/4/7`

> - $\vec{u} = \left(-5,\ -5,\ 5\right)$
> - $\vec{v} = \left(2,\ 0,\ -1\right)$
>
> Descompón $\vec{u}$ como $\vec{u} = \vec{u}_{\parallel} + \vec{u}_{\perp}$, con $\vec{u}_{\parallel}$ paralelo a $\vec{v}$ y $\vec{u}_{\perp}$ perpendicular a $\vec{v}$, y da la componente escalar de $\vec{u}$ sobre $\vec{v}$.

Respuesta: $\begin{aligned}&\text{Parte paralela: } {\left(-6,\ 0,\ 3\right)} \\ &\text{Parte perpendicular: } {\left(1,\ -5,\ 2\right)} \\ &\text{Componente: } {-3\sqrt{5}}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `p`: Un vector de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)), y también la forma 3i - j. Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `c`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

### Producto cruz, áreas y volúmenes (`gv-cross`)

Producto cruz, área del triángulo y del paralelogramo con la magnitud del producto cruz (como en el examen) y volumen del paralelepípedo con el triple producto escalar.

**Ejemplo, nivel Básico** — `gv-cross/1/7`

> - $\vec{u} = \left(0,\ 0,\ -4\right)$
> - $\vec{v} = \left(1,\ 1,\ -1\right)$
>
> Calcula el producto cruz $\vec{u} \times \vec{v}$.

Respuesta: $\left(4,\ -4,\ 0\right)$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gv-cross/4/7`

> - $\vec{u} = \left(-4,\ -4,\ 4\right)$
> - $\vec{v} = \left(2,\ 0,\ -1\right)$
> - $\vec{w} = \left(0,\ -2,\ 0\right)$
>
> Calcula $\vec{v} \times \vec{w}$, el triple producto escalar $\vec{u} \cdot (\vec{v} \times \vec{w})$, el volumen del paralelepípedo determinado por los tres vectores y el área del paralelogramo determinado por $\vec{u}$ y $\vec{v}$.

Respuesta: $\begin{aligned}&\text{$\vec{v} \times \vec{w}$: } {\left(-2,\ 0,\ -4\right)} \\ &\text{Triple producto: } {-8} \\ &\text{Volumen: } {8} \\ &\text{Área del paralelogramo: } {4\sqrt{6} \approx 9.8}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta (punto o vector (coordenadas exactas o con decimales)):

- `main`: Un vector de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)), y también la forma 3i - j + 2k. Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`, `3i - j + 2k`.

Campos de respuesta (varios resultados, por partes):

- `c`: Un vector de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)), y también la forma 3i - j + 2k. Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`, `3i - j + 2k`.
- `m`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `a`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

## Ecuaciones paramétricas

Notación del tema: [glosario](glosario.md#ecuaciones-paramétricas).

| Id | Tipo | Respuesta |
|---|---|---|
| `gpm-line` | La recta en forma paramétrica | Varios resultados, por partes |
| `gpm-conic` | Cónicas en forma paramétrica | Varios resultados, por partes |
| `gpm-cyc` | La cicloide | Varios resultados, por partes |

### La recta en forma paramétrica (`gpm-line`)

De dos puntos a las ecuaciones paramétricas y vectorial de la recta, de las paramétricas a la ecuación cartesiana, puntos para un valor del parámetro e intersección y ángulo de dos rectas dadas en forma paramétrica.

**Ejemplo, nivel Básico** — `gpm-line/1/7`

> Para la recta dada en forma paramétrica, halla su ecuación cartesiana (general) y el punto que corresponde a $t = 1$.
>
> $$x = -5t,\quad y = t$$

Respuesta: $\begin{aligned}&\text{Ecuación cartesiana: } {x + 5y = 0} \\ &\text{Punto para $t = 1$: } {\left(-5,\ 1\right)}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gpm-line/4/7`

> - $\ell_1:\ x = -10 + 5t,\quad y = -7 + 2t$
> - $\ell_2:\ x = 0,\quad y = -5 - s$
>
> Halla el punto de intersección de las rectas $\ell_1$ y $\ell_2$, los valores de los parámetros en ese punto y el ángulo agudo entre ellas (en grados).

Respuesta: $\begin{aligned}&\text{Intersección: } {\left(0,\ -3\right)} \\ &\text{Parámetro $t$: } {2} \\ &\text{Parámetro $s$: } {-2} \\ &\text{Ángulo: } {68.2^{\circ}}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `e`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.
- `p`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.

### Cónicas en forma paramétrica (`gpm-conic`)

Eliminar el parámetro para obtener la ecuación cartesiana de una circunferencia, elipse, parábola o hipérbola, parametrizar una cónica, y la circunferencia y la parábola en $\mathbb{R}^3$ (como en el examen).

**Ejemplo, nivel Básico** — `gpm-conic/1/7`

> Elimina el parámetro para hallar la ecuación cartesiana de la curva e identifica qué cónica es.
>
> $$x = \cos t,\quad y = 4 + \sin t$$

Respuesta: $\begin{aligned}&\text{Ecuación cartesiana: } {x^{2} + \left(y - 4\right)^{2} = 1} \\ &\text{Tipo de cónica: } {\text{Circunferencia}}\end{aligned}$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gpm-conic/4/7`

> - $C\left(-4,\ 4,\ 2\right)$, $r = 4$
>
> Una circunferencia tiene centro $C$, radio $4$ y está en el plano $z = 2$. Da su ecuación cartesiana en ese plano (en $x$, $y$) y unas ecuaciones paramétricas en $\mathbb{R}^3$.

Respuesta: $\begin{aligned}&\text{Ecuación cartesiana: } {\left(x + 4\right)^{2} + \left(y - 4\right)^{2} = 16,\quad z = 2} \\ &\text{Paramétricas: } {x = -4 + 4\cos t,\quad y = 4 + 4\sin t,\quad z = 2}\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `e`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.
- `k`: Una de las opciones: "circ" (Circunferencia); "ell" (Elipse); "par" (Parábola); "hyp" (Hipérbola). También se acepta el texto de la opción. Ejemplos: `circ`, `ell`, `par`, `hyp`.

### La cicloide (`gpm-cyc`)

Curva que describe un punto de una circunferencia que rueda sin resbalar: $x = r(t - \sin t)$, $y = r(1 - \cos t)$. Punto para un valor del parámetro, altura máxima, ancho de un arco y valores del parámetro para una altura dada.

**Ejemplo, nivel Básico** — `gpm-cyc/1/7`

> Una circunferencia de radio $3$ rueda sobre el eje $x$; un punto de ella describe la cicloide. Halla el punto que corresponde a $t = 2\pi$ y la altura máxima que alcanza.
>
> $$x = 3\left(t - \sin t\right),\quad y = 3\left(1 - \cos t\right)$$

Respuesta: $\begin{aligned}&\text{Coordenada $x$: } {6\pi \approx 18.85} \\ &\text{Coordenada $y$: } {0} \\ &\text{Altura máxima: } {6}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gpm-cyc/4/7`

> Para la cicloide de radio $1$: halla el punto para $t = \frac{\pi}{6}$, el centro de la rueda en ese instante y los valores de $t$ en $[0, 2\pi)$ en los que el punto está a la altura $y = \frac{3}{2}$.
>
> $$x = \left(t - \sin t\right),\quad y = \left(1 - \cos t\right)$$

Respuesta: $\begin{aligned}&\text{Coordenada $x$: } {\frac{\pi}{6} - \frac{1}{2} \approx 0.02} \\ &\text{Coordenada $y$: } {1 - \frac{\sqrt{3}}{2}} \\ &\text{Centro de la rueda: } {\left(\frac{\pi}{6},\ 1\right)} \\ &\text{Valores de $t$: } {\frac{2\pi}{3},\ \frac{4\pi}{3}}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `x`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `y`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.
- `h`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

## Recta en el espacio

Notación del tema: [glosario](glosario.md#recta-en-el-espacio).

| Id | Tipo | Respuesta |
|---|---|---|
| `gs-line` | Ecuaciones de la recta en el espacio | Varios resultados, por partes |
| `gs-rel` | Posiciones, ángulos y distancias entre rectas | Varios resultados, por partes |

### Ecuaciones de la recta en el espacio (`gs-line`)

Recta por dos puntos: vector director, ecuación vectorial, ecuaciones paramétricas y simétricas (como en el examen); puntos de la recta y pertenencia de un punto.

**Ejemplo, nivel Básico** — `gs-line/1/7`

> - $A\left(0,\ 0,\ -5\right)$, $B\left(1,\ 1,\ -2\right)$
>
> Para la recta que pasa por $A$ y $B$, halla un vector director, la ecuación vectorial, las ecuaciones paramétricas y las simétricas.

Respuesta: $\begin{aligned}&\text{Vector director: } {\left(1,\ 1,\ 3\right)} \\ &\text{Ecuación vectorial: } {\vec{r}(t) = \left(0,\ 0,\ -5\right) + t\left(1,\ 1,\ 3\right)} \\ &\text{Paramétricas: } {x = t,\quad y = t,\quad z = -5 + 3t} \\ &\text{Simétricas: } {x = y = \frac{z + 5}{3}}\end{aligned}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gs-line/4/7`

> - $A\left(-5,\ -5,\ 5\right)$, $B\left(2,\ 0,\ -1\right)$, $C\left(-20,\ -15,\ 16\right)$
>
> Para la recta que pasa por $A$ y $B$, da las ecuaciones paramétricas y simétricas, el punto medio del segmento $\overline{AB}$ (que corresponde a $t = \frac{1}{2}$) e indica si el punto $C$ está en la recta.

Respuesta: $\begin{aligned}&\text{Paramétricas: } {x = -5 + 7t,\quad y = -5 + 5t,\quad z = 5 - 6t} \\ &\text{Simétricas: } {\frac{x + 5}{7} = \frac{y + 5}{5} = \frac{z - 5}{-6}} \\ &\text{Punto medio: } {\left(-\frac{3}{2},\ -\frac{5}{2},\ 2\right)} \\ &\text{Pertenencia de $C$: } {\text{No está}}\end{aligned}$ · 7 pasos de solución · 2 pistas

Campos de respuesta:

- `u`: Un vector de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)), y también la forma 3i - j + 2k. Se acepta cualquier múltiplo no nulo (misma dirección). Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`, `3i - j + 2k`.
- `v`: Las 3 ecuaciones x = …, y = …, z = … separadas por comas (o las componentes en orden entre paréntesis), en función de un parámetro (t). Se acepta cualquier parametrización cuyos puntos estén en la curva y que no sea degenerada. Ejemplos: `x = 1 + 2t, y = -2 + 3t, z = 3 - 3t`, `(1 + 2t, -2 + 3t, 3 - 3t)`.
- `p`: Las 3 ecuaciones x = …, y = …, z = … separadas por comas (o las componentes en orden entre paréntesis), en función de un parámetro (t). Se acepta cualquier parametrización cuyos puntos estén en la curva y que no sea degenerada. Ejemplos: `x = 1 + 2t, y = -2 + 3t, z = 3 - 3t`, `(1 + 2t, -2 + 3t, 3 - 3t)`.
- `s`: Las ecuaciones de la recta en x, y, z: forma simétrica encadenada, (x-1)/2 = (y+2)/3 = (z-3)/(-3), o varias ecuaciones separadas por comas. Se compara el conjunto de puntos. Ejemplos: `(x-1)/2 = (y+2)/3 = (z-3)/(-3)`, `x - 1 = 0, y + z = 2`.

### Posiciones, ángulos y distancias entre rectas (`gs-rel`)

Intersección y ángulo de dos rectas del espacio, posición relativa (se cortan, paralelas o se cruzan) con la distancia entre ellas, y distancia de un punto a una recta con el pie de la perpendicular.

**Ejemplo, nivel Básico** — `gs-rel/1/7`

> - $\ell_1:\ x = 0,\quad y = -2 + t,\quad z = -2 + t$
> - $\ell_2:\ x = 0,\quad y = 0,\quad z = 2 + s$
>
> Las rectas $\ell_1$ y $\ell_2$ se cortan. Halla el punto de intersección y el ángulo agudo entre ellas (en grados).

Respuesta: $\begin{aligned}&\text{Intersección: } {\left(0,\ 0,\ 0\right)} \\ &\text{Ángulo: } {45^{\circ}}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gs-rel/4/7`

> - $\ell:\ x = t,\quad y = -2,\quad z = -t$
> - $R\left(2,\ -3,\ 0\right)$
>
> Halla la distancia del punto $R$ a la recta $\ell$ y el pie de la perpendicular (el punto de $\ell$ más cercano a $R$).

Respuesta: $\begin{aligned}&\text{Distancia: } {\sqrt{3} \approx 1.73} \\ &\text{Pie de la perpendicular: } {\left(1,\ -2,\ -1\right)}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `p`: Un punto de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`.
- `a`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

## El plano

Notación del tema: [glosario](glosario.md#el-plano).

| Id | Tipo | Respuesta |
|---|---|---|
| `gq-plane` | Ecuaciones del plano | Varios resultados, por partes |
| `gq-pos` | Posiciones y distancias entre planos y rectas | Varios resultados, por partes |

### Ecuaciones del plano (`gq-plane`)

Plano por un punto con un vector normal (ecuación general y paramétricas, como en el examen), plano por tres puntos y distancia de un punto a un plano con su interpretación.

**Ejemplo, nivel Básico** — `gq-plane/1/7`

> - $P\left(-1,\ 0,\ 0\right)$, $\vec{n} = \left(0,\ 0,\ -1\right)$
>
> Halla la ecuación general y unas ecuaciones paramétricas del plano que pasa por $P$ con vector normal $\vec{n}$.

Respuesta: $\begin{aligned}&\text{Ecuación general: } {z = 0} \\ &\text{Paramétricas: } {x = -1 + t,\quad y = s,\quad z = 0}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gq-plane/4/7`

> - $P\left(-4,\ -4,\ 4\right)$, $\vec{n} = \left(2,\ 0,\ -1\right)$, $Q\left(0,\ -2,\ 0\right)$
>
> Para el plano por $P$ con normal $\vec{n}$: halla su ecuación general, unas paramétricas, la distancia del punto $Q$ al plano y el punto del plano más cercano a $Q$ (pie de la perpendicular).

Respuesta: $\begin{aligned}&\text{Ecuación general: } {2x - z + 12 = 0} \\ &\text{Paramétricas: } {x = -4 + t,\quad y = -4 + s,\quad z = 4 + 2t} \\ &\text{Distancia: } {\frac{12\sqrt{5}}{5} \approx 5.37} \\ &\text{Pie de la perpendicular: } {\left(-\frac{24}{5},\ -2,\ \frac{12}{5}\right)} \\ &\text{Lado: } {\text{Hacia la normal}}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `g`: Una ecuación en las variables x, y, z con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x - y + 3z - 3 = 0`, `2(x-1) - (y-2) + 3(z+1) = 0`.
- `p`: Las 3 ecuaciones x = …, y = …, z = … separadas por comas (o las componentes en orden entre paréntesis), en función de dos parámetros (s, t). Se acepta cualquier parametrización cuyos puntos estén en la superficie y que no sea degenerada. Ejemplos: `x = 1 + s, y = 2 + t, z = -1 - s + t`.

### Posiciones y distancias entre planos y rectas (`gq-pos`)

Normales, paralelismo y distancia entre dos planos (como en el examen); recta de intersección y ángulo de dos planos; intersección y ángulo de una recta con un plano.

**Ejemplo, nivel Básico** — `gq-pos/1/7`

> - $\Pi_1:\ y + z + 1 = 0$
> - $\Pi_2:\ y + z + 3 = 0$
>
> Para los planos $\Pi_1$ y $\Pi_2$: da sus vectores normales, indica su posición relativa y calcula la distancia entre ellos.

Respuesta: $\begin{aligned}&\text{Normal de $\Pi_1$: } {\left(0,\ 1,\ 1\right)} \\ &\text{Normal de $\Pi_2$: } {\left(0,\ 1,\ 1\right)} \\ &\text{Posición: } {\text{Paralelos}} \\ &\text{Distancia: } {\sqrt{2} \approx 1.41}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gq-pos/4/7`

> - $\ell:\ x = -1 - t,\quad y = -3 - t,\quad z = 0$
> - $\Pi:\ x - z = 0$
>
> Halla el punto donde la recta $\ell$ corta al plano $\Pi$, el valor del parámetro en ese punto y el ángulo entre la recta y el plano (en grados).

Respuesta: $\begin{aligned}&\text{Intersección: } {\left(0,\ -2,\ 0\right)} \\ &\text{Parámetro: } {-1} \\ &\text{Ángulo: } {30^{\circ}}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `n1`: Un vector de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)), y también la forma 3i - j + 2k. Se acepta cualquier múltiplo no nulo (misma dirección). Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`, `3i - j + 2k`.
- `n2`: Un vector de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)), y también la forma 3i - j + 2k. Se acepta cualquier múltiplo no nulo (misma dirección). Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`, `3i - j + 2k`.
- `k`: Una de las opciones: "par" (Paralelos); "perp" (Perpendiculares); "obl" (Oblicuos); "same" (Coincidentes). También se acepta el texto de la opción. Ejemplos: `par`, `perp`, `obl`, `same`.
- `d`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

## Superficies cuádricas

Notación del tema: [glosario](glosario.md#superficies-cuádricas).

| Id | Tipo | Respuesta |
|---|---|---|
| `gsq-id` | Identifica la cuádrica | Varios resultados, por partes |
| `gsq-trace` | Trazas e intersecciones | Varios resultados, por partes |
| `gsq-rev` | Superficies de revolución, cilindros y conos | Varios resultados, por partes |
| `gsq-param` | Parametriza curvas y superficies | Ecuaciones paramétricas, vectoriales o simétricas (cualquier parametrización válida) |

### Identifica la cuádrica (`gsq-id`)

Reconocer esferas, elipsoides, hiperboloides de una y dos hojas, conos, paraboloides elípticos e hiperbólicos y cilindros por su ecuación: su eje (o sus semiejes, o su radio) y la curva que deja el corte con un plano; en Intermedio y Difícil, con la ecuación en forma general, completando cuadrados para hallar el centro o vértice.

**Ejemplo, nivel Básico** — `gsq-id/1/7`

> Identifica la superficie cuádrica.
>
> $$x^{2} + y^{2} + z^{2} = 4$$

Respuesta: $\begin{aligned}&\text{Superficie: } {\text{Esfera}} \\ &\text{Radio: } {2}\end{aligned}$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gsq-id/4/7`

> Identifica la superficie cuádrica y su centro o vértice, y halla la curva que deja el corte con el plano $x = -2$.
>
> $$x^{2} + y^{2} + z^{2} + 4y - 5 = 0$$

Respuesta: $\begin{aligned}&\text{Superficie: } {\text{Esfera}} \\ &\text{Centro: } {\left(0,\ -2,\ 0\right)} \\ &\text{Ecuación del corte: } {y^{2} + z^{2} + 4y = 1,\quad x = -2} \\ &\text{Tipo de corte: } {\text{Circunferencia}}\end{aligned}$ · 8 pasos de solución · 2 pistas

Campos de respuesta:

- `t`: Una de las opciones: "sph" (Esfera); "ell" (Elipsoide); "hyp1" (Hiperboloide de una hoja); "hyp2" (Hiperboloide de dos hojas); "cone" (Cono); "par" (Paraboloide elíptico); "hpar" (Paraboloide hiperbólico); "cylE" (Cilindro elíptico); "cylH" (Cilindro hiperbólico); "cylP" (Cilindro parabólico). También se acepta el texto de la opción. Ejemplos: `sph`, `ell`, `hyp1`, `hyp2`, `cone`, `par`, `hpar`, `cylE`, `cylH`, `cylP`.
- `e`: Una de las opciones: "x" (El eje $x$); "y" (El eje $y$); "z" (El eje $z$). También se acepta el texto de la opción. Ejemplos: `x`, `y`, `z`.

### Trazas e intersecciones (`gsq-trace`)

La curva que deja el corte de una cuádrica con un plano coordenado o paralelo a uno (su ecuación y de qué curva se trata); en Intermedio, los puntos donde una recta corta a la superficie; en Difícil, la curva en que se cortan dos superficies (esfera, cono y paraboloides): el plano en que está, su radio y su proyección sobre el plano $xy$.

**Ejemplo, nivel Básico** — `gsq-trace/1/7`

> Halla la ecuación de la curva en que el plano $z = 0$ corta a la superficie, y di qué curva es.
>
> $$x^{2} + y^{2} + z^{2} = 4$$

Respuesta: $\begin{aligned}&\text{Ecuación del corte: } {x^{2} + y^{2} = 4,\quad z = 0} \\ &\text{Curva: } {\text{Circunferencia}}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gsq-trace/4/7`

> - $S_1:\ x^{2} + y^{2} + z^{2} = 2$
> - $S_2:\ z = x^{2} + y^{2}$
>
> Las dos superficies se cortan en una circunferencia horizontal. Halla el plano $z = k$ en que está, su radio y la ecuación de su proyección sobre el plano $xy$.

Respuesta: $\begin{aligned}&\text{Plano: } {1} \\ &\text{Radio: } {1} \\ &\text{Proyección: } {x^{2} + y^{2} = 1}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `q`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. La curva está en el plano z = 0; esa ecuación puede añadirse tras una coma. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.
- `k`: Una de las opciones: "circ" (Circunferencia); "ell" (Elipse); "hyp" (Hipérbola); "par" (Parábola); "lines2" (Dos rectas que se cortan); "plines" (Dos rectas paralelas); "line" (Una recta); "point" (Un punto). También se acepta el texto de la opción. Ejemplos: `circ`, `ell`, `hyp`, `par`, `lines2`, `plines`, `line`, `point`.

### Superficies de revolución, cilindros y conos (`gsq-rev`)

La ecuación de la superficie que genera una curva de un plano coordenado al girar alrededor de un eje (conos, paraboloides, elipsoides, hiperboloides y cilindros de revolución) y de qué cuádrica se trata; en Intermedio, al revés: el eje de giro y una curva generatriz; en Difícil, cilindros oblicuos y conos a partir de su directriz, con el corte por un plano horizontal.

**Ejemplo, nivel Básico** — `gsq-rev/1/7`

> La curva del plano $yz$ gira alrededor del eje $z$. Escribe la ecuación de la superficie de revolución que genera y di qué superficie es.
>
> $$z = 2y,\quad x = 0$$

Respuesta: $\begin{aligned}&\text{Ecuación: } {x^{2} + y^{2} = \frac{z^{2}}{4}} \\ &\text{Superficie: } {\text{Cono}}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gsq-rev/4/7`

> Un cono tiene vértice $V = \left(0,\ 0,\ 3\right)$ y como directriz la circunferencia del plano $z = 0$. Halla su ecuación y el centro y el radio de su corte con el plano $z = -3$.
>
> $$\left(x + 2\right)^{2} + \left(y + 2\right)^{2} = 9,\quad z = 0$$

Respuesta: $\begin{aligned}&\text{Ecuación: } {\left(3x - 2z + 6\right)^{2} + \left(3y - 2z + 6\right)^{2} = 9\left(z - 3\right)^{2}} \\ &\text{Centro del corte: } {\left(-4,\ -4,\ -3\right)} \\ &\text{Radio del corte: } {6}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `q`: Una ecuación en las variables x, y, z con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x - y + 3z - 3 = 0`, `2(x-1) - (y-2) + 3(z+1) = 0`.
- `t`: Una de las opciones: "sph" (Esfera); "ell" (Elipsoide); "hyp1" (Hiperboloide de una hoja); "hyp2" (Hiperboloide de dos hojas); "cone" (Cono); "par" (Paraboloide elíptico); "hpar" (Paraboloide hiperbólico); "cylE" (Cilindro elíptico); "cylH" (Cilindro hiperbólico); "cylP" (Cilindro parabólico). También se acepta el texto de la opción. Ejemplos: `sph`, `ell`, `hyp1`, `hyp2`, `cone`, `par`, `hpar`, `cylE`, `cylH`, `cylP`.

### Parametriza curvas y superficies (`gsq-param`)

Ecuaciones paramétricas de una elipse o circunferencia de un plano (Básico); de cilindros y de paraboloides como gráficas $z = f(x, y)$ (Normal); de esferas, elipsoides, conos y paraboloides con coordenadas esféricas o cilíndricas (Intermedio); y de la curva en que se cortan dos superficies (Difícil). Vale cualquier parametrización correcta.

**Ejemplo, nivel Básico** — `gsq-param/1/7`

> Parametriza la elipse del plano $x = 0$.
>
> $$\frac{y^{2}}{16} + \frac{z^{2}}{9} = 1,\quad x = 0$$

Respuesta: $x = 0,\ y = 4\cos t,\ z = 3\sin t$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gsq-param/4/7`

> - $S_1:\ x^{2} + y^{2} = 1$
> - $S_2:\ z = 2x + y$
>
> Parametriza la curva en que se cortan las dos superficies.

Respuesta: $x = \cos t,\ y = \sin t,\ z = 2\cos t + \sin t$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las 3 ecuaciones x = …, y = …, z = … separadas por comas (o las componentes en orden entre paréntesis), en función de un parámetro (t). Se acepta cualquier parametrización cuyos puntos estén en la curva y que no sea degenerada. Ejemplos: `x = 1 + 2t, y = -2 + 3t, z = 3 - 3t`, `(1 + 2t, -2 + 3t, 3 - 3t)`.

## Coordenadas polares

Notación del tema: [glosario](glosario.md#coordenadas-polares).

| Id | Tipo | Respuesta |
|---|---|---|
| `gpo-pt` | Puntos en coordenadas polares | Varios resultados, por partes |
| `gpo-eq` | Ecuaciones polares y cartesianas | Varios resultados, por partes |
| `gpo-plot` | Gráfica polar: tabula y ubica | Gráfica: se arrastran puntos en el plano (o se escriben sus coordenadas, A = (x, y); B = …) |
| `gpo-curve` | Curvas polares: identifica y analiza | Varios resultados, por partes |

### Puntos en coordenadas polares (`gpo-pt`)

Pasar puntos de polares a cartesianas y de cartesianas a polares (con $r$ negativo, ángulos negativos o con vueltas de más, y ángulos no notables con calculadora), y con dos puntos dados en polares, la distancia entre ellos (ley de cosenos) y el área del triángulo que forman con el polo.

**Ejemplo, nivel Básico** — `gpo-pt/1/7`

> - $A\left(1,\ \frac{\pi}{6}\right)$ en polares
> - $B\left(-2,\ 0\right)$ en cartesianas
>
> Da las coordenadas cartesianas del punto $A$, dado en polares $(r, \theta)$, y unas coordenadas polares del punto $B$, dado en cartesianas (de preferencia con $r > 0$ y $0 \le \theta < 2\pi$).

Respuesta: $\begin{aligned}&\text{Cartesianas de $A$: } {\left(\frac{\sqrt{3}}{2},\ \frac{1}{2}\right)} \\ &\text{Polares de $B$: } {\left(2,\ \pi\right)}\end{aligned}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gpo-pt/4/7`

> - $A\left(1,\ \frac{3\pi}{2}\right)$
> - $B\left(-2,\ \pi\right)$
>
> Para los puntos $A$ y $B$, dados en coordenadas polares, halla la distancia entre ellos y el área del triángulo $OAB$, donde $O$ es el polo (respuestas exactas o con dos decimales).

Respuesta: $\begin{aligned}&\text{Distancia $AB$: } {\sqrt{5}} \\ &\text{Área de $OAB$: } {1}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `a`: Un punto de 2 componentes en orden, entre paréntesis y separadas por comas: (3, -1); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1)`, `(1/2, 4)`, `P(3, -1)`.
- `b`: Un punto en coordenadas polares (r, θ), entre paréntesis y separadas por comas. Los ángulos van en radianes (3pi/4) o en grados con el símbolo ° (135°). Se acepta cualquier representación del mismo punto (r negativo, ángulos con vueltas de más). Ejemplos: `(2sqrt(2), 3pi/4)`, `(2sqrt(2), 135°)`.

### Ecuaciones polares y cartesianas (`gpo-eq`)

Pasar ecuaciones de polares a cartesianas (rectas, circunferencias que pasan por el polo, parábolas e hipérbolas) e identificar la curva; de cartesianas a polares; y las cónicas con un foco en el polo, $r = \frac{ed}{1 \pm e\cos\theta}$: excentricidad, tipo, directriz y ecuación cartesiana.

**Ejemplo, nivel Básico** — `gpo-eq/1/7`

> Escribe la ecuación en coordenadas cartesianas e identifica qué curva es.
>
> $$r = 1$$

Respuesta: $\begin{aligned}&\text{Ecuación cartesiana: } {x^{2} + y^{2} = 1} \\ &\text{Tipo de curva: } {\text{Circunferencia}}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gpo-eq/4/7`

> La ecuación describe una cónica con un foco en el polo. Halla su excentricidad, su tipo, la ecuación de su directriz y su ecuación cartesiana.
>
> $$r = \frac{12}{1 - 5\sin\theta}$$

Respuesta: $\begin{aligned}&\text{Excentricidad: } {5} \\ &\text{Tipo de cónica: } {\text{Hipérbola}} \\ &\text{Directriz: } {y = -\frac{12}{5}} \\ &\text{Ecuación cartesiana: } {x^{2} - 24y^{2} - 120y - 144 = 0}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `e`: Una ecuación en las variables x, y con un signo =. Se compara salvo un factor constante, por sus valores en varios puntos. Ejemplos: `2x + y - 13 = 0`, `(x-5)^2 + (y-3)^2 = 5`, `y = x/2 + 3`.
- `k`: Una de las opciones: "circ" (Circunferencia); "line" (Recta); "par" (Parábola); "ell" (Elipse); "hyp" (Hipérbola). También se acepta el texto de la opción. Ejemplos: `circ`, `line`, `par`, `ell`, `hyp`.

### Gráfica polar: tabula y ubica (`gpo-plot`)

Tabular $r = f(\theta)$ en ángulos notables y colocar los puntos en la cuadrícula polar (cuando $r < 0$, el punto va en la dirección opuesta): circunferencias, cardioides, caracoles con y sin lazo, rosas de 4 y 3 pétalos y la espiral de Arquímedes; en Difícil, también los puntos de intersección de dos curvas polares.

**Ejemplo, nivel Básico** — `gpo-plot/1/7`

> Tabula $r = 4\cos \theta$ en los ángulos indicados y coloca en la cuadrícula polar los 4 puntos distintos que resultan, $P_1, \ldots, P_{4}$, en cualquier orden. La cuadrícula tiene circunferencias de radio 1, 2, 3… y rayos cada 15°.
>
> $$\theta = 0,\ \frac{\pi}{3},\ \frac{\pi}{2},\ \frac{5\pi}{3}$$

Respuesta: $\begin{gathered} \theta = 0:\ r = 4 \\ \theta = \frac{\pi}{3}:\ r = 2 \\ \theta = \frac{\pi}{2}:\ r = 0 \\ \theta = \frac{5\pi}{3}:\ r = 2 \end{gathered}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gpo-plot/4/7`

> Halla todos los puntos de intersección de las curvas y colócalos en la cuadrícula polar ($I_1, \ldots, I_{8}$, en cualquier orden). Ojo: un punto puede estar en las dos curvas con coordenadas polares distintas en cada una.
>
> $$r = 2 \qquad\text{y}\qquad r = 4\sin 2\theta$$

Respuesta: $r = 2:\quad \theta = \frac{\pi}{12},\ \frac{5\pi}{12},\ \frac{7\pi}{12},\ \frac{11\pi}{12},\ \frac{13\pi}{12},\ \frac{17\pi}{12},\ \frac{19\pi}{12},\ \frac{23\pi}{12}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las coordenadas de los puntos P_1, P_2, P_3, P_4 en la sintaxis de la graficadora, separadas con punto y coma: «P_1 = (1; 0°); P_2 = (2; 45°); P_3 = (3; 90°); P_4 = (4; 135°)». Se admiten fracciones (1/2) y decimales con punto; en polares, (r; θ°) con el ángulo en grados o (r; θ) en radianes, como en GeoGebra. P₁…P₄: los puntos de la tabla, en cualquier orden. La ventana es x ∈ [-4, 4], y ∈ [-4, 4]. Ejemplos: `P_1 = (1; 0°); P_2 = (2; 45°); P_3 = (3; 90°); P_4 = (4; 135°)`.

### Curvas polares: identifica y analiza (`gpo-curve`)

Reconocer circunferencias, cardioides, caracoles (con lazo, con hendidura o convexos), rosas, lemniscatas y espirales por su ecuación; la distancia máxima al polo, el número de pétalos de una rosa, sus simetrías y los ángulos en que la curva pasa por el polo.

**Ejemplo, nivel Básico** — `gpo-curve/1/7`

> Identifica la curva polar y da su distancia máxima al polo.
>
> $$r = 2\cos 3\theta$$

Respuesta: $\begin{aligned}&\text{Tipo de curva: } {\text{Rosa}} \\ &\text{Distancia máxima: } {2}\end{aligned}$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `gpo-curve/4/7`

> Identifica la curva y sus simetrías, y da los ángulos de $[0, 2\pi)$ en que pasa por el polo (en radianes, exactos o con dos decimales).
>
> $$r = 3 + 3\cos\theta$$

Respuesta: $\begin{aligned}&\text{Tipo de curva: } {\text{Cardioide}} \\ &\text{Paso por el polo: } {\pi}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `k`: Una de las opciones: "circ" (Circunferencia); "card" (Cardioide); "loop" (Caracol con lazo interior); "rose" (Rosa); "lemn" (Lemniscata); "spir" (Espiral). También se acepta el texto de la opción. Ejemplos: `circ`, `card`, `loop`, `rose`, `lemn`, `spir`.
- `m`: Un número real: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que 0.01. Los ángulos van en grados (el símbolo ° es opcional). Ejemplos: `2sqrt(5)`, `4.47`, `63.43°`.

## Coordenadas cilíndricas y esféricas

Notación del tema: [glosario](glosario.md#coordenadas-cilíndricas-y-esféricas).

| Id | Tipo | Respuesta |
|---|---|---|
| `gcc-pt` | Puntos en cilíndricas y esféricas | Varios resultados, por partes |
| `gcc-eq` | Superficies en cilíndricas y esféricas | Varios resultados, por partes |

### Puntos en cilíndricas y esféricas (`gcc-pt`)

Pasar puntos entre coordenadas cartesianas, cilíndricas $(r, \theta, z)$ y esféricas $(\rho, \theta, \varphi)$ (con $\varphi$ medido desde el eje $z$ positivo): valores exactos con ángulos notables, de cilíndricas a esféricas y al revés, y con calculadora cuando los ángulos no son notables.

**Ejemplo, nivel Básico** — `gcc-pt/1/7`

> - $A\left(1,\ \frac{\pi}{6},\ -5\right)$ en cilíndricas
> - $B\left(-1,\ -1,\ 1\right)$ en cartesianas
>
> Da las coordenadas cartesianas del punto $A$, dado en cilíndricas $(r, \theta, z)$, y unas coordenadas cilíndricas del punto $B$, dado en cartesianas (con $r \ge 0$ y $0 \le \theta < 2\pi$).

Respuesta: $\begin{aligned}&\text{Cartesianas de $A$: } {\left(\frac{\sqrt{3}}{2},\ \frac{1}{2},\ -5\right)} \\ &\text{Cilíndricas de $B$: } {\left(\sqrt{2},\ \frac{5\pi}{4},\ 1\right)}\end{aligned}$ · 6 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gcc-pt/4/7`

> - $P\left(2,\ -1,\ -3\right)$
>
> Da las coordenadas esféricas y las cilíndricas del punto $P$ (ángulos en radianes o en grados, con dos decimales; $\varphi$ desde el eje $z$ positivo).

Respuesta: $\begin{aligned}&\text{Esféricas de $P$: } {\left(\sqrt{14},\ 5.82,\ 2.5\right)} \\ &\text{Cilíndricas de $P$: } {\left(\sqrt{5},\ 5.82,\ -3\right)}\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `a`: Un punto de 3 componentes en orden, entre paréntesis y separadas por comas: (3, -1, 2); se admiten fracciones (3/2) y raíces (sqrt(2)). Ejemplos: `(3, -1, 2)`, `(0, 1/2, -4)`.
- `b`: Un punto en coordenadas cilíndricas (r, θ, z), entre paréntesis y separadas por comas. Los ángulos van en radianes (3pi/4) o en grados con el símbolo ° (135°). Se acepta cualquier representación del mismo punto (r negativo, ángulos con vueltas de más). Ejemplos: `(2, 3pi/4, -1)`, `(2, 135°, -1)`.

### Superficies en cilíndricas y esféricas (`gcc-eq`)

Pasar ecuaciones de superficies de cilíndricas o esféricas a cartesianas e identificarlas (cilindros, conos, paraboloides, esferas y planos), escribirlas en cilíndricas o en esféricas a partir de la cartesiana, y en Difícil, el centro y el radio de esferas que no están centradas en el origen.

**Ejemplo, nivel Básico** — `gcc-eq/1/7`

> La ecuación está en coordenadas cilíndricas $(r, \theta, z)$. Escríbela en cartesianas e identifica la superficie.
>
> $$r = 1$$

Respuesta: $\begin{aligned}&\text{Ecuación cartesiana: } {x^{2} + y^{2} = 1} \\ &\text{Superficie: } {\text{Cilindro circular}}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gcc-eq/4/7`

> La ecuación, en coordenadas esféricas ($\varphi$ desde el eje $z$ positivo), describe una esfera. Escríbela en cartesianas y da su centro y su radio.
>
> $$\rho = -6\cos\varphi$$

Respuesta: $\begin{aligned}&\text{Ecuación cartesiana: } {x^{2} + y^{2} + z^{2} = -6z} \\ &\text{Centro: } {\left(0,\ 0,\ -3\right)} \\ &\text{Radio: } {3}\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `e`: Una ecuación en x, y, z con un signo =. Se acepta cualquier forma equivalente: se comprueba que se cumpla en los puntos del lugar geométrico. Ejemplos: `x^2 + y^2 + z^2 = 2z`, `x^2 + y^2 = 4`.
- `k`: Una de las opciones: "sph" (Esfera); "cyl" (Cilindro circular); "cone" (Cono); "par" (Paraboloide); "plane" (Plano). También se acepta el texto de la opción. Ejemplos: `sph`, `cyl`, `cone`, `par`, `plane`.

<!-- Área: Introducción a la programación -->

## Algoritmos

Notación del tema: [glosario](glosario.md#algoritmos).

| Id | Tipo | Respuesta |
|---|---|---|
| `ia-ipo` | Entrada, proceso y salida | Opción múltiple |
| `ia-order` | Ordenar los pasos | Texto corto: orden de líneas (letras) o número en otra base |
| `ia-follow` | Seguir un algoritmo | Salida de un programa (texto, línea por línea) |

### Entrada, proceso y salida (`ia-ipo`)

Los datos de entrada, el proceso y la salida de un problema de la vida diaria; qué dato no hace falta o cuál falta; y cuál de cuatro algoritmos en pseudocódigo lo resuelve.

**Ejemplo, nivel Básico** — `ia-ipo/1/7`

> Un algoritmo debe calcular el área de un rectángulo. ¿Cuáles son sus datos de entrada?

Respuesta: $\text{La base y la altura}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ia-ipo/4/7`

> ¿Cuál de estos algoritmos sirve para calcular el área de un rectángulo? (`b` y `h` son la base y la altura, y `area` es el área; `·` separa las líneas.)

Respuesta: $\text{Leer b | Leer h | area <- b * h | Escribir area}$ · 3 pasos de solución · 2 pistas

### Ordenar los pasos (`ia-order`)

Las líneas de un algoritmo en pseudocódigo vienen revueltas: escribir sus letras en un orden que funcione (entrada, proceso y salida; cada variable con valor antes de usarse). Se acepta cualquier orden válido.

**Ejemplo, nivel Básico** — `ia-order/1/7`

> - **A.** `Escribir "Doble: ", d`
> - **B.** `Leer n`
> - **C.** `d <- n * 2`
>
> Un algoritmo debe leer un número y escribir su doble. Sus líneas están revueltas: escribe sus letras en el orden correcto. (Las variables ya están definidas.)

Respuesta: $\text{B C A}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ia-order/4/7`

> - **A.** `Leer b`
> - **B.** `a <- b`
> - **C.** `Definir a, b, t Como Entero`
> - **D.** `Escribir "a = ", a, ", b = ", b`
> - **E.** `b <- t`
> - **F.** `t <- a`
> - **G.** `Leer a`
>
> Un algoritmo debe leer a y después b, intercambiar sus valores usando una variable auxiliar t y escribir los dos ya intercambiados. Sus líneas están revueltas: escribe sus letras en el orden correcto.

Respuesta: $\text{C G A F B E D}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las letras A, B, C, D en el orden correcto, cada una exactamente una vez, separadas por espacios o comas. Se acepta cualquier orden que haga lo que pide el problema. Ejemplos: `D C B A`.

### Seguir un algoritmo (`ia-follow`)

Qué escribe en pantalla un algoritmo en pseudocódigo con los datos que teclea el usuario: instrucciones en secuencia (minutos a horas, promedio, cifras, intercambio), decisiones (Si, SiNo, anidadas) y ciclos (Para, Mientras, centinela, máximo).

**Ejemplo, nivel Básico** — `ia-follow/1/7`

> - Cada `Leer` toma el siguiente dato que escribe el usuario, en orden. En la pantalla solo aparece lo que escribe el algoritmo con `Escribir` (no lo que teclea el usuario).
>
> Este algoritmo hace varias cuentas seguidas con la misma variable. Si el usuario escribe `2`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{x~=~26}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ia-follow/4/7`

> - Cada `Leer` toma el siguiente dato que escribe el usuario, en orden. En la pantalla solo aparece lo que escribe el algoritmo con `Escribir` (no lo que teclea el usuario).
>
> Este algoritmo va sumando los números del 1 al n y escribe cada suma parcial. Si el usuario escribe `4`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{1~3~6~10~} \\ \texttt{Total:~10}\end{array}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

## Datos y sistemas numéricos

Notación del tema: [glosario](glosario.md#datos-y-sistemas-numéricos).

| Id | Tipo | Respuesta |
|---|---|---|
| `in-base` | Sistemas numéricos | Texto corto: orden de líneas (letras) o número en otra base; número entero |
| `in-bits` | Bits y bytes | Número entero; texto corto: orden de líneas (letras) o número en otra base |
| `in-types` | Tipos de dato y ASCII | Opción múltiple; número entero |

### Sistemas numéricos (`in-base`)

Cambio entre binario, octal, decimal y hexadecimal: valor posicional, divisiones sucesivas, agrupar bits, pasar de hexadecimal a octal por binario y sumar en binario con acarreos.

**Ejemplo, nivel Básico** — `in-base/1/7`

> Escribe en decimal el número binario $101_{2}$.

Respuesta: $5$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `in-base/4/7`

> Escribe el número hexadecimal $\mathrm{FA2}_{16}$ en octal.

Respuesta: $7642_{8}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (texto corto: orden de líneas (letras) o número en otra base):

- `main`: Un número escrito en base 2: solo sus dígitos (0–1), sin importar mayúsculas ni ceros a la izquierda; se admite el prefijo 0b. Ejemplos: `1011`, `00001011`.

Campos de respuesta (número entero):

- `main`: Un número entero. Ejemplos: `42`.

### Bits y bytes (`in-bits`)

Cuántos valores caben en n bits, bits y bytes, el mayor número sin signo, cuántos bits necesita un número, la memoria de un texto y el rango con signo; complemento a dos y desbordamiento.

**Ejemplo, nivel Básico** — `in-bits/1/7`

> ¿Cuántos valores distintos se pueden guardar con 2 bits?

Respuesta: $4$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `in-bits/4/7`

> Escribe $-9$ en complemento a dos con 8 bits.

Respuesta: $11110111_{2}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número entero):

- `main`: Un número entero. Ejemplos: `42`.

### Tipos de dato y ASCII (`in-types`)

Qué tipo de dato (Entero, Real, Carácter, Lógico, Cadena) conviene para cada dato, el tipo de un valor o de una expresión en pseudocódigo, y los códigos ASCII de letras y dígitos.

**Ejemplo, nivel Básico** — `in-types/1/7`

> ¿Qué tipo de dato conviene para guardar la edad de una persona (en años cumplidos)?

Respuesta: $\text{Entero}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `in-types/4/7`

> ¿Qué tipo de dato conviene para guardar un número de teléfono (por ejemplo 5512345678)?

Respuesta: $\text{Cadena}$ · 2 pasos de solución · 2 pistas

Campos de respuesta (número entero):

- `main`: Un número entero. Ejemplos: `42`.

## Variables, asignación, entrada y salida

Notación del tema: [glosario](glosario.md#variables-asignación-entrada-y-salida).

| Id | Tipo | Respuesta |
|---|---|---|
| `iv-trace` | Rastrear asignaciones | Varios resultados, por partes |
| `iv-io` | Leer y Escribir | Salida de un programa (texto, línea por línea) |
| `iv-errors` | Errores con variables | Opción múltiple |

### Rastrear asignaciones (`iv-trace`)

El valor final de cada variable después de una secuencia de asignaciones en pseudocódigo: copias entre variables, x <- x + 1, el intercambio con variable auxiliar (y el que falla sin ella), trunc y MOD, y Leer.

**Ejemplo, nivel Básico** — `iv-trace/1/7`

> ¿Qué valor tiene cada variable al terminar el algoritmo?

Respuesta: $\begin{aligned}&\texttt{a} = 2 \\ &\texttt{b} = 6\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `iv-trace/4/7`

> Si el usuario escribe `3`, `20` y luego `20`, ¿qué valor tiene cada variable al terminar el algoritmo?

Respuesta: $\begin{aligned}&\texttt{a} = 6 \\ &\texttt{b} = 23 \\ &\texttt{c} = 3\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `x`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `y`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Leer y Escribir (`iv-io`)

Qué escribe en pantalla un algoritmo que lee datos y los escribe: texto entre comillas frente al valor de una variable, valores separados por comas (pegados), Sin Saltar, el orden de los Leer, leer dos veces la misma variable y copias.

**Ejemplo, nivel Básico** — `iv-io/1/7`

> - Cada `Leer` toma el siguiente dato que escribe el usuario, en orden. En la pantalla solo aparece lo que escribe el algoritmo con `Escribir`.
>
> Este algoritmo lee la edad de una persona. Si el usuario escribe `39`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{Edad:~39} \\ \texttt{Edad~+~5:~44}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `iv-io/4/7`

> - Cada `Leer` toma el siguiente dato que escribe el usuario, en orden. En la pantalla solo aparece lo que escribe el algoritmo con `Escribir`.
>
> Este algoritmo lee tres datos en dos variables. Si el usuario escribe `2`, `5` y luego `15`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{2-5~15-5~20} \\ \texttt{x15}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Errores con variables (`iv-errors`)

Nombres de variable válidos, asignaciones que no corresponden al tipo (Entero, Real, Caracter, Cadena, Logico), la línea con el error en un algoritmo corto y el tipo con que hay que definir una variable.

**Ejemplo, nivel Básico** — `iv-errors/1/7`

> ¿Cuál de estos **NO** es un nombre válido para una variable?

Respuesta: $\text{num-hijos}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `iv-errors/4/7`

> - **1.** `Leer a`
> - **2.** `Leer b`
> - **3.** `prom <- (a + b) / 2`
>
> ¿Con qué tipo hay que definir la variable `prom` para que este fragmento funcione? (Las variables que se leen son enteras.)

Respuesta: $\text{Real}$ · 2 pasos de solución · 2 pistas

## Operadores y expresiones

Notación del tema: [glosario](glosario.md#operadores-y-expresiones).

| Id | Tipo | Respuesta |
|---|---|---|
| `io-eval` | Evaluar expresiones | Número exacto |
| `io-logic` | Condiciones: verdadero o falso | Varios resultados, por partes; opción múltiple |
| `io-formula` | De la fórmula a la expresión | Opción múltiple |

### Evaluar expresiones (`io-eval`)

El valor de una expresión aritmética en pseudocódigo, una operación a la vez: precedencia de * sobre +, paréntesis, trunc (división sin decimales) y MOD (residuo), con variables.

**Ejemplo, nivel Básico** — `io-eval/1/7`

> ¿Cuánto vale la expresión `5 + 4 * 7`?

Respuesta: $33$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `io-eval/4/7`

> Si `m = 7`, `n = 11` y `p = 21`, ¿cuánto vale la expresión `trunc((7 + m) / 4) - (p + (9 - n) * p)`?

Respuesta: $24$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Condiciones: verdadero o falso (`io-logic`)

Si una condición en pseudocódigo es verdadera o falsa: comparaciones (=, <>, <, >=), Y, O, NO, Y antes que O, MOD para par o múltiplo; y en Difícil, la condición que dice una frase («x está entre 1 y 10»), con un contraejemplo para cada opción equivocada.

**Ejemplo, nivel Básico** — `io-logic/1/7`

> Si `x = 14`, `y = 15` y `z = 5`, indica si cada condición es verdadera o falsa.

Respuesta: $\begin{aligned}&\text{Condición 1: falsa} \\ &\text{Condición 2: verdadera} \\ &\text{Condición 3: falsa}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `io-logic/4/7`

> ¿Qué condición es verdadera exactamente cuando `n` es par?

Respuesta: $\text{n MOD 2 = 0}$ · 2 pasos de solución · 2 pistas

Campos de respuesta (varios resultados, por partes):

- `c1`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.
- `c2`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.
- `c3`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.

### De la fórmula a la expresión (`io-formula`)

Escribir una fórmula matemática en una sola línea en pseudocódigo (paréntesis del numerador y del denominador, productos con *, potencias con ^ y raíz con raiz) y, en Difícil, también al revés: qué fórmula calcula una expresión.

**Ejemplo, nivel Básico** — `io-formula/1/7`

> ¿Cómo se escribe en una sola línea, en pseudocódigo, la fórmula $\frac{a + b}{2}$ (el promedio de dos números)?

Respuesta: $\frac{a + b}{2}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `io-formula/4/7`

> ¿Cómo se escribe en una sola línea, en pseudocódigo, la fórmula $\dfrac{a}{\;\dfrac{b}{c}\;}$ (un número entre un cociente)?

Respuesta: $\dfrac{a}{\;\dfrac{b}{c}\;}$ · 2 pasos de solución · 2 pistas

## Diagramas de flujo

Notación del tema: [glosario](glosario.md#diagramas-de-flujo).

| Id | Tipo | Respuesta |
|---|---|---|
| `fc-symbols` | Símbolos del diagrama de flujo | Opción múltiple; varios resultados, por partes |
| `fc-read` | Leer un diagrama de flujo | Salida de un programa (texto, línea por línea) |
| `fc-convert` | Del diagrama al pseudocódigo | Opción múltiple; varios resultados, por partes |

### Símbolos del diagrama de flujo (`fc-symbols`)

Qué indica cada símbolo de un diagrama de flujo (óvalo, paralelogramo, rectángulo y rombo), cuál está dibujado con la forma equivocada y, en Difícil, cuántas decisiones y cuántos caminos de Inicio a Fin tiene.

**Ejemplo, nivel Básico** — `fc-symbols/1/7`

> ¿Qué indica el símbolo marcado con **A** en este diagrama de flujo?

Respuesta: $\text{El inicio o el fin del algoritmo}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fc-symbols/4/7`

> En este diagrama de flujo, ¿cuántas decisiones (rombos) hay y cuántos caminos distintos se pueden recorrer de Inicio a Fin? (Se cuentan los caminos del dibujo, siguiendo las flechas, sin fijarse en los datos.)

Respuesta: $\begin{aligned}&\text{Rombos: } 1 \\ &\text{Caminos: } 2\end{aligned}$ · 2 pasos de solución · 2 pistas

Campos de respuesta (varios resultados, por partes):

- `a`: Una de las opciones: "a" (El inicio o el fin del algoritmo); "b" (Leer o escribir datos (entrada o salida)); "c" (Un cálculo o una asignación (proceso)); "d" (Una pregunta con dos salidas, Sí y No (decisión)). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `b`: Una de las opciones: "a" (El inicio o el fin del algoritmo); "b" (Leer o escribir datos (entrada o salida)); "c" (Un cálculo o una asignación (proceso)); "d" (Una pregunta con dos salidas, Sí y No (decisión)). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `c`: Una de las opciones: "a" (El inicio o el fin del algoritmo); "b" (Leer o escribir datos (entrada o salida)); "c" (Un cálculo o una asignación (proceso)); "d" (Una pregunta con dos salidas, Sí y No (decisión)). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Leer un diagrama de flujo (`fc-read`)

Qué escribe en pantalla el algoritmo de un diagrama de flujo con los datos dados, siguiendo las flechas y decidiendo en cada rombo; la solución resalta el camino y da el mismo algoritmo en pseudocódigo y en los cinco lenguajes.

**Ejemplo, nivel Básico** — `fc-read/1/7`

> Este diagrama de flujo decide si una calificación (de 0 a 10) aprueba; se aprueba con 6 o más. Si el usuario escribe `7`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{Aprobado}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fc-read/4/7`

> Este diagrama de flujo dice si un año es bisiesto: múltiplo de 4 pero no de 100, o múltiplo de 400. Si el usuario escribe `2000`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{Bisiesto}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Del diagrama al pseudocódigo (`fc-convert`)

Pasar de un diagrama de flujo a su pseudocódigo: qué va en un símbolo vacío, qué va en cada rama del Si (Sí es Entonces, No es SiNo), la condición contraria cuando las ramas están al revés (ley de De Morgan) y, en Difícil, dos huecos con decisiones anidadas.

**Ejemplo, nivel Básico** — `fc-convert/1/7`

> Este diagrama de flujo decide si una calificación (de 0 a 10) aprueba; se aprueba con 6 o más. ¿Qué instrucción va en el símbolo marcado con `?`? (Abajo está el mismo algoritmo en pseudocódigo.)

Respuesta: $\texttt{Leer cal}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fc-convert/4/7`

> - **1.** `Algoritmo MayorDeTres`
> - **2.** `    Definir a, b, c Como Entero`
> - **3.** `    Leer a`
> - **4.** `    Leer b`
> - **5.** `    Leer c`
> - **6.** `    Si a >= b Entonces`
> - **7.** `        Si ________ (A) Entonces`
> - **8.** `            Escribir a`
> - **9.** `        SiNo`
> - **10.** `            Escribir c`
> - **11.** `        FinSi`
> - **12.** `    SiNo`
> - **13.** `        Si b >= c Entonces`
> - **14.** `            Escribir b`
> - **15.** `        SiNo`
> - **16.** `            ________ (B)`
> - **17.** `        FinSi`
> - **18.** `    FinSi`
> - **19.** `FinAlgoritmo`
>
> Este diagrama de flujo escribe el mayor de tres números. En su pseudocódigo (en los datos) faltan dos cosas: la condición del Si de adentro (A) y una instrucción (B). ¿Qué va en cada hueco?

Respuesta: $\begin{aligned}&\text{Hueco A: } \text{a >= c} \\ &\text{Hueco B: } \text{Escribir c}\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (varios resultados, por partes):

- `a`: Una de las opciones: "a" (`a < c`); "b" (`a >= c`); "c" (`a >= b`); "d" (`a > c`). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `b`: Una de las opciones: "a" (`Escribir a`); "b" (`Escribir c`); "c" (`Escribir b`). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.

## Decisiones

Notación del tema: [glosario](glosario.md#decisiones).

| Id | Tipo | Respuesta |
|---|---|---|
| `id-output` | ¿Qué escribe? Decisiones | Salida de un programa (texto, línea por línea) |
| `id-branch` | ¿Qué datos llegan a cada rama? | Opción múltiple |
| `id-cond` | Completar la condición | Opción múltiple |

### ¿Qué escribe? Decisiones (`id-output`)

Qué escribe un algoritmo con decisiones (Si, SiNo, anidadas, en cadena, Segun) con los datos dados; la solución explica cada condición con los valores y resalta el camino en el diagrama de flujo.

**Ejemplo, nivel Básico** — `id-output/1/7`

> El algoritmo decide si una calificación (de 0 a 10) aprueba; se aprueba con 6 o más. Si el usuario escribe `7`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{Aprobado}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `id-output/4/7`

> El algoritmo dice si un año es bisiesto: múltiplo de 4 pero no de 100, o múltiplo de 400. Si el usuario escribe `2000`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{Bisiesto}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Qué datos llegan a cada rama? (`id-branch`)

Con cuál de cuatro datos un algoritmo con decisiones escribe un mensaje y, en Intermedio, para qué valores llega a una rama (en una cadena de SiNo Si, las condiciones de arriba tuvieron que ser falsas).

**Ejemplo, nivel Básico** — `id-branch/1/7`

> El algoritmo decide si una calificación (de 0 a 10) aprueba; se aprueba con 6 o más. ¿Con cuál de estos datos escribe `Aprobado`?

Respuesta: $\texttt{cal = 7}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `id-branch/4/7`

> El algoritmo revisa tres cosas de un número, cada una por separado: si es par, si es múltiplo de 5 y si es mayor que 50. ¿Con cuál de estos datos escribe `Mayor que 50`?

Respuesta: $\texttt{n = 77}$ · 2 pasos de solución · 2 pistas

### Completar la condición (`id-cond`)

La condición de un Si que hace lo que se pide: límites incluidos o no (>= contra >), MOD para par, múltiplo o última cifra, rangos con Y y O, y en Difícil año bisiesto, desigualdad del triángulo y la ley de De Morgan; cada opción equivocada se refuta con un contraejemplo.

**Ejemplo, nivel Básico** — `id-cond/1/7`

> - **1.** `Algoritmo Saldo`
> - **2.** `    Definir saldo Como Entero`
> - **3.** `    Leer saldo`
> - **4.** `    Si ________ Entonces`
> - **5.** `        Escribir "Debes dinero"`
> - **6.** `    SiNo`
> - **7.** `        Escribir "Todo bien"`
> - **8.** `    FinSi`
> - **9.** `FinAlgoritmo`
>
> Este algoritmo escribe `"Debes dinero"` si el saldo es negativo. ¿Qué condición va en el hueco `________`?

Respuesta: $\texttt{saldo < 0}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `id-cond/4/7`

> - **1.** `Algoritmo SinCeros`
> - **2.** `    Definir a, b Como Entero`
> - **3.** `    Leer a`
> - **4.** `    Leer b`
> - **5.** `    Si ________ Entonces`
> - **6.** `        Escribir "Ninguno es cero"`
> - **7.** `    SiNo`
> - **8.** `        Escribir "Hay un cero"`
> - **9.** `    FinSi`
> - **10.** `FinAlgoritmo`
>
> Este algoritmo escribe `"Ninguno es cero"` si ni `a` ni `b` valen 0. ¿Qué condición va en el hueco `________`?

Respuesta: $\texttt{a <> 0 Y b <> 0}$ · 5 pasos de solución · 2 pistas

## Estructuras de repetición

Notación del tema: [glosario](glosario.md#estructuras-de-repetición).

| Id | Tipo | Respuesta |
|---|---|---|
| `ir-count` | ¿Cuántas vueltas da? | Número exacto |
| `ir-trace` | Prueba de escritorio de un ciclo | Salida de un programa (texto, línea por línea) |
| `ir-acc` | Contadores y acumuladores | Opción múltiple |

### ¿Cuántas vueltas da? (`ir-count`)

Cuántas vueltas da un ciclo Para, Mientras o Repetir: límites incluidos o no, Con Paso hacia arriba y hacia abajo, contadores que se multiplican o se dividen, Repetir que da al menos una vuelta y ciclos anidados; la solución rastrea el ciclo en una tabla.

**Ejemplo, nivel Básico** — `ir-count/1/7`

> ¿Cuántas vueltas da el ciclo de este algoritmo (cuántas veces se ejecuta su cuerpo)?

Respuesta: $4$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ir-count/4/7`

> ¿Cuántos asteriscos escribe en total?

Respuesta: $3$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Prueba de escritorio de un ciclo (`ir-trace`)

Qué escribe un algoritmo con un ciclo con los datos dados: cuenta regresiva, tablas, centinela con Repetir, paso, cifras de un número, mayor, Fibonacci, Euclides, Collatz y ciclos anidados; la solución es la tabla de rastreo vuelta por vuelta.

**Ejemplo, nivel Básico** — `ir-trace/1/7`

> El algoritmo hace una cuenta regresiva. Si el usuario escribe `3`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{3} \\ \texttt{2} \\ \texttt{1} \\ \texttt{Despegue}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ir-trace/4/7`

> El algoritmo aplica la regla de Collatz (mitad si es par, triple más uno si es impar) hasta llegar a 1. Si el usuario escribe `40`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{20} \\ \texttt{10} \\ \texttt{5} \\ \texttt{16} \\ \texttt{8} \\ \texttt{4} \\ \texttt{2} \\ \texttt{1} \\ \texttt{Pasos:~8}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Contadores y acumuladores (`ir-acc`)

Completar un ciclo: la actualización de un contador o un acumulador, su valor inicial (0 para sumar, 1 para multiplicar, el primer dato para el mayor), la condición de un Mientras o de un Hasta Que y el límite de un Para; cada opción equivocada se refuta ejecutándola con datos de prueba.

**Ejemplo, nivel Básico** — `ir-acc/1/7`

> - **1.** `Algoritmo Restas`
> - **2.** `    Definir n, cuantos Como Entero`
> - **3.** `    Leer n`
> - **4.** `    cuantos <- 0`
> - **5.** `    Mientras n > 0 Hacer`
> - **6.** `        n <- n - 2`
> - **7.** `        cuantos <- ________`
> - **8.** `    FinMientras`
> - **9.** `    Escribir cuantos`
> - **10.** `FinAlgoritmo`
>
> Este algoritmo cuenta cuántas veces se le puede restar 2 a un número antes de que llegue a 0 o menos. ¿Qué va en el hueco `________`?

Respuesta: $\texttt{cuantos + 1}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ir-acc/4/7`

> - **1.** `Algoritmo SumaCifras`
> - **2.** `    Definir n, suma Como Entero`
> - **3.** `    Leer n`
> - **4.** `    suma <- 0`
> - **5.** `    Mientras n > 0 Hacer`
> - **6.** `        suma <- suma + n MOD 10`
> - **7.** `        n <- ________`
> - **8.** `    FinMientras`
> - **9.** `    Escribir suma`
> - **10.** `FinAlgoritmo`
>
> Este algoritmo suma las cifras de un número. ¿Qué va en el hueco `________`?

Respuesta: $\texttt{trunc(n / 10)}$ · 5 pasos de solución · 2 pistas

## Subprocesos

Notación del tema: [glosario](glosario.md#subprocesos).

| Id | Tipo | Respuesta |
|---|---|---|
| `is-call` | ¿Qué escribe? Subprocesos | Salida de un programa (texto, línea por línea) |
| `is-params` | Parámetros y argumentos | Opción múltiple |
| `is-write` | Completar el subproceso | Opción múltiple |

### ¿Qué escribe? Subprocesos (`is-call`)

Qué escribe un algoritmo que llama a funciones y subprocesos con los datos dados: fórmulas, funciones con Si o con ciclos, llamadas dentro de un ciclo, llamadas anidadas, SubProceso que escribe y parámetros que se modifican; la solución es la tabla de llamadas con lo que recibe y regresa cada una.

**Ejemplo, nivel Básico** — `is-call/1/7`

> El algoritmo usa la función `doble`. Si el usuario escribe `2`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{4} \\ \texttt{6}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `is-call/4/7`

> El algoritmo usa el subproceso `muestra`. Si el usuario escribe `5` y luego `3`, ¿qué escribe en la pantalla?

Respuesta: $\begin{array}{l}\texttt{3~-~5} \\ \texttt{8~-~5}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Parámetros y argumentos (`is-params`)

Qué valor recibe cada parámetro: los argumentos se calculan y se asignan por posición (no por nombre), el paso por valor (lo que un subproceso le hace a su parámetro no cambia la variable original) y cuál llamada está bien escrita (número de argumentos, un SubProceso no regresa valor).

**Ejemplo, nivel Básico** — `is-params/1/7`

> - **1.** `Funcion resultado <- area(base, alto)`
> - **2.** `    // base: Entero, alto: Entero; regresa Entero`
> - **3.** `    Definir resultado Como Entero`
> - **4.** `    resultado <- base * alto`
> - **5.** `FinFuncion`
> - **6.** `Algoritmo Parametros`
> - **7.** `    Definir x, y Como Entero`
> - **8.** `    Leer x`
> - **9.** `    Leer y`
> - **10.** `    Escribir area(2 * y, x)`
> - **11.** `FinAlgoritmo`
>
> La función `area` calcula el área de un rectángulo. Si el usuario escribe `2` y luego `12`, ¿qué valor recibe el parámetro `base` en la llamada `area(2 * y, x)`?

Respuesta: $\text{24}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `is-params/4/7`

> - **1.** `Funcion resultado <- area(base, alto)`
> - **2.** `    // base: Entero, alto: Entero; regresa Entero`
> - **3.** `    Definir resultado Como Entero`
> - **4.** `    resultado <- base * alto`
> - **5.** `FinFuncion`
> - **6.** `SubProceso linea(n)`
> - **7.** `    Definir k Como Entero`
> - **8.** `    Para k <- 1 Hasta n Hacer`
> - **9.** `        Escribir "*" Sin Saltar`
> - **10.** `    FinPara`
> - **11.** `    Escribir ""`
> - **12.** `FinSubProceso`
> - **13.** `Algoritmo Llamadas`
> - **14.** `    Definir x, a Como Entero`
> - **15.** `    Leer a`
> - **16.** `    x <- area(a, 9)`
> - **17.** `    Escribir x`
> - **18.** `    linea(a)`
> - **19.** `FinAlgoritmo`
>
> Con los subprocesos de este algoritmo, ¿cuál de estas instrucciones está bien escrita?

Respuesta: $\texttt{linea(7)}$ · 4 pasos de solución · 2 pistas

### Completar el subproceso (`is-write`)

Completar un algoritmo con subprocesos: la fórmula que regresa una función, la llamada con sus argumentos en orden, el límite o el valor inicial de un ciclo dentro de la función y la condición de un Si; cada opción equivocada se refuta ejecutándola con datos de prueba.

**Ejemplo, nivel Básico** — `is-write/1/7`

> - **1.** `Funcion resultado <- area(base, alto)`
> - **2.** `    // base: Entero, alto: Entero; regresa Entero`
> - **3.** `    Definir resultado Como Entero`
> - **4.** `    resultado <- ________`
> - **5.** `FinFuncion`
> - **6.** `Algoritmo Area`
> - **7.** `    Definir x, y Como Entero`
> - **8.** `    Leer x`
> - **9.** `    Leer y`
> - **10.** `    Escribir area(x, y)`
> - **11.** `FinAlgoritmo`
>
> Este algoritmo usa la función `area`, que debe regresar el área de un rectángulo. ¿Qué va en el hueco `________`?

Respuesta: $\texttt{base * alto}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `is-write/4/7`

> - **1.** `Funcion resultado <- divisores(n)`
> - **2.** `    // n: Entero; regresa Entero`
> - **3.** `    Definir resultado Como Entero`
> - **4.** `    Definir k, c Como Entero`
> - **5.** `    c <- 0`
> - **6.** `    Para k <- 1 Hasta n Hacer`
> - **7.** `        Si n MOD k = 0 Entonces`
> - **8.** `            c <- c + 1`
> - **9.** `        FinSi`
> - **10.** `    FinPara`
> - **11.** `    resultado <- c`
> - **12.** `FinFuncion`
> - **13.** `Algoritmo Primo`
> - **14.** `    Definir a Como Entero`
> - **15.** `    Leer a`
> - **16.** `    Si ________ Entonces`
> - **17.** `        Escribir "Primo"`
> - **18.** `    SiNo`
> - **19.** `        Escribir "No primo"`
> - **20.** `    FinSi`
> - **21.** `FinAlgoritmo`
>
> Este algoritmo dice si un número es primo con la función `divisores`, que cuenta los divisores de su parámetro (un primo tiene exactamente dos: 1 y él mismo). ¿Qué va en el hueco `________`?

Respuesta: $\texttt{divisores(a) = 2}$ · 5 pasos de solución · 2 pistas

## Del pseudocódigo al lenguaje

Notación del tema: [glosario](glosario.md#del-pseudocódigo-al-lenguaje).

| Id | Tipo | Respuesta |
|---|---|---|
| `it-line` | La línea equivalente | Opción múltiple |
| `it-errors` | Encuentra el error | Opción múltiple |
| `it-write` | Traducir a código | Función en C, C++ o Java (verificada con casos de prueba) |

### La línea equivalente (`it-line`)

Elegir, en el lenguaje que se elija (C, C++, Java, Python o Rust), la línea que traduce una instrucción del pseudocódigo: Escribir, Leer y asignaciones; fórmulas con trunc y MOD; la condición de un Si o de un Mientras; el encabezado de un Para. Las opciones equivocadas hacen otra cosa o tienen un error típico del lenguaje, y cada una se explica.

**Ejemplo, nivel Básico** — `it-line/1/7`

> - Las opciones se ven en el lenguaje de la pestaña que elijas (C, C++, Java, Python o Rust).
>
> Al programa le falta la línea que traduce `Escribir "Resultado: ", res`. ¿Cuál va en el hueco?

Respuesta: $\texttt{printf("Resultado:~\%d\textbackslash{}n",~res);}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `it-line/4/7`

> - Las opciones se ven en el lenguaje de la pestaña que elijas (C, C++, Java, Python o Rust).
>
> Al programa le falta la línea que traduce `Para i <- n Hasta 1 Con Paso -1 Hacer`. ¿Cuál va en el hueco?

Respuesta: $\texttt{for~(int~i~=~n;~i~>=~1;~i--)~\{}$ · 3 pasos de solución · 2 pistas

### Encuentra el error (`it-errors`)

Encontrar la línea con un error típico en un programa escrito en el lenguaje que se elija: punto y coma, = contra ==, paréntesis, dos puntos y sangría en Python, MOD, <> o <- del pseudocódigo, división entera, range que no incluye el límite, scanf sin &, cin al revés, mayúsculas. La solución explica el error y da la línea corregida.

**Ejemplo, nivel Básico** — `it-errors/1/7`

> - Cada lenguaje tiene su propio error: cambia de pestaña para ver el programa en otro.
>
> En el lenguaje que elijas, una línea del programa tiene un error típico: no compila, falla al ejecutarse o no hace lo que dice el pseudocódigo. ¿Cuál es?

Respuesta: $\texttt{printf("Resultado:~\%d\textbackslash{}n",~res)}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `it-errors/4/7`

> - Cada lenguaje tiene su propio error: cambia de pestaña para ver el programa en otro.
>
> En el lenguaje que elijas, una línea del programa tiene un error típico: no compila, falla al ejecutarse o no hace lo que dice el pseudocódigo. ¿Cuál es?

Respuesta: $\texttt{scanf("\%d",~p);}$ · 4 pasos de solución · 2 pistas

### Traducir a código (`it-write`)

Traducir una función del pseudocódigo al lenguaje que se elija (C, C++, Java, Python o Rust), con plantilla guiada: la firma ya escrita y el pseudocódigo que falta como comentarios. Se califica ejecutándola con casos de prueba. Básico: una fórmula (falta una línea); normal: una decisión; intermedio: un ciclo con acumulador; difícil: ciclo y decisión, sin nada traducido.

**Ejemplo, nivel Básico** — `it-write/1/7`

> - **1.** `Funcion resultado <- perimetro(a, b)`
> - **2.** `    // a: Entero, b: Entero; regresa Entero`
> - **3.** `    Definir resultado Como Entero`
> - **4.** `    Definir p Como Entero`
> - **5.** `    p <- 2 * (a + b)`
> - **6.** `    resultado <- p`
> - **7.** `FinFuncion`
>
> Traduce la función `perimetro` del pseudocódigo al lenguaje que elijas. En el editor está la plantilla: la firma y lo ya traducido; lo que falta está como comentarios. Por ejemplo, `perimetro(1, 29)` regresa `60` y `perimetro(16, 10)` regresa `52`. Se prueba con 6 casos.

Respuesta: $\begin{array}{l}\texttt{perimetro(1,~29)}\;\to\;\texttt{60} \\[2pt] \texttt{perimetro(16,~10)}\;\to\;\texttt{52} \\[2pt] \texttt{perimetro(1,~1)}\;\to\;\texttt{4} \\[2pt] \texttt{perimetro(0,~5)}\;\to\;\texttt{10} \\[2pt] \texttt{perimetro(12,~7)}\;\to\;\texttt{38} \\[2pt] \texttt{perimetro(100,~3)}\;\to\;\texttt{206}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `it-write/4/7`

> - **1.** `Funcion resultado <- cuentaMultiplos(n, k)`
> - **2.** `    // n: Entero, k: Entero; regresa Entero`
> - **3.** `    Definir resultado Como Entero`
> - **4.** `    Definir c Como Entero`
> - **5.** `    c <- 0`
> - **6.** `    Definir i Como Entero`
> - **7.** `    Para i <- 1 Hasta n Hacer`
> - **8.** `        Si i MOD k = 0 Entonces`
> - **9.** `            c <- c + 1`
> - **10.** `        FinSi`
> - **11.** `    FinPara`
> - **12.** `    resultado <- c`
> - **13.** `FinFuncion`
>
> Traduce la función `cuentaMultiplos` del pseudocódigo al lenguaje que elijas. En el editor está la plantilla: la firma, con todo el pseudocódigo como comentarios. Por ejemplo, `cuentaMultiplos(7, 9)` regresa `0` y `cuentaMultiplos(30, 9)` regresa `3`. Se prueba con 6 casos.

Respuesta: $\begin{array}{l}\texttt{cuentaMultiplos(7,~9)}\;\to\;\texttt{0} \\[2pt] \texttt{cuentaMultiplos(30,~9)}\;\to\;\texttt{3} \\[2pt] \texttt{cuentaMultiplos(1,~1)}\;\to\;\texttt{1} \\[2pt] \texttt{cuentaMultiplos(10,~3)}\;\to\;\texttt{3} \\[2pt] \texttt{cuentaMultiplos(12,~9)}\;\to\;\texttt{1} \\[2pt] \texttt{cuentaMultiplos(30,~5)}\;\to\;\texttt{6}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función segundos en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

int segundos(int h, int m) {
    int t;
    // t <- h * 3600 + m * 60
    return t;
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

## Primeros programas

Notación del tema: [glosario](glosario.md#primeros-programas).

| Id | Tipo | Respuesta |
|---|---|---|
| `ip-seq` | Cálculos en secuencia | Función en C, C++ o Java (verificada con casos de prueba) |
| `ip-dec` | Programas con decisiones | Función en C, C++ o Java (verificada con casos de prueba) |
| `ip-loop` | Programas con ciclos | Función en C, C++ o Java (verificada con casos de prueba) |

### Cálculos en secuencia (`ip-seq`)

Escribir, en el lenguaje que se elija, una función que calcula con una fórmula: perímetro, minutos, cambio, promedio (básico, con los pasos en la plantilla); precio con descuento, grados Fahrenheit, horas, área (normal e intermedio); minutos sobrantes, cifras al revés, suma de cifras, billetes (difícil, sin guía). Se califica con casos de prueba.

**Ejemplo, nivel Básico** — `ip-seq/1/7`

> - La plantilla del editor trae la firma y los pasos, como comentarios, en el lenguaje que elijas.
> - Ejemplo: `perimetro(2, 20)` devuelve `44`.
> - Ejemplo: `perimetro(11, 7)` devuelve `36`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `perimetro`, que regresa el perímetro de un rectángulo: `2 × (base + altura)`.

Respuesta: $\begin{array}{l}\texttt{perimetro(2,~20)}\;\to\;\texttt{44} \\[2pt] \texttt{perimetro(11,~7)}\;\to\;\texttt{36} \\[2pt] \texttt{perimetro(10,~10)}\;\to\;\texttt{40} \\[2pt] \texttt{perimetro(1,~1)}\;\to\;\texttt{4} \\[2pt] \texttt{perimetro(25,~3)}\;\to\;\texttt{56} \\[2pt] \texttt{perimetro(0,~5)}\;\to\;\texttt{10}\end{array}$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `ip-seq/4/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `minutosSobrantes(3904)` devuelve `5`.
> - Ejemplo: `minutosSobrantes(49014)` devuelve `36`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `minutosSobrantes`, que regresa los minutos que sobran después de quitar las horas completas: de 3725 segundos (1 h, 2 min, 5 s) regresa 2.

Respuesta: $\begin{array}{l}\texttt{minutosSobrantes(3904)}\;\to\;\texttt{5} \\[2pt] \texttt{minutosSobrantes(49014)}\;\to\;\texttt{36} \\[2pt] \texttt{minutosSobrantes(3725)}\;\to\;\texttt{2} \\[2pt] \texttt{minutosSobrantes(0)}\;\to\;\texttt{0} \\[2pt] \texttt{minutosSobrantes(59)}\;\to\;\texttt{0} \\[2pt] \texttt{minutosSobrantes(60)}\;\to\;\texttt{1} \\[2pt] \texttt{minutosSobrantes(3600)}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función aMinutos en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

int aMinutos(int horas, int minutos) {
    // 1. Multiplica las horas por 60.
    // 2. Suma los minutos.
    // 3. Regresa el total.
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Programas con decisiones (`ip-dec`)

Escribir, en el lenguaje que se elija, una función con decisiones: mayor, menor, par, aprobado (básico, con los pasos en la plantilla); valor absoluto, signo, mayor de tres, clasificar, descuento (normal e intermedio); año bisiesto, tarifa por edad, cuadrante, el de en medio (difícil, sin guía). Se califica con casos de prueba.

**Ejemplo, nivel Básico** — `ip-dec/1/7`

> - La plantilla del editor trae la firma y los pasos, como comentarios, en el lenguaje que elijas.
> - Ejemplo: `mayor(1, 48)` devuelve `48`.
> - Ejemplo: `mayor(-11, 4)` devuelve `4`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `mayor`, que regresa el mayor de `a` y `b`.

Respuesta: $\begin{array}{l}\texttt{mayor(1,~48)}\;\to\;\texttt{48} \\[2pt] \texttt{mayor(-11,~4)}\;\to\;\texttt{4} \\[2pt] \texttt{mayor(100,~99)}\;\to\;\texttt{100} \\[2pt] \texttt{mayor(-5,~-2)}\;\to\;\texttt{-2} \\[2pt] \texttt{mayor(0,~-1)}\;\to\;\texttt{0} \\[2pt] \texttt{mayor(3,~3)}\;\to\;\texttt{3}\end{array}$ · 3 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `ip-dec/4/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `bisiesto(2024)` devuelve `1`.
> - Ejemplo: `bisiesto(2001)` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `bisiesto`, que regresa 1 si el año es bisiesto y 0 si no: es bisiesto si es múltiplo de 4 pero no de 100, o si es múltiplo de 400.

Respuesta: $\begin{array}{l}\texttt{bisiesto(2024)}\;\to\;\texttt{1} \\[2pt] \texttt{bisiesto(2001)}\;\to\;\texttt{0} \\[2pt] \texttt{bisiesto(4)}\;\to\;\texttt{1} \\[2pt] \texttt{bisiesto(1900)}\;\to\;\texttt{0} \\[2pt] \texttt{bisiesto(2000)}\;\to\;\texttt{1} \\[2pt] \texttt{bisiesto(2100)}\;\to\;\texttt{0} \\[2pt] \texttt{bisiesto(2400)}\;\to\;\texttt{1}\end{array}$ · 3 pasos de solución · 1 pistas

Campos de respuesta:

- `main`: El código de la función menor en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

int menor(int a, int b) {
    // 1. Si a es menor que b, regresa a.
    // 2. Si no, regresa b.
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Programas con ciclos (`ip-loop`)

Escribir, en el lenguaje que se elija, una función con un ciclo: suma de 1 a n, contar, tabla de multiplicar, factorial (básico, con los pasos en la plantilla); potencia, suma de pares, cuenta regresiva, múltiplos, suma de cuadrados (normal e intermedio); cifras, número al revés, primos, máximo común divisor, divisores (difícil, sin guía). Se califica con casos de prueba.

**Ejemplo, nivel Básico** — `ip-loop/1/7`

> - La plantilla del editor trae la firma y los pasos, como comentarios, en el lenguaje que elijas.
> - Ejemplo: `sumaHasta(4)` devuelve `10`.
> - Ejemplo: `sumaHasta(30)` devuelve `465`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `sumaHasta`, que regresa la suma 1 + 2 + … + `n` (`n` ≥ 0), usando un ciclo.

Respuesta: $\begin{array}{l}\texttt{sumaHasta(4)}\;\to\;\texttt{10} \\[2pt] \texttt{sumaHasta(30)}\;\to\;\texttt{465} \\[2pt] \texttt{sumaHasta(100)}\;\to\;\texttt{5050} \\[2pt] \texttt{sumaHasta(0)}\;\to\;\texttt{0} \\[2pt] \texttt{sumaHasta(1)}\;\to\;\texttt{1} \\[2pt] \texttt{sumaHasta(2)}\;\to\;\texttt{3}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ip-loop/4/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `cuentaCifras(155)` devuelve `3`.
> - Ejemplo: `cuentaCifras(97921)` devuelve `5`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `cuentaCifras`, que regresa cuántas cifras tiene `n` (`n` ≥ 1).

Respuesta: $\begin{array}{l}\texttt{cuentaCifras(155)}\;\to\;\texttt{3} \\[2pt] \texttt{cuentaCifras(97921)}\;\to\;\texttt{5} \\[2pt] \texttt{cuentaCifras(1000000)}\;\to\;\texttt{7} \\[2pt] \texttt{cuentaCifras(1)}\;\to\;\texttt{1} \\[2pt] \texttt{cuentaCifras(9)}\;\to\;\texttt{1} \\[2pt] \texttt{cuentaCifras(10)}\;\to\;\texttt{2} \\[2pt] \texttt{cuentaCifras(100)}\;\to\;\texttt{3}\end{array}$ · 3 pasos de solución · 1 pistas

Campos de respuesta:

- `main`: El código de la función cuentaHasta en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 5 casos de prueba. Ejemplos: `#include <stdio.h>

void cuentaHasta(int n) {
    // 1. Recorre i de 1 a n (incluido).
    // 2. Antes de cada número, menos el primero, escribe un espacio.
    // 3. Escribe i sin cambiar de renglón.
    // 4. Al terminar el ciclo, cambia de renglón.
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

<!-- Área: Programación 1 -->

## Tipos, operadores y expresiones

Notación del tema: [glosario](glosario.md#tipos-operadores-y-expresiones).

| Id | Tipo | Respuesta |
|---|---|---|
| `pe-eval` | Evaluar expresiones enteras | Número exacto |
| `pe-cast` | Tipos y conversiones | Número exacto; varios resultados, por partes |
| `pe-assign` | Asignaciones e incrementos | Varios resultados, por partes |

### Evaluar expresiones enteras (`pe-eval`)

Valor de una expresión con +, -, *, / y % entre enteros: precedencia, asociatividad de izquierda a derecha, división entera y residuo con negativos; con variables y paréntesis en el nivel difícil.

**Ejemplo, nivel Básico** — `pe-eval/1/7`

> ¿Qué valor queda guardado en `r` al ejecutar el programa?

Respuesta: $\texttt{r} = 6$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pe-eval/4/7`

> ¿Qué valor queda guardado en `r` al ejecutar el programa?

Respuesta: $\texttt{r} = 1$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Tipos y conversiones (`pe-cast`)

División entera guardada en un double, alcance de un cast ((double) a / b frente a (double) (a / b)), orden de evaluación con decimales y conversión a int, que trunca hacia cero.

**Ejemplo, nivel Básico** — `pe-cast/1/7`

> Al ejecutar el programa, ¿qué valor queda en `p`?

Respuesta: $\texttt{p} = -3$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pe-cast/4/7`

> Al ejecutar el programa, ¿qué valor queda en cada variable?

Respuesta: $\begin{aligned}&\texttt{x} = 5.5 \\ &\texttt{n} = -4 \\ &\texttt{m} = 1\end{aligned}$ · 8 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (varios resultados, por partes):

- `x`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `y`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Asignaciones e incrementos (`pe-assign`)

Valores finales tras una secuencia de asignaciones: asignación compuesta (+=, *=, %=…), intercambio con una variable auxiliar, ++ y -- prefijos y posfijos dentro de una expresión y a *= b - 3, que multiplica por todo el lado derecho.

**Ejemplo, nivel Básico** — `pe-assign/1/7`

> Al terminar el programa, ¿qué valor tiene cada variable?

Respuesta: $\begin{aligned}&\texttt{a} = 11 \\ &\texttt{b} = 5\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pe-assign/4/7`

> Al terminar el programa, ¿qué valor tiene cada variable?

Respuesta: $\begin{aligned}&\texttt{a} = 0 \\ &\texttt{b} = 11 \\ &\texttt{c} = 17\end{aligned}$ · 4 pasos de solución · 2 pistas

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

Respuesta: $\begin{array}{l}\texttt{C} \\ \texttt{fin}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pc-if/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{este} \\ \texttt{gris} \\ \texttt{x~=~5,~y~=~4,~z~=~7}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Operadores lógicos y cortocircuito (`pc-logic`)

Valor de verdad de condiciones con &&, || y !, precedencia (&& antes que ||) y leyes de De Morgan; en el nivel difícil, cortocircuito con ++ y -- dentro de la condición.

**Ejemplo, nivel Básico** — `pc-logic/1/7`

> Con los valores del programa, indica si cada condición es verdadera o falsa.

Respuesta: $\begin{aligned}&\text{Condición 1: falsa} \\ &\text{Condición 2: verdadera} \\ &\text{Condición 3: falsa}\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pc-logic/4/7`

> Al terminar el programa, ¿qué valor tiene cada variable? Ten en cuenta qué partes de cada condición llegan a evaluarse.

Respuesta: $\begin{aligned}&\texttt{i} = 6 \\ &\texttt{j} = 1 \\ &\texttt{k} = 12\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `c1`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.
- `c2`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.
- `c3`: Una de las opciones: "v" (Verdadera); "f" (Falsa). También se acepta el texto de la opción. Ejemplos: `v`, `f`.

### switch y break (`pc-switch`)

Salida de un switch: a qué case salta la ejecución, default, etiquetas agrupadas y case sin break que continúan en los siguientes (fall-through); en el nivel difícil, dentro de un ciclo for.

**Ejemplo, nivel Básico** — `pc-switch/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{julio}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pc-switch/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~2~5~6~} \\ \texttt{s~=~20}\end{array}$ · 4 pasos de solución · 2 pistas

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

Respuesta: $\begin{aligned}&\texttt{cont} = 2 \\ &\texttt{i} = 10\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pl-count/4/7`

> Al terminar el programa, ¿qué valor tiene cada variable?

Respuesta: $\begin{aligned}&\texttt{cont} = 12 \\ &\texttt{i} = 4 \\ &\texttt{j} = 6\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `cont`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `i`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Rastreo de ciclos (`pl-trace`)

Salida de algoritmos con ciclos: sumas parciales y factoriales con for, dígitos de un número, algoritmo de Euclides, Collatz y potencias con while, do-while que se ejecuta al menos una vez y ciclos con break y continue.

**Ejemplo, nivel Básico** — `pl-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{4~8~12~} \\ \texttt{cont~=~3}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pl-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~2~4~5~7~8~} \\ \texttt{i~=~10,~s~=~27}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Ciclos anidados y patrones (`pl-nested`)

Patrones que imprimen dos ciclos anidados: rectángulos, triángulos y pirámides de símbolos o de números, tablas de productos y patrones con condiciones, break y continue en el ciclo interno.

**Ejemplo, nivel Básico** — `pl-nested/1/7`

> ¿Qué imprime el programa? Respeta los espacios al inicio de cada línea (los del final no importan).

Respuesta: $\begin{array}{l}\texttt{+++} \\ \texttt{+++} \\ \texttt{+++} \\ \texttt{+++}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pl-nested/4/7`

> ¿Qué imprime el programa? Respeta los espacios al inicio de cada línea (los del final no importan).

Respuesta: $\begin{array}{l}\texttt{1~2~3~} \\ \texttt{2~4~6~} \\ \texttt{3~6~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar el ciclo (`pl-complete`)

Elegir el encabezado de un for que produce una salida dada, entre opciones con los errores típicos: < en lugar de <=, otro valor inicial, otro paso o la comparación al revés; en el nivel difícil, el ciclo interno de un patrón.

**Ejemplo, nivel Básico** — `pl-complete/1/7`

> ¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{0~1~2~3~4~5~6~}\end{array}$$

Respuesta: $\texttt{int~i~=~0;~i~<~7;~i++}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pl-complete/4/7`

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

Respuesta: $\begin{array}{l}\texttt{0} \\ \texttt{1} \\ \texttt{r~=~0}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pf-calls/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{16~14:~mcd~=~2,~mcm~=~112} \\ \texttt{10~10:~mcd~=~10,~mcm~=~10} \\ \texttt{10~6:~mcd~=~2,~mcm~=~30}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Paso por valor y alcance (`pf-value`)

Funciones que modifican sus parámetros sin cambiar las variables de quien llama: resultados descartados frente a asignados, el intercambio que no intercambia, variables locales con el mismo nombre que las de main, una función que llama a otra y un contador de for pasado a una función.

**Ejemplo, nivel Básico** — `pf-value/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{valor~=~2} \\ \texttt{valor~=~4} \\ \texttt{valor~=~4,~y~=~10}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pf-value/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{en~suma:~n~=~0} \\ \texttt{n~=~3,~s~=~9,~t~=~6} \\ \texttt{en~suma:~n~=~0} \\ \texttt{n~=~10}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Recursión (`pf-rec`)

Valor que devuelve una función recursiva (factorial, suma, potencia, cifras, mcd, Fibonacci, mitades) con la tabla de llamadas; orden de la salida cuando se imprime antes o después de la llamada recursiva (cuentas, cifras al revés, binario); dos llamadas recursivas (árbol de Fibonacci, Hanoi).

**Ejemplo, nivel Básico** — `pf-rec/1/7`

> ¿Qué valor devuelve `potencia(4, 3)`?

Respuesta: $64$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pf-rec/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{3~2~1~0~1~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (salida de un programa (texto, línea por línea)):

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar la función (`pf-complete`)

Elegir lo que va en el espacio en blanco de una función para que el programa imprima una salida dada: la expresión que devuelve (nivel normal), la condición del caso base de una función recursiva (intermedio) o el paso recursivo (difícil), entre opciones con los errores típicos.

**Ejemplo, nivel Básico** — `pf-complete/1/7`

> ¿Qué debe ir en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{1~2~5~10~17~}\end{array}$$

Respuesta: $\texttt{x~*~x~+~1}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pf-complete/4/7`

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

Salida de programas que recorren un arreglo con un for sobre los índices: suma, máximo y su posición, posiciones pares y a[a[1]] (normal); sumas acumuladas, la copia hacia adelante que repite el primer elemento y conteos en un arreglo de ceros (intermedio); invertir en el lugar, una pasada de burbuja y los récords (difícil).

**Ejemplo, nivel Básico** — `pa-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{13~3~0~} \\ \texttt{a[1]~=~2,~a[a[1]]~=~3} \\ \texttt{ultimo:~0}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pa-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~22~33~38~18~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Índices válidos (`pa-bounds`)

Elegir el encabezado del for que recorre un arreglo para producir una salida dada, entre opciones con los errores típicos (empezar en 1, i <= n, bajar desde n) y sus consecuencias en cada lenguaje: recorrido completo o de índices pares (normal), al revés (intermedio), vecinos y simétricos (difícil).

**Ejemplo, nivel Básico** — `pa-bounds/1/7`

> ¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo sin salirse del arreglo?
>
> $$\begin{array}{l}\texttt{5~33~3~}\end{array}$$

Respuesta: $\texttt{int~i~=~0;~i~<~n;~i~+=~2}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pa-bounds/4/7`

> ¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo sin salirse del arreglo?
>
> $$\begin{array}{l}\texttt{20~-5~-11~-21~}\end{array}$$

Respuesta: $\texttt{int~i~=~0;~i~<~n~-~1;~i++}$ · 2 pasos de solución · 2 pistas

### Arreglos como parámetros (`pa-param`)

Salida de programas que pasan arreglos a funciones, que sí los modifican (a diferencia de los int, que se copian): una función void que cambia los elementos y su parámetro n (normal), intercambiar dos elementos frente a intercambiar dos int (intermedio), llamadas repetidas sobre el arreglo ya modificado (difícil).

**Ejemplo, nivel Básico** — `pa-param/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~9~1~1~} \\ \texttt{2~18~2~2~} \\ \texttt{n~=~4}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pa-param/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{5~9~12~15~} \\ \texttt{5~14~26~41~} \\ \texttt{x~=~15,~y~=~41}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Cadenas y caracteres (`pa-str`)

Salida de programas con cadenas (char[] en C, string en C++, String en Java): longitud, primer y último carácter y posiciones de una letra (normal); al revés con conteo de vocales, palíndromos con dos índices y clasificación por rangos de caracteres (intermedio); cifrado César, convertir dígitos en número, frecuencias con f[s[i] - 'a'] y contar palabras con cortocircuito (difícil).

**Ejemplo, nivel Básico** — `pa-str/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{longitud:~8} \\ \texttt{primero:~p,~ultimo:~a} \\ \texttt{s[6]~=~m}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pa-str/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{mddqsxa}\end{array}$ · 3 pasos de solución · 2 pistas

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

Salida de programas que llenan una matriz con dos for anidados y la imprimen: fórmulas en i y j (normal); identidad, tablero, triangulares, diagonal secundaria y borde (intermedio); triángulo de Pascal, caminos en una cuadrícula y serpentina (difícil).

**Ejemplo, nivel Básico** — `pm-fill/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{0~-1~-2~} \\ \texttt{3~2~1~}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pm-fill/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~} \\ \texttt{1~1~} \\ \texttt{1~2~1~} \\ \texttt{1~3~3~1~} \\ \texttt{1~4~6~4~1~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Recorridos de matrices (`pm-trace`)

Salida de programas que leen una matriz: suma de filas o de columnas y máximo con su posición (normal); diagonales, triángulos y recorrido por columnas (intermedio); transponer en el lugar, producto de matrices y rotar 90° (difícil).

**Ejemplo, nivel Básico** — `pm-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{fila~0:~2} \\ \texttt{fila~1:~4}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pm-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{9~4~5~} \\ \texttt{7~5~7~} \\ \texttt{5~3~3~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Condiciones sobre índices (`pm-cond`)

Elegir la condición sobre i y j que selecciona una figura dentro de una matriz: diagonales, triángulos, una fila o una columna (normal); respecto a la diagonal secundaria, la X, filas pares y tablero (intermedio); borde, interior, banda y cuartos (difícil).

**Ejemplo, nivel Básico** — `pm-cond/1/7`

> ¿Qué condición debe ir en el espacio en blanco para que el programa imprima la figura de abajo?
>
> $$\begin{array}{l}\texttt{1~.~.~.~} \\ \texttt{5~.~.~.~} \\ \texttt{9~.~.~.~} \\ \texttt{13~.~.~.~}\end{array}$$

Respuesta: $\texttt{j~==~0}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pm-cond/4/7`

> ¿Qué condición debe ir en el espacio en blanco para que el programa imprima la figura de abajo?
>
> $$\begin{array}{l}\texttt{1~2~3~4~} \\ \texttt{.~6~7~.~} \\ \texttt{.~.~.~.~} \\ \texttt{.~.~.~.~}\end{array}$$

Respuesta: $\texttt{i~<=~j~\&\&~i~+~j~<=~n~-~1}$ · 2 pasos de solución · 2 pistas

### Matrices y funciones (`pm-param`)

Salida de programas que pasan matrices a funciones (int m[][3] en C y C++, int[][] m en Java), que las modifican a diferencia de los int: escalar la matriz (normal), sumar una fila e intercambiar filas (intermedio), sumas acumuladas por fila seguidas de sumas por columna o de otra llamada (difícil).

**Ejemplo, nivel Básico** — `pm-param/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{7~3~1~} \\ \texttt{0~1~-1~} \\ \texttt{q~=~2,~filas~=~2}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pm-param/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{6~11~15~} \\ \texttt{3~6~8~} \\ \texttt{6~17~32~} \\ \texttt{3~9~17~}\end{array}$ · 4 pasos de solución · 2 pistas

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

Salida de programas con apuntadores (int *p = &a, *p) en C y C++; en Java, la variable compartida es un arreglo de un elemento y el apuntador otra referencia a él. Modificar a través de *p y cambiar a dónde apunta (normal); dos apuntadores al mismo lugar, compararlos e intercambiar apuntadores frente a valores (intermedio); apuntadores a arreglos con *(p + i) (difícil).

**Ejemplo, nivel Básico** — `pp-ptr/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a~=~6,~x~=~8,~*p~=~6}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pp-ptr/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{s~=~22} \\ \texttt{2~9~17~5~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Paso por referencia (`pp-ref`)

Salida de programas con parámetros por referencia: int *x en C, int &x en C++ y un arreglo de un elemento en Java. Un parámetro por referencia junto a uno por valor (normal); el intercambio que sí intercambia y funciones con dos resultados (intermedio); la misma variable en dos parámetros y contadores por referencia en un ciclo (difícil).

**Ejemplo, nivel Básico** — `pp-ref/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a~=~3,~y~=~6} \\ \texttt{a~=~4,~y~=~8}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pp-ref/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{x~=~5,~y~=~18} \\ \texttt{x~=~24}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Arreglos y alias (`pp-alias`)

Salida de programas donde dos nombres se refieren al mismo arreglo (int *b = a en C y C++, int[] b = a en Java): alias frente a copia (normal); una función que reasigna su parámetro a un arreglo local (intermedio); intercambiar apuntadores a arreglos, en main o dentro de una función (difícil).

**Ejemplo, nivel Básico** — `pp-alias/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a:~100~9~5~3~} \\ \texttt{c:~1~200~5~3~}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pp-alias/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a:~2~9~7~} \\ \texttt{b:~0~18~19~} \\ \texttt{p:~0~18~19~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Arreglos y referencias en funciones (`pp-fn`)

Salida de programas cuyas funciones reciben un arreglo y además variables por referencia para sus resultados: modificar el arreglo con *(x + i) y devolver la suma (normal); posición y valor del máximo (intermedio); compactar un arreglo y actualizar su tamaño por referencia (difícil).

**Ejemplo, nivel Básico** — `pp-fn/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{s~=~22} \\ \texttt{18~2~2~}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pp-fn/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{quedan~3} \\ \texttt{8~8~5~}\end{array}$ · 3 pasos de solución · 2 pistas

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

Salida de programas con estructuras: en C y C++ asignar una estructura copia sus campos, mientras que un apuntador (struct Punto *r = &a) o una referencia (Punto &r = a) dan otro nombre al mismo objeto; en Java los objetos siempre se manejan por referencia y la copia se hace con new. Copiar y modificar la copia (normal); una copia y una referencia al mismo objeto (intermedio); copias y referencias a elementos de un arreglo de estructuras (difícil).

**Ejemplo, nivel Básico** — `ps-copy/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a:~ancho~=~9,~alto~=~2} \\ \texttt{b:~ancho~=~7,~alto~=~4}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ps-copy/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{103~97} \\ \texttt{102~55} \\ \texttt{103~90} \\ \texttt{t:~103~0}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Arreglos de estructuras (`ps-array`)

Salida de programas que recorren un arreglo de registros con g[i].campo: filtrar, contar y promediar alumnos (normal); el producto de mayor o menor valor, con un empate (intermedio); ordenar por un campo con la burbuja, intercambiando registros completos (difícil).

**Ejemplo, nivel Básico** — `ps-array/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{103~104~} \\ \texttt{aprobados:~2} \\ \texttt{promedio:~62}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ps-array/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{102~84} \\ \texttt{101~73} \\ \texttt{103~55} \\ \texttt{104~49}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Estructuras y funciones (`ps-func`)

Salida de programas que pasan estructuras a funciones: por valor (una copia: struct Punto p, Punto p) o por referencia (struct Punto *p con p->x en C, Punto &p en C++); en Java la función recibe siempre una referencia y la copia se hace con new. La misma operación por valor y por referencia (normal); funciones que calculan y que modifican, con una copia (intermedio); un arreglo de estructuras compartido y un elemento por valor (difícil).

**Ejemplo, nivel Básico** — `ps-func/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{dentro:~x~=~2,~y~=~18} \\ \texttt{a:~x~=~1,~y~=~9} \\ \texttt{a:~x~=~2,~y~=~18} \\ \texttt{dentro:~x~=~6,~y~=~36} \\ \texttt{a:~x~=~3,~y~=~18}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ps-func/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{mejor:~103~con~81} \\ \texttt{55~49~81~66~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Clases y métodos (`ps-class`)

Salida de programas con objetos y métodos: c.deposita(50) en C++ y Java; en C, una estructura y funciones que reciben su dirección, deposita(&c, 50). Una cuenta o un contador con una secuencia de llamadas (normal); dos cuentas, una referencia, una copia y transferencias (intermedio); un arreglo de cuentas con transferencias en cadena (difícil).

**Ejemplo, nivel Básico** — `ps-class/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{valor~=~0,~vueltas~=~3} \\ \texttt{valor~=~1,~vueltas~=~3}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ps-class/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{cuenta~1:~20} \\ \texttt{cuenta~2:~10} \\ \texttt{cuenta~3:~120}\end{array}$ · 3 pasos de solución · 2 pistas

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

Salida de programas que buscan un valor recorriendo el arreglo: con break (primera aparición) o sin él (última), contando comparaciones (normal); funciones busca y cuenta, o la búsqueda con el error de devolver -1 dentro del ciclo (intermedio); búsqueda en un arreglo ordenado que se detiene en el primer elemento no menor, con el cortocircuito de i < n && a[i] < x (difícil).

**Ejemplo, nivel Básico** — `po-linear/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{pos~=~4} \\ \texttt{comparaciones~=~8}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `po-linear/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{10:~esta~en~1} \\ \texttt{33:~no~esta,~iria~en~7} \\ \texttt{13:~no~esta,~iria~en~4}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Búsqueda binaria (`po-binary`)

Salida de programas con búsqueda binaria en un arreglo ordenado, que imprimen lo, mid y hi en cada vuelta: un valor que está (normal); uno que no está, con la posición donde iría (intermedio); la primera aparición en un arreglo con repetidos, que sigue buscando a la izquierda al encontrarlo (difícil). Trampas: redondear mid hacia arriba, while (lo < hi) y detenerse en la primera coincidencia.

**Ejemplo, nivel Básico** — `po-binary/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{lo~=~0,~mid~=~3,~hi~=~7} \\ \texttt{lo~=~4,~mid~=~5,~hi~=~7} \\ \texttt{lo~=~4,~mid~=~4,~hi~=~4} \\ \texttt{pos~=~4}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `po-binary/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{4~1~2~3~} \\ \texttt{primera(24)~=~3} \\ \texttt{4~7~8~9~} \\ \texttt{primera(37)~=~-1}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Ordenamiento paso a paso (`po-sort`)

Salida de programas que imprimen el arreglo después de cada pasada: burbuja o selección (normal); inserción, o la burbuja que termina cuando una pasada no intercambia nada (intermedio); selección descendente sobre arreglos paralelos, o selección que cuenta solo los intercambios necesarios (difícil). Las trampas son las salidas de los otros algoritmos con los mismos datos.

**Ejemplo, nivel Básico** — `po-sort/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{2~34~12~27~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `po-sort/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{102:~96} \\ \texttt{103:~93} \\ \texttt{104:~77} \\ \texttt{105:~76} \\ \texttt{101:~67}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar el algoritmo (`po-complete`)

Elegir la condición o la instrucción que falta para que el programa imprima la salida dada: la comparación de la burbuja o de la selección (normal); la condición del while de la inserción, donde importa el orden de j >= 0 && a[j] > t (intermedio); una línea de la búsqueda binaria: lo <= hi, lo = mid + 1 o hi = mid - 1 (difícil).

**Ejemplo, nivel Básico** — `po-complete/1/7`

> ¿Qué va en el espacio en blanco para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{2~34~12~27~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~} \\ \texttt{2~12~27~34~35~}\end{array}$$

Respuesta: $\texttt{a[j]~>~a[j~+~1]}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `po-complete/4/7`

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

Escribir una función que recibe enteros y devuelve un entero, verificada con casos de prueba: decisiones sin ciclos como el mayor o la mediana de tres, el signo o el año bisiesto (normal); ciclos sobre dígitos o rangos: suma de dígitos, número invertido, factorial, potencia, divisores, máximo común divisor (intermedio); primos, números perfectos, Fibonacci, Collatz, capicúas, combinaciones y la suma de primos con una función auxiliar (difícil).

**Ejemplo, nivel Básico** — `pw-num/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `mayor(10, 30, 5)` devuelve `30`.
> - Ejemplo: `mayor(-3, -12, -23)` devuelve `-3`.
> - Ejemplo: `mayor(-4, 0, -8)` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `mayor`, que devuelve el mayor de los tres enteros `a`, `b` y `c`.

Respuesta: $\begin{array}{l}\texttt{mayor(10,~30,~5)}\;\to\;\texttt{30} \\[2pt] \texttt{mayor(-3,~-12,~-23)}\;\to\;\texttt{-3} \\[2pt] \texttt{mayor(-4,~0,~-8)}\;\to\;\texttt{0} \\[2pt] \texttt{mayor(5,~9,~9)}\;\to\;\texttt{9} \\[2pt] \texttt{mayor(30,~10,~6)}\;\to\;\texttt{30} \\[2pt] \texttt{mayor(1,~13,~32)}\;\to\;\texttt{32} \\[2pt] \texttt{mayor(7,~7,~7)}\;\to\;\texttt{7}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pw-num/4/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `esPrimo(13)` devuelve `1`.
> - Ejemplo: `esPrimo(33)` devuelve `0`.
> - Ejemplo: `esPrimo(2)` devuelve `1`.
> - Además de los ejemplos, se prueba con otros casos (10 en total), incluidos los extremos.
>
> Escribe la función `esPrimo`, que devuelve `1` si `n` es primo y `0` si no (`n` ≥ 0; 0 y 1 no son primos).

Respuesta: $\begin{array}{l}\texttt{esPrimo(13)}\;\to\;\texttt{1} \\[2pt] \texttt{esPrimo(33)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(2)}\;\to\;\texttt{1} \\[2pt] \texttt{esPrimo(4)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(0)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(7907)}\;\to\;\texttt{1} \\[2pt] \texttt{esPrimo(169)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(9991)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(1)}\;\to\;\texttt{0} \\[2pt] \texttt{esPrimo(3)}\;\to\;\texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función signo en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

int signo(int x) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Patrones e impresión (`pw-print`)

Escribir una función void que imprime, verificada con su salida exacta: una línea o una lista como contar hasta n, los pares, una cuenta regresiva o la tabla de multiplicar (normal); ciclos anidados: triángulos, rectángulos, filas de números y divisores (intermedio); patrones con espacios y condiciones: pirámide centrada, cuadrado hueco, tablero, equis y triángulo de Floyd (difícil).

**Ejemplo, nivel Básico** — `pw-print/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `cuentaHasta(4)` imprime `1 2 3 4`.
> - Ejemplo: `cuentaHasta(12)` imprime `1 2 3 4 5 6 7 8 9 10 11 12`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `cuentaHasta`, que imprime los números de 1 a `n` en una línea, separados por un espacio (`n` ≥ 1).

Respuesta: $\begin{array}{l}\texttt{cuentaHasta(4)}\;\to\;\texttt{1~2~3~4} \\[2pt] \texttt{cuentaHasta(12)}\;\to\;\texttt{1~2~3~4~5~6~7~8~9~10~11~12} \\[2pt] \texttt{cuentaHasta(20)}\;\to\;\texttt{1~2~3~4~5~6~7~8~9~10~11~12~13~14~15~16~17~18~19~20} \\[2pt] \texttt{cuentaHasta(1)}\;\to\;\texttt{1} \\[2pt] \texttt{cuentaHasta(2)}\;\to\;\texttt{1~2} \\[2pt] \texttt{cuentaHasta(3)}\;\to\;\texttt{1~2~3} \\[2pt] \texttt{cuentaHasta(15)}\;\to\;\texttt{1~2~3~4~5~6~7~8~9~10~11~12~13~14~15}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pw-print/4/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `piramide(3)` imprime $\begin{array}{l}\texttt{~~*} \\ \texttt{~***} \\ \texttt{*****}\end{array}$.
> - Ejemplo: `piramide(5)` imprime $\begin{array}{l}\texttt{~~~~*} \\ \texttt{~~~***} \\ \texttt{~~*****} \\ \texttt{~*******} \\ \texttt{*********}\end{array}$.
> - Además de los ejemplos, se prueba con otros casos (5 en total), incluidos los extremos.
>
> Escribe la función `piramide`, que imprime una pirámide centrada de `n` filas con el símbolo `*`: la fila `i` (de 1 a `n`) tiene `n - i` espacios y luego `2i - 1` símbolos.

Respuesta: $\begin{array}{l}\texttt{piramide(3)}\;\to\;\begin{array}{l}\texttt{~~*} \\ \texttt{~***} \\ \texttt{*****}\end{array} \\[2pt] \texttt{piramide(5)}\;\to\;\begin{array}{l}\texttt{~~~~*} \\ \texttt{~~~***} \\ \texttt{~~*****} \\ \texttt{~*******} \\ \texttt{*********}\end{array} \\[2pt] \texttt{piramide(1)}\;\to\;\texttt{*} \\[2pt] \texttt{piramide(2)}\;\to\;\begin{array}{l}\texttt{~*} \\ \texttt{***}\end{array} \\[2pt] \texttt{piramide(6)}\;\to\;\begin{array}{l}\texttt{~~~~~*} \\ \texttt{~~~~***} \\ \texttt{~~~*****} \\ \texttt{~~*******} \\ \texttt{~*********} \\ \texttt{***********}\end{array}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función cuentaRegresiva en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

void cuentaRegresiva(int n) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones con arreglos (`pw-arr`)

Escribir una función que recibe un arreglo de int y su tamaño, verificada con casos de prueba: un recorrido que acumula, como la suma, el máximo, el mínimo, el promedio o cuántos cumplen una condición (normal); posición del máximo, apariciones, si está ordenado, e invertir o rotar el arreglo en su lugar (intermedio); ordenar, segundo mayor, el más frecuente, búsqueda binaria, la mayor suma consecutiva y mover los ceros al final (difícil).

**Ejemplo, nivel Básico** — `pw-arr/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `suma({1, 20, 11, 7, 4}, 5)` devuelve `43`.
> - Ejemplo: `suma({2, -3, 0, 0, -6, 0}, 6)` devuelve `-7`.
> - Ejemplo: `suma({66, 55, 98, 54, 89, 52, 51, 51, 55, 66}, 10)` devuelve `637`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `suma`, que devuelve la suma de los `n` elementos del arreglo `a`.

Respuesta: $\begin{array}{l}\texttt{suma(\{1,~20,~11,~7,~4\},~5)}\;\to\;\texttt{43} \\[2pt] \texttt{suma(\{2,~-3,~0,~0,~-6,~0\},~6)}\;\to\;\texttt{-7} \\[2pt] \texttt{suma(\{66,~55,~98,~54,~89,~52,~51,~51,~55,~66\},~10)}\;\to\;\texttt{637} \\[2pt] \texttt{suma(\{0,~0,~0\},~3)}\;\to\;\texttt{0} \\[2pt] \texttt{suma(\{1\},~1)}\;\to\;\texttt{1} \\[2pt] \texttt{suma(\{-5,~-5,~-5,~-5\},~4)}\;\to\;\texttt{-20}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pw-arr/4/7`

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

Escribir una función que recibe una cadena (char s[] en C, string en C++, String en Java, &str en Rust) y la recorre carácter por carácter, verificada con casos de prueba: contar una letra, las vocales, los dígitos o las mayúsculas (normal); primera y última posición de una letra, palíndromo, suma de los dígitos y número de palabras (intermedio); convertir a entero como atoi, la palabra más larga, la racha más larga, anagramas, comparar dos cadenas como strcmp y cuántas letras distintas (difícil).

**Ejemplo, nivel Básico** — `pw-str/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `cuentaLetra("dia ciudad silla mar")` devuelve `4`.
> - Ejemplo: `cuentaLetra("arbol gato")` devuelve `2`.
> - Ejemplo: `cuentaLetra("AaA")` devuelve `1`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `cuentaLetra`, que devuelve cuántas veces aparece la letra `'a'` (minúscula) en la cadena `s`.

Respuesta: $\begin{array}{l}\texttt{cuentaLetra("dia~ciudad~silla~mar")}\;\to\;\texttt{4} \\[2pt] \texttt{cuentaLetra("arbol~gato")}\;\to\;\texttt{2} \\[2pt] \texttt{cuentaLetra("AaA")}\;\to\;\texttt{1} \\[2pt] \texttt{cuentaLetra("gato~perro~azul~silla~perro~luna")}\;\to\;\texttt{4} \\[2pt] \texttt{cuentaLetra("")}\;\to\;\texttt{0} \\[2pt] \texttt{cuentaLetra("aaaaa")}\;\to\;\texttt{5} \\[2pt] \texttt{cuentaLetra("fuego")}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pw-str/4/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `aEntero("6289")` devuelve `6289`.
> - Ejemplo: `aEntero("-9769")` devuelve `-9769`.
> - Ejemplo: `aEntero("-0")` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (9 en total), incluidos los extremos.
>
> Escribe la función `aEntero`, que devuelve el número entero que representa `s`: uno o más dígitos, quizá precedidos de un signo `'-'` (como `atoi`; el valor cabe en un int). No uses funciones de conversión.

Respuesta: $\begin{array}{l}\texttt{aEntero("6289")}\;\to\;\texttt{6289} \\[2pt] \texttt{aEntero("-9769")}\;\to\;\texttt{-9769} \\[2pt] \texttt{aEntero("-0")}\;\to\;\texttt{0} \\[2pt] \texttt{aEntero("0")}\;\to\;\texttt{0} \\[2pt] \texttt{aEntero("000120")}\;\to\;\texttt{120} \\[2pt] \texttt{aEntero("2147483647")}\;\to\;\texttt{2147483647} \\[2pt] \texttt{aEntero("7")}\;\to\;\texttt{7} \\[2pt] \texttt{aEntero("569300741")}\;\to\;\texttt{569300741} \\[2pt] \texttt{aEntero("-7")}\;\to\;\texttt{-7}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función cuentaVocales en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 7 casos de prueba. Ejemplos: `#include <stdio.h>
#include <string.h>

int cuentaVocales(char s[]) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones con matrices (`pw-mat`)

Escribir una función que recibe una matriz de enteros (int m[][C] en C y C++, int[][] en Java, lista de listas en Python, &[[i32; C]] en Rust) y la recorre con dos índices, verificada con casos de prueba: suma total, cuántos pares, suma de un renglón o de una columna (normal); máximo, traza, diagonal secundaria, renglón de mayor suma, multiplicar por un número y suma del borde (intermedio); simétrica, triangular superior, cuadrado mágico, transponer en su lugar y puntos silla (difícil).

**Ejemplo, nivel Básico** — `pw-mat/1/7`

> - La matriz tiene 3 columnas: en C y C++ se recibe como `int m[][3]` (el número de columnas va en la firma), en Java como `int[][] m`, en Python como una lista de listas y en Rust como `&[[i32; 3]]`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `sumaTotal({{9, 5, 3}, {1, 2, 0}}, 2, 3)` devuelve `20`.
> - Ejemplo: `sumaTotal({{-3, 0, 0}, {-6, 0, 1}, {3, 9, 7}}, 3, 3)` devuelve `11`.
> - Ejemplo: `sumaTotal({{1, 1, 1}}, 1, 3)` devuelve `3`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `sumaTotal`, que devuelve la suma de todos los elementos de la matriz `m`, de `f` renglones y `c` columnas.

Respuesta: $\begin{array}{l}\texttt{sumaTotal(\{\{9,~5,~3\},~\{1,~2,~0\}\},~2,~3)}\;\to\;\texttt{20} \\[2pt] \texttt{sumaTotal(\{\{-3,~0,~0\},~\{-6,~0,~1\},~\{3,~9,~7\}\},~3,~3)}\;\to\;\texttt{11} \\[2pt] \texttt{sumaTotal(\{\{1,~1,~1\}\},~1,~3)}\;\to\;\texttt{3} \\[2pt] \texttt{sumaTotal(\{\{-7,~-13,~-1\},~\{-17,~-7,~-9\},~\{-10,~-19,~-9\},~\{-18,~-15,~-1\}\},~4,~3)}\;\to\;\texttt{-126} \\[2pt] \texttt{sumaTotal(\{\{0,~0,~0\},~\{0,~0,~0\}\},~2,~3)}\;\to\;\texttt{0} \\[2pt] \texttt{sumaTotal(\{\{7,~7,~7\},~\{7,~7,~7\},~\{7,~7,~7\}\},~3,~3)}\;\to\;\texttt{63} \\[2pt] \texttt{sumaTotal(\{\{2,~10,~0\},~\{31,~11,~-46\},~\{26,~7,~-1\},~\{6,~22,~0\}\},~4,~3)}\;\to\;\texttt{68}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pw-mat/4/7`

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

int sumaTotal(int m[][3], int f, int c) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones con estructuras (`pw-st`)

Escribir una función que recibe una estructura de campos enteros (struct en C y C++, una clase en Java y Python, struct en Rust) o un arreglo de ellas, verificada con casos de prueba: área y perímetro de un rectángulo, una hora en minutos, el cuadrante de un punto, el valor de un producto y la distancia entre dos puntos (normal); mover un punto, avanzar una hora, escalar un rectángulo y vender un producto por referencia, y aprobados, promedio, valor del inventario y subir notas en un arreglo (intermedio); el mejor alumno, buscar un producto, ordenar por nota, aplicar un descuento, el punto más cercano al origen y la hora más temprana (difícil).

**Ejemplo, nivel Básico** — `pw-st/1/7`

> - La estructura `Rect` tiene los campos `ancho` y `alto` (enteros, en ese orden) y ya está definida en el código inicial (en Java y Python, como una clase con su constructor). En las llamadas de ejemplo, `{4, 7}` es un Rect con `ancho` = 4, `alto` = 7.
> - Se recibe por valor (una copia): `struct Rect r` en C, `Rect r` en C++ y Java, y `r: Rect` en Rust; los campos se leen con `r.ancho`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `area({1, 29})` devuelve `29`.
> - Ejemplo: `area({16, 10})` devuelve `160`.
> - Ejemplo: `area({1, 30})` devuelve `30`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `area`, que devuelve el área del rectángulo `r` (su `ancho` por su `alto`).

Respuesta: $\begin{array}{l}\texttt{area(\{1,~29\})}\;\to\;\texttt{29} \\[2pt] \texttt{area(\{16,~10\})}\;\to\;\texttt{160} \\[2pt] \texttt{area(\{1,~30\})}\;\to\;\texttt{30} \\[2pt] \texttt{area(\{6,~8\})}\;\to\;\texttt{48} \\[2pt] \texttt{area(\{250,~100\})}\;\to\;\texttt{25000} \\[2pt] \texttt{area(\{7,~7\})}\;\to\;\texttt{49} \\[2pt] \texttt{area(\{1,~1\})}\;\to\;\texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pw-st/4/7`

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

- `main`: El código de la función aMinutos en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 7 casos de prueba. Ejemplos: `#include <stdio.h>

struct Hora {
    int h;
    int m;
};

int aMinutos(struct Hora t) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

### Funciones recursivas (`pw-rec`)

Escribir una función recursiva, sin ciclos, verificada con casos de prueba y revisando que se llame a sí misma: factorial, suma de 1 a n, potencia y producto por sumas (normal); suma y cantidad de dígitos, máximo común divisor, Fibonacci y la representación binaria (intermedio); suma, máximo y apariciones en un arreglo, palíndromo entre dos índices, combinaciones con el triángulo de Pascal y las torres de Hanoi (difícil).

**Ejemplo, nivel Básico** — `pw-rec/1/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `factorial(4)` devuelve `24`.
> - Ejemplo: `factorial(9)` devuelve `362880`.
> - Ejemplo: `factorial(10)` devuelve `3628800`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `factorial`, que devuelve `n!`, para 0 ≤ `n` ≤ 12 (0! = 1). Debe ser **recursiva**, sin ciclos.

Respuesta: $\begin{array}{l}\texttt{factorial(4)}\;\to\;\texttt{24} \\[2pt] \texttt{factorial(9)}\;\to\;\texttt{362880} \\[2pt] \texttt{factorial(10)}\;\to\;\texttt{3628800} \\[2pt] \texttt{factorial(0)}\;\to\;\texttt{1} \\[2pt] \texttt{factorial(1)}\;\to\;\texttt{1} \\[2pt] \texttt{factorial(2)}\;\to\;\texttt{2} \\[2pt] \texttt{factorial(12)}\;\to\;\texttt{479001600}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pw-rec/4/7`

> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `sumaArreglo({2, 20, 14, 11, 9}, 5)` devuelve `56`.
> - Ejemplo: `sumaArreglo({-1, -5, 1, 5, -5, -7}, 6)` devuelve `-12`.
> - Ejemplo: `sumaArreglo({7}, 1)` devuelve `7`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `sumaArreglo`, que devuelve la suma de los primeros `n` elementos de `a` (`n` ≥ 0). Debe ser **recursiva**, sin ciclos.

Respuesta: $\begin{array}{l}\texttt{sumaArreglo(\{2,~20,~14,~11,~9\},~5)}\;\to\;\texttt{56} \\[2pt] \texttt{sumaArreglo(\{-1,~-5,~1,~5,~-5,~-7\},~6)}\;\to\;\texttt{-12} \\[2pt] \texttt{sumaArreglo(\{7\},~1)}\;\to\;\texttt{7} \\[2pt] \texttt{sumaArreglo(\{0,~0\},~2)}\;\to\;\texttt{0} \\[2pt] \texttt{sumaArreglo(\{52,~20,~37,~30,~53,~30,~97,~25,~87,~19,~15,~16\},~12)}\;\to\;\texttt{481} \\[2pt] \texttt{sumaArreglo(\{4,~5,~6\},~0)}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función sumaHasta en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

int sumaHasta(int n) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

<!-- Área: Programación 2 -->

## Memoria dinámica

Notación del tema: [glosario](glosario.md#memoria-dinámica).

| Id | Tipo | Respuesta |
|---|---|---|
| `dm-trace` | Nodos y apuntadores | Salida de un programa (texto, línea por línea) |
| `dm-state` | Estado de la memoria | Opción múltiple |
| `dm-errors` | Errores de memoria | Opción múltiple |

### Nodos y apuntadores (`dm-trace`)

Salida de programas que crean nodos en memoria dinámica (malloc o crearNodo en C, new en C++ y Java, Nodo(…) en Python) y los usan con apuntadores, con el diagrama de cajas y flechas: dos apuntadores al mismo nodo (normal), nodos enlazados con sig (intermedio) y funciones que reciben o regresan un apuntador (difícil).

**Ejemplo, nivel Básico** — `dm-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{2} \\ \texttt{4}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `dm-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{15~2~15}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Estado de la memoria (`dm-state`)

Elegir cómo queda la memoria (qué nodos hay, a cuál apunta cada apuntador y qué nodos ya no tienen apuntador) después de unas instrucciones con nodos: crear nodos, copiar apuntadores y cambiar datos (normal); además, poner un apuntador en NULL (normal) y cambiar enlaces o avanzar con p = p->sig (intermedio); con inserciones al inicio y más instrucciones (difícil). Las opciones incorrectas son errores típicos.

**Ejemplo, nivel Básico** — `dm-state/1/7`

> - Cada opción da, para cada apuntador, la cadena de nodos que alcanza siguiendo `sig` (un nodo se escribe con su dato: `[5]`); «sin apuntador» son los nodos que ya nada alcanza.
>
> ¿Cómo queda la memoria después de estas instrucciones (antes de las liberaciones del final)?

Respuesta: $\begin{array}{l}\texttt{p}~\to~\texttt{[3]}~\to~\texttt{NULL} \\ \texttt{q}~\to~\texttt{[6]}~\to~\texttt{NULL} \\ \texttt{sin~apuntador:~[1]}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `dm-state/4/7`

> - Cada opción da, para cada apuntador, la cadena de nodos que alcanza siguiendo `sig` (un nodo se escribe con su dato: `[5]`); «sin apuntador» son los nodos que ya nada alcanza.
>
> ¿Cómo queda la memoria después de estas instrucciones (antes de las liberaciones del final)?

Respuesta: $\begin{array}{l}\texttt{p}~\to~\texttt{[7]}~\to~\texttt{NULL} \\ \texttt{q}~\to~\texttt{[7]}~\to~\texttt{NULL} \\ \texttt{sin~apuntador:~[1],~[5],~[2]}\end{array}$ · 3 pasos de solución · 2 pistas

### Errores de memoria (`dm-errors`)

Identificar el error de memoria de un programa en C y C++ (usar un nodo ya liberado, liberarlo dos veces, perder un nodo sin liberarlo o usar NULL) o ver que no tiene: con uno o dos apuntadores a un nodo (normal), al quitar el primero de una lista o liberarla (intermedio), y en ciclos y funciones que recorren, buscan o liberan la lista (difícil).

**Ejemplo, nivel Básico** — `dm-errors/1/7`

> - En Java y Python la memoria de un nodo se libera sola cuando ya nada lo apunta (recolector de basura), y en Rust cuando su dueño deja de existir: ahí no se escribe `free` ni `delete`. Por eso, salvo usar `NULL`, estos errores solo pueden pasar en C y C++ (en Java y Python el listado no lleva `free`).
>
> ¿Qué error de memoria tiene el programa en C y C++?

Respuesta: $\text{No tiene errores de memoria}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `dm-errors/4/7`

> - En Java y Python la memoria de un nodo se libera sola cuando ya nada lo apunta (recolector de basura), y en Rust cuando su dueño deja de existir: ahí no se escribe `free` ni `delete`. Por eso, salvo usar `NULL`, estos errores solo pueden pasar en C y C++ (en Java y Python el listado no lleva `free`).
>
> ¿Qué error de memoria tiene el programa en C y C++?

Respuesta: $\text{No tiene errores de memoria}$ · 2 pasos de solución · 2 pistas

## Listas enlazadas

Notación del tema: [glosario](glosario.md#listas-enlazadas).

| Id | Tipo | Respuesta |
|---|---|---|
| `ll-trace` | Recorrer una lista | Salida de un programa (texto, línea por línea) |
| `ll-ops` | Operaciones con listas | Salida de un programa (texto, línea por línea) |
| `ll-write` | Escribir funciones con listas | Función en C, C++ o Java (verificada con casos de prueba) |

### Recorrer una lista (`ll-trace`)

Salida de programas que construyen una lista enlazada insertando al inicio y la recorren (for de p = cab a NULL), con el diagrama de la lista: imprimirla, sumarla y contar (normal); funciones que la recorren para contar, sumar o modificar cada nodo (intermedio); comparar cada nodo con el siguiente, buscar la posición de un dato e insertar después de la cabeza (difícil).

**Ejemplo, nivel Básico** — `ll-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{5~9~1~}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ll-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{5~4~5~7~9~} \\ \texttt{sube~=~3}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Operaciones con listas (`ll-ops`)

Cómo queda una lista enlazada después de una serie de operaciones (cada función regresa la nueva cabeza: cab = f(cab, x)): insertar al inicio y al final, y eliminar el primero (normal); insertar en orden y eliminar un valor, presente, ausente o en la cabeza (intermedio); combinarlas con invertir la lista (difícil). Las trampas son los errores típicos de cada operación.

**Ejemplo, nivel Básico** — `ll-ops/1/7`

> ¿Cómo queda la lista? Escribe lo que imprime el programa.

Respuesta: $\begin{array}{l}\texttt{2~1~5~}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ll-ops/4/7`

> ¿Cómo queda la lista? Escribe lo que imprime el programa.

Respuesta: $\begin{array}{l}\texttt{7~9~}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Escribir funciones con listas (`ll-write`)

Escribir una función sobre una lista enlazada, verificada con casos de prueba (lista vacía, de un nodo, el valor al inicio o al final): suma, longitud, contar mayores, buscar un valor, el máximo e insertar al inicio (normal); insertar al final, eliminar el primero, sumar a todos, el último y la posición de un valor (intermedio); eliminar un valor, invertir, insertar en orden y eliminar todas las apariciones (difícil). En C y C++ se califica también que libere lo que quita.

**Ejemplo, nivel Básico** — `ll-write/1/7`

> - La estructura `Nodo` (un `dato` entero y el enlace `sig` al siguiente nodo) ya está definida en el código inicial; en Java y Python es una clase con su constructor. La lista es un apuntador a su primer nodo (`cab`), y la lista vacía es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python).
> - En los ejemplos, una lista se escribe con flechas: `3 → 1 → NULL`. Si tu función crea nodos, en C usa `crearNodo` (ya escrita, con `malloc`) y libera con `free` los que quites; en C++, `new` y `delete`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust una lista es `Option<Box<Nodo>>` (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: `suma(1 → 9 → 5 → NULL)` devuelve `15`.
> - Ejemplo: `suma(3 → 2 → 3 → 1 → NULL)` devuelve `9`.
> - Ejemplo: `suma(-3 → -4 → NULL)` devuelve `-7`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `suma`, que regresa la suma de los datos de la lista `cab` (0 si está vacía).

Respuesta: $\begin{array}{l}\texttt{suma(1~}\to\texttt{~9~}\to\texttt{~5~}\to\texttt{~NULL)}\;\to\;\texttt{15} \\[2pt] \texttt{suma(3~}\to\texttt{~2~}\to\texttt{~3~}\to\texttt{~1~}\to\texttt{~NULL)}\;\to\;\texttt{9} \\[2pt] \texttt{suma(-3~}\to\texttt{~-4~}\to\texttt{~NULL)}\;\to\;\texttt{-7} \\[2pt] \texttt{suma(-3~}\to\texttt{~0~}\to\texttt{~0~}\to\texttt{~0~}\to\texttt{~1~}\to\texttt{~NULL)}\;\to\;\texttt{-2} \\[2pt] \texttt{suma(3~}\to\texttt{~NULL)}\;\to\;\texttt{3} \\[2pt] \texttt{suma(NULL)}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ll-write/4/7`

> - La estructura `Nodo` (un `dato` entero y el enlace `sig` al siguiente nodo) ya está definida en el código inicial; en Java y Python es una clase con su constructor. La lista es un apuntador a su primer nodo (`cab`), y la lista vacía es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python).
> - En los ejemplos, una lista se escribe con flechas: `3 → 1 → NULL`. Si tu función crea nodos, en C usa `crearNodo` (ya escrita, con `malloc`) y libera con `free` los que quites; en C++, `new` y `delete`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust una lista es `Option<Box<Nodo>>` (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución tampoco tiene versión en Rust (la razón está en su pestaña).
> - Ejemplo: `eliminar(1 → 9 → 7 → 5 → NULL, 7)` regresa la lista `1 → 9 → 5 → NULL`.
> - Ejemplo: `eliminar(1 → 9 → 7 → 5 → NULL, 1)` regresa la lista `9 → 7 → 5 → NULL`.
> - Ejemplo: `eliminar(1 → 9 → 7 → 5 → NULL, 5)` regresa la lista `1 → 9 → 7 → NULL`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `eliminar`, que quita (y libera) el primer nodo con el dato `x` de la lista `cab` y regresa la cabeza; si no está, la lista no cambia.

Respuesta: $\begin{array}{l}\texttt{eliminar(1~}\to\texttt{~9~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~NULL,~7)}\;\to\;\texttt{1~}\to\texttt{~9~}\to\texttt{~5~}\to\texttt{~NULL} \\[2pt] \texttt{eliminar(1~}\to\texttt{~9~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~NULL,~1)}\;\to\;\texttt{9~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~NULL} \\[2pt] \texttt{eliminar(1~}\to\texttt{~9~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~NULL,~5)}\;\to\;\texttt{1~}\to\texttt{~9~}\to\texttt{~7~}\to\texttt{~NULL} \\[2pt] \texttt{eliminar(2~}\to\texttt{~5~}\to\texttt{~2~}\to\texttt{~NULL,~2)}\;\to\;\texttt{5~}\to\texttt{~2~}\to\texttt{~NULL} \\[2pt] \texttt{eliminar(1~}\to\texttt{~9~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~NULL,~10)}\;\to\;\texttt{1~}\to\texttt{~9~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~NULL} \\[2pt] \texttt{eliminar(NULL,~3)}\;\to\;\texttt{NULL} \\[2pt] \texttt{eliminar(4~}\to\texttt{~NULL,~4)}\;\to\;\texttt{NULL}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función longitud en C, C++, Java o Python (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>
#include <stdlib.h>

struct Nodo {
    int dato;
    struct Nodo *sig;
};

int longitud(struct Nodo *cab) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java" o "py" (Python) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`.

## Pilas y colas

Notación del tema: [glosario](glosario.md#pilas-y-colas).

| Id | Tipo | Respuesta |
|---|---|---|
| `sq-trace` | Rastrear pilas y colas | Salida de un programa (texto, línea por línea) |
| `sq-line` | Completar la línea | Opción múltiple |
| `sq-write` | Escribir pilas y colas | Función en C, C++ o Java (verificada con casos de prueba) |

### Rastrear pilas y colas (`sq-trace`)

Salida de programas que usan una pila o una cola: con arreglo (tope, frente y fin) y operaciones mezcladas (normal); con lista enlazada, con el diagrama de la memoria (intermedio); cola circular que da la vuelta, convertir a binario u octal con una pila y pasar una pila a otra (difícil). La trampa es la salida con la otra disciplina (LIFO o FIFO).

**Ejemplo, nivel Básico** — `sq-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{5~9~1~}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `sq-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{4~8~6~11~} \\ \texttt{20~} \\ \texttt{frente~=~1,~fin~=~0}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar la línea (`sq-line`)

Elegir la instrucción que falta en push, pop, encolar o desencolar para que el programa imprima una salida dada, con las opciones escritas en el lenguaje de la pestaña: pila con arreglo (básico), pila o cola con arreglo (normal), pila o cola con lista enlazada (intermedio), cola circular y encolar en una lista (difícil). Las opciones incorrectas son errores típicos que dan otra salida o detienen el programa.

**Ejemplo, nivel Básico** — `sq-line/1/7`

> ¿Qué instrucción falta en `pop` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{20~} \\ \texttt{19~12~9~}\end{array}$$

Respuesta: $\texttt{printf("\%d~",~pila[tope])}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `sq-line/4/7`

> ¿Qué instrucción falta en `encolar` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{20~12~17~} \\ \texttt{9~13~} \\ \texttt{frente~=~1,~fin~=~0}\end{array}$$

Respuesta: $\texttt{cola[fin]~=~x}$ · 3 pasos de solución · 2 pistas

### Escribir pilas y colas (`sq-write`)

Escribir una función de una pila o una cola hecha con lista enlazada, verificada con casos de prueba (vacía, de un dato, varios): push, la cima, si está vacía y el tamaño (normal); pop, encolar al final y el fondo de la pila (intermedio); vaciar la pila, sacar hasta un dato y encolar sin repetir (difícil). En C y C++ se califica también que libere lo que saca.

**Ejemplo, nivel Básico** — `sq-write/1/7`

> - La estructura `Nodo` (un `dato` entero y el enlace `sig`) ya está definida en el código inicial. Una pila es un apuntador al nodo de la cima (cada nodo apunta al de abajo) y una cola, un apuntador al nodo del frente (cada nodo apunta al que sigue en la fila); la vacía es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python).
> - En los ejemplos, la lista se escribe desde la cima o el frente: `3 → 1 → NULL`. Si tu función crea nodos, en C usa `crearNodo` (ya escrita) y libera con `free` los que saques; en C++, `new` y `delete`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust una lista es `Option<Box<Nodo>>` (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: `push(1 → 9 → 5 → NULL, 3)` regresa la lista `3 → 1 → 9 → 5 → NULL`.
> - Ejemplo: `push(NULL, 2)` regresa la lista `2 → NULL`.
> - Ejemplo: `push(3 → NULL, 1)` regresa la lista `1 → 3 → NULL`.
> - Además de los ejemplos, se prueba con otros casos (4 en total), incluidos los extremos.
>
> Escribe la función `push`, que mete el dato `x` en la pila `pila` (la lista empieza en la cima) y regresa la nueva cima.

Respuesta: $\begin{array}{l}\texttt{push(1~}\to\texttt{~9~}\to\texttt{~5~}\to\texttt{~NULL,~3)}\;\to\;\texttt{3~}\to\texttt{~1~}\to\texttt{~9~}\to\texttt{~5~}\to\texttt{~NULL} \\[2pt] \texttt{push(NULL,~2)}\;\to\;\texttt{2~}\to\texttt{~NULL} \\[2pt] \texttt{push(3~}\to\texttt{~NULL,~1)}\;\to\;\texttt{1~}\to\texttt{~3~}\to\texttt{~NULL} \\[2pt] \texttt{push(4~}\to\texttt{~6~}\to\texttt{~1~}\to\texttt{~1~}\to\texttt{~NULL,~0)}\;\to\;\texttt{0~}\to\texttt{~4~}\to\texttt{~6~}\to\texttt{~1~}\to\texttt{~1~}\to\texttt{~NULL}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `sq-write/4/7`

> - La estructura `Nodo` (un `dato` entero y el enlace `sig`) ya está definida en el código inicial. Una pila es un apuntador al nodo de la cima (cada nodo apunta al de abajo) y una cola, un apuntador al nodo del frente (cada nodo apunta al que sigue en la fila); la vacía es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python).
> - En los ejemplos, la lista se escribe desde la cima o el frente: `3 → 1 → NULL`. Si tu función crea nodos, en C usa `crearNodo` (ya escrita) y libera con `free` los que saques; en C++, `new` y `delete`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust una lista es `Option<Box<Nodo>>` (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: `vaciar(1 → 9 → 7 → NULL)` regresa la lista `NULL`.
> - Ejemplo: `vaciar(NULL)` regresa la lista `NULL`.
> - Ejemplo: `vaciar(4 → 5 → 3 → 5 → 7 → NULL)` regresa la lista `NULL`.
> - Además de los ejemplos, se prueba con otros casos (4 en total), incluidos los extremos.
>
> Escribe la función `vaciar`, que saca todos los datos de la pila `pila`, liberando cada nodo, y regresa la pila vacía (`NULL`).

Respuesta: $\begin{array}{l}\texttt{vaciar(1~}\to\texttt{~9~}\to\texttt{~7~}\to\texttt{~NULL)}\;\to\;\texttt{NULL} \\[2pt] \texttt{vaciar(NULL)}\;\to\;\texttt{NULL} \\[2pt] \texttt{vaciar(4~}\to\texttt{~5~}\to\texttt{~3~}\to\texttt{~5~}\to\texttt{~7~}\to\texttt{~NULL)}\;\to\;\texttt{NULL} \\[2pt] \texttt{vaciar(5~}\to\texttt{~NULL)}\;\to\;\texttt{NULL}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función cima en C, C++, Java o Python (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 4 casos de prueba. Ejemplos: `#include <stdio.h>
#include <stdlib.h>

struct Nodo {
    int dato;
    struct Nodo *sig;
};

int cima(struct Nodo *pila) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java" o "py" (Python) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`.

## Aplicaciones de pilas y colas

Notación del tema: [glosario](glosario.md#aplicaciones-de-pilas-y-colas).

| Id | Tipo | Respuesta |
|---|---|---|
| `sa-balance` | Símbolos balanceados | Opción múltiple |
| `sa-postfix` | Notación posfija | Número exacto; opción múltiple |
| `sa-queue` | Simulación de una fila | Número exacto |

### Símbolos balanceados (`sa-balance`)

Decidir con una pila si los paréntesis, corchetes y llaves están balanceados o encontrar el primer error (un cierre con la pila vacía, un cierre que no corresponde con la cima o aperturas sin cerrar): solo paréntesis (básico), paréntesis y corchetes (normal), con llaves (intermedio) y en expresiones con letras y operadores (difícil).

**Ejemplo, nivel Básico** — `sa-balance/1/7`

> ¿Están balanceados los símbolos de agrupación de esta secuencia? Las posiciones se cuentan desde 1.
>
> $$\begin{array}{cccccc}( & ( & ) & ) & ( & ) \\ 1 & 2 & 3 & 4 & 5 & 6\end{array}$$

Respuesta: $\text{Está balanceada}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `sa-balance/4/7`

> ¿Están balanceados los símbolos de agrupación de esta expresión? Las posiciones se cuentan desde 1, con todos los caracteres.
>
> $$\begin{array}{ccccccccc}\{ & [ & [ & a & * & b & ] & ] & \} \\ 1 & 2 & 3 & 4 & 5 & 6 & 7 & 8 & 9\end{array}$$

Respuesta: $\text{Está balanceada}$ · 3 pasos de solución · 2 pistas

### Notación posfija (`sa-postfix`)

Evaluar con una pila una expresión en notación posfija con dos operadores (básico) o con más operadores, restas y divisiones (normal), y pasar de notación infija a posfija con la pila de operadores, sin paréntesis (intermedio) y con paréntesis (difícil). Trampas: los operandos al revés, sin precedencia o sin los paréntesis.

**Ejemplo, nivel Básico** — `sa-postfix/1/7`

> ¿Cuánto vale esta expresión en notación posfija?
>
> $$\texttt{9~4~3~-~+}$$

Respuesta: $10$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `sa-postfix/4/7`

> ¿Cuál es esta expresión en notación posfija?
>
> $$\texttt{a~/~((b~-~c~*~d)~*~e)}$$

Respuesta: $\texttt{a~b~c~d~*~-~e~*~/}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Simulación de una fila (`sa-queue`)

Simular una cola: un cajero que atiende en orden de llegada, con todos formados desde el inicio (básico) o llegando en minutos distintos, con esperas y tiempos libres (normal); planificación por turnos (round robin) con un quantum, todos desde el minuto 0 (intermedio) y con llegadas durante la simulación (difícil). Trampas: el minuto en que empieza, olvidar los tiempos libres y atender sin turnos.

**Ejemplo, nivel Básico** — `sa-queue/1/7`

> - Clientes: A (tarda 2 min), B (tarda 2 min), C (tarda 6 min), D (tarda 4 min).
>
> Cuatro clientes hacen fila en una caja desde el minuto 0, en el orden A, B, C, D. El cajero atiende a uno a la vez, en orden de llegada. ¿En qué minuto termina de atenderse C?

Respuesta: $10$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `sa-queue/4/7`

> - Procesos: A (llega en el minuto 0, necesita 2 min), B (llega en el minuto 4, necesita 6 min), C (llega en el minuto 7, necesita 4 min).
>
> Un procesador atiende los procesos por turnos (round robin) con un quantum de 2 minutos: el del frente de la cola corre a lo más 2 minutos y, si le falta, vuelve al final de la cola. Los que llegan durante un turno, o justo al terminar, entran a la cola antes que el que vuelve. ¿En qué minuto termina B?

Respuesta: $12$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

## Recursión en listas

Notación del tema: [glosario](glosario.md#recursión-en-listas).

| Id | Tipo | Respuesta |
|---|---|---|
| `rl-trace` | Rastrear recursión en listas | Salida de un programa (texto, línea por línea) |
| `rl-line` | Completar la recursión | Opción múltiple |
| `rl-write` | Escribir recursión en listas | Función en C, C++ o Java (verificada con casos de prueba) |

### Rastrear recursión en listas (`rl-trace`)

Salida de programas con funciones recursivas sobre listas enlazadas, con la tabla de llamadas: suma, longitud o cuántos datos cumplen algo (básico); imprimir antes o después de la llamada (normal); funciones que cambian los nodos o regresan la lista nueva: eliminar todas las apariciones, insertar en orden, quitar el último (intermedio); invertir, mezclar dos listas ordenadas, duplicar cada nodo e imprimir y devolver a la vez (difícil).

**Ejemplo, nivel Básico** — `rl-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{17}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `rl-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{5~7~9~}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar la recursión (`rl-line`)

Elegir la línea que falta en una función recursiva sobre una lista para que el programa imprima una salida dada, con las opciones escritas en el lenguaje de la pestaña: el caso base o el paso de la suma y la longitud (básico); contar, imprimir y al revés (normal); eliminar, insertar en orden y quitar el último, donde hay que enganchar lo que regresa la llamada (intermedio); invertir, mezclar, duplicar y sumas desde el final (difícil). Las opciones incorrectas no llegan al caso base, usan un campo de NULL o pierden nodos.

**Ejemplo, nivel Básico** — `rl-line/1/7`

> ¿Qué instrucción falta en `suma` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{17}\end{array}$$

Respuesta: $\texttt{0}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `rl-line/4/7`

> ¿Qué instrucción falta en `invertir` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{5~7~9~}\end{array}$$

Respuesta: $\texttt{cab->sig->sig~=~cab}$ · 3 pasos de solución · 2 pistas

### Escribir recursión en listas (`rl-write`)

Escribir una función recursiva sobre una lista enlazada, sin ciclos, verificada con casos de prueba (vacía, de un nodo, varios): longitud, suma, contar y buscar un dato (normal); el máximo y el último (con caso base de un nodo), sumar a todos y comparar dos listas (intermedio); eliminar todas las apariciones, insertar en orden, quitar el último e insertar al final, que regresan la nueva cabeza (difícil).

**Ejemplo, nivel Básico** — `rl-write/1/7`

> - La estructura `Nodo` (un `dato` entero y el enlace `sig`) ya está definida en el código inicial; la lista vacía es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python). En los ejemplos, la lista se escribe desde la cabeza: `3 → 1 → NULL`.
> - Piensa la lista como un nodo seguido de otra lista (`cab->sig`): resuelve la lista vacía (o la de un nodo) sin llamarte y, si no, usa el primer nodo y lo que devuelve la llamada con el resto. Si tu función crea nodos, en C usa `crearNodo` (ya escrita) y libera con `free` los que quites; en C++, `new` y `delete`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust una lista es `Option<Box<Nodo>>` (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: `longitud(1 → 9 → 5 → NULL)` devuelve `3`.
> - Ejemplo: `longitud(NULL)` devuelve `0`.
> - Ejemplo: `longitud(2 → 3 → 1 → 4 → 6 → 1 → NULL)` devuelve `6`.
> - Además de los ejemplos, se prueba con otros casos (4 en total), incluidos los extremos.
>
> Escribe la función `longitud`, que regresa cuántos nodos tiene la lista `cab`. Debe ser **recursiva**, sin ciclos.

Respuesta: $\begin{array}{l}\texttt{longitud(1~}\to\texttt{~9~}\to\texttt{~5~}\to\texttt{~NULL)}\;\to\;\texttt{3} \\[2pt] \texttt{longitud(NULL)}\;\to\;\texttt{0} \\[2pt] \texttt{longitud(2~}\to\texttt{~3~}\to\texttt{~1~}\to\texttt{~4~}\to\texttt{~6~}\to\texttt{~1~}\to\texttt{~NULL)}\;\to\;\texttt{6} \\[2pt] \texttt{longitud(3~}\to\texttt{~NULL)}\;\to\;\texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `rl-write/4/7`

> - La estructura `Nodo` (un `dato` entero y el enlace `sig`) ya está definida en el código inicial; la lista vacía es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python). En los ejemplos, la lista se escribe desde la cabeza: `3 → 1 → NULL`.
> - Piensa la lista como un nodo seguido de otra lista (`cab->sig`): resuelve la lista vacía (o la de un nodo) sin llamarte y, si no, usa el primer nodo y lo que devuelve la llamada con el resto. Si tu función crea nodos, en C usa `crearNodo` (ya escrita) y libera con `free` los que quites; en C++, `new` y `delete`.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust una lista es `Option<Box<Nodo>>` (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: `eliminarTodos(1 → 7 → 5 → 4 → 1 → NULL, 1)` regresa la lista `7 → 5 → 4 → NULL`.
> - Ejemplo: `eliminarTodos(2 → 7 → 5 → NULL, 10)` regresa la lista `2 → 7 → 5 → NULL`.
> - Ejemplo: `eliminarTodos(4 → 4 → 4 → NULL, 4)` regresa la lista `NULL`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `eliminarTodos`, que elimina de la lista `cab` todos los nodos con el dato `x` (liberándolos) y regresa la nueva cabeza. Debe ser **recursiva**, sin ciclos.

Respuesta: $\begin{array}{l}\texttt{eliminarTodos(1~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~4~}\to\texttt{~1~}\to\texttt{~NULL,~1)}\;\to\;\texttt{7~}\to\texttt{~5~}\to\texttt{~4~}\to\texttt{~NULL} \\[2pt] \texttt{eliminarTodos(2~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~NULL,~10)}\;\to\;\texttt{2~}\to\texttt{~7~}\to\texttt{~5~}\to\texttt{~NULL} \\[2pt] \texttt{eliminarTodos(4~}\to\texttt{~4~}\to\texttt{~4~}\to\texttt{~NULL,~4)}\;\to\;\texttt{NULL} \\[2pt] \texttt{eliminarTodos(1~}\to\texttt{~2~}\to\texttt{~1~}\to\texttt{~NULL,~1)}\;\to\;\texttt{2~}\to\texttt{~NULL} \\[2pt] \texttt{eliminarTodos(NULL,~2)}\;\to\;\texttt{NULL} \\[2pt] \texttt{eliminarTodos(2~}\to\texttt{~4~}\to\texttt{~3~}\to\texttt{~5~}\to\texttt{~3~}\to\texttt{~9~}\to\texttt{~NULL,~3)}\;\to\;\texttt{2~}\to\texttt{~4~}\to\texttt{~5~}\to\texttt{~9~}\to\texttt{~NULL}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función suma en C, C++, Java o Python (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 4 casos de prueba. Ejemplos: `#include <stdio.h>
#include <stdlib.h>

struct Nodo {
    int dato;
    struct Nodo *sig;
};

int suma(struct Nodo *cab) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java" o "py" (Python) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`.

## Divide y vencerás y vuelta atrás

Notación del tema: [glosario](glosario.md#divide-y-vencerás-y-vuelta-atrás).

| Id | Tipo | Respuesta |
|---|---|---|
| `dv-trace` | Rastrear divide y vencerás | Salida de un programa (texto, línea por línea) |
| `dv-back` | Rastrear vuelta atrás | Salida de un programa (texto, línea por línea) |
| `dv-write` | Escribir divide y vencerás | Función en C, C++ o Java (verificada con casos de prueba) |

### Rastrear divide y vencerás (`dv-trace`)

Salida de programas que parten un arreglo en mitades, con la tabla de llamadas: búsqueda binaria recursiva que imprime lo, mid y hi (básico); un valor que no está, el máximo o la suma por mitades y la potencia rápida (normal); mergesort, que imprime cada tramo después de mezclarlo (intermedio); quicksort con el último elemento como pivote, que imprime el arreglo después de cada partición (difícil).

**Ejemplo, nivel Básico** — `dv-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{0~3~6} \\ \texttt{0~1~2} \\ \texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `dv-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{26:~19~16~1~23~26~} \\ \texttt{23:~19~16~1~23~26~} \\ \texttt{1:~1~16~19~23~26~} \\ \texttt{19:~1~16~19~23~26~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Rastrear vuelta atrás (`dv-back`)

Salida de programas de vuelta atrás (backtracking), que prueban cada opción, siguen y la deshacen: todas las cadenas de n dígitos (básico); todos los subconjuntos, incluyendo o excluyendo primero cada elemento (normal); los subconjuntos con una suma dada, con poda, y cuántos son (intermedio); permutaciones con un arreglo de usados y combinaciones con poda (difícil). La trampa es el orden que sale al probar las opciones al revés.

**Ejemplo, nivel Básico** — `dv-back/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{6~6~} \\ \texttt{6~4~} \\ \texttt{4~6~} \\ \texttt{4~4~}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `dv-back/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{7~6~9~} \\ \texttt{7~9~6~} \\ \texttt{6~7~9~} \\ \texttt{6~9~7~} \\ \texttt{9~7~6~} \\ \texttt{9~6~7~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Escribir divide y vencerás (`dv-write`)

Escribir una función recursiva, sin ciclos, verificada con casos de prueba: búsqueda binaria, el máximo y la suma por mitades (normal); potencia rápida, contar por mitades y la primera aparición con búsqueda binaria (intermedio); contar los subconjuntos con una suma dada, contar caminos en una cuadrícula y decidir si existe un subconjunto con una suma (difícil).

**Ejemplo, nivel Básico** — `dv-write/1/7`

> - Los arreglos se pasan con los índices del tramo: `lo` y `hi` son la primera y la última posición que se consideran. Divide el problema en partes más pequeñas del mismo tipo y resuelve sin llamarte solo los casos más chicos.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `busquedaBinaria({2, 16, 21, 25, 28, 32, 33, 35}, 0, 7, 32)` devuelve `5`.
> - Ejemplo: `busquedaBinaria({2, 16, 21, 25, 28, 32, 33, 35}, 0, 7, 0)` devuelve `-1`.
> - Ejemplo: `busquedaBinaria({1, 3}, 0, 1, 2)` devuelve `-1`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `busquedaBinaria`, que regresa la posición de `x` en el tramo `a[lo..hi]` del arreglo ordenado `a`, o `-1` si no está, mirando el elemento de en medio y siguiendo solo en una mitad. Debe ser **recursiva**, sin ciclos.

Respuesta: $\begin{array}{l}\texttt{busquedaBinaria(\{2,~16,~21,~25,~28,~32,~33,~35\},~0,~7,~32)}\;\to\;\texttt{5} \\[2pt] \texttt{busquedaBinaria(\{2,~16,~21,~25,~28,~32,~33,~35\},~0,~7,~0)}\;\to\;\texttt{-1} \\[2pt] \texttt{busquedaBinaria(\{1,~3\},~0,~1,~2)}\;\to\;\texttt{-1} \\[2pt] \texttt{busquedaBinaria(\{2,~16,~21,~25,~28,~32,~33,~35\},~0,~7,~35)}\;\to\;\texttt{7} \\[2pt] \texttt{busquedaBinaria(\{7\},~0,~0,~7)}\;\to\;\texttt{0} \\[2pt] \texttt{busquedaBinaria(\{2,~16,~21,~25,~28,~32,~33,~35\},~0,~7,~2)}\;\to\;\texttt{0} \\[2pt] \texttt{busquedaBinaria(\{2,~16,~21,~25,~28,~32,~33,~35\},~0,~7,~41)}\;\to\;\texttt{-1}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `dv-write/4/7`

> - Los arreglos se pasan con los índices del tramo: `lo` y `hi` son la primera y la última posición que se consideran. Divide el problema en partes más pequeñas del mismo tipo y resuelve sin llamarte solo los casos más chicos.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - Ejemplo: `contarSubconjuntos({7, 6, 9, 2, 3}, 5, 16)` devuelve `2`.
> - Ejemplo: `contarSubconjuntos({1, 2, 3}, 3, 3)` devuelve `2`.
> - Ejemplo: `contarSubconjuntos({4}, 1, 4)` devuelve `1`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Escribe la función `contarSubconjuntos`, que regresa cuántos subconjuntos de los primeros `n` elementos de `a` (todos positivos) suman exactamente `s`. El subconjunto vacío suma 0. Debe ser **recursiva**, sin ciclos.

Respuesta: $\begin{array}{l}\texttt{contarSubconjuntos(\{7,~6,~9,~2,~3\},~5,~16)}\;\to\;\texttt{2} \\[2pt] \texttt{contarSubconjuntos(\{1,~2,~3\},~3,~3)}\;\to\;\texttt{2} \\[2pt] \texttt{contarSubconjuntos(\{4\},~1,~4)}\;\to\;\texttt{1} \\[2pt] \texttt{contarSubconjuntos(\{1,~2,~3,~4,~5,~6\},~6,~7)}\;\to\;\texttt{4} \\[2pt] \texttt{contarSubconjuntos(\{7,~6,~9,~2,~3\},~5,~0)}\;\to\;\texttt{1} \\[2pt] \texttt{contarSubconjuntos(\{7,~6,~9,~2,~3\},~5,~100)}\;\to\;\texttt{0} \\[2pt] \texttt{contarSubconjuntos(\{4\},~1,~3)}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función maximo en C, C++, Java, Python o Rust (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

int maximo(int a[], int lo, int hi) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`, `rs`.

## Árboles binarios

Notación del tema: [glosario](glosario.md#árboles-binarios).

| Id | Tipo | Respuesta |
|---|---|---|
| `bt-trace` | Rastrear recorridos de árboles | Salida de un programa (texto, línea por línea) |
| `bt-line` | Completar la función del árbol | Opción múltiple |
| `bt-write` | Escribir funciones con árboles | Función en C, C++ o Java (verificada con casos de prueba) |

### Rastrear recorridos de árboles (`bt-trace`)

Salida de programas que arman un árbol binario con inserciones y lo recorren con funciones recursivas, con el diagrama del árbol y la tabla de llamadas: preorden, inorden y posorden (básico); contar los nodos, sumar, la altura, las hojas y cuántos son mayores que un valor (normal); imprimir con la profundidad, de mayor a menor, solo las hojas o cuántos hijos tiene cada nodo (intermedio); por niveles, el espejo y la suma de cada camino de la raíz a una hoja (difícil).

**Ejemplo, nivel Básico** — `bt-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{14~1~6~12~18~}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bt-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{14~} \\ \texttt{1~18~} \\ \texttt{6~} \\ \texttt{12~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar la función del árbol (`bt-line`)

Elegir la línea que falta en una función recursiva sobre un árbol binario para que el programa imprima una salida dada, con las opciones en el lenguaje de la pestaña: el caso base de un recorrido, la llamada que falta en inorden o el paso de contar y sumar (básico); posorden, la altura, las hojas y los mayores que un valor (normal); la profundidad, de mayor a menor, imprimir las hojas y el caso base de la altura (intermedio); por niveles, la suma de los caminos, el espejo y contar los hijos (difícil).

**Ejemplo, nivel Básico** — `bt-line/1/7`

> ¿Qué instrucción falta en `preorden` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{14~1~6~12~18~}\end{array}$$

Respuesta: $\texttt{(raiz~==~NULL)}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bt-line/4/7`

> ¿Qué instrucción falta en `nivel` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{14~} \\ \texttt{1~18~} \\ \texttt{6~} \\ \texttt{12~}\end{array}$$

Respuesta: $\texttt{nivel(raiz->izq,~k~-~1)}$ · 3 pasos de solución · 2 pistas

### Escribir funciones con árboles (`bt-write`)

Escribir una función recursiva sobre un árbol binario, verificada con casos de prueba (árbol vacío, una sola hoja, árboles torcidos): contar los nodos, sumar, contar las hojas y los mayores que un valor (normal); la altura, la suma de las hojas, cuántos nodos hay en un nivel y cuántos tienen un solo hijo (intermedio); si dos árboles son iguales, el espejo, el camino de mayor suma y quitar las hojas, que regresa el árbol nuevo (difícil). En C y C++ se califica también que libere lo que quita.

**Ejemplo, nivel Básico** — `bt-write/1/7`

> - La estructura `Nodo` (un `dato` entero y los enlaces `izq` y `der` a los subárboles izquierdo y derecho) ya está definida en el código inicial; en Java y Python es una clase con su constructor. El árbol es un apuntador a su raíz (`raiz`), y el árbol vacío es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python).
> - En los ejemplos, un árbol se escribe con su raíz y, entre paréntesis, sus subárboles izquierdo y derecho: `5(3, 8(7, -))` es la raíz 5 con la hoja 3 a la izquierda y, a la derecha, el 8, que solo tiene el hijo izquierdo 7; `-` es un subárbol vacío. Los árboles de las pruebas son de búsqueda (los menores a la izquierda).
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust un árbol es `Option<Box<Nodo>>` en cada enlace (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: `contar(10(2(-, 6), 13(-, 14)))` devuelve `5`.
> - Ejemplo: `contar(8(2(-, 3(-, 5)), 16(-, 17(-, 18))))` devuelve `7`.
> - Ejemplo: `contar(2(-, 15(6(4, 10), 19)))` devuelve `6`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos.
>
> Escribe la función `contar`, que regresa cuántos nodos tiene el árbol `raiz` (0 si está vacío).

Respuesta: $\begin{array}{l}\texttt{contar(10(2(-,~6),~13(-,~14)))}\;\to\;\texttt{5} \\[2pt] \texttt{contar(8(2(-,~3(-,~5)),~16(-,~17(-,~18))))}\;\to\;\texttt{7} \\[2pt] \texttt{contar(2(-,~15(6(4,~10),~19)))}\;\to\;\texttt{6} \\[2pt] \texttt{contar(1(-,~5(-,~15(-,~18))))}\;\to\;\texttt{4} \\[2pt] \texttt{contar(NULL)}\;\to\;\texttt{0} \\[2pt] \texttt{contar(9)}\;\to\;\texttt{1}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bt-write/4/7`

> - La estructura `Nodo` (un `dato` entero y los enlaces `izq` y `der` a los subárboles izquierdo y derecho) ya está definida en el código inicial; en Java y Python es una clase con su constructor. El árbol es un apuntador a su raíz (`raiz`), y el árbol vacío es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python).
> - En los ejemplos, un árbol se escribe con su raíz y, entre paréntesis, sus subárboles izquierdo y derecho: `5(3, 8(7, -))` es la raíz 5 con la hoja 3 a la izquierda y, a la derecha, el 8, que solo tiene el hijo izquierdo 7; `-` es un subárbol vacío. Los árboles de las pruebas son de búsqueda (los menores a la izquierda).
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust un árbol es `Option<Box<Nodo>>` en cada enlace (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución tampoco tiene versión en Rust (la razón está en su pestaña).
> - Ejemplo: `iguales(10(2(-, 6), 13(-, 14)), 10(2(-, 6), 13(-, 14)))` devuelve `1`.
> - Ejemplo: `iguales(10(2(-, 6), 13(-, 14)), 13(2(-, 6(-, 10)), 14))` devuelve `0`.
> - Ejemplo: `iguales(4, 5)` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (9 en total), incluidos los extremos.
>
> Escribe la función `iguales`, que regresa 1 si los árboles `a` y `b` son iguales (la misma forma y los mismos datos en cada lugar) y 0 si no.

Respuesta: $\begin{array}{l}\texttt{iguales(10(2(-,~6),~13(-,~14)),~10(2(-,~6),~13(-,~14)))}\;\to\;\texttt{1} \\[2pt] \texttt{iguales(10(2(-,~6),~13(-,~14)),~13(2(-,~6(-,~10)),~14))}\;\to\;\texttt{0} \\[2pt] \texttt{iguales(4,~5)}\;\to\;\texttt{0} \\[2pt] \texttt{iguales(10(2(-,~6),~13(-,~14)),~10(2,~13(-,~14)))}\;\to\;\texttt{0} \\[2pt] \texttt{iguales(NULL,~NULL)}\;\to\;\texttt{1} \\[2pt] \texttt{iguales(NULL,~4)}\;\to\;\texttt{0} \\[2pt] \texttt{iguales(3(-,~12(5(-,~11),~17(16,~-))),~3(2,~14(8,~16(-,~19))))}\;\to\;\texttt{0} \\[2pt] \texttt{iguales(4,~4)}\;\to\;\texttt{1} \\[2pt] \texttt{iguales(5(3,~-),~5(-,~8))}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: El código de la función suma en C, C++, Java o Python (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>
#include <stdlib.h>

struct Nodo {
    int dato;
    struct Nodo *izq;
    struct Nodo *der;
};

int suma(struct Nodo *raiz) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java" o "py" (Python) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`.

## Árboles binarios de búsqueda

Notación del tema: [glosario](glosario.md#árboles-binarios-de-búsqueda).

| Id | Tipo | Respuesta |
|---|---|---|
| `bs-trace` | Insertar, buscar y eliminar | Salida de un programa (texto, línea por línea) |
| `bs-line` | Completar el árbol de búsqueda | Opción múltiple |
| `bs-write` | Escribir funciones de árboles de búsqueda | Función en C, C++ o Java (verificada con casos de prueba) |

### Insertar, buscar y eliminar (`bs-trace`)

Salida de programas con un árbol binario de búsqueda, con el árbol dibujado antes y después de cada cambio y la tabla del camino de cada inserción: el preorden después de insertar (básico); buscar un dato que está y uno que no, imprimiendo el camino (normal); insertar sin repetidos y después recorrer, contar o dar el mínimo y el máximo (intermedio); eliminar un nodo con dos hijos (por su sucesor) y después una hoja o un nodo con un hijo (difícil).

**Ejemplo, nivel Básico** — `bs-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{10~2~6~13~14~}\end{array}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bs-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{12~2~6~13~14~} \\ \texttt{12~6~13~14~}\end{array}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar el árbol de búsqueda (`bs-line`)

Elegir la línea que falta en una función de un árbol binario de búsqueda para que el programa imprima una salida dada, con las opciones en el lenguaje de la pestaña: enganchar la llamada en insertar y el paso de buscar (básico); el mínimo, el máximo e imprimir un rango (normal); insertar sin repetidos, contar en un rango con poda y bajar en eliminar (intermedio); los casos de eliminar: el sucesor de un nodo con dos hijos y el subárbol que reemplaza a un nodo con un hijo (difícil).

**Ejemplo, nivel Básico** — `bs-line/1/7`

> ¿Qué instrucción falta en `insertar` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{2~11~7~6~15~17~}\end{array}$$

Respuesta: $\texttt{raiz->izq~=~insertar(raiz->izq,~x)}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bs-line/4/7`

> ¿Qué instrucción falta en `eliminar` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{13~3~2~15~14~18~}\end{array}$$

Respuesta: $\texttt{raiz->dato~=~minimo(raiz->der)}$ · 3 pasos de solución · 2 pistas

### Escribir funciones de árboles de búsqueda (`bs-write`)

Escribir una función sobre un árbol binario de búsqueda, verificada con casos de prueba (árbol vacío, una hoja, árboles torcidos, datos que no están): buscar un dato, el mínimo y el máximo (normal); insertar, contar los datos de un rango y el nivel de un dato (intermedio); eliminar un dato (por su sucesor si tiene dos hijos), quitar el mínimo y el k-ésimo menor (difícil). En C y C++ se califica también que libere lo que quita.

**Ejemplo, nivel Básico** — `bs-write/1/7`

> - La estructura `Nodo` (un `dato` entero y los enlaces `izq` y `der` a los subárboles izquierdo y derecho) ya está definida en el código inicial; en Java y Python es una clase con su constructor. El árbol es un apuntador a su raíz (`raiz`), y el árbol vacío es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python).
> - En los ejemplos, un árbol se escribe con su raíz y, entre paréntesis, sus subárboles izquierdo y derecho: `5(3, 8(7, -))` es la raíz 5 con la hoja 3 a la izquierda y, a la derecha, el 8, que solo tiene el hijo izquierdo 7; `-` es un subárbol vacío. Los árboles de las pruebas son de búsqueda (los menores a la izquierda).
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust un árbol es `Option<Box<Nodo>>` en cada enlace (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: `buscar(10(2(-, 6), 13(12, 14)), 12)` devuelve `1`.
> - Ejemplo: `buscar(10(2(-, 6), 13(12, 14)), 20)` devuelve `0`.
> - Ejemplo: `buscar(5, 4)` devuelve `0`.
> - Además de los ejemplos, se prueba con otros casos (8 en total), incluidos los extremos.
>
> Escribe la función `buscar`, que regresa 1 si el dato `x` está en el árbol de búsqueda `raiz` y 0 si no. Aprovecha el orden: baja por un solo camino.

Respuesta: $\begin{array}{l}\texttt{buscar(10(2(-,~6),~13(12,~14)),~12)}\;\to\;\texttt{1} \\[2pt] \texttt{buscar(10(2(-,~6),~13(12,~14)),~20)}\;\to\;\texttt{0} \\[2pt] \texttt{buscar(5,~4)}\;\to\;\texttt{0} \\[2pt] \texttt{buscar(2(-,~11(-,~15(-,~17))),~0)}\;\to\;\texttt{0} \\[2pt] \texttt{buscar(5,~5)}\;\to\;\texttt{1} \\[2pt] \texttt{buscar(10(2(-,~6),~13(12,~14)),~10)}\;\to\;\texttt{1} \\[2pt] \texttt{buscar(8(2(-,~3(-,~5)),~16(-,~17(-,~18))),~10)}\;\to\;\texttt{0} \\[2pt] \texttt{buscar(NULL,~5)}\;\to\;\texttt{0}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `bs-write/4/7`

> - La estructura `Nodo` (un `dato` entero y los enlaces `izq` y `der` a los subárboles izquierdo y derecho) ya está definida en el código inicial; en Java y Python es una clase con su constructor. El árbol es un apuntador a su raíz (`raiz`), y el árbol vacío es `NULL` (`nullptr` en C++, `null` en Java, `None` en Python).
> - En los ejemplos, un árbol se escribe con su raíz y, entre paréntesis, sus subárboles izquierdo y derecho: `5(3, 8(7, -))` es la raíz 5 con la hoja 3 a la izquierda y, a la derecha, el 8, que solo tiene el hijo izquierdo 7; `-` es un subárbol vacío. Los árboles de las pruebas son de búsqueda (los menores a la izquierda).
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust un árbol es `Option<Box<Nodo>>` en cada enlace (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: `eliminar(10(2(-, 6(-, 8)), 13(12, 14)), 10)` regresa el árbol `12(2(-, 6(-, 8)), 13(-, 14))`.
> - Ejemplo: `eliminar(10(2(-, 6(-, 8)), 13(12, 14)), 14)` regresa el árbol `10(2(-, 6(-, 8)), 13(12, -))`.
> - Ejemplo: `eliminar(5(-, 8), 5)` regresa el árbol `8`.
> - Además de los ejemplos, se prueba con otros casos (8 en total), incluidos los extremos.
>
> Escribe la función `eliminar`, que quita del árbol de búsqueda `raiz` el nodo con el dato `x` (liberándolo) y regresa la raíz del árbol que queda; si `x` no está, el árbol no cambia. Un nodo con dos hijos toma el dato de su sucesor (el mínimo de su subárbol derecho), y se quita ese otro nodo.

Respuesta: $\begin{array}{l}\texttt{eliminar(10(2(-,~6(-,~8)),~13(12,~14)),~10)}\;\to\;\texttt{12(2(-,~6(-,~8)),~13(-,~14))} \\[2pt] \texttt{eliminar(10(2(-,~6(-,~8)),~13(12,~14)),~14)}\;\to\;\texttt{10(2(-,~6(-,~8)),~13(12,~-))} \\[2pt] \texttt{eliminar(5(-,~8),~5)}\;\to\;\texttt{8} \\[2pt] \texttt{eliminar(NULL,~4)}\;\to\;\texttt{-} \\[2pt] \texttt{eliminar(10(2(-,~6(-,~8)),~13(12,~14)),~20)}\;\to\;\texttt{10(2(-,~6(-,~8)),~13(12,~14))} \\[2pt] \texttt{eliminar(5(3,~-),~5)}\;\to\;\texttt{3} \\[2pt] \texttt{eliminar(10(2(-,~6(-,~8)),~13(12,~14)),~2)}\;\to\;\texttt{10(6(-,~8),~13(12,~14))} \\[2pt] \texttt{eliminar(5,~5)}\;\to\;\texttt{-}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función minimo en C, C++, Java o Python (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>
#include <stdlib.h>

struct Nodo {
    int dato;
    struct Nodo *izq;
    struct Nodo *der;
};

int minimo(struct Nodo *raiz) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java" o "py" (Python) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`.

## Archivos de texto

Notación del tema: [glosario](glosario.md#archivos-de-texto).

| Id | Tipo | Respuesta |
|---|---|---|
| `fa-trace` | Leer archivos de texto | Salida de un programa (texto, línea por línea) |
| `fa-file` | Escribir archivos de texto | Salida de un programa (texto, línea por línea) |
| `fa-errors` | Errores con archivos | Opción múltiple |
| `fa-names` | Registros con nombres | Salida de un programa (texto, línea por línea) |
| `fa-write` | Escribir funciones con archivos | Función en C, C++ o Java (verificada con casos de prueba) |

### Leer archivos de texto (`fa-trace`)

Qué imprime un programa que lee un archivo de texto con números: con un primer renglón que dice cuántos siguen (básico), leyendo hasta el final del archivo (normal), con registros de varios números por renglón (intermedio) y escribiendo un archivo, cerrándolo y volviéndolo a leer (difícil).

**Ejemplo, nivel Básico** — `fa-trace/1/7`

> ¿Qué imprime el programa? Al empezar, el archivo `datos.txt` tiene lo que se muestra.

Respuesta: $\begin{array}{l}\texttt{suma~=~15}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fa-trace/4/7`

> ¿Qué imprime el programa? Al empezar, los archivos `datos.txt` y `salida.txt` tienen lo que se muestra.

Respuesta: $\begin{array}{l}\texttt{renglones~=~3} \\ \texttt{total~=~31}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Escribir archivos de texto (`fa-file`)

Qué contiene un archivo de texto cuando termina el programa: un ciclo que escribe un renglón por vuelta (básico), abrirlo con "w" (lo vacía) o con "a" (escribe al final) cuando ya tenía algo (normal), copiar solo algunos registros de otro archivo (intermedio) y varias aperturas seguidas con "w" y "a" (difícil).

**Ejemplo, nivel Básico** — `fa-file/1/7`

> ¿Qué contiene `salida.txt` cuando termina el programa? Al empezar, `salida.txt` no existe.

Respuesta: $\begin{array}{l}\texttt{1~1} \\ \texttt{2~4} \\ \texttt{3~9}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fa-file/4/7`

> ¿Qué contiene `salida.txt` cuando termina el programa? Al empezar, `salida.txt` tiene lo que se muestra.

Respuesta: $\begin{array}{l}\texttt{7} \\ \texttt{3}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Errores con archivos (`fa-errors`)

Identificar el error de un programa con archivos de texto (abrir para leer un archivo que no existe, leer más renglones de los que tiene, leer lo escrito antes de cerrar el archivo o abrir con "w" uno que debía conservar) o ver que no tiene: al sumar un archivo con su cantidad en el primer renglón (básico), también al agregar a un registro y volver a leerlo (normal e intermedio) y con una función que suma el archivo después de escribirlo y de agregarle más (difícil).

**Ejemplo, nivel Básico** — `fa-errors/1/7`

> - Al empezar, en la carpeta del programa está `datos.txt`, con lo que se muestra.
>
> El programa debería sumar los números de `datos.txt`, cuyo primer renglón dice cuántos siguen. ¿Qué error tiene?

Respuesta: $\text{Archivo inexistente}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fa-errors/4/7`

> - Al empezar, la carpeta del programa no tiene archivos.
>
> El programa debería escribir 1, 9 en `lista.txt`, imprimir su suma, agregar 7, 5 al final e imprimir la suma de todo (10 y luego 22). ¿Qué error tiene?

Respuesta: $\text{Borra con w}$ · 3 pasos de solución · 2 pistas

### Registros con nombres (`fa-names`)

Qué hace un programa que lee renglones con un nombre y calificaciones: imprimir los nombres que cumplen una condición (básico), buscar un nombre que se repite sin confundirlo con otro que empieza igual (normal), quién tiene la mayor o la menor calificación, con un empate (intermedio) y escribir en otro archivo el promedio entero de cada alumno (difícil).

**Ejemplo, nivel Básico** — `fa-names/1/7`

> ¿Qué imprime el programa? Al empezar, el archivo `datos.txt` tiene lo que se muestra.

Respuesta: $\begin{array}{l}\texttt{Ines} \\ \texttt{Eva} \\ \texttt{total:~2}\end{array}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fa-names/4/7`

> ¿Qué contiene `promedios.txt` cuando termina el programa? Al empezar, `datos.txt` tiene lo que se muestra.

Respuesta: $\begin{array}{l}\texttt{Diego~77} \\ \texttt{Vale~70} \\ \texttt{Pablo~76}\end{array}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Escribir funciones con archivos (`fa-write`)

Escribir una función que lee y escribe archivos de texto, verificada con casos de prueba que crean los archivos antes de llamarla (incluido un archivo vacío): sumar, contar los mayores que k y el máximo con negativos (básico y normal); copiar a otro archivo los que cumplen una condición, escribir una tabla y los nombres de los aprobados (intermedio); el total de cada registro, agregar al final con "a" sin borrar y repartir en dos archivos (difícil). Se califica en C, C++, Java y Python, renglón por renglón.

**Ejemplo, nivel Básico** — `fa-write/1/7`

> - La función abre los archivos por su nombre (en la carpeta del programa). En cada prueba, los archivos que se indican ya existen con ese contenido; los que escribe la función se revisan renglón por renglón al terminar.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust un archivo se lee con `BufReader` y sus líneas (cada lectura devuelve un `Result` que hay que desenvolver); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: si `datos.txt` tiene `1 ↵ 29 ↵ 16 ↵ 10 ↵ 6`, `sumaArchivo()` devuelve `62`.
> - Ejemplo: si `datos.txt` tiene `5 ↵ -7 ↵ 1 ↵ 1 ↵ -2 ↵ -2`, `sumaArchivo()` devuelve `-4`.
> - Además de los ejemplos, se prueba con otros casos (6 en total), incluidos los extremos (como un archivo vacío).
>
> Escribe la función `sumaArchivo`, que regresa la suma de los números de `datos.txt`, que tiene un número por renglón (si está vacío, la suma es 0).

Respuesta: $\begin{array}{l}\texttt{sumaArchivo()~con~datos.txt~=~1~/~29~/~16~/~10~/~6}\;\to\;\texttt{62} \\[2pt] \texttt{sumaArchivo()~con~datos.txt~=~5~/~-7~/~1~/~1~/~-2~/~-2}\;\to\;\texttt{-4} \\[2pt] \texttt{sumaArchivo()~con~datos.txt~=~17~/~81~/~14~/~12}\;\to\;\texttt{124} \\[2pt] \texttt{sumaArchivo()~con~datos.txt~=~(vacío)}\;\to\;\texttt{0} \\[2pt] \texttt{sumaArchivo()~con~datos.txt~=~2}\;\to\;\texttt{2} \\[2pt] \texttt{sumaArchivo()~con~datos.txt~=~1~/~4~/~6~/~1~/~8~/~4~/~4}\;\to\;\texttt{28}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fa-write/4/7`

> - La función abre los archivos por su nombre (en la carpeta del programa). En cada prueba, los archivos que se indican ya existen con ese contenido; los que escribe la función se revisan renglón por renglón al terminar.
> - La firma de la función ya está escrita en el editor, en el lenguaje que elijas.
> - En Rust un archivo se lee con `BufReader` y sus líneas (cada lectura devuelve un `Result` que hay que desenvolver); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.
> - Ejemplo: si `datos.txt` tiene `155 49 35 26 ↵ 464 23 12 28 ↵ 756 13 7 38`, `totales()` devuelve `110` y deja `totales.txt` con `155 110 ↵ 464 63 ↵ 756 58`.
> - Ejemplo: si `datos.txt` tiene `566 10 18 14 ↵ 581 15 49 12 ↵ 890 9 7 7 ↵ 361 27 38 3`, `totales()` devuelve `76` y deja `totales.txt` con `566 42 ↵ 581 76 ↵ 890 23 ↵ 361 68`.
> - Además de los ejemplos, se prueba con otros casos (5 en total), incluidos los extremos (como un archivo vacío).
>
> Escribe la función `totales`, que lee `datos.txt`, donde cada renglón tiene una clave y tres cantidades, escribe en `totales.txt` (desde cero) un renglón por registro con su clave y la suma de sus tres cantidades, y regresa el mayor de esos totales (0 si no hay registros).

Respuesta: $\begin{array}{l}\texttt{totales()~con~datos.txt~=~155~49~35~26~/~464~23~12~28~/~756~13~7~38}\;\to\;\texttt{110;~totales.txt:~155~110~/~464~63~/~756~58} \\[2pt] \texttt{totales()~con~datos.txt~=~566~10~18~14~/~581~15~49~12~/~890~9~7~7~/~361~27~38~3}\;\to\;\texttt{76;~totales.txt:~566~42~/~581~76~/~890~23~/~361~68} \\[2pt] \texttt{totales()~con~datos.txt~=~(vacío)}\;\to\;\texttt{0;~totales.txt:~(vacío)} \\[2pt] \texttt{totales()~con~datos.txt~=~921~28~31~34}\;\to\;\texttt{93;~totales.txt:~921~93} \\[2pt] \texttt{totales()~con~datos.txt~=~969~0~0~0~/~661~46~42~2}\;\to\;\texttt{90;~totales.txt:~969~0~/~661~90}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la función contarMayores en C, C++, Java o Python (con la firma del código inicial; se admiten funciones auxiliares, int, arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min y la impresión de cada lenguaje). Se ejecuta con 6 casos de prueba. Ejemplos: `#include <stdio.h>

int contarMayores(int k) {
    
}
`.
- `lang`: El lenguaje del código: "c", "cpp", "java" o "py" (Python) (si falta, C). Ejemplos: `c`, `cpp`, `java`, `py`.

## Archivos binarios

Notación del tema: [glosario](glosario.md#archivos-binarios).

| Id | Tipo | Respuesta |
|---|---|---|
| `fb-trace` | Leer y escribir estructuras | Salida de un programa (texto, línea por línea) |
| `fb-pos` | Tamaños y posiciones | Salida de un programa (texto, línea por línea) |
| `fb-errors` | Errores con archivos binarios | Opción múltiple |

### Leer y escribir estructuras (`fb-trace`)

Qué imprime un programa en C o C++ que guarda estructuras completas en un archivo binario: escribir un arreglo de estructuras y leerlo hasta que fread falla (básico), leer registros sueltos con fseek (normal), modificar un registro en su lugar (intermedio) y el ciclo while (!feof(f)), que usa dos veces el último registro (difícil).

**Ejemplo, nivel Básico** — `fb-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{registros~=~3} \\ \texttt{suma~=~59}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fb-trace/4/7`

> ¿Qué imprime el programa? Al empezar, el archivo binario `inventario.dat` tiene los registros que se muestran.

Respuesta: $\begin{array}{l}\texttt{registros~=~4} \\ \texttt{suma~=~120}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Tamaños y posiciones (`fb-pos`)

Tamaños y posiciones en bytes de un archivo binario en C o C++: sizeof de una estructura y ftell después de cada fwrite (básico), cuántos registros tiene un archivo con fseek al final (normal), fseek desde el principio o desde la posición actual (intermedio) y un fseek que no es múltiplo del tamaño y lee a la mitad de un registro (difícil).

**Ejemplo, nivel Básico** — `fb-pos/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{tam~=~12} \\ \texttt{12} \\ \texttt{24} \\ \texttt{36}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fb-pos/4/7`

> ¿Qué imprime el programa? Al empezar, el archivo binario `inventario.dat` tiene los registros que se muestran.

Respuesta: $\begin{array}{l}\texttt{clave~=~45} \\ \texttt{cantidad~=~17} \\ \texttt{precio~=~16} \\ \texttt{posicion:~16}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Errores con archivos binarios (`fb-errors`)

Identificar el error de un programa en C o C++ con un archivo binario (fseek en bytes y no en registros, escribir sin regresar al registro que se leyó, abrir con "wb" un archivo que debía conservar o leer con while (!feof(f))) o ver que no tiene: al modificar un registro (básico), también al agregar uno (normal e intermedio) y al agregar uno y modificar otro (difícil).

**Ejemplo, nivel Básico** — `fb-errors/1/7`

> - Al empezar, el archivo binario `inventario.dat` tiene los registros que se muestran. Cada campo es un `int` de 4 bytes: `sizeof(Producto)` es 3 × 4 = 12 bytes.
>
> El programa debería sumar 2 a `cantidad` en el registro 1 de `inventario.dat` (contando desde 0) y después imprimir todos los registros. ¿Qué error tiene?

Respuesta: $\text{Falta sizeof}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `fb-errors/4/7`

> - Al empezar, el archivo binario `inventario.dat` tiene los registros que se muestran. Cada campo es un `int` de 4 bytes: `sizeof(Producto)` es 3 × 4 = 12 bytes.
>
> El programa debería agregar al final de `inventario.dat` el registro `{17, 23, 19}`, sumar 4 a `cantidad` en el registro 2 (contando desde 0) e imprimir todos los registros. ¿Qué error tiene?

Respuesta: $\text{Falta sizeof}$ · 3 pasos de solución · 2 pistas

## Clases y objetos

Notación del tema: [glosario](glosario.md#clases-y-objetos).

| Id | Tipo | Respuesta |
|---|---|---|
| `cl-trace` | Rastreo con objetos | Salida de un programa (texto, línea por línea) |
| `cl-state` | Estado de los objetos | Opción múltiple |
| `cl-errors` | Errores con objetos | Opción múltiple |

### Rastreo con objetos (`cl-trace`)

Salida de programas con clases: un constructor que da los valores iniciales y métodos que cambian el objeto con que se llaman. Uno o dos objetos y una secuencia de llamadas, con su equivalente en C (normal); además una referencia al mismo objeto y otro objeto creado con los datos de uno (intermedio); métodos que reciben otro objeto, ciclos de llamadas y constructores que corrigen valores no válidos (difícil).

**Ejemplo, nivel Básico** — `cl-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a:~ancho~=~25,~alto~=~13}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cl-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{r:~saldo~=~150,~movs~=~2} \\ \texttt{a:~saldo~=~110,~movs~=~4} \\ \texttt{b:~saldo~=~150,~movs~=~2}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Estado de los objetos (`cl-state`)

Elegir cómo quedan los objetos (los valores de sus atributos y a cuál se refiere cada referencia) después de unas llamadas a métodos: dos objetos y una referencia (normal); además un objeto creado con los datos de otro (intermedio); con métodos que reciben otro objeto, ciclos y constructores que corrigen valores (difícil). Las opciones incorrectas son errores típicos, como creer que r = a crea otro objeto.

**Ejemplo, nivel Básico** — `cl-state/1/7`

> - Cada opción da los atributos `saldo` y `movs` de cada objeto; `r → a` quiere decir que `r` no es otro objeto, sino que se refiere al mismo que `a`.
>
> ¿Cómo quedan los objetos al terminar el programa?

Respuesta: $\begin{array}{l}\texttt{a:~saldo~=~20,~movs~=~1} \\ \texttt{b:~saldo~=~40,~movs~=~0} \\ \texttt{r}~\to~\texttt{b}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cl-state/4/7`

> - Cada opción da los atributos `nivel` y `capacidad` de cada objeto; `r → a` quiere decir que `r` no es otro objeto, sino que se refiere al mismo que `a`.
>
> ¿Cómo quedan los objetos al terminar el programa?

Respuesta: $\begin{array}{l}\texttt{a:~nivel~=~90,~capacidad~=~90} \\ \texttt{b:~nivel~=~40,~capacidad~=~90} \\ \texttt{r}~\to~\texttt{a}\end{array}$ · 4 pasos de solución · 2 pistas

### Errores con objetos (`cl-errors`)

Identificar el error de un programa con clases que debería imprimir algo: el parámetro del constructor se llama igual que el atributo y falta this, el constructor no le da valor a un atributo, se llama un método con una variable en null o dos variables son el mismo objeto cuando se querían dos; o ver que no tiene. Con un objeto (normal), dos objetos (intermedio), y métodos que reciben otro objeto y ciclos (difícil).

**Ejemplo, nivel Básico** — `cl-errors/1/7`

> - El programa debería imprimir estos renglones:
> - `a: saldo = 30, movs = 2`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cl-errors/4/7`

> - El programa debería imprimir estos renglones:
> - `a: saldo = 40, movs = 3`
> - `b: saldo = 210, movs = 5`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

## Encapsulamiento

Notación del tema: [glosario](glosario.md#encapsulamiento).

| Id | Tipo | Respuesta |
|---|---|---|
| `en-trace` | Rastreo con getters y setters | Salida de un programa (texto, línea por línea) |
| `en-line` | Completar el setter | Opción múltiple |
| `en-errors` | Errores de encapsulamiento | Opción múltiple |
| `en-write` | Escribir una clase | Función en C, C++ o Java (verificada con casos de prueba) |

### Rastreo con getters y setters (`en-trace`)

Salida de programas con un atributo privado que solo cambia con un setter que valida (si el valor no es válido, no cambia nada): un objeto y llamadas al setter y a métodos que lo usan, con su equivalente en C (normal); además un constructor que recibe un valor no válido y dos objetos (intermedio); una referencia al mismo objeto (difícil: también ciclos y métodos que reciben otro objeto).

**Ejemplo, nivel Básico** — `en-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{a:~volumen~=~9}\end{array}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `en-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{r:~saldo~=~360} \\ \texttt{a:~saldo~=~100} \\ \texttt{b:~saldo~=~360}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar el setter (`en-line`)

Elegir la instrucción que falta en una clase con un atributo privado para que el programa imprima una salida dada: la asignación del setter (con this) o un método que debe usar el setter (básico y normal); la condición que valida el valor y el constructor que usa el setter (intermedio y difícil). Las opciones incorrectas se saltan la validación, revisan el atributo en lugar del parámetro u olvidan this.

**Ejemplo, nivel Básico** — `en-line/1/7`

> ¿Qué instrucción falta en `setSaldo` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{a:~saldo~=~180}\end{array}$$

Respuesta: $\texttt{this->saldo~=~saldo}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `en-line/4/7`

> ¿Qué instrucción falta en `setSaldo` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{a:~saldo~=~60} \\ \texttt{b:~saldo~=~0} \\ \texttt{a:~saldo~=~60} \\ \texttt{b:~saldo~=~0}\end{array}$$

Respuesta: $\texttt{(saldo~>=~0)}$ · 3 pasos de solución · 2 pistas

### Errores de encapsulamiento (`en-errors`)

Identificar el error de un programa con un atributo privado que debería imprimir algo: lo usa fuera de la clase (no compila), el setter no valida, el constructor guarda el valor sin el setter o el setter no guarda nada porque falta this; o ver que no tiene. Con un objeto (normal e intermedio), dos objetos y métodos que reciben otro objeto y ciclos (difícil).

**Ejemplo, nivel Básico** — `en-errors/1/7`

> - El programa debería imprimir estos renglones:
> - `a: saldo = 70`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `en-errors/4/7`

> - El programa debería imprimir estos renglones:
> - `a: saldo = 110`
> - `b: saldo = 20`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

### Escribir una clase (`en-write`)

Escribir el constructor y los métodos de una clase con atributos privados, a partir de sus firmas, en C++, Java, Python o Rust, verificada con pruebas que crean objetos y llaman a sus métodos: un contador, una cuenta y un rectángulo (básico y normal); un setter que valida y que usan el constructor y los demás métodos (intermedio); un reloj que da la vuelta, una alcancía con capacidad y una cuenta que cuenta sus retiros, con métodos que regresan un resultado (difícil).

**Ejemplo, nivel Básico** — `en-write/1/7`

> - El constructor guarda `inicial` en `valor`.
> - `getValor()` regresa `valor`.
> - `incrementa()` le suma 1 a `valor`.
> - `suma(n)` le suma `n` a `valor`.
> - `reinicia()` deja `valor` en 0.
> - Las firmas ya están escritas en el editor, en el lenguaje que elijas (C++, Java, Python o Rust). En Rust los métodos van en snake_case (`get_valor`) y el constructor es `new`.
> - Ejemplo: `a = Contador(1); a.incrementa(); a.getValor(); a.incrementa(); a.incrementa(); a.incrementa(); a.getValor(); a.getValor()` → regresan `2, 5, 5`.
> - Ejemplo: `a = Contador(7); a.incrementa(); a.incrementa(); a.getValor(); a.getValor()` → regresan `9, 9`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Completa la clase `Contador`: sus atributos `valor` son privados (enteros) y faltan los cuerpos del constructor y de los métodos.

Respuesta: $\begin{array}{l}\texttt{a = Contador(1); a.incrementa(); a.getValor(); a.incrementa(); a.incrementa(); a.incrementa(); a.getValor(); a.getValor()}\;\to\;\texttt{2, 5, 5} \\[2pt] \texttt{a = Contador(7); a.incrementa(); a.incrementa(); a.getValor(); a.getValor()}\;\to\;\texttt{9, 9} \\[2pt] \texttt{a = Contador(-4); a.getValor(); a.incrementa(); a.reinicia(); a.getValor(); a.incrementa(); a.getValor(); a.incrementa(); a.getValor()}\;\to\;\texttt{-4, 0, 1, 2} \\[2pt] \texttt{a = Contador(-5); a.getValor(); a.incrementa(); a.getValor(); a.incrementa(); a.getValor()}\;\to\;\texttt{-5, -4, -3} \\[2pt] \texttt{a = Contador(18); a.incrementa(); a.incrementa(); a.reinicia(); a.getValor()}\;\to\;\texttt{0} \\[2pt] \texttt{a = Contador(-4); a.getValor(); a.incrementa(); a.getValor(); a.suma(6); a.incrementa(); a.getValor()}\;\to\;\texttt{-4, -3, 4} \\[2pt] \texttt{a = Contador(3); a.incrementa(); a.incrementa(); a.getValor(); a.getValor()}\;\to\;\texttt{5, 5}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `en-write/4/7`

> - El constructor guarda `h` en `horas` (de 0 a 23) y `m` en `minutos` (de 0 a 59).
> - `getHoras()` regresa `horas`.
> - `getMinutos()` regresa `minutos`.
> - `avanza(min)` avanza `min` minutos (`min` ≥ 0): los minutos pasan de 59 a 0 sumando una hora, y las horas de 23 a 0.
> - `totalMinutos()` regresa cuántos minutos han pasado desde las 0:00 (horas × 60 + minutos).
> - Las firmas ya están escritas en el editor, en el lenguaje que elijas (C++, Java, Python o Rust). En Rust los métodos van en snake_case (`get_horas`) y el constructor es `new`.
> - Ejemplo: `a = Reloj(21, 50); b = Reloj(14, 0); b.avanza(59); b.totalMinutos(); b.avanza(37); a.avanza(30); a.getHoras(); a.getMinutos(); a.totalMinutos(); b.getHoras(); b.getMinutos(); b.totalMinutos()` → regresan `899, 22, 20, 1340, 15, 36, 936`.
> - Ejemplo: `a = Reloj(5, 8); b = Reloj(4, 17); b.avanza(138); b.avanza(57); b.avanza(3); b.getMinutos(); a.getHoras(); a.getMinutos(); a.totalMinutos(); b.getHoras(); b.getMinutos(); b.totalMinutos()` → regresan `35, 5, 8, 308, 7, 35, 455`.
> - Además de los ejemplos, se prueba con otros casos (7 en total), incluidos los extremos.
>
> Completa la clase `Reloj`: sus atributos `horas` y `minutos` son privados (enteros) y faltan los cuerpos del constructor y de los métodos.

Respuesta: $\begin{array}{l}\texttt{a = Reloj(21, 50); b = Reloj(14, 0); b.avanza(59); b.totalMinutos(); b.avanza(37); a.avanza(30); a.getHoras(); a.getMinutos(); a.totalMinutos(); b.getHoras(); b.getMinutos(); b.totalMinutos()}\;\to\;\texttt{899, 22, 20, 1340, 15, 36, 936} \\[2pt] \texttt{a = Reloj(5, 8); b = Reloj(4, 17); b.avanza(138); b.avanza(57); b.avanza(3); b.getMinutos(); a.getHoras(); a.getMinutos(); a.totalMinutos(); b.getHoras(); b.getMinutos(); b.totalMinutos()}\;\to\;\texttt{35, 5, 8, 308, 7, 35, 455} \\[2pt] \texttt{a = Reloj(2, 58); a.avanza(73); a.getMinutos(); a.avanza(27); a.avanza(58); a.getMinutos(); a.avanza(15); a.getHoras(); a.getMinutos(); a.totalMinutos()}\;\to\;\texttt{11, 36, 5, 51, 351} \\[2pt] \texttt{a = Reloj(23, 59); a.getHoras(); a.avanza(2920); a.avanza(1700); a.getHoras(); a.avanza(2527); a.avanza(7); a.getHoras(); a.getMinutos(); a.totalMinutos()}\;\to\;\texttt{23, 4, 23, 13, 1393} \\[2pt] \texttt{a = Reloj(0, 0); a.totalMinutos(); a.avanza(33); a.avanza(43); a.avanza(49); a.getMinutos(); a.avanza(14); a.getHoras(); a.getHoras(); a.getMinutos(); a.totalMinutos()}\;\to\;\texttt{0, 5, 2, 2, 19, 139} \\[2pt] \texttt{a = Reloj(23, 59); a.getHoras(); a.avanza(59); a.avanza(14); a.avanza(33); a.getMinutos(); a.avanza(0); a.getHoras(); a.getHoras(); a.getMinutos(); a.totalMinutos()}\;\to\;\texttt{23, 45, 1, 1, 45, 105} \\[2pt] \texttt{a = Reloj(1, 6); a.avanza(30); a.getMinutos(); a.avanza(57); a.avanza(32); a.avanza(18); a.getHoras(); a.getMinutos(); a.totalMinutos()}\;\to\;\texttt{36, 3, 23, 203}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la clase Contador en C++, Java, Python o Rust, como en el código inicial: los atributos privados valor (int), el constructor (inicial) y los métodos getValor(), incrementa(), suma(n), reinicia() (en Rust, en snake_case dentro de impl; new es el constructor). Dentro de los métodos se admiten int, if, while, for, return y llamadas a otros métodos del objeto. Se ejecuta con 7 pruebas que crean objetos y llaman a sus métodos. Ejemplos: `#include <iostream>
using namespace std;

class Contador {
private:
    int valor;

public:
    Contador(int inicial) {
        
    }

    int getValor() {
        
    }

    void incrementa() {
        
    }

    void suma(int n) {
        
    }

    void reinicia() {
        
    }
};
`.
- `lang`: El lenguaje del código: "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C++). Ejemplos: `cpp`, `java`, `py`, `rs`.

## Herencia

Notación del tema: [glosario](glosario.md#herencia).

| Id | Tipo | Respuesta |
|---|---|---|
| `he-trace` | Rastreo con herencia | Salida de un programa (texto, línea por línea) |
| `he-line` | Completar la clase hija | Opción múltiple |
| `he-errors` | Errores con herencia | Opción múltiple |

### Rastreo con herencia (`he-trace`)

Salida de programas con una clase base y una clase hija que hereda sus atributos y métodos, llama al constructor de la base y redefine un método: un objeto de la hija (básico), uno de la base y uno de la hija (normal); dos hijas distintas y el método redefinido que usa la versión de la base (intermedio); un método de la base que llama al redefinido, que se busca en la clase del objeto, y ciclos (difícil).

**Ejemplo, nivel Básico** — `he-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{b:~saldo~=~100,~movs~=~1}\end{array}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `he-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{b.retiraVarias(2,~60)~=~1} \\ \texttt{c.retiraVarias(2,~60)~=~1} \\ \texttt{a:~saldo~=~200,~movs~=~1} \\ \texttt{b:~saldo~=~60,~movs~=~2} \\ \texttt{c:~saldo~=~100,~movs~=~2}\end{array}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Completar la clase hija (`he-line`)

Elegir la instrucción que falta en una clase hija para que el programa imprima una salida dada: la llamada a la versión de la base dentro del método redefinido (frente a llamarse a sí mismo, que no termina, o hacer otra cosa) y, desde el nivel normal, la llamada al constructor de la base con el argumento que le toca.

**Ejemplo, nivel Básico** — `he-line/1/7`

> ¿Qué instrucción falta en `Becario.trabaja` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{b:~horas~=~7,~pago~=~560}\end{array}$$

Respuesta: $\texttt{Empleado::trabaja(h)}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `he-line/4/7`

> ¿Qué instrucción falta en `Cheques(saldo, comision)` para que el programa imprima la salida de abajo?
>
> $$\begin{array}{l}\texttt{b:~saldo~=~340,~movs~=~2} \\ \texttt{c:~saldo~=~230,~movs~=~2}\end{array}$$

Respuesta: $\texttt{:~Cuenta(saldo)}$ · 3 pasos de solución · 2 pistas

### Errores con herencia (`he-errors`)

Identificar el error de un programa con una clase base y una hija que debería imprimir algo: el método redefinido se llama a sí mismo en lugar de a la base (no termina), la hija usa un atributo privado de la base (no compila), el método de la hija tiene otro nombre y no redefine nada, o el constructor de la hija no llama al de la base; o ver que no tiene. Con un objeto de la hija (básico), además uno de la base (normal), dos objetos (intermedio) y ciclos (difícil).

**Ejemplo, nivel Básico** — `he-errors/1/7`

> - El programa debería imprimir estos renglones:
> - `b: saldo = 245, movs = 3`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `he-errors/4/7`

> - El programa debería imprimir estos renglones:
> - `b: saldo = 110, movs = 2`
> - `c: saldo = 320, movs = 4`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

## Polimorfismo

Notación del tema: [glosario](glosario.md#polimorfismo).

| Id | Tipo | Respuesta |
|---|---|---|
| `pv-trace` | Rastreo con polimorfismo | Salida de un programa (texto, línea por línea) |
| `pv-version` | ¿Qué versión se ejecuta? | Opción múltiple |
| `pv-cpp` | Polimorfismo en C++: virtual y copias | Salida de un programa (texto, línea por línea) |
| `pv-write` | Escribir una clase hija | Función en C, C++ o Java (verificada con casos de prueba) |

### Rastreo con polimorfismo (`pv-trace`)

Salida de programas en los que una referencia del tipo de la clase base se refiere a objetos de la base y de las hijas, y cada llamada usa la versión de la clase del objeto: una función que recibe una referencia a la base (básico), además una variable de la base que cambia de objeto (normal), un arreglo de referencias recorrido con un ciclo (intermedio) y un método de la base que llama al redefinido (difícil).

**Ejemplo, nivel Básico** — `pv-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{retira~20:~1,~saldo~=~85} \\ \texttt{retira~90:~1,~saldo~=~0} \\ \texttt{a:~saldo~=~0,~movs~=~2} \\ \texttt{b:~saldo~=~85,~movs~=~1}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pv-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{cuentas[0].retiraVarias(2,~50)~=~2} \\ \texttt{cuentas[1].retiraVarias(2,~50)~=~0} \\ \texttt{cuentas[2].retiraVarias(2,~50)~=~2} \\ \texttt{a:~saldo~=~90,~movs~=~3} \\ \texttt{b:~saldo~=~30,~movs~=~3} \\ \texttt{c:~saldo~=~150,~movs~=~1}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Qué versión se ejecuta? (`pv-version`)

Elegir de qué clase es la versión de un método redefinido que se ejecuta en cada llamada de un programa, en orden: con una función que recibe una referencia a la base (básico), una variable de la base que cambia de objeto (normal), un arreglo de referencias (intermedio) y un método de la base que llama al redefinido (difícil). Una opción es la de la clase de cada variable, que es lo que haría C++ sin virtual.

**Ejemplo, nivel Básico** — `pv-version/1/7`

> - Cuentan todas las llamadas a `pago`: las de `main`, las de la función y las de otros métodos, salvo las que piden la versión de la base (`Empleado::pago`, `super.pago`), que siempre es la de `Empleado`.
>
> ¿De qué clase es la versión de `pago` que se ejecuta en cada llamada, en el orden en que se hacen?

Respuesta: $\text{Gerente, Empleado, Empleado, Gerente}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pv-version/4/7`

> - Cuentan todas las llamadas a `trabaja`: las de `main`, las de otros métodos, salvo las que piden la versión de la base (`Empleado::trabaja`, `super.trabaja`), que siempre es la de `Empleado`.
>
> ¿De qué clase es la versión de `trabaja` que se ejecuta en cada llamada, en el orden en que se hacen?

Respuesta: $\text{Empleado, Empleado, Becario, Empleado, Empleado}$ · 5 pasos de solución · 2 pistas

### Polimorfismo en C++: virtual y copias (`pv-cpp`)

Salida de programas en C++ con lo que solo pasa en ese lenguaje: un método sin virtual se busca en la clase del apuntador (básico), un objeto pasado por valor a un parámetro de la base se copia sin la parte de la hija (normal), las dos cosas con un arreglo de apuntadores (intermedio) y un método de la base que llama a uno sin virtual (difícil). Las pestañas de Java y Python explican por qué ahí no pasa.

**Ejemplo, nivel Básico** — `pv-cpp/1/7`

> ¿Qué imprime este programa en C++?

Respuesta: $\begin{array}{l}\texttt{p:~saldo~=~170,~movs~=~3} \\ \texttt{b:~saldo~=~170,~movs~=~3}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pv-cpp/4/7`

> ¿Qué imprime este programa en C++?

Respuesta: $\begin{array}{l}\texttt{p:~saldo~=~120,~movs~=~1} \\ \texttt{p:~saldo~=~130,~movs~=~1} \\ \texttt{cuentas[0].retiraVarias(3,~30)~=~2} \\ \texttt{cuentas[1].retiraVarias(3,~30)~=~3} \\ \texttt{cuentas[2].retiraVarias(3,~30)~=~3} \\ \texttt{a:~saldo~=~100,~movs~=~4} \\ \texttt{b:~saldo~=~20,~movs~=~4} \\ \texttt{c:~saldo~=~0,~movs~=~5}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Escribir una clase hija (`pv-write`)

Escribir el constructor y los métodos de una clase hija, a partir de su base completa y de sus firmas, en C++, Java o Python: el constructor llama al de la base y el método redefinido casi siempre usa la versión de la base. Se verifica con pruebas que usan variables del tipo de la base (con las que cada llamada debe usar la versión de la hija): un gerente con bono, un contador que avanza de varios en varios o una cuenta de cheques (básico); un contador con tope o un becario, también con objetos de la base (normal); una cuenta de ahorro con límite de retiros, con dos objetos de la hija (intermedio); y una base con un método que llama al redefinido (difícil).

**Ejemplo, nivel Básico** — `pv-write/1/7`

> - La clase base: `Contador` empieza en el valor que recibe; `avanza()` le suma 1 y `suma(n)` le suma `n`.
> - `ContadorPaso` hereda de `Contador` y agrega el atributo `paso` (privado y entero).
> - El constructor `ContadorPaso(inicio, paso)` llama al constructor de `Contador` con `inicio` y guarda `paso` en `paso`.
> - `avanza()` redefine el de `Contador`: le suma `paso` a `valor` (sin usar el `avanza` de `Contador`).
> - Las pruebas también usan variables del tipo de la base que se refieren a un `ContadorPaso`: `Contador *p = &b` y `p->avanza(…)` en C++, `Contador p = b` en Java, `p = b` en Python. Con ellas, cada llamada debe usar la versión de `ContadorPaso`.
> - La herencia y las firmas ya están escritas en el editor, en el lenguaje que elijas (C++, Java o Python; C no tiene clases y Rust no tiene herencia).
> - Ejemplo: `b = ContadorPaso(0, 2); Contador p = b; p.avanza(); p.suma(1); p.getValor(); p.avanza(); p.getValor(); b.suma(3); b.avanza(); b.getValor()` → regresan `3, 5, 10`.
> - Ejemplo: `b = ContadorPaso(5, 5); Contador p = b; p.suma(2); p.getValor(); p.avanza(); p.avanza(); b.avanza(); b.avanza(); b.suma(1); b.getValor()` → regresan `7, 28`.
> - Además de los ejemplos, se prueba con otros casos (6 en total).
>
> Completa la clase `ContadorPaso`, hija de `Contador`: `Contador` ya está completa en el editor (no la cambies) y faltan los cuerpos del constructor de `ContadorPaso` y de su método `avanza()`.

Respuesta: $\begin{array}{l}\texttt{b = ContadorPaso(0, 2); Contador p = b; p.avanza(); p.suma(1); p.getValor(); p.avanza(); p.getValor(); b.suma(3); b.avanza(); b.getValor()}\;\to\;\texttt{3, 5, 10} \\[2pt] \texttt{b = ContadorPaso(5, 5); Contador p = b; p.suma(2); p.getValor(); p.avanza(); p.avanza(); b.avanza(); b.avanza(); b.suma(1); b.getValor()}\;\to\;\texttt{7, 28} \\[2pt] \texttt{b = ContadorPaso(0, 2); Contador p = b; p.suma(1); p.suma(2); p.suma(1); b.suma(1); b.getValor()}\;\to\;\texttt{5} \\[2pt] \texttt{b = ContadorPaso(1, 2); b.avanza(); b.suma(1); b.avanza(); b.getValor()}\;\to\;\texttt{6} \\[2pt] \texttt{b = ContadorPaso(3, 2); Contador p = b; p.avanza(); p.avanza(); b.suma(1); b.suma(1); b.avanza(); b.getValor()}\;\to\;\texttt{11} \\[2pt] \texttt{b = ContadorPaso(4, 3); b.suma(2); b.avanza(); b.avanza(); b.getValor()}\;\to\;\texttt{12}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pv-write/4/7`

> - La clase base: `Cuenta` guarda el saldo y cuántos movimientos (`movs`) se han hecho: `deposita` suma al saldo y `retira` solo resta si alcanza (regresa 1; si no, 0 y no cambia nada). Además, `retiraVarias` llama a `retira`.
> - `Cheques` hereda de `Cuenta` y agrega el atributo `comision` (privado y entero).
> - El constructor `Cheques(saldo, comision)` llama al constructor de `Cuenta` con `saldo` y guarda `comision` en `comision`.
> - `retira(m)` redefine el de `Cuenta`: usa el `retira` de `Cuenta` con `m + comision` y regresa lo que ese regresa (así el retiro solo se hace si alcanza para los dos).
> - Las pruebas también usan variables del tipo de la base que se refieren a un `Cheques`: `Cuenta *p = &b` y `p->retira(…)` en C++, `Cuenta p = b` en Java, `p = b` en Python. Con ellas, cada llamada debe usar la versión de `Cheques`.
> - La herencia y las firmas ya están escritas en el editor, en el lenguaje que elijas (C++, Java o Python; C no tiene clases y Rust no tiene herencia).
> - Ejemplo: `b = Cheques(100, 5); c = Cheques(300, 15); Cuenta p = c; p.deposita(20); p.retira(40); p.getMovs(); p.retiraVarias(3, 20); p = b; p.deposita(30); p.retira(50); p.retiraVarias(4, 30); p.getMovs(); b.deposita(30); b.getSaldo(); b.getMovs(); c.getSaldo(); c.getMovs()` → regresan `1, 2, 3, 1, 2, 4, 35, 5, 160, 5`.
> - Ejemplo: `b = Cheques(210, 15); a = Cuenta(60); Cuenta p = b; p.retira(90); p.retira(120); p.deposita(20); p.getSaldo(); p.retiraVarias(2, 20); p = a; p.retira(60); p.deposita(40); p.retiraVarias(4, 50); p.getMovs(); b.deposita(20); b.getSaldo(); b.getMovs(); a.getSaldo(); a.getMovs()` → regresan `1, 0, 125, 2, 1, 0, 2, 75, 5, 40, 2`.
> - Además de los ejemplos, se prueba con otros casos (7 en total).
>
> Completa la clase `Cheques`, hija de `Cuenta`: `Cuenta` ya está completa en el editor (no la cambies) y faltan los cuerpos del constructor de `Cheques` y de su método `retira(m)`.

Respuesta: $\begin{array}{l}\texttt{b = Cheques(100, 5); c = Cheques(300, 15); Cuenta p = c; p.deposita(20); p.retira(40); p.getMovs(); p.retiraVarias(3, 20); p = b; p.deposita(30); p.retira(50); p.retiraVarias(4, 30); p.getMovs(); b.deposita(30); b.getSaldo(); b.getMovs(); c.getSaldo(); c.getMovs()}\;\to\;\texttt{1, 2, 3, 1, 2, 4, 35, 5, 160, 5} \\[2pt] \texttt{b = Cheques(210, 15); a = Cuenta(60); Cuenta p = b; p.retira(90); p.retira(120); p.deposita(20); p.getSaldo(); p.retiraVarias(2, 20); p = a; p.retira(60); p.deposita(40); p.retiraVarias(4, 50); p.getMovs(); b.deposita(20); b.getSaldo(); b.getMovs(); a.getSaldo(); a.getMovs()}\;\to\;\texttt{1, 0, 125, 2, 1, 0, 2, 75, 5, 40, 2} \\[2pt] \texttt{b = Cheques(290, 5); Cuenta p = b; p.deposita(10); p.retira(80); p.retira(120); p.getMovs(); p.retiraVarias(3, 60); b.retira(100); b.retira(90); b.retira(40); b.getSaldo(); b.getMovs()}\;\to\;\texttt{1, 1, 3, 1, 0, 0, 0, 25, 4} \\[2pt] \texttt{b = Cheques(250, 10); c = Cheques(250, 15); c.retira(70); c.retira(40); b.getSaldo(); b.getMovs(); c.getSaldo(); c.getMovs()}\;\to\;\texttt{1, 1, 250, 0, 110, 2} \\[2pt] \texttt{b = Cheques(140, 5); c = Cheques(100, 15); a = Cuenta(260); Cuenta p = c; p.retira(80); p.retira(50); p.retiraVarias(3, 60); p = a; p.retira(110); p.deposita(80); p.retiraVarias(3, 40); p.getSaldo(); b.retira(90); c.retira(100); b.getSaldo(); b.getMovs(); c.getSaldo(); c.getMovs(); a.getSaldo(); a.getMovs()}\;\to\;\texttt{1, 0, 0, 1, 3, 110, 1, 0, 45, 1, 5, 1, 110, 5} \\[2pt] \texttt{b = Cheques(220, 15); Cuenta p = b; p.deposita(50); p.retira(40); p.retiraVarias(3, 40); b.retira(60); b.getSaldo(); b.getMovs()}\;\to\;\texttt{1, 3, 0, 50, 5} \\[2pt] \texttt{b = Cheques(130, 5); a = Cuenta(90); b.retira(100); a.deposita(20); a.deposita(40); b.getSaldo(); b.getMovs(); a.getSaldo(); a.getMovs()}\;\to\;\texttt{1, 25, 1, 150, 2}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El código de la clase ContadorPaso en C++, Java, Python o Rust, como en el código inicial: los atributos privados paso (int), el constructor (inicio, paso) y los métodos avanza() (en Rust, en snake_case dentro de impl; new es el constructor). Dentro de los métodos se admiten int, if, while, for, return y llamadas a otros métodos del objeto. Se ejecuta con 6 pruebas que crean objetos y llaman a sus métodos. Ejemplos: `#include <iostream>
using namespace std;

class Contador {
protected:
    int valor;

public:
    Contador(int inicio) {
        valor = inicio;
    }

    virtual void avanza() {
        valor++;
    }

    void suma(int n) {
        valor += n;
    }

    int getValor() {
        return valor;
    }
};

class ContadorPaso : public Contador {
private:
    int paso;

public:
    ContadorPaso(int inicio, int paso) {
        
    }

    void avanza() override {
        
    }
};
`.
- `lang`: El lenguaje del código: "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C++). Ejemplos: `cpp`, `java`, `py`, `rs`.

<!-- Área: Programación 3 -->

## Clases abstractas e interfaces

Notación del tema: [glosario](glosario.md#clases-abstractas-e-interfaces).

| Id | Tipo | Respuesta |
|---|---|---|
| `ab-trace` | Rastreo con interfaces | Salida de un programa (texto, línea por línea) |
| `ab-can` | ¿De qué clases hay objetos? | Opción múltiple |
| `ab-errors` | Errores con clases abstractas | Opción múltiple |

### Rastreo con interfaces (`ab-trace`)

Salida de programas con una interfaz (Figura, Descuento) o una clase abstracta (Empleado) y las clases que la implementan: una función que recibe la interfaz (básico), además una variable de la interfaz que cambia de objeto (normal), un arreglo de la interfaz recorrido con un ciclo (intermedio) y la clase abstracta cuyo método normal llama al abstracto, con tres objetos (difícil).

**Ejemplo, nivel Básico** — `ab-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{area~=~12,~perimetro~=~16} \\ \texttt{area~=~8,~perimetro~=~12}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ab-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{p:~area~=~21} \\ \texttt{p:~area~=~64} \\ \texttt{figuras[0]:~area~=~21} \\ \texttt{figuras[1]:~area~=~64} \\ \texttt{figuras[2]:~area~=~24} \\ \texttt{perimetro~total~=~68}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿De qué clases hay objetos? (`ab-can`)

Elegir de cuáles clases de un programa se pueden crear objetos: no de la interfaz ni de la clase abstracta, ni de una hija a la que le falta un método abstracto (básico) o que lo escribe con otro nombre (normal); sí de la nieta que implementa lo que le faltaba (intermedio y difícil).

**Ejemplo, nivel Básico** — `ab-can/1/7`

> - Las clases del programa: `Figura`, `Triangulo`, `Rectangulo`. El `main` crea un objeto de cada clase de la que se puede.
>
> ¿De cuáles de estas clases se pueden crear objetos?

Respuesta: $\text{Triangulo}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ab-can/4/7`

> - Las clases del programa: `Figura`, `Cuadrado`, `Triangulo`, `Rectangulo`. El `main` crea un objeto de cada clase de la que se puede.
>
> ¿De cuáles de estas clases se pueden crear objetos?

Respuesta: $\text{Triangulo}$ · 3 pasos de solución · 2 pistas

### Errores con clases abstractas (`ab-errors`)

Identificar el error de un programa con una interfaz o una clase abstracta que debería imprimir algo: crea un objeto de la interfaz o de la clase abstracta, una clase hija no implementa un método abstracto, o lo escribe con otro nombre (y sigue siendo abstracta); o ver que no tiene. Con una función que recibe la interfaz (básico), una variable de la interfaz (normal) y un arreglo (intermedio y difícil).

**Ejemplo, nivel Básico** — `ab-errors/1/7`

> - El programa debería imprimir estos renglones:
> - `area = 12, perimetro = 14`
> - `area = 16, perimetro = 16`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ab-errors/4/7`

> - El programa debería imprimir estos renglones:
> - `area = 9, perimetro = 20`
> - `area = 49, perimetro = 28`
> - `area = 12, perimetro = 14`
> - `figuras[0]: area = 49`
> - `figuras[1]: area = 12`
> - `figuras[2]: area = 9`
> - `perimetro total = 62`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

## Excepciones

Notación del tema: [glosario](glosario.md#excepciones).

| Id | Tipo | Respuesta |
|---|---|---|
| `ex-trace` | Rastreo con excepciones | Salida de un programa (texto, línea por línea) |
| `ex-catch` | ¿Qué catch la atrapa? | Opción múltiple |
| `ex-errors` | Errores con excepciones | Opción múltiple |

### Rastreo con excepciones (`ex-trace`)

Salida de programas con una función que lanza excepciones (de dos clases hijas de una base) y try / catch: un try con dos llamadas (básico), un try dentro de un ciclo con dos catch (normal), una función sin try entre main y la que lanza (intermedio) y una función que atrapa una, vuelve a lanzar la otra y tiene finally (difícil).

**Ejemplo, nivel Básico** — `ex-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{inicio} \\ \texttt{error:~saldo~insuficiente} \\ \texttt{fin:~saldo~=~50}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ex-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{ok~20} \\ \texttt{revisado~20} \\ \texttt{no~alcanza~para~60} \\ \texttt{revisado~60} \\ \texttt{se~pasa:~monto~incorrecto} \\ \texttt{revisado~-20} \\ \texttt{main:~monto~incorrecto} \\ \texttt{ok~10} \\ \texttt{revisado~10} \\ \texttt{final:~saldo~=~20}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Qué catch la atrapa? (`ex-catch`)

Elegir qué bloque catch atrapa la excepción que lanza una llamada, según su clase y las de los catch, o si ninguno y el programa se detiene: uno o dos catch en main (básico), dos o tres, entre ellos quizá el de cualquier excepción (normal), también un catch en la función de en medio (intermedio) y con finally (difícil).

**Ejemplo, nivel Básico** — `ex-catch/1/7`

> - `MontoInvalido` y `SaldoInsuficiente` heredan de `ErrorBanco`.
>
> ¿Qué bloque atrapa la excepción que lanza `retira(50, 100)`?

Respuesta: $\text{catch (ErrorBanco)}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ex-catch/4/7`

> - `MontoInvalido` y `SaldoInsuficiente` heredan de `ErrorBanco`.
>
> ¿Qué bloque atrapa la excepción que lanza `retira(50, 110)`?

Respuesta: $\text{catch (Exception)}$ · 3 pasos de solución · 2 pistas

### Errores con excepciones (`ex-errors`)

Identificar el error de un programa que procesa una lista de datos con una función que lanza excepciones: falta un catch y el programa se detiene, el try encierra todo el ciclo y la primera excepción lo termina, o (desde el nivel normal) el catch de la base va antes que el de la hija y este nunca se usa; o ver que no tiene.

**Ejemplo, nivel Básico** — `ex-errors/1/7`

> - `MontoInvalido` y `SaldoInsuficiente` heredan de `ErrorBanco`. El programa debería imprimir estos renglones:
> - `error: monto incorrecto`
> - `saldo = 120`
> - `aviso: saldo insuficiente`
> - `saldo = 90`
> - `final: saldo = 90`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ex-errors/4/7`

> - `MontoInvalido` y `SaldoInsuficiente` heredan de `ErrorBanco`. El programa debería imprimir estos renglones:
> - `saldo = 130`
> - `saldo = 90`
> - `aviso: saldo insuficiente`
> - `error: monto incorrecto`
> - `saldo = 70`
> - `saldo = 10`
> - `final: saldo = 10`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

## Genéricos y plantillas

Notación del tema: [glosario](glosario.md#genéricos-y-plantillas).

| Id | Tipo | Respuesta |
|---|---|---|
| `gn-trace` | Rastreo con funciones genéricas | Salida de un programa (texto, línea por línea) |
| `gn-type` | ¿Qué tipo toma T? | Opción múltiple |
| `gn-inst` | Versiones de una plantilla | Opción múltiple |

### Rastreo con funciones genéricas (`gn-trace`)

Salida de programas que llaman a funciones genéricas (mayor, menor, limita, mayorDe3) con int, double y char: con números (básico), con variables y una función de tres parámetros (normal), con llamadas anidadas y letras mayúsculas y minúsculas (intermedio) y con una genérica que llama a otra y asignaciones en main (difícil).

**Ejemplo, nivel Básico** — `gn-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{n} \\ \texttt{4.25} \\ \texttt{18}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gn-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{n~=~30} \\ \texttt{c~=~s} \\ \texttt{x~=~7.5} \\ \texttt{s}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Qué tipo toma T? (`gn-type`)

Elegir qué tipo toma el parámetro T de una función genérica en una llamada (int, double o char), o ver que no compila porque sus argumentos son de dos tipos: con números (básico), con variables (normal), con expresiones como c + 1, n / 2 o (double) n (intermedio) y con llamadas anidadas (difícil).

**Ejemplo, nivel Básico** — `gn-type/1/7`

> - `mayor` es una función genérica: sus parámetros y lo que regresa son de tipo `T`.
>
> Si al final de `main` se imprime `mayor(4.25, 16)`, ¿qué tipo toma `T` en esa llamada?

Respuesta: $\text{No compila}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gn-type/4/7`

> - `mayor` es una función genérica: sus parámetros y lo que regresa son de tipo `T`.
>
> Si al final de `main` se imprime `mayor(mayor(8, m), d)`, ¿qué tipo toma `T` en esa llamada?

Respuesta: $\text{No compila}$ · 3 pasos de solución · 2 pistas

### Versiones de una plantilla (`gn-inst`)

Contar cuántas versiones de una función genérica genera el compilador de C++ (una por cada tipo con que se usa, no por cada llamada) y decir cuáles: con números (básico), con variables (normal), con expresiones como c + 1 o 4.0 (intermedio) y también las que pide otra función genérica que la llama (difícil).

**Ejemplo, nivel Básico** — `gn-inst/1/7`

> - `mayor` es una función genérica (`template <typename T>`).
>
> ¿Cuántas versiones de `mayor` genera el compilador de C++ para este programa, y cuáles?

Respuesta: $\text{1}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gn-inst/4/7`

> - `mayor` es una función genérica (`template <typename T>`).
>
> ¿Cuántas versiones de `mayor` genera el compilador de C++ para este programa, y cuáles?

Respuesta: $\text{2}$ · 3 pasos de solución · 2 pistas

## Colecciones: listas

Notación del tema: [glosario](glosario.md#colecciones-listas).

| Id | Tipo | Respuesta |
|---|---|---|
| `li-trace` | Rastreo con listas | Salida de un programa (texto, línea por línea) |
| `li-final` | ¿Cómo queda la lista? | Opción múltiple |
| `li-errors` | Errores al recorrer una lista | Opción múltiple |

### Rastreo con listas (`li-trace`)

Salida de programas que usan listas (vector, ArrayList, list, Vec): agregar al final y leer posiciones (básico); insertar, quitar y cambiar en una posición (normal); recorrer con un for de cada elemento y llenar otra lista (intermedio), y quitar elementos dentro de un ciclo sin saltarse ninguno (difícil).

**Ejemplo, nivel Básico** — `li-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{tam~=~4} \\ \texttt{v[0]~=~18} \\ \texttt{ultimo~=~51} \\ \texttt{tam~=~5}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `li-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{se~quitaron~2} \\ \texttt{7~3~23~5~9~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Cómo queda la lista? (`li-final`)

Elegir cómo queda una lista después de agregar, insertar, quitar y cambiar elementos por su posición (al insertar o quitar, los de después se recorren): dos operaciones con posiciones fijas (básico), tres (normal), posiciones calculadas con el tamaño (intermedio) y también valores tomados de la lista (difícil).

**Ejemplo, nivel Básico** — `li-final/1/7`

> ¿Cómo queda la lista `v` al final del programa?

Respuesta: $\texttt{[8, 1, 56]}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `li-final/4/7`

> ¿Cómo queda la lista `v` al final del programa?

Respuesta: $\texttt{[4, 42, 52, 47]}$ · 4 pasos de solución · 2 pistas

### Errores al recorrer una lista (`li-errors`)

Identificar el error de un programa que recorre una lista con índices: llega a la posición del tamaño, que no existe, y se detiene; nunca procesa la posición 0; o, al quitar elementos dentro del ciclo, se salta el que se recorre; o ver que no tiene: imprimir y sumar (básico), también del último al primero (normal) y quitar los que cumplen una condición (intermedio y difícil).

**Ejemplo, nivel Básico** — `li-errors/1/7`

> Este programa debería imprimir los elementos de `v`, uno en cada renglón. ¿Qué error tiene?

Respuesta: $\text{Se sale de la lista}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `li-errors/4/7`

> Este programa debería quitar de `v` los menores que 25 e imprimir cuántos quedan y cuáles son. ¿Qué error tiene?

Respuesta: $\text{Se sale de la lista}$ · 4 pasos de solución · 2 pistas

## Colecciones: mapas y conjuntos

Notación del tema: [glosario](glosario.md#colecciones-mapas-y-conjuntos).

| Id | Tipo | Respuesta |
|---|---|---|
| `co-trace` | Rastreo con mapas y conjuntos | Salida de un programa (texto, línea por línea) |
| `co-final` | ¿Cómo queda el mapa? | Opción múltiple |
| `co-errors` | Errores al contar con un mapa | Opción múltiple |

### Rastreo con mapas y conjuntos (`co-trace`)

Salida de programas con mapas y conjuntos ordenados (map y set, TreeMap y TreeSet, dict y set, BTreeMap y BTreeSet): un conjunto con repetidos que se recorre de menor a mayor (básico); un mapa en el que se guarda otra vez en una clave (normal); contar cuántas veces aparece cada valor (intermedio), y encontrar los repetidos o la última posición de cada valor (difícil).

**Ejemplo, nivel Básico** — `co-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{tam~=~4} \\ \texttt{tam~=~4} \\ \texttt{18~esta} \\ \texttt{15~18~24~46~}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `co-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{distintos:~4} \\ \texttt{repetidos:~3} \\ \texttt{1~16~23~}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Cómo queda el mapa? (`co-final`)

Elegir cómo queda un mapa después de guardar (si la clave ya está, se reemplaza su valor), quitar claves y contar: guardar y quitar (básico); también contar claves que están y que no (normal); valores tomados de otras claves (intermedio), y contar los valores de una lista (difícil).

**Ejemplo, nivel Básico** — `co-final/1/7`

> ¿Cómo queda el mapa `m` al final del programa? (Se escribe como `{clave: valor, ...}`, de la clave menor a la mayor.)

Respuesta: $\texttt{\{1: 15, 5: 12\}}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `co-final/4/7`

> ¿Cómo queda el mapa `m` al final del programa? (Se escribe como `{clave: valor, ...}`, de la clave menor a la mayor.)

Respuesta: $\texttt{\{3: 2, 11: 15\}}$ · 4 pasos de solución · 2 pistas

### Errores al contar con un mapa (`co-errors`)

Identificar el error de un programa que cuenta o suma por clave con un mapa: lee una clave que todavía no está y se detiene, reemplaza el valor en vez de sumarle, o empieza la cuenta de una clave nueva en 0; o ver que no tiene: contar los valores de una lista (básico), también sumar por grupo (normal e intermedio) y contar por el último dígito (difícil).

**Ejemplo, nivel Básico** — `co-errors/1/7`

> Este programa debería contar cuántas veces aparece cada valor de `v` e imprimir cada valor con su cuenta. ¿Qué error tiene?

Respuesta: $\text{Lee una clave que no está}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `co-errors/4/7`

> Este programa debería sumar las cantidades de `a` de cada grupo (el grupo de `a[i]` es `g[i]`) e imprimir cada grupo con su suma. ¿Qué error tiene?

Respuesta: $\text{Lee una clave que no está}$ · 4 pasos de solución · 2 pistas

## Patrones de diseño

Notación del tema: [glosario](glosario.md#patrones-de-diseño).

| Id | Tipo | Respuesta |
|---|---|---|
| `pt-trace` | Rastreo con estrategia y fábrica | Salida de un programa (texto, línea por línea) |
| `pt-which` | ¿Qué patrón es? | Opción múltiple |
| `pt-errors` | Errores con estrategia y fábrica | Opción múltiple |

### Rastreo con estrategia y fábrica (`pt-trace`)

Salida de programas con patrones de diseño: una clase que le pasa el trabajo a su estrategia (un objeto de la interfaz que guarda en un atributo) (básico), la estrategia que se cambia con cambia(…) mientras el programa corre (normal), una fábrica que crea objetos de distintas clases según un código (intermedio) y una fábrica que crea las estrategias (difícil).

**Ejemplo, nivel Básico** — `pt-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{cobra(50)~=~50} \\ \texttt{cobra(90)~=~70} \\ \texttt{total~=~120}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pt-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{cobra(80)~=~80} \\ \texttt{cobra(60)~=~45} \\ \texttt{cobra(160)~=~90} \\ \texttt{total~=~215}\end{array}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Qué patrón es? (`pt-which`)

Reconocer el patrón de diseño de un programa con una interfaz: estrategia (una clase guarda un objeto de la interfaz y le pasa el trabajo), fábrica (una función decide de qué clase es el objeto que crea), los dos, o ninguno (solo objetos de la interfaz y una función que la recibe). Desde el nivel normal también aparece «los dos»; desde el intermedio, con tres clases.

**Ejemplo, nivel Básico** — `pt-which/1/7`

> - El programa imprime: `cobra(90) = 70`, `cobra(130) = 117`, `total = 187`.
>
> ¿Qué patrón de diseño usa el programa?

Respuesta: $\text{Estrategia}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pt-which/4/7`

> - El programa imprime: `cobra(70) = 70`, `cobra(100) = 65`, `cobra(80) = 60`, `total = 195`.
>
> ¿Qué patrón de diseño usa el programa?

Respuesta: $\text{Estrategia}$ · 3 pasos de solución · 2 pistas

### Errores con estrategia y fábrica (`pt-errors`)

Identificar el error de un programa con patrones de diseño que debería imprimir algo: el atributo de la estrategia es de una clase concreta, una clase no implementa la interfaz, el constructor no guarda la estrategia (básico, con estrategia); la fábrica crea un objeto de la interfaz o se guarda lo que regresa en una variable de una clase concreta (normal, con fábrica); o ver que no tiene. En los niveles intermedio y difícil, con los dos patrones.

**Ejemplo, nivel Básico** — `pt-errors/1/7`

> - El programa debería imprimir estos renglones:
> - `cobra(90) = 70`
> - `cobra(130) = 117`
> - `total = 187`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pt-errors/4/7`

> - El programa debería imprimir estos renglones:
> - `cobra(160) = 60`
> - `cobra(80) = 60`
> - `total = 120`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{No tiene errores}$ · 2 pasos de solución · 2 pistas

## Patrón observador

Notación del tema: [glosario](glosario.md#patrón-observador).

| Id | Tipo | Respuesta |
|---|---|---|
| `ob-trace` | Rastreo con el patrón observador | Salida de un programa (texto, línea por línea) |
| `ob-count` | Contar avisos del observador | Varios resultados, por partes |
| `ob-errors` | Errores con el patrón observador | Opción múltiple |

### Rastreo con el patrón observador (`ob-trace`)

Salida de programas con el patrón observador: un sujeto (Termometro, Producto) con una lista de observadores a los que les avisa cada cambio. Todos suscritos desde el principio (básico), suscripciones entre los cambios y un objeto suscrito dos veces (normal), dos sujetos que comparten un observador (intermedio) y un sujeto que solo avisa cuando el valor cambia (difícil).

**Ejemplo, nivel Básico** — `ob-trace/1/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{alarma:~30~>~25} \\ \texttt{pantalla~1:~30} \\ \texttt{pantalla~1:~15}\end{array}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ob-trace/4/7`

> ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{alarma:~33~>~30} \\ \texttt{pantalla~5:~33} \\ \texttt{alarma:~34~>~30} \\ \texttt{pantalla~5:~34}\end{array}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Contar avisos del observador (`ob-count`)

Contar en un programa con el patrón observador cuántas veces se llama al método de los observadores, cuántos renglones se imprimen, cuántos avisos recibe un objeto y cuántos elementos tiene la lista del sujeto. Con suscripciones entre los cambios y un objeto suscrito dos veces (normal), dos sujetos (intermedio) y un sujeto que solo avisa si el valor cambia (difícil).

**Ejemplo, nivel Básico** — `ob-count/1/7`

> Sin correr el programa, responde:

Respuesta: $\begin{aligned}&\text{llamadas: } 4 \\ &\text{renglones: } 2 \\ &\text{tamaño: } 2\end{aligned}$ · 5 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ob-count/4/7`

> Sin correr el programa, responde:

Respuesta: $\begin{aligned}&\text{avisos: } 3 \\ &\text{llamadas: } 5 \\ &\text{renglones: } 4\end{aligned}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `llamadas`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `renglones`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `tam`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Errores con el patrón observador (`ob-errors`)

Identificar el error de un programa con el patrón observador que debería imprimir algo: la lista del sujeto es de una clase concreta, una clase no implementa la interfaz, un observador se suscribe después del cambio que debía recibir (básico); desde el nivel normal, también el sujeto que avisa antes de guardar el valor nuevo; o ver que no tiene error. En los niveles intermedio y difícil, con dos sujetos o con un sujeto que solo avisa si el valor cambia.

**Ejemplo, nivel Básico** — `ob-errors/1/7`

> - El programa debería imprimir estos renglones:
> - `alarma: 30 > 25`
> - `pantalla 1: 30`
> - `pantalla 1: 15`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{Una clase tiene actualiza pero no implementa Observador}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ob-errors/4/7`

> - El programa debería imprimir estos renglones:
> - `alarma: 33 > 30`
> - `pantalla 5: 33`
> - `alarma: 34 > 30`
> - `pantalla 5: 34`
>
> ¿Qué error tiene el programa?

Respuesta: $\text{La lista de Termometro es de una clase concreta, no de Observador}$ · 3 pasos de solución · 2 pistas

## Complejidad de algoritmos

Notación del tema: [glosario](glosario.md#complejidad-de-algoritmos).

| Id | Tipo | Respuesta |
|---|---|---|
| `cx-count` | Contar operaciones | Varios resultados, por partes |
| `cx-order` | Notación O grande | Opción múltiple |
| `cx-time` | Comparar algoritmos | Número exacto |

### Contar operaciones (`cx-count`)

Cuántas operaciones hace una función en función de n: lo que imprime, la fórmula exacta T(n) y su orden. Un ciclo (básico); dos ciclos seguidos o uno dentro de otro (normal); un ciclo interno que depende del externo, con sumas como 0 + 1 + … + (n - 1) (intermedio), y tres ciclos anidados (difícil).

**Ejemplo, nivel Básico** — `cx-count/1/7`

> La función `cuenta(n)` regresa cuántas operaciones hace: cada `cont++` cuenta una (`cont += 2` cuenta dos). ¿Qué imprime el programa? Escribe también $T(n)$, lo que regresa la función para cualquier $n \ge 1$, y su orden.

Respuesta: $\begin{aligned}&\texttt{cuenta(9)} = 11 \\ &T(n) = n + 2 \\ &O(n)\end{aligned}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cx-count/4/7`

> La función `cuenta(n)` regresa cuántas operaciones hace: cada `cont++` cuenta una (`cont += 2` cuenta dos). ¿Qué imprime el programa? Escribe también $T(n)$, lo que regresa la función para cualquier $n \ge 1$, y su orden.

Respuesta: $\begin{aligned}&\texttt{cuenta(7)} = 343 \\ &T(n) = n^{3} \\ &O(n^3)\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `valor`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `T`: Una expresión polinómica en la variable n con coeficientes exactos (enteros o fracciones). Se acepta cualquier forma equivalente, desarrollada o no, y opcionalmente precedida de «f(n) =». Ejemplos: `4n - 1`, `(n + 5)/2`, `3(n - 1) + 7`, `a_n = 4n - 1`.
- `O`: Una de las opciones: "a" ($O(1)$); "b" ($O(n)$); "c" ($O(n^2)$); "d" ($O(n^3)$). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Notación O grande (`cx-order`)

El orden de una función en notación O grande, de O(1) a O(2^n): un ciclo con límite fijo, un ciclo, uno que avanza de 2 en 2 y dos anidados (básico); ciclos seguidos, un ciclo interno con límite fijo, ciclos que duplican o parten a la mitad y tres anidados (normal); n log n, raíz de n y un ciclo interno que depende del externo (intermedio), y funciones recursivas y n + n/2 + n/4 + … (difícil).

**Ejemplo, nivel Básico** — `cx-order/1/7`

> La función `cuenta(n)` regresa cuántas veces se ejecuta `cont++`. ¿Cuál es su orden en notación O grande?

Respuesta: $O(n)$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cx-order/4/7`

> La función `llamadas(n)` regresa cuántas llamadas hace (contando la primera). ¿Cuál es su orden en notación O grande?

Respuesta: $O(\log n)$ · 4 pasos de solución · 2 pistas

### Comparar algoritmos (`cx-time`)

Usar el orden de un algoritmo para comparar: cuánto tarda con más datos si es O(n) u O(n²) (básico) u O(n³) u O(log n) (normal); cuántos datos procesa en un tiempo dado, y cuánto tarda uno O(n log n) (intermedio), y desde qué n un algoritmo hace menos operaciones que otro (difícil).

**Ejemplo, nivel Básico** — `cx-time/1/7`

> Un algoritmo de orden $O(n)$ tarda 9 milisegundos con $n = 1\,000$ datos. Si su tiempo es proporcional a $n$, ¿cuánto tarda, en milisegundos, con $n = 4\,000$ datos?

Respuesta: $36$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `cx-time/4/7`

> El algoritmo A hace $100n + 200$ operaciones y el B hace $3n^2$ con $n$ datos. ¿Cuál es el menor $n$ entero con el que A hace menos operaciones que B?

Respuesta: $36$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

## Tablas hash

Notación del tema: [glosario](glosario.md#tablas-hash).

| Id | Tipo | Respuesta |
|---|---|---|
| `ht-trace` | Rastreo con una tabla hash | Salida de un programa (texto, línea por línea) |
| `ht-place` | ¿Dónde queda cada clave? | Varios resultados, por partes |
| `ht-cost` | Factor de carga y rehash | Número exacto; varios resultados, por partes |

### Rastreo con una tabla hash (`ht-trace`)

Qué imprime un programa con una tabla hash de direccionamiento abierto en un arreglo: insertar con sondeo lineal, con una colisión (básico) o varias, con vuelta a la casilla 0 (normal); buscar una clave contando las casillas que revisa o regresando su casilla (intermedio), y sondeo cuadrático o doble hash (difícil).

**Ejemplo, nivel Básico** — `ht-trace/1/7`

> La tabla hash `t` usa sondeo lineal: `inserta` pone cada clave en la casilla `x % m` o, si está ocupada, busca otra libre. `-1` marca una casilla vacía. ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{-1~-1~-1~10~74~19~61~}\end{array}$ · 4 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ht-trace/4/7`

> La tabla hash `t` usa doble hash: `inserta` pone cada clave en la casilla `x % m` o, si está ocupada, busca otra libre. `-1` marca una casilla vacía. ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{77~92~86~-1~25~76~6~}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Dónde queda cada clave? (`ht-place`)

Insertar claves con h(k) = k mod m: con encadenamiento, la casilla de una clave, la lista más larga y el factor de carga (básico); con sondeo lineal (normal), cuadrático (intermedio) o doble hash (difícil), la casilla de una clave, cuántas casillas se revisan y qué clave queda en una casilla.

**Ejemplo, nivel Básico** — `ht-place/1/7`

> Una tabla hash de $m = 5$ casillas (de la 0 a la 4) usa $h(k) = k \bmod 5$ y resuelve las colisiones con encadenamiento: cada casilla guarda una lista, y cada clave se agrega al final de la lista de su casilla. Se insertan, en este orden, las claves 38, 96, 81, 99, 98, 46.

Respuesta: $\begin{aligned}&\text{casilla de } 46: 1 \\ &\text{la más llena: } 3 \\ &\alpha = \frac{6}{5}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ht-place/4/7`

> - Paso de cada clave: $h_2(k) = 1 + (k \bmod 12)$. Se prueban las casillas $h(k)$, $h(k) + p$, $h(k) + 2p$, …, todas módulo 13.
>
> Una tabla hash de $m = 13$ casillas (de la 0 a la 12) usa $h(k) = k \bmod 13$ y resuelve las colisiones con direccionamiento abierto y doble hash. Se insertan, en este orden, las claves 5, 21, 57, 49, 85, 46, 3.

Respuesta: $\begin{aligned}&\text{casilla de } 3: 11 \\ &\text{casillas revisadas: } 3 \\ &\text{en la casilla } 3: 46\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `casilla`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `llena`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `alpha`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Factor de carga y rehash (`ht-cost`)

El costo de una tabla hash: el factor de carga y cuántas claves caben antes de agrandarla (básico); el promedio de comparaciones al buscar con encadenamiento (normal) y las casillas que se revisan con sondeo lineal (intermedio), y el rehash: el tamaño de la tabla nueva y dónde queda una clave en ella (difícil).

**Ejemplo, nivel Básico** — `ht-cost/1/7`

> Una tabla hash de 8 casillas guarda 7 claves. ¿Cuál es su factor de carga $\alpha$? Escríbelo como fracción o decimal.

Respuesta: $\frac{7}{8}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ht-cost/4/7`

> - Al agrandarse, la tabla nueva tiene como tamaño el primer número primo que sea al menos el doble de $m$.
> - Las claves de la tabla vieja se insertan otra vez en la nueva (con la nueva $h(k)$), en el orden de sus casillas, de la 0 a la última; después se inserta la clave que provocó el rehash y las que siguen.
>
> Una tabla hash empieza con $m = 5$ casillas, usa $h(k) = k \bmod m$ y sondeo lineal, y se agranda en cuanto su factor de carga $\alpha = \frac{n}{m}$ pasaría de 0.75. Se insertan, en este orden, las claves 35, 13, 67, 33.

Respuesta: $\begin{aligned}&m = 11 \\ &\text{casilla de } 13: 3\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

Campos de respuesta (varios resultados, por partes):

- `m`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `casilla`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

## Montículos y colas de prioridad

Notación del tema: [glosario](glosario.md#montículos-y-colas-de-prioridad).

| Id | Tipo | Respuesta |
|---|---|---|
| `pq-trace` | Rastreo con un montículo | Salida de un programa (texto, línea por línea) |
| `pq-place` | ¿Cómo queda el montículo? | Varios resultados, por partes |
| `pq-cost` | Niveles y costo de un montículo | Número exacto |

### Rastreo con un montículo (`pq-trace`)

Qué imprime un programa con un montículo binario en un arreglo: insertar subiendo cada clave, en un montículo de mínimos (básico) o de mínimos o de máximos, imprimiendo el arreglo o los intercambios (normal); sacar la raíz bajando la última clave (intermedio) y construir el montículo de abajo hacia arriba (difícil).

**Ejemplo, nivel Básico** — `pq-trace/1/7`

> El arreglo `t` guarda un montículo de mínimos con `n` claves; `inserta` agrega una clave. ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{6~27~26~99~30~}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pq-trace/4/7`

> `construir` convierte el arreglo `t` en un montículo de máximos; `sacar` regresa la raíz y deja en su lugar la última clave, que baja con `baja`. ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{85~49~57~43~21~46~3~5~} \\ \texttt{sale~85} \\ \texttt{57~49~46~43~21~5~3~}\end{array}$ · 5 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### ¿Cómo queda el montículo? (`pq-place`)

Con el arreglo de un montículo: la posición del padre, el hijo derecho y el nivel de una clave (básico); dónde queda una clave al insertarla (normal); la raíz nueva y dónde queda la última clave al sacar la raíz (intermedio), y cómo queda al construirlo de abajo hacia arriba (difícil).

**Ejemplo, nivel Básico** — `pq-place/1/7`

> El arreglo `t` guarda un montículo de mínimos con 8 claves (posiciones 0 a 7): 13, 20, 59, 35, 33, 67, 62, 80.

Respuesta: $\begin{aligned}&\text{padre: } 2 \\ &\text{hijo derecho: } 62 \\ &\text{nivel: } 2\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pq-place/4/7`

> - Construir de abajo hacia arriba: se baja cada clave que tiene hijos, empezando por la posición $\left\lfloor \frac{n}{2} \right\rfloor - 1$ y terminando en la raíz.
>
> El arreglo `t` tiene 7 claves en este orden: 35, 13, 67, 33, 20, 59, 62. Se convierte en un montículo de mínimos construyéndolo de abajo hacia arriba.

Respuesta: $\begin{aligned}&\text{raíz: } 13 \\ &\text{intercambios: } 3 \\ &\text{posición 4: } 35\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `padre`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `hijo`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `nivel`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Niveles y costo de un montículo (`pq-cost`)

Cuántos niveles tiene un montículo y cuántas claves caben (básico); el peor caso al insertar y al sacar la raíz (normal); el peor caso al construirlo de abajo hacia arriba o insertando una por una (intermedio), y los intercambios de heapsort (difícil).

**Ejemplo, nivel Básico** — `pq-cost/1/7`

> ¿Cuántos niveles tiene un montículo binario con 6 claves?

Respuesta: $3$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `pq-cost/4/7`

> Heapsort ordena de menor a mayor el arreglo 10, 74, 19, 61, 5: primero lo convierte en un montículo de máximos, construyéndolo de abajo hacia arriba; después, mientras quedan claves en el montículo, cambia la raíz (el máximo) con la última clave del montículo, que sale de él, y baja la nueva raíz. ¿Cuántos intercambios hace al bajar la nueva raíz, en toda la segunda fase? No cuentes los cambios de la raíz con la última clave.

Respuesta: $4$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

## Grafos

Notación del tema: [glosario](glosario.md#grafos).

| Id | Tipo | Respuesta |
|---|---|---|
| `gf-trace` | Rastreo con un grafo | Salida de un programa (texto, línea por línea) |
| `gf-repr` | Grados, matriz y listas | Varios resultados, por partes |
| `gf-search` | Recorridos y caminos más cortos | Varios resultados, por partes |

### Rastreo con un grafo (`gf-trace`)

Qué imprime un programa con la matriz de adyacencia de un grafo: los vecinos de cada vértice en un grafo dirigido (básico), el recorrido en profundidad recursivo (normal), el recorrido en anchura con una cola (intermedio), y las distancias con un recorrido en anchura en un grafo dirigido o las componentes conexas (difícil).

**Ejemplo, nivel Básico** — `gf-trace/1/7`

> La matriz `g` guarda un grafo dirigido: `g[i][j]` vale 1 si hay una flecha de `i` a `j`. ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{0:~1~3} \\ \texttt{1:~2} \\ \texttt{2:~0} \\ \texttt{3:~0}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gf-trace/4/7`

> La matriz `g` guarda un grafo dirigido (`g[i][j]` vale 1 si hay una flecha de `i` a `j`); `distancias` calcula, con un recorrido en anchura, cuántas flechas hay en el camino más corto desde `s`. ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{0:~2} \\ \texttt{1:~3} \\ \texttt{2:~-1} \\ \texttt{3:~0} \\ \texttt{4:~1}\end{array}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Grados, matriz y listas (`gf-repr`)

Grados y número de aristas de un grafo (básico); grados de entrada y de salida de un grafo dirigido (normal); con la matriz de adyacencia, las aristas y lo que ocupan la matriz y las listas de adyacencia (intermedio), y los caminos de dos flechas y los vértices alcanzables (difícil).

**Ejemplo, nivel Básico** — `gf-repr/1/7`

> Un grafo sin dirección tiene los vértices 0 a 4 y las aristas 0–3, 0–4, 1–3, 1–4, 2–3.

Respuesta: $\begin{aligned}&\text{grado de 0: } 2 \\ &\text{aristas: } 5 \\ &\text{suma de grados: } 10\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gf-repr/4/7`

> Esta es la matriz de adyacencia $A$ de un grafo dirigido con los vértices 0 a 5 ($A_{ij} = 1$ si hay una flecha de $i$ a $j$): $A = \begin{pmatrix} 0 & 0 & 0 & 0 & 0 & 0 \\ 0 & 0 & 1 & 0 & 0 & 1 \\ 1 & 0 & 0 & 0 & 0 & 0 \\ 0 & 0 & 1 & 0 & 0 & 0 \\ 0 & 0 & 1 & 1 & 0 & 1 \\ 0 & 0 & 1 & 0 & 0 & 0 \end{pmatrix}$.

Respuesta: $\begin{aligned}&\text{de 4 a 2: } 2 \\ &\text{alcanzables: } 4\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `grado`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `aristas`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `suma`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Recorridos y caminos más cortos (`gf-search`)

Recorrer un grafo a mano: distancias con el recorrido en anchura (básico), el orden de visita y el padre en el recorrido en profundidad (normal) y en anchura (intermedio), y el algoritmo de Dijkstra: el peso del camino más corto, el vértice anterior y en qué orden se fija (difícil).

**Ejemplo, nivel Básico** — `gf-search/1/7`

> - Los vecinos se revisan de menor a mayor.
>
> Un grafo sin dirección tiene los vértices 0 a 5 y las aristas 0–2, 0–4, 1–2, 1–3, 1–4, 2–5, 4–5. Se recorre en anchura desde 0.

Respuesta: $\begin{aligned}&\text{distancia a 5: } 2 \\ &\text{a distancia 2: } 2\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `gf-search/4/7`

> Un grafo sin dirección tiene los vértices 0 a 4 y las aristas, con su peso entre paréntesis, 0–2 (4), 0–3 (3), 1–2 (5), 1–3 (3), 1–4 (9), 2–4 (3). Se buscan los caminos más cortos desde 4 con el algoritmo de Dijkstra.

Respuesta: $\begin{aligned}&\text{distancia a 1: } 8 \\ &\text{antes de 1: } 2 \\ &\text{orden de 1: } 4\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `dist`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `capa`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

## Ordenamientos avanzados

Notación del tema: [glosario](glosario.md#ordenamientos-avanzados).

| Id | Tipo | Respuesta |
|---|---|---|
| `so-trace` | Rastreo de un ordenamiento | Salida de un programa (texto, línea por línea) |
| `so-step` | Ordenar a mano | Varios resultados, por partes |
| `so-cost` | Costo de los ordenamientos | Varios resultados, por partes |

### Rastreo de un ordenamiento (`so-trace`)

Qué imprime un programa: mezclar dos arreglos ordenados contando las comparaciones (básico), mergesort de abajo hacia arriba, que imprime el arreglo después de cada pasada (normal), quicksort con el pivote del centro y dos índices que se cruzan (intermedio), y radix sort por dígitos, de las unidades al más alto (difícil).

**Ejemplo, nivel Básico** — `so-trace/1/7`

> `mezclar` junta los arreglos ordenados `a` y `b` en `c` y regresa cuántas comparaciones hizo. ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{1~18~22~24~33~38~} \\ \texttt{comparaciones:~4}\end{array}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `so-trace/4/7`

> Radix sort: `pasada(a, n, e)` ordena los números por el dígito que vale `e` (1 las unidades, 10 las decenas, …) con un conteo. ¿Qué imprime el programa?

Respuesta: $\begin{array}{l}\texttt{e=1:~42~54~64~35~77~69~} \\ \texttt{e=10:~35~42~54~64~69~77~}\end{array}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final. Ejemplos: `1 3 6 10`, `A\nfin`.

### Ordenar a mano (`so-step`)

Sin programa: mezclar dos listas ordenadas (básico), las mezclas y comparaciones de mergesort (normal), una partición de quicksort con el pivote del centro (intermedio) y el ordenamiento por conteo con sumas acumuladas (difícil).

**Ejemplo, nivel Básico** — `so-step/1/7`

> Se mezclan las listas ordenadas $A = (4, 10, 18, 24)$ y $B = (9, 27, 46)$ en una sola lista ordenada.

Respuesta: $\begin{aligned}&\text{comparaciones: } 5 \\ &\text{posición 1: } 9 \\ &\text{sin comparar: } 2\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `so-step/4/7`

> Ordenamiento por conteo del arreglo $(4, 3, 2, 2, 2, 1, 2, 3)$, con valores de 0 a 4: primero `cuenta[v]` cuenta cuántas veces aparece cada valor; luego las sumas acumuladas (`cuenta[v] += cuenta[v - 1]`, para `v` de 1 a 4); al final se recorre el arreglo de derecha a izquierda y cada número `x` va a la posición `cuenta[x] - 1` (y `cuenta[x]` baja en 1).

Respuesta: $\begin{aligned}&\text{cuenta de 2: } 4 \\ &\text{acumulada de 2: } 5 \\ &\text{primer 2: } 1\end{aligned}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `comps`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `pos`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `resto`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Costo de los ordenamientos (`so-cost`)

Cuánto cuesta: las comparaciones al mezclar dos listas (básico); mergesort: niveles, mezclas y peor caso (normal); quicksort: las comparaciones de un arreglo y el peor caso con uno ya ordenado (intermedio), y radix sort contra mergesort (difícil).

**Ejemplo, nivel Básico** — `so-cost/1/7`

> Se mezclan dos listas ordenadas, una de 39 y otra de 22 números distintos. Cada comparación pasa un elemento al resultado; cuando una lista se acaba, el resto de la otra se copia sin comparar.

Respuesta: $\begin{aligned}&\text{mínimo: } 22 \\ &\text{máximo: } 60 \\ &\text{copias: } 61\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `so-cost/4/7`

> Radix sort ordena $n = 1024$ números enteros de hasta 3 cifras: hace una pasada estable por cada cifra, de las unidades a la más alta, y en cada pasada coloca cada número en el arreglo de salida según su cifra.

Respuesta: $\begin{aligned}&\text{pasadas: } 3 \\ &\text{colocaciones: } 3072 \\ &\text{mergesort: } 9217\end{aligned}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `min`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `max`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.
- `copias`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

<!-- Área: Teoría musical -->

## Lectura en claves

Notación del tema: [glosario](glosario.md#lectura-en-claves).

| Id | Tipo | Respuesta |
|---|---|---|
| `ml-name` | Nombrar notas en el pentagrama | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |
| `ml-pos` | Ubicar una nota en el pentagrama | Opción múltiple |
| `ml-clefs` | Cambio de clave | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava); opción múltiple |
| `ml-index` | Índices acústicos (octavas) | Número entero; opción múltiple |

### Nombrar notas en el pentagrama (`ml-name`)

Leer las notas escritas en clave de sol, de fa o de do (con líneas adicionales y alteraciones).

**Ejemplo, nivel Básico** — `ml-name/1/7`

> ¿Qué nota está escrita en este pentagrama, en clave de sol? Indica también la octava de cada una (índice científico: el do central es Do4).

Respuesta: $⟪E4⟫$ · 3 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `ml-name/4/7`

> ¿Qué notas están escritas en este pentagrama, en clave de sol? Escríbelas en orden, de izquierda a derecha. Indica también la octava de cada una (índice científico: el do central es Do4).

Respuesta: $⟪E#6⟫,\ ⟪A4⟫,\ ⟪C#5⟫,\ ⟪A5⟫$ · 6 pasos de solución · 4 pistas

Campos de respuesta:

- `main`: Una nota, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Ubicar una nota en el pentagrama (`ml-pos`)

Decidir en qué línea o espacio se escribe una nota en una clave dada.

**Ejemplo, nivel Básico** — `ml-pos/1/7`

> ¿Dónde se escribe ⟪E4⟫ en clave de sol?

Respuesta: $\text{b) primera línea}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ml-pos/4/7`

> ¿Dónde se escribe ⟪E6⟫ en clave de sol? (El do central es Do4.)

Respuesta: $\text{b) tercera línea adicional superior}$ · 3 pasos de solución · 2 pistas

### Cambio de clave (`ml-clefs`)

Leer la misma posición en otra clave, o escribir el mismo sonido en otra clave.

**Ejemplo, nivel Básico** — `ml-clefs/1/7`

> Esta nota está escrita en clave de sol. Si en el mismo lugar del pentagrama se pone la clave de fa, ¿qué nota se lee? Indica la octava (do central = Do4).

Respuesta: $⟪A3⟫$ · 3 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `ml-clefs/4/7`

> Estas notas están escritas en clave de sol. Si en el mismo lugar del pentagrama se pone la clave de fa, ¿qué notas se leen? Indica la octava (do central = Do4).

Respuesta: $⟪C4⟫,\ ⟪G3⟫,\ ⟪D3⟫$ · 3 pasos de solución · 3 pistas

Campos de respuesta (notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava)):

- `main`: Una nota, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Índices acústicos (octavas) (`ml-index`)

Decir en qué octava está una nota: índice científico, franco-belga y de Helmholtz.

**Ejemplo, nivel Básico** — `ml-index/1/7`

> ¿En qué octava está esta nota (clave de sol)? Responde con el índice científico, en el que el do central es Do4.

Respuesta: $4$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ml-index/4/7`

> ¿Cómo se escribe esta nota en el índice de Helmholtz (con letras: la octava del do central es c′)? Está en clave de sol.

Respuesta: $\text{c) b}$ · 2 pasos de solución · 2 pistas

Campos de respuesta (número entero):

- `main`: Un número entero. Ejemplos: `42`.

## Figuras, compases y ritmo

Notación del tema: [glosario](glosario.md#figuras-compases-y-ritmo).

| Id | Tipo | Respuesta |
|---|---|---|
| `mr-value` | Valor de las figuras | Número entero; número exacto |
| `mr-meter` | Clasificar el compás | Varios resultados, por partes |
| `mr-complete` | Completar el compás | Opción múltiple |

### Valor de las figuras (`mr-value`)

Equivalencias entre figuras con puntillo, doble puntillo, ligaduras y grupos irregulares (tresillos, quintillos).

**Ejemplo, nivel Básico** — `mr-value/1/7`

> ¿Cuántas blancas duran lo mismo que una redonda?

Respuesta: $2$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mr-value/4/7`

> En un tresillo de negras se tocan 3 negras en el tiempo de 2. ¿Cuántas corcheas dura cada nota del tresillo? (Puede ser una fracción.)

Respuesta: $\frac{4}{3}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (número entero):

- `main`: Un número entero. Ejemplos: `42`.

Campos de respuesta (número exacto):

- `main`: Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción. Ejemplos: `42`, `-7/2`, `\frac{-7}{2}`, `0.25`.

### Clasificar el compás (`mr-meter`)

Compases binarios, ternarios y cuaternarios, simples y compuestos; unidad de tiempo y unidad de compás.

**Ejemplo, nivel Básico** — `mr-meter/1/7`

> Clasifica el compás de $2/4$.

Respuesta: $\begin{aligned}&\text{binario} \\ &\text{unidad de tiempo: negra}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mr-meter/4/7`

> Clasifica el compás de $6/4$.

Respuesta: $\begin{aligned}&\text{binario compuesto} \\ &\text{unidad de tiempo: blanca con puntillo} \\ &\text{unidad de compás: redonda con puntillo}\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `beats`: Una de las opciones: "a" (cuaternario); "b" (binario); "c" (ternario). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.
- `unit`: Una de las opciones: "a" (corchea); "b" (negra); "c" (negra con puntillo); "d" (blanca); "e" (corchea con puntillo). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`, `e`.

### Completar el compás (`mr-complete`)

Elegir la figura que falta para completar un compás simple o compuesto.

**Ejemplo, nivel Básico** — `mr-complete/1/7`

> En este compás de $4/4$ falta una figura (el signo de interrogación). ¿Cuál es, si debe ser una sola nota?

Respuesta: $\text{b) blanca}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mr-complete/4/7`

> En este compás de $6/8$ falta una figura (el signo de interrogación). ¿Cuál es, si debe ser una sola nota?

Respuesta: $\text{e) corchea con puntillo}$ · 3 pasos de solución · 2 pistas

## Intervalos

Notación del tema: [glosario](glosario.md#intervalos).

| Id | Tipo | Respuesta |
|---|---|---|
| `mi-name` | Clasificar intervalos | Opción múltiple |
| `mi-build` | Construir intervalos | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |
| `mi-invert` | Inversión, semitonos y consonancia | Varios resultados, por partes |

### Clasificar intervalos (`mi-name`)

Número y cualidad (mayor, menor, justo, aumentado, disminuido) de un intervalo escrito, simple o compuesto.

**Ejemplo, nivel Básico** — `mi-name/1/7`

> ¿Qué intervalo forman estas notas (intervalo melódico)?

Respuesta: $\text{c) segunda menor (2m)}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mi-name/4/7`

> ¿Qué intervalo forman estas notas (intervalo armónico)?

Respuesta: $\text{e) quinta justa (5J)}$ · 2 pasos de solución · 2 pistas

### Construir intervalos (`mi-build`)

Escribir la nota que forma un intervalo dado, ascendente o descendente, desde una nota.

**Ejemplo, nivel Básico** — `mi-build/1/7`

> Escribe la nota que está una **segunda menor** por encima de ⟪E4⟫.

Respuesta: $⟪F4⟫$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mi-build/4/7`

> Escribe la nota que está una **quinta justa** por encima de ⟪B3⟫.

Respuesta: $⟪F#4⟫$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Una nota, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Inversión, semitonos y consonancia (`mi-invert`)

Inversión de un intervalo, semitonos, consonancias perfectas e imperfectas, intervalos compuestos y enarmónicos.

**Ejemplo, nivel Básico** — `mi-invert/1/7`

> Este intervalo es una **segunda menor**. Responde sobre él.

Respuesta: $\begin{aligned}&\text{Inversión: séptima mayor (7M)} \\ &\text{Semitonos: 11}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mi-invert/4/7`

> Responde sobre este intervalo armónico.

Respuesta: $\begin{aligned}&\text{Intervalo simple: sexta menor (6m)} \\ &\text{Semitonos: 20} \\ &\text{Enarmonía: quinta aumentada (5A)}\end{aligned}$ · 4 pasos de solución · 2 pistas

Campos de respuesta:

- `inv`: Una de las opciones: "a" (sexta mayor (6M)); "b" (séptima menor (7m)); "c" (séptima disminuida (7d)); "d" (séptima mayor (7M)). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `semi`: Un número entero. Ejemplos: `42`.

## Escalas y grados

Notación del tema: [glosario](glosario.md#escalas-y-grados).

| Id | Tipo | Respuesta |
|---|---|---|
| `me-build` | Escribir escalas | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |
| `me-identify` | Reconocer escalas | Opción múltiple |
| `me-degree` | Grados de la escala | Opción múltiple; notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava) |

### Escribir escalas (`me-build`)

Escribir escalas mayores, menores natural, armónica y melódica (ascendente y descendente) y modos.

**Ejemplo, nivel Básico** — `me-build/1/7`

> Escribe la escala de **⟪C⟫ mayor**, ascendente, desde ⟪C4⟫ hasta la séptima nota. Usa sostenidos y bemoles; no armadura. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪C4⟫,\ ⟪D4⟫,\ ⟪E4⟫,\ ⟪F4⟫,\ ⟪G4⟫,\ ⟪A4⟫,\ ⟪B4⟫$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `me-build/4/7`

> Escribe la escala de **⟪Eb⟫ menor armónica**, ascendente, desde ⟪Eb4⟫ hasta la séptima nota. Usa sostenidos y bemoles; no armadura. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪Eb4⟫,\ ⟪F4⟫,\ ⟪Gb4⟫,\ ⟪Ab4⟫,\ ⟪Bb4⟫,\ ⟪Cb5⟫,\ ⟪D5⟫$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las notas separadas por espacios o comas, en orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Reconocer escalas (`me-identify`)

Decir qué escala (tónica y tipo) está escrita en el pentagrama.

**Ejemplo, nivel Básico** — `me-identify/1/7`

> ¿Qué escala está escrita? (La primera nota es la tónica.)

Respuesta: $\text{c) }⟪C⟫\ \text{mayor}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `me-identify/4/7`

> ¿Qué escala está escrita? (La primera nota es la tónica.)

Respuesta: $\text{c) }⟪Eb⟫\ \text{menor armónica}$ · 2 pasos de solución · 2 pistas

### Grados de la escala (`me-degree`)

Nombres de los grados (tónica, dominante, sensible…) y la nota de cada grado en una tonalidad.

**Ejemplo, nivel Básico** — `me-degree/1/7`

> En ⟪C⟫ mayor, ¿qué grado es ⟪C⟫?

Respuesta: $\text{a) I (tónica)}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `me-degree/4/7`

> En ⟪Eb⟫ menor (armónica), ¿qué grado es ⟪Bb⟫?

Respuesta: $\text{d) V (dominante)}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava)):

- `main`: Una nota, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

## Armaduras y tonalidades

Notación del tema: [glosario](glosario.md#armaduras-y-tonalidades).

| Id | Tipo | Respuesta |
|---|---|---|
| `mk-read` | Leer la armadura | Opción múltiple |
| `mk-write` | Escribir la armadura | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |
| `mk-related` | Tonalidades relativas, homónimas y vecinas | Opción múltiple |

### Leer la armadura (`mk-read`)

Reconocer la tonalidad mayor y su relativa menor a partir de la armadura.

**Ejemplo, nivel Básico** — `mk-read/1/7`

> ¿Qué tonalidades (la mayor y su relativa menor) tienen esta armadura?

Respuesta: $\text{b) }⟪C⟫\ \text{mayor},\ ⟪A⟫\ \text{menor}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mk-read/4/7`

> ¿Qué tonalidades (la mayor y su relativa menor) tienen esta armadura?

Respuesta: $\text{b) }⟪Cb⟫\ \text{mayor},\ ⟪Ab⟫\ \text{menor}$ · 3 pasos de solución · 2 pistas

### Escribir la armadura (`mk-write`)

Escribir en orden los sostenidos o bemoles de la armadura de una tonalidad mayor o menor.

**Ejemplo, nivel Básico** — `mk-write/1/7`

> Escribe, en orden, las alteraciones de la armadura de **⟪C⟫ mayor** en clave de sol, cada una con la octava de la línea o el espacio donde se escribe (el do central es Do4). Si no tiene, escribe «ninguna».

Respuesta: $\text{ninguna}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mk-write/4/7`

> Escribe, en orden, las alteraciones de la armadura de **⟪Ab⟫ menor** en clave de fa, cada una con la octava de la línea o el espacio donde se escribe (el do central es Do4). Si no tiene, escribe «ninguna».

Respuesta: $⟪Bb2⟫,\ ⟪Eb3⟫,\ ⟪Ab2⟫,\ ⟪Db3⟫,\ ⟪Gb2⟫,\ ⟪Cb3⟫,\ ⟪Fb3⟫$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Una nota, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Tonalidades relativas, homónimas y vecinas (`mk-related`)

Relativa, homónima, tonalidades vecinas (de la dominante y la subdominante) y tonalidades enarmónicas.

**Ejemplo, nivel Básico** — `mk-related/1/7`

> ¿Cuál es la tonalidad relativa de ⟪C⟫ mayor?

Respuesta: $\text{b) }⟪A⟫\ \text{menor}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mk-related/4/7`

> ¿Cuál es la tonalidad homónima de ⟪A⟫ menor?

Respuesta: $\text{d) }⟪A⟫\ \text{mayor}$ · 2 pasos de solución · 2 pistas

## Acordes

Notación del tema: [glosario](glosario.md#acordes).

| Id | Tipo | Respuesta |
|---|---|---|
| `ma-quality` | Clasificar acordes | Opción múltiple |
| `ma-build` | Construir acordes | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |
| `ma-inv` | Estado, inversión y cifrado | Varios resultados, por partes |
| `ma-degree` | Acordes de la tonalidad | Opción múltiple; notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava) |

### Clasificar acordes (`ma-quality`)

Tipo de una tríada o de un acorde de séptima escrito, en estado fundamental o invertido.

**Ejemplo, nivel Básico** — `ma-quality/1/7`

> ¿De qué tipo es este acorde?

Respuesta: $\text{a) mayor}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ma-quality/4/7`

> ¿De qué tipo es este acorde (puede estar invertido)?

Respuesta: $\text{c) séptima de dominante}$ · 2 pasos de solución · 2 pistas

### Construir acordes (`ma-build`)

Escribir las notas de un acorde (tríada o séptima) en estado fundamental o en una inversión.

**Ejemplo, nivel Básico** — `ma-build/1/7`

> Escribe el acorde de **⟪C⟫ mayor** en estado fundamental, en posición cerrada (cada nota, la más cercana por encima de la anterior) y con el bajo en la octava 4. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪C4⟫,\ ⟪E4⟫,\ ⟪G4⟫$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `ma-build/4/7`

> Escribe el acorde de **⟪Gb⟫ séptima de dominante** en segunda inversión, en posición cerrada (cada nota, la más cercana por encima de la anterior) y con el bajo en la octava 4. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪Db4⟫,\ ⟪Fb4⟫,\ ⟪Gb4⟫,\ ⟪Bb4⟫$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las notas separadas por espacios o comas, en cualquier orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Estado, inversión y cifrado (`ma-inv`)

Fundamental, estado (fundamental o inversión) y cifrado del bajo (6, 6/4, 7, 6/5, 4/3, 4/2) de un acorde escrito.

**Ejemplo, nivel Básico** — `ma-inv/1/7`

> Responde sobre este acorde.

Respuesta: $\begin{aligned}&\text{Fundamental: }⟪C⟫ \\ &\text{Estado: segunda inversión}\end{aligned}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ma-inv/4/7`

> Responde sobre este acorde.

Respuesta: $\begin{aligned}&\text{Fundamental: }⟪Gb⟫ \\ &\text{Estado: segunda inversión} \\ &\text{Cifrado: 4/3}\end{aligned}$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `root`: Una de las opciones: "a" (⟪C⟫); "b" (⟪Eb⟫); "c" (⟪G⟫). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.
- `state`: Una de las opciones: "a" (segunda inversión); "b" (primera inversión); "c" (estado fundamental). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.

### Acordes de la tonalidad (`ma-degree`)

Escribir o reconocer el acorde de cada grado (I, ii, V7, vii°…) en tonalidades mayores y menores.

**Ejemplo, nivel Básico** — `ma-degree/1/7`

> En ⟪C⟫ mayor, ¿qué grado es este acorde?

Respuesta: $\text{b) I}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `ma-degree/4/7`

> En ⟪Bb⟫ menor, ¿qué grado es este acorde?

Respuesta: $\text{e) V}$ · 2 pasos de solución · 2 pistas

Campos de respuesta (notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava)):

- `main`: Las notas separadas por espacios o comas, en cualquier orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

## Armonía diatónica

Notación del tema: [glosario](glosario.md#armonía-diatónica).

| Id | Tipo | Respuesta |
|---|---|---|
| `mh-func` | Grado, cifrado y función | Varios resultados, por partes |
| `mh-cad` | Cadencias | Opción múltiple |
| `mh-nct` | Notas de adorno | Opción múltiple |
| `mh-voice` | Conducción de voces | Opción múltiple |

### Grado, cifrado y función (`mh-func`)

Analizar un acorde a cuatro voces en una tonalidad: grado con su cifrado de inversión (I, ii6, V6/5…) y función tonal (tónica, subdominante, dominante).

**Ejemplo, nivel Básico** — `mh-func/1/7`

> En ⟪C⟫ mayor, analiza el acorde: grado con su cifrado y función tonal.

Respuesta: $\begin{aligned}&\text{Grado y cifrado: V} \\ &\text{Función: dominante}\end{aligned}$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `mh-func/4/7`

> En ⟪Eb⟫ menor, analiza el acorde: grado con su cifrado y función tonal.

Respuesta: $\begin{aligned}&\text{Grado y cifrado: vii°6} \\ &\text{Función: dominante}\end{aligned}$ · 4 pasos de solución · 3 pistas

Campos de respuesta:

- `rn`: Una de las opciones: "a" (ii); "b" (I); "c" (I6). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.
- `fn`: Una de las opciones: "a" (subdominante); "b" (dominante); "c" (tónica). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`.

### Cadencias (`mh-cad`)

Reconocer la cadencia con la que termina un fragmento a cuatro voces: auténtica perfecta o imperfecta, plagal, semicadencia, rota y frigia.

**Ejemplo, nivel Básico** — `mh-cad/1/7`

> Fragmento en ⟪C⟫ mayor. ¿Con qué cadencia termina?

Respuesta: $\text{b) cadencia auténtica perfecta}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mh-cad/4/7`

> Fragmento en ⟪D#⟫ menor. ¿Con qué cadencia termina?

Respuesta: $\text{b) cadencia auténtica perfecta}$ · 3 pasos de solución · 2 pistas

### Notas de adorno (`mh-nct`)

Reconocer notas de adorno (extrañas a la armonía) en una melodía con su cifrado: de paso, bordadura, apoyatura, retardo, anticipación y escapada.

**Ejemplo, nivel Básico** — `mh-nct/1/7`

> Melodía en ⟪C⟫ mayor con su cifrado. ¿Qué tipo de nota de adorno es la nota resaltada (la 2.ª)?

Respuesta: $\text{a) nota de paso}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mh-nct/4/7`

> Melodía en ⟪Gb⟫ mayor con su cifrado. ¿Qué tipo de nota de adorno es la nota resaltada (la 6.ª)?

Respuesta: $\text{c) escapada}$ · 3 pasos de solución · 2 pistas

### Conducción de voces (`mh-voice`)

Encontrar el error de un enlace de dos acordes a cuatro voces: quintas u octavas paralelas, directas, cruzamiento, separación, sensible y séptima mal resueltas, o ninguno.

**Ejemplo, nivel Básico** — `mh-voice/1/7`

> Enlace I → IV en ⟪C⟫ mayor. ¿Qué error de conducción de voces tiene?

Respuesta: $\text{b) ninguno: el enlace es correcto}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mh-voice/4/7`

> Enlace VI → ii° en ⟪D#⟫ menor. ¿Qué error de conducción de voces tiene?

Respuesta: $\text{d) octavas (o unísonos) paralelas}$ · 2 pasos de solución · 2 pistas

## Armonía cromática y modulación

Notación del tema: [glosario](glosario.md#armonía-cromática-y-modulación).

| Id | Tipo | Respuesta |
|---|---|---|
| `mh-sec` | Dominantes secundarias | Opción múltiple; notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava) |
| `mh-chrom` | Napolitana y sextas aumentadas | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava); opción múltiple |
| `mh-mod` | Modulación | Opción múltiple |

### Dominantes secundarias (`mh-sec`)

Escribir, reconocer y resolver dominantes secundarias: V/x, V7/x y, en Intermedio y Difícil, vii°7/x y viiø7/x.

**Ejemplo, nivel Básico** — `mh-sec/1/7`

> En ⟪C⟫ mayor, ¿qué dominante secundaria es este acorde?

Respuesta: $\text{a) V/V}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mh-sec/4/7`

> En ⟪Eb⟫ menor, ¿qué dominante secundaria es este acorde?

Respuesta: $\text{c) vii°/V}$ · 3 pasos de solución · 2 pistas

Campos de respuesta (notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava)):

- `main`: Las notas separadas por espacios o comas, en cualquier orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Napolitana y sextas aumentadas (`mh-chrom`)

Escribir y reconocer la sexta napolitana y las sextas aumentadas italiana, francesa y alemana, y su resolución.

**Ejemplo, nivel Básico** — `mh-chrom/1/7`

> En ⟪A⟫ menor, escribe las notas de la **sexta napolitana (N6)** (en primera inversión, como se usa) en posición cerrada desde el bajo (cada nota, la más cercana por encima de la anterior), con el bajo en la octava 4. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪D4⟫,\ ⟪F4⟫,\ ⟪Bb4⟫$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mh-chrom/4/7`

> En ⟪D#⟫ menor, escribe las notas de la **sexta napolitana (N6)** (en primera inversión, como se usa) en posición cerrada desde el bajo (cada nota, la más cercana por encima de la anterior), con el bajo en la octava 4. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪G#4⟫,\ ⟪B4⟫,\ ⟪E5⟫$ · 3 pasos de solución · 2 pistas

Campos de respuesta (notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava)):

- `main`: Las notas separadas por espacios o comas, en cualquier orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Modulación (`mh-mod`)

Reconocer a qué tonalidad vecina modula un fragmento, encontrar el acorde pivote y reinterpretar el acorde de séptima disminuida.

**Ejemplo, nivel Básico** — `mh-mod/1/7`

> El fragmento empieza en ⟪C⟫ mayor. ¿A qué tonalidad modula?

Respuesta: $\text{d) }⟪G⟫\text{ mayor}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mh-mod/4/7`

> En ⟪Bb⟫ menor, el acorde ⟪A⟫, ⟪C⟫, ⟪Eb⟫, ⟪Gb⟫ es el vii°7. Si ⟪Gb⟫ se reescribe como ⟪F#⟫ y pasa a ser la fundamental, ¿hacia qué tonalidad lleva el acorde reinterpretado?

Respuesta: $\text{c) }⟪G⟫\text{ menor (o mayor)}$ · 3 pasos de solución · 2 pistas

## Contrapunto por especies

Notación del tema: [glosario](glosario.md#contrapunto-por-especies).

| Id | Tipo | Respuesta |
|---|---|---|
| `mc-int` | Intervalos, movimiento y disonancias | Varios resultados, por partes |
| `mc-err` | Encuentra el error | Opción múltiple |
| `mc-write` | Escribe el contrapunto | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |

### Intervalos, movimiento y disonancias (`mc-int`)

Analizar dos voces: intervalo armónico y tipo de movimiento (paralelo, directo, contrario, oblicuo), si un enlace tiene quintas u octavas paralelas o directas, el papel de una disonancia (nota de paso, bordadura, cambiata) y los retardos de la cuarta y la quinta especie con su resolución.

**Ejemplo, nivel Básico** — `mc-int/1/7`

> Analiza este contrapunto de primera especie (arriba del cantus) en ⟪C⟫ mayor: el intervalo del compás 5 y el movimiento hacia el compás 6 (resaltados).

Respuesta: $\begin{aligned}&\text{Intervalo: octava justa} \\ &\text{Movimiento: contrario}\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mc-int/4/7`

> Fragmento de un contrapunto de quinta especie (contrapunto florido) arriba del cantus, en ⟪D⟫ mayor. La nota ligada al tiempo fuerte del compás 4 (resaltada) es disonante: ¿qué retardo es y a qué nota resuelve?

Respuesta: $\begin{aligned}&\text{Retardo 7-6} \\ &\text{Resuelve en }⟪E4⟫\end{aligned}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `iv`: Una de las opciones: "a" (sexta mayor); "b" (décima menor); "c" (tercera menor); "d" (quinta justa). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `mov`: Una de las opciones: "a" (oblicuo); "b" (directo); "c" (paralelo); "d" (contrario). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Encuentra el error (`mc-err`)

Encontrar la única falta de un contrapunto de primera a quinta especie: quintas u octavas paralelas o directas, disonancias mal tratadas, saltos prohibidos, notas repetidas, cruces o retardos mal resueltos.

**Ejemplo, nivel Básico** — `mc-err/1/7`

> Este contrapunto de primera especie, arriba del cantus firmus en ⟪F⟫ mayor, tiene **exactamente un error**. ¿Cuál es?

Respuesta: $\text{Quintas paralelas (compases 1–2)}$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mc-err/4/7`

> Este contrapunto de tercera especie, arriba del cantus firmus en ⟪D⟫ mayor, tiene **exactamente un error**. ¿Cuál es?

Respuesta: $\text{Disonancia no permitida (compás 2)}$ · 3 pasos de solución · 2 pistas

### Escribe el contrapunto (`mc-write`)

Escribir un contrapunto a dos voces sobre un cantus firmus, arriba o abajo, en las cinco especies (en la quinta, el florido, con el ritmo dado). Se califica con las reglas de la especie: cualquier solución correcta vale.

**Ejemplo, nivel Básico** — `mc-write/1/7`

> Escribe un contrapunto de **primera especie** (nota contra nota: una redonda contra cada redonda del cantus) **arriba** del cantus firmus, en ⟪F⟫ mayor. Son 6 notas (una por ataque; la blanca ligada no se vuelve a escribir). Cualquier contrapunto que cumpla las reglas de la especie es correcto. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $\text{Una solución: }⟪C5⟫,\ ⟪Bb4⟫,\ ⟪C5⟫,\ ⟪G4⟫,\ ⟪E4⟫,\ ⟪F4⟫$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `mc-write/4/7`

> Escribe un contrapunto de **tercera especie** (cuatro negras contra cada redonda del cantus y una redonda al final) **arriba** del cantus firmus, en ⟪D⟫ mayor. Son 25 notas (una por ataque; la blanca ligada no se vuelve a escribir). Cualquier contrapunto que cumpla las reglas de la especie es correcto. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $\text{Una solución: }⟪A3⟫,\ ⟪G3⟫,\ ⟪A3⟫,\ ⟪B3⟫,\ ⟪C#4⟫,\ ⟪B3⟫,\ ⟪C#4⟫,\ ⟪D4⟫,\ ⟪C#4⟫,\ ⟪B3⟫,\ ⟪C#4⟫,\ ⟪D4⟫,\ ⟪E4⟫,\ ⟪F#4⟫,\ ⟪G4⟫,\ ⟪E4⟫,\ ⟪D4⟫,\ ⟪C#4⟫,\ ⟪D4⟫,\ ⟪F#4⟫,\ ⟪G4⟫,\ ⟪F#4⟫,\ ⟪E4⟫,\ ⟪C#4⟫,\ ⟪D4⟫$ · 4 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Las notas separadas por espacios o comas, en orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

## Bajo cifrado

Notación del tema: [glosario](glosario.md#bajo-cifrado).

| Id | Tipo | Respuesta |
|---|---|---|
| `mb-read` | Lee el cifrado | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |
| `mb-err` | Encuentra el error | Varios resultados, por partes |
| `mb-write` | Realiza el bajo cifrado | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |

### Lee el cifrado (`mb-read`)

Escribir el acorde que indica un bajo cifrado: 5/3, 6, 6/4, 7, 6/5, 4/3 y 4/2, con las alteraciones del cifrado (la sensible en menor, las dominantes secundarias en Difícil), y nombrarlo con su grado.

**Ejemplo, nivel Básico** — `mb-read/1/7`

> Bajo cifrado en ⟪C⟫ mayor. ¿Qué acorde indica el cifrado sobre el bajo resaltado (el acorde 3)? Escribe el bajo y, encima, las demás notas del acorde (las de arriba, en la octava que quieras). Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪F3⟫,\ ⟪A3⟫,\ ⟪D4⟫$ · 3 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mb-read/4/7`

> Bajo cifrado en ⟪Bb⟫ menor. ¿Qué acorde indica el cifrado sobre el bajo resaltado (el acorde 2)? Escribe el bajo y, encima, las demás notas del acorde (las de arriba, en la octava que quieras). Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪C3⟫,\ ⟪E3⟫,\ ⟪G3⟫$ · 3 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las notas separadas por espacios o comas, la del bajo primero, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Encuentra el error (`mb-err`)

Una realización a cuatro voces de un bajo cifrado con exactamente un error: una nota que no pide el cifrado, una nota que falta, quintas u octavas paralelas o directas, duplicaciones (3.ª mayor, sensible, bajo del 6/4), separación, sensible o séptima sin resolver.

**Ejemplo, nivel Básico** — `mb-err/1/7`

> Realización a cuatro voces de un bajo cifrado en ⟪C⟫ mayor. Tiene exactamente un error: ¿en qué acorde y cuál es?

Respuesta: $\begin{aligned}&\text{Acorde 1} \\ &\text{Nota que no pide el cifrado}\end{aligned}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mb-err/4/7`

> Realización a cuatro voces de un bajo cifrado en ⟪D⟫ menor. Tiene exactamente un error: ¿en qué acorde y cuál es?

Respuesta: $\begin{aligned}&\text{Acorde 5} \\ &\text{Nota que no pide el cifrado}\end{aligned}$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `chord`: Una de las opciones: "a" (Acorde 1); "b" (Acorde 2); "c" (Acorde 3); "d" (Acorde 4). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.
- `kind`: Una de las opciones: "a" (Octavas paralelas); "b" (Quintas paralelas); "c" (Falta una nota del acorde); "d" (Nota que no pide el cifrado). También se acepta el texto de la opción. Ejemplos: `a`, `b`, `c`, `d`.

### Realiza el bajo cifrado (`mb-write`)

Realizar a cuatro voces un bajo cifrado de 4 a 7 acordes: escribir tenor, contralto y soprano de cada acorde. Se califica con las reglas de la armonía: cualquier realización correcta vale y, si no, se dice el acorde y la regla de cada falta.

**Ejemplo, nivel Básico** — `mb-write/1/7`

> Realiza a cuatro voces el bajo cifrado, en ⟪C⟫ mayor. Escribe, acorde por acorde, las tres voces de arriba (tenor, contralto y soprano, en cualquier orden dentro de cada acorde): 12 notas para los 4 acordes. Cualquier realización que cumpla las reglas es correcta. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $\text{Una realización: }⟪G3⟫\,⟪C4⟫\,⟪E4⟫\quad ⟪A3⟫\,⟪C4⟫\,⟪F4⟫\quad ⟪D4⟫\,⟪G4⟫\,⟪B4⟫\quad ⟪E4⟫\,⟪G4⟫\,⟪C5⟫$ · 4 pasos de solución · 3 pistas

**Ejemplo, nivel Difícil** — `mb-write/4/7`

> Realiza a cuatro voces el bajo cifrado, en ⟪Bb⟫ menor. Escribe, acorde por acorde, las tres voces de arriba (tenor, contralto y soprano, en cualquier orden dentro de cada acorde): 21 notas para los 7 acordes. Cualquier realización que cumpla las reglas es correcta. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $\text{Una realización: }⟪Bb3⟫\,⟪F4⟫\,⟪Db5⟫\quad ⟪G3⟫\,⟪E4⟫\,⟪G4⟫\quad ⟪A3⟫\,⟪C4⟫\,⟪F4⟫\quad ⟪Bb3⟫\,⟪Db4⟫\,⟪F4⟫\quad ⟪Bb3⟫\,⟪Eb4⟫\,⟪Gb4⟫\quad ⟪A3⟫\,⟪Eb4⟫\,⟪C5⟫\quad ⟪F3⟫\,⟪Db4⟫\,⟪Bb4⟫$ · 4 pasos de solución · 3 pistas

Campos de respuesta:

- `main`: Las notas separadas por espacios o comas, en orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

## Forma y análisis

Notación del tema: [glosario](glosario.md#forma-y-análisis).

| Id | Tipo | Respuesta |
|---|---|---|
| `mf-motif` | Transformaciones de un motivo | Opción múltiple; notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava) |
| `mf-form` | Forma, frase y procedimientos | Opción múltiple |

### Transformaciones de un motivo (`mf-motif`)

Reconocer y escribir la transposición, inversión, retrogradación, retrogradación de la inversión, aumentación y disminución de un motivo.

**Ejemplo, nivel Básico** — `mf-motif/1/7`

> ¿Qué transformación del motivo aparece después de la doble barra?

Respuesta: $\text{b) transposición}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mf-motif/4/7`

> Escribe su **inversión tonal** desde ⟪Ab4⟫ (por grados de ⟪Eb⟫ mayor) del motivo, con la octava de cada nota.

Respuesta: $⟪Ab4⟫,\ ⟪Bb4⟫,\ ⟪C5⟫,\ ⟪D5⟫,\ ⟪C5⟫$ · 3 pasos de solución · 2 pistas

Campos de respuesta (notas musicales (do re mi… o c d e…, con alteraciones y, si se pide, octava)):

- `main`: Las notas separadas por espacios o comas, en orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Forma, frase y procedimientos (`mf-form`)

Reconocer la forma (binaria, ternaria, rondó, variaciones, binaria redondeada), el tipo de periodo y procedimientos como la secuencia, el ostinato y la nota pedal.

**Ejemplo, nivel Básico** — `mf-form/1/7`

> Esquema de una obra: A (⟪C⟫ mayor, 8 compases) – B (⟪G⟫ mayor, 8 compases, otro carácter) – A (⟪C⟫ mayor, 8 compases, igual que al principio). ¿Qué forma tiene?

Respuesta: $\text{b) forma ternaria (A B A)}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mf-form/4/7`

> Esquema de una obra: A (tema) (⟪Eb⟫ mayor, 8 compases) – A′ (adornada con corcheas) (⟪Eb⟫ mayor, 8 compases) – A″ (en el bajo) (⟪Eb⟫ mayor, 8 compases) – A‴ (en modo menor) (⟪Eb⟫ menor, 8 compases). ¿Qué forma tiene?

Respuesta: $\text{b) forma tema con variaciones}$ · 2 pasos de solución · 2 pistas

## Entrenamiento auditivo

Notación del tema: [glosario](glosario.md#entrenamiento-auditivo).

| Id | Tipo | Respuesta |
|---|---|---|
| `mo-int` | Intervalos al oído | Opción múltiple |
| `mo-chord` | Acordes al oído | Opción múltiple |
| `mo-scale` | Escalas al oído | Opción múltiple |
| `mo-cad` | Cadencias al oído | Opción múltiple |
| `mo-degree` | Grados al oído | Opción múltiple |
| `mo-melody` | Comparar melodía | Número entero |
| `mo-dict` | Dictado melódico | Notas musicales (Do Re Mi… o C D E…, con alteraciones y, si se pide, octava) |
| `mo-meter` | Compás al oído | Opción múltiple |

### Intervalos al oído (`mo-int`)

Reconocer de oído intervalos melódicos (ascendentes y descendentes) y armónicos.

**Ejemplo, nivel Básico** — `mo-int/1/7`

> Escucha el intervalo melódico ascendente y di cuál es. Puedes escucharlo las veces que quieras.

Respuesta: $\text{a) 2.}^{\text{a}}\text{ mayor}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mo-int/4/7`

> Escucha el intervalo armónico (las dos notas a la vez) y di cuál es. Puedes escucharlo las veces que quieras.

Respuesta: $\text{b) 2.}^{\text{a}}\text{ menor}$ · 2 pasos de solución · 2 pistas

### Acordes al oído (`mo-chord`)

Reconocer de oído acordes mayores, menores, aumentados, disminuidos y de séptima.

**Ejemplo, nivel Básico** — `mo-chord/1/7`

> Escucha el acorde (primero arpegiado y después las notas juntas) y di de qué tipo es.

Respuesta: $\text{a) mayor}$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `mo-chord/4/7`

> Escucha el acorde y di de qué tipo es.

Respuesta: $\text{e) mayor}$ · 2 pasos de solución · 2 pistas

### Escalas al oído (`mo-scale`)

Reconocer de oído escalas mayores, menores (natural, armónica, melódica) y modos.

**Ejemplo, nivel Básico** — `mo-scale/1/7`

> Escucha la escala ascendente y di de qué tipo es.

Respuesta: $\text{a) mayor}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mo-scale/4/7`

> Escucha la escala ascendente y di de qué tipo es.

Respuesta: $\text{c) mayor}$ · 2 pasos de solución · 2 pistas

### Cadencias al oído (`mo-cad`)

Reconocer de oído la cadencia final de un fragmento a cuatro voces: auténtica, plagal, semicadencia, rota y, en Difícil, frigia.

**Ejemplo, nivel Básico** — `mo-cad/1/7`

> Escucha el fragmento (en ⟪C⟫ mayor) y di con qué cadencia termina.

Respuesta: $\text{b) auténtica (V-I)}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mo-cad/4/7`

> Escucha el fragmento (en ⟪B⟫ menor) y di con qué cadencia termina.

Respuesta: $\text{e) auténtica perfecta}$ · 2 pasos de solución · 2 pistas

### Grados al oído (`mo-degree`)

Después de una cadencia que establece la tonalidad, reconocer de oído el grado de una nota (o de tres, en Difícil).

**Ejemplo, nivel Básico** — `mo-degree/1/7`

> Escucha la cadencia (I – IV – V – I en ⟪C⟫ mayor) y después una nota. ¿Qué grado es?

Respuesta: $\text{c) grado 1 (tónica)}$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mo-degree/4/7`

> Escucha la cadencia (I – IV – V – I en ⟪G⟫ menor) y después tres notas. ¿Qué grados son?

Respuesta: $\text{b) grados 7 – 2 – 3}$ · 2 pasos de solución · 2 pistas

### Comparar melodía (`mo-melody`)

Escuchar una melodía y encontrar la nota que suena distinta de la escrita en el pentagrama.

**Ejemplo, nivel Básico** — `mo-melody/1/7`

> Escucha la melodía y compárala con la escrita: una nota suena distinta. ¿Cuál es (1–5)?

Respuesta: $3$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `mo-melody/4/7`

> Escucha la melodía y compárala con la escrita: una nota suena distinta. ¿Cuál es (1–8)?

Respuesta: $8$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Un número entero. Ejemplos: `42`.

### Dictado melódico (`mo-dict`)

Escuchar una melodía (después del acorde de tónica) y escribir todas sus notas con su octava; la primera nota se da escrita. Pasos, terceras y saltos por el acorde; en menor, con la sensible.

**Ejemplo, nivel Básico** — `mo-dict/1/7`

> Escucha el acorde de tónica de ⟪C⟫ mayor y después la melodía (5 notas). Escribe todas las notas de la melodía, también la primera, que ya está escrita en el pentagrama. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪C4⟫,\ ⟪D4⟫,\ ⟪C4⟫,\ ⟪B3⟫,\ ⟪C4⟫$ · 2 pasos de solución · 2 pistas

**Ejemplo, nivel Difícil** — `mo-dict/4/7`

> Escucha el acorde de tónica de ⟪C⟫ mayor y después la melodía (8 notas). Escribe todas las notas de la melodía, también la primera, que ya está escrita en el pentagrama. Escribe cada nota con su octava (índice científico: el do central es Do4).

Respuesta: $⟪E3⟫,\ ⟪C3⟫,\ ⟪B2⟫,\ ⟪A2⟫,\ ⟪E3⟫,\ ⟪G2⟫,\ ⟪G3⟫,\ ⟪C3⟫$ · 2 pasos de solución · 2 pistas

Campos de respuesta:

- `main`: Las notas separadas por espacios o comas, en orden, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras. Cada nota lleva su octava en índice científico: el do central es Do4 (C4). La ortografía cuenta: Do# y Reb no son la misma nota. Si no hay ninguna, escriba «ninguna». Ejemplos: `Do#4`, `F#4 A4 C#5`, `Sib3`.

### Compás al oído (`mo-meter`)

Reconocer de oído el compás de un fragmento rítmico por sus acentos: binario, ternario o cuaternario; simple o compuesto.

**Ejemplo, nivel Básico** — `mo-meter/1/7`

> Escucha el fragmento y fíjate en los acentos. ¿En qué compás está?

Respuesta: $\text{b) 2/4}$ · 2 pasos de solución · 1 pistas

**Ejemplo, nivel Difícil** — `mo-meter/4/7`

> Escucha el fragmento y fíjate en los acentos. ¿En qué compás está?

Respuesta: $\text{d) 2/4}$ · 2 pasos de solución · 2 pistas
