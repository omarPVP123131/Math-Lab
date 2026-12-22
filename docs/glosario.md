# Glosario de notación

> Documento generado automáticamente con `npm run docs:catalog` a partir de `src/domain/glossary.ts`. No se edita a mano.

Significado de la notación que aparece en los enunciados, las pistas y las soluciones de Math Lab, organizada por tema,
con un ejemplo de uso y la forma de escribir en una respuesta la que puede formar parte de ella: en el editor de la web
(palabras que se convierten al teclearlas y teclas del teclado matemático) y en texto plano, en el modo sin interfaz.

La misma referencia está disponible en la aplicación web (botón *Notación y abreviaturas* junto al título del ejercicio, o Alt+G), con los símbolos del
ejercicio actual destacados, y en el modo sin interfaz (`math-lab glossary`, método `glossary`, herramienta MCP
`get_notation_glossary` y recurso `math-lab://glossary`).

Math Lab no usa abreviaturas de texto en los enunciados (como «ec.» o «c.q.d.»); las únicas abreviaturas son las de la
notación matemática y las de los identificadores de ejercicio, que se recogen al final.

Temas: [Notación común](#notación-común) · [Álgebra de conjuntos](#álgebra-de-conjuntos) · [Relaciones de equivalencia](#relaciones-de-equivalencia) · [Funciones](#funciones) · [Progresiones](#progresiones) · [Teorema del binomio](#teorema-del-binomio) · [Inducción matemática](#inducción-matemática) · [Números complejos](#números-complejos) · [Polinomios](#polinomios) · [Dominio y límites](#dominio-y-límites) · [Reglas de derivación](#reglas-de-derivación) · [Aplicaciones de la derivada](#aplicaciones-de-la-derivada) · [Integral definida](#integral-definida) · [Técnicas de integración](#técnicas-de-integración) · [La recta](#la-recta) · [La circunferencia](#la-circunferencia) · [La parábola](#la-parábola) · [Elipse, hipérbola y ecuación general](#elipse-hipérbola-y-ecuación-general) · [Vectores](#vectores) · [Ecuaciones paramétricas](#ecuaciones-paramétricas) · [Recta en el espacio](#recta-en-el-espacio) · [El plano](#el-plano) · [Superficies cuádricas](#superficies-cuádricas) · [Coordenadas polares](#coordenadas-polares) · [Coordenadas cilíndricas y esféricas](#coordenadas-cilíndricas-y-esféricas) · [Algoritmos](#algoritmos) · [Datos y sistemas numéricos](#datos-y-sistemas-numéricos) · [Variables, asignación, entrada y salida](#variables-asignación-entrada-y-salida) · [Operadores y expresiones](#operadores-y-expresiones) · [Diagramas de flujo](#diagramas-de-flujo) · [Decisiones](#decisiones) · [Estructuras de repetición](#estructuras-de-repetición) · [Subprocesos](#subprocesos) · [Del pseudocódigo al lenguaje](#del-pseudocódigo-al-lenguaje) · [Primeros programas](#primeros-programas) · [Tipos, operadores y expresiones](#tipos-operadores-y-expresiones) · [Estructuras de decisión](#estructuras-de-decisión) · [Ciclos](#ciclos) · [Funciones y recursión](#funciones-y-recursión) · [Arreglos y cadenas](#arreglos-y-cadenas) · [Matrices](#matrices) · [Apuntadores y referencias](#apuntadores-y-referencias) · [Estructuras y clases](#estructuras-y-clases) · [Búsqueda y ordenamiento](#búsqueda-y-ordenamiento) · [Escritura de programas](#escritura-de-programas) · [Memoria dinámica](#memoria-dinámica) · [Listas enlazadas](#listas-enlazadas) · [Pilas y colas](#pilas-y-colas) · [Aplicaciones de pilas y colas](#aplicaciones-de-pilas-y-colas) · [Recursión en listas](#recursión-en-listas) · [Divide y vencerás y vuelta atrás](#divide-y-vencerás-y-vuelta-atrás) · [Árboles binarios](#árboles-binarios) · [Árboles binarios de búsqueda](#árboles-binarios-de-búsqueda) · [Archivos de texto](#archivos-de-texto) · [Archivos binarios](#archivos-binarios) · [Clases y objetos](#clases-y-objetos) · [Encapsulamiento](#encapsulamiento) · [Herencia](#herencia) · [Polimorfismo](#polimorfismo) · [Clases abstractas e interfaces](#clases-abstractas-e-interfaces) · [Excepciones](#excepciones) · [Genéricos y plantillas](#genéricos-y-plantillas) · [Colecciones: listas](#colecciones-listas) · [Colecciones: mapas y conjuntos](#colecciones-mapas-y-conjuntos) · [Patrones de diseño](#patrones-de-diseño) · [Patrón observador](#patrón-observador) · [Complejidad de algoritmos](#complejidad-de-algoritmos) · [Tablas hash](#tablas-hash) · [Montículos y colas de prioridad](#montículos-y-colas-de-prioridad) · [Grafos](#grafos) · [Ordenamientos avanzados](#ordenamientos-avanzados) · [Lectura en claves](#lectura-en-claves) · [Figuras, compases y ritmo](#figuras-compases-y-ritmo) · [Intervalos](#intervalos) · [Escalas y grados](#escalas-y-grados) · [Armaduras y tonalidades](#armaduras-y-tonalidades) · [Acordes](#acordes) · [Armonía diatónica](#armonía-diatónica) · [Armonía cromática y modulación](#armonía-cromática-y-modulación) · [Contrapunto por especies](#contrapunto-por-especies) · [Bajo cifrado](#bajo-cifrado) · [Forma y análisis](#forma-y-análisis) · [Entrenamiento auditivo](#entrenamiento-auditivo) · [Símbolos con varios significados](#símbolos-con-varios-significados) · [Abreviaturas](#abreviaturas).

## Notación común

- $\{a, b, c\}$ — **Conjunto por extensión (llaves).** Conjunto descrito enumerando sus elementos entre llaves. El orden y los elementos repetidos no importan.
  - Ejemplo: $\{1, 2, 3\} = \{3, 1, 2, 2\}$
  - Escritura: en el editor, `{`; en el teclado matemático, Conjuntos › { }; en texto plano, `{1, 2, 3}`.
- $x \in A$ — **Pertenencia.** $x$ es un elemento de $A$. Se lee «$x$ pertenece a $A$».
  - Ejemplo: $2 \in \{1, 2, 3\}$; en las raíces, $k \in \{0, 1, 2\}$ indica los valores que toma $k$.
- $p \Rightarrow q$ — **Implicación.** De lo anterior se deduce lo siguiente. Se lee «implica» o «entonces».
  - Ejemplo: $x^2 = 4 \Rightarrow x \in \{-2, 2\}$
- $1, 2, 3, \dots$ — **Puntos suspensivos.** La lista continúa siguiendo el mismo patrón.
  - Ejemplo: $k = 0, 1, \dots, n - 1$ abarca todos los enteros de $0$ a $n - 1$.
- $a \le b$ — **Menor o igual.** $a$ es menor que $b$ o igual a él. $a < b$ excluye la igualdad.
  - Ejemplo: $1 \le x \le 5$ admite $x = 1$ y $x = 5$.
- $a \neq b$ — **Distinto.** $a$ y $b$ no son iguales.
- $a \cdot b$ — **Producto.** Multiplicación. Entre un número y una letra suele omitirse: $3x = 3 \cdot x$.
  - Escritura: en el teclado matemático, Números y operaciones › ×; en texto plano, `*`.
- $\texttt{x = 5}$ — **Código y salida de un programa.** El texto en letra monoespaciada es código o la salida literal de un programa, carácter por carácter: cuentan los espacios y los saltos de línea.

## Álgebra de conjuntos

- $\{x \in A \mid P(x)\}$ — **Conjunto por comprensión.** Elementos $x$ de $A$ que cumplen la condición $P(x)$. La barra $\mid$ se lee «tal que».
  - Ejemplo: $\{x \in \mathbb{Z} \mid x^2 = 4\} = \{-2, 2\}$
- $\mathbb{N}$ — **Números naturales.** $\mathbb{N} = \{1, 2, 3, \dots\}$. En Math Lab el $0$ no es natural.
  - Ejemplo: $\{x \in \mathbb{N} \mid x < 4\} = \{1, 2, 3\}$
- $\mathbb{Z}$ — **Números enteros.** $\mathbb{Z} = \{\dots, -2, -1, 0, 1, 2, \dots\}$.
  - Ejemplo: $\{x \in \mathbb{Z} \mid |x| \le 1\} = \{-1, 0, 1\}$
- $P \text{ y } Q, \quad P \text{ o } Q$ — **Conectivos «y», «o».** En una condición, «y» exige que se cumplan ambas partes; «o» exige que se cumpla al menos una (o inclusivo).
  - Ejemplo: $\{x \in \mathbb{N} \mid x < 6 \text{ y } x \text{ es par}\} = \{2, 4\}$
- $\varnothing$ — **Conjunto vacío.** Conjunto sin elementos. Es subconjunto de cualquier conjunto.
  - Ejemplo: $\{x \in \mathbb{N} \mid x < 1\} = \varnothing$
  - Escritura: en el editor, `vacio` o `empty`; en el teclado matemático, Conjuntos › ∅; en texto plano, `∅`, `{}`, `vacio`, `empty`.
- $U$ — **Conjunto universo.** Conjunto que contiene todos los elementos considerados. El complemento se toma respecto de él.
  - Ejemplo: Si $U = \{1, 2, 3, 4\}$ y $A = \{1, 2\}$, entonces $A^{c} = \{3, 4\}$.
  - Escritura: en el teclado matemático, Conjuntos › U; en texto plano, `U`.
- $A \cup B$ — **Unión.** Elementos que están en $A$, en $B$ o en ambos.
  - Ejemplo: $\{1, 2\} \cup \{2, 3\} = \{1, 2, 3\}$
  - Escritura: en el editor, `cup` o `union`; en el teclado matemático, Conjuntos › ∪; en texto plano, `∪`, `union`, `cup`.
- $A \cap B$ — **Intersección.** Elementos que están a la vez en $A$ y en $B$.
  - Ejemplo: $\{1, 2\} \cap \{2, 3\} = \{2\}$
  - Escritura: en el editor, `cap` o `inter`; en el teclado matemático, Conjuntos › ∩; en texto plano, `∩`, `inter`, `intersection`, `cap`.
- $A \setminus B$ — **Diferencia.** Elementos de $A$ que no están en $B$. También se escribe $A - B$.
  - Ejemplo: $\{1, 2, 3\} \setminus \{2\} = \{1, 3\}$
  - Escritura: en el editor, `menos` o `setminus`; en el teclado matemático, Conjuntos › ∖; en texto plano, `∖`, `-`, `minus`, `setminus`.
- $A \triangle B$ — **Diferencia simétrica.** Elementos que están en exactamente uno de los dos conjuntos: $A \triangle B = (A \setminus B) \cup (B \setminus A)$.
  - Ejemplo: $\{1, 2\} \triangle \{2, 3\} = \{1, 3\}$
  - Escritura: en el editor, `delta`; en el teclado matemático, Conjuntos › △; en texto plano, `△`, `delta`, `symdiff`.
- $A^{c}$ — **Complemento.** Elementos del universo que no están en $A$: $A^{c} = U \setminus A$. También se escribe $A'$ o $\overline{A}$.
  - Ejemplo: $(A \cup B)^{c} = A^{c} \cap B^{c}$ (ley de De Morgan)
  - Escritura: en el editor, `comp`; en el teclado matemático, Conjuntos › Xᶜ; en texto plano, `A'`, `A^c`, `Aᶜ`.
- $A \subseteq B$ — **Inclusión.** Todo elemento de $A$ está en $B$. Se lee «$A$ es subconjunto de $B$».
  - Ejemplo: $\{1\} \subseteq \{1, 2\}$ y también $\{1, 2\} \subseteq \{1, 2\}$.
- $A \subsetneq B$ — **Inclusión estricta.** $A \subseteq B$ y $A \neq B$: $B$ tiene algún elemento que no está en $A$. Se lee «$A$ es subconjunto propio de $B$».
  - Ejemplo: $\{1\} \subsetneq \{1, 2\}$, pero no $\{1, 2\} \subsetneq \{1, 2\}$.
- $|A|$ — **Cardinalidad.** Número de elementos de $A$. También se escribe $n(A)$ o $\#A$.
  - Ejemplo: $|\{a, b, c\}| = 3$; $|A \cup B| = |A| + |B| - |A \cap B|$
- $|x - a|$ — **Valor absoluto.** Distancia entre $x$ y $a$ en la recta numérica. $|x - a| < r$ equivale a $a - r < x < a + r$.
  - Ejemplo: $\{x \in \mathbb{Z} \mid |x - 1| \le 2\} = \{-1, 0, 1, 2, 3\}$
- $A \times B$ — **Producto cartesiano.** Conjunto de todos los pares ordenados $(a, b)$ con $a \in A$ y $b \in B$. Tiene $|A|\,|B|$ elementos.
  - Ejemplo: $\{1, 2\} \times \{x\} = \{(1, x), (2, x)\}$
  - Escritura: en el teclado matemático, Conjuntos › ×.
- $(a, b)$ — **Par ordenado.** Pareja en la que el orden importa: $(1, 2) \neq (2, 1)$. En las respuestas se escribe entre paréntesis.
  - Escritura: en el teclado matemático, Conjuntos › ( ); en texto plano, `(1, 2)`.
- $\mathcal{P}(A)$ — **Conjunto potencia.** Conjunto de todos los subconjuntos de $A$, incluidos $\varnothing$ y el propio $A$. Tiene $2^{|A|}$ elementos.
  - Ejemplo: $\mathcal{P}(\{1, 2\}) = \{\varnothing, \{1\}, \{2\}, \{1, 2\}\}$
- $\mathbf{1},\ \mathbf{0}$ — **Tabla de pertenencia.** En cada fila, $\mathbf{1}$ indica que el elemento está en el conjunto de la columna y $\mathbf{0}$ que no está. Dos expresiones son iguales si sus columnas coinciden en todas las filas.
- $k \mapsto f(k)$ — **Asignación.** Al valor $k$ le corresponde $f(k)$. Se usa al sustituir valores uno a uno.
  - Ejemplo: $1 \mapsto 3,\ 2 \mapsto 5$ para $f(k) = 2k + 1$.
- $\overline{A}$ — **Complemento (barra).** Otra forma de escribir el complemento $A^{c}$. Se acepta en las respuestas.
  - Escritura: en el teclado matemático, Conjuntos › X̄.

## Relaciones de equivalencia

- $a \mathrel{R} b$ — **Relación.** $a$ está relacionado con $b$ mediante $R$. Una relación en $A$ es un conjunto de pares de elementos de $A$, y $a \mathrel{R} b$ significa lo mismo que $(a, b) \in R$.
  - Ejemplo: Si $R = \{(1, 2), (2, 2)\}$, entonces $1 \mathrel{R} 2$, pero no $2 \mathrel{R} 1$.
- $(a, b) \in R$ — **Par de una relación.** El par ordenado $(a, b)$ está en la relación: $a$ está relacionado con $b$. El orden importa: $(a, b)$ y $(b, a)$ son pares distintos. En el grafo es una flecha de $a$ a $b$; un par $(a, a)$ es un lazo.
  - Ejemplo: Para que $R$ sea simétrica, con $(1, 3) \in R$ también debe estar $(3, 1)$.
  - Escritura: en el teclado matemático, Números y operaciones › ( ); en texto plano, `{(1, 2), (2, 1)}`.
- $x \notin A$ — **No pertenencia.** $x$ no es un elemento de $A$. Con pares: $(a, b) \notin R$ significa que $a$ no está relacionado con $b$.
  - Ejemplo: $(2, 2) \notin R$ basta para que $R$ no sea reflexiva.
- $M_{R}$ — **Matriz de una relación.** Tabla con un $1$ en la fila $a$, columna $b$ si $a \mathrel{R} b$, y un $0$ si no. Reflexiva: unos en toda la diagonal. Simétrica: la matriz es simétrica respecto a la diagonal.
- $p \iff q$ — **Si y solo si.** Las dos afirmaciones son equivalentes. Al definir una relación, $a \mathrel{R} b \iff a \le b$ dice que $(a, b)$ está en $R$ exactamente cuando $a \le b$.
- $a \equiv b \pmod{n}$ — **Congruencia módulo n.** $a - b$ es múltiplo de $n$. Para números positivos equivale a que $a$ y $b$ dejen el mismo resto al dividir entre $n$. Es una relación de equivalencia.
  - Ejemplo: $17 \equiv 5 \pmod{4}$, porque $17 - 5 = 12 = 4 \cdot 3$; las clases módulo $10$ agrupan los números que terminan en la misma cifra.
- $a \mid b$ — **Divide.** $a$ divide a $b$: $b$ es múltiplo de $a$, es decir, $b = a \cdot q$ con $q$ entero. Se lee «$a$ divide a $b$».
  - Ejemplo: $3 \mid 12$, porque $12 = 3 \cdot 4$; en cambio, $12 \mid 3$ es falso.
- $a \cdot b$ — **Multiplicación.** Producto de dos números.
  - Ejemplo: $12 = 3 \cdot 4$
- $|a - b|$ — **Valor absoluto.** Distancia entre $a$ y $b$ en la recta: $|a - b| \le 1$ significa que $a$ y $b$ son iguales o consecutivos.
  - Ejemplo: $|2 - 5| = 3$
- $B \times B$ — **Producto cartesiano.** Todos los pares $(x, y)$ con $x$ e $y$ en $B$. Relacionar entre sí a todos los elementos de un grupo $B$ es agregar los pares de $B \times B$.
  - Ejemplo: $\{1, 2\} \times \{1, 2\} = \{(1, 1), (1, 2), (2, 1), (2, 2)\}$
- $X \cup Y$ — **Unión.** Elementos que están en $X$ o en $Y$. Con relaciones, la unión reúne los pares de ambas.
- $[a]$ — **Clase de equivalencia.** Conjunto de los elementos relacionados con $a$ (incluido $a$). Dos clases son iguales o no tienen elementos en común.
  - Ejemplo: Con $a \equiv b \pmod{2}$ en $\{1, 2, 3, 4\}$: $[1] = \{1, 3\}$ y $[2] = \{2, 4\}$.
- $A/R$ — **Conjunto cociente.** Conjunto de todas las clases de equivalencia de $R$. Es una partición de $A$: cada elemento está en exactamente una clase. Se escribe como un conjunto de conjuntos.
  - Ejemplo: Con $a \equiv b \pmod{2}$ en $\{1, 2, 3, 4\}$: $A/R = \{\{1, 3\}, \{2, 4\}\}$.
  - Escritura: en el teclado matemático, Números y operaciones › { }; en texto plano, `{{1, 3}, {2, 4}}`.

## Funciones

- $f\colon A \to B$ — **Función de A en B.** Regla que asigna a **cada** elemento de $A$ (el dominio) **exactamente un** elemento de $B$ (el codominio).
  - Ejemplo: $f\colon \{1, 2\} \to \{p, q\}$ con $f(1) = q,\ f(2) = q$ es una función; no hace falta usar todo $B$.
- $f(x)$ — **Imagen de un elemento.** Elemento del codominio que la función asigna a $x$. Se dice que $x$ es una preimagen de $f(x)$.
  - Ejemplo: Si $f(x) = x^{2}$, entonces $f(-2) = 4$: $4$ es la imagen de $-2$.
- $\operatorname{Dom} f$ — **Dominio.** Conjunto de salida de la función. Si solo se da la fórmula de una función real, se toma su **dominio natural**: los $x$ reales para los que la fórmula tiene sentido.
  - Ejemplo: $\operatorname{Dom} \frac{1}{x - 2} = \mathbb{R} \setminus \{2\}$
- $\text{rango}$ — **Codominio y rango.** El **codominio** es el conjunto de llegada; el **rango** (o conjunto imagen) son los elementos del codominio que de verdad son imagen de alguno: $\{f(x) \mid x \in \operatorname{Dom} f\}$. El rango puede ser más pequeño que el codominio. En las soluciones se escribe $\operatorname{Rango} f$.
  - Ejemplo: Para $f\colon \{1, 2\} \to \{p, q, r\}$ con $f(1) = f(2) = q$: el codominio es $\{p, q, r\}$ y el rango, $\{q\}$.
- $f(S)$ — **Imagen de un conjunto.** Conjunto de las imágenes de los elementos de $S$: $f(S) = \{f(x) \mid x \in S\}$. La imagen de todo el dominio es el rango.
  - Ejemplo: Si $f(x) = x^{2}$, entonces $f([-1, 2]) = [0, 4]$.
- $f^{-1}(T)$ — **Preimagen (imagen inversa).** Elementos del dominio cuya imagen está en $T$: $f^{-1}(T) = \{x \in \operatorname{Dom} f \mid f(x) \in T\}$. Existe para **cualquier** función, aunque no tenga inversa, y puede ser vacía.
  - Ejemplo: Si $f(x) = x^{2}$, entonces $f^{-1}(\{4\}) = \{-2, 2\}$ y $f^{-1}(\{-1\}) = \varnothing$.
- $\mathbb{R}$ — **Números reales.** Todos los números de la recta: enteros, fracciones e irracionales.
  - Ejemplo: $\mathbb{R} = (-\infty, \infty)$
  - Escritura: en el editor, `reales`; en el teclado matemático, Intervalos › ℝ; en texto plano, `R`, `ℝ`.
- $[a, b],\ (a, b),\ [a, b)$ — **Intervalo.** Números entre $a$ y $b$. El corchete incluye el extremo y el paréntesis lo excluye: $[a, b) = \{x \mid a \le x < b\}$. Un solo punto se escribe $\{a\}$.
  - Ejemplo: $[1, 3)$ contiene al $1$ y al $2{,}9$, pero no al $3$.
  - Escritura: en el teclado matemático, Intervalos › [ ) y ( ]; en texto plano, `[1, 3)`, `(-2, 5]`, `]1, 3[`.
- $\infty$ — **Infinito.** No es un número: indica que el intervalo no tiene cota por ese lado. Por eso junto a $\infty$ y $-\infty$ siempre va paréntesis.
  - Ejemplo: $[2, \infty) = \{x \mid x \ge 2\}$
  - Escritura: en el editor, `infinito`; en el teclado matemático, Intervalos › ∞; en texto plano, `∞`, `inf`, `oo`, `infinito`.
- $I \cup J$ — **Unión de intervalos.** Números que están en alguno de los intervalos. Un conjunto con «huecos» se escribe como unión de intervalos.
  - Ejemplo: $\{x \mid x^{2} \ge 1\} = (-\infty, -1] \cup [1, \infty)$
  - Escritura: en el teclado matemático, Intervalos › ∪; en texto plano, `∪`, `U`, `u`.
- $\mathbb{R} \setminus \{a\}$ — **Todos los reales salvo puntos.** Los números reales excepto los indicados. Equivale a una unión de intervalos abiertos.
  - Ejemplo: $\mathbb{R} \setminus \{1\} = (-\infty, 1) \cup (1, \infty)$
  - Escritura: en el teclado matemático, Intervalos › ∖; en texto plano, `R \ {1}`, `R - {1}`, `R menos {1}`.
- $\varnothing$ — **Conjunto vacío.** Conjunto sin elementos; por ejemplo, la preimagen de un conjunto que no corta al rango.
  - Escritura: en el teclado matemático, Intervalos › ∅; en texto plano, `∅`, `{}`, `vacio`.
- $p \iff q$ — **Si y solo si.** Las dos afirmaciones son equivalentes: cada una implica la otra.
  - Ejemplo: $x - 4 = 0 \iff x = 4$
- $|x|$ — **Valor absoluto.** Distancia de $x$ al $0$; $|x - h|$ es la distancia de $x$ a $h$. Así, $|x - h| \le r$ significa $h - r \le x \le h + r$.
  - Ejemplo: $|x - 1| < 2 \iff -1 < x < 3$

## Progresiones

- $a_n$ — **Término general (término n-ésimo).** El término que ocupa el lugar $n$ de la sucesión: $a_1$ es el primero, $a_2$ el segundo, etc. En una progresión aritmética, $a_n = a_1 + (n - 1)\,d$, una expresión de grado $1$ en $n$.
  - Ejemplo: En $3,\ 7,\ 11,\ 15,\ \dots$: $a_1 = 3$, $d = 4$ y $a_n = 3 + (n - 1)\cdot 4 = 4n - 1$; por ejemplo, $a_{10} = 39$.
  - Escritura: en el teclado matemático, Sucesiones › aₙ =; en texto plano, `a_n = 4n - 1`.
- $d$ — **Diferencia.** Cantidad fija que se suma a cada término para obtener el siguiente: $d = a_{n+1} - a_n$. Si $d > 0$ la progresión crece; si $d < 0$, decrece. Puede ser una fracción.
  - Ejemplo: En $10,\ 7,\ 4,\ 1,\ \dots$ la diferencia es $d = 7 - 10 = -3$.
- $S_n$ — **Suma de los n primeros términos.** $S_n = a_1 + a_2 + \cdots + a_n$. El primero y el último suman lo mismo que el segundo y el penúltimo, así que $S_n = \dfrac{n\,(a_1 + a_n)}{2}$.
  - Ejemplo: $1 + 2 + \cdots + 100 = \dfrac{100\,(1 + 100)}{2} = 5050$.
  - Escritura: en el teclado matemático, Sucesiones › Sₙ =; en texto plano, `S_n = n(n + 1)/2`.
- $a,\ m_1,\ \dots,\ m_k,\ b$ — **Medios aritméticos.** Números que, colocados entre $a$ y $b$, forman con ellos una progresión aritmética. Con $k$ medios hay $k + 1$ saltos, así que $d = \dfrac{b - a}{k + 1}$. Con un solo medio, es la media $\dfrac{a + b}{2}$.
  - Ejemplo: Tres medios entre $2$ y $14$: $d = \dfrac{14 - 2}{4} = 3$, y la progresión es $2,\ 5,\ 8,\ 11,\ 14$.
- $r$ — **Razón.** Número fijo por el que se **multiplica** cada término para obtener el siguiente en una progresión geométrica: $r = \dfrac{a_{n+1}}{a_n}$. Si $r < 0$, los términos alternan de signo; si $|r| < 1$, se acercan a $0$. El término general es $a_n = a_1\cdot r^{n-1}$.
  - Ejemplo: En $3,\ 6,\ 12,\ 24,\ \dots$: $r = \dfrac{6}{3} = 2$ y $a_n = 3\cdot 2^{n-1}$; por ejemplo, $a_8 = 3\cdot 2^{7} = 384$.
  - Escritura: en el teclado matemático, Sucesiones › x□ (potencia); en texto plano, `a_n = 3*2^(n-1)`, `5*(1/2)^n`.
- $S_n = \frac{a_1\,(r^{n} - 1)}{r - 1}$ — **Suma de una progresión geométrica.** Suma de los $n$ primeros términos cuando la razón es $r \ne 1$. Equivale a $\dfrac{a_1(1 - r^{n})}{1 - r}$, más cómoda si $r < 1$. Sale de restar $S_n$ y $r\,S_n$: casi todos los términos se cancelan.
  - Ejemplo: $1 + 2 + 4 + \cdots + 2^{9} = \dfrac{1\cdot(2^{10} - 1)}{2 - 1} = 1023$.
- $S_\infty = \frac{a_1}{1 - r}$ — **Suma infinita.** Si $|r| < 1$, las potencias $r^{n}$ se hacen tan pequeñas como se quiera y la suma de **todos** los términos es finita: $S_\infty = \dfrac{a_1}{1 - r}$. Si $|r| \ge 1$, la suma infinita no existe.
  - Ejemplo: $1 + \tfrac{1}{2} + \tfrac{1}{4} + \cdots = \dfrac{1}{1 - \tfrac{1}{2}} = 2$.
- $\sum_{k=1}^{\infty} a_k$ — **Sumatorio (sigma).** Suma de los términos $a_k$ para $k$ desde el valor de abajo hasta el de arriba (aquí, sin fin). El primer sumando es el del índice inicial, que puede ser $0$, $1$ o $2$.
  - Ejemplo: $\sum_{k=1}^{\infty} \left(\tfrac{1}{3}\right)^{k} = \tfrac{1}{3} + \tfrac{1}{9} + \cdots = \dfrac{\tfrac{1}{3}}{1 - \tfrac{1}{3}} = \tfrac{1}{2}$.
- $0.1\overline{6}$ — **Decimal periódico.** La barra marca las cifras que se repiten indefinidamente. Los bloques repetidos forman una progresión geométrica de razón $\tfrac{1}{10}$, $\tfrac{1}{100}$, …, según cuántas cifras tenga el bloque; por eso todo decimal periódico es una fracción.
  - Ejemplo: $0.\overline{36} = 0.36 + 0.0036 + \cdots = \dfrac{0.36}{1 - \tfrac{1}{100}} = \dfrac{36}{99} = \dfrac{4}{11}$.
- $\log x$ — **Logaritmo.** El exponente al que hay que elevar la base ($10$) para obtener $x$. Sirve para despejar un exponente: $r^{n} > c \iff n > \dfrac{\log c}{\log r}$ cuando $r > 1$ (si $0 < r < 1$, el sentido se invierte, porque $\log r < 0$).
  - Ejemplo: $2^{n} > 1000 \iff n > \dfrac{\log 1000}{\log 2} \approx 9.97$, así que el primer entero es $n = 10$.
- $a \approx b$ — **Aproximadamente igual.** $a$ vale más o menos $b$. Solo sirve para orientarse: los cálculos y la respuesta se hacen con valores exactos.
  - Ejemplo: $\dfrac{130}{3} \approx 43.3$, así que el primer entero mayor es $44$.
- $\Delta$ — **Discriminante.** $\Delta = b^2 - 4ac$ en una ecuación de segundo grado $an^2 + bn + c = 0$. Al buscar cuántos términos dan una suma, si $\Delta$ es un cuadrado perfecto las soluciones son racionales, y solo vale la que es un entero positivo.
  - Ejemplo: $n^2 + n - 12 = 0$: $\Delta = 1 + 48 = 49 = 7^2$, de donde $n = 3$ o $n = -4$; el número de términos es $3$.
- $\frac{1}{a_1},\ \frac{1}{a_2},\ \frac{1}{a_3},\ \dots$ — **Progresión armónica.** Sucesión cuyos **recíprocos** forman una progresión aritmética. No tiene fórmula de suma propia: todo se resuelve invirtiendo, trabajando con la progresión aritmética de los recíprocos y volviendo a invertir. Si los recíprocos son $b_1 + (n - 1)\,d$, el término general es $a_n = \dfrac{1}{b_1 + (n - 1)\,d}$, una fracción con $n$ en el denominador.
  - Ejemplo: $\tfrac{1}{2},\ \tfrac{1}{5},\ \tfrac{1}{8},\ \dots$: los recíprocos $2,\ 5,\ 8,\ \dots$ tienen $d = 3$, así que $a_n = \dfrac{1}{3n - 1}$ y $a_{10} = \tfrac{1}{29}$.
  - Escritura: en el teclado matemático, Sucesiones › Fracción; en texto plano, `a_n = 1/(3n - 1)`, `6/(3n-1)`.
- $H = \frac{2ab}{a + b}$ — **Media armónica.** Número $H$ que forma con $a$ y $b$ una progresión armónica: $\dfrac{2}{H} = \dfrac{1}{a} + \dfrac{1}{b}$. Para dos positivos se cumplen $A\cdot H = G^2$ (media aritmética por armónica igual a geométrica al cuadrado) y $H \le G \le A$. La velocidad media de un trayecto con tramos **iguales en distancia** es la media armónica de las velocidades, no la aritmética. Los **medios armónicos** entre $a$ y $b$ se obtienen interpolando medios aritméticos entre $\tfrac{1}{a}$ y $\tfrac{1}{b}$.
  - Ejemplo: Ida a $60$ km/h y vuelta a $40$ km/h: $H = \dfrac{2\cdot 60\cdot 40}{60 + 40} = 48$ km/h, no $50$.
- $\frac{1}{b_k\, b_{k+1}} = \frac{1}{d}\left(\frac{1}{b_k} - \frac{1}{b_{k+1}}\right)$ — **Suma telescópica.** Si $b_1,\ b_2,\ \dots$ es una progresión aritmética de diferencia $d$, cada sumando $\dfrac{1}{b_k\,b_{k+1}}$ es una diferencia de dos fracciones. Al sumar, cada fracción negativa se cancela con la positiva siguiente y solo quedan la primera y la última: $\sum_{k=1}^{n} \dfrac{1}{b_k\,b_{k+1}} = \dfrac{1}{d}\left(\dfrac{1}{b_1} - \dfrac{1}{b_{n+1}}\right)$. Si los $b_k$ crecen sin límite, la suma infinita es $\dfrac{1}{d\,b_1}$.
  - Ejemplo: $\dfrac{1}{1\cdot 2} + \dfrac{1}{2\cdot 3} + \cdots + \dfrac{1}{99\cdot 100} = 1 - \dfrac{1}{100} = \dfrac{99}{100}$.

## Teorema del binomio

- $n!$ — **Factorial.** Producto de los naturales de $1$ a $n$: $n! = 1\cdot 2\cdot 3\cdots n$, con $0! = 1$. Cuenta las formas de ordenar $n$ objetos. Cada factorial contiene a los anteriores: $(n+1)! = (n+1)\cdot n!$, lo que permite simplificar cocientes.
  - Ejemplo: $5! = 120$ y $\dfrac{10!}{8!} = 10\cdot 9 = 90$.
- $\binom{n}{k}$ — **Número combinatorio.** Se lee «$n$ sobre $k$»: cuántos grupos de $k$ elementos, sin importar el orden, se pueden elegir entre $n$. Vale $\dfrac{n!}{k!\,(n-k)!} = \dfrac{n(n-1)\cdots(n-k+1)}{k!}$. Es simétrico, $\binom{n}{k} = \binom{n}{n-k}$, y cumple la **regla de Pascal**: $\binom{n}{k} + \binom{n}{k+1} = \binom{n+1}{k+1}$. Otras notaciones: $C(n, k)$, $C_n^k$, $_{n}C_{k}$.
  - Ejemplo: $\binom{5}{2} = \dfrac{5\cdot 4}{2\cdot 1} = 10$: hay $10$ parejas posibles entre $5$ personas. Por simetría, $\binom{5}{3} = 10$ también.
- $\begin{array}{c} 1 \\ 1\quad 1 \\ 1\quad 2\quad 1 \\ 1\quad 3\quad 3\quad 1 \end{array}$ — **Triángulo de Pascal.** Triángulo de números combinatorios: la fila $n$ (empezando a contar en $0$) contiene $\binom{n}{0}, \binom{n}{1}, \dots, \binom{n}{n}$, que son los coeficientes de $(a + b)^{n}$. Cada número es la suma de los dos que tiene encima (regla de Pascal) y la fila $n$ suma $2^{n}$.
  - Ejemplo: Fila $4$: $1,\ 4,\ 6,\ 4,\ 1$, que suman $16 = 2^{4}$; por eso $(a + b)^{4} = a^{4} + 4a^{3}b + 6a^{2}b^{2} + 4ab^{3} + b^{4}$.
- $(a + b)^{n} = \sum_{k=0}^{n} \binom{n}{k}\, a^{n-k}\, b^{k}$ — **Teorema del binomio.** Desarrollo de la potencia de una suma: $n + 1$ términos en los que el exponente de $a$ baja de $n$ a $0$, el de $b$ sube de $0$ a $n$ y los coeficientes son la fila $n$ del triángulo de Pascal. El símbolo $\sum$ indica la suma de todos los términos para $k = 0, 1, \dots, n$. Si $b$ es negativo, los términos con potencia impar de $b$ son negativos. Con $a = b = 1$ da la suma de una fila, $2^{n}$, y sustituir $x = 1$ en un desarrollo da la suma de sus coeficientes.
  - Ejemplo: $(x - 2)^{3} = x^{3} + 3x^{2}(-2) + 3x(-2)^{2} + (-2)^{3} = x^{3} - 6x^{2} + 12x - 8$.
- $T_{k+1} = \binom{n}{k}\, a^{n-k}\, b^{k}$ — **Término general.** Término que ocupa el lugar $k + 1$ en el desarrollo de $(a + b)^{n}$: el exponente de $b$ es **uno menos** que el lugar. Para buscar el término con una potencia concreta de $x$ (o el término independiente) se escribe el exponente de $x$ de $T_{k+1}$ en función de $k$ y se iguala al exponente pedido; $k$ debe ser un entero entre $0$ y $n$.
  - Ejemplo: En $(x^{2} + \tfrac{1}{x})^{6}$: $T_{k+1} = \binom{6}{k} x^{2(6-k)} x^{-k} = \binom{6}{k} x^{12 - 3k}$. El independiente tiene $12 - 3k = 0$, $k = 4$: $T_5 = \binom{6}{4} = 15$.
- $x^{0}$ — **Término independiente.** Término del desarrollo que no contiene $x$ (su exponente es $0$). Aparece cuando el binomio tiene potencias positivas y negativas de $x$ que se compensan; si ningún entero $k$ entre $0$ y $n$ anula el exponente, no hay término independiente (vale $0$).
  - Ejemplo: $(x + \tfrac{1}{x})^{4}$: $T_{k+1} = \binom{4}{k} x^{4 - 2k}$; con $k = 2$ queda $\binom{4}{2} = 6$, el término independiente.
- $n = \frac{-b \pm \sqrt{b^{2} - 4ac}}{2a}$ — **Fórmula de la ecuación de segundo grado.** Soluciones de $an^{2} + bn + c = 0$: el signo $\pm$ indica que hay dos, una con $+$ y otra con $-$. En los problemas con números combinatorios la incógnita es un natural, así que se descartan las raíces negativas o las que no permiten escribir los números combinatorios del enunciado.
  - Ejemplo: $\binom{n}{2} = 15$: $n^{2} - n - 30 = 0$, $n = \frac{1 \pm 11}{2}$, es decir, $n = 6$ o $n = -5$; vale $n = 6$.
- $\frac{T_{k+2}}{T_{k+1}} = \frac{n-k}{k+1}\cdot\frac{b}{a}$ — **Coeficiente máximo.** Para encontrar el mayor coeficiente de $(a + b)^{n}$ se compara cada coeficiente con el anterior: el cociente $\frac{n-k}{k+1}\cdot\frac{b}{a}$ es mayor que $1$ mientras los coeficientes crecen. Se despeja $k$ de la desigualdad; si el límite no es entero se escribe aproximado con $\approx$ («aproximadamente igual a») y el máximo está en el primer entero que lo supera. Si es entero, hay dos coeficientes máximos iguales.
  - Ejemplo: $(1 + 2x)^{10}$: $\frac{10-k}{k+1}\cdot 2 > 1 \Rightarrow k < \frac{19}{3} \approx 6.33$, así que crece hasta $k = 7$ y el mayor coeficiente es $\binom{10}{7}2^{7} = 15360$.
- $(m + 1)^{N} = m\cdot M + 1$ — **Restos con el binomio.** Para hallar el resto de una potencia grande entre $m$ se escribe la base (o una potencia de ella) como un múltiplo de $m$ más o menos $1$. En el desarrollo, todos los términos menos el último son múltiplos de $m$, así que el resto es el de $(\pm 1)^{N}$. Entre $m^{2}$ cuentan los **dos** últimos términos: $(m + 1)^{N} = m^{2}M + Nm + 1$. El resto debe quedar entre $0$ y el divisor menos $1$.
  - Ejemplo: $2^{100} = 2\cdot(2^{3})^{33} = 2\,(7 + 1)^{33}$, que deja resto $2\cdot 1 = 2$ al dividir entre $7$.

## Inducción matemática

- $P(n)$ — **Enunciado que depende de n.** Afirmación que puede ser verdadera o falsa para cada entero $n$: una fórmula, una divisibilidad o una desigualdad. **Principio de inducción:** si $P(n_0)$ es verdadera (caso base) y $P(k) \Rightarrow P(k+1)$ para todo $k \ge n_0$ (paso inductivo), entonces $P(n)$ es verdadera para todo $n \ge n_0$.
  - Ejemplo: $P(n)$: «$1 + 2 + \cdots + n = \frac{n(n+1)}{2}$». $P(1)$ dice $1 = 1$, y de $P(k)$ se deduce $P(k+1)$ sumando $k+1$ a ambos lados.
- $P(k) \Rightarrow P(k+1)$ — **Hipótesis de inducción y paso inductivo.** En el paso inductivo se fija un $k \ge n_0$ **cualquiera**, se supone $P(k)$ (la hipótesis de inducción) y con ella se demuestra $P(k+1)$. No se supone $P(k)$ para todo $k$, que es justo lo que se quiere demostrar.
  - Ejemplo: Para $2^{n} > n$: si $2^{k} > k$, entonces $2^{k+1} = 2\cdot 2^{k} > 2k \ge k + 1$.
- $\sum_{i=1}^{n} f(i)$ — **Sumatorio (sigma).** Suma de $f(i)$ para $i$ desde el índice de abajo hasta el de arriba. Clave del paso inductivo: la suma hasta $k+1$ es la suma hasta $k$ más el último término, $\sum_{i=1}^{k+1} f(i) = \sum_{i=1}^{k} f(i) + f(k+1)$.
  - Ejemplo: $\sum_{i=1}^{3} i^{2} = 1 + 4 + 9 = 14$.
- $m \mid a$ — **Divide a.** Se lee «$m$ divide a $a$»: $a$ es múltiplo de $m$, es decir, $a = m\cdot t$ para algún entero $t$. Si $m \mid a$ y $m \mid b$, entonces $m$ divide a cualquier $x\,a + y\,b$ con $x, y$ enteros.
  - Ejemplo: $7 \mid 35$ porque $35 = 7\cdot 5$; $7 \nmid 20$.
- $\binom{p}{j}$ — **Número combinatorio.** Coeficiente de $k^{j}$ al desarrollar $(k+1)^{p}$ con el teorema del binomio: $\binom{p}{j} = \frac{p!}{j!\,(p-j)!}$. Si $p$ es primo y $1 \le j \le p-1$, es múltiplo de $p$.
  - Ejemplo: $(k+1)^{5} = k^{5} + 5k^{4} + 10k^{3} + 10k^{2} + 5k + 1$: los coeficientes intermedios $5, 10, 10, 5$ son múltiplos de $5$.
- $n!$ — **Factorial.** Producto $n! = 1\cdot 2\cdots n$. En el paso inductivo se usa $(k+1)! = (k+1)\cdot k!$: el factorial crece más deprisa que cualquier potencia $a^{n}$ a partir de cierto $n$.
  - Ejemplo: $4! = 24 > 2^{4} = 16$, y $5! = 5\cdot 4! = 120$.
- $n_0$ — **Primer valor del enunciado.** Entero desde el que se demuestra el enunciado; es el caso base. En una desigualdad puede no ser $1$: hay que comprobar los primeros valores y empezar donde la desigualdad ya no deja de cumplirse.
  - Ejemplo: $2^{n} > n^{2}$ se cumple en $n = 1$, falla en $n = 2, 3, 4$ y vale para todo $n \ge 5$: $n_0 = 5$.
- $P(k-1),\ P(k) \Rightarrow P(k+1)$ — **Inducción fuerte.** Variante en la que se suponen verdaderos **varios** casos anteriores (o todos desde $n_0$) para demostrar $P(k+1)$. Hace falta cuando la recurrencia usa $a_k$ y $a_{k-1}$; entonces se comprueban dos casos base.
  - Ejemplo: Si $a_{n+1} = 5a_n - 6a_{n-1}$, para probar la fórmula de $a_{k+1}$ se usan las de $a_k$ y $a_{k-1}$, y se comprueban $n = 1$ y $n = 2$.

## Números complejos

- $\mathbb{C}$ — **Números complejos.** Conjunto de los números $a + bi$ con $a$ y $b$ reales.
  - Ejemplo: Resolver «en $\mathbb{C}$» significa admitir soluciones no reales.
- $i$ — **Unidad imaginaria.** Número que cumple $i^2 = -1$.
  - Ejemplo: $i^3 = -i$, $i^4 = 1$: las potencias de $i$ se repiten cada cuatro.
  - Escritura: en el teclado matemático, Números complejos › i; en texto plano, `i`.
- $z = a + bi$ — **Forma binómica.** $a$ es la parte real y $b$ la parte imaginaria, ambas números reales. Es la forma pedida cuando el enunciado dice «forma binómica».
  - Ejemplo: $\dfrac{1}{i} = -i = 0 + (-1)i$
- $\operatorname{Re} z,\ \operatorname{Im} z$ — **Parte real y parte imaginaria.** Si $z = a + bi$, $\operatorname{Re} z = a$ e $\operatorname{Im} z = b$. La parte imaginaria es el número real $b$, sin la $i$.
  - Ejemplo: $\operatorname{Im}(3 - 2i) = -2$
- $\overline{z}$ — **Conjugado.** $\overline{a + bi} = a - bi$. Cumple $z\,\overline{z} = |z|^2$, por eso al dividir se multiplica por el conjugado del denominador.
  - Ejemplo: $\overline{2 + 3i} = 2 - 3i$
  - Escritura: en el editor, `conj`; en el teclado matemático, Números complejos › z̄.
- $|z|$ — **Módulo.** Distancia del origen al punto $z$: $|a + bi| = \sqrt{a^2 + b^2}$. Para un número real coincide con el valor absoluto.
  - Ejemplo: $|3 + 4i| = 5$
  - Escritura: en el teclado matemático, Números complejos › |z|.
- $\theta$ — **Argumento.** Ángulo que forma el segmento del origen a $z$ con el eje real positivo, medido en radianes. También se escribe $\arg z$. Está determinado salvo múltiplos de $2\pi$.
  - Ejemplo: El argumento de $i$ es $\tfrac{\pi}{2}$.
- $\alpha$ — **Ángulo de referencia.** Ángulo agudo entre el segmento y el eje real: $\alpha = \arctan\left|\tfrac{b}{a}\right|$. El argumento se obtiene de $\alpha$ según el cuadrante.
  - Ejemplo: En el cuadrante II, $\theta = \pi - \alpha$.
- $\varphi$ — **Argumento auxiliar.** Argumento de un número distinto de $z$, por ejemplo el del número $w = R\,e^{i\varphi}$ del que se extraen raíces.
- $\pi$ — **Pi (ángulos en radianes).** Los ángulos se miden en radianes: $\pi$ radianes equivalen a $180^{\circ}$. En las respuestas también se aceptan grados.
  - Ejemplo: $\tfrac{\pi}{6} = 30^{\circ}$, $\tfrac{3\pi}{4} = 135^{\circ}$
  - Escritura: en el editor, `pi`; en el teclado matemático, Números y operaciones › π; en texto plano, `pi`, `π`.
- $30^{\circ}$ — **Grados.** Ángulo en grados sexagesimales; $360^{\circ}$ equivale a $2\pi$.
  - Escritura: en el teclado matemático, Números y operaciones › °; en texto plano, `30°`.
- $r(\cos\theta + i \sin\theta)$ — **Forma trigonométrica (polar).** Expresa $z$ mediante su módulo $r$ y su argumento $\theta$. $\sin$ es el seno (en español también $\operatorname{sen}$) y $\cos$ el coseno.
  - Ejemplo: $1 + i = \sqrt{2}\left(\cos\tfrac{\pi}{4} + i \sin\tfrac{\pi}{4}\right)$
  - Escritura: en el editor, `cos` o `sin`; en el teclado matemático, Números complejos › cos, sin; en texto plano, `cos(pi/4)`, `sin(pi/4)`.
- $r \operatorname{cis} \theta$ — **Forma polar abreviada.** $\operatorname{cis}\theta$ abrevia $\cos\theta + i\sin\theta$.
  - Ejemplo: $2 \operatorname{cis} \tfrac{\pi}{3} = 1 + \sqrt{3}\,i$
  - Escritura: en el editor, `cis`; en el teclado matemático, Números complejos › cis; en texto plano, `2cis(pi/3)`.
- $r e^{i\theta}$ — **Forma exponencial.** Por la fórmula de Euler, $e^{i\theta} = \cos\theta + i\sin\theta$; equivale a la forma polar.
  - Ejemplo: $e^{i\pi} = -1$
  - Escritura: en el teclado matemático, Números complejos › e^□; en texto plano, `2e^(i pi/3)`.
- $\theta \equiv \theta' \pmod{2\pi}$ — **Congruencia de ángulos.** Los dos ángulos difieren en un múltiplo entero de $2\pi$, por lo que indican la misma dirección. «mod» abrevia «módulo».
  - Ejemplo: $\tfrac{9\pi}{4} \equiv \tfrac{\pi}{4} \pmod{2\pi}$
- $\arctan x$ — **Arcotangente.** Ángulo entre $-\tfrac{\pi}{2}$ y $\tfrac{\pi}{2}$ cuya tangente es $x$. Por sí sola no determina el argumento: hay que tener en cuenta el cuadrante.
- $\sqrt[n]{w}$ — **Raíz n-ésima.** Todo número complejo no nulo tiene exactamente $n$ raíces $n$-ésimas distintas, con el mismo módulo $\sqrt[n]{R}$ y argumentos separados por $\tfrac{2\pi}{n}$.
  - Escritura: en el teclado matemático, Números complejos › ⁿ√.
- $\theta_k$ — **Argumento de la raíz k.** Argumento de la $k$-ésima raíz: $\theta_k = \tfrac{\varphi + 2k\pi}{n}$, con $k = 0, 1, \dots, n - 1$.
- $\Delta$ — **Discriminante.** $\Delta = b^2 - 4ac$ en la ecuación $az^2 + bz + c = 0$, cuyas soluciones son $z = \dfrac{-b \pm \sqrt{\Delta}}{2a}$.
  - Ejemplo: Si $\Delta < 0$, las soluciones son complejas conjugadas.
- $a \pm b$ — **Más-menos.** Abrevia dos valores: $a + b$ y $a - b$. En una respuesta, $-1 \pm i$ equivale a escribir $-1 + i,\ -1 - i$.
  - Escritura: en el editor, `pm`; en el teclado matemático, Números y operaciones › ±; en texto plano, `±`, `+-`, `+/-`.

## Polinomios

- $P(x) \div D(x)$ — **División de polinomios.** Dividir $P(x)$ entre $D(x)$ es hallar el cociente $Q(x)$ y el residuo $R(x)$ con $P(x) = D(x)\,Q(x) + R(x)$ y $R(x)$ de grado **menor** que $D(x)$. La división es exacta si $R(x) = 0$; entonces $D(x)$ es un factor de $P(x)$.
  - Ejemplo: $\left(x^{3} - 1\right) \div \left(x - 1\right)$: $Q(x) = x^{2} + x + 1$ y $R = 0$.
- $\boxed{R}$ — **Regla de Ruffini (división sintética).** Tabla para dividir entre $x - a$: se escriben los coeficientes de mayor a menor grado (con $0$ en las potencias que faltan) y $a$ a la izquierda; se baja el primero, se multiplica por $a$ y se suma al siguiente. La última fila da el cociente y el número recuadrado es el residuo. Si el divisor es $bx - c$, se usa $a = \frac{c}{b}$ y después se divide el cociente entre $b$.
  - Ejemplo: Para $\left(x^{3} - 2x + 4\right) \div (x + 2)$ se usan los coeficientes $1, 0, -2, 4$ y $a = -2$: el cociente es $x^{2} - 2x + 2$ y el residuo $0$.
- $R = P(a)$ — **Teoremas del residuo y del factor.** El residuo de dividir $P(x)$ entre $x - a$ es $P(a)$ (teorema del residuo). En particular, $x - a$ es un factor de $P(x)$ si y solo si $P(a) = 0$ (teorema del factor). Si el divisor es de grado 2 con raíces $a$ y $b$, el residuo es $\alpha x + \beta$ y se halla con $P(a)$ y $P(b)$.
  - Ejemplo: El residuo de $\left(x^{50} - 3x + 1\right) \div (x + 1)$ es $P(-1) = 1 + 3 + 1 = 5$.
- $A \Longrightarrow B$ — **Implica (por lo tanto).** De lo que está a la izquierda se deduce lo de la derecha: une los pasos de un despeje o de un razonamiento.
  - Ejemplo: $3r = 6 \Longrightarrow r = 2$.
- $\alpha, \beta, \gamma, \delta$ — **Alfa, beta, gamma y delta.** Nombres de las raíces de un polinomio cuando no se calculan (por ejemplo, en las fórmulas de Cardano-Vieta). En el residuo $\alpha x + \beta$ de una división entre un polinomio de grado 2, son los coeficientes desconocidos.
  - Ejemplo: Si $\alpha, \beta, \gamma$ son las raíces de $x^{3} - 6x^{2} + 11x - 6$, entonces $\alpha + \beta + \gamma = 6$.
- $\sum \alpha\beta$ — **Sumas simétricas de las raíces.** $\sum\alpha\beta$ es la suma de los productos de las raíces tomadas de dos en dos (sin repetir pares). Para $ax^{3} + bx^{2} + cx + d$: $\alpha+\beta+\gamma = -\frac{b}{a}$, $\sum\alpha\beta = \frac{c}{a}$ y $\alpha\beta\gamma = -\frac{d}{a}$ (fórmulas de Cardano-Vieta; los signos alternan).
  - Ejemplo: Con raíces $1, 2, 3$: $\sum\alpha\beta = 1\cdot 2 + 1\cdot 3 + 2\cdot 3 = 11$.
- $p \pm q$ — **Más o menos.** Abrevia dos valores, $p + q$ y $p - q$. En una respuesta, $1 \pm \sqrt{2}$ cuenta como las dos raíces $1 + \sqrt{2}$ y $1 - \sqrt{2}$.
  - Ejemplo: Las raíces de $x^{2} - 2x - 1$ son $1 \pm \sqrt{2}$.
  - Escritura: en el teclado matemático, Números y operaciones › ±; en texto plano, `±`, `+-`.
- $\Delta = b^{2} - 4ac$ — **Discriminante.** Decide el tipo de raíces de $ax^{2} + bx + c$ con coeficientes racionales: si $\Delta$ es un cuadrado perfecto, son racionales; si $\Delta > 0$ no lo es, irracionales y conjugadas ($p \pm \sqrt{m}$); si $\Delta = 0$, una raíz doble; si $\Delta < 0$, complejas conjugadas.
  - Ejemplo: $x^{2} - 4x + 13$: $\Delta = 16 - 52 = -36$, así que $x = \frac{4 \pm 6i}{2} = 2 \pm 3i$.
- $\mathbb{C}$ — **Números complejos.** Conjunto de los números $a + bi$. **Teorema fundamental del álgebra:** todo polinomio de grado $n \ge 1$ tiene exactamente $n$ raíces en $\mathbb{C}$, contando cada una tantas veces como su multiplicidad.
  - Ejemplo: $x^{4} - 1 = (x - 1)(x + 1)(x - i)(x + i)$ tiene las cuatro raíces $1, -1, i, -i$.
- $\overline{z}$ — **Raíces conjugadas.** Si un polinomio tiene coeficientes **reales** y $z = p + si$ es raíz, su conjugado $\overline{z} = p - si$ también lo es, y $(x - z)(x - \overline{z}) = x^{2} - 2px + p^{2} + s^{2}$ tiene coeficientes reales. Con coeficientes **racionales** ocurre lo mismo con $p + \sqrt{m}$ y $p - \sqrt{m}$.
  - Ejemplo: Si $1 + 2i$ es raíz de un polinomio real, también lo es $1 - 2i$, y $x^{2} - 2x + 5$ es un factor.
- $\frac{m}{\rho},\ m,\ m\rho$ — **Raíces en progresión geométrica.** Forma de escribir tres raíces en progresión geométrica de razón $\rho$ (rho) con término central $m$: su producto es $m^{3}$, lo que permite hallar $m$ con Cardano-Vieta.
  - Ejemplo: Las raíces $1, 2, 4$ son $\frac{2}{2},\ 2,\ 2\cdot 2$: $m = 2$ y $\rho = 2$.

## Dominio y límites

- $\operatorname{Dom} f$ — **Dominio natural.** Si solo se da la fórmula, el dominio es el mayor conjunto de números reales donde la fórmula tiene sentido. Las restricciones habituales son tres: radicando de una raíz cuadrada $\ge 0$, denominador $\ne 0$ y argumento de un logaritmo $> 0$.
  - Ejemplo: $\operatorname{Dom} \dfrac{\sqrt{2x - 1}}{x - 3} = \left[\frac{1}{2}, 3\right) \cup (3, \infty)$
- $\mathbb{R}$ — **Números reales.** Todos los números de la recta. Un dominio sin restricciones es $\mathbb{R} = (-\infty, \infty)$.
  - Ejemplo: $\operatorname{Dom}\, (x^{2} + 1) = \mathbb{R}$
  - Escritura: en el editor, `reales`; en el teclado matemático, Intervalos › ℝ; en texto plano, `R`, `ℝ`.
- $[a, b),\ (a, \infty)$ — **Intervalos e infinito.** El corchete incluye el extremo y el paréntesis lo excluye. $\infty$ no es un número: indica que no hay cota por ese lado, y junto a él siempre va paréntesis.
  - Ejemplo: $2x - 1 \ge 0 \Longleftrightarrow x \in \left[\frac{1}{2}, \infty\right)$
  - Escritura: en el editor, `infinito`; en el teclado matemático, Intervalos › ∞; en texto plano, `∞`, `inf`, `oo`, `infinito`.
- $I \cup J$ — **Unión de intervalos.** Números que están en alguno de los intervalos. Un dominio con «huecos» se escribe como unión.
  - Ejemplo: $(-\infty, 3) \cup (3, \infty)$
  - Escritura: en el teclado matemático, Intervalos › ∪; en texto plano, `∪`, `U`, `u`.
- $A \setminus \{a\}$ — **Quitar puntos.** Los elementos de $A$ salvo los indicados: así se quitan los ceros del denominador.
  - Ejemplo: $\left[\frac{1}{2}, \infty\right) \setminus \{3\} = \left[\frac{1}{2}, 3\right) \cup (3, \infty)$
  - Escritura: en el teclado matemático, Intervalos › ∖; en texto plano, `R \ {1}`, `R - {1}`, `R menos {1}`.
- $\ln x$ — **Logaritmo natural.** Logaritmo en base $e$. Solo está definido para argumentos **positivos**: $\ln 0$ y el logaritmo de un negativo no existen.
  - Ejemplo: $\operatorname{Dom} \ln(x - 2) = (2, \infty)$
- $\begin{array}{c|cc} & (-\infty, a) & (a, \infty) \end{array}$ — **Tabla de signos.** Para resolver $\frac{P(x)}{Q(x)} \ge 0$ se marcan en la recta los ceros de cada factor, se elige un número de prueba en cada intervalo y se multiplica el signo de los factores. Los ceros del denominador nunca se incluyen.
  - Ejemplo: $\frac{x + 1}{x - 2} > 0$ en $(-\infty, -1) \cup (2, \infty)$
- $\lim_{x \to a} f(x)$ — **Límite.** Valor al que se acerca $f(x)$ cuando $x$ se acerca a $a$ (sin llegar a valer $a$). Se lee «límite de $f(x)$ cuando $x$ tiende a $a$». Si $f$ es continua en $a$, basta sustituir.
  - Ejemplo: $\lim_{x \to 2} (x^{2} + 1) = 5$
- $\frac{0}{0}$ — **Indeterminación 0/0.** Al sustituir, numerador y denominador valen $0$. **No** es un valor (ni $0$ ni $1$): indica que hay un factor común que se anula. Se elimina factorizando (teorema del factor y Ruffini) o multiplicando por el conjugado, y después se sustituye.
  - Ejemplo: $\lim_{x \to 3} \dfrac{x^{2} - 9}{x - 3} = \lim_{x \to 3} (x + 3) = 6$
- $\boxed{0}$ — **Ruffini (residuo recuadrado).** En la tabla de Ruffini para dividir entre $x - a$, el número recuadrado es el residuo. Si vale $0$, $x - a$ es un factor y la última fila da el cociente.
  - Ejemplo: $x^{2} - 9 = (x - 3)(x + 3)$
- $\sqrt{u} + b$ — **Conjugado (racionalizar).** El conjugado de $\sqrt{u} - b$ es $\sqrt{u} + b$. Su producto no tiene raíces: $(\sqrt{u} - b)(\sqrt{u} + b) = u - b^{2}$. Se multiplica arriba y abajo por el conjugado para deshacer una indeterminación.
  - Ejemplo: $\dfrac{\sqrt{x} - 2}{x - 4} = \dfrac{x - 4}{(x - 4)(\sqrt{x} + 2)} = \dfrac{1}{\sqrt{x} + 2}$
- $f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}$ — **Derivada por definición.** Pendiente de la recta tangente en $x = a$: límite del cociente incremental. Al sustituir $h = 0$ siempre sale $\frac{0}{0}$; hay que simplificar hasta cancelar $h$.
  - Ejemplo: Para $f(x) = x^{2}$: $\dfrac{(2 + h)^{2} - 4}{h} = 4 + h \to 4$, así que $f'(2) = 4$.
