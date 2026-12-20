// Escritura de clases (0.70.0): la clase del código inicial en cada lenguaje (atributos privados, constructor y métodos con
// el cuerpo vacío) y las firmas del constructor y de cada método, para los mensajes de la verificación.
import type { CodeClass, CodeListing, CodeMethod } from '../types';
import { snake } from './harness';

export type ClassLang = 'cpp' | 'java' | 'py' | 'rs';

/** La firma del constructor: «Cuenta(int inicial)», «public Cuenta(int inicial)», «def __init__(self, inicial):», «fn new(inicial: i32) -> Cuenta». */
export function ctorSig(cls: CodeClass, lang: ClassLang): string {
  if (lang === 'cpp') return `${cls.name}(${cls.ctor.map(x => `int ${x}`).join(', ')})`;
  if (lang === 'java') return `public ${cls.name}(${cls.ctor.map(x => `int ${x}`).join(', ')})`;
  if (lang === 'py') return `def __init__(${['self', ...cls.ctor].join(', ')}):`;
  return `pub fn new(${cls.ctor.map(x => `${x}: i32`).join(', ')}) -> ${cls.name}`;
}

/**
 * La firma de un método: «int getSaldo()», «public void setSaldo(int saldo)», «def getSaldo(self):», «pub fn
 * get_saldo(&self) -> i32». Con `over` (0.73.0, el método redefine uno de la base): «int retira(int m) override» en C++.
 */
export function methodSig(m: CodeMethod, lang: ClassLang, over = false): string {
  if (lang === 'cpp') return `${m.ret} ${m.name}(${m.params.map(x => `int ${x}`).join(', ')})${over ? ' override' : ''}`;
  if (lang === 'java') return `public ${m.ret} ${m.name}(${m.params.map(x => `int ${x}`).join(', ')})`;
  if (lang === 'py') return `def ${m.name}(${['self', ...m.params].join(', ')}):`;
  return `pub fn ${snake(m.name)}(${[m.mut ? '&mut self' : '&self', ...m.params.map(x => `${x}: i32`)].join(', ')})${m.ret === 'int' ? ' -> i32' : ''}`;
}

/** Cómo se escribe un atributo privado en cada lenguaje. */
export function privText(f: string, lang: ClassLang): string {
  return lang === 'cpp' ? `int ${f};` : lang === 'java' ? `private int ${f};` : lang === 'py' ? `self.__${f}` : `${f}: i32`;
}

/** El módulo de Rust de la clase: su nombre en minúsculas. */
export const modName = (cls: CodeClass) => snake(cls.name[0].toLowerCase() + cls.name.slice(1));

/** Código inicial: la clase con sus atributos privados y el constructor y los métodos con el cuerpo vacío (sin C). */
export function classStarter(cls: CodeClass): CodeListing {
  const ms = cls.methods;
  const cpp = `#include <iostream>\nusing namespace std;\n\nclass ${cls.name} {\nprivate:\n${cls.fields.map(f => `    int ${f};\n`).join('')}\npublic:\n`
    + [ctorSig(cls, 'cpp'), ...ms.map(m => methodSig(m, 'cpp'))].map(s => `    ${s} {\n        \n    }\n`).join('\n') + '};\n';
  const java = `class ${cls.name} {\n${cls.fields.map(f => `    private int ${f};\n`).join('')}\n`
    + [ctorSig(cls, 'java'), ...ms.map(m => methodSig(m, 'java'))].map(s => `    ${s} {\n        \n    }\n`).join('\n') + '}\n';
  const py = `class ${cls.name}:\n    # Atributos privados: ${cls.fields.map(f => `self.__${f}`).join(', ')}\n\n`
    + [ctorSig(cls, 'py'), ...ms.map(m => methodSig(m, 'py'))].map(s => `    ${s}\n        \n`).join('\n');
  const rs = `mod ${modName(cls)} {\n    pub struct ${cls.name} {\n${cls.fields.map(f => `        ${f}: i32,\n`).join('')}    }\n\n    impl ${cls.name} {\n`
    + [ctorSig(cls, 'rs'), ...ms.map(m => methodSig(m, 'rs'))].map(s => `        ${s} {\n            \n        }\n`).join('\n') + `    }\n}\n\nuse ${modName(cls)}::${cls.name};\n`;
  return { cpp, java, py, rs } as CodeListing;
}

/**
 * Código inicial de una clase hija (0.73.0): la clase base completa (`base`, en C++, Java y Python: la da el ejercicio) y
 * la hija con la herencia ya escrita, sus atributos privados y el constructor y los métodos con el cuerpo vacío (en C++,
 * el constructor sin la lista de inicialización: la llamada al constructor de la base la escribe el alumno). Sin C ni Rust.
 */
export function kidStarter(cls: CodeClass, base: { cpp: string; java: string; py: string }): CodeListing {
  const b = cls.base!, ms = cls.methods, over = (m: CodeMethod) => b.over.includes(m.name);
  const cpp = `${base.cpp.replace(/\n*$/, '\n\n')}class ${cls.name} : public ${b.name} {\nprivate:\n${cls.fields.map(f => `    int ${f};\n`).join('')}\npublic:\n`
    + [ctorSig(cls, 'cpp'), ...ms.map(m => methodSig(m, 'cpp', over(m)))].map(s => `    ${s} {\n        \n    }\n`).join('\n') + '};\n';
  const java = `${base.java.replace(/\n*$/, '\n\n')}class ${cls.name} extends ${b.name} {\n${cls.fields.map(f => `    private int ${f};\n`).join('')}\n`
    + [ctorSig(cls, 'java'), ...ms.map(m => `${over(m) ? '@Override\n    ' : ''}${methodSig(m, 'java')}`)].map(s => `    ${s} {\n        \n    }\n`).join('\n') + '}\n';
  const py = `${base.py.replace(/\n*$/, '\n\n\n')}class ${cls.name}(${b.name}):\n    # Atributos privados: ${cls.fields.map(f => `self.__${f}`).join(', ')}\n\n`
    + [ctorSig(cls, 'py'), ...ms.map(m => methodSig(m, 'py'))].map(s => `    ${s}\n        \n`).join('\n');
  return { cpp, java, py } as CodeListing;
}
