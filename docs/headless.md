# Modo sin interfaz

Math Lab puede utilizarse sin navegador. El modo sin interfaz expone todas las funciones de la aplicación web (generación de ejercicios, validación de sintaxis, calificación, pistas, soluciones paso a paso y estadísticas) mediante tres mecanismos que comparten la misma implementación:

| Mecanismo | Uso previsto | Transporte |
|---|---|---|
| Línea de comandos | Personas, scripts y agentes con acceso a una terminal | Argumentos y salida estándar |
| JSON-RPC 2.0 | Integraciones programáticas de cualquier lenguaje | Una petición JSON por línea en stdin/stdout |
| Model Context Protocol (MCP) | Agentes de IA (Claude, Cursor, VS Code, Codex y otros clientes MCP) | stdio |

El objetivo es que un agente de IA sin acceso a un navegador pueda practicar, resolver y explicar ejercicios con las mismas garantías de exactitud que la interfaz web.

## Contenido

1. [Requisitos e instalación](#1-requisitos-e-instalación)
2. [Conceptos](#2-conceptos)
3. [Línea de comandos](#3-línea-de-comandos)
4. [Protocolo JSON-RPC](#4-protocolo-json-rpc)
5. [Servidor MCP](#5-servidor-mcp)
6. [Modelo de datos](#6-modelo-de-datos)
7. [Escritura de respuestas](#7-escritura-de-respuestas)
8. [Recomendaciones para agentes de IA](#8-recomendaciones-para-agentes-de-ia)
9. [Persistencia y concurrencia](#9-persistencia-y-concurrencia)

---

## 1. Requisitos e instalación

El modo sin interfaz es un único archivo JavaScript (`math-lab.mjs`, unos 2 MB) sin dependencias. Requiere **Node.js 20 o posterior**. No realiza peticiones de red.

Existen tres formas de obtenerlo:

**a) Descarga desde un despliegue web.** Cada despliegue publica el archivo junto a la aplicación:

```bash
curl -fsSLO https://<su-dominio>/math-lab.mjs
node math-lab.mjs --version
```

La descarga también está disponible en la aplicación web, en el diálogo de ayuda.

**b) Compilación desde el repositorio.**

```bash
git clone https://github.com/omarPVP123131/Math-Lab.git
cd Math-Lab
npm install          # el script prepare compila bin/math-lab.mjs
node bin/math-lab.mjs --help
```

Opcionalmente, `npm link` instala el comando `math-lab` de forma global.

**c) Ejecución directa del código fuente** (desarrollo):

```bash
npm run cli -- new --topic sets
```

En el resto del documento se escribe `math-lab` para referirse a cualquiera de estas formas (`node math-lab.mjs`, `node bin/math-lab.mjs` o el comando global).

## 2. Conceptos

**Ejercicio.** Se identifica por la terna `tipo/dificultad/semilla`, por ejemplo `c-roots/2/1234`. La generación es determinista: el mismo identificador produce exactamente el mismo enunciado, la misma respuesta y la misma solución en la CLI, en el protocolo y en la web (`https://<su-dominio>/#c-roots/2/1234`).

**Tipos.** 311 tipos en 82 temas de álgebra superior, cálculo, geometría analítica, introducción a la programación, programación 1, 2 y 3 y teoría musical (versión 0.89.0). La lista completa está en el [catálogo](catalogo.md) y se obtiene con `math-lab types`.

**Dificultad.** `1` (Básico), `2` (Normal), `3` (Intermedio) o `4` (Difícil). Desde la versión 0.35.0 hay cuatro niveles: los identificadores anteriores con `2` y `3` (entonces Intermedio y Avanzado) hoy corresponden a Normal e Intermedio; para obtener el mismo ejercicio que antes, sume 1 a la dificultad.

**Sesión.** Conserva el ejercicio actual, el progreso de cada ejercicio (respuestas enviadas, pistas mostradas, si se resolvió o se consultó la solución) y las estadísticas (intentos, resueltos, racha e historial). Las operaciones que aceptan un `id` opcional utilizan el ejercicio actual cuando se omite; al indicar un `id`, ese ejercicio pasa a ser el actual.

**Resultado de una calificación.**

| Estado | Significado | ¿Cuenta como intento? |
|---|---|---|
| `correct` | Respuesta correcta y en la forma pedida | Sí |
| `partial` | Valor correcto en una forma no pedida (por ejemplo, sin simplificar) o lista incompleta | Sí |
| `wrong` | Respuesta incorrecta; reinicia la racha | Sí |
| `error` | Error de sintaxis o campo vacío | No |

Consultar la solución de un ejercicio no resuelto cuenta como intento y reinicia la racha. Resolver un ejercicio después de consultar su solución no suma a las estadísticas.

## 3. Línea de comandos

```
math-lab <comando> [argumentos] [opciones]
```

### 3.1 Comandos

| Comando | Descripción |
|---|---|
| `types` | Catálogo de temas y tipos de ejercicio. |
| `new [--type ID] [--topic T] [--difficulty N] [--seed S]` | Genera un ejercicio y lo establece como actual. Sin `--type`, el tipo se elige al azar (dentro de `--topic` si se indica). |
| `show [ID]` | Muestra el enunciado, los campos de respuesta y el progreso. |
| `hint [ID] [--index N]` | Muestra la siguiente pista. Con `--index`, muestra la pista N sin avanzar el contador. |
| `validate [ID] [--field K] VALOR` | Comprueba la sintaxis de un valor sin calificarlo. |
| `check [ID] RESPUESTA` | Califica una respuesta de un solo campo. |
| `check [ID] --field K=V [--field K=V ...]` | Califica una respuesta de varios campos. |
| `check [ID] --answers JSON` | Califica una respuesta expresada como objeto JSON. |
| `solution [ID]` | Muestra la solución paso a paso y la respuesta final. |
| `new --review [--topic T] [--difficulty N]` | Genera un ejercicio de uno de los tipos que conviene repasar (al menos dos intentos y menos del 80 % de precisión). |
| `stats [--reset]` | Muestra (o reinicia) las estadísticas, con las pistas por tipo y los tipos para repasar. |
| `export [ARCHIVO]` | Exporta el progreso en el formato de archivo de Math Lab (el mismo que la web). Sin `ARCHIVO`, lo escribe en la salida estándar. |
| `import ARCHIVO` | Sustituye las estadísticas de la sesión por las de un archivo exportado en la web o en la terminal; también acepta un `session.json`. |
| `syntax` | Guía de escritura de respuestas. |
| `glossary [ID \| TEMA]` | Glosario de notación: completo, de un tema (`general`, `sets`, `complex`) o solo de los símbolos que aparecen en un ejercicio. |
| `call METODO [PARAMS_JSON]` | Ejecuta un método del protocolo JSON-RPC y escribe el resultado en JSON. |
| `rpc` | Inicia el servidor JSON-RPC por stdin/stdout. |
| `mcp` | Inicia el servidor MCP por stdio. |
| `play` | Sesión interactiva en la terminal (véase 3.5). |

Alias: `catalog` equivale a `types`; `notacion` equivale a `glossary`; `submit` y `answer` equivalen a `check`. Las opciones cortas `-t`, `-d`, `-s` y `-f` equivalen a `--type`, `--difficulty`, `--seed` y `--field`.

### 3.2 Opciones globales

| Opción | Descripción |
|---|---|
| `--json` | Escribe el resultado en JSON en lugar de Markdown. |
| `--state ARCHIVO` | Archivo de sesión. Por defecto, `~/.math-lab/session.json` o el valor de `MATH_LAB_STATE`. |
| `--no-state` | No lee ni guarda la sesión. |
| `--web-url URL` | URL base de la versión web; añade a cada ejercicio un enlace compartible (`webUrl`). También mediante `MATH_LAB_URL`. |
| `-h`, `--help` / `-v`, `--version` | Ayuda y versión. |

### 3.3 Salida y códigos de terminación

Por defecto la salida es Markdown con las fórmulas en LaTeX entre `$...$`, legible tanto por personas como por modelos de lenguaje, e incluye sugerencias del siguiente comando. Con `--json` se obtiene exactamente el objeto descrito en el [modelo de datos](#6-modelo-de-datos).

| Código | Significado |
|---|---|
| `0` | Operación completada (también cuando la respuesta calificada es incorrecta; consulte `status`). |
| `1` | Error de la operación (por ejemplo, tipo desconocido o falta de ejercicio activo). Con `--json`, el error se escribe como `{"error": {"code", "message"}}`. |
| `2` | Error de uso (opción desconocida, argumento no válido). |

### 3.4 Ejemplo de sesión

```console
$ math-lab new --type c-eq --difficulty 2 --seed 77
# Ecuaciones en ℂ

- Id: `c-eq/2/77`
- Tema: Números complejos · Dificultad: Normal

## Enunciado

Resuelve en $\mathbb{C}$ (escribe las soluciones separadas por coma, o usa $\pm$):

$$z^2 + 2z + 2 = 0$$
...

$ math-lab hint
**Pista 1 de 2** (`c-eq/2/77`)

Usa la fórmula general $z = \frac{-b \pm \sqrt{\Delta}}{2a}$.

$ math-lab check "-1 + i"
**Parcialmente correcto.** Vas bien, pero faltan 1 solución(es).

$ math-lab check "-1 ± i"
**Correcto.** Encontraste todas las soluciones.

$ math-lab check c-roots/3/11 --field r=2 --field t="pi/6, 2pi/3, 7pi/6, 5pi/3"
**Correcto.** ¡Correcto! Tienes las 4 raíces.
```

### 3.5 Sesión interactiva

`math-lab play` presenta un ejercicio, lee respuestas línea a línea y, tras una respuesta correcta, pasa al siguiente. Admite `--type`, `--topic`, `--difficulty` y, para el primer ejercicio, `--seed`. En los ejercicios con varios campos, la primera línea corresponde al primer campo y la sesión solicita a continuación los restantes.

| Comando | Abreviatura | Acción |
|---|---|---|
| `:pista` | `:p` | Muestra la siguiente pista. |
| `:solucion` | `:s` | Muestra la solución. |
| `:nuevo` | `:n` | Genera otro ejercicio. |
| `:stats` | — | Muestra las estadísticas. |
| `:notacion` | `:g` | Muestra la notación del ejercicio actual. |
| `:ayuda` | `:h` | Muestra la guía de escritura de respuestas. |
| `:salir` | `:q` | Termina la sesión (también al cerrar la entrada). |

La sesión funciona tanto en una terminal como con entrada canalizada, lo que permite automatizarla.

## 4. Protocolo JSON-RPC

`math-lab rpc` lee peticiones [JSON-RPC 2.0](https://www.jsonrpc.org/specification) de la entrada estándar, una por línea, y escribe cada respuesta en una línea de la salida estándar. Admite lotes (arrays) y notificaciones (peticiones sin `id`, que no reciben respuesta). Los mensajes de diagnóstico se escriben únicamente en la salida de error.

Para una única petición sin mantener un proceso abierto, utilice `math-lab call METODO 'PARAMS_JSON'`.

### 4.1 Métodos

| Método | Parámetros | Resultado | Modifica la sesión |
|---|---|---|---|
| `catalog` | — | `Catalog` | No |
| `exercise.new` | `type?`, `topic?`, `difficulty?`, `seed?`, `review?` | `ExerciseView` | Sí |
| `exercise.get` | `id?` | `ExerciseView` | No |
| `exercise.hint` | `id?`, `index?` | `HintView` | Sí |
| `answer.validate` | `value`, `field?`, `id?` | `ValidationView` | No |
| `answer.submit` | `answers`, `id?` | `SubmitView` | Sí |
| `exercise.solution` | `id?` | `SolutionView` | Sí |
| `stats.get` | — | `StatsView` | No |
| `stats.reset` | — | `StatsView` | Sí |
| `progress.export` | — | `ProgressFile` | No |
| `progress.import` | `data` | `ImportView` | Sí |
| `syntax.guide` | — | `{ guide: string }` | No |
| `glossary` | `topic?`, `id?` | `GlossaryView` | No |
| `rpc.describe` | — | Descripción del protocolo con el esquema JSON de cada método | No |

Los parámetros se validan contra el esquema publicado por `rpc.describe`; los parámetros desconocidos se rechazan.

Parámetros:

- `type`: identificador de tipo, por ejemplo `c-roots`, `s-simp`, `pw-num` o `mi-build` (lista completa en el [catálogo](catalogo.md) o con `catalog`).
- `topic`: id de un tema (`sets`, `relations`, `functions`, `sequences`, `binomial`, `induction`, `complex`, `polynomials`, `limits`, `derivatives`, `applications`, `integrals`, `techniques`, `expressions`, `conditionals`, `loops`, `routines`, `arrays`, `matrices`, `pointers`, `structs`, `sorting`, `writing`, `reading`, `rhythm`, `intervals`, `scales`, `keys`, `chords`, `harmony`, `chromatic`, `form` o `ear`). En `glossary` también se admite `general` (notación común a todos los temas).
- `difficulty`: `1` (Básico), `2` (Normal), `3` (Intermedio) o `4` (Difícil). Por defecto, `1`.
- `seed`: entero no negativo.
- `id`: `tipo/dificultad/semilla`. En `glossary` limita el resultado a la notación que aparece en ese ejercicio; si se omite, el glosario no depende del ejercicio actual.
- `index`: número de pista, empezando en 1.
- `field`: `main`, `r` o `t`, según el ejercicio.
- `answers`: objeto `{ campo: valor }`. Si el ejercicio tiene un único campo, también se acepta una cadena. En opción múltiple, la clave es `choice` y el valor es el identificador o la etiqueta de la opción.

### 4.2 Errores

| Código | Nombre | Causa |
|---|---|---|
| `-32700` | `parse` | La línea no es JSON válido. |
| `-32600` | `invalidRequest` | La petición no tiene la forma `{ method, params?, id? }`. |
| `-32601` | `methodNotFound` | Método desconocido. |
| `-32602` | `invalidParams` | Parámetros que no cumplen el esquema, identificador mal formado, campos desconocidos. |
| `-32603` | `internal` | Error interno inesperado. |
| `-32001` | `notFound` | Tipo de ejercicio desconocido o pista inexistente. |
| `-32002` | `noExercise` | No hay ejercicio actual y no se indicó `id`. |

### 4.3 Ejemplo

```console
$ math-lab rpc
→ {"jsonrpc":"2.0","id":1,"method":"exercise.new","params":{"type":"s-simp","difficulty":2,"seed":3}}
← {"jsonrpc":"2.0","id":1,"result":{"id":"s-simp/2/3","type":"s-simp","topic":"sets", ... }}
→ {"jsonrpc":"2.0","id":2,"method":"answer.submit","params":{"answers":"A'"}}
← {"jsonrpc":"2.0","id":2,"result":{"id":"s-simp/2/3","status":"correct","correct":true,"exact":true,
    "message":"¡Correcto! $A^{c}$ es equivalente y está simplificada.","normalized":{"main":"A^{c}"},
    "progress":{"tries":1,"solved":true,"revealed":false},"stats":{"attempted":1,"solved":1,"accuracy":100,"streak":1,"best":1}}}
→ {"jsonrpc":"2.0","id":3,"method":"nope"}
← {"jsonrpc":"2.0","id":3,"error":{"code":-32601,"message":"Método desconocido \"nope\". Use rpc.describe para ver los disponibles."}}
```

Ejemplo de cliente en Python:

```python
import json, subprocess

proc = subprocess.Popen(["node", "math-lab.mjs", "rpc"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)

def rpc(method, params=None, _id=[0]):
    _id[0] += 1
    proc.stdin.write(json.dumps({"jsonrpc": "2.0", "id": _id[0], "method": method, "params": params or {}}) + "\n")
    proc.stdin.flush()
    reply = json.loads(proc.stdout.readline())
    if "error" in reply:
        raise RuntimeError(reply["error"]["message"])
    return reply["result"]

ex = rpc("exercise.new", {"topic": "complex", "difficulty": 2})
print(ex["prompt"], ex["display"])
print(rpc("answer.submit", {"answers": "1 + i"})["status"])
```

## 5. Servidor MCP

`math-lab mcp` implementa un servidor [Model Context Protocol](https://modelcontextprotocol.io) sobre stdio. Negocia las versiones de protocolo `2025-11-25`, `2025-06-18`, `2025-03-26` y `2024-11-05`, y entrega al cliente unas instrucciones de uso en la respuesta de `initialize`.

### 5.1 Configuración de clientes

Sustituya `/ruta/a/math-lab.mjs` por la ruta absoluta del archivo.

**Claude Desktop** (`claude_desktop_config.json`), **Cursor** (`.cursor/mcp.json`) y otros clientes con el formato `mcpServers`:

```json
{
  "mcpServers": {
    "math-lab": {
      "command": "node",
      "args": ["/ruta/a/math-lab.mjs", "mcp"]
    }
  }
}
```

**Claude Code:**

```bash
claude mcp add math-lab -- node /ruta/a/math-lab.mjs mcp
```

**Visual Studio Code** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "math-lab": { "type": "stdio", "command": "node", "args": ["/ruta/a/math-lab.mjs", "mcp"] }
  }
}
```

**Codex CLI** (`~/.codex/config.toml`):

```toml
[mcp_servers.math-lab]
command = "node"
args = ["/ruta/a/math-lab.mjs", "mcp"]
```

Para conservar las estadísticas entre conversaciones, añada `"--state", "/ruta/a/sesion.json"` a los argumentos. Sin esa opción, cada proceso del servidor mantiene su propia sesión en memoria.

### 5.2 Herramientas

Cada herramienta corresponde a un método JSON-RPC y acepta los mismos parámetros.

| Herramienta | Método | Anotaciones |
|---|---|---|
| `list_exercise_types` | `catalog` | Solo lectura |
| `new_exercise` | `exercise.new` | — |
| `get_exercise` | `exercise.get` | Solo lectura |
| `get_hint` | `exercise.hint` | — |
| `validate_answer` | `answer.validate` | Solo lectura |
| `submit_answer` | `answer.submit` | — |
| `get_solution` | `exercise.solution` | — |
| `get_stats` | `stats.get` | Solo lectura |
| `reset_stats` | `stats.reset` | Destructiva |
| `export_progress` | `progress.export` | Solo lectura |
| `import_progress` | `progress.import` | Destructiva |
| `answer_syntax_guide` | `syntax.guide` | Solo lectura |
| `get_notation_glossary` | `glossary` | Solo lectura |

Cada resultado incluye dos representaciones: `content` (texto Markdown para el modelo) y `structuredContent` (el objeto JSON del [modelo de datos](#6-modelo-de-datos)). Los errores de ejecución, como un identificador mal formado, se devuelven como resultado con `isError: true` para que el modelo pueda corregir la llamada.

### 5.3 Recursos y prompts

| Tipo | Identificador | Contenido |
|---|---|---|
| Recurso | `math-lab://guide/syntax` | Guía de escritura de respuestas (texto). |
| Recurso | `math-lab://catalog` | Catálogo de ejercicios (JSON). |
| Recurso | `math-lab://glossary` | Glosario de notación completo (Markdown, el mismo contenido que [glosario.md](glosario.md)). |
| Prompt | `practice-session` | Plantilla para dirigir una sesión de práctica con un usuario. Argumentos opcionales: `topic`, `difficulty`, `count`. |

## 6. Modelo de datos

Todos los textos están en español. Las fórmulas se expresan en LaTeX: en línea entre `$...$` dentro de los textos (`prompt`, `given`, pistas y pasos), o como cadenas LaTeX independientes en los campos `display`, `math` y `answer`.

### ExerciseView

```ts
{
  id: string;                    // "c-roots/3/11"
  type: string;                  // "c-roots"
  topic: "complex" | "sets";
  topicLabel: string;            // "Números complejos"
  title: string;                 // "Raíces n-ésimas"
  difficulty: 1 | 2 | 3;
  difficultyLabel: string;       // "Intermedio"
  seed: number;
  prompt: string;                // pregunta, con $LaTeX$ y **negritas**
  given: string[];               // datos del enunciado, uno por elemento (puede estar vacío)
  display: string | null;        // expresión principal en LaTeX
  figure?: VennView;             // diagrama de Venn del enunciado (s-vread, s-vcount), como en las soluciones
  arrows?: ArrowsView;           // diagrama sagital del enunciado (funciones finitas), como en las soluciones
  graph?: GraphView;             // grafo dirigido de una relación del enunciado, como en las soluciones; desde 0.83.0 también
                                 // un grafo de Programación 3 (graph: true; undirected: true si sus aristas no tienen dirección,
                                 // pares "0 — 1"; con pesos, "0 — 1 (peso 4)")
  answer: {
    kind: "complex" | "complexList" | "polar" | "roots" | "setLiteral" | "setExpr" | "regions" | "interval" | "integer" | "number" | "poly" | "sequence" | "choice";
    fields: { key: string; label: string; format: string; examples: string[] }[];
    options?: { id: string; label: string }[];   // solo en opción múltiple
    instructions: string;        // cómo construir answers
  };
  hints: { total: number; shown: number };
  progress: { tries: number; solved: boolean; revealed: boolean };
  notation: { notation: string; name: string }[];  // notación del ejercicio; detalles con glossary
  webUrl?: string;               // si se configuró --web-url
}
```

El enunciado nunca incluye la respuesta. La respuesta solo se obtiene con `exercise.solution`.

`arrows` describe un diagrama sagital: `function` (nombre), `domain` y `codomain` (`{ name, elements }`), `arrows` con una flecha por elemento del dominio (`"1 → p"`) y, en las soluciones, `highlighted` con los elementos resaltados.

`graph` describe el grafo de una relación: `relation` (nombre), `set` (`{ name, elements }`), `pairs` con un par por flecha (`"1 → 2"`; `"1 → 1"` es un lazo) y, en las soluciones, `highlightedPairs` (por ejemplo, los pares agregados) o `highlightedElements` (por ejemplo, una clase).

`figure` describe el diagrama del enunciado con la misma estructura que los diagramas de las soluciones: `shaded` lista las regiones sombreadas y `regions`, el contenido de cada región (en `s-vcount`, el número de elementos o una incógnita `x`, `y`). Cada región se nombra por pertenencia, por ejemplo `A ∩ Bᶜ ∩ C`.

### HintView

```ts
{ id: string; index: number; total: number; remaining: number; hint: string }
```

### ValidationView

```ts
{ id: string; field: string; valid: boolean | null; message?: string; normalized: string }
```

`valid` es `null` cuando el valor está vacío. `normalized` es el LaTeX que se calificaría.

### SubmitView

```ts
{
  id: string;
  status: "correct" | "partial" | "wrong" | "error";
  correct: boolean;
  message: string;               // explicación con $LaTeX$
  exact?: boolean;               // true: comparación simbólica exacta; false: numérica (1e-9)
  normalized: Record<string, string>;
  progress: { tries: number; solved: boolean; revealed: boolean };
  stats: { attempted: number; solved: number; accuracy: number; streak: number; best: number };
}
```

### SolutionView

```ts
{
  id: string;
  answer: string;                // respuesta final en LaTeX
  steps: {
    n: number;
    text: string;                // explicación con $LaTeX$
    math?: string;               // ecuación del paso
    venn?: {                     // diagramas de Venn descritos en texto
      sets: string[];            // ["A", "B", "C"]
      caption?: string;
      shaded: string[];          // regiones sombreadas, p. ej. "A ∩ Bᶜ ∩ C"
      regions?: { region: string; content: string[] }[];   // elementos o cardinalidades por región
    }[];
    arrows?: ArrowsView;         // diagrama sagital, con los elementos resaltados en highlighted
    graph?: GraphView;           // grafo de una relación (o de Programación 3), con pares o elementos resaltados
    table?: TableSpec;           // tabla del paso (rastreo de un programa)
    code?: CodeListing;          // programa del paso en c, cpp, java y, si tienen versión, py y rs
                                 // (p. ej. la solución de Escritura de programas)
    byLang?: { py?: { text?: string; table?: TableSpec }; rs?: { text?: string; table?: TableSpec } };
                                 // texto o tabla del paso cuando el listado se lee en Python o Rust
    staff?: string;              // pentagrama descrito en palabras (Teoría musical)
    audio?: string;              // notas del fragmento para escuchar (Teoría musical)
    trace?: {                    // rastreo paso a paso del programa (Programación 1, desde 0.49.0)
      steps: number;             // pasos del rastreo
      shown: number;             // pasos en rows (como máximo 200)
      rows: { line?: number; note: string }[];   // línea del listado en C (desde 1) y qué pasa
    };
  }[];
}
```

### StatsView

```ts
{
  attempted: number; solved: number; accuracy: number; streak: number; best: number;
  byType: { type: string; title: string; attempted: number; solved: number; accuracy: number; hints: number }[];
  // Tipos que conviene repasar: al menos 2 intentos y menos del 80 % de precisión, del peor al mejor (máximo 3).
  review: { type: string; title: string; attempted: number; solved: number; accuracy: number; hints: number }[];
  recent: { id: string; type: string; difficulty: 1|2|3; result: "solved"|"revealed"|"attempted"; tries: number; hints: number; at: number }[];
}
```

`hints` cuenta las pistas vistas de cada tipo (desde la versión 0.6.2). Ver una pista no cuenta como intento; si el ejercicio ya está en el historial, la entrada se actualiza con el nuevo número de pistas.

### ProgressFile e ImportView

Formato del archivo de progreso, compartido por la web (diálogo *Progreso*, botones *Exportar* e *Importar*) y la terminal (`export`, `import`, `progress.export`, `progress.import`):

```ts
// ProgressFile
{
  app: "math-lab";
  format: 1;              // aumenta solo con cambios incompatibles
  version: string;        // versión de Math Lab que lo creó (informativa)
  exportedAt: string;     // ISO 8601
  stats: {
    attempted: number; solved: number; streak: number; best: number;
    perType: Record<string, { a: number; s: number; h?: number }>;   // intentos, resueltos, pistas
    history: { id: string; type: string; difficulty: 1|2|3; result: "solved"|"revealed"|"attempted"; tries: number; hints: number; at: number }[];
  };
}

// ImportView
{ imported: true; ignored: number; exportedAt: string | null; stats: StatsView }
```

La importación sustituye las estadísticas (no las combina) y borra el progreso por ejercicio de la sesión. Acepta también un `session.json` de la terminal y el contenido guardado en el navegador. Los totales deben ser enteros no negativos; las entradas sueltas que no sean válidas (un tipo con datos dañados o un registro del historial con un identificador incorrecto) se descartan y se cuentan en `ignored`. Un archivo con un `format` mayor que el admitido se rechaza con un mensaje que pide actualizar.

### Catalog

```ts
{
  apiVersion: string;
  topics: { id: "complex" | "sets"; label: string;
            types: { id: string; topic: string; title: string; description: string; answerKind: string; answerKinds: string[] }[] }[];
            // answerKind: tipo de respuesta del nivel básico; answerKinds: los de todos los niveles (f-range: setLiteral e interval)
  difficulties: { value: 1 | 2 | 3; label: string }[];
  idFormat: string;
}
```

### GlossaryView

```ts
{
  exercise?: string;             // id, si se pidió el glosario de un ejercicio
  sections: { id: "general" | "sets" | "complex"; label: string;
              entries: { notation: string;        // LaTeX
                         name: string; meaning: string; example?: string;
                         input?: { editor?: string[]; key?: string; plain?: string[] } }[] }[];
  ambiguous: { notation: string; tip: string;
               uses: { section: string; notation: string; meaning: string }[] }[];
  abbreviations: { abbr: string; full: string; usage: string; section: string }[];
}
```

`input.plain` son las formas en texto plano que acepta el normalizador para esa notación (véase la sección 7).

## 7. Escritura de respuestas

Las respuestas pueden escribirse en LaTeX o en texto plano. Antes de calificar, el normalizador traduce las notaciones habituales al LaTeX que interpreta el verificador. La forma normalizada se devuelve en `normalized`, de modo que el cliente puede comprobar cómo se interpretó su entrada.

| Concepto | Formas aceptadas |
|---|---|
| Fracción | `3/5`, `\frac{3}{5}` |
| Raíz cuadrada | `sqrt(3)`, `sqrt3`, `√3`, `√(x+1)`, `\sqrt{3}` |
| Pi | `pi`, `π`, `\pi` |
| Grados | `135°`, `135^\circ` |
| Más-menos | `±`, `+-`, `\pm` |
| Producto | `*`, `·`, `\cdot` |
| Potencia | `^2`, `^(1/2)`, `^{1/2}` |
| Forma polar | `2cis(pi/3)`, `2e^(i pi/3)` |
| Delimitadores | Se eliminan `$...$`, `$$...$$`, `\(...\)` y `\[...\]` exteriores |
| Conjunto | `{1, 2, 3}`, `\{1, 2, 3\}` |
| Vacío | `∅`, `{}`, `\varnothing`, `\emptyset` |
| Unión, intersección | `∪`, `∩`, `cup`, `cap`, `union`, `inter`, `\cup`, `\cap` |
| Diferencia | `\setminus`, `minus`, `menos`, `∖`, `\`, `-` |
| Diferencia simétrica | `△`, `delta`, `symdiff`, `\triangle` |
| Complemento | `A'`, `Aᶜ`, `A^c`, `\overline{A}` |
| Regiones de un diagrama | Códigos separados por comas, una cifra por conjunto (`110, 000`: en A y B fuera de C, y fuera de los tres), o cada región como intersección (`A ∩ B ∩ C', A' ∩ B' ∩ C'`). Cada elemento debe ser una sola región. |
| Opción múltiple | Identificador (`v`, `f`) o etiqueta (`Verdadera`, `falsa`, `true`, `false`) |

El [glosario de notación](glosario.md) indica, para cada símbolo, su significado y sus formas en texto plano. El detalle de cada formato de campo figura en `answer.fields[].format` de cada ejercicio y en el [catálogo](catalogo.md). Las reglas de calificación se describen en [Verificación matemática](verificacion.md).

## 8. Recomendaciones para agentes de IA

- **Flujo básico:** `new_exercise` → resolver → `submit_answer`. Use `validate_answer` si no está seguro de la sintaxis; no cuenta como intento.
- **Campos:** construya `answers` con las claves de `answer.fields[].key` (o `choice` si hay `answer.options`). Para un solo campo puede enviar una cadena.
- **Forma de la respuesta:** en ejercicios de forma binómica, exprese el resultado como una sola parte real más una sola parte imaginaria, sin `i` en denominadores ni funciones por evaluar. Un estado `partial` indica que el valor es correcto pero la forma no, o que la respuesta está incompleta; el mensaje indica el motivo.
- **Tutoría:** para acompañar a una persona, envíe sus respuestas con `submit_answer` sin corregirlas antes; ofrezca `get_hint` tras un error y `get_solution` solo cuando se solicite. El prompt `practice-session` implementa este comportamiento.
- **Notación:** `answer.fields` explica cómo escribir; `notation` lista los símbolos del enunciado. Si un símbolo es ambiguo para la persona (por ejemplo, $|A|$ frente a $|z|$), `get_notation_glossary` con el `id` del ejercicio devuelve su significado y un ejemplo.
- **Pares y clases** (`r-close`, `r-classes`): las respuestas son conjuntos por extensión, `{(1, 3), (2, 3)}` para los pares que faltan y `{{1, 3}, {2}}` para un conjunto cociente. El orden no importa. El mensaje cuenta los pares o las clases que faltan o sobran, y avisa si se repiten pares que ya estaban en la relación.
- **Intervalos** (`kind: "interval"`, en `f-range` y `f-img` de nivel difícil): `[a, b]`, `(a, b)`, `[a, b)`; `inf` o `∞` siempre con paréntesis; uniones con `∪` o `U`; puntos aislados entre llaves (`{3}`); `R`, `R \ {1, 2}` (o `R menos {1, 2}`) y `∅`. Los extremos son exactos (enteros o fracciones como `3/2`). Cualquier escritura del mismo conjunto es correcta.
- **Progresiones** (`pa-term`, `pa-sum`, `pa-means`): `kind: "number"` admite enteros, fracciones (`-7/2`) y decimales finitos; un decimal que aproxima una fracción periódica no se acepta y el mensaje pide la fracción. `kind: "poly"` es una expresión en `n` (`4n - 1`, `(n + 5)/2`, `a_n = 3(n - 1) + 7`): cualquier forma equivalente es correcta y, si no lo es, el mensaje da un valor de `n` en el que difiere. `kind: "sequence"` es una lista ordenada separada por comas (`5, 9, 13`); `partial` indica que algunos números son correctos o que están todos pero en otro orden.
- **Respuestas graficadas** (`kind: "graph"`, en `gg-line`, `gg-circle`, `gg-parab`, `cg-deriv`, `cg-anti`, `cg-riem`, `cg-tan`, `cg-ext`, `c-plane`, `c-polarg` y `c-rootsg`): en la interfaz se arrastran puntos; aquí se envían sus coordenadas en `main`, separadas con punto y coma (`A = (1, 2); B = (3, -1)`; también `P_1`, fracciones `3/2` y decimales). Las instrucciones del ejercicio dicen qué representa cada punto, la cuadrícula y la ventana. Una recta se califica con dos puntos cualesquiera de ella, una circunferencia con su centro y un punto, una parábola con su vértice y su foco, y en `cg-deriv`, `cg-anti` y `cg-riem` cada punto conserva su abscisa y solo cambia su altura (en `cg-riem`, la altura de su rectángulo); `partial` indica que una parte es correcta (por ejemplo, el centro pero no el radio). En `c-polarg` y `c-rootsg` la cuadrícula es polar (radios enteros y ángulos múltiplos de 15° o 18°) y los puntos se pueden escribir en polares, `A = (2; 30°)` o `A = (2; pi/6)`; en `c-rootsg` las raíces van en cualquier orden.
- **Diagramas de Venn:** en `s-vread` y `s-vcount` el diagrama está en `figure`. En `s-vshade` la respuesta es la lista de regiones (`kind: "regions"`); copiar la expresión del enunciado no se acepta, porque cada elemento debe ser una sola región.
- **Repaso:** `get_stats` devuelve en `review` los tipos con menor precisión; `new_exercise` con `review: true` genera un ejercicio de uno de ellos. Para continuar en la web el progreso de una sesión, `export_progress` devuelve el archivo que se importa en el diálogo *Progreso*.
- **Reproducibilidad:** cite el `id` del ejercicio. Con `--web-url`, el campo `webUrl` permite a la persona abrir el mismo ejercicio en la web.
- **Errores:** `isError: true` (MCP) o un error JSON-RPC indican una llamada incorrecta; el mensaje explica cómo corregirla.

## 9. Persistencia y concurrencia

- Los comandos de una sola petición (`new`, `check`, `hint`, etc.) guardan la sesión en `~/.math-lab/session.json` para que el progreso continúe entre invocaciones. Use `--state` para otro archivo o `--no-state` para no persistir.
- `rpc` y `mcp` mantienen la sesión en memoria durante la vida del proceso. Con `--state` (o `MATH_LAB_STATE`) también la persisten.
- La escritura es atómica (archivo temporal y renombrado). No está pensada para que varios procesos escriban simultáneamente el mismo archivo; asigne un archivo distinto a cada proceso concurrente.
- La sesión guarda como máximo los 200 ejercicios usados más recientemente y los 50 últimos registros de historial.
- Para mover el progreso entre la web y la terminal, o entre equipos, use `export` e `import` (véase [ProgressFile](#progressfile-e-importview)).