- $A \Longrightarrow B$ — **Implica.** De lo que está a la izquierda se deduce lo de la derecha: une los pasos de un despeje.
  - Ejemplo: $2x - 1 \ge 0 \Longrightarrow x \ge \frac{1}{2}$

## Reglas de derivación

- $f'(x)$ — **Función derivada.** Da la pendiente de la recta tangente a la gráfica de $f$ en cada punto. Se lee «$f$ prima de $x$». Se obtiene con las reglas de derivación sin calcular límites.
  - Ejemplo: Si $f(x) = x^{3}$, entonces $f'(x) = 3x^{2}$ y $f'(2) = 12$.
- $(uv)' = u'v + uv'$ — **Regla del producto.** La derivada de un producto **no** es el producto de las derivadas: se deriva un factor dejando el otro igual, y se suman los dos resultados.
  - Ejemplo: $\left(x^{2}e^{3x}\right)' = 2x\,e^{3x} + x^{2}\cdot 3e^{3x} = xe^{3x}(3x + 2)$
- $\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^{2}}$ — **Regla del cociente.** El orden del numerador importa: primero se deriva el de arriba. El denominador es el de abajo **al cuadrado**.
  - Ejemplo: $\left(\frac{\ln x}{x}\right)' = \frac{\frac{1}{x}\cdot x - \ln x}{x^{2}} = \frac{1 - \ln x}{x^{2}}$
