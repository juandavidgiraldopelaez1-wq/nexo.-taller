# Decisión de arquitectura: Next.js para la app final

**Fecha:** paso 15 · **Estado:** aceptada

## Contexto

El laboratorio de los pasos 1 a 14 es una SPA con React y Vite: el navegador descarga el JavaScript, pide los datos a la API y dibuja todo. La app final necesita varias páginas que se puedan abrir y recargar por URL (`/catalogo`, `/heroes/[id]`, `/formacion/[id]`, `/equipos`), carga y errores por página, y datos de la API listos al llegar al navegador.

## Opciones comparadas

| Criterio             | React + Vite (SPA del laboratorio)                                  | Next.js con App Router                                          |
| -------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------- |
| Rutas                | Hay que agregar una librería (React Router) y configurarla          | Cada carpeta de `app/` es una ruta; `[id]` crea rutas dinámicas |
| Recargar `/heroes/7` | El servidor debe redirigir todo a `index.html`                      | Funciona directo: el servidor arma esa página                   |
| Datos de la API      | Se piden en el navegador con `useEffect` (se ve "cargando" primero) | Se pueden pedir en el servidor (componentes de servidor)        |
| Carga y errores      | Se programan a mano con estados                                     | Archivos `loading.tsx`, `error.tsx` y `not-found.tsx` por ruta  |
| Build                | `dist/` con archivos estáticos                                      | `.next/` con partes que corren en el servidor                   |
| Complejidad          | Menor: todo es cliente                                              | Mayor: hay que separar servidor y cliente (`"use client"`)      |

## Decisión

Uso **Next.js con App Router** para `apps/web`. La lógica de negocio (`packages/dominio`) se comparte con el laboratorio Vite mediante el alias `@dominio`, así no se duplica código.

## Consecuencias

- Las páginas que leen la API (`/catalogo`, `/heroes/[id]`) son componentes de servidor; lo que necesita interacción (sesión, equipo, filtros) va en componentes cliente.
- `app/loading.tsx`, `app/error.tsx` (con Reintentar) y los `not-found.tsx` cubren carga, error y 404.
- Con `loading.tsx` la respuesta se envía por partes (streaming): una página de "no encontrado" puede llegar con estado HTTP 200, pero se muestra la página 404 y Next.js agrega `noindex`.
- Para desplegar en Vercel hay que indicar `apps/web` como carpeta raíz e incluir `packages/` (pasos de publicación).
