# NEXO · Central de héroes

Proyecto del curso de Frontend (Universidad de Caldas, Reto 04). NEXO es una central de operaciones: eliges una misión de la campaña, reclutas de 2 a 4 héroes que cumplan su presupuesto, potencia y roles, guardas el equipo en tu cuenta y lo asignas a la misión. La docente provee la API (REST + GraphQL), la autenticación del servidor y la base de datos; este repositorio es solo el frontend.

- **Producción:** https://nexo-taller-apps.vercel.app
- **Autor:** Juan David Giraldo Pelaez
- **Referencia visual:** https://frontend-ucaldas-yanethm.fly.dev/ejemplos/nexo/

## Qué hay en el repositorio

```text
nexo-taller/
  apps/web/          App final en Next.js 16 (App Router): campaña, catálogo, formación, expediente,
                     mis equipos, ingresar y coordinación. Se publica en Vercel.
  labs/vite/         Laboratorio React + Vite de los pasos 1 a 14 (catálogo v1, hooks, Context, WebAssembly).
  labs/signals/      Laboratorio de reactividad con signals (paso 23).
  packages/dominio/  Tipos y funciones puras compartidas (filtros, reducer del equipo, revisarEntrega…).
  packages/estilos/  Sistema de diseño: tokens primitivos, escalas, tokens semánticos, base y contraste WCAG.
  wasm/              Fuente WAT del módulo de potencia (paso 24).
  scripts/           comprobarPublicacion y verificar.ts para revisar el despliegue (paso 28).
  tests/             Pruebas Vitest (unidad y componentes) y tests/e2e con Playwright.
  docs/              Evidencias, decisiones, despliegue y uso de IA.
```

## Requisitos

- Node **22.12 o superior** (probado con Node 22 y 24) y npm.
- Git. Opcional: una cuenta de prueba en la API para la prueba de recorrido.

## Instalación desde cero

Hay tres `package-lock.json` (raíz, `apps/web` y `labs/signals`). Se instala con `npm ci` para respetar los locks:

```sh
git clone https://github.com/juandavidgiraldopelaez1-wq/nexo.-taller.git
cd nexo.-taller
npm ci
cd apps/web && npm ci && cd ../..
cd labs/signals && npm ci && cd ../..
```

Variables de entorno (las URLs son públicas, no hay secretos):

```sh
cp .env.example .env                        # laboratorio Vite: VITE_API_URL (API v1)
cp apps/web/.env.example apps/web/.env.local  # app Next.js: NEXT_PUBLIC_NEXO_API (API v2)
```

## Ejecutar

| Qué                          | Comando                                     | URL                   |
| ---------------------------- | ------------------------------------------- | --------------------- |
| App final (Next.js)          | `cd apps/web && npm run dev`                | http://localhost:3000 |
| App final en modo producción | `cd apps/web && npm run build && npm start` | http://localhost:3000 |
| Laboratorio Vite             | `npm run dev` (en la raíz)                  | http://localhost:5173 |
| Laboratorio signals          | `cd labs/signals && npm run dev`            | la que indique Vite   |

En la app: **Campaña** → elige una misión → recluta héroes en la **Sala de mando** → **Ingresar** → guarda el equipo → **Mis equipos** para editarlo, asignarlo o eliminarlo. La sesión vive solo en memoria: al recargar la página hay que volver a ingresar (decisión del paso 19, ver `docs/evidencias.md`).

## Calidad y pruebas

En la raíz:

```sh
npm run lint        # ESLint
npm run typecheck   # TypeScript sin emitir
npm test            # Vitest: 94 pruebas (dominio, API, formularios, GraphQL, WASM, caché, contraste, evidencias)
npm run build       # build del laboratorio Vite
npm run format      # Prettier
```

En `apps/web`: `npm run lint` y `npm run build`. En `labs/signals`: `npm run lint` y `npm run build`.

El CI (`.github/workflows/ci.yml`, job **verificar**) corre todo lo anterior en cada push y PR; `main` exige ese check para hacer merge.

### Prueba de recorrido (Playwright)

```sh
npx playwright install chromium
NEXO_URL=https://nexo-taller-apps.vercel.app NEXO_ALIAS=tu_alias NEXO_CLAVE=tu-clave npx playwright test
```

- `tests/e2e/recorrido.spec.ts` es la prueba de la docente, sin cambios. Recarga la página en su paso 4, así que con la sesión en memoria termina en la pantalla de ingreso.
- `tests/e2e/recorrido-sin-recarga.spec.ts` es la prueba propia: el mismo flujo (ingresar, reclutar, guardar, encontrarlo en Mis equipos, editar, eliminar y salir) navegando con los enlaces de la app. Pasa.

## Despliegue

Vercel con Root Directory `apps/web`, Install Command `npm install --prefix ../.. && npm install` y la variable `NEXT_PUBLIC_NEXO_API`. Cada merge a `main` despliega solo. Comprobación: `npx tsx scripts/verificar.ts https://nexo-taller-apps.vercel.app`. Detalle y ensayo de rollback en `docs/despliegue.md`.

## Sistema de diseño

Los colores, la tipografía y las medidas salen de `packages/estilos` (pasos 30 a 36): primitivos → escalas → semánticos → base. Los componentes solo usan tokens semánticos (`var(--color-acento)`), y la vista de formación cambia a dorado con la clase `.tema-formacion` sin duplicar estilos. `tests/contraste.test.ts` protege el contraste AA de la paleta.

## Documentación

| Archivo                                    | Contenido                                                                                            |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `docs/evidencias.md`                       | Las 29 evidencias: archivo, símbolo, prueba y lo aprendido (revisado por `tests/evidencias.test.ts`) |
| `docs/decision-arquitectura.md`            | Por qué Next.js para la app final                                                                    |
| `docs/rendering.md`                        | Qué páginas son estáticas, dinámicas o de cliente y por qué                                          |
| `docs/despliegue.md`                       | Publicación en Vercel, comprobación y rollback                                                       |
| `docs/ia.md`                               | Uso de IA y verificación de sus propuestas                                                           |
| `docs/instalacion.md` / `docs/formatos.md` | Gestor de paquetes y formatos de intercambio                                                         |

## Créditos

Personajes, arte y API: material docente del curso de Frontend de la Universidad de Caldas. Fuentes DM Sans y Space Grotesk (Google Fonts, licencia OFL).