- $\left[f(g(x))\right]' = f'(g(x))\cdot g'(x)$ — **Regla de la cadena.** Para derivar una composición se deriva la función de fuera (dejando dentro lo mismo) y se multiplica por la derivada de la de dentro. Para potencias: $\left[g^{n}\right]' = n\,g^{n-1}\cdot g'$.
  - Ejemplo: $\left[(x^{2} + 1)^{3}\right]' = 3(x^{2} + 1)^{2}\cdot 2x = 6x(x^{2} + 1)^{2}$
- $e^{u}$ — **Exponencial natural.** Exponencial de base $e \approx 2.718$. Es la única que coincide con su derivada: $\left(e^{x}\right)' = e^{x}$ y, con la regla de la cadena, $\left(e^{u}\right)' = e^{u}\cdot u'$. Nunca vale $0$.
  - Ejemplo: $\left(e^{-2x}\right)' = -2e^{-2x}$
  - Escritura: en el teclado matemático, Funciones (Cálculo) › e^□; en texto plano, `e^(3x)`, `exp(3x)`.
- $\left(a^{u}\right)' = a^{u}\ln a\cdot u'$ — **Exponencial de base a.** Con la variable en el **exponente** no se usa la regla de las potencias. Aparece el factor $\ln a$ (que vale $1$ solo si $a = e$) y, por la regla de la cadena, la derivada del exponente.
  - Ejemplo: $\left(2^{x^{2} - x}\right)' = 2^{x^{2} - x}\ln 2\cdot(2x - 1)$
- $\ln u$ — **Logaritmo natural y su derivada.** $(\ln x)' = \frac{1}{x}$ y, con la regla de la cadena, $(\ln u)' = \frac{u'}{u}$. Solo está definido si el argumento es positivo. Ojo: $(\ln x)^{2}$ no es $\ln(x^{2})$.
  - Ejemplo: $\left(\ln(x^{2} + 1)\right)' = \frac{2x}{x^{2} + 1}$
  - Escritura: en el teclado matemático, Funciones (Cálculo) › ln; en texto plano, `ln(x)`, `ln x`.
- $\ln\frac{A}{B} = \ln A - \ln B$ — **Propiedades del logaritmo.** $\ln(AB) = \ln A + \ln B$, $\ln\frac{A}{B} = \ln A - \ln B$ y $\ln A^{p} = p\ln A$. Antes de derivar el logaritmo de un producto, cociente o raíz, conviene desarrollarlo: cada sumando se deriva por separado.
  - Ejemplo: $\ln\frac{\sqrt{x^{2} + 1}}{(x - 1)^{2}} = \frac{1}{2}\ln(x^{2} + 1) - 2\ln|x - 1|$
- $\sqrt[n]{u^{m}} = u^{m/n}$ — **Raíces como potencias.** Una raíz se deriva escribiéndola como potencia de exponente fraccionario. La raíz cúbica existe para cualquier número real y conserva su signo.
  - Ejemplo: $\left(\sqrt[3]{x}\right)' = \left(x^{1/3}\right)' = \frac{1}{3}x^{-2/3} = \frac{1}{3\sqrt[3]{x^{2}}}$
  - Escritura: en el teclado matemático, Funciones (Cálculo) › ⁿ√□; en texto plano, `x^(1/3)`.
- $\ln|u|$ — **Logaritmo del valor absoluto.** Al bajar un exponente par, $\ln\left(u^{2}\right) = 2\ln|u|$: el valor absoluto hace falta si $u$ puede ser negativo. Su derivada es la misma: $(\ln|u|)' = \frac{u'}{u}$.
  - Ejemplo: $\ln\left((x - 1)^{2}\right) = 2\ln|x - 1|$, con derivada $\frac{2}{x - 1}$.
- $\operatorname{Dom} f = \mathbb{R}\setminus\{a\}$ — **Dominio e intervalos.** Conjunto de números reales donde la fórmula tiene sentido, escrito con intervalos: $[\;]$ incluye el extremo, $(\;)$ lo excluye y junto a $\infty$ va siempre paréntesis. $\cup$ une intervalos y $\setminus$ quita puntos.
  - Ejemplo: $\operatorname{Dom} \ln(x - 3) = (3, \infty)$; $\operatorname{Dom} \frac{1}{x - 1} = \mathbb{R}\setminus\{1\} = (-\infty, 1) \cup (1, \infty)$
- $A \Longrightarrow B,\quad A \Longleftrightarrow B$ — **Implica y equivale.** $\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos condiciones son equivalentes (cada una implica la otra).
  - Ejemplo: $(x - 2)^{3} > 0 \Longleftrightarrow x - 2 > 0 \Longleftrightarrow x > 2$

## Aplicaciones de la derivada

