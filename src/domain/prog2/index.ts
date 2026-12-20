// Programación 2 (desde 0.60.0): todos los generadores, en el orden de los temas.
import type { Generator } from '../types';
import { dynmemGenerators } from './dynmem';
import { linkedGenerators } from './linked';
import { stacksGenerators } from './stacks';
import { stackappsGenerators } from './stackapps';
import { reclistsGenerators } from './reclists';
import { divideGenerators } from './divide';
import { treesGenerators } from './trees';
import { bstGenerators } from './bst';
import { filesGenerators } from './files';
import { binfilesGenerators } from './binfiles';
import { classesGenerators } from './classes';
import { encapsulationGenerators } from './encapsulation';
import { inheritanceGenerators } from './inheritance';
import { polymorphismGenerators } from './polymorphism';

export const prog2Generators: readonly Generator[] = [...dynmemGenerators, ...linkedGenerators, ...stacksGenerators, ...stackappsGenerators, ...reclistsGenerators, ...divideGenerators, ...treesGenerators, ...bstGenerators, ...filesGenerators, ...binfilesGenerators, ...classesGenerators, ...encapsulationGenerators, ...inheritanceGenerators, ...polymorphismGenerators];
