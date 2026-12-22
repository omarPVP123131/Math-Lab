// Mini lenguaje imperativo común a C, C++ y Java: los generadores de Programación construyen un
// programa con este árbol, lo escriben en los tres lenguajes y lo ejecutan con el intérprete de abajo
// para obtener la salida y los valores finales. Solo admite construcciones con el mismo significado en
// los tres lenguajes: el intérprete rechaza lo que en alguno no compila (asignar un double a un int,
// una condición que no es booleana, % con decimales) o no está definido (desbordamiento, i = i++).
import { Q } from '../../core/numbers/rational';
import type { BaseLang, CodeLang, CodeListing } from '../types';
import { emitPython, NoPython } from './python';
import { emitRust, NoRust } from './rust';
import { emitPseudo, NoPseudo } from './pseudo';
import { markAs, mk, mkc } from './marks';

/** Lenguajes del emisor común (Python y Rust tienen su propio emisor: python.ts y rust.ts). */
export type Lang = BaseLang;
export const LANGS: readonly Lang[] = ['c', 'cpp', 'java'];
export const LANG_LABEL: Record<CodeLang, string> = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' };

export type Ty = 'int' | 'double' | 'char';
export type BinOp = '+' | '-' | '*' | '/' | '%' | '<' | '<=' | '>' | '>=' | '==' | '!=' | '&&' | '||';
export type Expr =
  | { k: 'lit'; t: Ty; v: Q }
  | { k: 'var'; name: string }
  | { k: 'bin'; op: BinOp; a: Expr; b: Expr }
  | { k: 'neg'; a: Expr }
  | { k: 'not'; a: Expr }
  | { k: 'cast'; t: Ty; a: Expr }
  | { k: 'inc'; name: string; op: '++' | '--'; post: boolean }
  /** llamada a una función que devuelve un valor de tipo `t` */
  | { k: 'call'; f: string; args: Expr[]; t: Ty }
  /** elemento de un arreglo de int: a[i] */
  | { k: 'idx'; name: string; i: Expr }
  /** variable compartida (C y C++: int a; Java: int[] a = {…}, que se usa como a[0]) */
  | { k: 'bvar'; name: string }
  /** lo apuntado: *p o *(p + i) en C y C++; p[0] o p[i] en Java */
  | { k: 'deref'; name: string; i?: Expr }
  /** parámetro por referencia: *x en C (apuntador), x en C++ (referencia), x[0] en Java */
  | { k: 'rvar'; name: string }
  /** argumento por referencia: &a en C, a en C++ y Java */
  | { k: 'rarg'; name: string }
  /** ¿apuntan al mismo lugar? p == q */
  | { k: 'peq'; a: string; b: string }
  /** elemento de una matriz de int: m[i][j] */
  | { k: 'idx2'; name: string; i: Expr; j: Expr }
  /** carácter de una cadena: s[i] en C y C++, s.charAt(i) en Java */
  /** s[i]; con `nul` (código del alumno en C y C++), s[longitud] es el '\0' del final */
  | { k: 'chr'; name: string; i: Expr; nul?: boolean }
  /** longitud de una cadena: strlen(s) en C, s.length() en C++ y Java */
  | { k: 'len'; name: string }
  /** longitud de un arreglo: len(a) en el código del alumno en Python */
  | { k: 'alen'; name: string }
  /** campo de un objeto: p.x, g[i].x, r->x (apuntador en C), x (dentro de un método) */
  | { k: 'fld'; o: ORef; f: string }
  /** argumento estructura por valor: p en C y C++; en Java, new Punto(p.x, p.y) si `jcopy` (si no, la referencia) */
  | { k: 'sval'; o: ORef; st: string; jcopy: boolean }
  /** argumento estructura por referencia: &p en C, p en C++ y Java */
  | { k: 'sref'; o: ORef }
  /** llamada a un método que devuelve int: c.saldoCon(5) en C++ y Java, saldoCon(&c, 5) en C */
  | { k: 'mcall'; o: ORef; m: string; args: Expr[] }
  /** Programación 2: campo entero de un nodo, p->dato (p.dato en Java y Python) */
  | { k: 'nf'; p: PExpr; f: string }
  /** ¿dos apuntadores señalan al mismo nodo? p == NULL, p != q */
  | { k: 'pcmp'; a: PExpr; b: PExpr; op: '==' | '!=' }
  /** un apuntador como argumento de una función o como valor de return */
  | { k: 'pa'; p: PExpr }
  /**
   * Archivos (0.65.0), solo en el código del alumno: el siguiente entero del archivo `h` (nextInt() en Java,
   * int(h.readline()) en Python) y si queda alguno (hasNextInt() en Java). Los listados generados leen con fread y feach.
   */
  | { k: 'fnext'; h: string }
  | { k: 'fhas'; h: string }
  /**
   * Registros con nombres (0.66.0): una cadena que cambia (declarada con `str` y `cap`) dentro de lo que se imprime
   * o se escribe, y la comparación de dos cadenas, o de una con un texto fijo (`lit`): strcmp(a, b) == 0 en C,
   * a == b en C++, Python y Rust, a.equals(b) en Java.
   */
  | { k: 'svar'; name: string }
  | { k: 'scmp'; a: string; b: string; lit?: boolean; op: '==' | '!=' }
  /**
   * Archivos binarios (0.66.0, solo C y C++): la posición en bytes del archivo `h` (ftell(h); h.tellg() o h.tellp()),
   * el tamaño de una estructura (sizeof(struct P); sizeof(P)) y si una lectura ya llegó al final (feof(h); h.eof()).
   */
  | { k: 'ftell'; h: string }
  | { k: 'sizeof'; st: string }
  | { k: 'feof'; h: string }
  /**
   * Listas (Programación 3, Unidad 4, 0.77.0): el elemento i de una lista de int (v.at(i) en C++, v.get(i) en Java,
   * v[i] en Python y Rust; fuera de rango, el programa se detiene con una excepción o un pánico) y su tamaño
   * (v.size(), len(v), v.len()).
   */
  | { k: 'lget'; name: string; i: Expr }
  | { k: 'lsize'; name: string }
  /**
   * Mapas y conjuntos (Programación 3, Unidad 4, 0.78.0), de int, ordenados: map / TreeMap / dict / BTreeMap y set /
   * TreeSet / set / BTreeSet. El valor de una clave (m.at(k), m.get(k), m[k], m[&k]; si no está, el programa se
   * detiene), si la clave está (m.count(k) > 0, containsKey, k in m, contains_key), si el elemento está en el conjunto
   * y los tamaños.
   */
  | { k: 'dget'; name: string; key: Expr }
  | { k: 'dhas'; name: string; key: Expr }
  | { k: 'dsize'; name: string }
  | { k: 'chas'; name: string; e: Expr }
  | { k: 'csize'; name: string };

/**
 * Apuntador a un nodo (Programación 2, desde 0.60.0): NULL, una variable apuntador, el enlace de un nodo
 * (p->sig), un nodo nuevo con todos sus campos (los enteros y después los enlaces, en el orden de la definición;
 * crearNodo(…) en C, new Nodo{…} en C++, new Nodo(…) en Java, Nodo(…) en Python) o lo que regresa una función.
 */
export type PExpr =
  | { k: 'null' }
  | { k: 'pv'; name: string }
  | { k: 'pl'; p: PExpr; f: string }
  | { k: 'pnew'; st: string; args: Expr[] }
  | { k: 'pcall'; f: string; args: Expr[] };

/**
 * Objeto (estructura) al que se refiere una expresión: una variable, un elemento de un arreglo de estructuras
 * (`i`), un apuntador o referencia (`via: 'ptr'`: r->x en C, r.x en C++ y Java) o el objeto del método actual
 * (`via: 'self'`: en C, el parámetro apuntador `obj`, como c->saldo; en C++ y Java, el campo solo).
 */
/**
 * Con `via: 'super'` (herencia, 0.71.0), `obj` es la clase base y la llamada usa su versión del método sobre el objeto
 * actual: Cuenta::retira(m) en C++, super.retira(m) en Java, super().retira(m) en Python; con el nombre de la base como
 * método, es la llamada a su constructor (la lista de inicialización en C++, super(…) en Java, super().__init__(…) en
 * Python), que va como primera instrucción del constructor de la clase hija.
 */
/**
 * `via: 'attr'` (0.79.0): el objeto al que se refiere un atributo del objeto del método (`refs`): this->d en C++,
 * this.d o d en Java, self.__d en Python, self.d en Rust. `obj` es el nombre del atributo.
 */
export interface ORef { obj: string; i?: Expr; via?: 'ptr' | 'self' | 'ref' | 'super' | 'attr' }
/**
 * Estructura con campos int. En C es un struct y sus métodos son funciones que reciben un apuntador
 * (`self`, como `struct Cuenta *c`); en C++, un struct (o una clase con todo público, si `cls`) con funciones
 * miembro; en Java, una clase anidada con constructor.
 */
export interface StructDef { name: string; fields: string[]; methods?: Func[]; cls?: boolean; self?: string; links?: string[]; /** constructor propio (0.68.0): un método void con el nombre de la clase; sus objetos se crean con onew */ ctor?: Func;
  /** atributos privados (0.69.0): solo los usan el constructor y los métodos de la clase */ priv?: boolean;
  /**
   * Herencia (0.71.0): la clase base (definida antes en el programa). `fields` lleva primero los campos de la base y
   * después los propios; los métodos que no define se buscan en la base. Un método que una clase hija vuelve a
   * definir se escribe `virtual` en la base (y `override` en la hija) en C++, con `@Override` en Java.
   */
  base?: string;
  /** atributos protegidos (0.71.0): los usan también los métodos de las clases hijas (en Python, self._saldo) */ prot?: boolean;
  /**
   * Polimorfismo en C++ (0.72.0): métodos que esta clase declara sin `virtual` aunque una hija los redefina. Una llamada
   * a uno de ellos usa la versión de la clase con que se declaró la variable (o la del método, para this), sin enlace
   * dinámico; la hija no lleva `override`.
   */
  nv?: string[];
  /**
   * Interfaz (Programación 3, 0.74.0): sin atributos ni constructor, con todos sus métodos abstractos. En C++ es una
   * clase con solo métodos virtuales puros; en Java, `interface` (las clases que la implementan dicen `implements`); en
   * Python, una clase de `ABC`; en Rust, un trait (`impl Figura for Cuadrado`). Una clase con algún método abstracto
   * sin implementar (propio o heredado) es abstracta: no se pueden crear sus objetos.
   */
  iface?: boolean;
  /**
   * Atributos que se refieren a un objeto (Programación 3, 0.79.0), privados y después de los int: Descuento *d; en
   * C++, Descuento d; en Java, self.__d en Python, d: &'a dyn Descuento en Rust. Se les da valor con refset (con un
   * parámetro por referencia del constructor o de un método) y sus métodos se llaman con oattr(nombre).
   */
  refs?: { name: string; st: string }[];
  /**
   * Listas de referencias a objetos (Programación 3, 0.85.0, patrón observador), privadas y vacías al crear el objeto:
   * vector<Observador *> obs; en C++, ArrayList<Observador> obs = new ArrayList<>(); en Java, self.__obs = [] en Python,
   * obs: Vec<&'a dyn Observador> en Rust. Se les agrega un objeto con lrefadd y se recorren con lreffor.
   */
  lrefs?: { name: string; st: string }[] }

export type AsgOp = '=' | '+=' | '-=' | '*=' | '/=' | '%=';
export type Stmt =
  | { k: 'decl'; t: TyG; vars: { name: string; init?: Expr }[] }
  | { k: 'set'; name: string; op: AsgOp; e: Expr }
  | { k: 'step'; name: string; op: '++' | '--'; pre?: boolean }
  | { k: 'print'; parts: (string | Expr)[]; nl: boolean }
  /** lee un entero del teclado y lo guarda en la variable (Leer x; scanf, cin, Scanner, input()); los datos van en RunOptions.input */
  | { k: 'read'; name: string }
  | { k: 'if'; c: Expr; then: Stmt[]; els?: Stmt[] }
  | { k: 'while'; c: Expr; body: Stmt[]; trace?: Trace }
  | { k: 'do'; body: Stmt[]; c: Expr; trace?: Trace }
  | { k: 'for'; init?: Stmt; c: Expr; upd?: Stmt; body: Stmt[]; trace?: Trace }
  | { k: 'break' }
  | { k: 'continue' }
  | { k: 'switch'; e: Expr; cases: { labels: number[]; dflt?: boolean; body: Stmt[] }[] }
  | { k: 'ret'; e?: Expr }
  /** llamada como instrucción (función void, o se descarta el valor) */
  | { k: 'exec'; f: string; args: Expr[] }
  /** arreglo de int con valores iniciales, o de `size` ceros (`sizeE`: tamaño calculado, como [0] * n en Python) */
  | { k: 'arr'; name: string; init?: number[]; size?: number; sizeE?: Expr }
  /**
   * cadena (char[] en C, string en C++, String en Java); solo se lee. Con `cap` (0.66.0) cambia: se lee de un archivo
   * o se copia (sset), y en C es un char[cap] (el texto tiene a lo más cap - 1 letras). Con `cap` y sin valor
   * (value ''), se declara sin valor y usarla antes de darle uno detiene el programa.
   */
  | { k: 'str'; name: string; value: string; cap?: number }
  /** copia una cadena en otra (0.66.0): strcpy(a, b) en C; a = b en C++, Java y Python; a = b.clone() en Rust */
  | { k: 'sset'; name: string; from: string }
  | { k: 'aset'; name: string; i: Expr; op: AsgOp; e: Expr }
  | { k: 'astep'; name: string; i: Expr; op: '++' | '--' }
  /** matriz de int de rows × cols, con valores iniciales o de ceros */
  | { k: 'mat'; name: string; rows: number; cols: number; init?: number[][] }
  | { k: 'mset'; name: string; i: Expr; j: Expr; op: AsgOp; e: Expr }
  | { k: 'mstep'; name: string; i: Expr; j: Expr; op: '++' | '--' }
  /** declara una variable compartida (ver bvar) */
  | { k: 'box'; name: string; init: Expr }
  | { k: 'bset'; name: string; op: AsgOp; e: Expr }
  /**
   * apuntador: int *p = &a (how 'addr', a es una variable compartida), int *p = a (how 'name': a es un arreglo
   * u otro apuntador); en Java, int[] p = a. Con decl: false es una reasignación (p = &b; p = q).
   */
  | { k: 'ptr'; name: string; to: string; how: 'addr' | 'name'; decl: boolean }
  /** *p = e, *(p + i) = e (Java: p[0] = e, p[i] = e) */
  | { k: 'dset'; name: string; i?: Expr; op: AsgOp; e: Expr }
  /** asignación a un parámetro por referencia: *x = e (C), x = e (C++), x[0] = e (Java) */
  | { k: 'rset'; name: string; op: AsgOp; e: Expr }
  | { k: 'rstep'; name: string; op: '++' | '--' }
  /** struct Punto p = {1, 2}; (C), Punto p = {1, 2}; (C++), Punto p = new Punto(1, 2); (Java) */
  | { k: 'sdecl'; st: string; name: string; init: Expr[] }
  /** arreglo de estructuras con valores iniciales: struct Alumno g[] = {{1, 80}, …}; Alumno[] g = {new Alumno(1, 80), …}; */
  | { k: 'sarr'; st: string; name: string; init: number[][] }
  | { k: 'fset'; o: ORef; f: string; op: AsgOp; e: Expr }
  | { k: 'fstep'; o: ORef; f: string; op: '++' | '--' }
  /** copia: struct Punto q = p; (C y C++ copian los campos); en Java, Punto q = new Punto(p.x, p.y); */
  | { k: 'scopy'; st: string; to: ORef; from: ORef; decl: boolean }
  /** otro nombre para el mismo objeto: struct Punto *r = &p; (C), Punto &r = p; (C++), Punto r = p; (Java) */
  | { k: 'salias'; st: string; name: string; to: ORef }
  /** intercambio de dos elementos de un arreglo de estructuras con una variable temporal */
  | { k: 'sswap'; st: string; name: string; i: Expr; j: Expr; tmp: string }
  /** llamada a un método como instrucción */
  | { k: 'mexec'; o: ORef; m: string; args: Expr[] }
  /**
   * Objeto creado con el constructor de su clase (0.68.0): Cuenta a(1, 50); (C++), Cuenta a = new Cuenta(1, 50);
   * (Java), a = Cuenta(1, 50) (Python), let a = Cuenta::new(1, 50); (Rust); en C, struct Cuenta a; y la función
   * iniciarCuenta(&a, 1, 50).
   */
  | { k: 'onew'; st: string; name: string; args: Expr[] }
  /**
   * Variable que se refiere a un objeto o a ninguno (0.68.0): Cuenta *e = nullptr; o e = &a; (C++), Cuenta e = null;
   * (Java), e = None (Python). Se usa con rref(e). `to`: el objeto (una variable) o null.
   */
  | { k: 'oset'; st: string; name: string; to: string | null; decl: boolean }
  /**
   * Arreglo de referencias a objetos (0.72.0): Cuenta *cs[] = {&a, &b}; (C++), Cuenta[] cs = {a, b}; (Java),
   * cs = [a, b] (Python). Cada elemento es el mismo objeto que la variable (puede ser de una clase hija); se usa con
   * relem(cs, i).
   */
  | { k: 'rarr'; st: string; name: string; to: string[] }
  /** (0.79.0) refset: dentro de un método o del constructor, el atributo `f` (de refs) se refiere al objeto `to` (un parámetro S&). */
  | { k: 'refset'; f: string; to: string }
  /** (0.85.0) Dentro de un método: agrega al final de la lista de referencias `f` (de lrefs) el objeto `to` (un parámetro S&). */
  | { k: 'lrefadd'; f: string; to: string }
  /**
   * (0.85.0) Para cada objeto de la lista de referencias `f`, en orden: for (Observador *o : obs) en C++, for (Observador
   * o : obs) en Java, for o in self.__obs en Python, for o in &self.obs en Rust. Dentro, `x` se usa con rref(x).
   */
  | { k: 'lreffor'; x: string; f: string; st: string; body: Stmt[] }
  /**
   * (0.79.0) En una función fábrica (ret 'O'): crea un objeto de la clase `st` y lo regresa. return new Cuadrado(x);
   * en C++ y Java, return Cuadrado(x) en Python, return Box::new(Cuadrado::new(x)); en Rust.
   */
  | { k: 'retnew'; st: string; args: Expr[] }
  /**
   * (0.79.0) Variable de la clase `st` (una interfaz) con el objeto que regresa la función fábrica `f`: Figura *x =
   * crea(1, 3); en C++ (y delete x; al final de main), Figura x = crea(1, 3); en Java, x = crea(1, 3) en Python,
   * let x = crea(1, 3); en Rust (un Box<dyn Figura>). Se usa con rref(x).
   */
  | { k: 'ofact'; st: string; name: string; f: string; args: Expr[] }
  /** Programación 2: struct Nodo *p = …; (Nodo *p en C++, Nodo p en Java, p = … en Python) */
  | { k: 'pdecl'; st: string; name: string; init?: PExpr }
  /** p = …; (otro apuntador, NULL, un nodo nuevo, p->sig) */
  | { k: 'pset'; name: string; e: PExpr }
  /** p->sig = …; */
  | { k: 'lset'; p: PExpr; f: string; e: PExpr }
  /** p->dato = …; (o +=, -=…) */
  | { k: 'nset'; p: PExpr; f: string; op: AsgOp; e: Expr }
  /** free(p); en C, delete p; en C++ (Java, Python y Rust liberan solos: no se escribe) */
  | { k: 'free'; p: PExpr }
  /**
   * Archivos de texto (Programación 2, Unidad 5, 0.65.0). Abre el archivo `path` (o, con `pvar`, el que nombra la
   * cadena `path`, un parámetro) en la variable `h`: para leer ('r'), para escribir desde cero ('w', lo borra) o para
   * agregar al final ('a'). FILE *h = fopen(…) en C; ifstream / ofstream en C++; Scanner o PrintWriter en Java;
   * h = open(…) en Python; en Rust, las líneas de un BufReader o un BufWriter.
   */
  | { k: 'fopen'; h: string; path: string; pvar?: boolean; mode: FMode; /** archivo binario (0.66.0): "rb", "wb", "ab", "r+b" */ bin?: boolean }
  /** fclose(h); h.close(); drop(h) en Rust: lo escrito se guarda en el disco al cerrar */
  | { k: 'fclose'; h: string }
  /** escribe en el archivo, como print: fprintf, <<, h.print/println, print(…, file=h), write!/writeln! */
  | { k: 'fprint'; h: string; parts: (string | Expr)[]; nl: boolean }
  /**
   * lee un renglón con un entero por cada nombre: fscanf(h, "%d %d", &a, &b); h >> a >> b; a = h.nextInt(); …
   * Con `rec` (0.66.0, archivo binario), lee una estructura completa: fread(&p, sizeof(struct P), 1, h); h.read((char *) &p, sizeof(P)).
   */
  | { k: 'fread'; h: string; names: string[]; rec?: FRec; /** renglón completo (Python del alumno, 0.67.0) */ line?: FLine }
  /**
   * mientras quede un renglón: lo lee en `names` y ejecuta el cuerpo (while (fscanf(…) == 1), while (h >> x), for linea in h).
   * Con `rec` (0.66.0), mientras se lea una estructura completa: while (fread(&p, …, 1, h) == 1), while (h.read(…)).
   */
  | { k: 'feach'; h: string; names: string[]; body: Stmt[]; rec?: FRec; line?: FLine }
  /** escribe una estructura completa en un archivo binario (0.66.0): fwrite(&p, sizeof(struct P), 1, h); h.write((char *) &p, sizeof(P)) */
  | { k: 'fwrite'; h: string; rec: FRec }
  /**
   * mueve la posición de un archivo binario (0.66.0): fseek(h, e, SEEK_SET / SEEK_CUR / SEEK_END); en C++, seekg (antes
   * de leer) o seekp (antes de escribir, `w`).
   */
  | { k: 'fseek'; h: string; e: Expr; from: 'set' | 'cur' | 'end'; w?: boolean }
  /**
   * Excepciones (Programación 3, Unidad 2, 0.75.0): lanza un objeto nuevo de la clase de excepción `ex` (una de
   * Program.excs): throw Ex(); en C++, throw new Ex(); en Java, raise Ex() en Python.
   */
  | { k: 'throw'; ex: string }
  /**
   * try con sus bloques catch (en orden; el primero cuya clase es la de la excepción o una de sus bases la atrapa;
   * `ex` null: cualquier excepción, catch (const exception &e) / catch (Exception e) / except Exception) y, si lo hay,
   * finally (se ejecuta siempre al salir del try; C++ no lo tiene y se escribe con catch (...) y throw;).
   */
  | { k: 'try'; body: Stmt[]; catches: Catch[]; fin?: Stmt[] }
  /** vuelve a lanzar la excepción atrapada (dentro de un catch): throw; en C++, throw e; en Java, raise en Python */
  | { k: 'rethrow'; v: string }
  /** imprime un texto y el mensaje de la excepción atrapada en `v` (e.what(), e.getMessage(), str(e)) */
  | { k: 'pexc'; pre: string; v: string }
  /**
   * Listas (Programación 3, Unidad 4, 0.77.0): una lista de int que crece y se encoge (vector<int> en C++,
   * ArrayList<Integer> en Java, una lista en Python, Vec<i32> en Rust), con sus valores iniciales (quizá ninguno).
   */
  | { k: 'list'; name: string; init: number[] }
  /** agrega un valor al final (push_back, add, append, push) o, con `i`, en la posición i, recorriendo los de después (insert, add(i, x)) */
  | { k: 'ladd'; name: string; e: Expr; i?: Expr }
  /** quita el elemento de la posición i y recorre los de después (erase, remove(i), del v[i], remove(i)) */
  | { k: 'ldel'; name: string; i: Expr }
  /** cambia el elemento i: v.at(i) = x; v.set(i, x); v[i] = x */
  | { k: 'lput'; name: string; i: Expr; e: Expr }
  /** para cada elemento x de la lista, en orden: for (int x : v); for x in v; for &x in &v (sin cambiar la lista) */
  | { k: 'lfor'; x: string; name: string; body: Stmt[] }
  /** Mapas (0.78.0): un mapa de int a int, vacío: map<int, int> m; TreeMap<Integer, Integer>; {}; BTreeMap<i32, i32> */
  | { k: 'dnew'; name: string }
  /** guarda el valor de una clave (si ya estaba, lo reemplaza): m[k] = x; m.put(k, x); m[k] = x; m.insert(k, x) */
  | { k: 'dput'; name: string; key: Expr; e: Expr }
  /** suma 1 al valor de la clave (0 si no estaba): m[k]++; put(k, getOrDefault(k, 0) + 1); m.get(k, 0) + 1; entry().or_insert(0) */
  | { k: 'dinc'; name: string; key: Expr }
  /** quita la clave (que debe estar): m.erase(k); m.remove(k); del m[k]; m.remove(&k) */
  | { k: 'ddel'; name: string; key: Expr }
  /** para cada clave k y su valor v, de la clave menor a la mayor */
  | { k: 'dfor'; kx: string; vx: string; name: string; body: Stmt[] }
  /** Conjuntos (0.78.0): un conjunto de int con sus valores iniciales (los repetidos cuentan una vez) */
  | { k: 'cnew'; name: string; init: number[] }
  /** agrega un elemento (si ya estaba, no cambia): insert, add, add, insert */
  | { k: 'cadd'; name: string; e: Expr }
  /** quita un elemento (si no estaba, no pasa nada): erase, remove, discard, remove(&x) */
  | { k: 'cdel'; name: string; e: Expr }
  /** para cada elemento, del menor al mayor */
  | { k: 'cfor'; x: string; name: string; body: Stmt[] };
/** Un bloque catch (0.75.0): la clase que atrapa (null: cualquiera), el nombre de la variable y su cuerpo. */
export interface Catch { ex: string | null; v: string; body: Stmt[] }
/**
 * Clase de excepción (0.75.0): su nombre, su base (otra de las del programa; sin base hereda de exception en C++,
 * RuntimeException en Java y Exception en Python) y su mensaje (what(), getMessage(), __str__).
 */
export interface ExcDef { name: string; base?: string; msg: string }
/**
 * Lectura por renglón del código del alumno en Python (0.67.0): cada lectura toma un renglón completo (readline, o una
 * vuelta de for linea in h). 'exact': deben ser justo esos valores (int(linea), map(int, linea.split())); 'prefix':
 * los primeros del renglón (campos[0], campos[1]…), y el resto se ignora.
 */
export type FLine = 'exact' | 'prefix';
/** La estructura que se lee o se escribe en un archivo binario: la variable (o el elemento de un arreglo) y su tipo. */
export interface FRec { o: ORef; st: string }
/** Modo de un archivo: leer, escribir (desde cero) o agregar al final; `u` (0.66.0, solo binario, "r+b"): leer y modificar. */
export type FMode = 'r' | 'w' | 'a' | 'u';

/** Tipo de un parámetro: escalar, arreglo de int (se pasa su dirección o referencia) o cadena. */
/** `int&`: int por referencia (int *x en C, int &x en C++, int[] x en Java). */
/** `S`, `S&` y `S[]`: estructura `st` por valor, por referencia (struct X *p en C, X &p en C++, X p en Java) y arreglo de estructuras. */
/** `P`: apuntador a un nodo de la estructura `st` (Programación 2). */
/** `T` (Programación 3, 0.76.0): el parámetro de tipo de una función genérica (`tp`). */
export type TyG = Ty | 'T';
export type ParamTy = TyG | 'int[]' | 'int[][]' | 'string' | 'int&' | 'S' | 'S&' | 'S[]' | 'P';

/** Función: los parámetros se pasan por valor (los tres lenguajes copian los int y double). */
/** `cols`: número de columnas de un parámetro matriz (C y C++ lo exigen en la declaración: `int m[][3]`). */
export interface Param { t: ParamTy; name: string; cols?: number; st?: string }
/** `ret: 'P'`: regresa un apuntador a un nodo de la estructura `rst`. */
/**
 * `abs` (Programación 3, 0.74.0): método abstracto, sin cuerpo: `virtual int area() = 0;` en C++, `abstract int area();`
 * en Java (en una interfaz, `int area();`), `@abstractmethod` en Python y, en un trait de Rust, `fn area(&self) -> i32;`.
 */
/**
 * `tp` (Programación 3, 0.76.0): función genérica con el parámetro de tipo `T`: `template <typename T>` en C++,
 * `static <T extends Comparable<T>>` en Java y `fn f<T: PartialOrd + Copy>` en Rust (Python no escribe tipos). Al
 * llamarla, T toma el tipo de los argumentos (todos los de tipo T deben ser del mismo).
 */
export interface Func { name: string; /** 'O' (0.79.0): regresa un objeto nuevo de una clase hija de `rst` (una fábrica) */ ret: TyG | 'void' | 'P' | 'O'; rst?: string; params: Param[]; body: Stmt[]; abs?: boolean; tp?: boolean }
/** Programa con funciones, que se escriben antes de main (en C, cada una después de las que llama). */
export interface Program { funcs: Func[]; main: Stmt[]; structs?: StructDef[]; /** clases de excepción (0.75.0) */ excs?: ExcDef[] }

/** Variables que se registran cada vez que se evalúa la condición de un ciclo (tabla de rastreo). */
export interface Trace { id: string; vars: string[]; arrs?: string[] }

// ── Constructores breves ────────────────────────────────────────────────────────────────────────
export const int = (v: number): Expr => ({ k: 'lit', t: 'int', v: Q.of(v) });
/** Literal double: `dbl(5, 2)` es 2.5. */
export const dbl = (n: number, d = 1): Expr => ({ k: 'lit', t: 'double', v: Q.of(n, d) });
export const v = (name: string): Expr => ({ k: 'var', name });
export const bin = (op: BinOp, a: Expr, b: Expr): Expr => ({ k: 'bin', op, a, b });
export const neg = (a: Expr): Expr => ({ k: 'neg', a });
export const not = (a: Expr): Expr => ({ k: 'not', a });
export const cast = (t: Ty, a: Expr): Expr => ({ k: 'cast', t, a });
export const inc = (name: string, op: '++' | '--', post: boolean): Expr => ({ k: 'inc', name, op, post });
export const decl = (t: Ty, ...vars: [string, Expr?][]): Stmt => ({ k: 'decl', t, vars: vars.map(([name, init]) => (init ? { name, init } : { name })) });
export const set = (name: string, e: Expr, op: AsgOp = '='): Stmt => ({ k: 'set', name, op, e });
export const step = (name: string, op: '++' | '--' = '++', pre = false): Stmt => ({ k: 'step', name, op, ...(pre ? { pre } : {}) });
export const print = (nl: boolean, ...parts: (string | Expr)[]): Stmt => ({ k: 'print', parts, nl });
export const read = (name: string): Stmt => ({ k: 'read', name });
export const call = (f: string, ...args: Expr[]): Expr => ({ k: 'call', f, args, t: 'int' });
export const ret = (e?: Expr): Stmt => (e ? { k: 'ret', e } : { k: 'ret' });
export const exec = (f: string, ...args: Expr[]): Stmt => ({ k: 'exec', f, args });
/** Excepciones (0.75.0): throw, try / catch / finally, throw; y el mensaje de la excepción atrapada. */
export const thr = (ex: string): Stmt => ({ k: 'throw', ex });
export const tryS = (body: Stmt[], catches: Catch[], fin?: Stmt[]): Stmt => ({ k: 'try', body, catches, ...(fin ? { fin } : {}) });
/**
 * (0.75.0) Copias de nodos → el original. El bloque finally se ejecuta por dos caminos (sin excepción y cuando sale una),
 * que C++ escribe en dos lugares; el intérprete ejecuta en el segundo una copia (finEsc), que en C++ tiene sus propias
 * líneas y en Java y Python usa las del original (el rastreo la busca aquí).
 */