- $f'(c) = 0$ — **Punto crítico.** Valor $c$ del dominio donde $f'(c) = 0$ (o donde $f'$ no existe). Es el único sitio donde una función derivable puede tener un máximo o un mínimo local, pero no todo punto crítico es un extremo.
  - Ejemplo: $f(x) = x^{3} - 6x^{2} + 9x + 1$: $f'(x) = 3(x - 1)(x - 3) = 0$ en $x = 1$ y $x = 3$.
- $+ \to -$ — **Criterio de la primera derivada.** Si $f'$ pasa de positiva a negativa en $c$ ($f$ sube y luego baja: $\nearrow\ \searrow$) hay un máximo local; de negativa a positiva, un mínimo; si no cambia de signo, no hay extremo.
  - Ejemplo: $f'(x) = 4(x - 1)^{2}(x + 3)$ no cambia de signo en $x = 1$: ahí no hay máximo ni mínimo.
- $f''(c) > 0 \Rightarrow \text{mínimo}$ — **Segunda derivada y su criterio.** $f''$ es la derivada de $f'$. En un punto crítico, $f''(c) > 0$ indica un mínimo local y $f''(c) < 0$ un máximo; si $f''(c) = 0$ el criterio no decide y hay que usar el de la primera derivada.
  - Ejemplo: $f(x) = x^{4} - 4x^{2}$: $f''(x) = 12x^{2} - 8$ y $f''(0) = -8 < 0$, así que hay un máximo local en $x = 0$.
- $\cup,\ \cap$ — **Concavidad.** Donde $f'' > 0$ la gráfica es cóncava hacia arriba ($\cup$: la tangente queda por debajo); donde $f'' < 0$, cóncava hacia abajo ($\cap$). En los intervalos, $\cup$ significa además «unión».
  - Ejemplo: $f''(x) = 6(x - 2)$: cóncava hacia abajo en $(-\infty, 2)$ y hacia arriba en $(2, \infty)$.
- $f''(c) = 0$ — **Punto de inflexión.** Punto donde la gráfica cambia de concavidad: $f''$ se anula **y cambia de signo**. Un cero de $f''$ en el que $f''$ no cambia de signo no es punto de inflexión.
  - Ejemplo: $f(x) = x^{3} - 6x^{2} + 9x + 1$: $f''(x) = 6(x - 2)$ cambia de signo en $x = 2$.
- $(-\infty, 1) \cup (3, \infty)$ — **Intervalos de crecimiento y concavidad.** Se escriben con intervalos abiertos que terminan en los puntos críticos (o de inflexión); $\cup$ une varios y junto a $\infty$ va siempre paréntesis. $f$ es creciente donde $f' > 0$.
  - Ejemplo: $f'(x) = 3(x - 1)(x - 3)$: creciente en $(-\infty, 1) \cup (3, \infty)$, decreciente en $(1, 3)$.
- $y - f(a) = f'(a)(x - a)$ — **Recta tangente.** Recta que pasa por el punto $(a, f(a))$ con pendiente $m = f'(a)$ (un número). Se escribe en la forma punto-pendiente y se despeja $y = mx + b$.
  - Ejemplo: $f(x) = x^{3} - 2x$ en $x = 1$: $f(1) = -1$, $f'(1) = 1$, así que $y + 1 = x - 1$, es decir, $y = x - 2$.
- $m_{\perp} = -\frac{1}{m}$ — **Recta normal.** Recta perpendicular a la tangente en el mismo punto. Su pendiente es $-\frac{1}{m}$ (el producto de las dos pendientes es $-1$); solo existe así si $m \neq 0$.
  - Ejemplo: Si la tangente tiene pendiente $2$, la normal tiene pendiente $-\frac{1}{2}$.
- $A'(x) = 0,\quad A''(x) > 0$ — **Optimización.** Se escribe la cantidad a minimizar (área, peso, costo) en función de una sola variable usando la condición fija (el volumen), se deriva e iguala a cero, y se comprueba que es un mínimo con la segunda derivada.
  - Ejemplo: Tanque abierto de base cuadrada y $500\ \text{ft}^{3}$: $A(x) = x^{2} + \frac{2000}{x}$, $A'(x) = 0 \iff x = 10$, $h = 5$.
- $\ln x$ — **Logaritmo natural.** Logaritmo de base $e$, definido solo para argumentos positivos. $\ln 1 = 0$ y $(\ln x)' = \frac{1}{x}$: por eso en $x = 1$ la recta tangente a $p(x)\ln x$ es fácil de calcular.
  - Ejemplo: $f(x) = x^{2}\ln x$: $f(1) = 0$ y $f'(1) = 1$, así que la tangente es $y = x - 1$.
- $\sqrt[3]{1600} = 2\sqrt[3]{200}$ — **Raíz cúbica simplificada.** Se sacan los factores que son cubos perfectos: $1600 = 8 \cdot 200$ y $\sqrt[3]{8} = 2$. Una respuesta exacta se deja con la raíz; $11.696$ es solo una aproximación.
  - Ejemplo: $\sqrt[3]{500} = \sqrt[3]{125 \cdot 4} = 5\sqrt[3]{4}$
  - Escritura: en el teclado matemático, Números reales › ∛□; en texto plano, `2\sqrt[3]{200}`, `1600^(1/3)`.
- $\pm$ — **Más o menos.** Abrevia dos valores: $x = \pm\sqrt{2}$ significa $x = \sqrt{2}$ o $x = -\sqrt{2}$. En una respuesta cuenta como dos números.
  - Ejemplo: $x^{2} = 2 \iff x = \pm\sqrt{2}$
  - Escritura: en el teclado matemático, Números reales › ±; en texto plano, `±sqrt(2)`, `+-sqrt(2)`.
- $A \iff B$ — **Equivale (si y solo si).** Las dos condiciones son equivalentes: se usa al despejar una ecuación paso a paso. $\Longrightarrow$ indica solo que de la izquierda se deduce la derecha.
  - Ejemplo: $2x^{3} = 1000 \iff x^{3} = 500$
- $x \times h$ — **Dimensiones de una placa.** Un rectángulo de lados $x$ y $h$; su área es $xh$.
  - Ejemplo: Las paredes de un tanque de base $x \times x$ y altura $h$ son cuatro rectángulos $x \times h$: área $4xh$.
- $\pi$ — **Número π.** $\pi \approx 3.1416$. Aparece en el área del círculo ($\pi r^{2}$) y en el área lateral de un cilindro ($2\pi rh$); en una respuesta exacta se deja indicado.
  - Ejemplo: $r = \sqrt[3]{\frac{1000}{\pi}} = \frac{10}{\sqrt[3]{\pi}}$
- $\text{ninguno}$ — **Ninguno.** Respuesta cuando no hay ningún valor (por ejemplo, ningún mínimo local). También se acepta $\varnothing$.
  - Ejemplo: $f'(x) = -12(x - 1)^{2}(x + 3)$: un máximo en $x = -3$ y ningún mínimo.
  - Escritura: en el teclado matemático, Números reales › ∅; en texto plano, `ninguno`, `no hay`, `∅`.

## Integral definida

- $\sum_{i=1}^{n} a_i$ — **Notación sigma.** Suma de los términos $a_i$ para $i = 1, 2, \ldots, n$. Lo que no depende de $i$ sale fuera de la suma: $\sum c\,a_i = c\sum a_i$, y $\sum_{i=1}^{n} 1 = n$.
  - Ejemplo: $\sum_{i=1}^{4} i^{2} = 1 + 4 + 9 + 16 = 30$
- $\Delta x = \frac{b - a}{n},\quad x_i$ — **Ancho de los subintervalos y puntos de evaluación.** Al dividir $[a, b]$ en $n$ partes iguales, cada una mide $\Delta x$. Con extremos derechos $x_i = a + i\,\Delta x$; con izquierdos, $a + (i - 1)\Delta x$; con puntos medios, $a + \left(i - \frac{1}{2}\right)\Delta x$.
  - Ejemplo: En $[0, 4]$ con $n = 8$: $\Delta x = \frac{1}{2}$ y, con extremos derechos, $x_i = \frac{i}{2}$.
- $R_n = \sum_{i=1}^{n} f(x_i)\,\Delta x$ — **Suma de Riemann.** Suma de las áreas de $n$ rectángulos de ancho $\Delta x$ y altura $f(x_i)$: aproxima el área bajo la gráfica. $R_n$, $L_n$ y $M_n$ usan extremos derechos, izquierdos y puntos medios.
  - Ejemplo: $f(x) = 2x^{2} + 1$ en $[0, 4]$, $n = 8$: $R_8 = \sum_{i=1}^{8}\left(\frac{i^{2}}{4} + \frac{1}{2}\right) = 55$.
- $\sum_{i=1}^{n} i^{2} = \frac{n(n + 1)(2n + 1)}{6}$ — **Sumas de potencias.** Fórmulas para sumar las potencias de $1$ a $n$: $\sum i = \frac{n(n + 1)}{2}$, $\sum i^{2} = \frac{n(n + 1)(2n + 1)}{6}$, $\sum i^{3} = \left[\frac{n(n + 1)}{2}\right]^{2}$.
  - Ejemplo: $\sum_{i=1}^{8} i^{2} = \frac{8\cdot 9\cdot 17}{6} = 204$
- $\lim_{n \to \infty} R_n$ — **Límite cuando n tiende a infinito.** Valor al que se acerca $R_n$ cuando el número de rectángulos crece sin límite. Los términos $\frac{c}{n}$, $\frac{c}{n^{2}}$… tienden a $0$; el límite es el área exacta, $\int_{a}^{b} f(x)\,dx$.
  - Ejemplo: $\lim_{n \to \infty}\left(\frac{100}{3} + \frac{24}{n} + \frac{8}{3n^{2}}\right) = \frac{100}{3}$
- $\int_{a}^{b} f(x)\,dx$ — **Integral definida.** Límite de las sumas de Riemann de $f$ en $[a, b]$: el área con signo entre la gráfica y el eje $x$ (las partes bajo el eje restan). $a$ y $b$ son los límites de integración; $dx$ indica la variable.
  - Ejemplo: $\int_{-1}^{2}\left(2x^{3} - 3x + 4\right)dx = 15$
- $\frac{h_1 + h_2}{2}\,b,\quad \frac{\pi r^{2}}{2}$ — **Áreas de figuras (integral desde la gráfica).** Si la gráfica de $f$ está formada por segmentos y arcos, la integral se calcula con áreas: trapecio $\frac{h_1 + h_2}{2}\,b$, triángulo $\frac{b\,h}{2}$, semicírculo $\frac{\pi r^{2}}{2}$ ($\pi \approx 3.1416$). Lo que queda debajo del eje cuenta con signo menos; el área total lo suma todo.
  - Ejemplo: Un semicírculo de radio $2$ bajo el eje aporta $-\frac{\pi\cdot 2^{2}}{2} = -2\pi$.
- $F'(x) = f(x)$ — **Primitiva (antiderivada).** $F$ es una primitiva de $f$ si al derivarla se obtiene $f$. Dos primitivas difieren en una constante. Regla de la potencia: $\int x^{n}\,dx = \frac{x^{n + 1}}{n + 1} + C$ para $n \neq -1$, y $\int \frac{dx}{x} = \ln|x| + C$.
  - Ejemplo: Una primitiva de $6x^{2} - 4$ es $F(x) = 2x^{3} - 4x$.
- $\left[F(x)\right]_{a}^{b} = F(b) - F(a)$ — **Evaluación entre límites.** Abrevia «la primitiva en el extremo superior menos en el inferior». La constante de integración se cancela, por eso se toma $C = 0$.
  - Ejemplo: $\left[x^{3}\right]_{1}^{2} = 8 - 1 = 7$
- $\int_{a}^{b} f(x)\,dx = F(b) - F(a)$ — **Teorema fundamental del cálculo.** Si $f$ es continua en $[a, b]$ y $F' = f$, la integral se calcula con cualquier primitiva. La otra parte del teorema dice que $\frac{d}{dx}\int_{a}^{x} f(t)\,dt = f(x)$.
  - Ejemplo: $\int_{0}^{2} 3x^{2}\,dx = \left[x^{3}\right]_{0}^{2} = 8$
- $\frac{d}{dx}\int_{a}^{u(x)} h(t)\,dt = h(u(x))\cdot u'(x)$ — **Derivada de una integral con límite variable.** Se sustituye $t$ por el límite superior y se multiplica por su derivada (regla de la cadena). Si el límite variable está abajo, cambia el signo; si lo están los dos, se resta la contribución del inferior. $t$ es una variable muda.
  - Ejemplo: $F(x) = \int_{0}^{x^{2} + 1}\sqrt{1 + t^{4}}\,dt \Longrightarrow F'(x) = 2x\sqrt{1 + \left(x^{2} + 1\right)^{4}}$
- $\int \frac{dx}{x} = \ln|x| + C$ — **Integral de 1/x.** El único caso en que no sirve la regla de la potencia ($n = -1$). En un intervalo con $x > 0$ se escribe $\ln x$. $\ln 1 = 0$ y $\ln e = 1$.
  - Ejemplo: $\int_{1}^{3}\frac{2}{x}\,dx = 2\ln 3$
- $\int e^{kx}\,dx = \frac{1}{k}e^{kx} + C$ — **Integral de la exponencial.** Al derivar $e^{kx}$ aparece el factor $k$; al integrar se divide entre $k$. $e^{\ln m} = m$, así que $e^{k\ln m} = m^{k}$.
  - Ejemplo: $\int_{0}^{\ln 2} e^{2x}\,dx = \frac{1}{2}\left(e^{2\ln 2} - 1\right) = \frac{3}{2}$
- $\sin u,\ \cos u$ — **Seno y coseno.** Funciones trigonométricas, con el ángulo en radianes. En las integrales con límite variable aparecen dentro del integrando; no hace falta integrarlas para derivar.
  - Ejemplo: $\frac{d}{dx}\int_{0}^{x}\cos\left(t^{2}\right)dt = \cos\left(x^{2}\right)$
- $A = \int_{a}^{b}\left[f(x) - g(x)\right]dx$ — **Área entre curvas.** Con $f \ge g$ en $[a, b]$, el área entre las dos curvas es la integral de «arriba menos abajo». Los límites suelen ser los puntos de corte, que se hallan igualando las dos expresiones.
  - Ejemplo: Entre $y = 4 - x^{2}$ e $y = x + 2$ (cortes en $x = -2$ y $x = 1$): $A = \int_{-2}^{1}\left(2 - x - x^{2}\right)dx = \frac{9}{2}$.
- $\int_{a}^{b} |f(x)|\,dx \neq \left|\int_{a}^{b} f(x)\,dx\right|$ — **Integral con signo y área total.** La integral resta las partes donde la función es negativa; el área total las suma. Para el área se parte la integral donde la función cambia de signo y se suman los valores absolutos de cada trozo.
  - Ejemplo: $\int_{-1}^{1}\left(x^{3} - x\right)dx = 0$, pero el área entre $y = x^{3}$ e $y = x$ en $[-1, 1]$ es $\frac{1}{4} + \frac{1}{4} = \frac{1}{2}$.
- $A \iff B$ — **Equivale (si y solo si).** Las dos igualdades tienen las mismas soluciones: se usa al despejar los puntos de corte paso a paso.
  - Ejemplo: $4 - x^{2} = x + 2 \iff x^{2} + x - 2 = 0$
- $f(x)\big|_{x = a}$ — **Valor en un punto.** La expresión evaluada en $x = a$, es decir, $f(a)$. Se usa al comparar dos curvas en un punto de prueba para saber cuál queda arriba.
  - Ejemplo: $\left(x + 2\right)\big|_{x = 0} = 2$

## Técnicas de integración

- $\int f(x)\,dx = F(x) + C$ — **Integral indefinida.** Todas las primitivas de $f$: si $F' = f$, las demás son $F + C$ con $C$ constante. Para comprobar una primitiva basta con derivarla; dos respuestas correctas pueden diferir en una constante.
  - Ejemplo: $\int \tan^{4}x\sec^{2}x\,dx = \frac{\tan^{5}x}{5} + C$
- $\int f\left(g(x)\right)g'(x)\,dx = \int f(u)\,du$ — **Cambio de variable (sustitución).** Con $u = g(x)$, la diferencial es $du = g'(x)\,dx$. Si la derivada de la expresión interior aparece en el integrando (salvo una constante, que se despeja), toda la $x$ desaparece. Al final se deshace el cambio.
  - Ejemplo: $\int \frac{x^{2}}{\left(2 + x^{3}\right)^{3}}\,dx$: con $u = 2 + x^{3}$, $x^{2}\,dx = \frac{1}{3}du$ y queda $\frac{1}{3}\int u^{-3}\,du = -\frac{1}{6\left(2 + x^{3}\right)^{2}} + C$.
- $\int_{a}^{b} f\left(g(x)\right)g'(x)\,dx = \int_{g(a)}^{g(b)} f(u)\,du$ — **Cambio de límites.** En una integral definida, al cambiar de variable también cambian los límites: pasan a ser $u(a)$ y $u(b)$, y ya no hace falta volver a $x$. El límite superior en $u$ puede quedar por debajo del inferior.
  - Ejemplo: $\int_{0}^{2} x\sqrt{5 + x^{2}}\,dx = \frac{1}{2}\int_{5}^{9}\sqrt{u}\,du = 9 - \frac{5\sqrt{5}}{3}$
- $\int u^{n}\,du = \frac{u^{n + 1}}{n + 1} + C,\quad n \neq -1$ — **Regla de la potencia.** El exponente sube en $1$ y se divide entre el nuevo exponente, también con exponentes negativos o fraccionarios: $\sqrt{u} = u^{1/2}$, $\frac{1}{u^{3}} = u^{-3}$.
  - Ejemplo: $\int u^{-3}\,du = \frac{u^{-2}}{-2} = -\frac{1}{2u^{2}}$
- $\int \frac{du}{u} = \ln|u| + C$ — **Logaritmo natural.** La excepción de la regla de la potencia ($n = -1$). $\ln$ es el logaritmo de base $e$: $\ln 1 = 0$, $\ln e = 1$ y $\ln b - \ln a = \ln\frac{b}{a}$.
  - Ejemplo: $\int_{0}^{2}\frac{4x}{5 + x^{2}}\,dx = 2\ln 9 - 2\ln 5 = 2\ln\frac{9}{5}$
- $\int \cos u\,du = \sin u + C,\quad \int \sin u\,du = -\cos u + C$ — **Seno y coseno.** Funciones trigonométricas con el ángulo en radianes. El signo menos va en la primitiva del seno, porque $(\cos u)' = -\sin u$.
  - Ejemplo: $\int 5x\cos\left(x^{2}\right)dx = \frac{5}{2}\sin\left(x^{2}\right) + C$
- $\pi$ — **Número pi.** $\pi \approx 3.14159$. En radianes, $\frac{\pi}{6}$, $\frac{\pi}{4}$ y $\frac{\pi}{3}$ son 30°, 45° y 60°: $\tan\frac{\pi}{4} = 1$, $\sec\frac{\pi}{3} = 2$.
  - Ejemplo: $\int_{0}^{\frac{\pi}{4}}\tan^{2}x\,dx = 1 - \frac{\pi}{4}$
- $\int u\,dv = uv - \int v\,du$ — **Integración por partes.** Sale de la regla del producto. Se elige como $u$ lo que se simplifica al derivar (un polinomio, o $\ln x$, cuya primitiva no conocemos) y como $dv$ lo que se sabe integrar (una exponencial, un seno o un coseno).
  - Ejemplo: $\int x e^{x}\,dx = x e^{x} - \int e^{x}\,dx = e^{x}\left(x - 1\right) + C$
- $\begin{array}{c|c|c} \pm & u & dv \\ \hline + & u & dv \\ - & u' & v \end{array}$ — **Método tabular.** Abrevia varias integraciones por partes seguidas cuando $u$ es un polinomio: una columna con $u$ y sus derivadas hasta $0$, otra con las primitivas sucesivas de $dv$, y se suman los productos en diagonal con signos alternos ($+, -, +, \ldots$).
  - Ejemplo: $\int x^{4}e^{2x}\,dx = e^{2x}\left(\frac{x^{4}}{2} - x^{3} + \frac{3x^{2}}{2} - \frac{3x}{2} + \frac{3}{4}\right) + C$
- $I = \ldots - k\,I$ — **Integral que reaparece.** En $\int e^{ax}\sin bx\,dx$ y $\int e^{ax}\cos bx\,dx$, al integrar dos veces por partes vuelve a salir la integral original $I$. Se pasa al otro lado y se despeja, como en una ecuación.
  - Ejemplo: $\int e^{x}\sin x\,dx = \frac{1}{2}e^{x}\left(\sin x - \cos x\right) + C$
- $\tan x = \frac{\sin x}{\cos x},\quad \sec x = \frac{1}{\cos x}$ — **Tangente y secante.** Sus derivadas: $(\tan x)' = \sec^{2}x$ y $(\sec x)' = \sec x\tan x$. Por eso $u = \tan x$ cuando sobra un $\sec^{2}x$, y $u = \sec x$ cuando sobra un $\sec x\tan x$.
  - Ejemplo: $\int \sec^{3}x\tan x\,dx = \int u^{2}\,du = \frac{\sec^{3}x}{3} + C$ con $u = \sec x$
- $\tan^{2}x = \sec^{2}x - 1$ — **Identidad pitagórica.** Sale de $\sin^{2}x + \cos^{2}x = 1$ dividiendo entre $\cos^{2}x$. Sirve para bajar potencias de la tangente o pasar de tangentes a secantes (y al revés, $\sec^{2}x = 1 + \tan^{2}x$).
  - Ejemplo: $\int \tan^{4}x\,dx = \int \tan^{2}x\sec^{2}x\,dx - \int \tan^{2}x\,dx = \frac{\tan^{3}x}{3} - \tan x + x + C$
- $\int \tan x\,dx = -\ln|\cos x| + C$ — **Integral de la tangente.** Con $u = \cos x$: $\int \frac{\sin x}{\cos x}\,dx = -\int\frac{du}{u}$. Aparece al reducir potencias impares de la tangente. Equivale a $\ln|\sec x| + C$.
  - Ejemplo: $\int \tan^{3}x\,dx = \frac{\tan^{2}x}{2} + \ln|\cos x| + C$

## La recta

- $a \approx b$ — **Aproximadamente igual.** El valor exacto (una raíz, $\pi$, un ángulo) redondeado, casi siempre a dos decimales. Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\sqrt{5} \approx 2.24$
- $A \Longrightarrow B,\quad A \Longleftrightarrow B$ — **Implica y equivale.** $\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos expresiones dicen lo mismo (por ejemplo, la forma ordinaria y la general de una misma ecuación).
- $63.43^{\circ}$ — **Grados.** Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). Los ángulos se piden en grados con dos decimales; la calculadora debe estar en modo DEG.
  - Escritura: en el teclado matemático, Geometría analítica › °.
- $\theta,\ \varphi,\ \alpha,\ \beta,\ \gamma$ — **Ángulos (letras griegas).** Nombres de ángulos: $\theta$ (theta) para el ángulo entre rectas, vectores o planos, o el de inclinación; $\varphi$ (fi) para el de una recta con un plano; $\alpha$, $\beta$, $\gamma$ para los ángulos directores con los ejes $x$, $y$, $z$. En una parametrización, $\theta$ puede hacer de parámetro.
- $\tan\theta,\ \cos^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente) y $\sec$ (secante, $\frac{1}{\cos}$). Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»).
  - Ejemplo: Inclinación: $\theta = \tan^{-1} m$; ángulo entre vectores: $\theta = \cos^{-1}\frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $\ell,\ \ell_1,\ \ell_2$ — **Recta.** Nombre de una recta («ele»). Con subíndices, varias rectas del mismo ejercicio.
- $\overline{AB}$ — **Segmento.** El segmento de extremos $A$ y $B$; su longitud es la distancia $d(A, B)$.
- $\overrightarrow{AB}$ — **Vector de un punto a otro.** El vector que va de $A$ a $B$: $\overrightarrow{AB} = B - A$, componente a componente.
  - Ejemplo: $A(1, 2)$, $B(4, -2)$: $\overrightarrow{AB} = (3, -4)$.
- $\lVert \vec{u} \rVert$ — **Magnitud (norma).** Longitud del vector: $\lVert (a, b, c) \rVert = \sqrt{a^2 + b^2 + c^2}$.
- $\mathcal{A}$ — **Área.** Área de la figura (triángulo, círculo, paralelogramo).
- $\det\begin{pmatrix} a & b \\ c & d \end{pmatrix}$ — **Determinante.** $ad - bc$. El área del triángulo $ABC$ es la mitad del valor absoluto del determinante de $\overrightarrow{AB}$ y $\overrightarrow{AC}$.
- $\angle A$ — **Ángulo interior.** Ángulo del triángulo con vértice en $A$. Los tres ángulos interiores suman $180^{\circ}$.
- $\frac{\Delta y}{\Delta x}$ — **Incremento.** $\Delta$ (delta): diferencia. La pendiente es $m = \frac{\Delta y}{\Delta x} = \frac{y_2 - y_1}{x_2 - x_1}$.

## La circunferencia

- $a \approx b$ — **Aproximadamente igual.** El valor exacto (una raíz, $\pi$, un ángulo) redondeado, casi siempre a dos decimales. Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\sqrt{5} \approx 2.24$
- $A \Longrightarrow B,\quad A \Longleftrightarrow B$ — **Implica y equivale.** $\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos expresiones dicen lo mismo (por ejemplo, la forma ordinaria y la general de una misma ecuación).
- $\ell,\ \ell_1,\ \ell_2$ — **Recta.** Nombre de una recta («ele»). Con subíndices, varias rectas del mismo ejercicio.
- $\overline{AB}$ — **Segmento.** El segmento de extremos $A$ y $B$; su longitud es la distancia $d(A, B)$.
- $\mathcal{A}$ — **Área.** Área de la figura (triángulo, círculo, paralelogramo).
- $\pi \approx 3.1416$ — **Pi.** Razón entre la circunferencia y su diámetro. Área del círculo $\pi r^2$, perímetro $2\pi r$; en las paramétricas, $2\pi$ es una vuelta completa.
  - Escritura: en el teclado matemático, Geometría analítica › π.

## La parábola

- $A \Longrightarrow B,\quad A \Longleftrightarrow B$ — **Implica y equivale.** $\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos expresiones dicen lo mismo (por ejemplo, la forma ordinaria y la general de una misma ecuación).
- $LR = |4p|$ — **Lado recto.** Cuerda que pasa por el foco perpendicular al eje; mide $|4p|$, donde $p$ es la distancia (con signo) del vértice al foco.

## Elipse, hipérbola y ecuación general

- $a \approx b$ — **Aproximadamente igual.** El valor exacto (una raíz, $\pi$, un ángulo) redondeado, casi siempre a dos decimales. Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\sqrt{5} \approx 2.24$
- $A \Longrightarrow B,\quad A \Longleftrightarrow B$ — **Implica y equivale.** $\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos expresiones dicen lo mismo (por ejemplo, la forma ordinaria y la general de una misma ecuación).
- $63.43^{\circ}$ — **Grados.** Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). Los ángulos se piden en grados con dos decimales; la calculadora debe estar en modo DEG.
  - Escritura: en el teclado matemático, Geometría analítica › °.
- $\theta,\ \varphi,\ \alpha,\ \beta,\ \gamma$ — **Ángulos (letras griegas).** Nombres de ángulos: $\theta$ (theta) para el ángulo entre rectas, vectores o planos, o el de inclinación; $\varphi$ (fi) para el de una recta con un plano; $\alpha$, $\beta$, $\gamma$ para los ángulos directores con los ejes $x$, $y$, $z$. En una parametrización, $\theta$ puede hacer de parámetro.
- $\tan\theta,\ \cos^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente) y $\sec$ (secante, $\frac{1}{\cos}$). Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»).
  - Ejemplo: Inclinación: $\theta = \tan^{-1} m$; ángulo entre vectores: $\theta = \cos^{-1}\frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $y - k = \pm\frac{b}{a}(x - h)$ — **Más-menos.** Abrevia dos expresiones, una con $+$ y otra con $-$: las dos asíntotas de la hipérbola.
- $\cot 2\theta = \frac{A - C}{B}$ — **Ángulo de rotación.** Girar los ejes el ángulo $\theta$ que cumple esta igualdad elimina el término $xy$ de la ecuación general de segundo grado.

## Vectores

- $a \approx b$ — **Aproximadamente igual.** El valor exacto (una raíz, $\pi$, un ángulo) redondeado, casi siempre a dos decimales. Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\sqrt{5} \approx 2.24$
- $A \Longrightarrow B,\quad A \Longleftrightarrow B$ — **Implica y equivale.** $\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos expresiones dicen lo mismo (por ejemplo, la forma ordinaria y la general de una misma ecuación).
- $63.43^{\circ}$ — **Grados.** Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). Los ángulos se piden en grados con dos decimales; la calculadora debe estar en modo DEG.
  - Escritura: en el teclado matemático, Geometría analítica › °.
- $\theta,\ \varphi,\ \alpha,\ \beta,\ \gamma$ — **Ángulos (letras griegas).** Nombres de ángulos: $\theta$ (theta) para el ángulo entre rectas, vectores o planos, o el de inclinación; $\varphi$ (fi) para el de una recta con un plano; $\alpha$, $\beta$, $\gamma$ para los ángulos directores con los ejes $x$, $y$, $z$. En una parametrización, $\theta$ puede hacer de parámetro.
- $\tan\theta,\ \cos^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente) y $\sec$ (secante, $\frac{1}{\cos}$). Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»).
  - Ejemplo: Inclinación: $\theta = \tan^{-1} m$; ángulo entre vectores: $\theta = \cos^{-1}\frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $\overrightarrow{AB}$ — **Vector de un punto a otro.** El vector que va de $A$ a $B$: $\overrightarrow{AB} = B - A$, componente a componente.
  - Ejemplo: $A(1, 2)$, $B(4, -2)$: $\overrightarrow{AB} = (3, -4)$.
- $\vec{u},\ \vec{n},\ \vec{r}(t)$ — **Vector.** Flecha sobre una letra: un vector. $\vec{n}$ suele ser una normal (perpendicular a una recta o a un plano) y $\vec{r}(t)$ la ecuación vectorial de una recta o curva: el punto que corresponde al valor $t$ del parámetro.
- $\lVert \vec{u} \rVert$ — **Magnitud (norma).** Longitud del vector: $\lVert (a, b, c) \rVert = \sqrt{a^2 + b^2 + c^2}$.
- $\hat{i},\ \hat{j},\ \hat{k},\ \hat{u}$ — **Vectores unitarios.** Gorro: vector de magnitud 1. $\hat{i}$, $\hat{j}$, $\hat{k}$ son los de los ejes, así que $(2, 3, -1) = 2\hat{i} + 3\hat{j} - \hat{k}$ (las dos formas se aceptan en las respuestas); $\hat{u} = \frac{\vec{u}}{\lVert \vec{u} \rVert}$ es el unitario en la dirección de $\vec{u}$.
  - Escritura: en el teclado matemático, Geometría analítica › î.
- $\vec{u} \times \vec{v}$ — **Producto cruz (vectorial).** Vector perpendicular a $\vec{u}$ y a $\vec{v}$, con magnitud igual al área del paralelogramo que forman. Se calcula con el determinante de $\hat{i}, \hat{j}, \hat{k}$ y las componentes. No es conmutativo: $\vec{v} \times \vec{u} = -\vec{u} \times \vec{v}$.
- $\vec{u} \perp \vec{v},\quad \vec{u}_{\parallel}$ — **Perpendicular y paralelo.** $\perp$: perpendicular (producto punto 0). $\parallel$: paralelo; $\vec{u}_{\parallel}$ y $\vec{u}_{\perp}$ son las partes de $\vec{u}$ paralela y perpendicular a otro vector.
- $\mathcal{A}$ — **Área.** Área de la figura (triángulo, círculo, paralelogramo).
- $\operatorname{proy}_{\vec{v}}\vec{u},\ \operatorname{comp}_{\vec{v}}\vec{u}$ — **Proyección y componente.** $\operatorname{proy}_{\vec{v}}\vec{u} = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{v} \rVert^{2}}\,\vec{v}$ es la «sombra» de $\vec{u}$ sobre la dirección de $\vec{v}$ (un vector); $\operatorname{comp}_{\vec{v}}\vec{u} = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{v} \rVert}$ es su longitud con signo (un número).

## Ecuaciones paramétricas

- $a \approx b$ — **Aproximadamente igual.** El valor exacto (una raíz, $\pi$, un ángulo) redondeado, casi siempre a dos decimales. Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\sqrt{5} \approx 2.24$
- $A \Longrightarrow B,\quad A \Longleftrightarrow B$ — **Implica y equivale.** $\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos expresiones dicen lo mismo (por ejemplo, la forma ordinaria y la general de una misma ecuación).
- $63.43^{\circ}$ — **Grados.** Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). Los ángulos se piden en grados con dos decimales; la calculadora debe estar en modo DEG.
  - Escritura: en el teclado matemático, Geometría analítica › °.
- $\theta,\ \varphi,\ \alpha,\ \beta,\ \gamma$ — **Ángulos (letras griegas).** Nombres de ángulos: $\theta$ (theta) para el ángulo entre rectas, vectores o planos, o el de inclinación; $\varphi$ (fi) para el de una recta con un plano; $\alpha$, $\beta$, $\gamma$ para los ángulos directores con los ejes $x$, $y$, $z$. En una parametrización, $\theta$ puede hacer de parámetro.
- $\tan\theta,\ \cos^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente) y $\sec$ (secante, $\frac{1}{\cos}$). Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»).
  - Ejemplo: Inclinación: $\theta = \tan^{-1} m$; ángulo entre vectores: $\theta = \cos^{-1}\frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $\ell,\ \ell_1,\ \ell_2$ — **Recta.** Nombre de una recta («ele»). Con subíndices, varias rectas del mismo ejercicio.
- $\overrightarrow{AB}$ — **Vector de un punto a otro.** El vector que va de $A$ a $B$: $\overrightarrow{AB} = B - A$, componente a componente.
  - Ejemplo: $A(1, 2)$, $B(4, -2)$: $\overrightarrow{AB} = (3, -4)$.
- $\vec{u},\ \vec{n},\ \vec{r}(t)$ — **Vector.** Flecha sobre una letra: un vector. $\vec{n}$ suele ser una normal (perpendicular a una recta o a un plano) y $\vec{r}(t)$ la ecuación vectorial de una recta o curva: el punto que corresponde al valor $t$ del parámetro.
- $\lVert \vec{u} \rVert$ — **Magnitud (norma).** Longitud del vector: $\lVert (a, b, c) \rVert = \sqrt{a^2 + b^2 + c^2}$.
- $\pi \approx 3.1416$ — **Pi.** Razón entre la circunferencia y su diámetro. Área del círculo $\pi r^2$, perímetro $2\pi r$; en las paramétricas, $2\pi$ es una vuelta completa.
  - Escritura: en el teclado matemático, Geometría analítica › π.
- $\mathbb{R}^3$ — **Espacio de tres dimensiones.** Los puntos $(x, y, z)$. Una curva plana dentro de $\mathbb{R}^3$ (como una circunferencia en el plano $z = 2$) se describe con su ecuación en $x$, $y$ más la del plano.
- $y_{\max}$ — **Valor máximo.** El mayor valor que alcanza la coordenada: en la cicloide, la altura de un arco ($2r$).

## Recta en el espacio

- $a \approx b$ — **Aproximadamente igual.** El valor exacto (una raíz, $\pi$, un ángulo) redondeado, casi siempre a dos decimales. Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\sqrt{5} \approx 2.24$
- $63.43^{\circ}$ — **Grados.** Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). Los ángulos se piden en grados con dos decimales; la calculadora debe estar en modo DEG.
  - Escritura: en el teclado matemático, Geometría analítica › °.
