# Uso de IA en NEXO

Este documento registra cómo usé herramientas de IA durante el taller, qué verifiqué yo y qué corregí.

## 1. Caso analizado: normalizarIds (paso 26)

**Propuesta de la IA:**

    valor.map(Number).filter(Boolean)

**Fallos frente al contrato:**

| Requisito                         | ¿La propuesta lo cumple? | Por qué                                             |
| --------------------------------- | ------------------------ | --------------------------------------------------- |
| Si no es array, devolver `[]`     | No                       | `null.map` lanza un error                           |
| No convertir strings ni booleanos | No                       | `Number("2")` da 2 y `Number(true)` da 1            |
| Solo enteros positivos            | No                       | `filter(Boolean)` quita 0 y NaN, pero deja -3 y 1.5 |
| Sin duplicados, en orden          | No                       | No elimina repetidos                                |

Con `[2, "2", 0, -3, 1.5, true, NaN, 2, 9]` la propuesta devuelve `[2, 2, -3, 1.5, 1, 2, 9]`; lo correcto es `[2, 9]`.

**Corrección:** `Array.isArray` para la entrada, `typeof id === "number" && Number.isInteger(id) && id > 0` para cada valor y un `Set` para quitar duplicados conservando el orden, sin mutar la entrada.

**Pruebas:** `tests/normalizarIds.test.ts` (incluye una prueba que demuestra que la propuesta falla) y los 3 casos de la plataforma.

**Dónde se usa:** botón «Usar en la formación» de Mis equipos. Limpia los integrantes que vienen de la API antes de cargarlos en el reducer. No se usa para ocultar errores del formulario: esos los muestra Zod (paso 20).

## 2. Otros usos de IA en el proyecto

### Herramienta utilizada

Utilicé Claude (Anthropic) como asistente de apoyo durante el desarrollo del taller. Lo utilicé para resolver dudas técnicas, revisar algunas implementaciones, proponer mejoras y ayudarme a identificar errores. Sin embargo, el proceso también implicó mi propia investigación, análisis, implementación y verificación de cada etapa.

### ¿Para qué la utilicé?

- **Consultas técnicas:** aclarar dudas sobre Next.js, TypeScript, REST, GraphQL, signals y WebAssembly.
- **Revisión de código:** contrastar algunas implementaciones con los requerimientos de la profesora.
- **Solución de errores:** recibir orientación para identificar problemas relacionados con Git, TypeScript y el entorno de desarrollo.
- **Pruebas:** revisar algunos casos de prueba y verificar posibles escenarios de error.

### Mi participación y verificaciones

Durante el desarrollo participé activamente en la configuración del proyecto, la implementación de funcionalidades, la gestión de ramas y Pull Requests, y la solución de problemas.

También realicé personalmente diferentes verificaciones:

- Ejecuté `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check` y `npm run build`.
- Comprobé los avances en la plataforma de la profesora.
- Probé el funcionamiento de la aplicación en el navegador, incluyendo autenticación, permisos, operaciones CRUD y manejo de errores.
- Revisé las sugerencias de Claude y realicé los ajustes necesarios cuando no coincidían con los requerimientos.

### Uso responsable de IA

No compartí contraseñas ni tokens de autenticación. Procuré comprender las soluciones propuestas antes de incorporarlas y comprobar su funcionamiento mediante pruebas propias.

En conclusión, Claude fue una herramienta de apoyo durante el taller, especialmente para resolver dudas, revisar código y corregir algunos detalles. Su utilización complementó mi trabajo y me permitió contrastar soluciones durante el desarrollo.
