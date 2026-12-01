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

Temas: [Notación común](#notación-común) · [Álgebra de conjuntos](#álgebra-de-conjuntos) · [Funciones](#funciones) · [Números complejos](#números-complejos) · [Símbolos con varios significados](#símbolos-con-varios-significados) · [Abreviaturas](#abreviaturas).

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

## Funciones

- $f\colon A \to B$ — **Función de A en B.** Regla que asigna a **cada** elemento de $A$ (el dominio) **exactamente un** elemento de $B$ (el codominio).
  - Ejemplo: $f\colon \{1, 2\} \to \{p, q\}$ con $f(1) = q,\ f(2) = q$ es una función; no hace falta usar todo $B$.
- $f(x)$ — **Imagen de un elemento.** Elemento del codominio que la función asigna a $x$. Se dice que $x$ es una preimagen de $f(x)$.
  - Ejemplo: Si $f(x) = x^{2}$, entonces $f(-2) = 4$: $4$ es la imagen de $-2$.
- $\operatorname{Dom} f$ — **Dominio.** Conjunto de salida de la función. Si solo se da la fórmula de una función real, se toma su **dominio natural**: los $x$ reales para los que la fórmula tiene sentido.
  - Ejemplo: $\operatorname{Dom} \frac{1}{x - 2} = \mathbb{R} \setminus \{2\}$
- $\text{rango}$ — **Codominio y rango.** El **codominio** es el conjunto de llegada; el **rango** (o conjunto imagen) son los elementos del codominio que de verdad son imagen de alguno: $\{f(x) \mid x \in \operatorname{Dom} f\}$. El rango puede ser más pequeño que el codominio.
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

## Símbolos con varios significados

- $|A|$ (álgebra de conjuntos): Cardinalidad: número de elementos de un conjunto.
- $|x - a|$ (álgebra de conjuntos): Valor absoluto de un número real (en las condiciones de los conjuntos por comprensión).
- $|z|$ (números complejos): Módulo de un número complejo.

Lo decide lo que está entre las barras: un conjunto, un número real o un número complejo. El módulo de un número real es su valor absoluto.

- $\overline{A}$ (álgebra de conjuntos): Complemento de un conjunto (igual que $A^{c}$).
- $\overline{z}$ (números complejos): Conjugado de un número complejo.

Sobre una letra mayúscula que nombra un conjunto es el complemento; sobre un número complejo, el conjugado.

- $A \triangle B$ (álgebra de conjuntos): Diferencia simétrica: operación entre dos conjuntos.
- $\Delta$ (números complejos): Discriminante de una ecuación de segundo grado: un número.

La diferencia simétrica siempre aparece entre dos conjuntos; el discriminante aparece solo, como un número.

- $(a, b)$ (álgebra de conjuntos): Par ordenado: un elemento del producto cartesiano (o de una función dada por pares).
- $(a, b)$ (funciones): Intervalo abierto: los números reales entre $a$ y $b$, sin los extremos.

En las respuestas de intervalos (y siempre que aparezca ∞, ∪ o un corchete) es un intervalo; dentro de llaves, como en {(1, p), (2, q)}, es un par ordenado.

## Abreviaturas

| Abreviatura | Significado | Uso |
|---|---|---|
| c-…, s-…, f-… | números complejos, álgebra de conjuntos, funciones | Prefijo del tipo de ejercicio en los identificadores `tipo/dificultad/semilla` (por ejemplo, `s-ext/2/1`: tipo `s-ext`, dificultad 2, semilla 1). El catálogo describe todos los tipos. |
| 1, 2, 3 | Básico, Intermedio, Avanzado | Nivel de dificultad en los identificadores y en el modo sin interfaz. |
| U | universo | Conjunto respecto del cual se calcula el complemento. |
| c (en $A^{c}$) | complemento | $A^{c}$, $A'$ y $\overline{A}$ significan lo mismo y se aceptan en las respuestas. |
| $\mathcal{P}$ | conjunto potencia (conjunto de las partes) | $\mathcal{P}(A)$ reúne todos los subconjuntos de $A$. |
| Dom | dominio | $\operatorname{Dom} f$ es el dominio de $f$; si solo se da la fórmula, el dominio natural. |
| A, B | dominio y codominio | En $f\colon A \to B$, $A$ es el conjunto de salida y $B$ el de llegada. |
| Re, Im | parte real, parte imaginaria | $\operatorname{Re}(a + bi) = a$, $\operatorname{Im}(a + bi) = b$. |
| cis | coseno más i por seno | $\operatorname{cis}\theta = \cos\theta + i\sin\theta$. Una respuesta escrita así se reconoce, pero si se pide la forma binómica se califica como parcialmente correcta. |
| sin, cos | seno, coseno | La notación matemática escribe $\sin$; en español es habitual $\operatorname{sen}$. Significan lo mismo. |
| arctan | arcotangente | Da el ángulo de referencia; el argumento depende además del cuadrante. |
| mod | módulo (congruencia) | $\theta \equiv \theta' \pmod{2\pi}$: los ángulos difieren en un múltiplo de $2\pi$. No confundir con el módulo $\vert z\vert $ de un número complejo. |
| I, II, III, IV | cuadrantes primero a cuarto | I: parte real e imaginaria positivas; II: real negativa e imaginaria positiva; III: ambas negativas; IV: real positiva e imaginaria negativa. |