- $\theta,\ \varphi,\ \alpha,\ \beta,\ \gamma$ — **Ángulos (letras griegas).** Nombres de ángulos: $\theta$ (theta) para el ángulo entre rectas, vectores o planos, o el de inclinación; $\varphi$ (fi) para el de una recta con un plano; $\alpha$, $\beta$, $\gamma$ para los ángulos directores con los ejes $x$, $y$, $z$. En una parametrización, $\theta$ puede hacer de parámetro.
- $\tan\theta,\ \cos^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente) y $\sec$ (secante, $\frac{1}{\cos}$). Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»).
  - Ejemplo: Inclinación: $\theta = \tan^{-1} m$; ángulo entre vectores: $\theta = \cos^{-1}\frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $\ell,\ \ell_1,\ \ell_2$ — **Recta.** Nombre de una recta («ele»). Con subíndices, varias rectas del mismo ejercicio.
- $\overline{AB}$ — **Segmento.** El segmento de extremos $A$ y $B$; su longitud es la distancia $d(A, B)$.
- $\overrightarrow{AB}$ — **Vector de un punto a otro.** El vector que va de $A$ a $B$: $\overrightarrow{AB} = B - A$, componente a componente.
  - Ejemplo: $A(1, 2)$, $B(4, -2)$: $\overrightarrow{AB} = (3, -4)$.
- $\vec{u},\ \vec{n},\ \vec{r}(t)$ — **Vector.** Flecha sobre una letra: un vector. $\vec{n}$ suele ser una normal (perpendicular a una recta o a un plano) y $\vec{r}(t)$ la ecuación vectorial de una recta o curva: el punto que corresponde al valor $t$ del parámetro.
- $\lVert \vec{u} \rVert$ — **Magnitud (norma).** Longitud del vector: $\lVert (a, b, c) \rVert = \sqrt{a^2 + b^2 + c^2}$.
- $\hat{i},\ \hat{j},\ \hat{k},\ \hat{u}$ — **Vectores unitarios.** Gorro: vector de magnitud 1. $\hat{i}$, $\hat{j}$, $\hat{k}$ son los de los ejes, así que $(2, 3, -1) = 2\hat{i} + 3\hat{j} - \hat{k}$ (las dos formas se aceptan en las respuestas); $\hat{u} = \frac{\vec{u}}{\lVert \vec{u} \rVert}$ es el unitario en la dirección de $\vec{u}$.
  - Escritura: en el teclado matemático, Geometría analítica › î.
- $\vec{u} \times \vec{v}$ — **Producto cruz (vectorial).** Vector perpendicular a $\vec{u}$ y a $\vec{v}$, con magnitud igual al área del paralelogramo que forman. Se calcula con el determinante de $\hat{i}, \hat{j}, \hat{k}$ y las componentes. No es conmutativo: $\vec{v} \times \vec{u} = -\vec{u} \times \vec{v}$.
- $\vec{u} \perp \vec{v},\quad \vec{u}_{\parallel}$ — **Perpendicular y paralelo.** $\perp$: perpendicular (producto punto 0). $\parallel$: paralelo; $\vec{u}_{\parallel}$ y $\vec{u}_{\perp}$ son las partes de $\vec{u}$ paralela y perpendicular a otro vector.

## El plano

- $a \approx b$ — **Aproximadamente igual.** El valor exacto (una raíz, $\pi$, un ángulo) redondeado, casi siempre a dos decimales. Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\sqrt{5} \approx 2.24$
- $A \Longrightarrow B,\quad A \Longleftrightarrow B$ — **Implica y equivale.** $\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos expresiones dicen lo mismo (por ejemplo, la forma ordinaria y la general de una misma ecuación).
- $63.43^{\circ}$ — **Grados.** Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). Los ángulos se piden en grados con dos decimales; la calculadora debe estar en modo DEG.
  - Escritura: en el teclado matemático, Geometría analítica › °.
- $\theta,\ \varphi,\ \alpha,\ \beta,\ \gamma$ — **Ángulos (letras griegas).** Nombres de ángulos: $\theta$ (theta) para el ángulo entre rectas, vectores o planos, o el de inclinación; $\varphi$ (fi) para el de una recta con un plano; $\alpha$, $\beta$, $\gamma$ para los ángulos directores con los ejes $x$, $y$, $z$. En una parametrización, $\theta$ puede hacer de parámetro.
- $\tan\theta,\ \cos^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente) y $\sec$ (secante, $\frac{1}{\cos}$). Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»).
  - Ejemplo: Inclinación: $\theta = \tan^{-1} m$; ángulo entre vectores: $\theta = \cos^{-1}\frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $\ell,\ \ell_1,\ \ell_2$ — **Recta.** Nombre de una recta («ele»). Con subíndices, varias rectas del mismo ejercicio.
- $\overrightarrow{AB}$ — **Vector de un punto a otro.** El vector que va de $A$ a $B$: $\overrightarrow{AB} = B - A$, componente a componente.
  - Ejemplo: $A(1, 2)$, $B(4, -2)$: $\overrightarrow{AB} = (3, -4)$.
- $\vec{u},\ \vec{n},\ \vec{r}(t)$ — **Vector.** Flecha sobre una letra: un vector. $\vec{n}$ suele ser una normal (perpendicular a una recta o a un plano) y $\vec{r}(t)$ la ecuación vectorial de una recta o curva: el punto que corresponde al valor $t$ del parámetro.
- $\lVert \vec{u} \rVert$ — **Magnitud (norma).** Longitud del vector: $\lVert (a, b, c) \rVert = \sqrt{a^2 + b^2 + c^2}$.
- $\hat{i},\ \hat{j},\ \hat{k},\ \hat{u}$ — **Vectores unitarios.** Gorro: vector de magnitud 1. $\hat{i}$, $\hat{j}$, $\hat{k}$ son los de los ejes, así que $(2, 3, -1) = 2\hat{i} + 3\hat{j} - \hat{k}$ (las dos formas se aceptan en las respuestas); $\hat{u} = \frac{\vec{u}}{\lVert \vec{u} \rVert}$ es el unitario en la dirección de $\vec{u}$.
  - Escritura: en el teclado matemático, Geometría analítica › î.
- $\vec{u} \times \vec{v}$ — **Producto cruz (vectorial).** Vector perpendicular a $\vec{u}$ y a $\vec{v}$, con magnitud igual al área del paralelogramo que forman. Se calcula con el determinante de $\hat{i}, \hat{j}, \hat{k}$ y las componentes. No es conmutativo: $\vec{v} \times \vec{u} = -\vec{u} \times \vec{v}$.
- $\Pi,\ \Pi_1,\ \Pi_2$ — **Plano.** Nombre de un plano (pi mayúscula). No confundir con el número $\pi$.

## Superficies cuádricas

- $\vec{u},\ \vec{n},\ \vec{r}(t)$ — **Vector.** Flecha sobre una letra: un vector. $\vec{n}$ suele ser una normal (perpendicular a una recta o a un plano) y $\vec{r}(t)$ la ecuación vectorial de una recta o curva: el punto que corresponde al valor $t$ del parámetro.
- $\sin\theta,\ \cos\theta,\ \tan^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente), $\sec = \frac{1}{\cos}$ y $\csc = \frac{1}{\sin}$ (cosecante). $\sin 2\theta$ es el seno de $2\theta$. Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»), y $\cos^{-1}$ da ángulos entre $0$ y $\pi$.
  - Ejemplo: $\cos\frac{\pi}{3} = \frac{1}{2}$, $\sin\frac{\pi}{4} = \frac{\sqrt{2}}{2}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $\pi,\ \frac{\pi}{6},\ 2\pi$ — **Pi (radianes).** Los ángulos se miden en radianes: $\pi = 180^{\circ}$, $\frac{\pi}{6} = 30^{\circ}$, $\frac{\pi}{4} = 45^{\circ}$, $\frac{\pi}{3} = 60^{\circ}$, $\frac{\pi}{2} = 90^{\circ}$. Una vuelta completa es $2\pi$.
  - Escritura: en el teclado matemático, Geometría analítica › π.
- $r,\ \theta,\ \varphi,\ \rho$ — **Parámetros cilíndricos y esféricos.** Para parametrizar superficies de revolución se usan las coordenadas cilíndricas: $x = r\cos\theta$, $y = r\sin\theta$, con $r$ la distancia al eje y $\theta$ (theta) el ángulo de giro, de $0$ a $2\pi$. Para esferas y elipsoides, las esféricas: $x = h + \rho\sin\varphi\cos\theta$, $y = k + \rho\sin\varphi\sin\theta$, $z = l + \rho\cos\varphi$, con $\rho$ (ro) el radio y $\varphi$ (fi) el ángulo desde el eje $z$, de $0$ a $\pi$.
  - Ejemplo: La esfera $x^2 + y^2 + z^2 = 9$: $x = 3\sin\varphi\cos\theta$, $y = 3\sin\varphi\sin\theta$, $z = 3\cos\varphi$.
- $P + \lambda\vec{v}$ — **Parámetro de una recta (lambda).** $\lambda$ (lambda) es un número real cualquiera: al variar, $P + \lambda\vec{v}$ recorre la recta que pasa por $P$ con dirección $\vec{v}$. Sirve para hallar dónde una generatriz corta a la directriz de un cilindro o un cono.
- $r \in \mathbb{R}$ — **Números reales.** $\mathbb{R}$ es el conjunto de todos los números reales: «$r \in \mathbb{R}$» dice que el parámetro puede tomar cualquier valor, positivo, cero o negativo.

## Coordenadas polares

- $(r, \theta)$ — **Coordenadas polares.** $r$ es la distancia (con signo) al polo, el origen, y $\theta$ (theta) el ángulo desde el eje polar, el eje $x$ positivo, en sentido antihorario. Se pasa a cartesianas con $x = r\cos\theta$, $y = r\sin\theta$, y al revés con $r^2 = x^2 + y^2$, $\tan\theta = \frac{y}{x}$. Un mismo punto tiene muchas representaciones: $(r, \theta) = (r, \theta + 2\pi) = (-r, \theta + \pi)$.
  - Ejemplo: $\left(2, \frac{\pi}{3}\right)$ es el punto $\left(1, \sqrt{3}\right)$.
  - Escritura: en el teclado matemático, Geometría analítica › θ (en las ecuaciones polares); en texto plano, `theta`, `θ`.
- $\theta \to -\theta$ — **Sustitución (prueba de simetría).** «$\theta \to -\theta$» se lee «cambiar $\theta$ por $-\theta$». Si la ecuación queda igual (o equivalente), la curva es simétrica: $\theta \to -\theta$ respecto al eje polar, $\theta \to \pi - \theta$ respecto al eje $y$, y $r \to -r$ respecto al polo.
  - Ejemplo: En $r = 2\cos\theta$, $\theta \to -\theta$ da $r = 2\cos(-\theta) = 2\cos\theta$: simétrica respecto al eje polar.
- $\alpha$ — **Ángulo de referencia.** $\alpha$ (alfa): el ángulo agudo que forma el punto con el eje $x$, $\alpha = \tan^{-1}\left|\frac{y}{x}\right|$. Según el cuadrante, $\theta = \alpha$, $\pi - \alpha$, $\pi + \alpha$ o $2\pi - \alpha$.
- $\sin\theta,\ \cos\theta,\ \tan^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente), $\sec = \frac{1}{\cos}$ y $\csc = \frac{1}{\sin}$ (cosecante). $\sin 2\theta$ es el seno de $2\theta$. Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»), y $\cos^{-1}$ da ángulos entre $0$ y $\pi$.
  - Ejemplo: $\cos\frac{\pi}{3} = \frac{1}{2}$, $\sin\frac{\pi}{4} = \frac{\sqrt{2}}{2}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $\pi,\ \frac{\pi}{6},\ 2\pi$ — **Pi (radianes).** Los ángulos se miden en radianes: $\pi = 180^{\circ}$, $\frac{\pi}{6} = 30^{\circ}$, $\frac{\pi}{4} = 45^{\circ}$, $\frac{\pi}{3} = 60^{\circ}$, $\frac{\pi}{2} = 90^{\circ}$. Una vuelta completa es $2\pi$.
  - Escritura: en el teclado matemático, Geometría analítica › π.
- $135^{\circ}$ — **Grados.** Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). En las respuestas, un ángulo con ° se lee en grados y sin él, en radianes.
  - Escritura: en el teclado matemático, Geometría analítica › °.
- $a \approx b$ — **Aproximadamente igual.** El valor exacto redondeado, casi siempre a dos decimales (con calculadora, cuando el ángulo no es notable). Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\tan^{-1}\frac{4}{3} \approx 0.93 \approx 53.13^{\circ}$
- $r = \frac{ed}{1 \pm e\cos\theta}$ — **Más-menos.** Abrevia dos ecuaciones, una con $+$ y otra con $-$: la cónica con un foco en el polo, de excentricidad $e$ y directriz a distancia $d$ del polo.
- $r_{\max}$ — **Distancia máxima al polo.** El mayor valor de $|r|$ en la curva: la longitud de los pétalos de una rosa o $b + a$ en un caracol $r = b \pm a\cos\theta$.
- $\angle AOB,\ \overrightarrow{OA}$ — **Ángulo y vector desde el polo.** $\angle AOB$ es el ángulo con vértice en el polo $O$ entre los puntos $A$ y $B$: la diferencia de sus ángulos polares. $\overrightarrow{OA}$ es el vector (la flecha) del polo a $A$, de longitud $|r|$.
- $\mathcal{A}$ — **Área.** Área del triángulo $OAB$: $\mathcal{A} = \frac{1}{2}r_1 r_2 \sin(\theta_2 - \theta_1)$.

## Coordenadas cilíndricas y esféricas

- $\alpha$ — **Ángulo de referencia.** $\alpha$ (alfa): el ángulo agudo que forma el punto con el eje $x$, $\alpha = \tan^{-1}\left|\frac{y}{x}\right|$. Según el cuadrante, $\theta = \alpha$, $\pi - \alpha$, $\pi + \alpha$ o $2\pi - \alpha$.
- $\sin\theta,\ \cos\theta,\ \tan^{-1} x$ — **Funciones trigonométricas y sus inversas.** $\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente), $\sec = \frac{1}{\cos}$ y $\csc = \frac{1}{\sin}$ (cosecante). $\sin 2\theta$ es el seno de $2\theta$. Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»), y $\cos^{-1}$ da ángulos entre $0$ y $\pi$.
  - Ejemplo: $\cos\frac{\pi}{3} = \frac{1}{2}$, $\sin\frac{\pi}{4} = \frac{\sqrt{2}}{2}$.
  - Escritura: en el teclado matemático, Geometría analítica › cos.
- $\pi,\ \frac{\pi}{6},\ 2\pi$ — **Pi (radianes).** Los ángulos se miden en radianes: $\pi = 180^{\circ}$, $\frac{\pi}{6} = 30^{\circ}$, $\frac{\pi}{4} = 45^{\circ}$, $\frac{\pi}{3} = 60^{\circ}$, $\frac{\pi}{2} = 90^{\circ}$. Una vuelta completa es $2\pi$.
  - Escritura: en el teclado matemático, Geometría analítica › π.
- $135^{\circ}$ — **Grados.** Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). En las respuestas, un ángulo con ° se lee en grados y sin él, en radianes.
  - Escritura: en el teclado matemático, Geometría analítica › °.
- $a \approx b$ — **Aproximadamente igual.** El valor exacto redondeado, casi siempre a dos decimales (con calculadora, cuando el ángulo no es notable). Las respuestas se aceptan exactas o con dos decimales.
  - Ejemplo: $\tan^{-1}\frac{4}{3} \approx 0.93 \approx 53.13^{\circ}$
- $(r, \theta, z)$ — **Coordenadas cilíndricas.** Las polares $(r, \theta)$ del plano $xy$ más la altura $z$: $x = r\cos\theta$, $y = r\sin\theta$, $z = z$. $r = \sqrt{x^2 + y^2}$ es la distancia al eje $z$.
  - Ejemplo: $r = 3$ es un cilindro de radio 3 alrededor del eje $z$.
  - Escritura: en el teclado matemático, Geometría analítica › θ (en las ecuaciones en cilíndricas); en texto plano, `theta`.
- $(\rho, \theta, \varphi)$ — **Coordenadas esféricas.** $\rho$ (ro) es la distancia al origen, $\theta$ el mismo ángulo que en cilíndricas y $\varphi$ (fi) el ángulo desde el eje $z$ positivo, entre $0$ y $\pi$: $x = \rho\sin\varphi\cos\theta$, $y = \rho\sin\varphi\sin\theta$, $z = \rho\cos\varphi$, y $\rho^2 = x^2 + y^2 + z^2$.
  - Ejemplo: $\rho = 2$ es la esfera de radio 2; $\varphi = \frac{\pi}{4}$, la mitad superior de un cono.
  - Escritura: en el teclado matemático, Geometría analítica › ρ, φ (en las ecuaciones en esféricas); en texto plano, `rho`, `phi`, `ρ`, `φ`.

## Algoritmos

- $\texttt{Leer x},\ \texttt{Escribir x}$ — **Leer y Escribir.** `Leer x` espera a que el usuario escriba un dato y lo guarda en `x` (entrada); `Escribir` muestra en la pantalla textos entre comillas y valores, separados por comas, y pasa al siguiente renglón (salvo con `Sin Saltar`).
- $\texttt{x <- 5}$ — **Asignación.** Guarda en la variable de la izquierda el valor de la derecha, y el valor anterior se pierde. Se lee «x recibe 5». En C, C++, Java, Python y Rust se escribe `x = 5`.
- $\texttt{Definir x Como Entero}$ — **Definir una variable.** Crea la variable y dice qué tipo de dato guarda: `Entero`, `Real`, `Caracter`, `Logico` o `Cadena`. En C, C++ y Java es `int x;`.
- $\texttt{trunc(a / b)},\ \texttt{a MOD b}$ — **División entera y residuo.** En pseudocódigo `/` siempre da decimales; `trunc` quita la parte decimal, así que `trunc(17 / 5)` vale `3` (en C, C++ y Java es `17 / 5` entre enteros). `17 MOD 5` es el residuo, `2` (en los lenguajes, `17 % 5`).
- $\texttt{=},\ \texttt{<>},\ \texttt{Y},\ \texttt{O},\ \texttt{NO}$ — **Comparaciones y operadores lógicos.** En pseudocódigo `=` compara (en los lenguajes es `==`) y `<>` es «distinto de» (`!=`). `Y`, `O` y `NO` combinan condiciones (`&&`, `||`, `!`; en Python `and`, `or`, `not`).

## Datos y sistemas numéricos

- $1011_{2}$ — **Base de un número.** El subíndice dice en qué base está escrito el número: $1011_{2}$ es binario (vale $11$), $17_{8}$ es octal (vale $15$) y $1011$ sin subíndice es decimal.
- $\mathrm{3F}_{16}$ — **Dígitos hexadecimales.** En base 16 hacen falta 16 dígitos: del 0 al 9 y las letras A = 10, B = 11, C = 12, D = 13, E = 14 y F = 15. Así, $\mathrm{3F}_{16} = 3 \cdot 16 + 15 = 63$.

## Variables, asignación, entrada y salida

- $\texttt{Escribir x Sin Saltar}$ — **Escribir sin cambiar de renglón.** Con `Sin Saltar`, lo siguiente que se escriba continúa en el mismo renglón; sin él, cada `Escribir` termina con un cambio de renglón. Los valores separados por comas se escriben pegados: `Escribir a, b` con 3 y 5 muestra `35`.
- $\texttt{Entero},\ \texttt{Real},\ \texttt{Caracter},\ \texttt{Cadena},\ \texttt{Logico}$ — **Tipos de variable.** Entero: números sin decimales (`int`). Real: con decimales (`double`). Caracter: una letra entre comillas simples (`char`). Cadena: texto entre comillas dobles (`string`). Logico: Verdadero o Falso (`bool`).
- $\texttt{t <- a; a <- b; b <- t}$ — **Intercambio con variable auxiliar.** Para intercambiar dos variables hace falta una tercera que guarde un valor: sin ella, `a <- b` borra el valor de `a` y `b <- a` copia el nuevo, así que las dos quedan iguales.

## Operadores y expresiones

- $\texttt{2 + 3 * 4}$ — **Precedencia de operadores.** Primero los paréntesis (y lo que está dentro de `trunc( )` o `raiz( )`), después la potencia `^`, después `*`, `/` y `MOD`, y al final `+` y `-`; entre operadores del mismo nivel, de izquierda a derecha. Así, `2 + 3 * 4` vale `14`.
- $\texttt{x\textasciicircum 2},\ \texttt{raiz(x)}$ — **Potencia y raíz.** En una línea, $x^2$ se escribe `x^2` (en C, C++ y Java, `pow(x, 2)` o `x * x`; en Python, `x ** 2`) y $sqrt{x}$ se escribe `raiz(x)` (`sqrt(x)` en los lenguajes).
- $\texttt{Verdadero},\ \texttt{Falso}$ — **Valores lógicos.** Una comparación (`a < b`, `a = b`) da Verdadero o Falso; `Y`, `O` y `NO` combinan esos valores. En C y C++ son `true` y `false` (o 1 y 0), en Java `true` y `false` y en Python `True` y `False`.

## Diagramas de flujo

- $\texttt{Inicio},\ \texttt{Leer},\ \texttt{x <- 1}$ — **Símbolos del diagrama de flujo.** El óvalo marca el inicio y el fin; el paralelogramo, la entrada y la salida de datos (`Leer`, `Escribir`); el rectángulo, un proceso o asignación (`x <- x + 1`); y las flechas, el orden en que se ejecutan los pasos.
- $\Diamond$ — **Rombo (decisión).** Una pregunta con dos salidas: si la condición es verdadera se sigue por Sí y si es falsa por No; abajo las dos ramas se vuelven a juntar. Un `Segun` se dibuja como un rombo con una salida por caso.
- $2 \times 2 = 4$ — **Caminos de un diagrama.** Los recorridos distintos de Inicio a Fin siguiendo las flechas: dos decisiones una después de otra multiplican los caminos y una decisión dentro de una rama suma los de sus ramas.

## Decisiones

- $\texttt{Si}$ — **Si, SiNo, FinSi.** Ejecuta las instrucciones de `Entonces` cuando la condición es verdadera y las de `SiNo` cuando es falsa (solo una de las dos ramas); sin `SiNo`, si es falsa no se hace nada. En C, C++ y Java es `if (…) { … } else { … }` y en Python `if …:` y `else:`.
- $\texttt{Segun}$ — **Segun (opción múltiple).** Compara una variable con valores exactos y ejecuta el caso que coincide; `De Otro Modo` atrapa todos los demás. En C, C++ y Java es `switch` (cada caso termina con `break`) y en Python `match`.
- $\texttt{NO (p Y q)}$ — **Leyes de De Morgan.** La contraria de `p Y q` es `NO p O NO q`, y la de `p O q` es `NO p Y NO q`: al negar, cada parte se niega y `Y` se vuelve `O` (y al revés). La contraria de `a >= b` es `a < b`.

## Estructuras de repetición

- $\texttt{Mientras}$ — **Mientras … FinMientras.** Repite el cuerpo mientras la condición sea verdadera; la revisa **antes** de cada vuelta, así que puede no dar ninguna. Algo dentro del ciclo debe hacerla falsa algún día, o nunca termina. En C, C++, Java y Rust es `while` y en Python `while …:`.
- $\texttt{Repetir}$ — **Repetir … Hasta Que.** Ejecuta el cuerpo y **después** revisa la condición de `Hasta Que`: termina cuando es verdadera, así que siempre da al menos una vuelta. En C, C++ y Java es `do { … } while (…)` con la condición contraria; Python y Rust lo escriben con un ciclo infinito y un `break`.
- $\texttt{Para}$ — **Para … Hasta … Con Paso.** `Para i <- a Hasta b` le da a `i` los valores de `a` a `b`, los dos incluidos (b − a + 1 vueltas); `Con Paso k` avanza de k en k (o baja, si k es negativo). En C, C++ y Java es `for (i = a; i <= b; i++)`, en Python `for i in range(a, b + 1)` y en Rust `for i in a..=b`.
- $\texttt{suma <- suma + x}$ — **Contador y acumulador.** Un contador aumenta siempre lo mismo (`cont <- cont + 1`); un acumulador agrega cada dato a lo que ya lleva (`suma <- suma + x`, `prod <- prod * x`). Se inicializan antes del ciclo: en 0 para contar y sumar, en 1 para multiplicar, y con el primer dato para buscar el mayor o el menor.
- $\texttt{x: 1, 2, 3}$ — **Prueba de escritorio.** Ejecutar un algoritmo a mano con datos concretos, en una tabla con una columna por variable y un renglón por paso (o por vuelta del ciclo), para saber qué hace o encontrar un error.

## Subprocesos

- $\texttt{Funcion}$ — **Funcion … FinFuncion.** Un subproceso que regresa un valor: `Funcion resultado <- area(base, alto)` calcula `resultado`, y la llamada `area(3, 4)` vale lo que quedó en él (12), así que se puede guardar, escribir o usar en una expresión. En C, C++, Java y Rust es una función con `return`; en Python, `def` con `return`.
- $\texttt{SubProceso}$ — **SubProceso … FinSubProceso.** Un subproceso que no regresa nada: hace su trabajo (por ejemplo, escribir) y se llama como una instrucción, `linea(5)`. Guardar o escribir su «resultado» (`x <- linea(5)`) es un error. En C, C++ y Java es una función `void`.
- $\texttt{f(a, b)}$ — **Parámetros y argumentos.** Los parámetros son las variables que aparecen en la definición (`area(base, alto)`); los argumentos son los valores que se pasan en la llamada (`area(3, x + 1)`). Se asignan por posición: el primer argumento al primer parámetro, aunque se llamen distinto.
- $\texttt{copia}$ — **Paso por valor.** El parámetro recibe una **copia** del valor del argumento: si el subproceso cambia su parámetro, la variable del algoritmo principal no cambia. Las variables definidas dentro de un subproceso (locales) solo existen mientras se ejecuta.

## Del pseudocódigo al lenguaje