export const TWIN = new WeakMap<object, object>();
const FIN_ESC = new WeakMap<object, Stmt[]>();
function twinCopy<T>(x: T): T {
  if (Array.isArray(x)) return x.map(twinCopy) as T;
  if (!x || typeof x !== 'object') return x;
  const o = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, twinCopy(v)]));
  TWIN.set(o, x);
  return o as T;
}
/** La copia del finally de un try que se ejecuta cuando sale una excepción (siempre la misma). */
export function finEsc(s: { fin?: Stmt[] }): Stmt[] {
  let f = FIN_ESC.get(s);
  if (!f) { f = twinCopy(s.fin ?? []); TWIN.set(f, s.fin ?? []); FIN_ESC.set(s, f); }
  return f;
}
export const ctch = (ex: string | null, body: Stmt[], v = 'e'): Catch => ({ ex, v, body });
export const rethrow = (v = 'e'): Stmt => ({ k: 'rethrow', v });
export const pexc = (pre: string, v = 'e'): Stmt => ({ k: 'pexc', pre, v });
/** ¿Se imprime el mensaje de la excepción `v` en estas instrucciones? (si no, en C++ el catch no le pone nombre) */
export function readsExc(x: unknown, v: string): boolean {
  if (!x || typeof x !== 'object') return false;
  if (Array.isArray(x)) return x.some(y => readsExc(y, v));
  const o = x as Record<string, unknown>;
  return (o.k === 'pexc' && o.v === v) || Object.values(o).some(y => readsExc(y, v));
}
/** Los bloques de un try (0.75.0): el cuerpo, el de cada catch y el finally. */
export const tryBodies = (s: Extract<Stmt, { k: 'try' }>): Stmt[][] => [s.body, ...s.catches.map(c => c.body), ...(s.fin ? [s.fin] : [])];
/** Archivos (0.65.0): abrir (con `pvar`, el nombre está en la variable `path`), cerrar, escribir, leer un renglón y recorrerlos. */
export const fopen = (h: string, path: string, mode: FMode, pvar = false): Stmt => ({ k: 'fopen', h, path, mode, ...(pvar ? { pvar: true } : {}) });
export const fclose = (h: string): Stmt => ({ k: 'fclose', h });
export const fprint = (h: string, nl: boolean, ...parts: (string | Expr)[]): Stmt => ({ k: 'fprint', h, parts, nl });
export const fread = (h: string, ...names: string[]): Stmt => ({ k: 'fread', h, names });
export const feach = (h: string, names: string[], body: Stmt[]): Stmt => ({ k: 'feach', h, names, body });
/** ¿Usa el programa archivos? */
export const usesFiles = (x: unknown): boolean => usesKinds(x, ['fopen']);
/** Archivos binarios (0.66.0). */
export const bopen = (h: string, path: string, mode: FMode): Stmt => ({ k: 'fopen', h, path, mode, bin: true });
export const bwrite = (h: string, st: string, o: ORef | string): Stmt => ({ k: 'fwrite', h, rec: { o: typeof o === 'string' ? obj(o) : o, st } });
export const bread = (h: string, st: string, o: ORef | string): Stmt => ({ k: 'fread', h, names: [], rec: { o: typeof o === 'string' ? obj(o) : o, st } });
export const beach = (h: string, st: string, o: ORef | string, body: Stmt[]): Stmt => ({ k: 'feach', h, names: [], body, rec: { o: typeof o === 'string' ? obj(o) : o, st } });
export const bseek = (h: string, e: Expr, from: 'set' | 'cur' | 'end' = 'set', w = false): Stmt => ({ k: 'fseek', h, e, from, ...(w ? { w: true } : {}) });
export const ftell = (h: string): Expr => ({ k: 'ftell', h });
export const sizeOf = (st: string): Expr => ({ k: 'sizeof', st });
export const feof = (h: string): Expr => ({ k: 'feof', h });
/** ¿Usa archivos binarios? (solo C y C++) */
export const usesBinary = (x: unknown): boolean => usesKinds(x, ['fwrite', 'fseek', 'ftell', 'sizeof', 'feof']) || hasBinOpen(x);
/** Un fopen binario en cualquier parte (el árbol tiene literales BigInt: no se puede pasar por JSON). */
function hasBinOpen(x: unknown): boolean {
  if (!x || typeof x !== 'object') return false;
  if (Array.isArray(x)) return x.some(hasBinOpen);
  const o = x as Record<string, unknown>;
  return (o.k === 'fopen' && o.bin === true) || Object.values(o).some(hasBinOpen);
}
/** Por qué un programa con archivos binarios no tiene versión en Java, Python o Rust. */
export const NO_BINARY = 'guarda las estructuras en el archivo byte por byte, tal como están en la memoria, y ese lenguaje no tiene una forma equivalente (habría que convertir cada campo en bytes, uno por uno)';
/** Cadena que cambia (0.66.0): `char nombre[20];` en C; sin valor si `value` es ''. */
export const sbuf = (name: string, value = '', cap = 20): Stmt => ({ k: 'str', name, value, cap });
export const sv = (name: string): Expr => ({ k: 'svar', name });
export const scmp = (a: string, op: '==' | '!=', b: string, lit = false): Expr => ({ k: 'scmp', a, b, op, ...(lit ? { lit: true } : {}) });
export const sset = (name: string, from: string): Stmt => ({ k: 'sset', name, from });
/** Nombres de las cadenas que cambian (los nombres son únicos en cada programa). */
export function strVars(x: unknown, out = new Set<string>()): Set<string> {
  if (!x || typeof x !== 'object') return out;
  if (Array.isArray(x)) { x.forEach(y => strVars(y, out)); return out; }
  const o = x as Record<string, unknown>;
  if (o.k === 'str' && o.cap !== undefined) out.add(o.name as string);
  Object.values(o).forEach(y => strVars(y, out));
  return out;
}
/** Cadenas que cambian en el programa que se está escribiendo (para fscanf, nextInt / next y los demás). */
let STRV = new Set<string>();
// Listas (0.77.0)
export const list = (name: string, init: number[] = []): Stmt => ({ k: 'list', name, init });
export const ladd = (name: string, e: Expr, i?: Expr): Stmt => ({ k: 'ladd', name, e, ...(i ? { i } : {}) });
export const ldel = (name: string, i: Expr): Stmt => ({ k: 'ldel', name, i });
export const lput = (name: string, i: Expr, e: Expr): Stmt => ({ k: 'lput', name, i, e });
export const lfor = (x: string, name: string, body: Stmt[]): Stmt => ({ k: 'lfor', x, name, body });
export const lget = (name: string, i: Expr): Expr => ({ k: 'lget', name, i });
export const lsize = (name: string): Expr => ({ k: 'lsize', name });
// Mapas y conjuntos (0.78.0)
export const dnew = (name: string): Stmt => ({ k: 'dnew', name });
export const dput = (name: string, key: Expr, e: Expr): Stmt => ({ k: 'dput', name, key, e });
export const dinc = (name: string, key: Expr): Stmt => ({ k: 'dinc', name, key });
export const ddel = (name: string, key: Expr): Stmt => ({ k: 'ddel', name, key });
export const dfor = (kx: string, vx: string, name: string, body: Stmt[]): Stmt => ({ k: 'dfor', kx, vx, name, body });
export const dget = (name: string, key: Expr): Expr => ({ k: 'dget', name, key });
export const dhas = (name: string, key: Expr): Expr => ({ k: 'dhas', name, key });
export const dsize = (name: string): Expr => ({ k: 'dsize', name });
export const cnew = (name: string, init: number[] = []): Stmt => ({ k: 'cnew', name, init });
export const cadd = (name: string, e: Expr): Stmt => ({ k: 'cadd', name, e });
export const cdel = (name: string, e: Expr): Stmt => ({ k: 'cdel', name, e });
export const cfor = (x: string, name: string, body: Stmt[]): Stmt => ({ k: 'cfor', x, name, body });
export const chas = (name: string, e: Expr): Expr => ({ k: 'chas', name, e });
export const csize = (name: string): Expr => ({ k: 'csize', name });
/** Los tamaños de las colecciones (0.78.0): v.size(), m.size(), s.size(). */
export const isSize = (e: Expr): e is Extract<Expr, { k: 'lsize' | 'dsize' | 'csize' }> => e.k === 'lsize' || e.k === 'dsize' || e.k === 'csize';
export const ch = (c: string): Expr => ({ k: 'lit', t: 'char', v: Q.of(c.charCodeAt(0)) });
export const at = (name: string, i: Expr): Expr => ({ k: 'idx', name, i });
export const chr = (name: string, i: Expr): Expr => ({ k: 'chr', name, i });
export const len = (name: string): Expr => ({ k: 'len', name });
export const arr = (name: string, init: number[]): Stmt => ({ k: 'arr', name, init });
export const zeros = (name: string, size: number): Stmt => ({ k: 'arr', name, size });
export const str = (name: string, value: string): Stmt => ({ k: 'str', name, value });
export const aset = (name: string, i: Expr, e: Expr, op: AsgOp = '='): Stmt => ({ k: 'aset', name, i, op, e });
export const astep = (name: string, i: Expr, op: '++' | '--' = '++'): Stmt => ({ k: 'astep', name, i, op });
export const at2 = (name: string, i: Expr, j: Expr): Expr => ({ k: 'idx2', name, i, j });
export const mat = (name: string, init: number[][]): Stmt => ({ k: 'mat', name, rows: init.length, cols: init[0].length, init });
export const mzeros = (name: string, rows: number, cols: number): Stmt => ({ k: 'mat', name, rows, cols });
export const mset = (name: string, i: Expr, j: Expr, e: Expr, op: AsgOp = '='): Stmt => ({ k: 'mset', name, i, j, op, e });
export const mstep = (name: string, i: Expr, j: Expr, op: '++' | '--' = '++'): Stmt => ({ k: 'mstep', name, i, j, op });
export const bvar = (name: string): Expr => ({ k: 'bvar', name });
export const deref = (name: string, i?: Expr): Expr => (i ? { k: 'deref', name, i } : { k: 'deref', name });
export const rvar = (name: string): Expr => ({ k: 'rvar', name });
export const rarg = (name: string): Expr => ({ k: 'rarg', name });
export const peq = (a: string, b: string): Expr => ({ k: 'peq', a, b });
export const box = (name: string, init: Expr): Stmt => ({ k: 'box', name, init });
export const bset = (name: string, e: Expr, op: AsgOp = '='): Stmt => ({ k: 'bset', name, op, e });
export const ptr = (name: string, to: string, how: 'addr' | 'name', decl = true): Stmt => ({ k: 'ptr', name, to, how, decl });
export const dset = (name: string, e: Expr, op: AsgOp = '=', i?: Expr): Stmt => (i ? { k: 'dset', name, i, op, e } : { k: 'dset', name, op, e });
export const rset = (name: string, e: Expr, op: AsgOp = '='): Stmt => ({ k: 'rset', name, op, e });
export const rstep = (name: string, op: '++' | '--' = '++'): Stmt => ({ k: 'rstep', name, op });
export const fn = (name: string, rt: Ty | 'void', params: [ParamTy, string, (number | string)?][], body: Stmt[]): Func => ({ name, ret: rt, params: params.map(([t, n, x]) => ({ t, name: n, ...(typeof x === 'number' ? { cols: x } : typeof x === 'string' ? { st: x } : {}) })), body });
// Estructuras y objetos.
export const obj = (name: string, i?: Expr): ORef => (i ? { obj: name, i } : { obj: name });
export const optr = (name: string): ORef => ({ obj: name, via: 'ptr' });
export const oself = (name: string): ORef => ({ obj: name, via: 'self' });
/** La versión de la clase base (0.71.0): osuper('Cuenta') con mexec o mcall; mexec(osuper('Cuenta'), 'Cuenta', …) llama a su constructor. */
export const osuper = (base: string): ORef => ({ obj: base, via: 'super' });
/** Campos que declara la propia clase (sin los heredados). */
export const ownFields = (d: StructDef, structs: ReadonlyMap<string, StructDef> | readonly StructDef[]): string[] => {
  if (!d.base) return d.fields;
  const m = Array.isArray(structs) ? new Map((structs as StructDef[]).map(x => [x.name, x])) : structs as ReadonlyMap<string, StructDef>;
  return d.fields.slice(m.get(d.base)?.fields.length ?? 0);
};
/** La clase y sus bases, de la propia a la más general. */
export const chainOf = (st: string, structs: ReadonlyMap<string, StructDef>): StructDef[] => {
  const out: StructDef[] = [];
  for (let d = structs.get(st); d && out.length < 20; d = d.base ? structs.get(d.base) : undefined) out.push(d);
  return out;
};
/**
 * Métodos abstractos que la clase `st` no implementa (Programación 3, 0.74.0): los abstractos de su cadena sin una
 * versión con cuerpo en ella o en una clase más cercana. Si hay alguno, la clase es abstracta.
 */
export const missingAbs = (st: string, structs: ReadonlyMap<string, StructDef>): string[] => {
  const chain = chainOf(st, structs);
  const out: string[] = [];
  chain.forEach((d, i) => {
    for (const m of d.methods ?? []) if (m.abs && !out.includes(m.name) && !chain.slice(0, i).some(x => (x.methods ?? []).some(y => y.name === m.name && !y.abs))) out.push(m.name);
  });
  return out;
};
/** ¿Es abstracta la clase? (una interfaz, o una clase con algún método abstracto sin implementar) */
export const isAbstract = (st: string, structs: ReadonlyMap<string, StructDef>): boolean => !!structs.get(st)?.iface || missingAbs(st, structs).length > 0;
/** La primera clase de la que se pueden crear objetos (sin métodos abstractos propios ni ser interfaz), para las notas. */
export const concreteOf = (sts: readonly StructDef[]): StructDef => { const m = new Map(sts.map(d => [d.name, d])); return sts.find(d => !isAbstract(d.name, m)) ?? sts[0]; };
/** ¿Es `st` la clase `of` o una de sus hijas? */
export const isSubclass = (st: string, of: string, structs: ReadonlyMap<string, StructDef>): boolean => chainOf(st, structs).some(d => d.name === of);
/** La clase que declara el campo f (la más general de la cadena que lo tiene). */
export const declarerOf = (st: string, f: string, structs: ReadonlyMap<string, StructDef>): StructDef | undefined => chainOf(st, structs).filter(d => d.fields.includes(f)).pop();
/** Una variable declarada con oset (0.68.0): e->saldo en C y C++, e.saldo en Java y Python. */
export const rref = (name: string): ORef => ({ obj: name, via: 'ref' });
export const onew = (st: string, name: string, ...args: Expr[]): Stmt => ({ k: 'onew', st, name, args });
export const oset = (st: string, name: string, to: string | null, decl = true): Stmt => ({ k: 'oset', st, name, to, decl });
/** Arreglo de referencias (0.72.0) y uno de sus elementos: cs[i]->m() en C++, cs[i].m() en Java y Python. */
export const rarr = (st: string, name: string, to: string[]): Stmt => ({ k: 'rarr', st, name, to });
export const relem = (name: string, i: Expr): ORef => ({ obj: name, i, via: 'ref' });
/** (0.79.0) Atributos que se refieren a objetos y funciones fábrica. */
export const oattr = (name: string): ORef => ({ obj: name, via: 'attr' });
export const refset = (f: string, to: string): Stmt => ({ k: 'refset', f, to });
export const lrefadd = (f: string, to: string): Stmt => ({ k: 'lrefadd', f, to });
export const lreffor = (x: string, f: string, st: string, body: Stmt[]): Stmt => ({ k: 'lreffor', x, f, st, body });
export const lrefOf = (st: string, f: string, structs: ReadonlyMap<string, StructDef>) => chainOf(st, structs).flatMap(d => d.lrefs ?? []).find(x => x.name === f);
export const retnew = (st: string, ...args: Expr[]): Stmt => ({ k: 'retnew', st, args });
export const ofact = (st: string, name: string, f: string, ...args: Expr[]): Stmt => ({ k: 'ofact', st, name, f, args });
/** La declaración del atributo `f` que se refiere a un objeto, en la clase `st` o en una de sus bases. */
export const refOf = (st: string, f: string, structs: ReadonlyMap<string, StructDef>) => chainOf(st, structs).flatMap(d => d.refs ?? []).find(x => x.name === f);
export const fld = (o: ORef | string, f: string): Expr => ({ k: 'fld', o: typeof o === 'string' ? obj(o) : o, f });
export const sval = (o: ORef | string, st: string, jcopy: boolean): Expr => ({ k: 'sval', o: typeof o === 'string' ? obj(o) : o, st, jcopy });
export const sref = (o: ORef | string): Expr => ({ k: 'sref', o: typeof o === 'string' ? obj(o) : o });
export const mcall = (o: ORef | string, m: string, ...args: Expr[]): Expr => ({ k: 'mcall', o: typeof o === 'string' ? obj(o) : o, m, args });
export const mexec = (o: ORef | string, m: string, ...args: Expr[]): Stmt => ({ k: 'mexec', o: typeof o === 'string' ? obj(o) : o, m, args });
export const sdecl = (st: string, name: string, init: Expr[]): Stmt => ({ k: 'sdecl', st, name, init });
export const sarr = (st: string, name: string, init: number[][]): Stmt => ({ k: 'sarr', st, name, init });
export const fset = (o: ORef | string, f: string, e: Expr, op: AsgOp = '='): Stmt => ({ k: 'fset', o: typeof o === 'string' ? obj(o) : o, f, op, e });
export const fstep = (o: ORef | string, f: string, op: '++' | '--' = '++'): Stmt => ({ k: 'fstep', o: typeof o === 'string' ? obj(o) : o, f, op });
export const scopy = (st: string, to: ORef | string, from: ORef | string, decl = true): Stmt => ({ k: 'scopy', st, to: typeof to === 'string' ? obj(to) : to, from: typeof from === 'string' ? obj(from) : from, decl });
export const salias = (st: string, name: string, to: ORef | string): Stmt => ({ k: 'salias', st, name, to: typeof to === 'string' ? obj(to) : to });
export const sswap = (st: string, name: string, i: Expr, j: Expr, tmp = 't'): Stmt => ({ k: 'sswap', st, name, i, j, tmp });
// Montón (Programación 2).
export const NUL: PExpr = { k: 'null' };
export const pv = (name: string): PExpr => ({ k: 'pv', name });
/** Enlace (o cadena de enlaces): pl(pv('p'), 'sig', 'sig') es p->sig->sig. */
export const pl = (p: PExpr | string, ...fs: string[]): PExpr => fs.reduce<PExpr>((a, f) => ({ k: 'pl', p: a, f }), typeof p === 'string' ? pv(p) : p);
export const pnew = (st: string, ...args: (Expr | PExpr)[]): PExpr => ({ k: 'pnew', st, args: args.map(toArg) });
export const pcall = (f: string, ...args: (Expr | PExpr)[]): PExpr => ({ k: 'pcall', f, args: args.map(toArg) });
export const pa = (p: PExpr | string): Expr => ({ k: 'pa', p: typeof p === 'string' ? pv(p) : p });
export const nf = (p: PExpr | string, f: string): Expr => ({ k: 'nf', p: typeof p === 'string' ? pv(p) : p, f });
export const pcmp = (a: PExpr | string, op: '==' | '!=', b: PExpr | string = NUL): Expr => ({ k: 'pcmp', a: typeof a === 'string' ? pv(a) : a, b: typeof b === 'string' ? pv(b) : b, op });
export const pdecl = (st: string, name: string, init?: PExpr | string): Stmt => (init ? { k: 'pdecl', st, name, init: typeof init === 'string' ? pv(init) : init } : { k: 'pdecl', st, name });
export const pset = (name: string, e: PExpr | string): Stmt => ({ k: 'pset', name, e: typeof e === 'string' ? pv(e) : e });
export const lset = (p: PExpr | string, f: string, e: PExpr | string): Stmt => ({ k: 'lset', p: typeof p === 'string' ? pv(p) : p, f, e: typeof e === 'string' ? pv(e) : e });
export const nset = (p: PExpr | string, f: string, e: Expr, op: AsgOp = '='): Stmt => ({ k: 'nset', p: typeof p === 'string' ? pv(p) : p, f, op, e });
export const free = (p: PExpr | string): Stmt => ({ k: 'free', p: typeof p === 'string' ? pv(p) : p });
const PKINDS = new Set(['null', 'pv', 'pl', 'pnew', 'pcall']);
/** Un apuntador como argumento: las expresiones enteras pasan tal cual. */
function toArg(a: Expr | PExpr): Expr { return PKINDS.has(a.k) ? { k: 'pa', p: a as PExpr } : a as Expr; }
/** ¿Usa el programa nodos (Programación 2)? */
export const usesHeap = (x: unknown): boolean => usesKinds(x, ['pdecl', 'pnew', 'P', 'nf', 'pa', 'pcmp']);

// ── Escritura del código ───────────────────────────────────────────────────────────────────────
const PREC: Record<BinOp, number> = { '*': 12, '/': 12, '%': 12, '+': 11, '-': 11, '<': 9, '<=': 9, '>': 9, '>=': 9, '==': 8, '!=': 8, '&&': 4, '||': 3 };
const prec = (e: Expr): number => e.k === 'pcmp' || e.k === 'scmp' ? 8 : e.k === 'deref' || e.k === 'rvar' || e.k === 'rarg' || e.k === 'sref' ? 13 : e.k === 'peq' ? 9 : e.k === 'bin' ? PREC[e.op] : e.k === 'lit' && e.v.sign() < 0 ? 13 : e.k === 'neg' || e.k === 'not' || e.k === 'cast' || isSize(e) ? 13 : e.k === 'dhas' || e.k === 'chas' ? 9 : e.k === 'inc' ? (e.post ? 14 : 13) : 15;
/** Literal de carácter: 'a' (solo ASCII imprimible, sin comillas ni barras). */
const charLit = (q: Q) => `'${String.fromCharCode(Number(q.n))}'`;

/** Decimal exacto de un racional con denominador 2ᵃ5ᵇ; los enteros de tipo double llevan «.0». */
/**
 * Un double como lo imprimen los cinco lenguajes (0.76.0): solo si no es entero (C++ imprime 3 y Java 3.0), es exacto en
 * binario (su denominador es una potencia de 2: 7.25 sí, 0.1 no, que Python podría mostrar con 17 cifras) y tiene a lo
 * más 6 cifras (las que muestran %g y cout). Si no, null.
 */
export function dblOut(q: Q): string | null {
  if (q.isInt() || (q.d & (q.d - 1n)) !== 0n) return null;
  const s = decStr(q);
  return s.replace(/[-.]/g, '').replace(/^0+/, '').length <= 6 ? s : null;
}
export function decStr(q: Q, isDouble = true): string {
  if (q.isInt()) return isDouble ? `${q.n}.0` : `${q.n}`;
  let k = 0, p = 1n;
  while ((p * q.n) % q.d !== 0n) { k++; p *= 10n; if (k > 12) throw new Error(`decimal no exacto: ${q}`); }
  const s = (p * q.n) / q.d;
  const a = (s < 0n ? -s : s).toString().padStart(k + 1, '0');
  return `${s < 0n ? '-' : ''}${a.slice(0, a.length - k)}.${a.slice(a.length - k)}`;
}

/**
 * Expresión en código, con los paréntesis mínimos. Es igual en los tres lenguajes salvo las cadenas
 * (`s[i]` frente a `s.charAt(i)`, `strlen(s)` frente a `s.length()`); sin `lang`, se escribe como en C.
 */
export function code(e: Expr, lang: Lang = 'c'): string {
  switch (e.k) {
    case 'lit': return e.t === 'double' ? decStr(e.v) : e.t === 'char' ? charLit(e.v) : `${e.v.n}`;
    case 'var': return e.name;
    case 'neg': return `-${wrap(e.a, 13, true, lang)}`;
    case 'not': return `!${wrap(e.a, 13, true, lang)}`;
    case 'cast': { const a = wrap(e.a, 13, true, lang); return a.startsWith('(') ? `(${e.t})${a}` : `(${e.t}) ${a}`; }
    case 'inc': return e.post ? `${e.name}${e.op}` : `${e.op}${e.name}`;
    case 'call': return `${e.f}(${e.args.map(a => code(a, lang)).join(', ')})`;
    case 'idx': return `${e.name}[${code(e.i, lang)}]`;
    case 'idx2': return `${e.name}[${code(e.i, lang)}][${code(e.j, lang)}]`;
    case 'bvar': return lang === 'java' ? `${e.name}[0]` : e.name;
    case 'deref': {
      if (lang === 'java') return `${e.name}[${e.i ? code(e.i, lang) : '0'}]`;
      return e.i ? `*(${e.name} + ${code(e.i, lang)})` : `*${e.name}`;
    }
    case 'rvar': return lang === 'c' ? `*${e.name}` : lang === 'cpp' ? e.name : `${e.name}[0]`;
    case 'rarg': return lang === 'c' ? `&${e.name}` : e.name;
    case 'peq': return `${e.a} == ${e.b}`;
    case 'chr': return lang === 'java' ? `${e.name}.charAt(${code(e.i, lang)})` : `${e.name}[${code(e.i, lang)}]`;
    case 'len': return lang === 'c' ? `strlen(${e.name})` : `${e.name}.length()`;
    case 'alen': return lang === 'java' ? `${e.name}.length` : `len(${e.name})`;
    case 'fld': return fldCode(e.o, e.f, lang);
    case 'sval': {
      if (lang === 'java' && e.jcopy) return newObj(e.st, e.o, lang);
      return e.o.via === 'ptr' && lang === 'c' ? `*${e.o.obj}` : e.o.via === 'self' ? selfObj(e.o, lang) : orefCode(e.o, lang);
    }
    case 'sref': return refArg(e.o, lang);
    case 'mcall': return mcallCode(e.o, e.m, e.args, lang);
    case 'nf': return `${pcode(e.p, lang)}${lang === 'c' || lang === 'cpp' ? '->' : '.'}${e.f}`;
    case 'pcmp': return `${pcode(e.a, lang)} ${e.op} ${pcode(e.b, lang)}`;
    case 'pa': return pcode(e.p, lang);
    case 'fnext': return lang === 'c' ? `leer(${e.h})` : lang === 'cpp' ? `leer(${e.h})` : `${e.h}.nextInt()`;
    case 'fhas': return lang === 'java' ? `${e.h}.hasNextInt()` : `quedan(${e.h})`;
    case 'ftell': return lang === 'c' ? `ftell(${e.h})` : `${e.h}.${BINH.get(e.h) === 'w' || BINH.get(e.h) === 'a' ? 'tellp' : 'tellg'}()`;
    case 'sizeof': return lang === 'c' ? `sizeof(struct ${e.st})` : `sizeof(${e.st})`;
    case 'feof': return lang === 'c' ? `feof(${e.h})` : `${e.h}.eof()`;
    case 'svar': return e.name;
    // Listas (0.77.0). C no las tiene: su pestaña repite el programa en C++ (dropC). En C++, size() regresa un entero
    // sin signo: se convierte a int (si no, i < v.size() da un aviso y v.size() - 1 con la lista vacía no es -1).
    case 'lget': return lang === 'java' ? `${e.name}.get(${code(e.i, lang)})` : `${e.name}.at(${code(e.i, lang)})`;
    case 'lsize': case 'dsize': case 'csize': return lang === 'java' ? `${e.name}.size()` : `(int) ${e.name}.size()`;
    // Mapas y conjuntos (0.78.0): at revisa que la clave esté (m[k] la agregaría con 0); count(k) es 0 o 1.
    case 'dget': return lang === 'java' ? `${e.name}.get(${code(e.key, lang)})` : `${e.name}.at(${code(e.key, lang)})`;
    case 'dhas': return lang === 'java' ? `${e.name}.containsKey(${code(e.key, lang)})` : `${e.name}.count(${code(e.key, lang)}) > 0`;
    case 'chas': return lang === 'java' ? `${e.name}.contains(${code(e.e, lang)})` : `${e.name}.count(${code(e.e, lang)}) > 0`;
    case 'scmp': {
      const b = e.lit ? `"${cStr(e.b)}"` : e.b;
      if (lang === 'c') return `strcmp(${e.a}, ${b}) ${e.op} 0`;
      if (lang === 'java') return `${e.op === '!=' ? '!' : ''}${e.a}.equals(${b})`;
      return `${e.a} ${e.op} ${b}`;
    }
    case 'bin': {
      const p = PREC[e.op];
      // Java (0.76.0): dos valores de tipo T (objetos Integer, Double, Character) se comparan con compareTo.
      if (lang === 'java' && p >= 8 && p <= 9 && isTV(e.a) && isTV(e.b)) return `${code(e.a, lang)}.compareTo(${code(e.b, lang)}) ${e.op} 0`;
      return `${wrap(e.a, p, false, lang)} ${e.op} ${wrap(e.b, p, true, lang)}`;
    }
  }
}
/** Variables de tipo T de la función genérica que se escribe (0.76.0). */
let TV = new Set<string>();
const isTV = (e: Expr) => e.k === 'var' && TV.has(e.name);
/** Los parámetros y las variables de tipo T de una función genérica. */
export function tVars(f: Func): Set<string> {
  const m = new Set(f.params.filter(x => x.t === 'T').map(x => x.name));
  const walk = (x: unknown): void => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(walk); return; } const o = x as Record<string, unknown>; if (o.k === 'decl' && o.t === 'T') for (const y of o.vars as { name: string }[]) m.add(y.name); Object.values(o).forEach(walk); };
  walk(f.body);
  return m;
}
/** La función genérica con T reemplazado por un tipo (la versión que genera el compilador de C++ para ese tipo). */
const INST = new WeakMap<Func, Map<Ty, Func>>();
export function instantiate(f: Func, ty: Ty): Func {
  const m = INST.get(f) ?? new Map<Ty, Func>();
  INST.set(f, m);
  const hit = m.get(ty);
  if (hit) return hit;
  const sub = (x: unknown): unknown => { if (!x || typeof x !== 'object') return x; if (Array.isArray(x)) return x.map(sub); const o = x as Record<string, unknown>; const y = Object.fromEntries(Object.entries(o).map(([k, w]) => [k, sub(w)])); if (o.k === 'decl' && o.t === 'T') y.t = ty; return y; };
  const g: Func = { ...f, tp: undefined, ret: f.ret === 'T' ? ty : f.ret, params: f.params.map(x => (x.t === 'T' ? { ...x, t: ty } : x)), body: sub(f.body) as Stmt[] };
  m.set(ty, g);
  return g;
}
/** Apuntador en código: NULL / nullptr / null, p, p->sig (p.sig en Java), crearNodo(…) / new Nodo{…} / new Nodo(…). */
export function pcode(e: PExpr, lang: Lang = 'c'): string {
  switch (e.k) {
    case 'null': return lang === 'c' ? 'NULL' : lang === 'cpp' ? 'nullptr' : 'null';
    case 'pv': return e.name;
    case 'pl': return `${pcode(e.p, lang)}${lang === 'java' ? '.' : '->'}${e.f}`;
    case 'pnew': {
      const as = e.args.map(a => code(a, lang)).join(', ');
      if (!e.args.length) return lang === 'c' ? `malloc(sizeof(struct ${e.st}))` : lang === 'cpp' ? `new ${e.st}` : `new ${e.st}()`;
      return lang === 'c' ? `crear${e.st}(${as})` : lang === 'cpp' ? `new ${e.st}{${as}}` : `new ${e.st}(${as})`;
    }
    case 'pcall': return `${e.f}(${e.args.map(a => code(a, lang)).join(', ')})`;
  }
}
/** Tipo de un apuntador a la estructura `st`, delante del nombre: «struct Nodo *», «Nodo *», «Nodo ». */
export const ptrType = (st: string, lang: Lang) => (lang === 'c' ? `struct ${st} *` : lang === 'cpp' ? `${st} *` : `${st} `);
// Estructuras: definiciones del programa que se escribe (para las copias de Java, new Punto(p.x, p.y)).
let STRUCTS = new Map<string, StructDef>();
const structOf = (st: string) => STRUCTS.get(st) ?? (() => { throw new Error(`estructura sin definir: ${st}`); })();
const orefCode = (o: ORef, lang: Lang) => (o.i ? `${o.obj}[${code(o.i, lang)}]` : o.obj);
/** El objeto del método como valor: *c en C, *this en C++, this en Java. */
const selfObj = (o: ORef, lang: Lang) => (lang === 'c' ? `*${o.obj}` : lang === 'cpp' ? '*this' : 'this');
/** Nombres de los parámetros y variables del método que se escribe: un campo con el mismo nombre se escribe this->f (C++) o this.f (Java). */
let SHADOW = new Set<string>();
function fldCode(o: ORef, f: string, lang: Lang): string {
  if (o.via === 'self') return lang === 'c' ? `${o.obj}->${f}` : SHADOW.has(f) ? `${lang === 'cpp' ? 'this->' : 'this.'}${f}` : f;
  if (o.via === 'ref') return lang === 'java' ? `${orefCode(o, lang)}.${f}` : `${orefCode(o, lang)}->${f}`;
  if (o.via === 'ptr') return lang === 'c' ? `${o.obj}->${f}` : `${o.obj}.${f}`;
  return `${orefCode(o, lang)}.${f}`;
}
const newObj = (st: string, o: ORef, lang: Lang) => `new ${st}(${structOf(st).fields.map(f => fldCode(o, f, lang)).join(', ')})`;
/** Argumento por referencia: &p o &g[i] en C (un apuntador o el objeto del método ya son direcciones); p en C++ y Java. */
function refArg(o: ORef, lang: Lang): string {
  if (o.via === 'self') return lang === 'c' ? o.obj : lang === 'cpp' ? '*this' : 'this';
  if (o.via === 'ptr') return o.obj;
  if (o.via === 'ref') return lang === 'cpp' ? `*${orefCode(o, lang)}` : orefCode(o, lang);
  return lang === 'c' ? `&${orefCode(o, lang)}` : orefCode(o, lang);
}
function mcallCode(o: ORef, m: string, args: Expr[], lang: Lang): string {
  const as = args.map(a => code(a, lang));
  // Herencia (0.71.0): la versión de la base, o su constructor (en C++ va en la lista de inicialización).
  if (o.via === 'super') {
    if (lang === 'cpp' || lang === 'c') return `${o.obj}${m === o.obj ? '' : `::${m}`}(${as.join(', ')})`;
    return `super${m === o.obj ? '' : `.${m}`}(${as.join(', ')})`;
  }
  // (0.79.0) El objeto de un atributo: d->aplica(p) en C++ (this->d si un parámetro se llama igual), d.aplica(p) en Java.
  if (o.via === 'attr') return lang === 'java' ? `${SHADOW.has(o.obj) ? 'this.' : ''}${o.obj}.${m}(${as.join(', ')})` : `${lang === 'c' ? 'self->' : SHADOW.has(o.obj) ? 'this->' : ''}${o.obj}->${m}(${[...(lang === 'c' ? [o.obj] : []), ...as].join(', ')})`;
  if (lang === 'c') return `${m}(${[refArg(o, lang), ...as].join(', ')})`;
  if (o.via === 'self') return `${m}(${as.join(', ')})`;
  if (o.via === 'ref' && lang === 'cpp') return `${orefCode(o, lang)}->${m}(${as.join(', ')})`;
  return `${orefCode(o, lang)}.${m}(${as.join(', ')})`;
}
const sType = (st: string, lang: Lang) => (lang === 'c' ? `struct ${st}` : st);
/** Valor de una estructura en un listado: {1, 80} en C y C++, new Alumno(1, 80) en Java. */
const sLit = (st: string, vals: string[], lang: Lang) => (lang === 'java' ? `new ${st}(${vals.join(', ')})` : `{${vals.join(', ')}}`);

