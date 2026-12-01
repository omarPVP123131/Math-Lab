// Lectura de una selección de regiones de un diagrama de Venn.
//
// La interfaz web envía códigos («110,100»: una cifra por conjunto). Los clientes sin interfaz
// pueden enviar también cada región como intersección de conjuntos y complementos
// («A ∩ B^c, A^c ∩ B»). Cada elemento, separado por comas o punto y coma, debe ser una sola región:
// así no basta con copiar la expresión del enunciado.
import { ParseError, parseSetExpr } from '../core/parsing';
import { truthVector } from '../core/sets/sets';

export function parseRegions(vars: string[], text: string): boolean[] {
  const out = vars.length ? new Array(2 ** vars.length).fill(false) : [];
  const items = text.split(/[,;]/).map(s => s.trim()).filter(Boolean);
  if (!items.length) throw new ParseError('Seleccione al menos una región.');
  for (const item of items) {
    if (/^[01]+$/.test(item)) {
      if (item.length !== vars.length) throw new ParseError(`Cada código lleva ${vars.length} cifras, una por conjunto (${vars.join(', ')}): 1 dentro, 0 fuera.`);
      // rows() recorre los códigos de 11…1 a 00…0: la posición es el complemento del valor binario.
      out[2 ** vars.length - 1 - parseInt(item, 2)] = true;
      continue;
    }
    const t = truthVector(parseSetExpr(item), vars);
    if (t.filter(Boolean).length !== 1) throw new ParseError(`$${item}$ no es una sola región. Escriba cada región por separado, con un código o como intersección (por ejemplo, ${vars.length === 2 ? 'A ∩ Bᶜ' : 'A ∩ Bᶜ ∩ C'}).`);
    out[t.indexOf(true)] = true;
  }
  return out;
}