- $\texttt{x <- a + b}\;\to\;\texttt{x = a + b;}$ — **Traducir una instrucción.** Cada instrucción del pseudocódigo tiene su equivalente en el lenguaje: `<-` es `=`, `MOD` es `%`, `trunc(a / b)` es `a / b` entre enteros (`//` en Python), `=` y `<>` en una condición son `==` y `!=`, y `Y`, `O`, `NO` son `&&`, `||`, `!` (`and`, `or`, `not` en Python). Se traduce línea por línea, con cuidado de que haga **lo mismo**, no solo de que se parezca.
- $\texttt{if (x = 0)}$ — **Errores típicos al traducir.** Un solo `=` en una condición (en C y C++ asigna, y la condición casi siempre es verdadera); el `;` que falta en C, C++, Java y Rust; los dos puntos y la sangría del bloque en Python; `/` en Python, que da decimales; `scanf` sin `&`; dejar `MOD`, `<>` o `<-` del pseudocódigo; y las mayúsculas (`System`, no `system`), que en todos estos lenguajes importan.
- $\texttt{while n > 0:}$ — **Sangría en Python.** En Python no hay llaves: el bloque de un `if`, `while`, `for` o `def` empieza con los dos puntos `:` y son las líneas con más sangría que siguen. Una línea sin la sangría ya no es parte del bloque (y una sangría de más es un error).
- $\texttt{"\textbackslash{}n"}$ — **Salto de línea en una cadena.** Dentro de una cadena, `\n` es un solo carácter: el salto de línea. `printf` de C solo salta de renglón si se escribe; `println` (Java, Rust), `endl` (C++) y `print` (Python) lo agregan solos, como el `Escribir` del pseudocódigo.

## Primeros programas

- $\texttt{esPar(14)}\;\to\;\texttt{1}$ — **Caso de prueba.** Una llamada con argumentos concretos y el valor que debe regresar. Tu función se ejecuta con todos los casos, incluidos los extremos (0, 1, el límite exacto), y es correcta si da lo esperado en cada uno.
- $\texttt{// 1. …}$ — **Plantilla guiada.** El código con que empieza el editor: la firma de la función, ya escrita en el lenguaje elegido, y, según el nivel, los pasos como comentarios (Básico y Normal) o una pista (Intermedio). Los comentarios no se ejecutan: debajo de cada uno va su código.

## Tipos, operadores y expresiones

- $\texttt{a / b}$ — **División entera.** Si los dos operandos son enteros, el cociente se trunca hacia cero: `7 / 2` vale `3` y `-7 / 2` vale `-3`. Si alguno es `double`, la división es real: `7 / 2.0` vale `3.5`.
- $\texttt{a \% b}$ — **Residuo (módulo).** El residuo de la división entera, con el signo del dividendo: `17 % 5` vale `2`, `-17 % 5` vale `-2` y `17 % -5` vale `2`. Solo se aplica a enteros.
- $\texttt{(int) x}$ — **Conversión explícita (cast).** Convierte el valor al tipo indicado. De `double` a `int` se descarta la parte decimal (trunca hacia cero): `(int) -2.7` vale `-2`. Se aplica solo a lo que tiene inmediatamente a la derecha: `(int) a / b` convierte `a` antes de dividir.
- $\texttt{x++},\ \texttt{++x}$ — **Incremento y decremento.** Ambos suman 1 a `x`. Como expresión, `x++` vale el valor anterior (posincremento) y `++x` el nuevo (preincremento). Lo mismo con `x--` y `--x`.
- $\texttt{x += e}$ — **Asignación compuesta.** Abrevia `x = x + (e)`: primero se evalúa toda la expresión de la derecha. Igual con `-=`, `*=`, `/=` y `%=`; entre enteros, `/=` es división entera.

## Estructuras de decisión

- $\texttt{a == b},\ \texttt{a != b}$ — **Igualdad y desigualdad.** Comparan y dan verdadero o falso; `=` (uno solo) es asignación. Los demás comparadores son `<`, `<=`, `>` y `>=`.
- $\texttt{p \&\& q}$ — **Y lógico (cortocircuito).** Es verdadero solo si las dos condiciones lo son. Si `p` es falsa, `q` ya no se evalúa (cortocircuito): un `x++` dentro de `q` no se ejecuta.
- $\texttt{p || q}$ — **O lógico (cortocircuito).** Es verdadero si al menos una de las condiciones lo es. Si $\texttt{p}$ es verdadera, $\texttt{q}$ ya no se evalúa (cortocircuito).
- $\texttt{!p}$ — **Negación.** Invierte una condición; se aplica antes que los comparadores, por lo que `!(a > b)` necesita los paréntesis. Por De Morgan, `!(p && q)` equivale a `!p || !q`.
- $\texttt{else if}$ — **Cadena if, else if, else.** Las condiciones se revisan en orden y solo se ejecuta el bloque de la primera verdadera; el `else` final, si ninguna lo es. Las siguientes ya no se evalúan.
- $\texttt{switch},\ \texttt{case},\ \texttt{break}$ — **Selección con switch y break.** Salta al `case` cuyo valor coincide (o a `default`) y desde ahí ejecuta todo lo que sigue, aunque pertenezca a otros `case`, hasta un `break` o el final del switch.

## Ciclos

- $\texttt{for (inicio; condición; paso)}$ — **Ciclo for.** El inicio se ejecuta una vez; la condición se evalúa antes de cada vuelta y el paso al final de cada una. Al terminar, el contador queda en el primer valor que no cumple la condición.
- $\texttt{while (condición)}$ — **Ciclo while.** Repite el cuerpo mientras la condición sea verdadera; la evalúa antes de cada vuelta, así que el cuerpo puede no ejecutarse nunca.
- $\texttt{do \{ … \} while (condición);}$ — **Ciclo do-while.** Como while, pero la condición se evalúa al final de cada vuelta: el cuerpo se ejecuta al menos una vez.
- $\texttt{break},\ \texttt{continue}$ — **Saltos break y continue.** Dentro de un ciclo, `break` lo termina de inmediato y `continue` salta al final de la vuelta actual (en un `for`, al paso). En ciclos anidados solo afectan al más interno.

## Funciones y recursión

- $\texttt{int f(int x) \{ … \}}$ — **Definición de una función.** Tipo de lo que devuelve, nombre y parámetros. Al llamarla, cada parámetro recibe una copia del valor de su argumento (paso por valor): si la función modifica un parámetro `int`, la variable de quien llama no cambia. Sus variables son locales: aunque se llamen igual que las de `main`, son otras. En Java se escribe `static int f(int x)`.
- $\texttt{return e;}$ — **Valor de retorno.** Termina la función de inmediato y entrega el valor de `e` a quien la llamó; la llamada se sustituye por ese valor. Lo que haya después del `return` que se ejecuta ya no se ejecuta, aunque esté dentro de un ciclo.
- $\texttt{void f(int n)}$ — **Función void.** No devuelve ningún valor: se llama como instrucción suelta, por lo que hace (por ejemplo, imprimir). Un `return;` sin valor la termina antes.
- $\texttt{f(n - 1)}$ — **Recursión.** Una función que se llama a sí misma con un problema más pequeño. Necesita un caso base que se resuelva sin llamarse; cada llamada espera a que termine la siguiente, y lo que está después de la llamada recursiva se ejecuta al regresar, en orden inverso.

## Arreglos y cadenas

- $\texttt{int a[] = \{3, 1, 4\};}$ — **Arreglo.** Una secuencia de valores del mismo tipo guardados uno tras otro, con un solo nombre. En Java se escribe `int[] a = {3, 1, 4};`. Un arreglo de n ceros es `int a[n] = {0};` en C y C++, y `new int[n]` en Java. Su tamaño no cambia: se guarda aparte, en una variable como `n`.
- $\texttt{a[i]}$ — **Índice de un arreglo.** El elemento número i + 1: los índices de un arreglo de n elementos van de 0 a n − 1. Usar otro índice es un error que cada lenguaje trata distinto: Java detiene el programa con `ArrayIndexOutOfBoundsException`; C y C++ no lo revisan y el comportamiento no está definido.
- $\texttt{void f(int a[], int n)}$ — **Arreglo como parámetro.** La función no recibe una copia del arreglo: en C y C++ recibe la dirección de su primer elemento y en Java una copia de la referencia. Lo que la función cambie en los elementos se ve en quien la llamó, a diferencia de un parámetro `int`. El tamaño se pasa como otro parámetro.
- $\texttt{char s[] = "hola";}$ — **Cadena de caracteres.** En C es un arreglo de `char` terminado en el carácter nulo; su longitud es `strlen(s)`, que no cuenta el nulo. En C++ se usa `string s` y en Java `String s`, con longitud `s.length()`. El carácter i es `s[i]` en C y C++, y `s.charAt(i)` en Java; los índices van de 0 a la longitud menos 1.
- $\texttt{'a'}$ — **Carácter (char).** Un solo carácter, entre comillas simples; por dentro es un número, su código ASCII (`'a'` es 97, `'0'` es 48). Por eso se puede restar: `c - 'a'` es la posición de una letra en el alfabeto y `c - '0'` el valor de un dígito. Un cast `(char)` convierte un número otra vez en carácter.

## Matrices

- $\texttt{int m[2][3] = \{\{1, 2, 3\}, \{4, 5, 6\}\};}$ — **Matriz (arreglo bidimensional).** Un arreglo de filas: `m[2][3]` tiene 2 filas de 3 columnas, y cada par de llaves interiores es una fila. En Java se escribe `int[][] m = {{1, 2, 3}, {4, 5, 6}};`. Una matriz de ceros es `int m[f][c] = {{0}};` en C y C++, y `new int[f][c]` en Java.
- $\texttt{m[i][j]}$ — **Elemento de una matriz.** La casilla de la fila i y la columna j; las dos empiezan en 0. Con dos for anidados, el externo marca la fila y el interno la columna si se recorre por filas; al revés, se recorre por columnas. Cada índice tiene su propio límite: la fila llega a filas − 1 y la columna a cols − 1.
- $\texttt{i == j},\ \texttt{i + j == n - 1}$ — **Diagonales de una matriz cuadrada.** En la diagonal principal la fila y la columna coinciden (`m[i][i]`); en la secundaria suman n − 1 (`m[i][n - 1 - i]`). Arriba de la diagonal principal la columna es mayor que la fila (`i < j`); abajo, menor.
- $\texttt{void f(int m[][3], int filas, int cols)}$ — **Matriz como parámetro.** En C y C++ hay que escribir el número de columnas (`int m[][3]`): para llegar a `m[i][j]` el programa salta i filas completas. En Java basta `int[][] m`. Como con los arreglos, la función trabaja sobre la matriz de quien la llama, y el número de filas y columnas se pasa aparte.

## Apuntadores y referencias

- $\texttt{int *p = \&a;}$ — **Apuntador.** Una variable que guarda la dirección de otra: `&a` es la dirección de `a`, y `p = &b;` cambia a dónde apunta `p` sin copiar ningún valor. Existe en C y C++; Java no tiene apuntadores, y lo más parecido es otra referencia al mismo arreglo (`int[] p = a;`).
- $\texttt{*p},\ \texttt{*(p + i)}$ — **Desreferenciar (*p).** La variable a la que apunta `p`, no una copia: `*p = 5;` cambia esa variable. Si `p` apunta al inicio de un arreglo, `*(p + i)` es el elemento `p[i]`. El nombre de un arreglo es la dirección de su primer elemento, por eso `int *p = a;` no lleva `&`.
- $\texttt{void f(int *x)},\ \texttt{void f(int \&x)}$ — **Paso por referencia.** La función recibe la variable de quien llama, no una copia, y lo que le hace se queda. En C se pasa un apuntador: `void f(int *x)`, dentro `*x`, y la llamada `f(&a)`. En C++ se usa una referencia: `void f(int &x)`, dentro `x`, y la llamada `f(a)`. En Java un int siempre se pasa por valor; los arreglos y objetos se pasan como referencia.
- $\texttt{int *b = a;}$ — **Alias de un arreglo.** Dos nombres para el mismo arreglo: asignar un arreglo a un apuntador (o a otra variable arreglo en Java) copia la dirección, no los elementos, y un cambio por un nombre se ve por el otro. Para copiar los elementos hace falta un ciclo.

## Estructuras y clases

- $\texttt{struct Punto \{ int x; int y; \};}$ — **Estructura (struct).** Un tipo nuevo que agrupa varios campos bajo un nombre. En C la variable se declara `struct Punto p = {3, 7};` y los valores entre llaves van en el orden de los campos; en C++ basta `Punto p = {3, 7};`. Java no tiene struct: se usa una clase con constructor, `Punto p = new Punto(3, 7);`.
- $\texttt{p.x},\ \texttt{r->x}$ — **Campo de una estructura (. y ->).** El punto elige un campo del objeto: `p.x`, o `g[i].nota` en un arreglo de estructuras. Con un apuntador a la estructura (en C) se usa la flecha: `r->x` es lo mismo que `(*r).x`. En C++ con referencias y en Java siempre se usa el punto.
- $\texttt{struct Punto q = p;}$ — **Copia de una estructura.** En C y C++, asignar una estructura (o pasarla por valor) copia todos sus campos: después, cambiar la copia no afecta al original. En Java, `Punto q = p;` no copia: los dos nombres son el mismo objeto, y una copia se hace con `new Punto(p.x, p.y)`; en Python pasa lo mismo (`Punto(p.x, p.y)` crea la copia). En Rust, `let q = p;` copia si la estructura lleva `#[derive(Clone, Copy)]`; sin él, la mueve y `p` ya no se puede usar.
- $\texttt{struct Alumno g[] = \{\{1, 8\}, \{2, 6\}\};}$ — **Arreglo de estructuras.** Cada casilla es un registro completo: `g[i]` es una estructura y `g[i].nota` uno de sus campos. Intercambiar `g[i]` con `g[j]` mueve el registro entero; intercambiar solo un campo separa los datos de su dueño.
- $\texttt{c.deposita(50)}$ — **Clase y método.** Una clase junta los campos con las funciones que trabajan sobre ellos (métodos). `c.deposita(50)` llama al método con el objeto `c`, y dentro del método un campo escrito solo (`saldo`) es el de ese objeto. En C se escribe una función que recibe la dirección del objeto: `deposita(&c, 50)`, con `c->saldo` dentro.

## Búsqueda y ordenamiento

- $\texttt{if (a[i] == x)}$ — **Búsqueda lineal.** Recorrer el arreglo desde el principio comparando cada elemento con el valor buscado. Con `break` (o `return i` dentro de una función) se queda con la primera aparición; sin él, sigue hasta el final y se queda con la última. En el peor caso hace n comparaciones.
- $\texttt{return -1;}$ — **Resultado −1 («no encontrado»).** Una búsqueda devuelve una posición entre 0 y n − 1; −1 no es una posición válida, así que se usa para decir que el valor no está. El `return -1;` va después del ciclo, cuando ya se revisaron todos los elementos, no en un `else` dentro de él.
- $\texttt{mid = (lo + hi) / 2}$ — **Búsqueda binaria.** Busca en un arreglo ordenado: compara con el elemento central y descarta la mitad donde el valor no puede estar (`lo = mid + 1` o `hi = mid - 1`), mientras `lo <= hi`. La división entera trunca. Con n elementos hace a lo más unas log₂ n + 1 comparaciones: 4 para 10 elementos, 20 para un millón.
- $\texttt{if (a[j] > a[j + 1])}$ — **Método de la burbuja.** Recorre el arreglo comparando vecinos e intercambiándolos si están en desorden; en cada pasada el mayor de los que faltan llega al final. Hace n − 1 pasadas, o menos si se detiene en la primera pasada sin intercambios.
- $\texttt{if (a[j] < a[m]) m = j;}$ — **Ordenamiento por selección.** En la pasada i busca la posición m del menor elemento entre i y el final y lo intercambia con `a[i]`: un intercambio por pasada, y después de la pasada i las posiciones 0 … i ya tienen su valor definitivo.
- $\texttt{while (j >= 0 \&\& a[j] > t)}$ — **Ordenamiento por inserción.** Toma `t = a[i]`, recorre a la derecha los elementos de su izquierda que son mayores que `t` y lo coloca en el hueco; la parte izquierda siempre está ordenada. La condición revisa `j >= 0` antes que `a[j] > t` para no leer `a[-1]`.

## Escritura de programas

- $\texttt{int suma(int a[], int n)}$ — **Firma de una función.** El tipo que devuelve, el nombre y los parámetros con sus tipos. Las pruebas llaman a la función por su nombre y con esos parámetros, así que la firma debe ser exactamente la pedida; el cuerpo, entre llaves, es lo que se escribe. En Java va precedida de `static`, y un arreglo se escribe `int[] a`.
- $\texttt{factorial(5)}\;\to\;\texttt{120}$ — **Caso de prueba.** Una llamada con argumentos concretos y el resultado que debe dar: lo que devuelve, lo que imprime o cómo queda el arreglo. La función se ejecuta con todos los casos (también los extremos, como 0, un solo elemento o valores negativos) y es correcta si da lo esperado en cada uno.
- $\texttt{if (n == 0) return 1;}$ — **Caso base de una recursión.** El caso que se resuelve sin llamarse a sí misma. Cada llamada recursiva debe acercarse a él (por ejemplo, con `n - 1`); sin caso base, o si las llamadas no lo alcanzan, la recursión no termina.

## Memoria dinámica

- $\texttt{malloc(sizeof(struct Nodo))}$ — **Memoria dinámica (malloc, new).** Reserva memoria para un nodo mientras el programa corre y regresa su dirección, que se guarda en un apuntador. En C, `malloc` (aquí dentro de `crearNodo`); en C++ y Java, `new Nodo`; en Python, `Nodo(…)`; en Rust, `Box::new`. El nodo sigue existiendo aunque termine la función que lo creó, hasta que se libera.
- $\texttt{free(p);}$ — **Liberar memoria (free, delete).** Devuelve la memoria del nodo al que apunta `p`: en C, `free(p)`; en C++, `delete p`. Después, `p` sigue guardando la dirección (apuntador colgante) y usarlo o liberarlo otra vez es un error. En Java, Python y Rust la memoria se libera sola cuando ya nada apunta al nodo.
- $\texttt{NULL}$ — **NULL (nullptr, null, None).** El valor de un apuntador que no apunta a ningún nodo: `NULL` en C, `nullptr` en C++, `null` en Java, `None` en Python y en Rust. Marca el final de una lista y la lista vacía. Leer un campo con un apuntador en `NULL` (`p->dato`) detiene el programa.
- $\texttt{p->dato}$ — **Campo de un nodo (->).** El campo `dato` del nodo al que apunta `p` (en C y C++; en Java, Python y Rust se escribe `p.dato`). `p->sig->dato` es el dato del nodo siguiente.
- $\texttt{p = crearNodo(4, NULL);}$ — **Fuga de memoria.** Un nodo reservado que ya no tiene ningún apuntador y no se liberó: nadie puede usarlo ni liberarlo. Pasa al reasignar el único apuntador a un nodo o al quitarlo de una lista sin `free`. En el diagrama de memoria aparece aparte, sin flechas.
- $\texttt{3}\to\texttt{5}\to\texttt{NULL}$ — **Lista escrita con flechas.** Cada flecha es un enlace: el nodo con 3 apunta al nodo con 5, y ese a `NULL` (el final). Así se escribe el estado de la memoria en las opciones y en las soluciones; en el diagrama, las mismas flechas unen las cajas.

## Listas enlazadas

- $\texttt{3}\to\texttt{5}\to\texttt{NULL}$ — **Lista escrita con flechas.** Cada flecha es un enlace al nodo siguiente y la lista termina en `NULL`. En un caso de prueba, la flecha separa la lista que recibe la función de lo que debe regresar o imprimir.
- $\texttt{struct Nodo \{ int dato; struct Nodo *sig; \};}$ — **Nodo de una lista enlazada.** Un dato y un enlace `sig` al nodo siguiente. La lista es un apuntador a su primer nodo (la cabeza, `cab`); el último nodo tiene `sig = NULL`. A diferencia de un arreglo, los nodos no están juntos en memoria: para llegar al i-ésimo hay que seguir i enlaces.
- $\texttt{for (p = cab; p != NULL; p = p->sig)}$ — **Recorrer una lista.** Un apuntador auxiliar empieza en la cabeza y avanza con `p = p->sig` hasta `NULL`, pasando por cada nodo una vez. En Rust: `let mut p = &cab; while let Some(nodo) = p { …; p = &nodo.sig; }`. Mover el auxiliar no cambia la lista.
- $\texttt{cab = insertarInicio(cab, 5);}$ — **La nueva cabeza.** Insertar al inicio, eliminar el primero o invertir cambian el primer nodo, así que la función regresa la nueva cabeza y quien llama la guarda: `cab = f(cab, …)`. Insertar al inicio no recorre nada: el nodo nuevo apunta a la cabeza actual (`crearNodo(x, cab)`).

## Pilas y colas

- $\texttt{push(x)},\ \texttt{pop()}$ — **Pila (LIFO): push y pop.** Una pila guarda datos uno sobre otro: `push` mete un dato en la cima y `pop` saca el de la cima, así que el último que entra es el primero que sale (LIFO). Con arreglo, `tope` es el índice de la cima (-1 si está vacía); con lista enlazada, la pila es un apuntador al nodo de la cima.
- $\texttt{encolar(x)},\ \texttt{desencolar()}$ — **Cola (FIFO): encolar y desencolar.** Una cola funciona como una fila: `encolar` mete el dato al final y `desencolar` saca el del frente, así que el primero que entra es el primero que sale (FIFO). Con arreglo se llevan dos índices, `frente` y `fin`; con lista enlazada, la cola es un apuntador al nodo del frente.
- $\texttt{fin = (fin + 1) \% 4;}$ — **Cola circular.** Un arreglo cuyas casillas se reusan: `frente` y `fin` avanzan con `(i + 1) % CAP`, así que después de la última casilla sigue la 0. Un contador `n` dice cuántos datos hay (la cola está vacía con `n == 0`).
- $\texttt{3}\to\texttt{1}\to\texttt{NULL}$ — **Pila o cola escrita con flechas.** La lista enlazada de una pila se escribe desde la cima y la de una cola desde el frente; cada flecha es un enlace y `NULL` es el final. En un caso de prueba, la flecha separa los argumentos de lo que debe regresar la función.

## Aplicaciones de pilas y colas

- $(\,[\,]\,)$ — **Símbolos balanceados.** Cada apertura tiene su cierre del mismo tipo y los pares no se cruzan: `([])` está balanceada, `([)]` no. Se revisa con una pila: las aperturas entran y cada cierre debe corresponder con la cima, que sale.
- $\texttt{3 4 - 2 *}$ — **Notación posfija.** El operador va después de sus dos operandos y no hacen falta paréntesis: `3 4 - 2 *` es (3 - 4) * 2. Se evalúa con una pila de números y se obtiene de la notación usual (infija) con una pila de operadores.
- $\text{quantum}$ — **Planificación por turnos (round robin).** Los procesos esperan en una cola; el del frente corre a lo más el quantum y, si le falta, vuelve al final. Así ninguno espera demasiado aunque otro sea muy largo.

## Recursión en listas

- $\texttt{f(cab->sig)}$ — **Recursión sobre una lista.** Una lista es vacía (`NULL`) o un nodo seguido de otra lista, `cab->sig`. La función resuelve la lista vacía sin llamarse (caso base) y, si no, combina el primer dato con lo que devuelve la llamada con el resto, que es una lista más corta.
- $\texttt{if (cab == NULL) return 0;}$ — **Caso base de una recursión.** El caso que se resuelve sin llamarse a sí misma; en una lista suele ser la lista vacía (a veces, la de un solo nodo). Cada llamada debe acercarse a él: llamar con `cab` en lugar de `cab->sig` nunca termina.
- $\text{al bajar}\ /\ \text{al regresar}$ — **Antes y después de la llamada.** Lo que la función hace antes de llamarse ocurre mientras las llamadas bajan (del primer nodo al último); lo que hace después, mientras regresan (del último al primero). Por eso imprimir después de la llamada recursiva imprime la lista al revés.
- $\texttt{cab->sig = f(cab->sig);}$ — **Enganchar lo que regresa la llamada.** Una función recursiva que cambia la lista (eliminar, insertar, quitar el último) regresa la nueva cabeza del resto; cada nodo que se queda la guarda en su `sig`, y main guarda la cabeza nueva: `cab = f(cab)`.
- $\texttt{3}\to\texttt{1}\to\texttt{NULL}$ — **Lista escrita con flechas.** La lista se escribe desde la cabeza; cada flecha es un enlace y `NULL` es el final (la lista vacía es solo `NULL`). En un caso de prueba, la flecha separa los argumentos de lo que debe regresar la función.

## Divide y vencerás y vuelta atrás

- $\tfrac{n}{2}$ — **Divide y vencerás.** Se parte el problema en partes más pequeñas del mismo tipo (casi siempre dos mitades del arreglo, `lo..mid` y `mid+1..hi`), se resuelve cada una con una llamada recursiva y se combinan los resultados. Un tramo de un elemento o vacío es el caso base.
- $\texttt{mid = (lo + hi) / 2}$ — **Búsqueda binaria.** En un arreglo ordenado se mira el elemento de en medio y se sigue solo en la mitad donde puede estar el valor; cada paso descarta la mitad, así que bastan unos log₂ n pasos. Si el tramo se vacía (`lo > hi`), el valor no está.
- $\text{mergesort}$ — **Mergesort (ordenamiento por mezcla).** Ordena cada mitad del arreglo con una llamada recursiva y después mezcla las dos mitades ordenadas, tomando siempre el menor de los primeros de cada una. Tarda n log n en todos los casos y usa un arreglo auxiliar.
- $\text{pivote}$ — **Quicksort y el pivote.** Elige un pivote (aquí, el último del tramo), pasa a su izquierda los menores y lo deja en su lugar definitivo (partición); después ordena cada lado con una llamada recursiva. Tarda n log n en promedio, pero n² si los pivotes quedan siempre en un extremo.
- $\text{vuelta atrás}$ — **Vuelta atrás (backtracking).** Se construye la solución una decisión a la vez: se prueba una opción, se sigue con la siguiente decisión y, al regresar, se deshace para probar la otra. Así se recorren todas las combinaciones (subconjuntos, permutaciones) en un orden fijo.
- $f(\ldots)\to r$ — **Caso de prueba.** Cada caso de prueba da los argumentos con que se llama a la función y, después de la flecha, el resultado que debe regresar. La solución debe pasar todos, incluidos los tramos vacíos o de un elemento.
- $\text{poda}$ — **Poda.** Cortar una rama de la vuelta atrás en cuanto se sabe que no puede llevar a una solución (la suma ya se pasó, ya no quedan elementos suficientes): ahorra todas las llamadas que habría hecho esa rama.

## Árboles binarios

- $\texttt{f(izq)}$ — **Árbol binario y sus dos llamadas.** Un árbol es vacío (`NULL`) o un nodo con un dato y dos subárboles, `izq` y `der`. Una función recursiva resuelve el árbol vacío sin llamarse y, si no, se llama con cada subárbol y combina los dos resultados con el dato del nodo.
- $\text{preorden}$ — **Preorden, inorden y posorden.** Los tres recorridos visitan los dos subárboles (primero el izquierdo); cambia cuándo se visita la raíz: antes de los dos (preorden), entre ellos (inorden) o después de los dos (posorden).
- $f(\ldots)\to r$ — **Caso de prueba con árboles.** Los argumentos con que se llama a la función y, después de la flecha, lo que debe regresar. Un árbol se escribe en una línea: la raíz y, entre paréntesis, sus subárboles izquierdo y derecho; una hoja es solo su dato, `-` es un subárbol vacío y el árbol vacío es `NULL`. `5(3, 8(7, -))` es la raíz 5 con la hoja 3 a la izquierda y el 8, que solo tiene el hijo izquierdo 7.
- $\text{altura}$ — **Altura, hoja y nivel.** Una hoja es un nodo sin hijos. La altura cuenta los nodos del camino más largo de la raíz a una hoja (el árbol vacío tiene altura 0). El nivel de un nodo es a cuántos pasos está de la raíz, que está en el nivel 1.

## Árboles binarios de búsqueda

- $\texttt{izq<der}$ — **Árbol binario de búsqueda.** En cada nodo, los datos del subárbol izquierdo son menores que el del nodo y los del derecho, mayores (o iguales). Por eso el inorden sale ordenado, y buscar, insertar o eliminar bajan por un solo lado: a lo más tantos pasos como la altura.
- $f(\ldots)\to r$ — **Caso de prueba con árboles de búsqueda.** Los argumentos y, después de la flecha, lo que debe regresar la función. El árbol de cada prueba se arma insertando sus datos en orden y se escribe en una línea, como `5(3, 8(7, -))`: la raíz, y entre paréntesis sus subárboles izquierdo y derecho (`-` es un subárbol vacío y `NULL`, el árbol vacío).
- $\text{sucesor}$ — **Sucesor (al eliminar).** El sucesor de un nodo es el mínimo de su subárbol derecho: el siguiente dato en orden. Para eliminar un nodo con dos hijos se copia el dato del sucesor y se elimina el sucesor, que tiene a lo más un hijo.

## Archivos de texto

- $\texttt{"r" "w" "a"}$ — **Modo de apertura de un archivo.** Con "r" el archivo se lee desde el principio (y debe existir). Con "w" se escribe: el archivo queda vacío en cuanto se abre, y si no existe se crea. Con "a" también se escribe, pero se conserva lo que tenía y lo nuevo va al final.
- $\text{búfer}$ — **Búfer de un archivo.** Memoria donde se junta lo que se escribe en un archivo abierto. Llega al disco al cerrar el archivo (o cuando el búfer se llena): quien lee el archivo antes de cerrarlo no ve lo que se escribió.
- $\text{fin de archivo}$ — **Fin del archivo.** Cuando ya se leyeron todos los renglones, la siguiente lectura no encuentra nada. Un ciclo que lee hasta el final se detiene ahí; leer de más es un error.
- $f(\ldots)~\text{con}~\texttt{datos.txt}\to r$ — **Caso de prueba con archivos.** La llamada, con los archivos que existen al empezar (cada renglón separado por una diagonal, `3 / 5 / 8`), y después de la flecha lo que debe regresar la función y cómo debe quedar cada archivo que escribe (`salida.txt: 5 / 8`; `(vacío)` si no tiene nada).

## Archivos binarios

- $\texttt{"rb" "wb" "ab" "r+b"}$ — **Archivo binario.** Guarda cada estructura byte por byte, tal como está en la memoria, en lugar de escribir sus números como texto. Los modos llevan una b; "r+b" abre para leer y modificar sin borrar lo que tiene. Solo C y C++ lo hacen así.
- $\texttt{sizeof}$ — **Tamaño en bytes.** sizeof da cuántos bytes ocupa un tipo o una estructura. Con campos int de 4 bytes y sin relleno, una estructura mide 4 bytes por campo. El registro k de un archivo binario empieza en el byte k * sizeof.
- $\texttt{fseek, ftell}$ — **Posición en un archivo.** fseek mueve la posición de lectura y escritura: SEEK_SET cuenta desde el principio, SEEK_CUR desde la posición actual y SEEK_END desde el final. ftell da la posición en bytes. En C++ son seekg / seekp y tellg / tellp.

## Clases y objetos

- $\texttt{new Cuenta(1, 50)}$ — **Constructor.** Método especial con el nombre de la clase que se ejecuta al crear un objeto y da valor inicial a sus atributos. Se crea con Cuenta a(1, 50); en C++, new Cuenta(1, 50) en Java, Cuenta(1, 50) en Python (el constructor es __init__) y Cuenta::new(1, 50) en Rust.
- $\texttt{this, self}$ — **El objeto del método.** Dentro de un método, this (C++ y Java) o self (Python y Rust) es el objeto con que se llamó. Si un parámetro se llama igual que un atributo, el nombre solo es el parámetro y el atributo se escribe this.saldo (this->saldo en C++); en Python y Rust siempre se escribe self.saldo.
- $\texttt{r} \to \texttt{a}$ — **Referencia al mismo objeto.** r no es otro objeto: se refiere al mismo que a, y lo que se hace con r le pasa a a. En Java y Python r = a hace eso; en C++ se escribe Cuenta &r = a; (Cuenta r = a; copiaría) y en Rust, &mut a. Solo el constructor crea un objeto nuevo.
- $\texttt{null, nullptr, None}$ — **Variable sin objeto.** Una variable de un objeto que no se refiere a ninguno: null en Java, nullptr en C++ (con un apuntador) y None en Python. Llamar un método con ella detiene el programa (NullPointerException, AttributeError). Rust no tiene null: usa Option.

## Encapsulamiento

- $\texttt{private}$ — **Atributo privado.** Atributo que solo usan el constructor y los métodos de su clase: fuera de ella, a.saldo no compila. Se escribe private en C++ y Java; en Python, self.__saldo (solo cambia el nombre, a _Cuenta__saldo); en Rust, la estructura va en un mod y el campo no lleva pub.
- $\texttt{getSaldo(), setSaldo(x)}$ — **Getter y setter.** Métodos para leer (getter) y cambiar (setter) un atributo privado. El setter puede validar el valor: si no es válido, no lo guarda y el atributo se queda como estaba. En Python también se usa @property.
- $\texttt{a = Cuenta(50); a.getSaldo()} \to \texttt{50}$ — **Prueba de una clase.** Al escribir una clase, cada prueba es una serie de pasos: crear objetos con el constructor y llamar a sus métodos. Después de la flecha va lo que regresan, en orden, las llamadas que se revisan (las de los getters y las de los métodos que regresan un resultado).

## Herencia

- $\texttt{class Ahorro : public Cuenta}$ — **Clase hija (herencia).** Una clase que hereda de otra (la base o clase padre) tiene sus atributos y sus métodos y agrega los suyos. Se escribe class Ahorro : public Cuenta en C++, class Ahorro extends Cuenta en Java y class Ahorro(Cuenta) en Python. Rust no tiene herencia (usa composición y traits); C, tampoco.
- $\texttt{super(saldo)}$ — **Llamada a la base (super).** El constructor de la hija primero llama al de la base: : Cuenta(saldo) en C++, super(saldo); en Java (primera instrucción) y super().__init__(saldo) en Python. Dentro de un método, Cuenta::retira(m) en C++, super.retira(m) en Java y super().retira(m) en Python usan la versión de la base.
- $\texttt{protected}$ — **Atributo protegido.** Atributo que usan su clase y las clases hijas, pero no main: protected en C++ y Java; en Python, por costumbre, un guion bajo (self._saldo). Uno privado solo lo usa su propia clase: ni las hijas.
- $\texttt{@Override}$ — **Redefinir un método y enlace dinámico.** La hija vuelve a definir (redefine o sobrescribe) un método de la base: para sus objetos se usa su versión. El método se busca en la clase del objeto, aunque la llamada esté escrita en la base (enlace dinámico). En C++ el método de la base debe ser virtual (en la hija se marca override); en Java se marca @Override; en Python basta con definirlo.

## Polimorfismo

- $\texttt{Cuenta *cs[] = \{\&a, \&b\};}$ — **Polimorfismo.** Una variable, un parámetro o un elemento de un arreglo del tipo de la base puede referirse a un objeto de una hija; al llamar un método con ella se usa la versión de la clase del objeto. En C++ se escribe con apuntadores o referencias (Cuenta *p = &b; Cuenta &x); en Java (Cuenta p = b;) y Python (p = b) toda variable de un objeto ya es una referencia.
- $\texttt{virtual}$ — **Método virtual (C++).** En C++ solo un método declarado virtual en la base se busca en la clase del objeto (enlace dinámico) al llamarlo con un apuntador o una referencia. Sin virtual se usa la versión de la clase de la variable, aunque el objeto sea de una hija; la de la hija solo la oculta. En Java y Python todos los métodos se comportan como virtuales.
- $\texttt{void f(Cuenta x)}$ — **Copia rebanada (C++).** En C++, un objeto de una hija que se pasa por valor a un parámetro de la base (o se asigna a una variable de la base) se copia solo con los atributos de la base: la copia es un objeto de la base, usa sus métodos y sus cambios no le llegan al original. Con Cuenta &x (o un apuntador) no hay copia. En Java y Python no pasa: los objetos se pasan por referencia.
- $\texttt{Cuenta p = b; p.retira(30)} \to \texttt{1}$ — **Prueba con una variable de la base.** Al escribir una clase hija, las pruebas crean objetos de la hija (y a veces de la base) y los usan también con una variable del tipo de la base: Cuenta *p = &b; y p->retira(30) en C++, Cuenta p = b; en Java, p = b en Python. Con ella cada llamada debe usar la versión de la hija. Después de la flecha va lo que regresan, en orden, las llamadas que se revisan.

## Clases abstractas e interfaces

- $\texttt{virtual int pago() = 0;}$ — **Método y clase abstractos.** Un método abstracto solo tiene la firma, sin cuerpo: cada hija lo implementa. C++: virtual int pago() = 0; (virtual puro); Java: abstract int pago(); en una abstract class; Python: @abstractmethod (del módulo abc) en una clase que hereda de ABC. Una clase con un método abstracto sin implementar (propio o heredado) es abstracta: puede tener atributos, constructor y métodos normales, pero no se pueden crear objetos de ella.
- $\texttt{interface Figura}$ — **Interfaz.** Dice qué métodos tiene una clase, sin decir cómo se calculan: interface Figura { int area(); } en Java (class Cuadrado implements Figura), una clase con solo métodos virtuales puros en C++, una clase ABC con solo métodos abstractos en Python. No se crean objetos de ella, pero sí variables, parámetros y arreglos de su tipo, que se refieren a objetos de las clases que la implementan.
- $\texttt{impl Figura for Cuadrado}$ — **Trait (Rust).** La interfaz de Rust: trait Figura { fn area(&self) -> i32; } y cada estructura la implementa con impl Figura for Cuadrado, que debe definir todos sus métodos. &dyn Figura es una referencia a cualquier estructura que lo implementa. Rust no tiene clases abstractas: un trait no tiene atributos ni constructor.

## Excepciones

- $\texttt{throw / try / catch}$ — **Excepción (lanzar y atrapar).** Una función que no puede hacer lo que se le pide lanza una excepción: throw SaldoInsuficiente(); en C++, throw new SaldoInsuficiente(); en Java, raise SaldoInsuficiente() en Python. La función deja de ejecutarse (no llega a su return) y la excepción sigue hacia quien la llamó hasta que un try / catch (except en Python) la atrapa; si nadie la atrapa, el programa se detiene con un error.
- $\texttt{catch (ErrorBanco e)}$ — **Bloque catch.** Atrapa las excepciones de su clase y de todas sus hijas: catch (const ErrorBanco &e) en C++, catch (ErrorBanco e) en Java, except ErrorBanco as e en Python. De los catch de un try se usa el primero que coincide, así que el de la hija va antes que el de la base (en Java, al revés no compila). catch (const exception &e), catch (Exception e) y except Exception atrapan cualquier excepción; e.what(), e.getMessage() y str(e) dan su mensaje.
- $\texttt{finally}$ — **Bloque finally y volver a lanzar.** El bloque finally (Java, Python) se ejecuta siempre al salir del try: sin excepción, con una que se atrapó y con una que sigue hacia afuera; C++ no lo tiene y se escribe con catch (...) { ...; throw; }. Dentro de un catch, throw; (C++), throw e; (Java) o raise (Python) vuelve a lanzar la misma excepción para que la atrape quien llamó a la función.

## Genéricos y plantillas

- $\texttt{template <typename T>}$ — **Función genérica (plantilla).** Una función que se escribe una sola vez con un parámetro de tipo T y sirve para varios tipos: template <typename T> T mayor(T a, T b) en C++, static <T extends Comparable<T>> T mayor(T a, T b) en Java (los valores se comparan con compareTo) y fn mayor<T: PartialOrd + Copy>(a: T, b: T) -> T en Rust. Python no escribe tipos: cualquier función sirve para todos. C no tiene funciones genéricas.
- $\texttt{mayor(2.5, 7.25)} \to T = \texttt{double}$ — **Tipo que toma T.** En cada llamada, T toma el tipo de los argumentos: mayor(3, 8) usa int, mayor(2.5, 7.25) double y mayor('q', 'd') char. Todos los argumentos de tipo T deben ser del mismo tipo: mayor(3, 2.5) no compila en C++, Java ni Rust. Una expresión tiene su propio tipo: c + 1 es int, 4.0 es double y n / 2 es int.
- $\texttt{mayor<int>, mayor<double>}$ — **Instanciación (versiones de una plantilla).** C++ genera al compilar una versión de la función genérica para cada tipo con que se usa (mayor<int>, mayor<double>), no una por cada llamada; Rust hace lo mismo (monomorfización). Java genera una sola (borrado de tipos: los int viajan como objetos Integer) y Python también tiene una sola función.

## Colecciones: listas

- $\texttt{vector<int>, ArrayList<Integer>}$ — **Lista (colección que crece).** Una lista guarda valores en orden y crece o se encoge mientras el programa corre: vector<int> en C++, ArrayList<Integer> en Java (el tipo entre < > debe ser una clase), una lista de Python ([3, 8]) y Vec<i32> en Rust. Son clases genéricas de la biblioteca. Agregar al final: push_back, add, append, push; el tamaño: size(), len(v), v.len(). C no tiene listas: se usa un arreglo con realloc o una lista enlazada.
- $\texttt{v.insert(v.begin() + i, x)}$ — **Insertar y quitar por posición.** Al insertar en la posición i (insert, add(i, x)), el que estaba en i y los de después se recorren un lugar a la derecha; al quitar el de la posición i (erase, remove(i), del v[i]), los de después se recorren a la izquierda. Por eso, al quitar dentro de un ciclo con índices, i solo avanza si no se quitó nada. En Java, remove(i) con un int quita la posición; remove(Integer.valueOf(x)) quita el valor.
- $\texttt{v.at(v.size())}$ — **Posición fuera de rango.** Las posiciones de una lista van de 0 a tamaño - 1. Usar otra detiene el programa: v.at(i) lanza out_of_range en C++ (v[i] no lo revisa y el resultado no está definido), Java lanza IndexOutOfBoundsException, Python IndexError y Rust entra en pánico (index out of bounds). El error típico es i <= v.size() en vez de i < v.size().

## Colecciones: mapas y conjuntos

- $\texttt{map<int, int>, TreeMap}$ — **Mapa (diccionario).** Un mapa guarda parejas clave → valor, y cada clave aparece una sola vez: map<int, int> en C++, TreeMap<Integer, Integer> en Java, un diccionario de Python ({3: 40}) y BTreeMap<i32, i32> en Rust. m[k] = x (put, insert) guarda el valor de la clave k; si ya estaba, lo reemplaza. Para contar: m[x]++ (en Java, put(x, getOrDefault(x, 0) + 1)). C no tiene mapas: se programa una tabla hash o un árbol.
- $\texttt{set<int>, TreeSet}$ — **Conjunto (colección sin repetidos).** Un conjunto guarda valores sin repetir: set<int> en C++, TreeSet<Integer> en Java, set de Python y BTreeSet<i32> en Rust. Agregar un valor que ya está no cambia nada, y su tamaño cuenta los valores distintos. Preguntar si un valor está (count, contains, in) es lo que mejor sabe hacer.
- $\texttt{for (auto [k, v] : m)}$ — **Orden de un mapa o conjunto.** map, set, TreeMap, TreeSet, BTreeMap y BTreeSet están ordenados: se recorren de la clave menor a la mayor, sin importar en qué orden se agregaron. unordered_map, HashMap, HashSet y el set de Python no tienen un orden que se pueda predecir, y un dict de Python se recorre en el orden en que se agregaron las claves (con sorted, de menor a mayor).
- $\texttt{m.at(k)}$ — **Clave que no está.** Leer el valor de una clave que no está detiene el programa: m.at(k) lanza out_of_range en C++ (m[k] no se detiene: agrega la clave con 0), m.get(k) regresa null en Java y al usarlo como int lanza NullPointerException, Python lanza KeyError y Rust entra en pánico. Antes de leer se pregunta si está: m.count(k) > 0, containsKey, k in m, contains_key.

## Patrones de diseño

- $\texttt{desc->aplica(p)}$ — **Patrón estrategia.** Una clase guarda en un atributo una referencia a un objeto de una interfaz y le pasa una parte de su trabajo: Caja tiene Descuento *desc y cobra(p) regresa desc->aplica(p). Cada llamada usa la versión de la clase del objeto al que se refiere el atributo, y cambia(otro) le da otra estrategia mientras el programa corre, sin tocar Caja. El atributo debe ser de la interfaz, no de una clase concreta.
- $\texttt{return new Monto(x);}$ — **Patrón fábrica.** Una función decide, con un código o un dato, de qué clase es el objeto que crea, y lo regresa como la interfaz: Descuento *crea(int tipo, int x) hace return new Porcentaje(x) o return new Monto(x). Quien la llama guarda el resultado en una variable de la interfaz y no nombra las clases concretas. En C++ lo creado con new se borra con delete (y la interfaz necesita un destructor virtual); en Rust regresa un Box<dyn Descuento>.
- $\texttt{x.aplica(p)}$ — **Duck typing (tipado de pato).** Python no declara tipos: a un parámetro o atributo le sirve cualquier objeto que tenga el método que se llama («si camina como pato y hace cuac, es un pato»). Por eso los errores de tipos de C++, Java y Rust (darle a Caja un objeto de una clase que no implementa Descuento) no existen en Python: el programa corre mientras el método exista.

## Patrón observador

- $\texttt{o->actualiza(t)}$ — **Patrón observador.** Un objeto, el sujeto, guarda una lista de referencias a objetos de una interfaz, sus observadores. suscribe(o) agrega uno al final de la lista; cuando el sujeto cambia, recorre la lista y le avisa a cada uno llamando a su método (actualiza(t)), en el orden en que se suscribieron. El sujeto no sabe de qué clase es cada observador, solo que implementa la interfaz: se pueden agregar clases nuevas de observadores sin tocarlo.
- $\texttt{vector<Observador *> obs;}$ — **Lista de referencias a objetos.** Una lista que guarda referencias a objetos, no copias: vector<Observador *> en C++ (con push_back(&o)), ArrayList<Observador> en Java, una lista de Python y Vec<&'a dyn Observador> en Rust (las referencias deben vivir lo mismo que el sujeto, 'a). Un mismo objeto puede estar en la lista de varios sujetos, o dos veces en la misma; lo que cambie el objeto se ve desde todas.
- $\texttt{o.actualiza(t)}$ — **Duck typing en el observador.** Python no declara tipos: a la lista de observadores le sirve cualquier objeto que tenga el método que se llama. Por eso los errores de tipos de C++, Java y Rust (una lista de una clase concreta, o suscribir un objeto de una clase que no implementa la interfaz) no existen en Python: el programa corre mientras el método exista.