/** El operando `e` de un operador de precedencia `p`: entre paréntesis si hace falta (o si es un negativo a la derecha). */
function wrap(e: Expr, p: number, right: boolean, lang: Lang): string {
  const s = code(e, lang);
  // «a - -b» o «a * -b»: un operando derecho que empieza con signo menos va entre paréntesis.
  if (right && p >= 11 && s.startsWith('-')) return `(${s})`;
  const q = prec(e);
  return q < p || (right && q === p && e.k === 'bin') ? `(${s})` : s;
}

/** Apuntadores a nodos declarados en un cuerpo (y los parámetros apuntador) con su estructura. */
export function ptrTypes(body: Stmt[], params: Param[] = [], m = new Map<string, string>()): Map<string, string> {
  for (const p of params) if (p.t === 'P') m.set(p.name, p.st!);
  for (const s of body) {
    if (s.k === 'pdecl') m.set(s.name, s.st);
    if (s.k === 'if') { ptrTypes(s.then, [], m); if (s.els) ptrTypes(s.els, [], m); }
    if (s.k === 'while' || s.k === 'do' || s.k === 'feach' || s.k === 'lfor' || s.k === 'dfor' || s.k === 'cfor' || s.k === 'lreffor') ptrTypes(s.body, [], m);
    if (s.k === 'for') { if (s.init) ptrTypes([s.init], [], m); ptrTypes(s.body, [], m); }
    if (s.k === 'switch') for (const c of s.cases) ptrTypes(c.body, [], m);
    if (s.k === 'try') for (const b of tryBodies(s)) ptrTypes(b, [], m);
  }
  return m;
}
/** Tipos de las variables declaradas (los nombres son únicos en cada programa). */
export function declTypes(body: Stmt[], m = new Map<string, Ty>()): Map<string, Ty> {
  for (const s of body) {
    // (las variables de tipo T de una función genérica, 0.76.0, no tienen un tipo fijo: no se registran)
    if (s.k === 'decl' && s.t !== 'T') for (const x of s.vars) m.set(x.name, s.t);
    if (s.k === 'if') { declTypes(s.then, m); if (s.els) declTypes(s.els, m); }
    if (s.k === 'while' || s.k === 'do' || s.k === 'feach') declTypes(s.body, m);
    if (s.k === 'lfor' || s.k === 'cfor') { m.set(s.x, 'int'); declTypes(s.body, m); }
    if (s.k === 'lreffor') declTypes(s.body, m);
    if (s.k === 'dfor') { m.set(s.kx, 'int'); m.set(s.vx, 'int'); declTypes(s.body, m); }
    if (s.k === 'for') { if (s.init) declTypes([s.init], m); declTypes(s.body, m); }
    if (s.k === 'switch') for (const c of s.cases) declTypes(c.body, m);
    if (s.k === 'try') for (const b of tryBodies(s)) declTypes(b, m);
  }
  return m;
}
export function typeOf(e: Expr, env: Map<string, Ty>): Ty | 'bool' {
  switch (e.k) {
    case 'lit': return e.t;
    case 'var': case 'inc': return env.get(e.name) ?? 'int';
    case 'idx': case 'idx2': case 'len': case 'alen': case 'bvar': case 'deref': case 'rvar': return 'int';
    case 'peq': return 'bool';
    case 'rarg': case 'fld': case 'mcall': case 'sval': case 'sref': case 'nf': case 'pa': return 'int';
    case 'pcmp': case 'fhas': case 'scmp': case 'feof': return 'bool';
    case 'ftell': case 'sizeof': case 'lget': case 'lsize': case 'dget': case 'dsize': case 'csize': return 'int';
    case 'dhas': case 'chas': return 'bool';
    // Una cadena solo aparece en lo que se imprime (printStmt la escribe con %s); no es un número.
    case 'svar': return 'int';
    case 'fnext': return 'int';
    case 'chr': return 'char';
    case 'neg': { const t = typeOf(e.a, env); return t === 'char' ? 'int' : t; }
    case 'not': return 'bool';
    case 'cast': case 'call': return e.t;
    case 'bin': return PREC[e.op] <= 9 ? 'bool' : typeOf(e.a, env) === 'double' || typeOf(e.b, env) === 'double' ? 'double' : 'int';
  }
}

const cStr = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

function printStmt(s: { parts: (string | Expr)[]; nl: boolean }, lang: Lang, env: Map<string, Ty>, h?: string): string {
  const parts = s.parts.filter(p => p !== '');
  if (h !== undefined) {
    // En un archivo (0.65.0): fprintf, << con "\n" (endl vaciaría el búfer en cada renglón) y print/println.
    if (lang === 'c') return printStmt(s, lang, env).replace(/^printf\(/, `fprintf(${h}, `);
    if (lang === 'cpp') {
      const items = parts.map(p => typeof p === 'string' ? `"${cStr(p)}"` : wrapShift(p, lang));
      if (s.nl) { const k = items.length - 1; if (k >= 0 && items[k].startsWith('"')) items[k] = items[k].slice(0, -1) + '\\n"'; else items.push('"\\n"'); }
      return items.length ? `${h} << ${items.join(' << ')};` : '';
    }
    return printStmt(s, lang, env).replace(/^System\.out\./, `${h}.`);
  }
  if (lang === 'c') {
    let fmt = '';
    const args: string[] = [];
    for (const p of parts) {
      if (typeof p === 'string') { fmt += cStr(p).replace(/%/g, '%%'); continue; }
      if (p.k === 'svar') { fmt += '%s'; args.push(p.name); continue; }
      // ftell regresa long y sizeof, size_t (0.66.0); dentro de otra expresión, primero se guardan en un int.
      if (p.k === 'ftell') { fmt += '%ld'; args.push(code(p, lang)); continue; }
      if (p.k === 'sizeof') { fmt += '%zu'; args.push(code(p, lang)); continue; }
      if (usesKinds(p, ['ftell', 'sizeof'])) throw new Error('ftell y sizeof se guardan en un int antes de imprimir una expresión con ellos');
      const t = typeOf(p, env);
      if (t !== 'int' && t !== 'char' && t !== 'double') throw new Error('solo se imprimen enteros, doubles y caracteres');
      fmt += t === 'char' ? '%c' : t === 'double' ? '%g' : '%d'; args.push(code(p, lang));
    }
    if (s.nl) fmt += '\\n';
    return `printf("${fmt}"${args.map(a => ', ' + a).join('')});`;
  }
  if (lang === 'cpp') {
    const items = parts.map(p => typeof p === 'string' ? `"${cStr(p)}"` : wrapShift(p, lang));
    if (s.nl) items.push('endl');
    return `cout << ${items.join(' << ')};`;
  }
  const items = parts.map(p => typeof p === 'string' ? `"${cStr(p)}"` : wrapConcat(p, lang));
  // Dos números seguidos al inicio se sumarían: la cadena vacía fuerza la concatenación.
  if (parts.length >= 2 && typeof parts[0] !== 'string' && typeof parts[1] !== 'string') items.unshift('""');
  return `System.out.${s.nl ? 'println' : 'print'}(${items.join(' + ')});`;
}
/** En `cout << e`, un operador de precedencia menor que << (relacionales, lógicos) necesita paréntesis. */
const wrapShift = (e: Expr, lang: Lang) => (e.k === 'bin' && PREC[e.op] < 10 ? `(${code(e, lang)})` : top(e, lang));
/** Una expresión sola (lo que se imprime o se guarda): el tamaño de una lista, sin convertirlo (0.77.0). */
const top = (e: Expr, lang: Lang) => (isSize(e) ? `${e.name}.size()` : code(e, lang));
/** En una concatenación de Java, una suma o resta (o algo de menor precedencia) necesita paréntesis. */
const wrapConcat = (e: Expr, lang: Lang) => (e.k === 'bin' && PREC[e.op] <= 11 ? `(${code(e, lang)})` : code(e, lang));

const simple = (s: Stmt, lang: Lang, env: Map<string, Ty>): string => {
  switch (s.k) {
    case 'decl': return `${s.t} ${s.vars.map(x => (x.init ? `${x.name} = ${top(x.init, lang)}` : x.name)).join(', ')};`;
    case 'set': return `${s.name} ${s.op} ${s.op === '=' ? top(s.e, lang) : code(s.e, lang)};`;
    // Listas (0.77.0): vector<int> en C++ (y C, que repite el programa en C++), ArrayList<Integer> en Java.
    case 'list': {
      if (lang === 'java') return `ArrayList<Integer> ${s.name} = new ArrayList<>(${s.init.length ? `List.of(${s.init.join(', ')})` : ''});`;
      return `vector<int> ${s.name}${s.init.length ? ` = {${s.init.join(', ')}}` : ''};`;
    }
    case 'ladd': {
      if (lang === 'java') return `${s.name}.add(${s.i ? `${code(s.i, lang)}, ` : ''}${code(s.e, lang)});`;
      return s.i ? `${s.name}.insert(${posOf(s.name, s.i, lang)}, ${code(s.e, lang)});` : `${s.name}.push_back(${code(s.e, lang)});`;
    }
    case 'ldel': return lang === 'java' ? `${s.name}.remove(${code(s.i, lang)});` : `${s.name}.erase(${posOf(s.name, s.i, lang)});`;
    case 'lput': return lang === 'java' ? `${s.name}.set(${code(s.i, lang)}, ${code(s.e, lang)});` : `${s.name}.at(${code(s.i, lang)}) = ${code(s.e, lang)};`;
    // Mapas y conjuntos (0.78.0): map y set en C++ (ordenados), TreeMap y TreeSet en Java.
    case 'dnew': return lang === 'java' ? `TreeMap<Integer, Integer> ${s.name} = new TreeMap<>();` : `map<int, int> ${s.name};`;
    case 'dput': return lang === 'java' ? `${s.name}.put(${code(s.key, lang)}, ${code(s.e, lang)});` : `${s.name}[${code(s.key, lang)}] = ${code(s.e, lang)};`;
    case 'dinc': return lang === 'java' ? `${s.name}.put(${code(s.key, lang)}, ${s.name}.getOrDefault(${code(s.key, lang)}, 0) + 1);` : `${s.name}[${code(s.key, lang)}]++;`;
    case 'ddel': return lang === 'java' ? `${s.name}.remove(${code(s.key, lang)});` : `${s.name}.erase(${code(s.key, lang)});`;
    case 'cnew': {
      if (lang === 'java') return `TreeSet<Integer> ${s.name} = new TreeSet<>(${s.init.length ? `List.of(${s.init.join(', ')})` : ''});`;
      return `set<int> ${s.name}${s.init.length ? ` = {${s.init.join(', ')}}` : ''};`;
    }
    case 'cadd': return lang === 'java' ? `${s.name}.add(${code(s.e, lang)});` : `${s.name}.insert(${code(s.e, lang)});`;
    case 'cdel': return lang === 'java' ? `${s.name}.remove(${code(s.e, lang)});` : `${s.name}.erase(${code(s.e, lang)});`;
    case 'arr': {
      const vals = s.init ? `{${s.init.join(', ')}}` : '';
      if (lang === 'java') return `int[] ${s.name} = ${s.init ? vals : `new int[${s.size}]`};`;
      return s.init ? `int ${s.name}[] = ${vals};` : `int ${s.name}[${s.size}] = {0};`;
    }
    case 'str': {
      const init = s.cap !== undefined && s.value === '' ? '' : ` = "${cStr(s.value)}"`;
      return `${lang === 'c' ? 'char' : lang === 'cpp' ? 'string' : 'String'} ${s.name}${lang === 'c' ? `[${s.cap ?? ''}]` : ''}${init};`;
    }
    case 'sset': return lang === 'c' ? `strcpy(${s.name}, ${s.from});` : `${s.name} = ${s.from};`;
    case 'aset': return `${s.name}[${code(s.i, lang)}] ${s.op} ${code(s.e, lang)};`;
    case 'astep': return `${s.name}[${code(s.i, lang)}]${s.op};`;
    case 'mat': {
      // Una matriz larga se escribe con una fila por línea.
      const rowsText = (s.init ?? []).map(r => `{${r.join(', ')}}`);
      const flat = `{${rowsText.join(', ')}}`;
      const vals = flat.length > 40 ? `{\n${rowsText.map(r => `    ${r}`).join(',\n')}\n}` : flat;
      if (lang === 'java') return `int[][] ${s.name} = ${s.init ? vals : `new int[${s.rows}][${s.cols}]`};`;
      return `int ${s.name}[${s.rows}][${s.cols}] = ${s.init ? vals : '{{0}}'};`;
    }
    case 'mset': return `${s.name}[${code(s.i, lang)}][${code(s.j, lang)}] ${s.op} ${code(s.e, lang)};`;
    case 'mstep': return `${s.name}[${code(s.i, lang)}][${code(s.j, lang)}]${s.op};`;
    case 'box': return lang === 'java' ? `int[] ${s.name} = {${code(s.init, lang)}};` : `int ${s.name} = ${code(s.init, lang)};`;
    case 'bset': return `${code({ k: 'bvar', name: s.name }, lang)} ${s.op} ${code(s.e, lang)};`;
    case 'ptr': {
      const to = lang === 'java' || s.how === 'name' ? s.to : `&${s.to}`;
      return `${s.decl ? (lang === 'java' ? 'int[] ' : 'int *') : ''}${s.name} = ${to};`;
    }
    case 'dset': return `${code(s.i ? { k: 'deref', name: s.name, i: s.i } : { k: 'deref', name: s.name }, lang)} ${s.op} ${code(s.e, lang)};`;
    case 'rset': return `${code({ k: 'rvar', name: s.name }, lang)} ${s.op} ${code(s.e, lang)};`;
    case 'rstep': return lang === 'c' ? `(*${s.name})${s.op};` : `${code({ k: 'rvar', name: s.name }, lang)}${s.op};`;
    case 'step': return s.pre ? `${s.op}${s.name};` : `${s.name}${s.op};`;
    case 'sdecl': return `${sType(s.st, lang)} ${s.name} = ${sLit(s.st, s.init.map(e => code(e, lang)), lang)};`;
    case 'sarr': {
      const rowsText = s.init.map(r => sLit(s.st, r.map(String), lang));
      const flat = `{${rowsText.join(', ')}}`;
      const vals = flat.length > 40 ? `{\n${rowsText.map(r => `    ${r}`).join(',\n')}\n}` : flat;
      return lang === 'java' ? `${s.st}[] ${s.name} = ${vals};` : `${sType(s.st, lang)} ${s.name}[] = ${vals};`;
    }
    case 'fset': return `${fldCode(s.o, s.f, lang)} ${s.op} ${code(s.e, lang)};`;
    case 'fstep': return `${fldCode(s.o, s.f, lang)}${s.op};`;
    case 'scopy': {
      const src = lang === 'java' ? newObj(s.st, s.from, lang) : s.from.via === 'ptr' && lang === 'c' ? `*${s.from.obj}` : s.from.via === 'self' ? selfObj(s.from, lang) : orefCode(s.from, lang);
      return s.decl ? `${sType(s.st, lang)} ${s.to.obj} = ${src};` : `${orefCode(s.to, lang)} = ${src};`;
    }
    case 'salias': {
      const to = s.to.via === 'self' ? refArg(s.to, lang) : orefCode(s.to, lang);
      return lang === 'c' ? `struct ${s.st} *${s.name} = ${s.to.via ? to : '&' + to};` : lang === 'cpp' ? `${s.st} &${s.name} = ${s.to.via === 'self' ? '*this' : to};` : `${s.st} ${s.name} = ${to};`;
    }
    case 'sswap': {
      const a = `${s.name}[${code(s.i, lang)}]`, b = `${s.name}[${code(s.j, lang)}]`;
      return [`${sType(s.st, lang)} ${s.tmp} = ${a};`, `${a} = ${b};`, `${b} = ${s.tmp};`].join('\n');
    }
    case 'mexec': return `${mcallCode(s.o, s.m, s.args, lang)};`;
    case 'onew': {
      const as = s.args.map(a => code(a, lang)).join(', ');
      if (lang === 'c') return `struct ${s.st} ${s.name};\niniciar${s.st}(&${s.name}${as ? ', ' + as : ''});`;
      if (lang === 'cpp') return as ? `${s.st} ${s.name}(${as});` : `${s.st} ${s.name};`;
      return `${s.st} ${s.name} = new ${s.st}(${as});`;
    }
    case 'oset': {
      const to = s.to === null ? (lang === 'c' ? 'NULL' : lang === 'cpp' ? 'nullptr' : 'null') : lang === 'java' ? s.to : `&${s.to}`;
      const ty = lang === 'c' ? `struct ${s.st} *` : lang === 'cpp' ? `${s.st} *` : `${s.st} `;
      return `${s.decl ? ty : ''}${s.name} = ${to};`;
    }
    case 'rarr': {
      if (lang === 'java') return `${s.st}[] ${s.name} = {${s.to.join(', ')}};`;
      return `${lang === 'c' ? 'struct ' : ''}${s.st} *${s.name}[] = {${s.to.map(x => `&${x}`).join(', ')}};`;
    }
    case 'pdecl': return `${ptrType(s.st, lang)}${s.name}${s.init ? ` = ${pcode(s.init, lang)}` : ''};`;
    case 'pset': return `${s.name} = ${pcode(s.e, lang)};`;
    case 'lset': return `${pcode({ k: 'pl', p: s.p, f: s.f }, lang)} = ${pcode(s.e, lang)};`;
    case 'nset': return `${code({ k: 'nf', p: s.p, f: s.f }, lang)} ${s.op} ${code(s.e, lang)};`;
    case 'free': return lang === 'c' ? `free(${pcode(s.p, lang)});` : lang === 'cpp' ? `delete ${pcode(s.p, lang)};` : '';
    case 'print': return printStmt(s, lang, env);
    case 'read': return lang === 'c' ? `scanf("%d", &${s.name});` : lang === 'cpp' ? `cin >> ${s.name};` : `${s.name} = sc.nextInt();`;
    case 'fopen': {
      const path = s.pvar ? s.path : `"${cStr(s.path)}"`;
      if (s.bin) {
        if (lang === 'java') throw new Error('archivo binario en Java');
        if (lang === 'c') return `FILE *${s.h} = fopen(${path}, "${s.mode === 'u' ? 'r+b' : s.mode + 'b'}");`;
        return s.mode === 'r' ? `ifstream ${s.h}(${path}, ios::binary);` : s.mode === 'u' ? `fstream ${s.h}(${path}, ios::in | ios::out | ios::binary);` : `ofstream ${s.h}(${path}, ios::binary${s.mode === 'a' ? ' | ios::app' : ''});`;
      }
      if (s.mode === 'u') throw new Error('el modo u es solo para archivos binarios');
      if (lang === 'c') return `FILE *${s.h} = fopen(${path}, "${s.mode}");`;
      if (lang === 'cpp') return s.mode === 'r' ? `ifstream ${s.h}(${path});` : `ofstream ${s.h}(${path}${s.mode === 'a' ? ', ios::app' : ''});`;
      return s.mode === 'r' ? `Scanner ${s.h} = new Scanner(new File(${path}));` : `PrintWriter ${s.h} = new PrintWriter(new FileWriter(${path}${s.mode === 'a' ? ', true' : ''}));`;
    }
    case 'fclose': return lang === 'c' ? `fclose(${s.h});` : `${s.h}.close();`;
    case 'fprint': return printStmt(s, lang, env, s.h);
    case 'fwrite': return `${recIO('write', s.h, s.rec, lang)};`;
    case 'fseek': {
      if (lang === 'c') return `fseek(${s.h}, ${code(s.e, lang)}, SEEK_${s.from.toUpperCase()});`;
      return `${s.h}.${s.w ? 'seekp' : 'seekg'}(${code(s.e, lang)}${s.from === 'set' ? '' : `, ios::${s.from === 'cur' ? 'cur' : 'end'}`});`;
    }
    case 'fread': return s.rec ? `${recIO('read', s.h, s.rec, lang)};` : lang === 'c' ? `${fscanfCall(s.h, s.names)};` : lang === 'cpp' ? `${s.h} >> ${s.names.join(' >> ')};` : s.names.map(n => javaNext(s.h, n)).join('\n');
    case 'break': return 'break;';
    case 'continue': return 'continue;';
    case 'ret': return s.e ? `return ${code(s.e, lang)};` : 'return;';
    // (0.79.0) Atributos que se refieren a objetos y fábricas. (C no tiene clases: su pestaña repite el programa en C++.)
    case 'refset': return lang === 'java' ? `${SHADOW.has(s.f) ? 'this.' : ''}${s.f} = ${s.to};` : `${lang === 'c' ? 'self->' : SHADOW.has(s.f) ? 'this->' : ''}${s.f} = ${lang === 'c' ? '' : '&'}${s.to};`;
    case 'lrefadd': return lang === 'java' ? `${SHADOW.has(s.f) ? 'this.' : ''}${s.f}.add(${s.to});` : `${lang === 'c' ? 'self->' : SHADOW.has(s.f) ? 'this->' : ''}${s.f}.push_back(&${s.to});`;
    case 'retnew': return lang === 'c' ? 'return NULL;' : `return new ${s.st}(${s.args.map(a => code(a, lang)).join(', ')});`;
    case 'ofact': return `${lang === 'c' ? 'struct ' : ''}${s.st}${lang === 'java' ? ' ' : ' *'}${s.name} = ${s.f}(${s.args.map(a => code(a, lang)).join(', ')});`;
    case 'exec': return `${s.f}(${s.args.map(a => code(a, lang)).join(', ')});`;
    // Excepciones (0.75.0). C no las tiene: su pestaña repite el programa en C++ (dropC).
    case 'throw': return lang === 'java' ? `throw new ${s.ex}();` : `throw ${s.ex}();`;
    case 'rethrow': return lang === 'java' ? `throw ${s.v};` : 'throw;';
    case 'pexc': {
      const pre = s.pre ? `"${cStr(s.pre)}"` : '';
      return lang === 'java' ? `System.out.println(${pre ? `${pre} + ` : ''}${s.v}.getMessage());` : `cout << ${pre ? `${pre} << ` : ''}${s.v}.what() << endl;`;
    }
    default: throw new Error('no es una instrucción simple');
  }
};

function block(body: Stmt[], lang: Lang, env: Map<string, Ty>, ind: string): string[] {
  const out: string[] = [];
  const I = '    ';
  for (const s of body) {
    const at = out.length;
    switch (s.k) {
      case 'if': {
        let cur: Stmt | undefined = s;
        let first = true;
        while (cur && cur.k === 'if') {
          out.push(`${mkc(cur)}${first ? ind : ind + '} else '}if (${code(cur.c, lang)}) {`);
          out.push(...block(cur.then, lang, env, ind + I));
          first = false;
          const els: Stmt[] | undefined = cur.els;
          if (els && els.length === 1 && els[0].k === 'if') { cur = els[0]; continue; }
          if (els) { out.push(`${ind}} else {`); out.push(...block(els, lang, env, ind + I)); }
          cur = undefined;
        }
        out.push(`${ind}}`);
        break;
      }
      case 'while':
        out.push(`${mkc(s)}${ind}while (${code(s.c, lang)}) {`, ...block(s.body, lang, env, ind + I), `${ind}}`);
        break;
      case 'do':
        out.push(`${ind}do {`, ...block(s.body, lang, env, ind + I), `${mkc(s)}${ind}} while (${code(s.c, lang)});`);
        break;
      case 'for': {
        const init = s.init ? simple(s.init, lang, env).slice(0, -1) : '';
        const upd = s.upd ? simple(s.upd, lang, env).slice(0, -1) : '';
        out.push(`${mkc(s)}${ind}for (${init}; ${code(s.c, lang)}; ${upd}) {`, ...block(s.body, lang, env, ind + I), `${ind}}`);
        break;
      }
      case 'feach': {
        // Leer renglón por renglón (0.65.0): en C y C++ la lectura es la condición del ciclo; en Java se pregunta si
        // queda un entero y se lee al principio del cuerpo (esa línea lleva la marca de la lectura).
        const n = s.names.length;
        if (s.rec) {
          const head = lang === 'c' ? `${recIO('read', s.h, s.rec, lang)} == 1` : recIO('read', s.h, s.rec, lang);
          out.push(`${mkc(s)}${ind}while (${head}) {`, ...block(s.body, lang, env, ind + I), `${ind}}`);
          break;
        }
        if (lang === 'java') {
          out.push(`${mkc(s)}${ind}while (${s.h}.${STRV.has(s.names[0]) ? 'hasNext' : 'hasNextInt'}()) {`, ...s.names.map((x, k) => `${k ? '' : mk(s)}${ind + I}${javaNext(s.h, x)}`), ...block(s.body, lang, env, ind + I), `${ind}}`);
          break;
        }
        const head = lang === 'c' ? `${fscanfCall(s.h, s.names)} == ${n}` : `${s.h} >> ${s.names.join(' >> ')}`;
        out.push(`${mkc(s)}${ind}while (${head}) {`, ...block(s.body, lang, env, ind + I), `${ind}}`);
        break;
      }
      case 'lfor': case 'cfor':
        out.push(`${mkc(s)}${ind}for (int ${s.x} : ${s.name}) {`, ...block(s.body, lang, env, ind + I), `${ind}}`);
        break;
      // (0.85.0) Cada objeto de una lista de referencias: en C++ es un apuntador.
      case 'lreffor':
        out.push(`${mkc(s)}${ind}for (${s.st}${lang === 'java' ? ' ' : ' *'}${s.x} : ${lang === 'c' ? 'self->' : SHADOW.has(s.f) ? (lang === 'java' ? 'this.' : 'this->') : ''}${s.f}) {`, ...block(s.body, lang, env, ind + I), `${ind}}`);
        break;
      // (0.78.0) Cada clave y su valor: en C++ con dos nombres (C++17); en Java, las claves y el valor con get.
      case 'dfor':
        if (lang === 'java') out.push(`${mkc(s)}${ind}for (int ${s.kx} : ${s.name}.keySet()) {`, `${ind + I}int ${s.vx} = ${s.name}.get(${s.kx});`, ...block(s.body, lang, env, ind + I), `${ind}}`);
        else out.push(`${mkc(s)}${ind}for (auto [${s.kx}, ${s.vx}] : ${s.name}) {`, ...block(s.body, lang, env, ind + I), `${ind}}`);
        break;
      case 'switch':
        out.push(`${ind}switch (${code(s.e, lang)}) {`);
        for (const c of s.cases) {
          for (const l of c.labels) out.push(`${ind}${I}case ${l}:`);
          if (c.dflt) out.push(`${ind}${I}default:`);
          out.push(...block(c.body, lang, env, ind + I + I));
        }
        out.push(`${ind}}`);
        break;
      case 'try': {
        // Excepciones (0.75.0). La variable del catch: en C++ se recibe por referencia constante (y sin nombre si no se
        // usa); en Java siempre lleva nombre. C++ no tiene finally: el try va dentro de otro con catch (...), que ejecuta
        // el bloque del finally y vuelve a lanzar la excepción; si no sale ninguna, el bloque se ejecuta después.
        const java = lang === 'java';
        const used = (c: Catch) => readsExc(c.body, c.v);
        const head = (c: Catch) => (java ? `${c.ex ?? 'Exception'} ${c.v}` : `const ${c.ex ?? 'exception'} &${used(c) ? c.v : ''}`);
        const tc = (i: string) => [`${i}try {`, ...block(s.body, lang, env, i + I), ...s.catches.flatMap(c => [`${mk(c)}${i}} catch (${head(c)}) {`, ...block(c.body, lang, env, i + I)])];
        if (!s.fin) { out.push(...tc(ind), `${ind}}`); break; }
        if (java) { out.push(...tc(ind), `${mk(s.fin)}${ind}} finally {`, ...block(s.fin, lang, env, ind + I), `${ind}}`); break; }
        const inner = s.catches.length ? [...tc(ind + I), `${ind + I}}`] : block(s.body, lang, env, ind + I);
        // (el bloque de dentro del catch (...) es la copia que el intérprete ejecuta cuando sale una excepción: finEsc)
        out.push(`${ind}try {`, ...inner, `${mk(finEsc(s))}${ind}} catch (...) {`, `${ind + I}// finally (C++ no lo tiene): si sale una excepcion, se ejecuta y se vuelve a lanzar`,
          ...block(finEsc(s), lang, env, ind + I), `${ind + I}throw;`, `${ind}}`, `${mk(s.fin)}${ind}// finally, cuando no sale ninguna excepcion`, ...block(s.fin, lang, env, ind));
        break;
      }
      default: {
        // Java no libera la memoria a mano: free no se escribe.
        const t = simple(s, lang, env);
        if (t) out.push(t.split('\n').map(l => ind + l).join('\n'));
      }
    }
    if (out.length > at && !(s.k === 'feach' && lang === 'java')) out[at] = mk(s) + out[at];
  }
  return out;
}

/**
 * Funciones que usan archivos, directamente o porque llaman a otra que los usa: en Java se declaran con
 * `throws IOException` (abrir un archivo puede fallar y Java obliga a decirlo).
 */
function fileFuncs(p: Program): Set<string> {
  const out = new Set(p.funcs.filter(f => usesFiles(f.body)).map(f => f.name));
  const calls = (f: Func) => { const names = new Set<string>(); const walk = (x: unknown) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(walk); return; } const o = x as Record<string, unknown>; if ((o.k === 'call' || o.k === 'exec' || o.k === 'pcall') && typeof o.f === 'string') names.add(o.f); Object.values(o).forEach(walk); }; walk(f.body); return names; };
  for (let changed = true; changed;) {
    changed = false;
    for (const f of p.funcs) if (!out.has(f.name) && [...calls(f)].some(n => out.has(n))) { out.add(f.name); changed = true; }
  }
  return out;
}

