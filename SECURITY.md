# Política de seguridad

## Versiones con soporte

Solo la versión más reciente publicada recibe correcciones de seguridad.

## Superficie de ataque

- La aplicación web es estática y no envía datos a ningún servidor. Las preferencias y estadísticas se guardan únicamente en el almacenamiento local del navegador.
- Las bibliotecas externas (KaTeX y MathLive) se cargan desde jsDelivr con versión fija y verificación de integridad (SRI).
- El modo sin interfaz no abre puertos de red: se comunica exclusivamente por la entrada y la salida estándar. Solo escribe en el archivo de sesión indicado (por defecto, `~/.math-lab/session.json`).

## Comunicación de vulnerabilidades

No publique vulnerabilidades en issues públicos. Utilice la función de [avisos de seguridad privados de GitHub](https://docs.github.com/es/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability) del repositorio e incluya:

- una descripción del problema y de su impacto;
- los pasos para reproducirlo;
- la versión afectada y el entorno.

Se acusará recibo en un plazo de siete días y se informará del progreso hasta la resolución.