## Complejidad de algoritmos

- $O(n^2)$ — **Notación O grande.** Dice cómo crece el número de operaciones $T(n)$ de un algoritmo cuando los datos son muchos: se queda el término que más crece y se quita su constante. $3n + 5$ es $O(n)$, $\frac{n(n-1)}{2}$ es $O(n^2)$ y un número fijo es $O(1)$. De menor a mayor: $O(1) < O(\log n) < O(\sqrt{n}) < O(n) < O(n \log n) < O(n^2) < O(n^3) < O(2^n)$.
  - Ejemplo: Dos ciclos de $n$ vueltas, uno dentro del otro: $O(n^2)$; uno después del otro: $n + n = 2n$, que es $O(n)$.
- $T(n)$ — **Número de operaciones.** Cuántas operaciones hace un algoritmo con $n$ datos (aquí, cuántas veces se ejecuta cont++). No depende de la computadora, así que sirve para comparar algoritmos.
  - Ejemplo: for (int i = 0; i < n; i++) cont++; hace $T(n) = n$ operaciones.
- $\log_2 n$ — **Logaritmo base 2.** El exponente al que hay que elevar 2 para obtener $n$: cuántas veces se puede partir $n$ a la mitad (o duplicar 1) antes de llegar a $n$. Un ciclo que duplica o divide entre 2 su contador da unas $\log_2 n$ vueltas. En notación O grande la base no importa: se escribe $O(\log n)$.
  - Ejemplo: $\log_2 1024 = 10$ y $\log_2 1\,048\,576 = 20$: con mil veces más datos, solo el doble de vueltas.
- $\binom{n}{3}$ — **Combinaciones.** Las formas de elegir 3 valores distintos de entre $n$, sin importar el orden: $\binom{n}{3} = \frac{n(n-1)(n-2)}{6}$. Es lo que cuentan tres ciclos con $i > j > k$.
  - Ejemplo: $\binom{5}{3} = \frac{5 \cdot 4 \cdot 3}{6} = 10$.
- $a \approx b$ — **Aproximadamente igual.** $a$ vale más o menos $b$. En complejidad se usa para el número de vueltas cuando no es exacto: un ciclo que duplica su contador da $\approx \log_2 n$ vueltas.
  - Ejemplo: $\sqrt{2} \approx 1.4$.

## Tablas hash

- $h(k) = k \bmod m$ — **Función hash.** Convierte la clave $k$ en el número de una casilla: aquí, el residuo de dividir $k$ entre el número de casillas $m$, que va de $0$ a $m - 1$. En los programas se escribe k % m. Dos claves con el mismo residuo chocan (colisión).
  - Ejemplo: Con $m = 7$: $h(23) = 23 \bmod 7 = 2$ y $h(9) = 9 \bmod 7 = 2$: 23 y 9 chocan en la casilla 2.
- $\alpha = \frac{n}{m}$ — **Factor de carga.** Claves entre casillas: qué tan llena está la tabla. Con encadenamiento es el largo promedio de las listas (puede pasar de 1); con direccionamiento abierto nunca pasa de 1, y cuando se acerca las búsquedas se vuelven lentas. Por eso la tabla se agranda (rehash) cuando $\alpha$ pasa de un límite, como 0.75.
  - Ejemplo: 12 claves en 16 casillas: $\alpha = \frac{12}{16} = 0.75$.
- $h_2(k) = 1 + (k \bmod (m - 1))$ — **Segunda función hash (doble hash).** En doble hash da el paso $p$ con el que se avanza cuando la casilla está ocupada: se prueban $h(k)$, $h(k) + p$, $h(k) + 2p$, …, módulo $m$. Nunca vale 0 (por el $1 +$), y como depende de la clave, dos claves que chocan siguen caminos distintos.
  - Ejemplo: Con $m = 11$: $h_2(38) = 1 + (38 \bmod 10) = 9$; si la casilla 5 está ocupada, se prueba la $5 + 9 = 14 \bmod 11 = 3$.

## Montículos y colas de prioridad

- $t\left[\left\lfloor \tfrac{i - 1}{2} \right\rfloor\right] \le t[i]$ — **Montículo de mínimos y de máximos.** Un árbol binario completo guardado en un arreglo, nivel por nivel, en el que cada clave es menor o igual que sus hijos (de mínimos) o mayor o igual (de máximos). La raíz, $t[0]$, es la menor (o la mayor): por eso sirve como cola de prioridad. No está ordenado: entre hermanos, o entre niveles distintos que no son padre e hijo, puede haber cualquier orden.
  - Ejemplo: El arreglo 3, 8, 5, 12, 9, 7 es un montículo de mínimos: $3 \le 8$, $3 \le 5$, $8 \le 12$, $8 \le 9$ y $5 \le 7$.
- $\left\lfloor \frac{i - 1}{2} \right\rfloor$ — **Padre de una posición (piso).** $\lfloor x \rfloor$ (el piso de $x$) es el entero más grande que no pasa de $x$. En un montículo guardado desde la posición 0, el padre de la posición $i$ está en $\left\lfloor \frac{i - 1}{2} \right\rfloor$, que en los programas es la división entera (i - 1) / 2; los hijos de $i$, en $2i + 1$ y $2i + 2$.
  - Ejemplo: El padre de la posición 8 está en $\left\lfloor \frac{7}{2} \right\rfloor = 3$; los hijos de la 3, en la 7 y la 8.