/** Una estructura completa en un archivo binario: fread / fwrite en C; read / write en C++ (con un apuntador a char). */
const recIO = (op: 'read' | 'write', h: string, r: FRec, lang: Lang) => {
  const at = `&${orefCode(r.o, lang)}`;
  return lang === 'c' ? `f${op}(${at}, sizeof(struct ${r.st}), 1, ${h})` : `${h}.${op}((char *) ${at}, sizeof(${r.st}))`;
};
/** Modo de cada archivo abierto en el programa que se está escribiendo (tellg o tellp en C++). */
let BINH = new Map<string, FMode>();
/** fscanf de un renglón: %s para las cadenas (sin &: el arreglo ya es una dirección) y %d para los enteros. */
const fscanfCall = (h: string, names: string[]) => `fscanf(${h}, "${names.map(n => (STRV.has(n) ? '%s' : '%d')).join(' ')}", ${names.map(n => (STRV.has(n) ? n : '&' + n)).join(', ')})`;
/** En Java, next() lee una palabra y nextInt() un entero. */
const javaNext = (h: string, n: string) => `${n} = ${h}.${STRV.has(n) ? 'next' : 'nextInt'}();`;

/** Código del programa en un lenguaje: completo (con main) o como fragmento. */
export function emit(body: Stmt[], lang: Lang, full: boolean): string {
  STRV = strVars(body);
  if (!full) return block(body, lang, declTypes(body), '').join('\n');
  return emitProgram({ funcs: [], main: body }, lang);
}

/** Tipos de los parámetros y las variables locales de una función. */
const isScalar = (t: ParamTy): t is Ty => t === 'int' || t === 'double' || t === 'char';
export const funcTypes = (f: Func) => declTypes(f.body, new Map(f.params.filter(p => isScalar(p.t)).map(p => [p.name, p.t] as [string, Ty])));

/** Programa completo: las funciones (en el orden dado) y después main. */
export function emitProgram(p: Program, lang: Lang): string {
  STRUCTS = new Map((p.structs ?? []).map(d => [d.name, d]));
  STRV = strVars(p);
  BINH = new Map();
  VDTOR = p.funcs.some(f => f.ret === 'O');
  const walkOpen = (x: unknown): void => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(walkOpen); return; } const o = x as Record<string, unknown>; if (o.k === 'fopen') BINH.set(o.h as string, o.mode as FMode); Object.values(o).forEach(walkOpen); };
  walkOpen(p);
  if (lang === 'java' && usesBinary(p)) return '';
  const fin = lang === 'java' ? '        ' : '    ';
  const pt = (x: Param) => x.t === 'S' ? `${sType(x.st!, lang)} ${x.name}`
      : x.t === 'S&' ? (lang === 'c' ? `struct ${x.st} *${x.name}` : lang === 'cpp' ? `${x.st} &${x.name}` : `${x.st} ${x.name}`)
      : x.t === 'S[]' ? (lang === 'java' ? `${x.st}[] ${x.name}` : `${sType(x.st!, lang)} ${x.name}[]`)
      : x.t === 'int[]' ? (lang === 'java' ? `int[] ${x.name}` : `int ${x.name}[]`)
      : x.t === 'int[][]' ? (lang === 'java' ? `int[][] ${x.name}` : `int ${x.name}[][${x.cols ?? noCols()}]`)
      : x.t === 'string' ? (lang === 'c' ? `char ${x.name}[]` : lang === 'cpp' ? `string ${x.name}` : `String ${x.name}`)
      : x.t === 'int&' ? (lang === 'c' ? `int *${x.name}` : lang === 'cpp' ? `int &${x.name}` : `int[] ${x.name}`)
      : x.t === 'P' ? `${ptrType(x.st!, lang)}${x.name}` : `${x.t} ${x.name}`;
  const files = usesFiles(p), ioFns = lang === 'java' && files ? fileFuncs(p) : new Set<string>();
  const funcs = p.funcs.flatMap(f => {
    const params = f.params.length ? f.params.map(pt).join(', ') : lang === 'c' ? 'void' : '';
    const rt = f.ret === 'P' ? ptrType(f.rst!, lang) : f.ret === 'O' ? `${lang === 'c' ? 'struct ' : ''}${f.rst}${lang === 'java' ? ' ' : ' *'}` : `${f.ret} `;
    // Función genérica (0.76.0): template <typename T> en el renglón de antes (C++), <T extends Comparable<T>> en Java.
    const head = `${mk(f)}${lang === 'java' ? `    static ${f.tp ? '<T extends Comparable<T>> ' : ''}` : ''}${rt}${f.name}(${params})${ioFns.has(f.name) ? ' throws IOException' : ''} {`;
    TV = f.tp ? tVars(f) : new Set();
    const body = block(f.body, lang, funcTypes(f), fin);
    TV = new Set();
    return [...(f.tp && lang !== 'java' ? ['template <typename T>'] : []), head, ...body, lang === 'java' ? '    }' : '}', ''];
  });
  // Las clases con atributos privados o protegidos, o con herencia (0.71.0), van fuera de Main en Java.
  const outerD = (d: StructDef) => !!(d.priv || d.prot || d.base || (p.structs ?? []).some(x => x.base === d.name));
  const structs = (p.structs ?? []).filter(d => !(lang === 'java' && outerD(d))).flatMap(d => structLines(d, lang, pt, usesKinds(p, ['pnew'])));
  const outer = lang === 'java' ? (p.structs ?? []).filter(outerD).flatMap(d => structLines(d, lang, pt)) : [];
  const env = declTypes(p.main);
  // Clases de excepción (0.75.0): cada una redefine el mensaje; las que no tienen base heredan de la del lenguaje.
  const excs = (p.excs ?? []).flatMap(x => lang === 'java'
    ? [`class ${x.name} extends ${x.base ?? 'RuntimeException'} {`, '    @Override', `    public String getMessage() { return "${cStr(x.msg)}"; }`, '}', '']
    : [`class ${x.name} : public ${x.base ?? 'exception'} {`, 'public:', `    const char *what() const noexcept override { return "${cStr(x.msg)}"; }`, '};', '']);
  if (lang === 'java') {
    const note: string[] = [];
    if (excs.length) note.push('// Las excepciones heredan de RuntimeException: Java no obliga a declararlas con throws', '// ni a atraparlas. Con las que heredan solo de Exception lo exige.');
    if (usesKinds(p, ['box', 'int&'])) note.push('// Java no tiene apuntadores ni paso por referencia de un int: la variable que se comparte', '// se guarda en un arreglo de 1 elemento y se usa como a[0].');
    if (usesKinds(p, ['free'])) note.push('// Java libera sola la memoria de un nodo cuando ya nada lo apunta (recolector de basura):', '// no se escribe free.');
    if (usesKinds(p, ['salias', 'scopy', 'sval', 'S&'])) { const st = concreteOf(p.structs!).name; note.push(`// En Java un objeto se maneja por referencia: ${st} q = p; no lo copia (q y p son`, '// el mismo objeto). Una copia se crea con new.'); }
    // Leer del teclado: un Scanner sobre System.in, creado al principio de main.
    const reads = hasStmt(p.main, 'read');
    if (p.funcs.some(f => hasStmt(f.body, 'read'))) throw new InvalidProgram('se lee del teclado dentro de una función');
    if (files && reads) throw new InvalidProgram('lee del teclado y de un archivo');
    // Archivos (0.65.0): java.io (File, FileWriter, PrintWriter, IOException) y Scanner para leer.
    const fileImports = files ? ['import java.io.*;', ...(usesKinds(p, ['fread', 'feach']) ? ['import java.util.Scanner;'] : []), ''] : [];
    const mainThrows = files && (usesFiles(p.main) || [...ioFns].length) ? ' throws IOException' : '';
    // Listas (0.77.0): ArrayList y, para los valores iniciales, List.of.
    const colls = [...(usesKinds(p, ['list', 'lrefadd']) ? ['import java.util.ArrayList;'] : []), ...(hasInit(p) ? ['import java.util.List;'] : []), ...(usesKinds(p, ['dnew']) ? ['import java.util.TreeMap;'] : []), ...(usesKinds(p, ['cnew']) ? ['import java.util.TreeSet;'] : [])];
    const lists = colls.length ? [...colls, ''] : [];
    fileImports.push(...lists);
    return [...note, ...(reads ? ['import java.util.Scanner;', ''] : []), ...fileImports, ...excs, ...outer, 'public class Main {', ...structs, ...funcs, `    public static void main(String[] args)${mainThrows} {`, ...(reads ? ['        Scanner sc = new Scanner(System.in);'] : []), ...block(p.main, lang, env, '        '), '    }', '}'].join('\n');
  }
  const usesStr = [...p.funcs.map(f => f.body), p.main].some(b => hasStmt(b, 'str')) || p.funcs.some(f => f.params.some(x => x.t === 'string'));
  const usesLen = lenUse(p).any;
  const head = lang === 'c' ? ['#include <stdio.h>', ...(usesHeap(p) ? ['#include <stdlib.h>'] : []), ...(usesLen || usesKinds(p, ['scmp', 'sset']) ? ['#include <string.h>'] : []), ''] : ['#include <iostream>', ...(excs.length ? ['#include <exception>'] : []), ...(files ? ['#include <fstream>'] : []), ...(usesStr ? ['#include <string>'] : []), ...(usesKinds(p, ['list', 'lrefadd']) ? ['#include <vector>'] : []), ...(usesKinds(p, ['dnew']) ? ['#include <map>'] : []), ...(usesKinds(p, ['cnew']) ? ['#include <set>'] : []), 'using namespace std;', ''];
  // (0.79.0) Lo que crea una fábrica con new se libera con delete al final de main.
  const dels = lang === 'cpp' ? p.main.flatMap(x => (x.k === 'ofact' ? [`    delete ${x.name};`] : [])) : [];
  return [...head, ...excs, ...structs, ...funcs, lang === 'c' ? 'int main(void) {' : 'int main() {', ...block(p.main, lang, env, '    '), ...dels, '    return 0;', '}'].join('\n');
}

/** Posición i de una lista en C++ (0.77.0): v.begin() + i. */
const posOf = (name: string, i: Expr, lang: Lang) => (i.k === 'lit' && i.v.isZero() ? `${name}.begin()` : `${name}.begin() + ${wrap(i, 11, true, lang)}`);
/** ¿Alguna lista empieza con valores? (Java los escribe con List.of) */
const hasInit = (x: unknown): boolean => !!x && typeof x === 'object' && (Array.isArray(x) ? x.some(hasInit) : (((x as { k?: string }).k === 'list' || (x as { k?: string }).k === 'cnew') && (x as { init: number[] }).init.length > 0) || Object.values(x).some(hasInit));

/** (0.79.0) Con una fábrica, los objetos se borran con delete desde un apuntador a la base: en C++ la base necesita un destructor virtual. */
let VDTOR = false;
/** Definición de una estructura (y sus métodos) en un lenguaje. */
function structLines(d: StructDef, lang: Lang, pt: (x: Param) => string, creates = false): string[] {
  if (d.links) return nodeLines(d, lang, creates);
  const ms = d.methods ?? [];
  const params = (f: Func) => f.params.map(pt).join(', ');
  // El cuerpo de un método o del constructor: un campo que comparte nombre con un parámetro o una variable lleva this.
  const body = (f: Func, ind: string) => { const saved = SHADOW; SHADOW = new Set([...f.params.map(x => x.name), ...declTypes(f.body).keys()]); const out = block(f.body, lang, funcTypes(f), ind); SHADOW = saved; return out; };
  if (lang === 'c') {
    const self = d.self ?? 'self';
    const head = (f: Func, name: string) => `${mk(f)}${f.ret} ${name}(struct ${d.name} *${self}${f.params.length ? ', ' + params(f) : ''}) {`;
    const init = d.ctor ? [head(d.ctor, `iniciar${d.name}`), ...body(d.ctor, '    '), '}', ''] : [];
    const fns = ms.flatMap(f => [head(f, f.name), ...body(f, '    '), '}', '']);
    // Si una función llama a otra que se escribe después (el constructor que usa el setter), van los prototipos.
    const order = [...(d.ctor ? [d.ctor] : []), ...ms];
    const calls = (x: unknown, names: Set<string>): boolean => !!x && typeof x === 'object' && (Array.isArray(x) ? x.some(y => calls(y, names))
      : (((x as { k?: string }).k === 'mexec' || (x as { k?: string }).k === 'mcall') && names.has((x as { m: string }).m)) || Object.values(x).some(y => calls(y, names)));
    const later = order.some((f, i) => calls(f.body, new Set(order.slice(i + 1).map(g => g.name))));
    const protos = later ? [...ms.map(f => `${f.ret} ${f.name}(struct ${d.name} *${self}${f.params.length ? ', ' + params(f) : ''});`), ''] : [];
    // Atributos privados (0.69.0): C no los tiene.
    const note = d.priv ? [`// C no tiene private: ${d.fields.length > 1 ? 'los campos' : 'el campo'} ${d.fields.join(', ')} se puede${d.fields.length > 1 ? 'n' : ''} usar desde cualquier funcion;`, '// solo por costumbre se usan las funciones get y set.'] : [];
    return [...note, `struct ${d.name} {`, ...d.fields.map(f => `    int ${f};`), ...(d.refs ?? []).map(x => `    struct ${x.st} *${x.name};`), ...(d.lrefs ?? []).map(x => `    struct ${x.st} *${x.name}[10];`), '};', '', ...protos, ...init, ...fns];
  }
  // Herencia (0.71.0): la clase base, los campos propios y, por método, si redefine el de una base o si una hija lo redefine.
  const own = ownFields(d, STRUCTS);
  const kids = [...STRUCTS.values()].filter(x => x !== d && x.base && isSubclass(x.name, d.name, STRUCTS));
  // Un método sin virtual en la base (nv, 0.72.0) no se redefine en C++: la hija lo oculta, sin override.
  const firstDef = (f: Func) => chainOf(d.name, STRUCTS).slice(1).find(b => (b.methods ?? []).some(m => m.name === f.name));
  const overrides = (f: Func) => { const b = firstDef(f); return !!b && !b.nv?.includes(f.name); };
  const hides = (f: Func) => !!firstDef(f);
  const overridden = (f: Func) => !d.nv?.includes(f.name) && kids.some(x => (x.methods ?? []).some(m => m.name === f.name));
  const hier = !!d.base || kids.length > 0 || !!d.prot || !!d.iface || ms.some(m => m.abs);
  if ((d.refs?.length || d.lrefs?.length) && (hier || !d.priv)) throw new Error(`${d.name}: una clase con atributos que se refieren a objetos es privada y sin herencia`);
  if (lang === 'cpp' && hier) {
    // El constructor de la base va en la lista de inicialización, en su propio renglón.
    const sup = d.ctor?.body[0];
    const hasSup = !!sup && sup.k === 'mexec' && sup.o.via === 'super' && sup.m === sup.o.obj;
    const ctorBody = d.ctor ? (hasSup ? { ...d.ctor, body: d.ctor.body.slice(1) } : d.ctor) : undefined;
    if (ctorBody && ctorBody !== d.ctor) markAs(ctorBody, d.ctor, false);
    const ctor = d.ctor ? ['', `${mk(d.ctor)}    ${d.name}(${params(d.ctor)})${hasSup ? '' : ' {'}`, ...(hasSup ? [`${mk(sup!)}        : ${mcallCode((sup as { o: ORef }).o, d.base!, (sup as { args: Expr[] }).args, lang)} {`] : []), ...body(ctorBody!, '        '), '    }'] : [];
    // Un método abstracto (0.74.0) es virtual puro: sin cuerpo, con = 0.
    const fns = ms.flatMap((f, i) => (f.abs ? [...(ms[i - 1]?.abs ? [] : ['']), `${mk(f)}    virtual ${f.ret} ${f.name}(${params(f)}) = 0;`]
      : ['', `${mk(f)}    ${overridden(f) && !hides(f) ? 'virtual ' : ''}${f.ret} ${f.name}(${params(f)})${overrides(f) ? ' override' : ''} {`, ...body(f, '        '), '    }']));
    const sec = d.priv ? 'private:' : d.prot ? 'protected:' : 'public:';
    const fieldsPart = own.length ? [sec, ...own.map(f => `    int ${f};`), ''] : [];
    const dtor = VDTOR && !d.base ? ['', `    virtual ~${d.name}() {}`] : [];
    const rest = [...dtor, ...ctor, ...fns].slice(1);
    return [`class ${d.name}${d.base ? ` : public ${d.base}` : ''} {`, ...(sec === 'public:' ? ['public:', ...own.map(f => `    int ${f};`), ...(own.length ? [''] : []), ...rest] : [...fieldsPart, 'public:', ...rest]), '};', ''];
  }
  if (lang === 'java' && hier) {
    const mod = d.priv ? 'private ' : d.prot ? 'protected ' : '';
    const pc = d.ctor ? [`${mk(d.ctor)}    public ${d.name}(${params(d.ctor)}) {`, ...body(d.ctor, '        '), '    }'] : [];
    // Abstractos (0.74.0): en una interfaz, int area(); (públicos sin decirlo); en una clase, public abstract int area();
    // y la clase se declara abstract. Una clase que implementa una interfaz dice implements.
    const pf = ms.flatMap((f, i) => (f.abs ? [...(ms[i - 1]?.abs ? [] : ['']), `${mk(f)}    ${d.iface ? '' : 'public abstract '}${f.ret} ${f.name}(${params(f)});`]
      : ['', ...(hides(f) ? ['    @Override'] : []), `${mk(f)}    public ${f.ret} ${f.name}(${params(f)}) {`, ...body(f, '        '), '    }']));
    const baseD = d.base ? STRUCTS.get(d.base) : undefined;
    // (una clase a la que le falta implementar un método abstracto también se declara abstract en Java)
    const head = d.iface ? `interface ${d.name}` : `${isAbstract(d.name, STRUCTS) ? 'abstract ' : ''}class ${d.name}${d.base ? ` ${baseD?.iface ? 'implements' : 'extends'} ${d.base}` : ''}`;
    return [`${head} {`, ...own.map(f => `    ${mod}int ${f};`), ...(own.length ? [''] : []), ...pc, ...(pc.length ? pf : pf.slice(1)), '}', ''];
  }
  if (lang === 'cpp') {
    const ctor = d.ctor ? ['', `${mk(d.ctor)}    ${d.name}(${params(d.ctor)}) {`, ...body(d.ctor, '        '), '    }'] : [];
    const fns = ms.flatMap(f => ['', `${mk(f)}    ${f.ret} ${f.name}(${params(f)}) {`, ...body(f, '        '), '    }']);
    // Atributos privados (0.69.0): primero private: con los atributos y después public: con el constructor y los métodos.
    if (d.priv) return [`class ${d.name} {`, 'private:', ...d.fields.map(f => `    int ${f};`), ...(d.refs ?? []).map(x => `    ${x.st} *${x.name};`), ...(d.lrefs ?? []).map(x => `    vector<${x.st} *> ${x.name};`), '', 'public:', ...[...ctor, ...fns].slice(1), '};', ''];
    return [`${d.cls ? 'class' : 'struct'} ${d.name} {`, ...(d.cls ? ['public:'] : []), ...d.fields.map(f => `    int ${f};`), ...ctor, ...fns, '};', ''];
  }
  // Atributos privados (0.69.0): la clase va fuera de Main (dentro, Main podría usar sus atributos privados).
  if (d.priv) {
    const pc = d.ctor ? [`${mk(d.ctor)}    public ${d.name}(${params(d.ctor)}) {`, ...body(d.ctor, '        '), '    }'] : [];
    const pf = ms.flatMap(f => ['', `${mk(f)}    public ${f.ret} ${f.name}(${params(f)}) {`, ...body(f, '        '), '    }']);
    return [`class ${d.name} {`, ...d.fields.map(f => `    private int ${f};`), ...(d.refs ?? []).map(x => `    private ${x.st} ${x.name};`), ...(d.lrefs ?? []).map(x => `    private ArrayList<${x.st}> ${x.name} = new ArrayList<>();`), '', ...pc, ...(pc.length ? pf : pf.slice(1)), '}', ''];
  }
  const ctor = d.ctor ? [`${mk(d.ctor)}        ${d.name}(${params(d.ctor)}) {`, ...body(d.ctor, '            '), '        }']
    : [`        ${d.name}(${d.fields.map(f => `int ${f}`).join(', ')}) {`, ...d.fields.map(f => `            this.${f} = ${f};`), '        }'];
  const fns = ms.flatMap(f => ['', `${mk(f)}        ${f.ret} ${f.name}(${params(f)}) {`, ...body(f, '            '), '        }']);
  return [`    static class ${d.name} {`, ...d.fields.map(f => `        int ${f};`), '', ...ctor, ...fns, '    }', ''];
}

/**
 * Definición de un nodo (estructura con enlaces). En C, también la función que crea un nodo con malloc (si el
 * programa crea nodos); en C++ se crea con new Nodo{…} y en Java con su constructor.
 */
function nodeLines(d: StructDef, lang: Lang, creates: boolean): string[] {
  const links = d.links ?? [];
  if (lang === 'c') {
    const params = [...d.fields.map(f => `int ${f}`), ...links.map(f => `struct ${d.name} *${f}`)].join(', ');
    const make = creates ? [
      `struct ${d.name} *crear${d.name}(${params}) {`,
      `    struct ${d.name} *nuevo = malloc(sizeof(struct ${d.name}));`,
      ...[...d.fields, ...links].map(f => `    nuevo->${f} = ${f};`),
      '    return nuevo;', '}', ''] : [];
    return [`struct ${d.name} {`, ...d.fields.map(f => `    int ${f};`), ...links.map(f => `    struct ${d.name} *${f};`), '};', '', ...make];
  }
  if (lang === 'cpp') return [`struct ${d.name} {`, ...d.fields.map(f => `    int ${f};`), ...links.map(f => `    ${d.name} *${f};`), '};', ''];
  const all = [...d.fields.map(f => `int ${f}`), ...links.map(f => `${d.name} ${f}`)];
  return [`    static class ${d.name} {`, ...all.map(f => `        ${f};`), '',
    `        ${d.name}(${all.join(', ')}) {`, ...[...d.fields, ...links].map(f => `            this.${f} = ${f};`), '        }', '    }', ''];
}

/** El programa de cada listado generado, para el rastreo paso a paso de la solución (no se serializa). */
const PROGRAMS = new WeakMap<CodeListing, { prog: Program; full: boolean; body: boolean; ps?: string; input?: number[]; files?: Record<string, string>; bfiles?: BFiles }>();
const remember = (l: CodeListing, prog: Program, full: boolean, body: boolean, o: ListingOpts = {}) => { PROGRAMS.set(l, { prog, full, body, ...(l.ps !== undefined ? { ps: o.ps ?? 'Programa' } : {}), ...(o.input ? { input: o.input } : {}), ...(o.files ? { files: o.files } : {}), ...(o.bfiles ? { bfiles: o.bfiles } : {}) }); return l; };
/**
 * Opciones de un listado: `ps`, el nombre del algoritmo para escribirlo también en pseudocódigo (Introducción a
 * la programación); `input`, los datos que se escriben en el teclado (para el rastreo de un programa con Leer).
 */
export interface ListingOpts { ps?: string; input?: number[]; /** archivos que existen al empezar (0.65.0) */ files?: Record<string, string>; /** archivos binarios que existen al empezar (0.66.0) */ bfiles?: BFiles }
/** Archivos binarios (0.66.0): nombre → estructura que guarda y los valores de cada registro, en orden. */
export type BFiles = Record<string, { st: string; recs: number[][] }>;
/** Los bytes de unos enteros de 32 bits, en el orden de x86 (el byte menos significativo primero): un carácter por byte. */
export const intBytes = (vals: (number | bigint)[]): string => vals.map(x => { const u = Number(BigInt.asIntN(32, BigInt(x))) >>> 0; return String.fromCharCode(u & 255, (u >>> 8) & 255, (u >>> 16) & 255, u >>> 24); }).join('');
/** Los enteros de 32 bits (con signo) de `n` grupos de 4 bytes desde `at`. */
export const bytesInts = (t: string, at: number, n: number): number[] => Array.from({ length: n }, (_, i) => { const b = (k: number) => t.charCodeAt(at + 4 * i + k); return b(0) | (b(1) << 8) | (b(2) << 16) | (b(3) << 24); });
/** Pseudocódigo del programa, si lo tiene (pseudo.ts); si no, NoPseudo explica por qué. */
export function psVersion(p: Program, full: boolean, name: string): { ps: string } | Record<string, never> {
  try { return { ps: emitPseudo(p, full, name) }; } catch (e) {
    if (e instanceof NoPseudo) return {};
    throw e;
  }
}
/** Programa de un listado hecho con `listing` o `listingOf` (undefined: el listado no viene de un programa). */
export const programOf = (l: CodeListing) => PROGRAMS.get(l);

export const listing = (body: Stmt[], full: boolean, o: ListingOpts = {}): CodeListing => { const p = { funcs: [], main: body }; return remember({ c: emit(body, 'c', full), cpp: emit(body, 'cpp', full), ...javaVersion(p, () => emit(body, 'java', full)), ...pyVersion(p, full, ro(o)), ...rsVersion(p, full, ro(o)), ...(o.ps !== undefined ? psVersion(p, full, o.ps) : {}) }, p, full, true, o); };
export const listingOf = (p: Program, o: ListingOpts = {}): CodeListing => remember({ c: emitProgram(p, 'c'), cpp: emitProgram(p, 'cpp'), ...javaVersion(p, () => emitProgram(p, 'java')), ...pyVersion(p, true, ro(o)), ...rsVersion(p, true, ro(o)), ...(o.ps !== undefined ? psVersion(p, true, o.ps) : {}) }, p, true, false, o);
/** Versión en Java, salvo con archivos binarios (0.66.0): entonces, por qué no la hay. */
function javaVersion(p: Program, f: () => string): { java: string } | { noJava: string } {
  return usesBinary(p) ? { noJava: `Este programa no tiene versión en Java: ${NO_BINARY}.` } : { java: f() };
}
const ro = (o: ListingOpts): RunOptions => ({ ...(o.input ? { input: o.input } : {}), ...(o.files ? { files: o.files } : {}), ...(o.bfiles ? { bfiles: o.bfiles } : {}) });

/**
 * Versión en Python del programa, si la tiene: se escribe (python.ts) y se ejecuta con `pyCheck` para confirmar
 * que la salida es la misma. Un programa que el intérprete rechaza (los que muestran un error a propósito) se
 * queda sin versión en Python: su comportamiento es el de C, C++ y Java.
 */
export function pyVersion(p: Program, full: boolean, opts: RunOptions = {}): { py: string } | { noPy: string } {
  let text: string;
  try { text = emitPython(p, full); } catch (e) {
    if (e instanceof NoPython) return { noPy: `Este programa no tiene versión en Python: ${e.message}.` };
    throw e;
  }
  try { run(p, { ...opts, pyCheck: true }); } catch (e) {
    // Errores de memoria a propósito (Programación 2, dm-errors): el enunciado explica qué pasa en Python.
    if (e instanceof HeapError || e instanceof ObjError || e instanceof Uncaught) return { py: text };
    // (0.79.0) Un error de tipos: Python no declara tipos, y el programa correría.
    if (e instanceof TypeMismatch) return { noPy: 'Este programa no tiene versión en Python: Python no declara tipos (le basta con que el objeto tenga el método), así que este error no existe ahí y el programa sí correría.' };
    // (0.75.0, ex-errors) Un catch que nunca se usa: Python lo acepta (usa el primero que coincide).
    if (e instanceof InvalidProgram && /nunca se usa/.test(e.message)) return { py: text };
    // (0.76.0) Una función genérica llamada con argumentos de dos tipos: Python no revisa tipos y la ejecuta.
    if (e instanceof InvalidProgram && /T no puede ser/.test(e.message)) return { py: text };
    // Herencia (0.71.0, he-errors): el método redefinido que se llama a sí mismo; en Python da RecursionError.
    if (e instanceof InvalidProgram && /recursión demasiado profunda/.test(e.message) && (p.structs ?? []).some(d => d.base)) return { py: text };
    if (e instanceof InvalidProgram && /Python/.test(e.message)) return { noPy: 'Este programa no tiene versión en Python: con números negativos, // y % redondean hacia abajo en Python y darían otra salida.' };
    return { noPy: 'Este programa no tiene versión en Python: el ejercicio trata un comportamiento propio de C, C++ y Java.' };
  }
  return { py: text };
}
/**
 * Versión en Rust del programa, si la tiene (rust.ts). Como en Python, un programa que el intérprete rechaza
 * se queda sin versión en Rust; la división y el residuo truncan hacia cero como en C, así que no hace falta
 * otra comprobación.
 */
export function rsVersion(p: Program, full: boolean, opts: RunOptions = {}): { rs: string } | { noRs: string } {
  let text: string;
  try { text = emitRust(p, full); } catch (e) {
    if (e instanceof NoRust) return { noRs: `Este programa no tiene versión en Rust: ${e.message}.` };
    throw e;
  }
  try { run(p, opts); } catch (e) {
    // Usar un atributo privado fuera de la clase (0.69.0) tampoco compila en Rust: el listado muestra el error.
    if (e instanceof ObjError && e.kind === 'private') return { rs: text };
    // (0.76.0) Ni una función genérica llamada con argumentos de dos tipos: T no puede ser los dos.
    if (e instanceof InvalidProgram && /T no puede ser/.test(e.message)) return { rs: text };
    // (0.77.0) Una posición que no existe en una lista: en Rust el programa se detiene con un pánico.
    if (e instanceof Uncaught && e.ex === RANGE) return { rs: text };
    // (0.79.0) Un objeto de otra clase donde se pide una interfaz: en Rust tampoco compila.
    if (e instanceof TypeMismatch) return { rs: text };
    return { noRs: 'Este programa no tiene versión en Rust: el ejercicio trata un comportamiento propio de C, C++ y Java.' };
  }
  return { rs: text };
}

// ── Intérprete ─────────────────────────────────────────────────────────────────────────────────
/** `ptr`: apuntador a un nodo del montón (su número) o NULL (Programación 2). */
export type Val = { t: 'int' | 'double' | 'char'; v: Q } | { t: 'bool'; b: boolean } | { t: 'ptr'; p: number | null };
/** `arrs`: contenido de los arreglos registrados, como «{3, 1, 4}». */
export interface TraceRow { vals: (Val | null)[]; cond: boolean; out: string; arrs?: string[] }
export interface RunResult {
  out: string;
  env: Map<string, Val>;
  types: Map<string, Ty>;
  traces: Record<string, TraceRow[]>;
  /** valores de las variables tras cada instrucción del nivel superior */
  snaps: Map<string, Val>[];
  /** instrucciones ejecutadas */
  count: number;
  /** llamadas a funciones, en el orden en que empiezan (profundidad 1: desde main) */
  calls: CallRow[];
  /** arreglos de main al terminar */
  arrays: Map<string, Q[]>;
  /** matrices de main al terminar */
  matrices: Map<string, Q[][]>;
  /** después de cada instrucción de main: valor de cada variable compartida y a qué apunta cada apuntador */
  mem: MemSnap[];
  /** objetos y arreglos de estructuras de main al terminar */
  objects: Map<string, Q[]>;
  structArrays: Map<string, Q[][]>;
  /** Programación 2: nodos creados (en orden) y, por cada instrucción que dejó nodos sin liberar inalcanzables, cuáles */
  heap: HeapNode[];
  lost: { s: Stmt; ids: number[] }[];
  /** archivos (0.65.0): el contenido de cada uno en el disco al terminar, en el orden en que aparecieron */
  files: Map<string, string>;
}
/**
 * Archivos en un momento del programa (0.65.0): el contenido de cada uno en el disco, lo escrito que todavía está en
 * el búfer (se guarda al cerrar) y las variables que lo tienen abierto, con su modo y, al leer, el renglón que sigue
 * (`at`: su índice; igual al número de renglones si ya no queda nada).
 */
