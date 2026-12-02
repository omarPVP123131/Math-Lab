// Inicio de sesión simulado. No es un mecanismo de seguridad: Math Lab no tiene servidor y todo
// el código se ejecuta en el navegador, así que cualquiera puede leer estas credenciales. Sirve
// para delimitar el acceso en una demostración; el progreso sigue guardándose solo en este equipo.

/** Credenciales de demostración. El usuario no distingue mayúsculas; la contraseña, sí. */
export const DEMO_ACCOUNT = { user: 'OI', password: 'cux' } as const;
export const SESSION_KEY = 'math-lab:session:v1';

export interface Session { user: string; since: string }

let memory: Session | null = null; // si el almacenamiento está bloqueado, la sesión dura lo que la pestaña

export function currentSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return memory;
    const s = JSON.parse(raw) as Partial<Session>;
    return typeof s.user === 'string' && typeof s.since === 'string' ? { user: s.user, since: s.since } : null;
  } catch { return memory; }
}

/** Comprueba las credenciales y, si son correctas, abre la sesión. */
export function signIn(user: string, password: string): boolean {
  if (user.trim().toUpperCase() !== DEMO_ACCOUNT.user || password !== DEMO_ACCOUNT.password) return false;
  memory = { user: DEMO_ACCOUNT.user, since: new Date().toISOString() };
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(memory)); } catch { /* queda en memoria */ }
  return true;
}

export function signOut(): void {
  memory = null;
  try { localStorage.removeItem(SESSION_KEY); } catch { /* nada que borrar */ }
}