- $\lfloor \log_2 n \rfloor + 1$ — **Niveles de un montículo.** Un montículo con $n$ claves tiene $\lfloor \log_2 n \rfloor + 1$ niveles, porque el nivel $d$ tiene $2^d$ claves. Insertar (subir) y sacar la raíz (bajar) hacen a lo más un intercambio por nivel: cuestan $O(\log n)$.
  - Ejemplo: Con 100 claves: $\lfloor \log_2 100 \rfloor + 1 = 6 + 1 = 7$ niveles; insertar hace a lo más 6 intercambios.

## Grafos

- $\deg(v)$ — **Grado de un vértice.** En un grafo sin dirección, el grado de $v$ es cuántas aristas lo tocan, es decir, cuántos vecinos tiene. En un grafo dirigido se separan el grado de salida (las flechas que salen de $v$: los 1 de su fila en la matriz) y el de entrada (las que llegan: los 1 de su columna).
  - Ejemplo: Con las aristas 0–1, 0–2 y 1–2, $\deg(0) = 2$. Con las flechas 0→1 y 2→1, el vértice 1 tiene grado de entrada 2 y de salida 0.
- $\sum \deg(v) = 2m$ — **Suma de los grados.** Cada arista suma 1 al grado de cada uno de sus dos extremos, así que la suma de los grados de todos los vértices es el doble del número de aristas $m$ (el lema del apretón de manos). Por eso una matriz de adyacencia sin dirección tiene $2m$ unos.
  - Ejemplo: Un triángulo tiene 3 aristas y cada vértice grado 2: $\sum \deg(v) = 2 + 2 + 2 = 6 = 2 \cdot 3$.
- $n \times n$ — **Matriz de adyacencia.** La matriz de adyacencia de un grafo con $n$ vértices tiene $n \times n$ casillas: la de la fila $i$ y la columna $j$ vale 1 si hay arista (o flecha) de $i$ a $j$. Ocupa $O(n^2)$ aunque haya pocas aristas; las listas de adyacencia guardan solo los vecinos y ocupan $O(n + m)$.
  - Ejemplo: Con 7 vértices la matriz tiene $7 \times 7 = 49$ casillas; si hay 8 aristas sin dirección, las listas guardan 16 vecinos.
- $i \to k \to j$ — **Camino de dos flechas.** Un camino de $i$ a $j$ que pasa por un vértice intermedio $k$. Hay uno por cada $k$ con $A_{ik} = 1$ y $A_{kj} = 1$, así que su número es la casilla $(A^2)_{ij}$ del cuadrado de la matriz de adyacencia.
  - Ejemplo: Con las flechas 0→1, 0→2, 1→3 y 2→3 hay dos caminos $0 \to k \to 3$ (por 1 y por 2): $(A^2)_{03} = 2$.

## Ordenamientos avanzados

- $\lceil \log_2 n \rceil$ — **Niveles de mergesort.** El techo $\lceil x \rceil$ es el menor entero mayor o igual que $x$. Mergesort parte el arreglo a la mitad hasta llegar a tramos de un elemento: lo hace $\lceil \log_2 n \rceil$ veces, así que hay $\lceil \log_2 n \rceil$ niveles de mezclas (y pasadas, de abajo hacia arriba).
  - Ejemplo: Con $n = 7$: $\log_2 7 \approx 2.8$, así que $\lceil \log_2 7 \rceil = 3$ pasadas, con $w = 1, 2, 4$.
- $O(n \log n)$ — **Ordenar comparando.** Mergesort hace $O(n \log n)$ comparaciones en todos los casos: $\log_2 n$ niveles, y en cada uno las mezclas juntan los $n$ elementos. Quicksort también, en promedio. Ningún ordenamiento que solo compare puede ser más rápido en el peor caso; el conteo y radix sort lo logran porque no comparan.
  - Ejemplo: Con $n = 1024 = 2^{10}$, mergesort hace a lo más $1024 \cdot 10 - 1024 + 1 = 9217$ comparaciones.
- $\frac{n(n - 1)}{2}$ — **Peor caso de quicksort.** Si el pivote es siempre el mayor (o el menor) del tramo, cada partición solo lo quita a él: hay $n - 1$ particiones y $(n - 1) + (n - 2) + \dots + 1 = \frac{n(n - 1)}{2}$ comparaciones, $O(n^2)$. Pasa con el último elemento como pivote y un arreglo ya ordenado; el pivote del centro o uno al azar lo evitan.
  - Ejemplo: Un arreglo ordenado de 10 números: $\frac{10 \cdot 9}{2} = 45$ comparaciones.

## Lectura en claves

- $\sharp \quad \flat$ — **Sostenido y bemol (alteraciones).** El sostenido sube la nota un semitono y el bemol la baja un semitono; el doble sostenido y el doble bemol, dos. El becuadro anula la alteración. Escrita junto a una nota, la alteración vale hasta la barra de compás.
  - Ejemplo: Fa♯ está un semitono arriba de Fa; Si♭, uno abajo de Si.
- $\text{Do Re Mi Fa Sol La Si} = \text{C D E F G A B}$ — **Nombres de las notas.** Las siete notas tienen nombre silábico (Do, Re, Mi, Fa, Sol, La, Si) y nombre con letra (C, D, E, F, G, A, B; en alemán, B es Si♭ y H es Si). En Math Lab se elige cuál mostrar con el botón «Do / C».
- $\text{Do}4$ — **Índice acústico (octava).** El número tras el nombre indica la octava (índice científico): el do central del piano es Do4 (C4) y cada octava empieza en Do. El La4 vibra a 440 Hz.
  - Ejemplo: Si3 y Do4 están a un semitono: la octava cambia de Si a Do.
- $\text{clave de sol, de fa, de do}$ — **Claves.** La clave fija el nombre de una línea del pentagrama: la de sol en 2.ª línea indica que esa línea es Sol4; la de fa en 4.ª línea, Fa3; la de do (en 1.ª, 2.ª, 3.ª o 4.ª línea), Do4. Las demás notas se cuentan desde ahí por líneas y espacios.
- $\text{línea adicional}$ — **Líneas adicionales.** Líneas cortas arriba o abajo del pentagrama para escribir notas fuera de sus cinco líneas; se cuentan igual que las líneas del pentagrama.

## Figuras, compases y ritmo

- $\text{redonda} = 2\ \text{blancas} = 4\ \text{negras}$ — **Figuras y su valor.** Redonda, blanca, negra, corchea, semicorchea y fusa: cada una dura la mitad de la anterior. El puntillo aumenta la mitad de su valor (negra con puntillo = negra + corchea).
- $\tfrac{3}{4}\ \ \tfrac{6}{8}$ — **Compás (cifra indicadora).** El numerador dice cuántas unidades hay en cada compás y el denominador cuál es la unidad (4 = negra, 8 = corchea). En los compases simples cada tiempo se divide en dos; en los compuestos (numerador 6, 9 o 12), en tres, y el tiempo es una figura con puntillo.
  - Ejemplo: 6/8 es binario compuesto: 2 tiempos de negra con puntillo.
- $\text{tresillo}$ — **Tresillo.** Tres figuras iguales en el tiempo de dos de la misma clase (tres corcheas en el tiempo de una negra).

## Intervalos

- $\text{3M, 3m, 5J, 4A, 5d}$ — **Intervalo: número y especie.** El número cuenta las notas de nombre entre las dos (ambas incluidas): de Do a Mi, 3.ª. La especie se fija por los semitonos: mayor (M), menor (m), justa (J; solo 1.ª, 4.ª, 5.ª y 8.ª), aumentada (A) y disminuida (d).
  - Ejemplo: Do–Mi: 3.ª mayor (4 semitonos); Do–Mi♭: 3.ª menor (3).
- $\text{semitono}$ — **Semitono y tono.** El semitono es la distancia más pequeña entre dos teclas vecinas del piano (Mi–Fa, Si–Do, Do–Do♯); un tono son dos semitonos.
- $3\text{M} \leftrightarrow 6\text{m}$ — **Inversión de un intervalo.** Se obtiene subiendo la nota grave una octava. Los números suman 9 y la especie cambia: mayor ↔ menor, aumentada ↔ disminuida; la justa sigue justa. Un intervalo y su inversión completan la octava (12 semitonos).
- $\text{Do}\sharp = \text{Re}\flat$ — **Enarmonía.** Dos notas (o intervalos, o tonalidades) son enarmónicas si suenan igual con distinto nombre: Do♯ y Re♭; 4.ª aumentada y 5.ª disminuida. En la escritura el nombre importa.
- $\text{consonancia}$ — **Consonancia y disonancia.** Consonancias perfectas: unísono, 5.ª y 8.ª justas; imperfectas: 3.ª y 6.ª mayores y menores. La 4.ª justa es consonante salvo sobre el bajo. Son disonantes las 2.ª y 7.ª y los intervalos aumentados y disminuidos.

## Escalas y grados

- $\text{T–T–S–T–T–T–S}$ — **Patrón de tonos y semitonos.** La escala mayor sigue T–T–S–T–T–T–S. La menor natural, T–S–T–T–S–T–T; la armónica sube el 7.º grado (sensible) y la melódica sube el 6.º y el 7.º al subir y baja como la natural.
- $\text{I II III IV V VI VII}$ — **Grados de la escala.** Tónica (I), supertónica (II), mediante (III), subdominante (IV), dominante (V), superdominante (VI) y sensible (VII, a un semitono de la tónica; si está a un tono, subtónica).
- $\text{jónico, dórico, frigio, lidio, mixolidio, eolio, locrio}$ — **Modos.** Las siete escalas que usan las notas de una escala mayor empezando en cada grado: jónico (I, = mayor), dórico (II), frigio (III), lidio (IV), mixolidio (V), eolio (VI, = menor natural) y locrio (VII).

## Armaduras y tonalidades

- $\text{Fa}\sharp\ \text{Do}\sharp\ \text{Sol}\sharp \ldots$ — **Armadura.** Alteraciones al inicio de cada pentagrama que valen para toda la pieza. Orden de los sostenidos: Fa Do Sol Re La Mi Si; el de los bemoles es el inverso: Si Mi La Re Sol Do Fa. Con sostenidos, la tónica mayor está medio tono arriba del último; con bemoles, es el penúltimo.
- $\text{Do mayor} \sim \text{La menor}$ — **Tonalidades relativas, homónimas y vecinas.** Relativas: misma armadura, tónicas a una 3.ª menor (Do mayor y La menor). Homónimas: misma tónica, distinto modo (Do mayor y Do menor). Vecinas: las que difieren en una alteración (la de la dominante, la de la subdominante y sus relativas). El círculo de quintas las ordena por su armadura.

## Acordes

- $\text{M, m, aum, dim}$ — **Tríadas.** Tres notas por terceras. Mayor: 3M + 5J; menor: 3m + 5J; aumentada: 3M + 5A; disminuida: 3m + 5d. Con una 7.ª más se obtienen los acordes de séptima: de dominante (mayor + 7m), mayor con 7.ª mayor, menor con 7.ª menor, semidisminuido (ø) y disminuido (°7).
- $6 \quad \tfrac{6}{4} \quad 7 \quad \tfrac{6}{5} \quad \tfrac{4}{3} \quad 2$ — **Cifrado del bajo (estado del acorde).** Intervalos sobre la nota del bajo. Tríada: estado fundamental (5/3, sin cifra), 1.ª inversión (6) y 2.ª inversión (6/4). Séptima: fundamental (7), 1.ª (6/5), 2.ª (4/3) y 3.ª inversión (4/2 o 2).
- $\text{I, ii, V}^{7}, \text{vii}^{\circ}$ — **Grados del acorde (números romanos).** El número romano indica sobre qué grado se forma el acorde: mayúscula si es mayor (I, IV, V), minúscula si es menor (ii, iii, vi), con ° si es disminuido y + si es aumentado. V7 es la séptima de dominante.

## Armonía diatónica

- $\text{T} \to \text{S} \to \text{D} \to \text{T}$ — **Funciones tonales.** Cada grado cumple una función. Tónica (T): reposo, I y su sustituto vi (y iii). Subdominante o predominante (S): alejamiento, IV y ii. Dominante (D): tensión que pide resolver en la tónica, V, V7 y vii°. La frase típica va T – S – D – T.
  - Ejemplo: En Do mayor, Re menor (ii) es subdominante y Si disminuido (vii°) es dominante.
- $\text{V} \to \text{I} \quad \text{IV} \to \text{I} \quad \to \text{V} \quad \text{V} \to \text{vi}$ — **Cadencias.** Fórmulas de final de frase. Auténtica perfecta: V → I con ambos acordes en estado fundamental y la tónica en la soprano; imperfecta: V → I con otra nota arriba o con un acorde invertido. Plagal: IV → I. Semicadencia: termina en V. Rota (deceptiva): V → vi. Frigia: iv6 → V en menor.
  - Ejemplo: ii6 – V termina en semicadencia; V7 – vi es una cadencia rota.
- $\text{nota de paso, bordadura, apoyatura, retardo}$ — **Notas de adorno (notas extrañas al acorde).** Notas que no pertenecen al acorde que suena. De paso: une dos notas del acorde por grado conjunto. Bordadura: sale y vuelve a la misma nota. Apoyatura: llega por salto en tiempo fuerte y resuelve por grado. Retardo: se prepara, se mantiene y resuelve bajando. Anticipación: adelanta una nota del acorde siguiente. Escapada: sale por grado y resuelve por salto.
- $\text{S A T B}$ — **Conducción de voces (cuatro voces).** Soprano, contralto, tenor y bajo. Reglas básicas: sin quintas ni octavas paralelas, sin cruzar voces, a lo más una octava entre voces superiores vecinas, la sensible no se duplica y sube a la tónica, la 7.ª del acorde baja por grado conjunto; en estado fundamental se suele duplicar la fundamental.

## Armonía cromática y modulación

- $\text{V/V} \quad \text{V}^{7}\text{/ii} \quad \text{vii}^{\circ 7}\text{/V}$ — **Dominantes secundarias.** V/x es la dominante del grado x, tratado por un momento como tónica (tonicización): su fundamental está una 5.ª justa arriba de la de x. vii°7/x se forma sobre la sensible de x. Las alteraciones ajenas a la tonalidad (la sensible de x) las delatan.
  - Ejemplo: En Do mayor, V/V es Re mayor (Re, Fa♯, La) y resuelve en Sol mayor.
- $\text{N}^{6} \quad \text{It}^{+6} \quad \text{Fr}^{+6} \quad \text{Al}^{+6}$ — **Napolitana y sextas aumentadas.** Acordes cromáticos de función subdominante que van a V. Sexta napolitana: acorde mayor sobre el 2.º grado rebajado, en 1.ª inversión. Sextas aumentadas: 6.º grado rebajado en el bajo y 4.º elevado arriba (forman una 6.ª aumentada que se abre a la octava de la dominante), con la tónica (italiana), más el 2.º grado (francesa) o más el 3.º grado rebajado (alemana).
- $\text{I} - \text{vi} = \text{ii} - \text{V}^{7} - \text{I}$ — **Modulación.** Cambio de tonalidad. Con acorde pivote (común): un acorde que pertenece a las dos tonalidades se reinterpreta (vi en Do mayor = ii en Sol mayor) y lleva a la dominante de la nueva. Por el séptimo disminuido: vii°7 se reescribe enarmónicamente y resuelve en otra tonalidad. Las más cercanas son las vecinas.

## Contrapunto por especies

- $\text{1.ª} \quad \text{2.ª} \quad \text{3.ª} \quad \text{4.ª} \quad \text{5.ª especie}$ — **Especies del contrapunto.** Contrapunto estricto a dos voces sobre un cantus firmus (melodía dada en redondas). 1.ª especie: nota contra nota. 2.ª: dos blancas por redonda. 3.ª: cuatro negras. 4.ª: síncopas (blancas ligadas de un compás al siguiente, con retardos). 5.ª (florido): mezcla de blancas, negras y síncopas, con las reglas de cada una. Todas terminan en unísono u octava sobre la tónica, con la sensible subiendo.
  - Ejemplo: Cantus Do3–Re3–Mi3–Re3–Do3; contrapunto de 1.ª especie arriba: Sol3–Fa3–Sol3–Si3–Do4 (intervalos 5, 3, 3, 6, 8).
- $\text{paralelo, directo, contrario, oblicuo}$ — **Movimiento de las voces.** Paralelo: las dos voces van en la misma dirección y conservan el intervalo. Directo: misma dirección, otro intervalo. Contrario: una sube y la otra baja. Oblicuo: una se queda. A una 5.ª u 8.ª justa se llega por movimiento contrario u oblicuo (las paralelas y directas se evitan).
- $7\text{-}6 \quad 4\text{-}3 \quad 9\text{-}8 \quad 2\text{-}3$ — **Retardos (cuarta y quinta especie).** Nota preparada como consonancia en el tiempo débil, ligada al tiempo fuerte siguiente donde es disonante, y que resuelve bajando un grado. Los números son el intervalo de la disonancia y el de la resolución con el cantus: arriba 7-6, 4-3, 9-8; abajo 2-3, 4-5.
  - Ejemplo: Contra Re del cantus, un Do ligado (7.ª) que baja a Si (6.ª): retardo 7-6.

## Bajo cifrado

- $5/3 \quad 6 \quad 6/4 \quad 7 \quad 6/5 \quad 4/3 \quad 4/2$ — **Cifrado del bajo.** Bajo cifrado (bajo continuo): bajo escrito con números debajo que dicen qué intervalos van encima, contados con las notas de la armadura. Sin números: 5/3 (estado fundamental). 6: 1.ª inversión; 6/4: 2.ª; 7: acorde de séptima; 6/5, 4/3 y 4/2: sus inversiones. Una alteración junto a un número altera esa nota (♯6); sola, altera la 3.ª: en menor, el ♯ o ♮ del V es la sensible.
  - Ejemplo: En La menor, Mi con ♯ debajo: Mi–Sol♯–Si (V). En Do mayor, Si con 6/5: Si–Re–Fa–Sol (V7 en 1.ª inversión).
- $\text{duplicar, omitir, disposición}$ — **Duplicaciones y disposición (cuatro voces).** En un acorde tríada a cuatro voces se duplica una nota: de preferencia la fundamental (en el 6/4, el bajo). No se duplican la sensible ni la 7.ª, ni la 3.ª de un acorde mayor en estado fundamental (salvo el VI de la cadencia rota). La 5.ª se puede omitir (con la fundamental triplicada, o en el V7). Entre soprano y contralto, y entre contralto y tenor, a lo más una octava.
  - Ejemplo: V–I en Do mayor: Sol2 | Re4 Sol4 Si4 → Do3 | Do4 Sol4 Do5 (la sensible Si sube a Do).
- $6/4 \to 5/3$ — **Seis-cuatro cadencial.** Sobre el bajo de la dominante, un acorde de tónica en 2.ª inversión (6/4) que se resuelve en el V (5/3): la 6.ª baja a la 5.ª y la 4.ª a la 3.ª. Se duplica el bajo. También hay 6/4 de paso (bajo por grado conjunto) y de floreo (bajo repetido).
  - Ejemplo: En Do mayor: Sol con 6/4 (Do–Mi sobre Sol) y luego Sol con 5/3 (Si–Re).

## Forma y análisis

- $\text{motivo, inversión, retrogradación}$ — **Transformaciones del motivo.** Transposición: el motivo en otra altura. Inversión: los intervalos cambian de dirección (tonal, por grados; real, con los intervalos exactos). Retrogradación: de la última nota a la primera. Aumentación y disminución: las mismas notas con duraciones el doble o la mitad.
- $\text{A B} \quad \text{A B A} \quad \text{A B A C A}$ — **Formas musicales.** Binaria (A B): dos partes que suelen repetirse; redondeada si B retoma al final el comienzo de A. Ternaria (A B A): la primera sección vuelve completa tras un contraste. Rondó: un estribillo A alterna con episodios (A B A C A). Tema con variaciones: el tema se repite transformado.
- $\text{antecedente} + \text{consecuente}$ — **Frase, periodo y procedimientos.** Periodo: una frase antecedente con cadencia débil (semicadencia o auténtica imperfecta) y un consecuente con cadencia conclusiva; paralelo si ambos empiezan igual, contrastante si no. Procedimientos: repetición, secuencia (el mismo diseño en otras alturas), ostinato (una figura repetida sin cesar) y nota pedal (una nota sostenida en el bajo).

## Entrenamiento auditivo

- $\text{melódico / armónico}$ — **Intervalo melódico y armónico.** Melódico: las notas suenan una después de otra; armónico: suenan juntas. Para reconocerlos de oído conviene cantarlos o asociarlos a melodías conocidas, y en los acordes, escuchar primero el arpegio.

## Símbolos con varios significados

- $|A|$ (álgebra de conjuntos): Cardinalidad: número de elementos de un conjunto.
- $|x - a|$ (álgebra de conjuntos): Valor absoluto de un número real (en las condiciones de los conjuntos por comprensión).
- $|z|$ (números complejos): Módulo de un número complejo.

Lo decide lo que está entre las barras: un conjunto, un número real o un número complejo. El módulo de un número real es su valor absoluto.

- $\overline{A}$ (álgebra de conjuntos): Complemento de un conjunto (igual que $A^{c}$).
- $\overline{z}$ (números complejos): Conjugado de un número complejo.
- $0.1\overline{6}$ (progresiones): Cifras de un decimal que se repiten indefinidamente.

Sobre una letra mayúscula que nombra un conjunto es el complemento; sobre un número complejo, el conjugado; sobre las cifras de un decimal, el periodo.

- $A \triangle B$ (álgebra de conjuntos): Diferencia simétrica: operación entre dos conjuntos.
- $\Delta$ (números complejos): Discriminante de una ecuación de segundo grado: un número.
- $\Delta$ (progresiones): Discriminante de la ecuación en $n$ que da el número de términos: un número.

La diferencia simétrica siempre aparece entre dos conjuntos; el discriminante aparece solo, como un número.

- $(a, b)$ (álgebra de conjuntos): Par ordenado: un elemento del producto cartesiano (o de una función dada por pares).
- $(a, b)$ (relaciones de equivalencia): Par de una relación: $(a, b) \in R$ significa que $a$ está relacionado con $b$.
- $(a, b)$ (funciones): Intervalo abierto: los números reales entre $a$ y $b$, sin los extremos.

En las respuestas de intervalos (y siempre que aparezca ∞, ∪ o un corchete) es un intervalo; dentro de llaves, como en {(1, p), (2, q)}, es un par ordenado.

- $\{x \in A \mid P(x)\}$ (álgebra de conjuntos): «Tal que», en un conjunto por comprensión.
- $a \mid b$ (relaciones de equivalencia): «Divide a»: $b$ es múltiplo de $a$.

Dentro de llaves, después de la variable, es «tal que». Entre dos números o dos letras, fuera de llaves, es «divide a».

- $[a]$ (relaciones de equivalencia): Clase de equivalencia del elemento $a$.
- $[a, b]$ (funciones): Intervalo cerrado: los números reales de $a$ a $b$, con los extremos.

Con un solo elemento dentro es una clase de equivalencia; con dos extremos separados por una coma, un intervalo.

## Abreviaturas

| Abreviatura | Significado | Uso |
|---|---|---|
| c-…, s-…, r-…, f-…, pa-… | números complejos, álgebra de conjuntos, relaciones, funciones, progresiones aritméticas | Prefijo del tipo de ejercicio en los identificadores `tipo/dificultad/semilla` (por ejemplo, `s-ext/2/1`: tipo `s-ext`, dificultad 2, semilla 1). El catálogo describe todos los tipos. |
| 1, 2, 3, 4 | Básico, Normal, Intermedio, Difícil | Nivel de dificultad en los identificadores y en el modo sin interfaz. |
| U | universo | Conjunto respecto del cual se calcula el complemento. |
| c (en $A^{c}$) | complemento | $A^{c}$, $A'$ y $\overline{A}$ significan lo mismo y se aceptan en las respuestas. |
| $\mathcal{P}$ | conjunto potencia (conjunto de las partes) | $\mathcal{P}(A)$ reúne todos los subconjuntos de $A$. |
| R, S | relaciones | Nombres de las relaciones. No confundir con $\mathbb{R}$, los números reales, que se escribe con doble trazo. |
| mod | módulo (congruencia) | $a \equiv b \pmod{n}$: $a - b$ es múltiplo de $n$. |
| M | matriz | $M_{R}$ es la matriz de la relación $R$: un $1$ en la fila $a$, columna $b$ si $a \mathrel{R} b$. |
| Dom | dominio | $\operatorname{Dom} f$ es el dominio de $f$; si solo se da la fórmula, el dominio natural. |
| A, B | dominio y codominio | En $f\colon A \to B$, $A$ es el conjunto de salida y $B$ el de llegada. |
| Re, Im | parte real, parte imaginaria | $\operatorname{Re}(a + bi) = a$, $\operatorname{Im}(a + bi) = b$. |
| cis | coseno más i por seno | $\operatorname{cis}\theta = \cos\theta + i\sin\theta$. Una respuesta escrita así se reconoce, pero si se pide la forma binómica se califica como parcialmente correcta. |
| sin, cos | seno, coseno | La notación matemática escribe $\sin$; en español es habitual $\operatorname{sen}$. Significan lo mismo. |
| arctan | arcotangente | Da el ángulo de referencia; el argumento depende además del cuadrante. |
| mod | módulo (congruencia) | $\theta \equiv \theta' \pmod{2\pi}$: los ángulos difieren en un múltiplo de $2\pi$. No confundir con el módulo $\vert z\vert $ de un número complejo. |
| I, II, III, IV | cuadrantes primero a cuarto | I: parte real e imaginaria positivas; II: real negativa e imaginaria positiva; III: ambas negativas; IV: real positiva e imaginaria negativa. |