export interface FileSnap { name: string; text: string; pending: string; open: { h: string; fn?: string; mode: FMode; at?: number }[]; /** archivo binario (0.66.0): `text` y `pending` son bytes (un carácter por byte), `at` es la posición en bytes y `fields`, los campos de la estructura que guarda (si ya se sabe) */ bin?: { fields?: string[] } }
/** Un nodo del montón: valores de sus campos enteros, a qué nodo apunta cada enlace y si ya se liberó. */
export interface HeapNode { id: number; st: string; vals: Q[]; links: (number | null)[]; freed: boolean; unset?: Set<string> }
/** Error de memoria de un programa con nodos: usar NULL, usar un nodo liberado o liberarlo dos veces. */
export class HeapError extends Error { constructor(readonly kind: 'null' | 'freed' | 'double', msg: string) { super(msg); } }
/**
 * Error con objetos (0.68.0): usar una variable que no se refiere a ningún objeto (null, None, nullptr) o leer un
 * campo al que el constructor no le dio valor. `obj` y `field`: dónde pasó.
 */
export class ObjError extends Error { constructor(readonly kind: 'null' | 'unset' | 'private' | 'abstract', msg: string, readonly obj: string, readonly field?: string) { super(msg); } }
/**
 * Memoria con nodos en un momento (diagrama de cajas y flechas): los nodos sin liberar, con sus valores, sus
 * enlaces y si todavía se alcanzan desde alguna variable (`lost`: no), y a qué nodo apunta cada apuntador de main
 * (`'x'`: a un nodo ya liberado, un apuntador colgante).
 */
export interface HeapSnap { nodes: { id: number; vals: number[]; links: (number | null)[]; lost: boolean }[]; vars: { name: string; fn?: string; to: number | null | 'x' }[] }
/** `args`: valores de los argumentos; los arreglos y las cadenas se muestran como texto («{3, 1, 4}», «"hola"»). */
export interface CallRow { depth: number; f: string; args: (Val | string)[]; ret: Val | null; outBefore: string; outAfter: string; /** lista que regresa una función que regresa un apuntador a nodo («3 → 5 → NULL») */ retText?: string;
  /** llamada a un método (0.72.0): su nombre, la clase de la versión que se ejecutó y si se pidió con super */
  meth?: { m: string; owner: string; sup: boolean };
  /** (0.75.0) la excepción con que terminó la llamada, si no regresó */
  thrown?: string }
export class InvalidProgram extends Error {}
/**
 * (0.79.0) Un objeto de una clase que no es la que se pide (no compila en C++, Java ni Rust). Python no declara tipos:
 * ahí el programa correría, así que no tiene versión en Python; la de Rust muestra el error.
 */
export class TypeMismatch extends InvalidProgram {}
/** (0.75.0) Una excepción lanzada con throw mientras busca quién la atrape (solo dentro del intérprete). */
class Thrown { constructor(readonly ex: string, readonly why?: string) {} }
/** (0.77.0) La «excepción» de usar una posición que no existe en una lista: v.at(i) (out_of_range), v.get(i) (IndexOutOfBoundsException), IndexError, pánico en Rust. */
export const RANGE = 'fuera de rango';
/** código en línea en las notas del rastreo */
const c = (x: string) => `\`${x}\``;
/** (0.75.0) Ninguna función atrapó la excepción: el programa se detiene (con lo que imprimió hasta ahí). */
export class Uncaught extends Error { constructor(readonly ex: string, readonly out: string, readonly calls: CallRow[], why?: string) { super(why ?? `la excepción ${ex} no se atrapa: el programa se detiene`); } }
/** `objs`: cada objeto de main (y cada elemento de sus arreglos de estructuras, «g[0]») como «{3, 4}», o «→ p» si es un apuntador o referencia a otro. */
export interface MemSnap { boxes: Record<string, number>; ptrs: Record<string, string>; objs: Record<string, string>; heap?: HeapSnap }

/** Una variable de un marco en el rastreo paso a paso: valor, arreglo, matriz, cadena, objeto o referencia a otro. */
export interface VarView {
  name: string;
  kind: 'val' | 'arr' | 'mat' | 'str' | 'obj' | 'objs' | 'ref' | 'map' | 'set';
  /** valor (val, str) o «→ a» (ref) */
  text: string;
  /** celdas de un arreglo, filas de una matriz o de un arreglo de estructuras */
  cells?: string[];
  rows?: string[][];
  /** campos de un objeto */
  fields?: [string, string][];
  /** variable compartida (int *, int &, arreglo de 1 elemento en Java y Python) */
  shared?: boolean;
  /** referencia: marco (índice en la pila) y nombre de lo que señala */
  to?: [number, string];
  /** el objeto actual (this): en C se llama como el parámetro de la estructura (self en Python y Rust) */
  cName?: string;
}
/** Un marco de la pila: la función y sus variables. */
export interface FrameView { fn: string; vars: VarView[] }
/** Un evento del rastreo paso a paso; `stack()` copia la memoria en ese momento (de main hacia la función actual). */
export type StepEvent =
  | { k: 'run'; s: Stmt }
  | { k: 'cond'; s: Stmt; value: boolean; reads: { name: string; i: number }[] }
  | { k: 'switch'; s: Stmt; value: string; caseIndex: number }
  | { k: 'call'; f: Func; label: string }
  /** (0.75.0) un paso con su propia explicación: se lanza una excepción, un catch la atrapa, se ejecuta un finally */
  | { k: 'note'; s: object; text: string }
  | { k: 'ret'; s: Stmt; value: string | null; /** el nodo que regresa una función que regresa un apuntador */ ptr?: number | null };

const LIMIT = 2 ** 31;
/** Instrucciones compuestas: en el rastreo se muestran al evaluar su condición, no al terminar. */
const COMPOUND = new Set<Stmt['k']>(['if', 'while', 'do', 'for', 'switch', 'feach', 'try', 'throw', 'rethrow', 'lfor', 'dfor', 'cfor', 'lreffor']);
const BREAK = Symbol('break'), CONTINUE = Symbol('continue');
type Flow = typeof BREAK | typeof CONTINUE | { ret: Val | null } | null;

export interface RunOptions {
  maxSteps?: number;
  /** evalúa siempre ambos lados de && y || (para calcular la trampa de quien olvida el cortocircuito) */
  noShort?: boolean;
  /** se llama al decidir cada if, con las variables antes de evaluar la condición */
  onIf?: (s: Extract<Stmt, { k: 'if' }>, taken: boolean, before: Map<string, Val>) => void;
  /** se llama al entrar en cada switch: valor de la expresión y caso elegido (-1: ninguno) */
  onSwitch?: (s: Extract<Stmt, { k: 'switch' }>, value: Q, caseIndex: number) => void;
  /** profundidad máxima de llamadas (recursión) */
  maxDepth?: number;
  /** pasa los argumentos que son variables por referencia (para calcular la trampa de quien olvida el paso por valor) */
  byRef?: boolean;
  /** copia los arreglos al pasarlos a una función (para calcular la trampa de quien cree que no se modifican) */
  copyArrays?: boolean;
  /** pasa por valor los parámetros por referencia (trampa de quien olvida el & o el *) */
  refAsValue?: boolean;
  /** las referencias y apuntadores a estructuras se vuelven copias (trampa: creer que se copia el objeto) */
  copyStructs?: boolean;
  /** las copias de estructuras (q = p, paso por valor) se vuelven el mismo objeto (trampa: creer que se comparte) */
  shareStructs?: boolean;
  /**
   * reglas de C para el código que escribe el alumno: un número sirve como condición (distinto de 0 es
   * verdadero), !, && y || aceptan números, y un booleano se guarda, se devuelve o se imprime como 1 o 0
   */
  lenient?: boolean;
  /** semántica de Python para // y % entre enteros (redondean hacia abajo): el código del alumno en Python */
  py?: boolean;
  /** rechaza una división o un residuo entre enteros que en Python daría otro resultado (listados en Python) */
  pyCheck?: boolean;
  /** índices negativos como en Python: a[-1] es el último elemento, a[-n] el primero (desde 0.36.0) */
  pyIndex?: boolean;
  /** (0.70.0) los objetos nuevos (onew) empiezan con sus atributos en 0, como en Java */
  zeroFields?: boolean;
  /**
   * trampa (0.71.0): los métodos se buscan desde la clase con que se declaró la variable, y dentro de un método, desde
   * la clase del método, sin enlace dinámico: lo que hace C++ cuando el método de la base no es virtual
   */
  staticSelf?: boolean;
  /** trampa (0.72.0): los métodos sin virtual (StructDef.nv) se enlazan dinámicamente, como en Java y Python */
  allVirtual?: boolean;
  /**
   * (0.75.0) permite un catch que nunca se usa porque uno de antes ya atrapa su clase: en Java no compila, pero C++ (con
   * un aviso) y Python lo aceptan, y se usa el primero que coincide (ex-errors)
   */
  lateCatch?: boolean;
  /**
   * trampas de las colecciones (0.78.0): `insertion`, los mapas y conjuntos se recorren en el orden en que se agregaron
   * (no ordenados); `list`, un conjunto guarda los repetidos, en el orden en que llegan; `keepFirst`, guardar una clave
   * que ya está no cambia su valor; `incOne`, contar una clave le pone 1 (m[k] = 1) en vez de sumarle 1
   */
  coll?: 'insertion' | 'list' | 'keepFirst' | 'incOne';
  /** datos que se escriben en el teclado, en orden: cada Leer (read) toma el siguiente */
  input?: number[];
  /** archivos que ya existen al empezar (0.65.0): nombre → contenido */
  files?: Record<string, string>;
  /** archivos binarios que ya existen al empezar (0.66.0): nombre → la estructura y los valores de cada registro */
  bfiles?: BFiles;
  /** rastreo paso a paso (0.49.0): se llama después de cada instrucción simple, al evaluar cada condición, al entrar en una función y en cada return */
  onStep?: (e: StepEvent, stack: () => FrameView[], out: string, heap: () => HeapSnap | undefined, files: () => FileSnap[] | undefined) => void;
}

