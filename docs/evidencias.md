# Evidencias de NEXO

Cada tema tiene implementación y prueba. Este archivo no es una calificación.

- Repositorio: https://github.com/juandavidgiraldopelaez1-wq/nexo.-taller
- Producción: https://nexo-taller-apps.vercel.app
- Commit entregado: `441e7c0` (merge del PR #42, último cambio de código y diseño; el commit siguiente solo completa este archivo)
- Cómo se revisa este índice: `npm test` ejecuta `tests/evidencias.test.ts`, que lee este archivo, aplica `revisarEntrega` (paso 29) y comprueba que cada ruta existe y contiene su símbolo.

Formato de cada sección: «Archivo y símbolo» lleva la ruta y el símbolo entre comillas invertidas; «Prueba o captura» dice cómo se comprueba.

## Paso 1 · Módulo 3 · Gestores de paquetes

Archivo y símbolo: `package.json` · `scripts` (versiones fijadas en `package-lock.json`; `apps/web` y `labs/signals` tienen su propio lock)
Prueba o captura: `npm ci` instala exactamente el lock sin errores; el CI (paso 27) corre `npm ci` en la raíz, en `apps/web` y en `labs/signals` en cada push.
Qué aprendí: Aprendí a utilizar gestores de paquetes para instalar dependencias, controlar sus versiones y mantener un entorno de desarrollo consistente.
Pendiente: Ninguno.

## Paso 2 · Módulo 4 · Primer proyecto React y Vite

Archivo y símbolo: `labs/vite/src/TarjetaHeroe.tsx` · `TarjetaHeroe` (se usa en `labs/vite/src/Catalogo.tsx`)
Prueba o captura: `npm run dev` y abrir http://localhost:5173: se ven las tarjetas de héroes; `npm run build` compila el laboratorio (también en el CI).
Qué aprendí: Aprendí a crear componentes reutilizables en React y a utilizar Vite para configurar y ejecutar un proyecto frontend.
Pendiente: Ninguno.

## Paso 3 · Módulo 3 · TypeScript profundizado

Archivo y símbolo: `packages/dominio/estado.ts` · `validarCatalogo` (con el tipo `EstadoCarga` y el fixture `labs/vite/src/fixtures/catalogoInvalido.ts`)
Prueba o captura: `npm run typecheck` sin errores; con el fixture inválido la interfaz muestra el error de validación en vez de romperse.
Qué aprendí: Aprendí a aprovechar los tipos de TypeScript para validar datos, detectar errores y evitar problemas antes de ejecutar la aplicación.
Pendiente: Ninguno.

## Paso 4 · Módulo 3 · Funciones flecha y anónimas

Archivo y símbolo: `packages/dominio/filtrar.ts` · `filtrarHeroes`
Prueba o captura: `tests/dominio.test.ts` (describe «filtrarHeroes») pasa con `npm test`.
Qué aprendí: Aprendí a utilizar funciones flecha y funciones anónimas para escribir código más sencillo y facilitar el trabajo con arrays y filtros.
Pendiente: Ninguno.

## Paso 5 · Módulo 3 · Recorrer arrays y objetos

Archivo y símbolo: `packages/dominio/resumir.ts` · `resumirEquipo` (y `evaluarMision`)
Prueba o captura: `tests/dominio.test.ts` (describe «resumirEquipo y evaluarMision») pasa con `npm test`.
Qué aprendí: Aprendí a recorrer y transformar estructuras de datos para obtener información específica sin modificar innecesariamente los datos originales.
Pendiente: Ninguno.

## Paso 6 · Módulo 3 · Spread y rest

Archivo y símbolo: `packages/dominio/reclutar.ts` · `reclutar` (spread) y `sumarCreditos` (rest)
Prueba o captura: `tests/reclutar.test.ts` pasa con `npm test`, incluido que no se modifica el equipo original.
Qué aprendí: Aprendí a utilizar los operadores spread y rest para copiar, combinar y manejar elementos de arrays y objetos de una manera más práctica.
Pendiente: Ninguno.

## Paso 7 · Módulo 3 · JavaScript moderno

Archivo y símbolo: `packages/dominio/etiqueta.ts` · `etiquetaMision`
Prueba o captura: `tests/dominio.test.ts` (describe «etiquetaMision») pasa con `npm test`.
Qué aprendí: Aprendí a utilizar características modernas de JavaScript para simplificar el código y trabajar de manera más clara con cadenas y datos.
Pendiente: Ninguno.

## Paso 8 · Módulo 3 · Funciones síncronas y asíncronas

Archivo y símbolo: `packages/dominio/cargar.ts` · `cargarTodasLasPaginas` (lo usa `labs/vite/src/useCatalogo.ts`)
Prueba o captura: en `labs/vite`, el panel Red de DevTools muestra las páginas de `/heroes` y `/misiones` pedidas hasta `next: null`, y el catálogo aparece completo.
Qué aprendí: Aprendí a manejar operaciones asíncronas, utilizar promesas y esperar respuestas de diferentes solicitudes antes de procesar la información.
Pendiente: Ninguno.

## Paso 9 · Módulo 4 · Hooks desde cero

Archivo y símbolo: `labs/vite/src/useCatalogo.ts` · `useCatalogo` (con AbortController y `reintentar`)
Prueba o captura: en `labs/vite`, con la red desactivada en DevTools aparece el error con «Reintentar»; al reactivarla y reintentar, carga.
Qué aprendí: Aprendí a crear hooks personalizados para reutilizar lógica, controlar estados de carga y error, y manejar solicitudes de manera adecuada.
Pendiente: Ninguno.

## Paso 10 · Módulo 5 · Gestión de estado global

Archivo y símbolo: `packages/dominio/equipoReducer.ts` · `equipoReducer` (lo expone `labs/vite/src/EquipoContext.tsx`)
Prueba o captura: `tests/equipo.test.ts` (describe «equipoReducer (reglas del equipo)») pasa con `npm test`.
Qué aprendí: Aprendí a utilizar reducers y contextos para compartir y controlar información entre diferentes componentes sin duplicar lógica.
Pendiente: Ninguno.

## Paso 11 · Módulo 5 · Formatos de intercambio

Archivo y símbolo: `packages/dominio/filtros.ts` · `serializarFiltros` (y `leerFiltros`)
Prueba o captura: `tests/dominio.test.ts` (describe «filtros en la URL») pasa con `npm test`; los filtros sobreviven a recargar la página.
Qué aprendí: Aprendí a convertir información entre objetos y formatos como JSON, además de mantener los filtros en la URL para conservarlos al recargar la página.
Pendiente: Ninguno.

## Paso 12 · Módulo 4 · Componentes UI modernos

Archivo y símbolo: `labs/vite/src/EstadoCatalogo.tsx` · `EstadoCatalogo`
Prueba o captura: `tests/EstadoCatalogo.test.tsx` (carga, error con reintento y vacío) pasa con `npm test`.
Qué aprendí: Aprendí a crear componentes que representan diferentes estados de una aplicación, como carga, error y ausencia de resultados.
Decisión de estilos (paso 31): separé los tokens primitivos (`packages/estilos/primitivos.css`, qué color es) de los semánticos (`packages/estilos/semanticos.css`, para qué sirve). Los componentes solo usan los semánticos, como `var(--color-acento)`. Por eso la clase `.tema-formacion` redefine solo tres variables (acento, hover y foco) y todo lo que está dentro se vuelve dorado sin duplicar ni una regla de los componentes.
Contraste (paso 34): `packages/estilos/contraste.ts` calcula la razón de contraste de WCAG y `tests/contraste.test.ts` protege la paleta. El borde normal (`#304243` sobre `#0c181a`) da 1.71:1, y WCAG 1.4.11 pide al menos 3:1 para que el contorno de un control se distinga. Por eso los campos usan `--color-borde-fuerte` (`#6d897a`, 4.74:1 sobre el fondo), mientras que `--color-borde` queda para separadores decorativos, que no necesitan cumplir ese mínimo.
Componentes con tokens (paso 36): `apps/web/components/TarjetaHeroe.module.css` usa solo tokens (`grep -rnE "#[0-9a-fA-F]{3,8}" apps/web/components --include=*.module.css` no encuentra colores) y el botón Reclutar usa la clase global `boton-primario`. En /formacion/1 la tarjeta seleccionada y el botón se vuelven dorados por `.tema-formacion`, sin otra regla. Captura de mi tarjeta junto a la de la referencia: `docs/capturas/tarjeta-nexo.png` y `docs/capturas/tarjeta-referencia.png`; también la campaña (`campana-nexo.png` / `campana-referencia.png`) y la sala de mando con dos héroes reclutados (`formacion-nexo.png` / `formacion-referencia.png`), tomadas de producción y de la referencia al mismo ancho.
Pendiente: Ninguno.

## Paso 13 · Módulo 3 · Tooling y flujo de desarrollo

Archivo y símbolo: `eslint.config.js` · `defineConfig` (con `.prettierrc.json` y `.env.example`)
Prueba o captura: `npm run lint` y `npm run format:check` terminan sin errores; el CI corre el lint en cada push.
Qué aprendí: Aprendí a utilizar herramientas como ESLint y Prettier para mantener un código organizado, consistente y fácil de mantener.
Pendiente: Ninguno.

## Paso 14 · Módulo 3 · Testing frontend

Archivo y símbolo: `tests/equipo.contrato.ts` · `probarReducer` (configuración en `vitest.config.ts`)
Prueba o captura: `npm test` pasa; `tests/equipo.test.ts` (describe «probarReducer distingue reducers con errores») demuestra que la prueba detecta reducers rotos.
Qué aprendí: Aprendí a realizar pruebas automatizadas para comprobar el funcionamiento de las funcionalidades y detectar errores antes de entregar el proyecto.
Prueba de recorrido: `tests/e2e/recorrido-sin-recarga.spec.ts` (propia) recorre ingresar → reclutar → guardar → Mis equipos → editar → eliminar → salir sin recargar y pasa. La de la docente (`tests/e2e/recorrido.spec.ts`, sin cambios) recarga en su paso 4 y pierde la sesión, que vive solo en memoria por decisión del paso 19; el detalle está en `docs/despliegue.md`.
Pendiente: Ninguno.

## Paso 15 · Módulo 4 · Meta-frameworks

Archivo y símbolo: `apps/web/app/heroes/[id]/page.tsx` · `ExpedienteHeroe` (con `not-found.tsx` para IDs inexistentes)
Prueba o captura: `cd apps/web && npm run build` compila; https://nexo-taller-apps.vercel.app/heroes/3 carga directo con recarga.
Qué aprendí: Aprendí a trabajar con Next.js, crear rutas dinámicas y manejar páginas que dependen de parámetros, incluyendo los casos en los que un recurso no existe.
Pendiente: Ninguno.

## Paso 16 · Módulo 4 · Arquitecturas de rendering

Archivo y símbolo: `apps/web/lib/catalogoServidor.ts` · `cargarCatalogoServidor` (decisiones explicadas en `docs/rendering.md`)
Prueba o captura: la tabla de rutas de `npm run build` en `apps/web` muestra qué páginas son estáticas y cuáles dinámicas, como dice `docs/rendering.md`.
Qué aprendí: Aprendí a diferenciar las estrategias de renderizado y a identificar cuándo conviene utilizar páginas estáticas o dinámicas según las necesidades de la aplicación.
Pendiente: Ninguno.

## Paso 17 · Módulo 5 · Servicios web

Archivo y símbolo: `apps/web/lib/catalogo.ts` · `obtenerTodosLosHeroes` (el equipo vive en `apps/web/context/equipo.tsx`)
Prueba o captura: en producción, /catalogo y /formacion/1 muestran datos reales de la API v2 (panel Red).
Qué aprendí: Aprendí a consumir servicios web para obtener información de una API y mostrar datos reales en los diferentes componentes de la aplicación.
Pendiente: Ninguno.

## Paso 18 · Módulo 5 · REST API

Archivo y símbolo: `apps/web/lib/equipos.ts` · `crearEquipo` (más listar, obtener, reemplazar, actualizar y eliminar; UI en `apps/web/components/GestionEquipos.tsx`)
Prueba o captura: `tests/respuestaEquipo.test.ts` prueba `crearEquipo` y `listarEquipos` con fetch simulado; en producción el CRUD de /equipos funcionó en ventana privada (ver `docs/despliegue.md`).
Qué aprendí: Aprendí a trabajar con operaciones CRUD para crear, consultar, actualizar y eliminar información mediante peticiones HTTP.
Pendiente: Ninguno.

## Paso 19 · Módulo 5 · Autenticación y autorización

Archivo y símbolo: `apps/web/lib/autenticacion.ts` · `iniciarSesion` (sesión en memoria en `apps/web/context/sesion.tsx`)
Prueba o captura: `tests/autenticacion.test.ts` pasa con `npm test`; al pulsar «Salir», el token anterior ya no accede (401) y un operador recibe 403 al publicar misión.
Qué aprendí: Aprendí a implementar procesos de inicio y cierre de sesión, manejar tokens y diferenciar los permisos que tiene cada tipo de usuario.
Pendiente: Ninguno.

## Paso 20 · Módulo 5 · Formularios complejos

Archivo y símbolo: `apps/web/lib/formulario.ts` · `formularioEquipoSchema` (formulario con React Hook Form en `apps/web/components/PanelEquipo.tsx`)
Prueba o captura: `tests/formulario.test.ts` pasa con `npm test`; los errores aparecen bajo el nombre y bajo la formación.
Qué aprendí: Aprendí a construir formularios con validaciones, controlar los datos ingresados y mostrar mensajes de error cuando la información no cumple las condiciones establecidas.
Pendiente: Ninguno.

## Paso 21 · Módulo 5 · APIs type-safe

Archivo y símbolo: `apps/web/lib/respuestaEquipo.ts` · `interpretarEquipo` (con `ErrorFormato` en `apps/web/lib/http.ts`)
Prueba o captura: `tests/respuestaEquipo.test.ts` pasa con `npm test`; una respuesta con forma inválida muestra «Respuesta inválida».
Qué aprendí: Aprendí a validar las respuestas recibidas de una API para asegurar que los datos tengan la estructura esperada y evitar errores al utilizarlos.
Pendiente: Ninguno.

## Paso 22 · Módulo 5 · GraphQL

Archivo y símbolo: `apps/web/lib/consultas.ts` · `consultarMision` (y `asignarEquipo`; UI en `apps/web/components/BriefingMision.tsx`)
Prueba o captura: `tests/consultas.test.ts` pasa con `npm test`; en /formacion/1, «Objetivo y condiciones ↗» abre el briefing con los datos de GraphQL.
Qué aprendí: Aprendí a realizar consultas y mutaciones con GraphQL para solicitar información específica y ejecutar acciones sobre los datos del servidor.
Pendiente: Ninguno.

## Paso 23 · Módulo 4 · Reactividad y signals

Archivo y símbolo: `labs/signals/src/presupuesto.ts` · `crearPresupuesto`
Prueba o captura: `cd labs/signals && npm run lint && npm run build` sin errores (también en el CI); al añadir o retirar, el total se recalcula sin mutar la lista.
Qué aprendí: Aprendí cómo funcionan los sistemas reactivos y cómo actualizar automáticamente la interfaz cuando cambian los datos, sin necesidad de modificar directamente las estructuras originales.
Pendiente: Ninguno.

## Paso 24 · Módulo 6 · WebAssembly

Archivo y símbolo: `labs/vite/src/potenciaWasm.ts` · `cargarMediaWasm` (fuente en `wasm/potencia.wat`, compilado a `labs/vite/public/potencia.wasm`)
Prueba o captura: `tests/potencia.test.ts` pasa con `npm test`, incluido el respaldo en JS cuando el .wasm falla.
Qué aprendí: Aprendí qué es WebAssembly, cómo integrarlo en un proyecto frontend y cómo utilizar JavaScript como alternativa cuando el módulo no está disponible.
Pendiente: Ninguno.

## Paso 25 · Módulo 6 · Performance web

Archivo y símbolo: `apps/web/lib/cacheCatalogo.ts` · `crearCacheCatalogo` (UI en `apps/web/components/CatalogoActualizable.tsx`; imagen de portada con `next/image`)
Prueba o captura: `tests/cacheCatalogo.test.ts` pasa con `npm test`; en /catalogo, «Leer catálogo» dos veces hace una sola petición y «Actualizar» fuerza otra.
Qué aprendí: Aprendí a mejorar el rendimiento mediante mecanismos de caché, evitando solicitudes innecesarias y permitiendo actualizar la información cuando realmente se necesita.
Pendiente: Ninguno.

## Paso 26 · Módulo 6 · Desarrollo asistido por IA

Archivo y símbolo: `packages/dominio/normalizarIds.ts` · `normalizarIds` (registro de uso de IA en `docs/ia.md`)
Prueba o captura: `tests/normalizarIds.test.ts` pasa con `npm test` y demuestra que la propuesta de la IA falla con los mismos datos.
Qué aprendí: Aprendí a utilizar la inteligencia artificial como herramienta de apoyo para revisar código, contrastar soluciones y detectar posibles errores, comprobando siempre sus propuestas mediante pruebas.
Pendiente: Ninguno.

## Paso 27 · Módulo 6 · CI/CD y DevOps

Archivo y símbolo: `.github/workflows/ci.yml` · `verificar`
Prueba o captura: en GitHub Actions (PR #27) se ve el check en verde, luego en rojo con una prueba rota a propósito y otra vez en verde tras el revert; `main` exige el check `verificar` para hacer merge.
Qué aprendí: Aprendí a configurar procesos automatizados con GitHub Actions para ejecutar pruebas y verificaciones, y a comprender la importancia de evitar que código con errores llegue a la rama principal.
Pendiente: Ninguno.

## Paso 28 · Módulo 6 · Despliegue en producción

Archivo y símbolo: `scripts/comprobarPublicacion.ts` · `comprobarPublicacion` (se ejecuta con `scripts/verificar.ts`)
Prueba o captura: `tests/comprobarPublicacion.test.ts` pasa con `npm test`; `npx tsx scripts/verificar.ts https://nexo-taller-apps.vercel.app` dio 200/200 «Publicación lista»; el rollback está en `docs/despliegue.md`.
Qué aprendí: Aprendí a desplegar una aplicación, comprobar que esté disponible y verificar que sus funcionalidades respondan correctamente en un entorno de producción.
Pendiente: Ninguno.

## Paso 29 · Módulo 6 · Profesionalización frontend

Archivo y símbolo: `packages/dominio/revisarEntrega.ts` · `revisarEntrega`
Prueba o captura: `tests/revisarEntrega.test.ts` y `tests/evidencias.test.ts` (aplica `revisarEntrega` a este archivo) pasan con `npm test`.
Qué aprendí: Aprendí la importancia de documentar un proyecto, organizar su estructura, verificar que otras personas puedan ejecutarlo y preparar una explicación clara de las decisiones técnicas tomadas.
Prueba del README (9 de diciembre de 2026): un compañero siguió el README desde cero y le funcionó correctamente.
Mejora registrada: la instalación necesita tres `npm ci` (raíz, `apps/web` y `labs/signals`); una mejora futura es un script único en la raíz (por ejemplo `npm run instalar`) que los ejecute en orden.
Pendiente: Ensayar la defensa de cinco minutos.
