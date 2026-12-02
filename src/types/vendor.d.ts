// Tipos mínimos de las bibliotecas KaTeX y MathLive (servidas en /assets/vendor) (evita instalar paquetes sólo por sus tipos).
export {};

declare global {
  /** Versión de package.json, inyectada en la compilación (vite.config.ts). */
  const __APP_VERSION__: string;

  interface KatexOptions { displayMode?: boolean; throwOnError?: boolean; strict?: boolean | string; trust?: boolean }
  interface KatexStatic { renderToString(tex: string, options?: KatexOptions): string }

  interface MathfieldElement extends HTMLElement {
    value: string;
    readonly lastOffset: number;
    position: number;
    smartFence: boolean;
    inlineShortcuts: Record<string, string>;
    menuItems: unknown[];
    mathVirtualKeyboardPolicy: 'auto' | 'manual' | 'sandboxed';
    insert(latex: string, options?: { focus?: boolean; selectionMode?: 'placeholder' | 'after' | 'before' | 'item'; format?: string }): boolean;
    executeCommand(command: string | [string, ...unknown[]]): boolean;
    setValue(latex: string, options?: { silenceNotifications?: boolean }): void;
  }
  interface MathfieldElementConstructor {
    new (): MathfieldElement;
    fontsDirectory: string | null;
    soundsDirectory: string | null;
    textToSpeechMarkup: '' | 'ssml' | 'ssml_step' | 'mac';
    textToSpeechRules: 'mathlive' | 'sre';
  }
  interface MathLiveStatic { MathfieldElement: MathfieldElementConstructor }

  interface Window { katex?: KatexStatic; MathLive?: MathLiveStatic }
}
