// Metadatos de todos los tipos de ejercicio, sin su código: la interfaz los usa para el menú, el
// progreso y los títulos sin descargar los generadores. Los datos (catalog.gen.ts) se generan desde
// el registro con `npm run docs:catalog`, y la prueba de generadores comprueba que coinciden.
import { CATALOG_DATA } from './catalog.gen';
import { TOPIC_ORDER, type GeneratorInfo, type Topic } from './types';

/** Todos los tipos, en el orden de presentación de los temas. */
export const CATALOG: readonly GeneratorInfo[] = TOPIC_ORDER.flatMap(t => CATALOG_DATA.filter(g => g.topic === t));
export const infoById = (id: string): GeneratorInfo | undefined => CATALOG.find(g => g.id === id);
export const infoByTopic = (t: Topic): GeneratorInfo[] => CATALOG.filter(g => g.topic === t);