export function run(prog: Stmt[] | Program, opts: RunOptions = {}): RunResult {
  const { funcs: fs, main: body } = Array.isArray(prog) ? { funcs: [], main: prog } : prog;
  const structs = new Map((Array.isArray(prog) ? [] : prog.structs ?? []).map(d => [d.name, d]));
  // Excepciones (0.75.0): las clases, si una es la otra o hereda de ella, y las atrapadas en los catch abiertos.
  const excs = new Map((Array.isArray(prog) ? [] : prog.excs ?? []).map(x => [x.name, x]));
  for (const x of excs.values()) if (x.base && !excs.has(x.base)) throw new InvalidProgram(`excepción sin definir: ${x.base}`);
  const isExc = (ex: string, cls: string): boolean => ex === cls || (!!excs.get(ex)?.base && isExc(excs.get(ex)!.base!, cls));
  const caught: { v: string; ex: string }[] = [];
  {
    // Un catch después de otro que ya atrapa su clase (o una base) nunca se usa: en Java no compila, y C++ lo avisa.
    const walk = (x: unknown): void => {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) { x.forEach(walk); return; }
      const o = x as Record<string, unknown>;
      if (o.k === 'try') {
        const cs = o.catches as Catch[];
        cs.forEach((c, i) => {
          if (c.ex !== null && !excs.has(c.ex)) throw new InvalidProgram(`excepción sin definir: ${c.ex}`);
          if (!opts.lateCatch && cs.slice(0, i).some(b => b.ex === null || (c.ex !== null && isExc(c.ex, b.ex)))) throw new InvalidProgram(`el catch de ${c.ex ?? 'cualquier excepción'} nunca se usa: uno de antes ya la atrapa`);
        });
        if (!cs.length && !o.fin) throw new InvalidProgram('try sin catch ni finally');
      }
      Object.values(o).forEach(walk);
    };
    if (!Array.isArray(prog)) walk([prog.funcs, prog.main, prog.structs ?? []]);
  }
  const maxSteps = opts.maxSteps ?? 20000;
  const maxDepth = opts.maxDepth ?? 200;
  const funcs = new Map(fs.map(f => [f.name, f]));
  const fTypes = new Map(fs.map(f => [f.name, funcTypes(f)]));
  // Solo para los programas generados: el código del alumno (lenient) puede escribir i < strlen(s).
  if (!opts.lenient && lenUse([fs, body]).misplaced) throw new InvalidProgram('la longitud de una cadena se guarda primero en un int');
  let env = new Map<string, Val>();
  // Arreglos y cadenas de la función actual. Un arreglo pasado a una función es el mismo objeto (C y C++
  // pasan su dirección y Java su referencia): lo que la función le haga se ve al regresar.
  let arrs = new Map<string, Q[]>();
  let strs = new Map<string, string>();
  // Cadena que cambia declarada sin valor (0.66.0): usarla antes de darle uno detiene el programa (en C tendría basura).
  const UNSET = '\u0000';
  const strOf = (name: string): string => { const t = strs.get(name) ?? bad(`cadena sin declarar: ${name}`); return t === UNSET ? bad(`la cadena ${name} se usa antes de tener valor`) : t; };
  const capOf = new Map<string, number>();
  const strSet = (name: string, t: string) => {
    if (!strs.has(name) || !capOf.has(name)) bad(`${name} no es una cadena que cambia`);
    if (t.length >= capOf.get(name)!) bad(`«${t}» no cabe en ${name} (char[${capOf.get(name)}] en C)`);
    strs.set(name, t);
  };
  const arrText = (a: Q[]) => `{${a.map(q => q.n.toString()).join(', ')}}`;
  const arrOf = (name: string) => arrs.get(name) ?? bad(`arreglo sin declarar: ${name}`);
  let mats = new Map<string, Q[][]>();
  // Variables compartidas (arreglos de 1 elemento en el modelo) y apuntadores de la función actual.
  let boxes = new Set<string>(), ptrs = new Set<string>();
  const boxOf = (name: string) => (boxes.has(name) ? arrOf(name) : bad(`${name} no es una variable compartida`));
  const matOf = (name: string) => mats.get(name) ?? bad(`matriz sin declarar: ${name}`);
  // Objetos (estructuras) de la función actual: cada uno es la lista de sus campos. Un apuntador o referencia
  // (optr) es el mismo arreglo que su objeto; una copia es otro. `self`: el objeto del método actual.
  let objs = new Map<string, Q[]>(), otype = new Map<string, string>(), optrs = new Set<string>(), sarrs = new Map<string, Q[][]>();
  /** Arreglos de referencias (0.72.0): se guardan en sarrs, pero sus elementos son los objetos de otras variables. */
  const rarrs = new Set<string>();
  let self: { obj: Q[]; st: string; rt?: string } | null = null;
  // Objetos creados con un constructor (0.68.0): los campos a los que todavía no se les dio valor. NULLOBJ: lo que
  // guarda una variable de oset que no se refiere a ningún objeto.
  const unsetF = new WeakMap<Q[], Set<number>>();
  // Herencia (0.71.0): la clase con que se creó cada objeto, para buscar sus métodos (enlace dinámico).
  const rtype = new WeakMap<Q[], string>();
  /** (0.79.0) Los atributos de cada objeto que se refieren a otros objetos (refs). */
  const attrs = new WeakMap<Q[], Map<string, Q[]>>();
  /** (0.85.0) Las listas de referencias de cada objeto (lrefs), con los objetos en el orden en que se agregaron. */
  const alists = new WeakMap<Q[], Map<string, Q[][]>>();
  const alistOf = (o: Q[], f: string) => { if (!alists.has(o)) alists.set(o, new Map()); const m = alists.get(o)!; if (!m.has(f)) m.set(f, []); return m.get(f)!; };
  /** (0.79.0) El objeto que acaba de crear una fábrica con retnew (lo toma callFn al terminar). */
  let made: Q[] | null = null;
  /** (0.79.0) El objeto que regresó la última llamada a una fábrica (lo toma ofact). */
  let factOut: Q[] | null = null;
  const NULLOBJ: Q[] = [];
  // Listas (0.77.0): se guardan en arrs como los arreglos; estas son las que son listas y las que recorre un for de
  // cada elemento (dentro de él no cambian: en Java sería ConcurrentModificationException y en Rust no compila).
  const lists = new WeakSet<Q[]>(), walking = new Set<Q[]>();
  // Mapas y conjuntos (0.78.0): solo en main. Un conjunto con la trampa `list` es un arreglo con repetidos.
  const dicts = new Map<string, Map<number, number>>(), csets = new Map<string, number[]>(), dwalk = new Set<object>();
  const sorted = (xs: number[]) => (opts.coll === 'insertion' || opts.coll === 'list' ? [...xs] : [...xs].sort((a, b) => a - b));
  const dictOf = (name: string) => (depth ? undefined : dicts.get(name)) ?? bad(`${name} no es un mapa`);
  const csetOf = (name: string) => (depth ? undefined : csets.get(name)) ?? bad(`${name} no es un conjunto`);
  const ckey = (e: Expr): number => { const x = L(ev(e)); if (x.t !== 'int') bad(x.t === 'char' ? 'un char como clave de un mapa de int' : 'la clave no es un entero'); return Number((x as { v: Q }).v.n); };
  const cchange = (o: object, name: string) => { if (dwalk.has(o)) bad(`${name} cambia mientras un for lo recorre (en Java sería ConcurrentModificationException)`); };
  const collText = (name: string) => {
    if (dicts.has(name)) { const m = dicts.get(name)!; return `{${sorted([...m.keys()]).map(k => `${k}: ${m.get(k)}`).join(', ')}}`; }
    return `{${sorted(csets.get(name)!).join(', ')}}`;
  };
  const listOf = (name: string): Q[] => { const a = arrOf(name); return lists.has(a) ? a : bad(`${name} no es una lista`); };
  const lpos = (e: Expr, a: Q[], name: string, mode: 'get' | 'add' | 'del'): number => {
    const q = num(ev(e));
    if (!q.isInt()) bad('índice no entero');
    const k = Number(q.n);
    // (un índice negativo en Python cuenta desde el final: no se usa)
    if (k < 0) bad(`índice negativo en la lista ${name}`);
    if (mode === 'add' && k > a.length) bad(`insertar en ${k} con ${a.length} elementos (en C++ no está definido)`);
    if (mode === 'del' && k >= a.length) bad(`quitar el ${k} con ${a.length} elementos (en C++ no está definido)`);
    if (mode === 'get' && k >= a.length) throw new Thrown(RANGE, `${c(`${name}[${k}]`)} no existe: la lista tiene ${a.length} elemento${a.length === 1 ? '' : 's'}${a.length ? ` (índices 0 a ${a.length - 1})` : ''}, y el programa se detiene`);
    return k;
  };
  const lchange = (a: Q[], name: string) => { if (walking.has(a)) bad(`la lista ${name} cambia mientras un for la recorre`); };
  // Objetos con un apuntador o referencia vivo: reemplazarlos (g[i] = …, intercambiar elementos) cambiaría la
  // salida entre C (el apuntador ve el lugar) y Java (la referencia ve el objeto anterior), así que se rechaza.
  const aliased = new Map<Q[], number>();
  let frameAliases: Q[][] = [];
  const holdAlias = (o: Q[]) => { aliased.set(o, (aliased.get(o) ?? 0) + 1); frameAliases.push(o); };
  const releaseAliases = (list: Q[][]) => { for (const o of list) { const n = aliased.get(o)! - 1; if (n) aliased.set(o, n); else aliased.delete(o); } };
  const stOf = (st: string) => structs.get(st) ?? bad(`estructura sin definir: ${st}`);
  // ── Montón (Programación 2): los nodos viven fuera de las funciones; los apuntadores son variables (Val ptr). ──
  const heap: HeapNode[] = [];
  const heapProg = usesHeap(prog);
  const lost: { s: Stmt; ids: number[] }[] = [];
  const reported = new Set<number>();
  /** Apuntadores de la función actual y la estructura a la que apuntan. */
  let ptypes = ptrTypes(body);
  const envStack: Map<string, Val>[] = [];
  const heapBad = (kind: HeapError['kind'], m: string): never => { throw new HeapError(kind, m); };
  // ── Archivos (0.65.0): el disco (nombre → texto), los archivos abiertos y, por función, sus variables de archivo. ──
  // Lo que se escribe queda en el búfer del archivo abierto y llega al disco al cerrarlo, como en los cinco
  // lenguajes con archivos pequeños: quien lee el archivo antes de que se cierre no lo ve.
  const disk = new Map<string, string>(Object.entries(opts.files ?? {}));
  // Archivos binarios (0.66.0): sus bytes (un carácter por byte) y la estructura que guarda cada uno.
  const binFiles = new Set<string>(), layout = new Map<string, string>();
  const recSize = (st: string) => {
    const d = structs.get(st); if (!d) throw new InvalidProgram(`estructura sin definir: ${st}`);
    if (d.links?.length || d.methods?.length) throw new InvalidProgram(`${st} no se puede guardar en un archivo binario`);
    return 4 * d.fields.length;
  };
  for (const [name, f] of Object.entries(opts.bfiles ?? {})) {
    if (disk.has(name)) throw new InvalidProgram(`${name} está dos veces`);
    const n = recSize(f.st) / 4;
    if (f.recs.some(x => x.length !== n)) throw new InvalidProgram(`${name}: cada registro de ${f.st} tiene ${n} campos`);
    disk.set(name, intBytes(f.recs.flat())); binFiles.add(name); layout.set(name, f.st);
  }
  const fileOrder = [...disk.keys()];
  type OpenFile = { path: string; mode: FMode; h: string; fn: string; pos: number; buf: string; open: boolean; bin: boolean; eof: boolean; last?: 'r' | 'w' };
  const opened: OpenFile[] = [];
  let fhs = new Map<string, OpenFile>();
  const fileProg = usesFiles(prog) || !!opts.files || !!opts.bfiles;
  const fh = (h: string, want: 'r' | 'w', bin = false): OpenFile => {
    const o = fhs.get(h)?.open ? fhs.get(h)! : bad(`${h} no tiene un archivo abierto`);
    if (want === 'r' && o.mode !== 'r' && o.mode !== 'u') bad(`${o.path} se abrió para escribir y se intenta leer`);
    if (want === 'w' && o.mode === 'r') bad(`${o.path} se abrió para leer y se intenta escribir`);
    if (o.bin !== bin) bad(bin ? `${o.path} se abrió como texto: fread, fwrite y fseek son para archivos binarios` : `${o.path} es un archivo binario: se lee y se escribe con fread y fwrite`);
    return o;
  };
  /** Lee una estructura completa (0.66.0); false si ya no queda nada (la estructura no cambia y feof empieza a ser verdadero). */
  const readRec = (o: OpenFile, r: FRec): boolean => {
    if (o.mode === 'u' && o.last === 'w') bad('entre escribir y leer el mismo archivo hace falta fseek');
    const t = disk.get(o.path) ?? '', size = recSize(r.st);
    const target = resolve(r.o);
    if (target.st !== r.st) bad(`${r.o.obj} no es una estructura ${r.st}`);
    if (layout.get(o.path) && layout.get(o.path) !== r.st) bad(`${o.path} guarda estructuras ${layout.get(o.path)}`);
    o.last = 'r';
    if (o.pos >= t.length) { o.eof = true; return false; }
    if (o.pos + size > t.length) bad('se lee un registro incompleto: quedan menos bytes que el tamaño de la estructura');
    bytesInts(t, o.pos, size / 4).forEach((x, i) => { target.obj[i] = Q.of(x); });
    o.pos += size;
    return true;
  };
  const writeRec = (o: OpenFile, r: FRec) => {
    if (o.mode === 'u' && o.last === 'r') bad('entre leer y escribir el mismo archivo hace falta fseek');
    const src = resolve(r.o);
    if (src.st !== r.st) bad(`${r.o.obj} no es una estructura ${r.st}`);
    if (layout.get(o.path) && layout.get(o.path) !== r.st) bad(`${o.path} guarda estructuras ${layout.get(o.path)}`);
    layout.set(o.path, r.st);
    const bytes = intBytes(src.obj.map(q => { if (!q.isInt()) bad('solo se guardan enteros'); return q.n; }));
    o.last = 'w';
    if (o.mode === 'u') {
      const t = disk.get(o.path) ?? '';
      disk.set(o.path, t.slice(0, o.pos) + bytes + t.slice(o.pos + bytes.length));
      o.pos += bytes.length;
      return;
    }
    o.buf += bytes;
    if (o.buf.length > 2000) bad('se escribe demasiado en un archivo');
  };
  /** Salta espacios y saltos de línea; ¿queda un entero? */
  const skipWs = (o: OpenFile) => { const t = disk.get(o.path) ?? ''; while (o.pos < t.length && /\s/.test(t[o.pos])) o.pos++; return o.pos < t.length; };
  const readInt = (o: OpenFile): Q => {
    const t = disk.get(o.path) ?? '';
    if (!skipWs(o)) bad(`se lee después del fin de ${o.path}`);
    const m = /^-?\d+/.exec(t.slice(o.pos));
    if (!m) bad(`${o.path} tiene algo que no es un número entero`);
    o.pos += m![0].length;
    return Q.of(BigInt(m![0]));
  };
  /**
   * Un renglón con un entero por nombre. Los listados generados leen siempre renglones completos (Python y Rust leen
   * por renglón); el código del alumno (lenient) lee número por número, como fscanf, >> y nextInt.
   */
  const readLine = (o: OpenFile, names: string[], line?: FLine) => {
    const t = disk.get(o.path) ?? '';
    if (line) {
      if (!skipWs(o)) bad(`se lee después del fin de ${o.path}`);
      let e = t.indexOf('\n', o.pos); if (e < 0) e = t.length;
      const fields = t.slice(o.pos, e).trim().split(/\s+/);
      if (fields.length < names.length) bad('el renglón tiene menos valores de los que se leen');
      if (line === 'exact' && fields.length > names.length) bad('el renglón tiene más valores de los que se leen');
      names.forEach((n, i) => {
        if (capOf.has(n) && strs.has(n)) { strSet(n, fields[i]); return; }
        if (types.get(n) !== 'int') bad('solo se leen enteros (o palabras, en una cadena) de un archivo');
        if (!/^-?\d+$/.test(fields[i])) bad(`${o.path} tiene algo que no es un número entero`);
        store(n, { t: 'int', v: Q.of(BigInt(fields[i])) });
      });
      o.pos = Math.min(e + 1, t.length);
      return;
    }
    if (!opts.lenient) { skipWs(o); if (o.pos > 0 && t[o.pos - 1] !== '\n') bad('se lee a la mitad de un renglón'); }
    for (const n of names) {
      if (capOf.has(n) && strs.has(n)) {
        // Una palabra (0.66.0): hasta el siguiente espacio o salto de línea, como %s, >> y next().
        if (!skipWs(o)) bad(`se lee después del fin de ${o.path}`);
        const w = /^\S+/.exec(t.slice(o.pos))![0];
        o.pos += w.length;
        strSet(n, w);
        continue;
      }
      if (types.get(n) !== 'int') bad('solo se leen enteros (o palabras, en una cadena) de un archivo');
      store(n, { t: 'int', v: readInt(o) });
    }
    if (!opts.lenient) {
      while (o.pos < t.length && (t[o.pos] === ' ' || t[o.pos] === '\t')) o.pos++;
      if (o.pos < t.length && t[o.pos] !== '\n') bad('el renglón tiene más números de los que se leen');
      if (o.pos < t.length) o.pos++;
    }
  };
  const closeFile = (o: OpenFile) => {
    if (o.mode !== 'r') {
      if (opened.some(x => x.open && x !== o && x.path === o.path)) bad(`${o.path} se guarda mientras otra variable lo tiene abierto`);
      disk.set(o.path, (disk.get(o.path) ?? '') + o.buf);
      o.buf = '';
    }
    // La variable sigue declarada (cerrada): no se vuelve a usar para otro archivo en la misma llamada, como en C,
    // C++ y Java, donde volver a declararla no compila.
    o.open = false;
  };
  const filesNow = (): FileSnap[] | undefined => {
    if (!fileProg) return undefined;
    return fileOrder.map(name => binFiles.has(name) ? {
      name, text: disk.get(name) ?? '',
      pending: opened.filter(o => o.open && o.path === name).map(o => o.buf).join(''),
      open: opened.filter(o => o.open && o.path === name).map(o => ({ h: o.h, ...(o.fn !== curFn ? { fn: o.fn } : {}), mode: o.mode, ...(o.mode === 'r' || o.mode === 'u' ? { at: o.pos } : {}) })),
      bin: layout.has(name) ? { fields: stOf(layout.get(name)!).fields.slice() } : {},
    } : ({
      name, text: disk.get(name) ?? '',
      pending: opened.filter(o => o.open && o.path === name).map(o => o.buf).join(''),
      open: opened.filter(o => o.open && o.path === name).map(o => {
        const t = disk.get(name) ?? '';
        const rest = o.mode === 'r' ? (() => { let k = o.pos; while (k < t.length && /\s/.test(t[k]) && t[k] !== '\n') k++; if (t[k] === '\n' && k > 0 && t[k - 1] !== '\n') k++; return k; })() : 0;
        return { h: o.h, ...(o.fn !== curFn ? { fn: o.fn } : {}), mode: o.mode, ...(o.mode === 'r' ? { at: (t.slice(0, rest).match(/\n/g) ?? []).length } : {}) };
      }),
    }));
  };
  const linkIx = (st: string, f: string) => { const i = (stOf(st).links ?? []).indexOf(f); return i < 0 ? bad(`${st} no tiene el enlace ${f}`) : i; };
  const nodeAt = (p: number | null, what: string): HeapNode => {
    if (p === null) return heapBad('null', `${what}: el apuntador vale NULL`);
    const n = heap[p];
    return n.freed ? heapBad('freed', `${what}: el nodo ya se liberó`) : n;
  };
  const pev = (e: PExpr): number | null => {
    switch (e.k) {
      case 'null': return null;
      case 'pv': { const x = env.get(e.name) ?? bad(`apuntador sin valor: ${e.name}`); return x.t === 'ptr' ? x.p : bad(`${e.name} no es un apuntador`); }
      case 'pl': { const n = nodeAt(pev(e.p), pcode(e)); R(n.links); if (n.unset?.has(e.f)) bad(`campo sin valor: ${e.f}`); return n.links[linkIx(n.st, e.f)]; }
      case 'pnew': {
        const d = stOf(e.st), nf = d.fields.length, nl = (d.links ?? []).length;
        if (!d.links) bad(`${e.st} no es un nodo`);
        // malloc(sizeof(struct Nodo)) o new Nodo: un nodo con sus campos sin valor.
        if (!e.args.length) { heap.push({ id: heap.length, st: e.st, vals: d.fields.map(() => Q.of(0)), links: d.links!.map(() => null), freed: false, unset: new Set([...d.fields, ...d.links!]) }); return heap.length - 1; }
        if (e.args.length !== nf + nl) bad(`${e.st} tiene ${nf + nl} campos`);
        const vals = e.args.slice(0, nf).map(a => { const x = L(ev(a)); return x.t === 'int' ? x.v : bad('los campos son int'); });
        const links = e.args.slice(nf).map(a => (a.k === 'pa' ? pev(a.p) : bad('un enlace es un apuntador')));
        heap.push({ id: heap.length, st: e.st, vals, links, freed: false });
        return heap.length - 1;
      }
      case 'pcall': { const r = callFn(e.f, e.args); return r && r.t === 'ptr' ? r.p : bad(`${e.f} no regresa un apuntador`); }
    }
  };
  const pstore = (name: string, p: number | null) => {
    const st = ptypes.get(name) ?? bad(`${name} no es un apuntador`);
    if (p !== null && heap[p].st !== st) bad(`${name} apunta a ${st}`);
    env.set(name, { t: 'ptr', p });
  };
  /** Texto de una lista desde un nodo: «3 → 5 → NULL» (sigue el primer enlace, hasta 12 nodos). */
  // Un árbol (nodo con dos enlaces, 0.64.0): el subárbol en una línea, «5(3, 8(7, -))», como imprimirArbol.
  const shapeText = (p: number | null, seen: Set<number>): string => {
    if (p === null) return '-';
    const n = heap[p];
    if (n.freed) return '(liberado)';
    if (seen.has(p) || seen.size >= 15) return '…';
    seen.add(p);
    const v = n.vals.map(x => x.n.toString()).join('|');
    const [l, r] = n.links;
    return l === null && r === null ? v : `${v}(${shapeText(l, seen)}, ${shapeText(r, seen)})`;
  };
  const chainText = (p: number | null): string => {
    if (p !== null && heap[p].links.length === 2) return shapeText(p, new Set());
    const parts: string[] = [];
    const seen = new Set<number>();
    for (let q = p; ; ) {
      if (q === null) { parts.push('NULL'); break; }
      if (seen.has(q) || parts.length >= 12) { parts.push('…'); break; }
      seen.add(q);
      const n = heap[q];
      if (n.freed) { parts.push('(liberado)'); break; }
      parts.push(n.vals.map(x => x.n.toString()).join('|'));
      q = n.links.length === 1 ? n.links[0] : null;
      if (n.links.length !== 1) break;
    }
    return parts.join(' → ');
  };
  /** Nodos que se alcanzan desde los apuntadores de todas las funciones activas. */
  const reachable = (): Set<number> => {
    const seen = new Set<number>();
    const visit = (p: number | null) => { while (p !== null && !seen.has(p) && !heap[p].freed) { seen.add(p); const n = heap[p]; n.links.slice(1).forEach(visit); p = n.links[0] ?? null; } };
    for (const e of [...envStack, env]) for (const x of e.values()) if (x.t === 'ptr') visit(x.p);
    return seen;
  };
  /** Después de cada instrucción: los nodos sin liberar que dejaron de alcanzarse son una fuga (en C y C++). */
  const checkLost = (st: Stmt) => {
    if (!heap.length) return;
    const r = reachable();
    const ids = heap.filter(n => !n.freed && !r.has(n.id) && !reported.has(n.id)).map(n => n.id);
    if (ids.length) { ids.forEach(i => reported.add(i)); lost.push({ s: st, ids }); }
  };
  const fieldIx = (st: string, f: string) => { const i = stOf(st).fields.indexOf(f); return i < 0 ? bad(`${st} no tiene el campo ${f}`) : i; };
  /** Un atributo privado (0.69.0) solo se usa dentro de un método o del constructor de su clase. */
  // Con herencia (0.71.0): un atributo privado solo lo usan los métodos de la clase que lo declara (no los de sus
  // hijas); uno protegido, también los de las hijas. Fuera de la clase, ninguno.
  const privCheck = (st: string, at: ORef, f: string) => {
    const d = declarerOf(st, f, structs) ?? stOf(st);
    if (!d.priv && !d.prot) return;
    if (self && (d.priv ? self.st === d.name : isSubclass(self.st, d.name, structs))) return;
    const where = self ? `en ${self.st}, ` : 'fuera de la clase ';
    throw new ObjError('private', `${f} es un atributo ${d.priv ? 'privado' : 'protegido'} de ${d.name}: ${where}no se puede usar`, at.via === 'self' ? 'this' : at.obj, f);
  };
  /** La clase con que se creó el objeto (la de una referencia a una base puede ser una hija). */
  const rtOf = (r: { obj: Q[]; st: string }) => rtype.get(r.obj) ?? r.st;
  const unsetCheck = (o: Q[], k: number, at: ORef, f: string) => { if (unsetF.get(o)?.has(k)) throw new ObjError('unset', `el campo ${f} se usa sin haberle dado valor`, at.via === 'self' ? 'this' : at.obj, f); };
  const objText = (st: string, o: Q[]) => `{${stOf(st).fields.map((f, i) => `${f} = ${o[i].n}`).join(', ')}}`;
  const resolve = (o: ORef): { obj: Q[]; st: string } => {
    if (o.via === 'self') return self ?? bad('el objeto del método fuera de un método');
    if (o.via === 'super') {
      if (!self) bad('super fuera de un método');
      if (stOf(self!.st).base !== o.obj) bad(`${o.obj} no es la base de ${self!.st}`);
      return { obj: self!.obj, st: o.obj };
    }
    if (o.via === 'attr') {
      // (0.79.0) El objeto al que se refiere un atributo del objeto del método.
      if (!self) bad('un atributo fuera de un método');
      const d = refOf(self!.st, o.obj, structs) ?? bad(`${self!.st} no tiene el atributo ${o.obj}`);
      const x = attrs.get(self!.obj)?.get(o.obj);
      if (!x) throw new ObjError('unset', `el atributo ${o.obj} se usa sin haberle dado valor`, 'this', o.obj);
      return { obj: x, st: d.st };
    }
    if (o.via === 'ref' && o.i) {
      // Arreglo de referencias (0.72.0): el elemento es el mismo objeto que la variable.
      if (!rarrs.has(o.obj)) bad(`${o.obj} no es un arreglo de referencias`);
      const g = sarrs.get(o.obj)!;
      return { obj: g[index(o.i, g.length, 'rango')], st: otype.get(o.obj)! };
    }
    if (o.via === 'ref') {
      const x = objs.get(o.obj) ?? bad(`objeto sin declarar: ${o.obj}`);
      if (!optrs.has(o.obj)) bad(`${o.obj} no es una referencia`);
      if (x === NULLOBJ) throw new ObjError('null', `${o.obj} no se refiere a ningún objeto (null)`, o.obj);
      return { obj: x, st: otype.get(o.obj)! };
    }
    if (o.i) {
      const g = sarrs.get(o.obj) ?? bad(`arreglo de estructuras sin declarar: ${o.obj}`);
      return { obj: g[index(o.i, g.length, 'rango')], st: otype.get(o.obj)! };
    }
    const x = objs.get(o.obj) ?? bad(`objeto sin declarar: ${o.obj}`);
    // En el código del alumno lo revisa el analizador (en Java y Python el objeto es una referencia y el parámetro puede ser por valor).
    if (!opts.lenient && optrs.has(o.obj) !== (o.via === 'ptr')) bad(o.via === 'ptr' ? `${o.obj} no es un apuntador ni una referencia` : `${o.obj} es un apuntador: se usa ${o.obj}->campo`);
    return { obj: x, st: otype.get(o.obj)! };
  };
  // En el código del alumno el analizador ya revisa los alcances: una estructura declarada dentro de un ciclo se vuelve a crear en cada vuelta.
  // También se vuelve a crear la que declara la misma instrucción (dentro de un ciclo) en un programa generado.
  const declOf = new WeakMap<Q[], Stmt>();
  const newObjName = (name: string, s?: Stmt) => { if ((opts.lenient || (s && declOf.get(objs.get(name)!) === s)) && objs.has(name) && !optrs.has(name)) { objs.delete(name); return; } if (objs.has(name) || sarrs.has(name) || env.has(name) || arrs.has(name)) bad(`${name} ya está declarado`); };
  const matText = (m: Q[][]) => `{${m.map(arrText).join(', ')}}`;
  /** Fila y columna de m[i][j], revisadas por separado (m[0][cols] no es m[1][0]: está fuera de rango). */
  const cell = (name: string, ei: Expr, ej: Expr): [Q[], number] => {
    const m = matOf(name);
    const i = index(ei, m.length, 'rango (fila)');
    return [m[i], index(ej, m[i].length, 'rango (columna)')];
  };
  const index = (e: Expr, size: number, what: string): number => {
    const i = num(ev(e));
    if (!i.isInt()) bad('índice no entero');
    const k = Number(i.n);
    if (opts.pyIndex && k < 0 && k >= -size) return k + size;   // Python: a[-1] es el último
    if (k < 0 || k >= size) bad(`índice fuera de ${what}: ${k} (tamaño ${size})`);
    return k;
  };
  const charOk = (q: Q): Val => { if (!q.isInt() || q.n < 32n || q.n > 126n) bad('carácter fuera de ASCII imprimible'); return { t: 'char', v: q }; };
  let types = declTypes(body);
  const mainTypes = types;
  const traces: Record<string, TraceRow[]> = {};
  const calls: CallRow[] = [];
  let out = '', count = 0, depth = 0;
  const hook = opts.onStep;
  let curFn = 'main';
  const callers: { fn: string; st: { env: Map<string, Val>; arrs: Map<string, Q[]>; strs: Map<string, string>; mats: Map<string, Q[][]>; boxes: Set<string>; ptrs: Set<string>; objs: Map<string, Q[]>; otype: Map<string, string>; optrs: Set<string>; sarrs: Map<string, Q[][]>; self: { obj: Q[]; st: string; rt?: string } | null } }[] = [];
  // Llamadas evaluadas en la expresión actual y si alguna imprimió: si hay dos o más y alguna imprime, el
  // orden de la salida no está especificado en C y C++ (operandos y argumentos sin orden definido).
  // También se registra lo que la instrucción lee (arreglos, objetos) y lo que modifican las funciones que llama:
  // printf("%d %d", c.saldo, retira(&c, 30)) no tiene un orden definido en C (gcc evalúa primero la llamada).
  type Root = { calls: number; printed: boolean; depth: number; reads: Set<object>; w: Set<object>; cw: Set<object> };
  const newRoot = (): Root => ({ calls: 0, printed: false, depth, reads: new Set(), w: new Set(), cw: new Set() });
  let root: Root = newRoot();
  const R = (o: object) => { if (depth === root.depth) root.reads.add(o); };
  const W = (o: object) => { if (depth > root.depth) root.cw.add(o); else root.w.add(o); };
  const evRoot = <T>(f: () => T): T => {
    const saved = root; root = newRoot();
    let x: T;
    try { x = f(); } catch (e) { if (e instanceof Thrown) root = saved; throw e; }
    if (root.calls > 1 && root.printed) bad('dos llamadas en la misma instrucción y alguna imprime (el orden no está definido en C)');
    for (const o of root.cw) if (root.reads.has(o)) bad('una función modifica algo que se lee en la misma instrucción (el orden no está definido en C)');
    for (const o of root.cw) saved.cw.add(o);
    if (root.depth > saved.depth) for (const o of root.w) saved.cw.add(o);
    root = saved;
    return x;
  };
  const bad = (m: string): never => { throw new InvalidProgram(m); };
  /** Con `lenient`, un booleano vale 1 o 0 donde se espera un número. */
  const L = (x: Val): Val => (opts.lenient && x.t === 'bool' ? { t: 'int', v: Q.of(x.b ? 1 : 0) } : x);
  const truth = (x: Val): Val => (opts.lenient && 'v' in x ? { t: 'bool', b: !x.v.isZero() } : x);
  const num = (x: Val): Q => { const y = L(x); return y.t === 'bool' || y.t === 'ptr' ? bad('se esperaba un número') : y.v; };
  const intOk = (q: Q): Val => { if (q.abs().cmp(Q.of(LIMIT - 1)) > 0) bad('desbordamiento de int'); return { t: 'int', v: q }; };
  const trunc = (q: Q): Q => { const f = q.floor(); return Q.of(q.sign() < 0 && !q.isInt() ? f + 1n : f); };

  const ev = (e: Expr): Val => {
    switch (e.k) {
      case 'lit': return { t: e.t, v: e.v };
      case 'var': { const x = env.get(e.name); return x ?? bad(`variable sin valor: ${e.name}`); }
      case 'idx': { const a = arrOf(e.name); R(a); return { t: 'int', v: a[index(e.i, a.length, 'rango')] }; }
      case 'idx2': { const [row, j] = cell(e.name, e.i, e.j); R(row); return { t: 'int', v: row[j] }; }
      case 'bvar': { const b = boxOf(e.name); R(b); return { t: 'int', v: b[0] }; }
      case 'rvar': { const b = arrOf(e.name); R(b); return { t: 'int', v: b[0] }; }
      case 'deref': { const a = arrOf(e.name); R(a); return { t: 'int', v: a[e.i ? index(e.i, a.length, 'rango') : 0] }; }
      case 'peq': return { t: 'bool', b: arrOf(e.a) === arrOf(e.b) };
      case 'rarg': return bad('&a solo puede ser argumento de un parámetro por referencia');
      case 'chr': {
        const t = strOf(e.name);
        // El índice se evalúa una sola vez (s[i++]).
        const k = e.nul ? index({ k: 'lit', t: 'int', v: num(ev(e.i)) }, t.length + 1, 'la cadena') : index(e.i, t.length, 'la cadena');
        return { t: 'char', v: Q.of(k === t.length ? 0 : t.charCodeAt(k)) };
      }
      case 'len': return { t: 'int', v: Q.of(strOf(e.name).length) };
      case 'svar': return bad('una cadena solo se imprime, se compara o se copia');
      case 'sizeof': return { t: 'int', v: Q.of(recSize(e.st)) };
      case 'feof': { const o = fhs.get(e.h)?.open ? fhs.get(e.h)! : bad(`${e.h} no tiene un archivo abierto`); return { t: 'bool', b: o.eof }; }
      case 'ftell': {
        const o = fhs.get(e.h)?.open ? fhs.get(e.h)! : bad(`${e.h} no tiene un archivo abierto`);
        if (!o.bin) bad('ftell solo en archivos binarios');
        if (o.mode === 'a') bad('ftell de un archivo abierto para agregar (cambia entre C y C++)');
        return { t: 'int', v: Q.of(o.mode === 'w' ? o.buf.length : o.pos) };
      }
      case 'scmp': { const a = strOf(e.a), b = e.lit ? e.b : strOf(e.b); return { t: 'bool', b: (a === b) === (e.op === '==') }; }
      case 'lget': { const a = listOf(e.name); R(a); return { t: 'int', v: a[lpos(e.i, a, e.name, 'get')] }; }
      case 'lsize': { const a = listOf(e.name); R(a); return { t: 'int', v: Q.of(a.length) }; }
      case 'dget': {
        const m = dictOf(e.name), key = ckey(e.key);
        if (!m.has(key)) throw new Thrown(RANGE, `la clave ${key} no está en ${c(e.name)}${m.size ? ` (sus claves: ${sorted([...m.keys()]).join(', ')})` : ', que está vacío'}, y el programa se detiene`);
        return { t: 'int', v: Q.of(m.get(key)!) };
      }
      case 'dhas': return { t: 'bool', b: dictOf(e.name).has(ckey(e.key)) };
      case 'dsize': return { t: 'int', v: Q.of(dictOf(e.name).size) };
      case 'chas': return { t: 'bool', b: csetOf(e.name).includes(ckey(e.e)) };
      case 'csize': return { t: 'int', v: Q.of(csetOf(e.name).length) };
      case 'alen': return { t: 'int', v: Q.of(mats.has(e.name) ? mats.get(e.name)!.length : sarrs.has(e.name) ? sarrs.get(e.name)!.length : arrOf(e.name).length) };
      case 'neg': { const x = ev(e.a); return x.t === 'int' || x.t === 'char' ? intOk(x.v.neg()) : x.t === 'double' ? { t: 'double', v: x.v.neg() } : bad('- de un booleano'); }
      case 'not': { const x = truth(ev(e.a)); return x.t === 'bool' ? { t: 'bool', b: !x.b } : bad('! de un número (no compila en Java)'); }
      case 'cast': { const x = num(ev(e.a)); return e.t === 'int' ? intOk(trunc(x)) : e.t === 'char' ? charOk(trunc(x)) : { t: 'double', v: x }; }
      case 'inc': {
        const x = env.get(e.name) ?? bad(`variable sin valor: ${e.name}`);
        const nv = num(x).add(Q.of(e.op === '++' ? 1 : -1));
        const y: Val = x.t === 'int' ? intOk(nv) : x.t === 'char' ? charOk(nv) : { t: 'double', v: nv };
        env.set(e.name, y);
        return e.post ? x : y;
      }
      case 'call': return callFn(e.f, e.args) ?? bad(`se usa el valor de ${e.f}, que es void`);
      case 'fld': { const r = resolve(e.o); privCheck(r.st, e.o, e.f); R(r.obj); if (e.o.i) R(sarrs.get(e.o.obj)!); const k = fieldIx(r.st, e.f); unsetCheck(r.obj, k, e.o, e.f); return { t: 'int', v: r.obj[k] }; }
      case 'mcall': return callFn(e.m, e.args, e.o) ?? bad(`se usa el valor de ${e.m}, que es void`);
      case 'sval': case 'sref': return bad('una estructura solo se pasa como argumento');
      case 'nf': { const n = nodeAt(pev(e.p), code(e)); R(n.vals); if (n.unset?.has(e.f)) bad(`campo sin valor: ${e.f}`); return { t: 'int', v: n.vals[fieldIx(n.st, e.f)] }; }
      case 'pcmp': { const a = pev(e.a), b = pev(e.b); return { t: 'bool', b: (a === b) === (e.op === '==') }; }
      case 'pa': return { t: 'ptr', p: pev(e.p) };
      case 'fnext': return intOk(readInt(fh(e.h, 'r')));
      case 'fhas': return { t: 'bool', b: skipWs(fh(e.h, 'r')) };
      case 'bin': {
        if (e.op === '&&' || e.op === '||') {
          const a = truth(ev(e.a)); if (a.t !== 'bool') bad('&& o || entre números');
          if (!opts.noShort && (a as { b: boolean }).b === (e.op === '||')) return a;
          const b = truth(ev(e.b)); if (b.t !== 'bool') bad('&& o || entre números');
          const x = (a as { b: boolean }).b, y = (b as { b: boolean }).b;
          return { t: 'bool', b: e.op === '&&' ? x && y : x || y };
        }
        // (0.77.0) En Java, v.get(i) == v.get(j) compara dos objetos Integer, no sus valores.
        if ((e.op === '==' || e.op === '!=') && (e.a.k === 'lget' || e.a.k === 'dget') && (e.b.k === 'lget' || e.b.k === 'dget')) bad('== entre dos elementos de una lista (en Java compara los objetos Integer)');
        const a = L(ev(e.a)), b = L(ev(e.b));
        if (a.t === 'ptr' || b.t === 'ptr') return bad('operación con un apuntador');
        if (a.t === 'bool' || b.t === 'bool') {
          if ((e.op === '==' || e.op === '!=') && a.t === 'bool' && b.t === 'bool') return { t: 'bool', b: (a.b === b.b) === (e.op === '==') };
          return bad('operación entre booleano y número');
        }
        const isInt = a.t !== 'double' && b.t !== 'double';
        const c = a.v.cmp(b.v);
        switch (e.op) {
          case '<': return { t: 'bool', b: c < 0 };
          case '<=': return { t: 'bool', b: c <= 0 };
          case '>': return { t: 'bool', b: c > 0 };
          case '>=': return { t: 'bool', b: c >= 0 };
          case '==': return { t: 'bool', b: c === 0 };
          case '!=': return { t: 'bool', b: c !== 0 };
        }
        let r: Q;
        switch (e.op) {
          case '+': r = a.v.add(b.v); break;
          case '-': r = a.v.sub(b.v); break;
          case '*': r = a.v.mul(b.v); break;
          case '/':
            if (b.v.isZero()) bad('división entre cero');
            if (!isInt) { r = a.v.div(b.v); break; }
            // C, C++ y Java truncan hacia cero; Python (//) redondea hacia abajo.
            r = opts.py ? Q.of(a.v.div(b.v).floor()) : trunc(a.v.div(b.v));
            if (opts.pyCheck && !r.eq(Q.of(a.v.div(b.v).floor()))) bad('en Python, // redondea hacia abajo y daría otro resultado');
            break;
          default: {
            if (!isInt) bad('% con decimales (no compila en C ni en C++)');
            if (b.v.isZero()) bad('módulo entre cero');
            const fl = a.v.sub(Q.of(a.v.div(b.v).floor()).mul(b.v));
            r = opts.py ? fl : a.v.sub(trunc(a.v.div(b.v)).mul(b.v));
            if (opts.pyCheck && !r.eq(fl)) bad('en Python, % lleva el signo del divisor y daría otro resultado');
          }
        }
        return isInt ? intOk(r) : { t: 'double', v: r };
      }
    }
  };
  /** Una variable modificada con ++/-- no puede aparecer otra vez en la misma instrucción (comportamiento no definido en C). */
  const seq = (target: string | null, ...es: Expr[]) => {
    const refs: string[] = [], incs: string[] = [];
    const walk = (e: Expr): void => {
      if (e.k === 'var') refs.push(e.name);
      else if (e.k === 'inc') incs.push(e.name);
      else if (e.k === 'bin') { walk(e.a); walk(e.b); } else if (e.k === 'neg' || e.k === 'not' || e.k === 'cast') walk(e.a);
      else if (e.k === 'call') e.args.forEach(walk);
      else if (e.k === 'idx' || e.k === 'chr' || e.k === 'lget') walk(e.i);
      else if (e.k === 'dget' || e.k === 'dhas') walk(e.key);
      else if (e.k === 'chas') walk(e.e);
      else if (e.k === 'idx2') { walk(e.i); walk(e.j); }
      else if (e.k === 'deref' && e.i) walk(e.i);
      else if (e.k === 'mcall') e.args.forEach(walk);
      else if ((e.k === 'fld' || e.k === 'sval' || e.k === 'sref') && e.o.i) walk(e.o.i);
    };
    es.forEach(walk);
    for (const n of incs) if (n === target || refs.includes(n) || incs.filter(x => x === n).length > 1) bad(`${n} se modifica y se usa en la misma instrucción`);
  };
  let inputAt = 0;
  const store = (name: string, x0: Val) => {
    const x = L(x0);
    const t = types.get(name) ?? bad(`variable sin declarar: ${name}`);
    if (x.t === 'bool') bad('se asigna un booleano');
    if (x.t === 'ptr') bad('se asigna un apuntador a una variable entera');
    if (t === 'int' && x.t === 'double') bad('se asigna un double a un int sin conversión (no compila en Java)');
    if (t === 'char' && x.t !== 'char') bad('se asigna un número a un char sin conversión (no compila en Java)');
    env.set(name, t === 'double' ? { t: 'double', v: (x as { v: Q }).v } : t === 'int' ? { t: 'int', v: (x as { v: Q }).v } : x);
  };
  // Con lenient (código del alumno) también cuenta cada condición: while (1) {} debe terminar en «demasiados pasos».
  const cond = (e: Expr): boolean => evRoot(() => {
    if (opts.lenient && ++count > maxSteps) bad('demasiados pasos'); seq(null, e); const x = truth(ev(e)); return x.t === 'bool' ? x.b : bad('la condición no es booleana (no compila en Java)'); });
  function callFn(name: string, args: Expr[], recv?: ORef): Val | null {
    const me0 = recv ? resolve(recv) : null;
    const isCtor = !!me0 && name === me0.st && !!stOf(me0.st).ctor;
    // Herencia (0.71.0): el método se busca desde la clase con que se creó el objeto (enlace dinámico; en C++ los
    // métodos redefinidos son virtual), salvo con super, que usa la versión de la base. Con `staticSelf` (la trampa
    // de C++ sin virtual), desde la clase con que se declaró la variable (o la del método, para this).
    const runtime = me0 ? (recv!.via === 'self' || recv!.via === 'super' ? self!.rt ?? self!.st : rtOf(me0)) : '';
    // Polimorfismo en C++ (0.72.0): un método que la clase de la variable recibe sin virtual (nv) también se busca desde ella.
    const nvAt = (st: string) => { const d = chainOf(st, structs).find(x => (x.methods ?? []).some(m => m.name === name)); return !!d?.nv?.includes(name); };
    const from = !me0 || isCtor ? '' : recv!.via === 'super' || opts.staticSelf || (!opts.allVirtual && nvAt(me0.st)) ? me0.st : runtime;
    let owner = me0?.st ?? '';
    let f: Func = me0 ? (isCtor ? stOf(me0.st).ctor! : (() => {
      for (const d of chainOf(from, structs)) { const m = (d.methods ?? []).find(x => x.name === name && !x.abs); if (m) { owner = d.name; return m; } }
      if (chainOf(from, structs).some(d => (d.methods ?? []).some(x => x.name === name))) bad(`${name} es abstracto en ${from}`);
      return bad(`${from} no tiene el método ${name}`);
    })()) : funcs.get(name) ?? bad(`función sin definir: ${name}`);
    const me = me0 ? { obj: me0.obj, st: owner, rt: runtime } : null;
    if (args.length !== f.params.length) bad(`${name} recibe ${f.params.length} argumentos`);
    // Los argumentos se evalúan antes de la llamada en los tres lenguajes: g(f(x)) tiene un orden definido;
    // solo se revisan entre sí (f(1) + g(2) o h(f(1), g(2)) no lo tienen si alguna imprime).
    const start = out.length;
    const ref = (i: number) => { const a = args[i]; return a.k === 'var' ? a.name : bad(`${name}: el argumento ${i + 1} debe ser una variable`); };
    const vals = evRoot(() => args.map((a, i) => {
      const t = f.params[i].t;
      if (t === 'int[]') { const x = arrOf(ref(i)); return opts.copyArrays ? x.slice() : x; }
      if (t === 'int[][]') {
        const x = matOf(ref(i));
        if (f.params[i].cols !== undefined && f.params[i].cols !== x[0].length) bad(`${name}: la matriz tiene ${x[0].length} columnas`);
        return opts.copyArrays ? x.map(r => r.slice()) : x;
      }
      if (t === 'string') return strs.get(ref(i)) ?? bad(`cadena sin declarar: ${ref(i)}`);
      if (t === 'S' || t === 'S&') {
        const want = t === 'S' ? 'sval' : 'sref';
        if (a.k !== want) bad(`${name}: el argumento ${i + 1} es una estructura ${t === 'S' ? 'por valor' : 'por referencia'}`);
        const r = resolve((a as { o: ORef }).o);
        const pst = f.params[i].st!;
        if (!isSubclass(rtOf(r), pst, structs)) {
          if ([...structs.values()].some(d => d.refs?.length || d.lrefs?.length)) throw new TypeMismatch(`${name}: el argumento ${i + 1} es un ${rtOf(r)}, que no es ${pst} (no compila)`);
          bad(`${name}: el argumento ${i + 1} es de otro tipo`);
        }
        // Dentro de la función, el parámetro es de la clase que dice (la variable puede ser de una hija, 0.72.0). Por
        // valor, C++ copia solo la parte de esa clase (el objeto «se rebana»: es de la base y usa sus métodos).
        if (t === 'S') {
          if (opts.shareStructs) return { sobj: r.obj, src: r.obj, jcopy: (a as { jcopy: boolean }).jcopy, st: pst };
          const sliced = rtOf(r) !== pst;
          const o = sliced ? r.obj.slice(0, stOf(pst).fields.length) : r.obj.slice();
          rtype.set(o, sliced ? pst : rtOf(r));
          return { sobj: o, src: r.obj, jcopy: (a as { jcopy: boolean }).jcopy, st: pst };
        }
        if (opts.copyStructs) { const o = r.obj.slice(); rtype.set(o, rtOf(r)); return { sobj: o, src: r.obj, jcopy: true, st: pst }; }
        return { sobj: r.obj, src: r.obj, jcopy: true, st: pst };
      }
      if (t === 'S[]') {
        const g = sarrs.get(ref(i)) ?? bad(`arreglo de estructuras sin declarar: ${ref(i)}`);
        if (otype.get(ref(i)) !== f.params[i].st) bad(`${name}: el argumento ${i + 1} es de otro tipo`);
        return { sarr: opts.copyArrays ? g.map(o => o.slice()) : g, st: f.params[i].st! };
      }
      if (a.k === 'sval' || a.k === 'sref') bad(`${name}: el argumento ${i + 1} no es una estructura`);
      if (t === 'P') {
        if (a.k !== 'pa') bad(`${name}: el argumento ${i + 1} es un apuntador`);
        const p = pev((a as { p: PExpr }).p);
        if (p !== null && heap[p].st !== f.params[i].st) bad(`${name}: el argumento ${i + 1} apunta a otro tipo`);
        return { t: 'ptr', p } as Val;
      }
      if (a.k === 'pa') bad(`${name}: el argumento ${i + 1} no es un apuntador`);
      if (t === 'int&') {
        if (a.k !== 'rarg') bad(`${name}: el argumento ${i + 1} se pasa por referencia`);
        const b = boxOf((a as { name: string }).name);
        return opts.refAsValue ? b.slice() : b;
      }
      if (a.k === 'rarg') bad(`${name}: el argumento ${i + 1} es por valor`);
      return L(ev(a));
    }));
    // Función genérica (0.76.0): T toma el tipo de los argumentos de tipo T, que debe ser el mismo en todos.
    const gen = !!f.tp;
    if (f.tp) {
      const ts = f.params.flatMap((p, i) => (p.t === 'T' ? [(vals[i] as Val).t] : []));
      if (!ts.length) bad(`${name}: ningún parámetro es de tipo T`);
      if (ts.some(t => t === 'bool' || t === 'ptr')) bad(`${name}: un argumento de tipo T no es un número ni un carácter`);
      const other = ts.find(t => t !== ts[0]);
      if (other) bad(`${name}: T no puede ser ${ts[0]} y ${other} a la vez (no compila)`);
      f = instantiate(f, ts[0] as Ty);
    }
    if (++depth > maxDepth) bad('recursión demasiado profunda');
    const saved = { env, types, arrs, strs, mats, boxes, ptrs, objs, otype, optrs, sarrs, self, frameAliases, ptypes, fhs };
    envStack.push(env);
    const callerFn = curFn;
    if (hook) { callers.push({ fn: curFn, st: saved }); curFn = recv && recv.via !== 'self' && !isCtor ? `${recv.obj}${recv.via === 'super' ? '::' : '.'}${name}` : name; }
    env = new Map(); types = me || gen ? funcTypes(f) : fTypes.get(name)!; ptypes = ptrTypes(f.body, f.params); arrs = new Map(); strs = new Map(); mats = new Map(); boxes = new Set(); ptrs = new Set();
    objs = new Map(); otype = new Map(); optrs = new Set(); sarrs = new Map(); frameAliases = []; fhs = new Map();
    self = me;
    if (me) holdAlias(me.obj);
    type SArg = { sobj: Q[]; src: Q[]; jcopy: boolean; st: string };
    f.params.forEach((p, i) => {
      const x = vals[i];
      // Un parámetro arreglo es un apuntador (C, C++) o una referencia (Java): se puede reasignar.
      if (p.t === 'int[]') { arrs.set(p.name, x as Q[]); ptrs.add(p.name); }
      else if (p.t === 'int[][]') mats.set(p.name, x as Q[][]);
      else if (p.t === 'int&') arrs.set(p.name, x as Q[]);
      else if (p.t === 'string') strs.set(p.name, x as string);
      else if (p.t === 'S' || p.t === 'S&') {
        const y = x as unknown as SArg;
        objs.set(p.name, y.sobj); otype.set(p.name, y.st);
        if (p.t === 'S&') { optrs.add(p.name); holdAlias(y.sobj); }
      } else if (p.t === 'S[]') { const y = x as unknown as { sarr: Q[][]; st: string }; sarrs.set(p.name, y.sarr); otype.set(p.name, y.st); }
      else if (p.t === 'P') env.set(p.name, x as Val);
      else store(p.name, x as Val);
    });
    const shown = vals.map((x, i) => f.params[i].t === 'P' ? chainText((x as { p: number | null }).p) : f.params[i].t === 'S' || f.params[i].t === 'S&' ? objText(rtype.get((x as unknown as SArg).src) ?? f.params[i].st!, (x as unknown as SArg).src)
      : f.params[i].t === 'S[]' ? `{${(x as unknown as { sarr: Q[][] }).sarr.map(o => objText(f.params[i].st!, o)).join(', ')}}`
      : f.params[i].t === 'int&' ? `${(args[i] as { name: string }).name} (vale ${(x as Q[])[0].n})` : (Array.isArray(x) ? (Array.isArray(x[0]) ? matText(x as Q[][]) : arrText(x as Q[])) : typeof x === 'string' ? `"${x}"` : x as Val));
    // Con herencia (0.71.0), una llamada dentro de un método dice de qué clase es la versión que se usa (Cuenta::retira).
    const hierSelf = !!recv && recv.via === 'self' && !isCtor && [...structs.values()].some(d => d.base);
    const methInfo = me0 && !isCtor && [...structs.values()].some(d => d.base) ? { meth: { m: name, owner, sup: recv!.via === 'super' } } : {};
    const row: CallRow = { ...methInfo, depth, f: hierSelf ? `${owner}::${name}` : recv && recv.via !== 'self' && !isCtor ? `${recv.obj}${recv.i ? '[…]' : ''}${recv.via === 'super' ? '::' : '.'}${name}` : name, args: shown, ret: null, outBefore: out, outAfter: '' };
    calls.push(row);
    if (hook) hook({ k: 'call', f, label: `${row.f}(${shown.map(x => (typeof x === 'string' ? x : valStr(x))).join(', ')})` }, stackNow, out, heapView, filesNow);
    const restore = () => {
      fhs = saved.fhs;
      releaseAliases(frameAliases);
      envStack.pop(); ptypes = saved.ptypes;
      env = saved.env; types = saved.types; arrs = saved.arrs; strs = saved.strs; mats = saved.mats; boxes = saved.boxes; ptrs = saved.ptrs; depth--;
      if (hook) { callers.pop(); curFn = callerFn; }
      objs = saved.objs; otype = saved.otype; optrs = saved.optrs; sarrs = saved.sarrs; self = saved.self; frameAliases = saved.frameAliases;
    };
    let fl: Flow;
    // (0.75.0) Una excepción que sale de la función la termina: su marco se borra y sigue buscando quién la atrape.
    try { fl = exec(f.body); } catch (e) {
      if (e instanceof Thrown) {
        if ([...fhs.values()].some(o => o.open)) bad(`${name} termina con una excepción sin cerrar sus archivos`);
        restore();
        row.thrown = e.ex; row.outAfter = out; root.calls++;
        if (out.length > start) root.printed = true;
      }
      throw e;
    }
    { const left = [...fhs.values()].filter(o => o.open); if (left.length) bad(`${name} termina sin cerrar ${left.map(o => o.path).join(', ')}`); }
    const local = env;
    restore();
    // Una estructura por valor que la función modifica: en Java la función recibiría la referencia (el mismo objeto),
    // así que el listado de Java debe pasar una copia (new Punto(p.x, p.y)).
    vals.forEach((x, i) => {
      if (f.params[i].t !== 'S' || opts.shareStructs) return;
      const y = x as unknown as SArg;
      if (!y.jcopy && y.sobj.some((q, k) => !q.eq(y.src[k]))) bad(`${name} modifica una estructura recibida por valor: en Java hace falta pasar una copia`);
    });
    // Los arreglos mostrados en la tabla son los valores con que se llamó, no los finales.
    let r: Val | null = null;
    if (fl && typeof fl === 'object') r = fl.ret; else if (fl) bad('break o continue fuera de un ciclo');
    if (f.ret === 'void') { if (r) bad(`return con valor en ${name}, que es void`); }
    else if (f.ret === 'O') {
      // (0.79.0) Una fábrica regresa el objeto que creó con retnew (de una clase que es rst o hija de ella).
      const o = made ?? bad(`${name} termina sin regresar un objeto`);
      made = null;
      if (!isSubclass(rtype.get(o)!, f.rst!, structs)) throw new TypeMismatch(`${name} regresa un ${rtype.get(o)}, que no es ${f.rst} (no compila)`);
      factOut = o;
      row.retText = `un objeto ${rtype.get(o)}`;
    } else if (f.ret === 'P') {
      if (!r || r.t !== 'ptr') bad(`${name} debe regresar un apuntador`);
      const p = (r as { p: number | null }).p;
      if (p !== null && heap[p].st !== f.rst) bad(`${name} regresa un apuntador a otro tipo`);
    } else {
      if (r && r.t === 'ptr') bad(`${name} regresa un apuntador siendo ${f.ret}`);
      if (!r) bad(`${name} termina sin return`);
      r = L(r!);
      if (r!.t === 'bool') bad('se devuelve un booleano');
      if (f.ret === 'int' && r!.t === 'double') bad(`${name} devuelve un double siendo int (no compila en Java)`);
      if (f.ret === 'char' && r!.t !== 'char') bad(`${name} devuelve un número siendo char (no compila en Java)`);
      r = { t: f.ret as Ty, v: (r as { v: Q }).v };
    }
    // Trampa: como si los argumentos que son variables se pasaran por referencia.
    if (opts.byRef) args.forEach((a, i) => { if (a.k === 'var' && isScalar(f.params[i].t)) { const x = local.get(f.params[i].name); if (x) store(a.name, x); } });
    row.ret = r; row.outAfter = out;
    if (f.ret === 'P' && r && r.t === 'ptr') row.retText = chainText(r.p);
    root.calls++;
    if (out.length > start) root.printed = true;
    return r;
  }
  // ── Rastreo paso a paso ──
  type State = { env: Map<string, Val>; arrs: Map<string, Q[]>; strs: Map<string, string>; mats: Map<string, Q[][]>; boxes: Set<string>; ptrs: Set<string>; objs: Map<string, Q[]>; otype: Map<string, string>; optrs: Set<string>; sarrs: Map<string, Q[][]>; self: { obj: Q[]; st: string; rt?: string } | null };
  /** Copia de la memoria: un marco por función activa, de main a la actual. Lo compartido se muestra una vez y lo demás como «→ nombre». */
  function stackNow(): FrameView[] {
    const all: { fn: string; st: State }[] = [...callers, { fn: curFn, st: { env, arrs, strs, mats, boxes, ptrs, objs, otype, optrs, sarrs, self } }];
    const owner = new Map<object, { name: string; at: number }>();
    const label = (o: object, at: number) => { const w = owner.get(o); return w ? (w.at === at ? w.name : `${w.name} (${all[w.at].fn})`) : '?'; };
    const ref = (n: string, o: object, at: number): VarView => { const w = owner.get(o); return { name: n, kind: 'ref', text: `→ ${label(o, at)}`, ...(w ? { to: [w.at, w.name.replace(/\[\d+\]$/, '')] as [number, string] } : {}) }; };
    const qs = (a: Q[]) => a.map(q => q.n.toString());
    // (0.79.0) Un objeto que creó una fábrica no es de ninguna variable que lo guarde por valor: lo muestra la primera
    // variable que se refiere a él. Los atributos que son referencias (estrategia) se muestran como «→ a».
    const held = new Set<object>();
    for (const { st } of all) { for (const [n, o] of st.objs) if (!st.optrs.has(n)) held.add(o); for (const g of st.sarrs.values()) g.forEach(o => held.add(o)); }
    const refFields = (o: Q[], st0: string, at: number): [string, string][] => [
      ...chainOf(st0, structs).flatMap(d => d.refs ?? []).map((r): [string, string] => { const t = attrs.get(o)?.get(r.name); return [r.name, t ? `→ ${label(t, at)}` : '?']; }),
      // (0.85.0) Una lista de referencias: [→ a, → b]
      ...chainOf(st0, structs).flatMap(d => d.lrefs ?? []).map((r): [string, string] => [r.name, `[${(alists.get(o)?.get(r.name) ?? []).map(t => `→ ${label(t, at)}`).join(', ')}]`]),
    ];
    return all.map(({ fn, st }, at) => {
      const vars: VarView[] = [];
      for (const [n, x] of st.env) vars.push(x.t === 'ptr' ? { name: n, kind: 'ref', text: `→ ${chainText(x.p)}` } : { name: n, kind: 'val', text: valStr(x) });
      for (const [n, a] of st.arrs) {
        if (st.boxes.has(n)) { owner.set(a, { name: n, at }); vars.push({ name: n, kind: 'val', text: a[0].n.toString(), shared: true }); continue; }
        if (st.ptrs.has(n) || owner.has(a)) { vars.push(ref(n, a, at)); continue; }
        owner.set(a, { name: n, at });
        vars.push({ name: n, kind: 'arr', text: '', cells: qs(a) });
      }
      for (const [n, m] of st.mats) {
        if (owner.has(m)) { vars.push(ref(n, m, at)); continue; }
        owner.set(m, { name: n, at });
        vars.push({ name: n, kind: 'mat', text: '', rows: m.map(qs) });
      }
      for (const [n, x] of st.strs) vars.push({ name: n, kind: 'str', text: x === UNSET ? '?' : `"${x}"` });
      for (const [n, g] of st.sarrs) {
        if (rarrs.has(n)) continue;
        if (owner.has(g)) { vars.push(ref(n, g, at)); continue; }
        owner.set(g, { name: n, at });
        g.forEach((o, i) => owner.set(o, { name: `${n}[${i}]`, at }));
        const fs = stOf(st.otype.get(n)!).fields;
        vars.push({ name: n, kind: 'objs', text: '', rows: g.map(o => o.map((q, i) => `${fs[i]} = ${q.n}`)) });
      }
      for (const [n, o] of st.objs) {
        if (o === NULLOBJ) { vars.push({ name: n, kind: 'ref', text: 'null' }); continue; }
        if (owner.has(o) || (st.optrs.has(n) && held.has(o))) { vars.push(ref(n, o, at)); continue; }
        owner.set(o, { name: n, at });
        const rt = rtype.get(o) ?? st.otype.get(n)!, fs = stOf(rt).fields;
        vars.push({ name: n, kind: 'obj', text: '', fields: [...o.map((q, i): [string, string] => [fs[i], unsetF.get(o)?.has(i) ? '?' : q.n.toString()]), ...refFields(o, rt, at)] });
      }
      for (const [n, g] of st.sarrs) if (rarrs.has(n)) vars.push({ name: n, kind: 'val', text: `{${g.map(o => `→ ${owner.get(o)?.name ?? '?'}`).join(', ')}}` });
      if (at === 0) { for (const n of dicts.keys()) vars.push({ name: n, kind: 'map', text: collText(n) }); for (const n of csets.keys()) vars.push({ name: n, kind: 'set', text: collText(n) }); }
      if (st.self) { const sn = stOf(st.self.st).self; vars.unshift({ ...ref('this', st.self.obj, at), ...(sn ? { cName: sn } : {}) }); }
      return { fn, vars };
    });
  }
  /** Celdas de arreglos que lee una condición (a[j] > a[j + 1]), con índices sin efectos. */
  const readsOf = (e: Expr): { name: string; i: number }[] => {
    const outR: { name: string; i: number }[] = [];
    const pure = (x: unknown): boolean => !usesKinds(x, ['inc', 'call', 'mcall']);
    const walk = (x: Expr) => {
      if ((x.k === 'idx' || x.k === 'lget') && pure(x.i)) { try { const q = num(ev(x.i)); if (q.isInt()) outR.push({ name: x.name, i: Number(q.n) }); } catch { /* sin índice */ } }
      for (const v of Object.values(x)) if (v && typeof v === 'object' && 'k' in (v as object) && !Array.isArray(v)) walk(v as Expr);
    };
    walk(e);
    return outR;
  };
  const record = (t: Trace | undefined, c: boolean) => {
    if (!t) return;
    (traces[t.id] ??= []).push({ vals: t.vars.map(n => env.get(n) ?? null), cond: c, out, ...(t.arrs ? { arrs: t.arrs.map(n => (mats.has(n) ? matText(matOf(n)) : arrText(arrOf(n)))) } : {}) });
  };

  const exec = (ss: Stmt[]): Flow => {
    for (const s of ss) {
      if (++count > maxSteps) bad('demasiados pasos');
      const f0 = exec1(s);
      if (!f0 && heap.length) checkLost(s);
      if (hook && !COMPOUND.has(s.k) && s.k !== 'ret') hook({ k: 'run', s }, stackNow, out, heapView, filesNow);
      if (f0) return f0;
    }
    return null;
  };
  const exec1 = (s: Stmt): Flow => {
    {
      switch (s.k) {
        case 'decl': for (const x of s.vars) { if (x.init) { const e = x.init; evRoot(() => { seq(x.name, e); store(x.name, ev(e)); }); } else env.delete(x.name); } break;
        case 'set': evRoot(() => {
          seq(s.name, s.e);
          if (s.op === '=') { store(s.name, ev(s.e)); return; }
          const op = s.op[0] as BinOp;
          store(s.name, ev(bin(op, v(s.name), s.e)));
        }); break;
        case 'step': ev(inc(s.name, s.op, true)); break;
        case 'read': {
          if (types.get(s.name) !== 'int') bad('solo se leen enteros');
          if (inputAt >= (opts.input?.length ?? 0)) bad('faltan datos de entrada');
          store(s.name, { t: 'int', v: Q.of(opts.input![inputAt++]) });
          break;
        }
        case 'fopen': {
          if (fhs.has(s.h)) bad(fhs.get(s.h)!.open ? `${s.h} ya tiene un archivo abierto` : `${s.h} ya se usó para otro archivo: se abre con otra variable`);
          const path = s.pvar ? strs.get(s.path) ?? bad(`cadena sin declarar: ${s.path}`) : s.path;
          if (!/^[\w-]+(\.[\w-]+)*$/.test(path)) bad(`nombre de archivo no admitido: ${path}`);
          const others = opened.filter(o => o.open && o.path === path);
          const bin = !!s.bin;
          if (s.mode === 'u' && !bin) bad('el modo para leer y modificar es solo para archivos binarios');
          if (others.some(o => o.mode === 'u')) bad(`${path} está abierto para modificarlo`);
          if (s.mode === 'r' || s.mode === 'u') {
            if (!disk.has(path)) bad(`el archivo ${path} no existe`);
            if (binFiles.has(path) !== bin) bad(bin ? `${path} es un archivo de texto` : `${path} es un archivo binario`);
            if (s.mode === 'u' && others.length) bad(`${path} ya está abierto`);
          } else {
            if (others.length) bad(`${path} ya está abierto`);
            if (s.mode === 'a' && disk.has(path) && binFiles.has(path) !== bin) bad(bin ? `${path} es un archivo de texto` : `${path} es un archivo binario`);
            // "w" lo deja vacío en cuanto se abre; "a" lo crea si no existe.
            disk.set(path, s.mode === 'w' ? '' : disk.get(path) ?? '');
            if (s.mode === 'w') layout.delete(path);
            if (bin) binFiles.add(path); else binFiles.delete(path);
          }
          if (!fileOrder.includes(path)) fileOrder.push(path);
          const o: OpenFile = { path, mode: s.mode, h: s.h, fn: curFn, pos: 0, buf: '', open: true, bin, eof: false };
          opened.push(o); fhs.set(s.h, o);
          break;
        }
        case 'fclose': { const o0 = fhs.get(s.h); closeFile(fh(s.h, o0?.mode === 'r' || o0?.mode === 'u' ? 'r' : 'w', !!o0?.bin)); break; }
        case 'fread': if (s.rec) readRec(fh(s.h, 'r', true), s.rec); else readLine(fh(s.h, 'r'), s.names, s.line); break;
        case 'fwrite': writeRec(fh(s.h, 'w', true), s.rec); break;
        case 'fseek': evRoot(() => {
          const o = fh(s.h, 'r', true);
          if (o.eof) bad('se mueve después de llegar al final (en C++ haría falta clear())');
          const off = num(ev(s.e));
          if (!off.isInt()) bad('fseek con un número no entero');
          const t = disk.get(o.path) ?? '';
          const np = (s.from === 'set' ? 0 : s.from === 'cur' ? o.pos : t.length) + Number(off.n);
          if (np < 0 || np > t.length) bad(`fseek fuera de ${o.path}: posición ${np} de ${t.length} bytes`);
          o.pos = np; o.last = undefined;
        }); break;
        case 'fprint': evRoot(() => {
          const o = fh(s.h, 'w');
          seq(null, ...s.parts.filter((p): p is Expr => typeof p !== 'string'));
          let line = '';
          for (const p of s.parts) {
            if (typeof p === 'string') { line += p; continue; }
            if (p.k === 'svar') { line += strOf(p.name); continue; }
            const x = L(ev(p));
            if (x.t === 'char') { line += String.fromCharCode(Number(x.v.n)); continue; }
            if (x.t !== 'int') bad('solo se escriben enteros y caracteres');
            line += (x as { v: Q }).v.n.toString();
          }
          o.buf += line + (s.nl ? '\n' : '');
          // Con más texto, el búfer se vaciaría solo antes de cerrar (y el resultado dependería del lenguaje).
          if (o.buf.length > 2000) bad('se escribe demasiado texto en un archivo');
        }); break;
        case 'feach': {
          const o = fh(s.h, 'r', !!s.rec);
          let r: Flow = null;
          if (s.rec) {
            // Archivo binario (0.66.0): la lectura de la estructura es la condición del ciclo.
            for (;;) {
              if (opts.lenient && ++count > maxSteps) bad('demasiados pasos');
              const got = readRec(o, s.rec);
              if (hook) hook({ k: 'cond', s, value: got, reads: [] }, stackNow, out, heapView, filesNow);
              if (!got) break;
              const f = exec(s.body); if (f === BREAK) break; if (f && f !== CONTINUE) { r = f; break; }
              if (++count > maxSteps) bad('demasiados pasos');
            }
            if (r) return r;
            break;
          }
          for (;;) {
            if (opts.lenient && ++count > maxSteps) bad('demasiados pasos');
            const more = skipWs(o);
            if (hook) hook({ k: 'cond', s, value: more, reads: [] }, stackNow, out, heapView, filesNow);
            if (!more) break;
            readLine(o, s.names, s.line);
            if (hook) hook({ k: 'run', s }, stackNow, out, heapView, filesNow);
            const f = exec(s.body); if (f === BREAK) break; if (f && f !== CONTINUE) { r = f; break; }
            if (++count > maxSteps) bad('demasiados pasos');
          }
          if (r) return r;
          break;
        }
        case 'print': evRoot(() => {
          seq(null, ...s.parts.filter((p): p is Expr => typeof p !== 'string'));
          // (0.75.0) En C++, cout << "a = " << f(x) imprime «a = » antes de llamar a f; si f lanza una excepción, ya se
          // imprimió, y en Java y Python no: una llamada que lanza no puede ir dentro de una impresión.
          if (excs.size && s.parts.some(p => typeof p !== 'string' && usesKinds(p, ['call', 'mcall']))) bad('en un programa con excepciones, una llamada no va dentro de una impresión (si lanza, C++ ya imprimió el texto de antes)');
          let line = '';
          for (const p of s.parts) {
            if (typeof p === 'string') { line += p; continue; }
            if (p.k === 'svar') { line += strOf(p.name); continue; }
            // (0.78.0) Si una lista o un mapa detiene el programa a media impresión, C++ ya escribió lo de antes, y Java
            // escribe «null» si se imprime directamente el valor de una clave que no está.
            let x: Val;
            try { x = L(ev(p)); } catch (e) {
              if (e instanceof Thrown && e.ex === RANGE && (line !== '' || p.k === 'dget')) bad('el programa se detiene a media impresión (C++ ya imprimió lo de antes, y Java imprimiría null)');
              throw e;
            }
            if (x.t === 'char') { line += String.fromCharCode(Number(x.v.n)); continue; }
            if (x.t === 'double') { line += dblOut(x.v) ?? bad('este double se imprimiría distinto en cada lenguaje'); continue; }
            if (x.t !== 'int') bad('solo se imprimen enteros y caracteres');
            line += (x as { v: Q }).v.n.toString();
          }
          // En C++, cout << "a" << f(x) imprime «a» antes de llamar a f; en C y en Java, f se llama antes:
          // una función que imprime no puede llamarse dentro de una instrucción de impresión.
          if (root.printed) bad('una función que imprime se llama dentro de una impresión (el orden cambia entre C++ y los demás)');
          out += line + (s.nl ? '\n' : '');
        }); break;
        case 'arr':
          if (s.init) { if (!s.init.length) bad('arreglo vacío'); arrs.set(s.name, s.init.map(x => Q.of(x))); }
          else {
            const n = s.sizeE ? Number(num(ev(s.sizeE)).floor()) : s.size ?? 0;
            if (n < (s.sizeE ? 0 : 1) || n > 100000) bad('tamaño inválido');
            arrs.set(s.name, Array.from({ length: n }, () => Q.of(0)));
          }
          break;
        case 'str':
          if (/[^\x20-\x7e]/.test(s.value) || /["\\]/.test(s.value)) bad('la cadena debe ser ASCII imprimible, sin comillas ni barras');
          if (s.cap !== undefined) {
            if (s.cap < 2 || s.cap > 100) bad('tamaño de cadena inválido');
            // Declarada dentro de un ciclo, se vuelve a crear en cada vuelta (las declaraciones repetidas en el mismo
            // bloque ya las rechaza el analizador).
            if (strs.has(s.name) && capOf.get(s.name) !== s.cap) bad(`${s.name} ya está declarada`);
            capOf.set(s.name, s.cap); strs.set(s.name, UNSET);
            if (s.value !== '') strSet(s.name, s.value);
            break;
          }
          strs.set(s.name, s.value);
          break;
        case 'sset': strSet(s.name, strOf(s.from)); break;
        case 'aset': evRoot(() => {
          seq(null, s.i, s.e);
          const a = arrOf(s.name), k = index(s.i, a.length, 'rango');
          const x = L(s.op === '=' ? ev(s.e) : ev(bin(s.op[0] as BinOp, { k: 'lit', t: 'int', v: a[k] }, s.e)));
          if (x.t === 'bool' || x.t === 'double') bad('un arreglo de int solo guarda enteros');
          W(a);
          a[k] = intOk((x as { v: Q }).v).t === 'int' ? (x as { v: Q }).v : a[k];
        }); break;
        case 'box': {
          const x = evRoot(() => { seq(null, s.init); return ev(s.init); });
          if (x.t !== 'int') bad('una variable compartida guarda un int');
          arrs.set(s.name, [(x as { v: Q }).v]); boxes.add(s.name);
          break;
        }
        case 'bset': case 'dset': case 'rset': evRoot(() => {
          const target = s.k === 'bset' ? boxOf(s.name) : arrOf(s.name);
          seq(null, ...(s.k === 'dset' && s.i ? [s.i] : []), s.e);
          const at = s.k === 'dset' && s.i ? index(s.i, target.length, 'rango') : 0;
          const x = s.op === '=' ? ev(s.e) : ev(bin(s.op[0] as BinOp, { k: 'lit', t: 'int', v: target[at] }, s.e));
          if (x.t !== 'int') bad('se asigna algo que no es int');
          W(target);
          target[at] = (intOk((x as { v: Q }).v) as { v: Q }).v;
        }); break;
        case 'rstep': { const t = arrOf(s.name); W(t); t[0] = (intOk(t[0].add(Q.of(s.op === '++' ? 1 : -1))) as { v: Q }).v; break; }
        case 'sdecl': {
          newObjName(s.name, s);
          const d = stOf(s.st);
          if (d.ctor) bad(`${s.st} tiene constructor: sus objetos se crean con él`);
          if (s.init.length !== d.fields.length) bad(`${s.st} tiene ${d.fields.length} campos`);
          const vals = evRoot(() => { seq(null, ...s.init); return s.init.map(e => { const x = ev(e); return x.t === 'int' ? x.v : bad('los campos son int'); }); });
          objs.set(s.name, vals); otype.set(s.name, s.st); declOf.set(vals, s);
          break;
        }
        case 'sarr': {
          newObjName(s.name);
          const d = stOf(s.st);
          if (!s.init.length || s.init.some(r => r.length !== d.fields.length)) bad(`cada ${s.st} tiene ${d.fields.length} campos`);
          sarrs.set(s.name, s.init.map(r => r.map(x => Q.of(x)))); otype.set(s.name, s.st);
          break;
        }
        case 'fset': case 'fstep': evRoot(() => {
          const r = resolve(s.o), k = fieldIx(r.st, s.f);
          privCheck(r.st, s.o, s.f);
          W(r.obj);
          if (s.k === 'fstep' || s.op !== '=') unsetCheck(r.obj, k, s.o, s.f);
          if (s.k === 'fset' && s.op === '=') { seq(null, s.e); const x = ev(s.e); if (x.t !== 'int') bad('los campos son int'); r.obj[k] = (intOk((x as { v: Q }).v) as { v: Q }).v; unsetF.get(r.obj)?.delete(k); return; }
          if (s.k === 'fstep') { r.obj[k] = (intOk(r.obj[k].add(Q.of(s.op === '++' ? 1 : -1))) as { v: Q }).v; return; }
          seq(null, s.e);
          const x = s.op === '=' ? ev(s.e) : ev(bin(s.op[0] as BinOp, { k: 'lit', t: 'int', v: r.obj[k] }, s.e));
          if (x.t !== 'int') bad('los campos son int');
          r.obj[k] = (intOk((x as { v: Q }).v) as { v: Q }).v;
        }); break;
        case 'scopy': {
          const src = evRoot(() => resolve(s.from));
          if (src.st !== s.st) bad('copia entre estructuras de distinto tipo');
          if (stOf(s.st).ctor) bad(`${s.st} tiene constructor: una copia se crea con él`);
          if (s.to.via) bad('la copia se guarda en una variable o en un elemento');
          if (s.decl) {
            if (s.to.i) bad('no se declara un elemento');
            newObjName(s.to.obj, s);
            const o = opts.shareStructs ? src.obj : src.obj.slice();
            objs.set(s.to.obj, o); otype.set(s.to.obj, s.st); declOf.set(o, s);
          } else if (s.to.i) {
            const g = sarrs.get(s.to.obj) ?? bad(`arreglo de estructuras sin declarar: ${s.to.obj}`);
            const k = evRoot(() => index(s.to.i!, g.length, 'rango'));
            if (aliased.has(g[k])) bad('se reemplaza un objeto que tiene un apuntador o referencia');
            W(g); W(g[k]);
            if (opts.shareStructs) g[k] = src.obj; else g[k] = src.obj.slice();
          } else {
            const cur = objs.get(s.to.obj) ?? bad(`objeto sin declarar: ${s.to.obj}`);
            if (optrs.has(s.to.obj)) bad('se asigna a un apuntador');
            if (aliased.has(cur)) bad('se reemplaza un objeto que tiene un apuntador o referencia');
            W(cur);
            if (opts.shareStructs) objs.set(s.to.obj, src.obj); else cur.splice(0, cur.length, ...src.obj);
          }
          break;
        }
        case 'salias': {
          newObjName(s.name);
          const r = evRoot(() => resolve(s.to));
          if (!isSubclass(rtOf(r), s.st, structs)) bad('referencia a una estructura de otro tipo');
          const o = opts.copyStructs ? r.obj.slice() : r.obj;
          if (o !== r.obj) rtype.set(o, rtOf(r));
          objs.set(s.name, o); otype.set(s.name, s.st); optrs.add(s.name); holdAlias(o);
          break;
        }
        case 'sswap': {
          const g = sarrs.get(s.name) ?? bad(`arreglo de estructuras sin declarar: ${s.name}`);
          const [i, j] = evRoot(() => [index(s.i, g.length, 'rango'), index(s.j, g.length, 'rango')]);
          if (aliased.has(g[i]) || aliased.has(g[j])) bad('se intercambia un objeto que tiene un apuntador o referencia');
          W(g); W(g[i]); W(g[j]);
          [g[i], g[j]] = [g[j], g[i]];
          break;
        }
        case 'mexec': evRoot(() => callFn(s.m, s.args, s.o)); break;
        case 'onew': {
          newObjName(s.name, s);
          const d = stOf(s.st);
          // Programación 3 (0.74.0): no se crean objetos de una clase abstracta (en C++ y Java no compila; en Python, TypeError).
          if (isAbstract(s.st, structs)) {
            const miss = missingAbs(s.st, structs);
            throw new ObjError('abstract', d.iface ? `no se puede crear un objeto de ${s.st}: es una interfaz` : `no se puede crear un objeto de ${s.st}: es abstracta (le falta implementar ${miss.join(', ')})`, s.name);
          }
          if (!d.ctor) bad(`${s.st} no tiene constructor`);
          const o = d.fields.map(() => Q.of(0));
          // En Java (zeroFields) un atributo int empieza en 0; en los demás lenguajes no tiene valor hasta que se le da uno.
          if (!opts.zeroFields) unsetF.set(o, new Set(d.fields.map((_, i) => i)));
          objs.set(s.name, o); otype.set(s.name, s.st); declOf.set(o, s); rtype.set(o, s.st);
          evRoot(() => callFn(s.st, s.args, obj(s.name)));
          break;
        }
        case 'oset': {
          let to = NULLOBJ;
          if (s.to !== null) {
            const t = s.to;
            if (optrs.has(t) || !objs.has(t)) bad(`${t} no es un objeto`);
            if (!isSubclass(rtype.get(objs.get(t)!) ?? otype.get(t)!, s.st, structs)) bad('referencia a un objeto de otro tipo');
            to = objs.get(t)!;
          }
          if (s.decl) { newObjName(s.name); otype.set(s.name, s.st); optrs.add(s.name); }
          else if (!optrs.has(s.name) || otype.get(s.name) !== s.st) bad(`${s.name} no es una referencia a ${s.st}`);
          objs.set(s.name, to);
          break;
        }
        case 'refset': {
          if (!self) bad('un atributo fuera de un método');
          const d = refOf(self!.st, s.f, structs) ?? bad(`${self!.st} no tiene el atributo ${s.f}`);
          const t = objs.get(s.to);
          if (!t || t === NULLOBJ) bad(`${s.to} no es un objeto`);
          if (!isSubclass(rtype.get(t!) ?? otype.get(s.to)!, d.st, structs)) throw new TypeMismatch(`${s.f} se refiere a un ${d.st}, y ${s.to} es de otro tipo (no compila)`);
          if (!attrs.has(self!.obj)) attrs.set(self!.obj, new Map());
          attrs.get(self!.obj)!.set(s.f, t!);
          break;
        }
        case 'lrefadd': {
          if (!self) bad('un atributo fuera de un método');
          const d = lrefOf(self!.st, s.f, structs) ?? bad(`${self!.st} no tiene la lista ${s.f}`);
          const t = objs.get(s.to);
          if (!t || t === NULLOBJ) bad(`${s.to} no es un objeto`);
          if (!isSubclass(rtype.get(t!) ?? otype.get(s.to)!, d.st, structs)) throw new TypeMismatch(`${s.f} guarda objetos ${d.st}, y ${s.to} es de otro tipo (no compila)`);
          const g = alistOf(self!.obj, s.f);
          if (walking.has(g as unknown as Q[])) bad(`${s.f} cambia mientras se recorre (en Java, ConcurrentModificationException; en Rust no compila)`);
          if (g.length >= 12) bad('lista demasiado larga');
          g.push(t!);
          break;
        }
        case 'lreffor': {
          if (!self) bad('un atributo fuera de un método');
          const d = lrefOf(self!.st, s.f, structs) ?? bad(`${self!.st} no tiene la lista ${s.f}`);
          if (!isSubclass(d.st, s.st, structs)) throw new TypeMismatch(`${s.f} guarda objetos ${d.st}, que no son ${s.st} (no compila)`);
          const g = alistOf(self!.obj, s.f);
          if (objs.has(s.x)) bad(`${s.x} ya está declarado`);
          let r: Flow = null;
          walking.add(g as unknown as Q[]);
          try {
            for (let i = 0; ; i++) {
              const more = i < g.length;
              if (more) { objs.set(s.x, g[i]); otype.set(s.x, s.st); optrs.add(s.x); }
              if (hook) hook({ k: 'cond', s, value: more, reads: [] }, stackNow, out, heapView, filesNow);
              if (!more) break;
              const f = exec(s.body); if (f === BREAK) break; if (f && f !== CONTINUE) { r = f; break; }
              if (++count > maxSteps) bad('demasiados pasos');
            }
          } finally { walking.delete(g as unknown as Q[]); objs.delete(s.x); otype.delete(s.x); optrs.delete(s.x); }
          if (r) return r;
          break;
        }
        case 'retnew': {
          if (types === mainTypes && depth === 0) bad('return en main');
          const d = stOf(s.st);
          if (isAbstract(s.st, structs)) throw new ObjError('abstract', d.iface ? `no se puede crear un objeto de ${s.st}: es una interfaz` : `no se puede crear un objeto de ${s.st}: es abstracta (le falta implementar ${missingAbs(s.st, structs).join(', ')})`, s.st);
          if (!d.ctor) bad(`${s.st} no tiene constructor`);
          const o = d.fields.map(() => Q.of(0));
          if (!opts.zeroFields) unsetF.set(o, new Set(d.fields.map((_, i) => i)));
          rtype.set(o, s.st);
          const tmp = '(nuevo)';
          objs.set(tmp, o); otype.set(tmp, s.st);
          try { evRoot(() => callFn(s.st, s.args, obj(tmp))); } finally { objs.delete(tmp); otype.delete(tmp); }
          if (hook) hook({ k: 'ret', s, value: `un objeto ${s.st}` }, stackNow, out, heapView, filesNow);
          made = o;
          return { ret: null };
        }
        case 'ofact': {
          newObjName(s.name, s);
          // Lo que regresa la fábrica es de su clase (rst): la variable debe ser de esa clase o de una base (si no, no compila).
          const ff = funcs.get(s.f) ?? bad(`función sin definir: ${s.f}`);
          if (ff.ret !== 'O') bad(`${s.f} no es una fábrica`);
          if (!isSubclass(ff.rst!, s.st, structs)) throw new TypeMismatch(`${s.f} regresa un ${ff.rst}: no se puede guardar en una variable ${s.st} (no compila)`);
          factOut = null;
          evRoot(() => { seq(null, ...s.args); callFn(s.f, s.args); });
          const o = factOut ?? bad(`${s.f} no es una fábrica`);
          factOut = null;
          if (!isSubclass(rtype.get(o)!, s.st, structs)) bad(`${s.f} regresa un objeto que no es ${s.st}`);
          objs.set(s.name, o); otype.set(s.name, s.st); optrs.add(s.name); declOf.set(o, s);
          break;
        }
        case 'rarr': {
          newObjName(s.name);
          const g = s.to.map(t => {
            if (optrs.has(t) || !objs.has(t)) bad(`${t} no es un objeto`);
            const o = objs.get(t)!;
            if (!isSubclass(rtype.get(o) ?? otype.get(t)!, s.st, structs)) bad('referencia a un objeto de otro tipo');
            holdAlias(o);
            return o;
          });
          sarrs.set(s.name, g); otype.set(s.name, s.st); rarrs.add(s.name);
          break;
        }
        case 'pdecl': {
          if (s.init) { const e = s.init; pstore(s.name, evRoot(() => pev(e))); } else env.delete(s.name);
          break;
        }
        case 'pset': pstore(s.name, evRoot(() => pev(s.e))); break;
        case 'lset': evRoot(() => {
          const n = nodeAt(pev(s.p), pcode({ k: 'pl', p: s.p, f: s.f }));
          const k = linkIx(n.st, s.f), q = pev(s.e);
          if (q !== null && heap[q].st !== n.st) bad('el enlace apunta a otro tipo');
          W(n.links); n.links[k] = q; n.unset?.delete(s.f);
        }); break;
        case 'nset': evRoot(() => {
          const n = nodeAt(pev(s.p), code({ k: 'nf', p: s.p, f: s.f })), k = fieldIx(n.st, s.f);
          seq(null, s.e);
          const x = L(s.op === '=' ? ev(s.e) : ev(bin(s.op[0] as BinOp, { k: 'lit', t: 'int', v: n.vals[k] }, s.e)));
          if (x.t !== 'int') bad('los campos son int');
          if (s.op !== '=' && n.unset?.has(s.f)) bad(`campo sin valor: ${s.f}`);
          W(n.vals); n.vals[k] = (intOk((x as { v: Q }).v) as { v: Q }).v; n.unset?.delete(s.f);
        }); break;
        case 'free': {
          const p = evRoot(() => pev(s.p));
          if (p === null) break;   // free(NULL) no hace nada
          if (heap[p].freed) heapBad('double', 'el nodo ya se había liberado');
          heap[p].freed = true;
          break;
        }
        case 'ptr': {
          if (s.decl) { if (ptrs.has(s.name) || arrs.has(s.name)) bad(`${s.name} ya está declarado`); ptrs.add(s.name); }
          else if (!ptrs.has(s.name)) bad(`${s.name} no es un apuntador (un arreglo no se puede reasignar)`);
          if (s.how === 'addr' && !boxes.has(s.to)) bad(`&${s.to}: no es una variable compartida`);
          if (s.how === 'name' && boxes.has(s.to)) bad(`${s.to} es un int: falta el &`);
          arrs.set(s.name, arrOf(s.to));
          break;
        }
        case 'mat': {
          if (s.rows < 1 || s.cols < 1) bad('tamaño inválido');
          if (s.init && (s.init.length !== s.rows || s.init.some(r => r.length !== s.cols))) bad('valores iniciales de otro tamaño');
          mats.set(s.name, Array.from({ length: s.rows }, (_, i) => Array.from({ length: s.cols }, (_, j) => Q.of(s.init ? s.init[i][j] : 0))));
          break;
        }
        case 'mset': evRoot(() => {
          seq(null, s.i, s.j, s.e);
          const [row, j] = cell(s.name, s.i, s.j);
          const x = s.op === '=' ? ev(s.e) : ev(bin(s.op[0] as BinOp, { k: 'lit', t: 'int', v: row[j] }, s.e));
          if (x.t === 'bool' || x.t === 'double') bad('una matriz de int solo guarda enteros');
          W(row);
          row[j] = (intOk((x as { v: Q }).v) as { v: Q }).v;
        }); break;
        case 'mstep': evRoot(() => {
          seq(null, s.i, s.j);
          const [row, j] = cell(s.name, s.i, s.j);
          W(row);
          row[j] = (intOk(row[j].add(Q.of(s.op === '++' ? 1 : -1))) as { v: Q }).v;
        }); break;
        case 'astep': evRoot(() => {
          seq(null, s.i);
          const a = arrOf(s.name), k = index(s.i, a.length, 'rango');
          W(a);
          a[k] = (intOk(a[k].add(Q.of(s.op === '++' ? 1 : -1))) as { v: Q }).v;
        }); break;
        // ── Listas (0.77.0) ──
        case 'list':
          if (s.init.length > 12) bad('lista demasiado larga');
          { const a = s.init.map(x => Q.of(x)); lists.add(a); arrs.set(s.name, a); }
          break;
        case 'ladd': evRoot(() => {
          seq(null, ...(s.i ? [s.i] : []), s.e);
          const a = listOf(s.name);
          lchange(a, s.name);
          const k = s.i ? lpos(s.i, a, s.name, 'add') : a.length;
          const x = L(ev(s.e));
          if (x.t !== 'int' && x.t !== 'char') bad('una lista de int solo guarda enteros');
          if (x.t === 'char') bad('un char en una lista de int (Rust no lo convierte solo)');
          W(a);
          if (a.length >= 40) bad('lista demasiado larga');
          a.splice(k, 0, (x as { v: Q }).v);
        }); break;
        case 'ldel': evRoot(() => {
          seq(null, s.i);
          const a = listOf(s.name);
          lchange(a, s.name);
          const k = lpos(s.i, a, s.name, 'del');
          W(a);
          a.splice(k, 1);
        }); break;
        case 'lput': evRoot(() => {
          seq(null, s.i, s.e);
          const a = listOf(s.name);
          lchange(a, s.name);
          const k = lpos(s.i, a, s.name, 'get');
          const x = L(ev(s.e));
          if (x.t !== 'int') bad('una lista de int solo guarda enteros');
          W(a);
          a[k] = (x as { v: Q }).v;
        }); break;
        case 'lfor': {
          const a = listOf(s.name);
          let r: Flow = null;
          walking.add(a);
          try {
            for (let i = 0; ; i++) {
              const more = i < a.length;
              if (more) store(s.x, { t: 'int', v: a[i] });
              if (hook) hook({ k: 'cond', s, value: more, reads: more ? [{ name: s.name, i }] : [] }, stackNow, out, heapView, filesNow);
              if (!more) break;
              const f = exec(s.body); if (f === BREAK) break; if (f && f !== CONTINUE) { r = f; break; }
              if (++count > maxSteps) bad('demasiados pasos');
            }
          } finally { walking.delete(a); }
          if (r) return r;
          break;
        }
        // ── Mapas y conjuntos (0.78.0) ──
        case 'dnew': if (depth) bad('mapa fuera de main'); dicts.set(s.name, new Map()); break;
        case 'dput': evRoot(() => {
          seq(null, s.key, s.e);
          const m = dictOf(s.name), key = ckey(s.key), x = L(ev(s.e));
          if (x.t !== 'int') bad('un mapa de int solo guarda enteros');
          cchange(m, s.name);
          if (m.size >= 30 && !m.has(key)) bad('mapa demasiado grande');
          if (!(opts.coll === 'keepFirst' && m.has(key))) m.set(key, Number((x as { v: Q }).v.n));
        }); break;
        case 'dinc': evRoot(() => {
          seq(null, s.key);
          const m = dictOf(s.name), key = ckey(s.key);
          cchange(m, s.name);
          const n = opts.coll === 'incOne' ? 1 : (m.get(key) ?? 0) + 1;
          intOk(Q.of(n));
          m.set(key, n);
        }); break;
        case 'ddel': evRoot(() => {
          seq(null, s.key);
          const m = dictOf(s.name), key = ckey(s.key);
          cchange(m, s.name);
          if (!m.has(key)) bad(`quitar la clave ${key}, que no está (del en Python lanza KeyError)`);
          m.delete(key);
        }); break;
        case 'cnew':
          if (depth) bad('conjunto fuera de main');
          if (s.init.length > 12) bad('conjunto demasiado grande');
          csets.set(s.name, opts.coll === 'list' ? [...s.init] : [...new Set(s.init)]);
          break;
        case 'cadd': evRoot(() => {
          seq(null, s.e);
          const a = csetOf(s.name), x = ckey(s.e);
          cchange(a, s.name);
          if (a.length >= 30) bad('conjunto demasiado grande');
          if (opts.coll === 'list' || !a.includes(x)) a.push(x);
        }); break;
        case 'cdel': evRoot(() => {
          seq(null, s.e);
          const a = csetOf(s.name), x = ckey(s.e);
          cchange(a, s.name);
          const k = a.indexOf(x);
          if (k >= 0) a.splice(k, 1);
        }); break;
        case 'dfor': case 'cfor': {
          const o: object = s.k === 'dfor' ? dictOf(s.name) : csetOf(s.name);
          const keys = s.k === 'dfor' ? sorted([...(o as Map<number, number>).keys()]) : sorted(o as number[]);
          let r: Flow = null;
          dwalk.add(o);
          try {
            for (let i = 0; ; i++) {
              const more = i < keys.length;
              if (more) {
                if (s.k === 'dfor') { store(s.kx, { t: 'int', v: Q.of(keys[i]) }); store(s.vx, { t: 'int', v: Q.of((o as Map<number, number>).get(keys[i])!) }); }
                else store(s.x, { t: 'int', v: Q.of(keys[i]) });
              }
              if (hook) hook({ k: 'cond', s, value: more, reads: [] }, stackNow, out, heapView, filesNow);
              if (!more) break;
              const f = exec(s.body); if (f === BREAK) break; if (f && f !== CONTINUE) { r = f; break; }
              if (++count > maxSteps) bad('demasiados pasos');
            }
          } finally { dwalk.delete(o); }
          if (r) return r;
          break;
        }
        // ── Excepciones (0.75.0) ──
        case 'throw': {
          if (!excs.has(s.ex)) bad(`excepción sin definir: ${s.ex}`);
          if (hook) hook({ k: 'note', s, text: `Se lanza ${c(s.ex)}: lo que sigue ya no se ejecuta, y se busca un ${c('catch')} que la atrape (en esta función o en las que la llamaron).` }, stackNow, out, heapView, filesNow);
          throw new Thrown(s.ex);
        }
        case 'rethrow': {
          const cur = [...caught].reverse().find(x => x.v === s.v) ?? bad('throw; fuera de un catch');
          if (hook) hook({ k: 'note', s, text: `Se vuelve a lanzar ${c(cur.ex)}: este ${c('catch')} termina y se sigue buscando quién la atrape.` }, stackNow, out, heapView, filesNow);
          throw new Thrown(cur.ex);
        }
        case 'pexc': {
          const cur = [...caught].reverse().find(x => x.v === s.v) ?? bad(`${s.v} no es una excepción atrapada`);
          out += s.pre + excs.get(cur.ex)!.msg + '\n';
          break;
        }
        case 'try': {
          // (cuando sale una excepción se ejecuta la copia finEsc: en C++ es el bloque de dentro del catch (...))
          const runFin = (why: string, esc = true) => {
            if (!s.fin) return;
            const fin = esc ? finEsc(s) : s.fin;
            if (hook) hook({ k: 'note', s: fin, text: `Se ejecuta el ${c('finally')}: ${why}.` }, stackNow, out, heapView, filesNow);
            if (exec(fin)) bad('return, break o continue dentro de un finally');
          };
          let fl: Flow = null;
          try { fl = exec(s.body); } catch (e) {
            if (!(e instanceof Thrown)) throw e;
            // (una posición que no existe en una lista no se atrapa en estos programas: en Rust es un pánico)
            const h = e.ex === RANGE ? undefined : s.catches.find(x => x.ex === null || isExc(e.ex, x.ex));
            if (!h) { runFin(`sale ${c(e.ex)}, que ningún ${c('catch')} de este ${c('try')} atrapa, y después sigue buscando`); throw e; }
            if (hook) hook({ k: 'note', s: h, text: `${c(e.ex)} se atrapa aquí${h.ex === null ? ' (este catch atrapa cualquier excepción)' : h.ex === e.ex ? '' : `: ${c(e.ex)} hereda de ${c(h.ex)}`}. Se ejecuta este bloque y después se sigue con lo que va después del ${c('try')}.` }, stackNow, out, heapView, filesNow);
            caught.push({ v: h.v, ex: e.ex });
            try { fl = exec(h.body); } catch (e2) {
              caught.pop();
              if (e2 instanceof Thrown) runFin(`sale ${c(e2.ex)} del ${c('catch')}, y después sigue buscando quién la atrape`);
              throw e2;
            }
            caught.pop();
          }
          // (con finally no hay return, break ni continue en el try: C++ lo escribe con catch (...) y no serían iguales)
          if (fl && s.fin) bad('return, break o continue dentro de un try con finally');
          runFin('siempre se ejecuta al salir del try', false);
          if (fl) return fl;
          break;
        }
        case 'ret': {
          if (types === mainTypes && depth === 0) bad('return en main');
          const e = s.e;
          const rv = e ? evRoot(() => { seq(null, e); return ev(e); }) : null;
          if (hook) hook({ k: 'ret', s, value: rv ? valStr(L(rv)) : null, ...(rv && rv.t === 'ptr' ? { ptr: (rv as { p: number | null }).p } : {}) }, stackNow, out, heapView, filesNow);
          return { ret: rv };
        }
        case 'exec': evRoot(() => { seq(null, ...s.args); callFn(s.f, s.args); }); break;
        case 'if': {
          const before = new Map(env);
          const taken = cond(s.c);
          opts.onIf?.(s, taken, before);
          if (hook) hook({ k: 'cond', s, value: taken, reads: readsOf(s.c) }, stackNow, out, heapView, filesNow);
          const f = exec(taken ? s.then : s.els ?? []); if (f) return f; break;
        }
        case 'while': {
          let r: Flow = null;
          for (;;) {
            const c = cond(s.c); record(s.trace, c);
            if (hook) hook({ k: 'cond', s, value: c, reads: readsOf(s.c) }, stackNow, out, heapView, filesNow);
            if (!c) break;
            const f = exec(s.body); if (f === BREAK) break; if (f && f !== CONTINUE) { r = f; break; }
          }
          if (r) return r;
          break;
        }
        case 'do': {
          let r: Flow = null;
          for (;;) {
            const f = exec(s.body); if (f === BREAK) break; if (f && f !== CONTINUE) { r = f; break; }
            const c = cond(s.c); record(s.trace, c);
            if (hook) hook({ k: 'cond', s, value: c, reads: readsOf(s.c) }, stackNow, out, heapView, filesNow);
            if (!c) break;
          }
          if (r) return r;
          break;
        }
        case 'for': {
          let r: Flow = null;
          if (s.init) exec([s.init]);
          for (;;) {
            const c = cond(s.c); record(s.trace, c);
            if (hook) hook({ k: 'cond', s, value: c, reads: readsOf(s.c) }, stackNow, out, heapView, filesNow);
            if (!c) break;
            const f = exec(s.body); if (f === BREAK) break; if (f && f !== CONTINUE) { r = f; break; }
            if (s.upd) exec([s.upd]);
            if (++count > maxSteps) bad('demasiados pasos');
          }
          if (r) return r;
          break;
        }
        case 'break': return BREAK;
        case 'continue': return CONTINUE;
        case 'switch': {
          const x = evRoot(() => { seq(null, s.e); return num(ev(s.e)); });
          let i = s.cases.findIndex(c => c.labels.some(l => x.eq(Q.of(l))));
          if (i < 0) i = s.cases.findIndex(c => c.dflt);
          opts.onSwitch?.(s, x, i);
          if (hook) hook({ k: 'switch', s, value: x.n.toString(), caseIndex: i }, stackNow, out, heapView, filesNow);
          if (i < 0) break;
          let stop = false;
          for (; i < s.cases.length && !stop; i++) {
            const f = exec(s.cases[i].body);
            if (f === BREAK) stop = true;
            else if (f) return f;
          }
          break;
        }
      }
    }
    return null;
  };
  const snaps: Map<string, Val>[] = [];
  const mem: MemSnap[] = [];
  const memNow = (): MemSnap => {
    const named = [...arrs].filter(([n]) => !ptrs.has(n));
    const target = (o: Q[]) => {
      for (const [n, x] of objs) if (x === o && !optrs.has(n)) return n;
      for (const [n, g] of sarrs) { if (rarrs.has(n)) continue; const i = g.indexOf(o); if (i >= 0) return `${n}[${i}]`; }
      return '?';
    };
    return {
      boxes: Object.fromEntries([...boxes].map(n => [n, Number(arrs.get(n)![0].n)])),
      ptrs: Object.fromEntries([...ptrs].map(n => [n, named.find(([, a]) => a === arrs.get(n))?.[0] ?? '?'])),
      objs: Object.fromEntries([
        ...[...sarrs].flatMap(([n, g]) => (rarrs.has(n) ? [[n, `{${g.map(o => `→ ${target(o)}`).join(', ')}}`]] : g.map((o, i) => [`${n}[${i}]`, `{${o.map(q => q.n).join(', ')}}`]))),
        ...[...objs].map(([n, o]) => [n, o === NULLOBJ ? 'null' : optrs.has(n) ? `→ ${target(o)}` : `{${o.map((q, i) => (unsetF.get(o)?.has(i) ? '?' : q.n)).join(', ')}}`]),
      ]),
      ...(heapProg ? { heap: heapNow() } : {}),
    };
  };
  /** Los apuntadores de cada marco (el último es la función actual; los de los demás llevan el nombre de su función). */
  const heapNow = (frames: [string, Map<string, Val>][] = [['main', env]]): HeapSnap => {
    const r = reachable();
    const top = frames.length - 1;
    return {
      nodes: heap.filter(n => !n.freed).map(n => ({ id: n.id, vals: n.vals.map(q => Number(q.n)), links: n.links.slice(), lost: !r.has(n.id) })),
      vars: frames.flatMap(([fn, e], k) => [...e].filter(([, x]) => x.t === 'ptr').map(([name, x]) => {
        const p = (x as { p: number | null }).p;
        return { name, ...(k !== top ? { fn } : {}), to: p !== null && heap[p].freed ? 'x' as const : p };
      })),
    };
  };
  const heapView = (): HeapSnap | undefined => (heapProg ? heapNow([...callers.map(c => [c.fn, c.st.env] as [string, Map<string, Val>]), [curFn, env]]) : undefined);
  try {
    for (const s of body) { const f = exec([s]); if (f) bad('break o continue fuera de un ciclo'); snaps.push(new Map(env)); mem.push(memNow()); }
  } catch (e) {
    // (0.75.0) Nadie atrapó la excepción: el programa se detiene.
    if (e instanceof Thrown) throw new Uncaught(e.ex, out, calls, e.why);
    throw e;
  }
  { const left = [...fhs.values()].filter(o => o.open); if (left.length) bad(`el programa termina sin cerrar ${left.map(o => o.path).join(', ')}`); }
  return { out, env, types, traces, snaps, count, calls, arrays: arrs, matrices: mats, mem, objects: objs, structArrays: sarrs, heap, lost, files: new Map(fileOrder.map(n => [n, disk.get(n) ?? ''])) };
}

/** Valor como literal de código: «7», «3.5», «6.0», «verdadero». */
export function valStr(x: Val | null | undefined): string {
  if (!x) return '—';
  if (x.t === 'bool') return x.b ? 'verdadero' : 'falso';
  if (x.t === 'ptr') return x.p === null ? 'NULL' : '→ nodo';
  if (x.t === 'char') return charLit(x.v);
  return x.t === 'double' ? decStr(x.v) : `${x.v.n}`;
}

// ── Reducción paso a paso de una expresión (para las soluciones) ───────────────────────────────
const isLit = (e: Expr) => e.k === 'lit';
const litOf = (x: Val): Expr => (x.t === 'bool' || x.t === 'ptr' ? bad2() : { k: 'lit', t: x.t, v: x.v });
function bad2(): never { throw new InvalidProgram('reducción de un booleano'); }

/** Operación evaluada en un paso de la reducción: «12 / 5» → «2», con una nota si hay algo que notar. */
export interface ReduceOp { from: string; to: string; note?: string }
let lastOp: ReduceOp | null = null;

function note(e: Expr, r: Expr): string | undefined {
  if (e.k === 'cast') {
    const a = e.a as { t: Ty; v: Q };
    if (e.t === 'int' && a.t === 'double') return a.v.isInt() ? 'conversión a int' : 'conversión a int: se descarta la parte decimal, hacia cero';
    if (e.t === 'double' && a.t === 'int') return 'conversión a double';
    return undefined;
  }
  if (e.k !== 'bin') return undefined;
  const a = e.a as { t: Ty; v: Q }, b = e.b as { t: Ty; v: Q };
  const ints = a.t === 'int' && b.t === 'int';
  if (!ints && a.t !== b.t) return `${a.t === 'int' ? 'el int' : 'el segundo operando'} se convierte a double`;
  if (ints && e.op === '/' && !a.v.div(b.v).isInt()) return a.v.div(b.v).sign() < 0 ? 'división entera: se trunca hacia cero' : 'división entera: se descarta la parte decimal';
  if (ints && e.op === '%' && a.v.sign() < 0 && !(r as { v: Q }).v.isZero()) return 'el residuo lleva el signo del dividendo';
  return undefined;
}

/** Valor de una operación cuyos operandos ya son literales. */
function evalReady(e: Expr): Expr {
  const t: Ty = e.k === 'cast' ? e.t : e.k === 'neg' ? (e.a as { t: Ty }).t
    : (e as { a: { t: Ty }; b: { t: Ty } }).a.t === 'double' || (e as { b: { t: Ty } }).b.t === 'double' ? 'double' : 'int';
  const r = litOf(run([decl(t, ['r', e])]).env.get('r')!);
  const n = note(e, r);
  lastOp = { from: code(e), to: code(r), ...(n ? { note: n } : {}) };
  return r;
}
/** ¿Se puede evaluar ya (operandos literales, sin comparaciones ni lógicos)? */
const ready = (e: Expr) => ((e.k === 'neg' || e.k === 'cast') && isLit(e.a)) || (e.k === 'bin' && PREC[e.op] > 9 && isLit(e.a) && isLit(e.b));
/**
 * Evalúa la siguiente operación, como se enseña: primero la de mayor precedencia y, entre las de la
 * misma, la de más a la izquierda (el resultado es el mismo que el orden real de evaluación).
 */
function reduceOnce(e: Expr): Expr | null {
  const cands: Expr[] = [];
  const walk = (x: Expr): void => {
    if (x.k === 'bin') { walk(x.a); if (ready(x)) cands.push(x); walk(x.b); }
    else if (x.k === 'neg' || x.k === 'cast' || x.k === 'not') { if (ready(x)) cands.push(x); walk(x.a); }
  };
  walk(e);
  if (!cands.length) return null;
  const target = cands.reduce((best, x) => (prec(x) > prec(best) ? x : best));
  const repl = (x: Expr): Expr => {
    if (x === target) return evalReady(x);
    if (x.k === 'bin') return { ...x, a: repl(x.a), b: repl(x.b) };
    if (x.k === 'neg' || x.k === 'cast' || x.k === 'not') return { ...x, a: repl(x.a) };
    return x;
  };
  return repl(e);
}
/** Variables que aparecen en una expresión, en orden y sin repetir. */
export function varsIn(e: Expr, out: string[] = []): string[] {
  if ((e.k === 'var' || e.k === 'inc') && !out.includes(e.name)) out.push(e.name);
  if (e.k === 'bin') { varsIn(e.a, out); varsIn(e.b, out); }
  if (e.k === 'neg' || e.k === 'not' || e.k === 'cast') varsIn(e.a, out);
  if (e.k === 'call') e.args.forEach(a => varsIn(a, out));
  if (e.k === 'lget') varsIn(e.i, out);
  if (e.k === 'dget' || e.k === 'dhas') varsIn(e.key, out);
  if (e.k === 'chas') varsIn(e.e, out);
  // Memoria dinámica (0.60.0): los apuntadores que se leen en p->dato o en p != NULL.
  if (e.k === 'nf' || e.k === 'pcmp') for (const n of pvNames(e)) if (!out.includes(n)) out.push(n);
  return out;
}
/** Nombres de los apuntadores (pv) que aparecen en cualquier parte de `x`. */
function pvNames(x: unknown, out: string[] = []): string[] {
  if (!x || typeof x !== 'object') return out;
  if (Array.isArray(x)) { x.forEach(y => pvNames(y, out)); return out; }
  const o = x as Record<string, unknown>;
  if (o.k === 'pv' && typeof o.name === 'string' && !out.includes(o.name)) out.push(o.name);
  for (const y of Object.values(o)) if (y && typeof y === 'object' && Object.getPrototypeOf(y) === Object.prototype || Array.isArray(y)) pvNames(y, out);
  return out;
}

/** Sustituye las variables por sus valores. */
export function substitute(e: Expr, env: Map<string, Val>): Expr {
  switch (e.k) {
    case 'var': { const x = env.get(e.name); return x && 'v' in x ? { k: 'lit', t: x.t, v: x.v } : e; }
    case 'bin': return { ...e, a: substitute(e.a, env), b: substitute(e.b, env) };
    case 'neg': {
      // «-a» con a = 19 se escribe directamente «-19» (un literal), no como un paso más.
      const a = substitute(e.a, env);
      return e.a.k === 'var' && a.k === 'lit' && a.v.sign() > 0 ? { ...a, v: a.v.neg() } : { ...e, a };
    }
    case 'not': case 'cast': return { ...e, a: substitute(e.a, env) };
    case 'call': return { ...e, args: e.args.map(a => substitute(a, env)) };
    default: return e;
  }
}
/** Expresiones intermedias, en código, hasta llegar al valor: «7 + 12 / 5», «7 + 2», «9»; cada una con la operación que la produjo. */
export function reduceSteps(e: Expr): { expr: string; op?: ReduceOp }[] {
  const out: { expr: string; op?: ReduceOp }[] = [{ expr: code(e) }];
  let cur: Expr | null = e;
  for (;;) {
    lastOp = null;
    cur = reduceOnce(cur);
    if (!cur) break;
    out.push({ expr: code(cur), ...(lastOp ? { op: lastOp } : {}) });
  }
  return out;
}

/** Valor de una expresión con las variables de `env` (sin modificar `env`). */
export function evaluate(e: Expr, env: Map<string, Val>): Val {
  const body: Stmt[] = [];
  for (const [n, x] of env) if ('v' in x) body.push({ k: 'decl', t: x.t, vars: [{ name: n, init: { k: 'lit', t: x.t, v: x.v } }] });
  if (PREC[(e as { op: BinOp }).op] <= 9 || e.k === 'not') {
    body.push({ k: 'if', c: e, then: [print(false, '1')], els: [print(false, '0')] });
    return { t: 'bool', b: run(body).out === '1' };
  }
  body.push({ k: 'decl', t: typeOf(e, new Map([...env].map(([n, x]) => [n, x.t === 'double' ? 'double' : 'int']))) as Ty, vars: [{ name: '__r', init: e }] });
  return run(body).env.get('__r')!;
}

/** ¿Aparece alguna instrucción de tipo `k` (en cualquier nivel)? */
/**
 * ¿Aparece una expresión `len` mal colocada? strlen devuelve size_t y length() de string también es sin signo:
 * compararlos o imprimirlos con int produce advertencias en gcc/g++, así que la longitud solo se guarda
 * primero en un int (`int n = strlen(s);`). Devuelve también si aparece alguna.
 */
export function lenUse(x: unknown, ok = false): { any: boolean; misplaced: boolean } {
  const r = { any: false, misplaced: false };
  const walk = (y: unknown, okHere: boolean) => {
    if (!y || typeof y !== 'object') return;
    if (Array.isArray(y)) { y.forEach(z => walk(z, false)); return; }
    const o = y as Record<string, unknown>;
    if (o.k === 'len') { r.any = true; if (!okHere) r.misplaced = true; return; }
    for (const [key, val] of Object.entries(o)) walk(val, (o.k === 'set' && key === 'e') || (key === 'init' && !('k' in o) && 'name' in o));
  };
  walk(x, ok);
  return r;
}
/** ¿Aparece en el programa algún nodo con k (o tipo de parámetro t) entre `kinds`? */
export function usesKinds(x: unknown, kinds: string[]): boolean {
  if (!x || typeof x !== 'object') return false;
  if (Array.isArray(x)) return x.some(y => usesKinds(y, kinds));
  const o = x as Record<string, unknown>;
  if (kinds.includes(o.k as string) || kinds.includes(o.t as string)) return true;
  return Object.values(o).some(y => usesKinds(y, kinds));
}
export function hasStmt(body: Stmt[], k: Stmt['k']): boolean {
  return body.some(s => s.k === k
    || (s.k === 'if' && (hasStmt(s.then, k) || hasStmt(s.els ?? [], k)))
    || ((s.k === 'while' || s.k === 'do' || s.k === 'for' || s.k === 'feach' || s.k === 'lfor' || s.k === 'dfor' || s.k === 'cfor' || s.k === 'lreffor') && hasStmt(s.body, k))
    || (s.k === 'switch' && s.cases.some(cs => hasStmt(cs.body, k)))
    || (s.k === 'try' && tryBodies(s).some(b => hasStmt(b, k))));
}
/** ¿Se usa la variable `name` en alguna parte del programa? */
export function usesVar(body: Stmt[], name: string): boolean {
  const inE = (e: Expr): boolean => varsIn(e).includes(name) || strIn(e, name);
  return body.some(s => {
    switch (s.k) {
      case 'decl': return s.vars.some(x => x.name === name || (x.init && inE(x.init)));
      case 'set': return s.name === name || inE(s.e);
      case 'step': return s.name === name;
      case 'print': return s.parts.some(p => typeof p !== 'string' && inE(p));
      case 'if': return inE(s.c) || usesVar(s.then, name) || usesVar(s.els ?? [], name);
      case 'while': case 'do': return inE(s.c) || usesVar(s.body, name);
      case 'for': return (s.init ? usesVar([s.init], name) : false) || inE(s.c) || (s.upd ? usesVar([s.upd], name) : false) || usesVar(s.body, name);
      case 'switch': return inE(s.e) || s.cases.some(cs => usesVar(cs.body, name));
      case 'try': return tryBodies(s).some(b => usesVar(b, name));
      case 'ret': return s.e ? inE(s.e) : false;
      case 'exec': return s.args.some(inE);
      case 'fread': return s.names.includes(name);
      case 'feach': return s.names.includes(name) || usesVar(s.body, name);
      case 'lfor': case 'cfor': return s.x === name || s.name === name || usesVar(s.body, name);
      case 'lreffor': return s.x === name || usesVar(s.body, name);
      case 'lrefadd': return s.to === name;
      case 'dfor': return s.kx === name || s.vx === name || s.name === name || usesVar(s.body, name);
      case 'fprint': return s.parts.some(p => typeof p !== 'string' && inE(p));
      case 'fopen': return !!s.pvar && s.path === name;
      case 'sset': return s.name === name || s.from === name;
      case 'str': return s.name === name;
      // Instrucciones con nodos (pdecl, pset, lset, nset, free…): cualquier mención del nombre.
      default: return mentionsName(s, name);
    }
  });
}
/** ¿La expresión usa la cadena `name` (0.66.0)? */
function strIn(e: Expr, name: string): boolean {
  if (e.k === 'svar') return e.name === name;
  if (e.k === 'scmp') return e.a === name || (!e.lit && e.b === name);
  if (e.k === 'bin') return strIn(e.a, name) || strIn(e.b, name);
  if (e.k === 'not') return strIn(e.a, name);
  return false;
}
function mentionsName(x: unknown, name: string): boolean {
  if (!x || typeof x !== 'object') return false;
  if (Array.isArray(x)) return x.some(y => mentionsName(y, name));
  if (Object.getPrototypeOf(x) !== Object.prototype) return false;
  const o = x as Record<string, unknown>;
  return o.name === name || o.p === name || Object.values(o).some(y => mentionsName(y, name));
}
function noCols(): never { throw new Error('parámetro matriz sin número de columnas'); }
