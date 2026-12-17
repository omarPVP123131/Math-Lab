// Diagramas de flujo (0.57.0): el mismo árbol de sintaxis que escribe el pseudocódigo y los cinco lenguajes se
// dibuja también como diagrama, así que el diagrama, el pseudocódigo y la salida oficial dicen lo mismo.
// Las declaraciones (Definir) no se dibujan; una declaración con valor inicial es un proceso.
import type { FlowNode, FlowSpec } from '../types';
import type { Stmt } from './lang';
import { pseudoTexts } from './pseudo';

/** Diagrama de flujo de un algoritmo sin funciones, de Inicio a Fin; `marked`: instrucciones resaltadas (p. ej. el camino que se siguió). */
export function flowOf(main: Stmt[], caption?: string, marked?: ReadonlySet<Stmt>): FlowSpec {
  const t = pseudoTexts(main);
  const conv = (ss: Stmt[]): FlowNode[] => ss.flatMap((s): FlowNode[] => {
    const ns = one(s);
    if (marked?.has(s)) for (const n of ns) n.mark = true;
    return ns;
  });
  const one = (s: Stmt): FlowNode[] => {
    switch (s.k) {
      case 'decl': return s.vars.filter(x => x.init).map(x => ({ k: 'proc', text: `${x.name} <- ${t.expr(x.init!)}` }));
      case 'set': case 'step': return [{ k: 'proc', text: t.line(s) }];
      case 'read': case 'print': return [{ k: 'io', text: t.line(s) }];
      case 'if': return [{ k: 'if', text: t.expr(s.c), yes: conv(s.then), no: conv(s.els ?? []) }];
      case 'switch': return [{
        k: 'switch', text: t.expr(s.e),
        cases: s.cases.map(c => ({ label: c.dflt ? 'De otro modo' : c.labels.join(', '), body: conv(c.body.filter(x => x.k !== 'break')) })),
      }];
      default: throw new Error(`flowOf: la instrucción ${s.k} no tiene diagrama`);
    }
  };
  const all = !!marked?.size;
  return { nodes: [{ k: 'term', text: 'Inicio', ...(all ? { mark: true } : {}) }, ...conv(main), { k: 'term', text: 'Fin', ...(all ? { mark: true } : {}) }], ...(caption ? { caption } : {}) };
}

/** Recorre los símbolos del diagrama en orden (de arriba abajo; en un rombo, primero la rama Sí). */
export function flowNodes(nodes: FlowNode[]): FlowNode[] {
  return nodes.flatMap(n => [n, ...(n.k === 'if' ? [...flowNodes(n.yes), ...flowNodes(n.no)] : n.k === 'switch' ? n.cases.flatMap(c => flowNodes(c.body)) : [])]);
}

const SHAPE: Record<FlowNode['k'], string> = { term: 'Óvalo', io: 'Paralelogramo', proc: 'Rectángulo', if: 'Rombo', switch: 'Rombo de opción múltiple', call: 'Proceso predefinido (llamada)', ret: 'Óvalo de return', jump: 'Salto', loop: 'Ciclo' };

/** Descripción del diagrama en texto, un símbolo por renglón con sangría por rama (lectores de pantalla y modo sin interfaz). */
export function flowText(f: FlowSpec): string[] {
  const out: string[] = [];
  const walk = (ns: FlowNode[], ind: string) => {
    if (!ns.length) { out.push(`${ind}(nada)`); return; }
    for (const n of ns) {
      const tag = n.tag ? `[${n.tag}] ` : '', mark = n.mark ? ' (resaltado)' : '';
      if (n.k === 'if') {
        out.push(`${ind}${tag}${SHAPE.if}: ¿${n.text}?${mark}`);
        out.push(`${ind}  Sí:`); walk(n.yes, ind + '    ');
        out.push(`${ind}  No:`); walk(n.no, ind + '    ');
      } else if (n.k === 'switch') {
        out.push(`${ind}${tag}${SHAPE.switch}: ${n.text}${mark}`);
        for (const c of n.cases) { out.push(`${ind}  ${c.label}:`); walk(c.body, ind + '    '); }
      } else if (n.k === 'loop') {
        const what = n.test === 'head' ? 'Hexágono (encabezado del ciclo)' : 'Rombo del ciclo';
        if (n.test === 'post') { out.push(`${ind}Ciclo: primero el cuerpo y después la condición${mark}`); out.push(`${ind}  Cuerpo:`); walk(n.body, ind + '    '); out.push(`${ind}  ${tag}${what}: ¿${n.text}? ${n.inv ? 'Sí: termina el ciclo; No: se repite el cuerpo' : 'Sí: se repite el cuerpo; No: termina el ciclo'}`); }
        else { out.push(`${ind}${tag}${what}: ${n.test === 'head' ? n.text : `¿${n.text}?`}${mark}`); out.push(`${ind}  ${n.test === 'head' ? 'En cada vuelta' : 'Sí'} (y se vuelve a revisar):`); walk(n.body, ind + '    '); out.push(`${ind}  ${n.test === 'head' ? 'Al terminar' : 'No'}: sigue después del ciclo`); }
      } else out.push(`${ind}${tag}${SHAPE[n.k]}: ${n.text}${mark}`);
    }
  };
  walk(f.nodes, '');
  return out;
}
