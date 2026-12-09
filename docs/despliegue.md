# Despliegue de NEXO

## Producción

- URL (HTTPS): https://nexo-taller-apps.vercel.app
- Commit desplegado: el último merge de `main` (cada merge despliega solo). Tras el ensayo de rollback Vercel había pausado la asignación automática; el 9 de diciembre de 2026 hice «Promote» del despliegue del PR #40 (`69e8a70`) y desde entonces cada merge vuelve a quedar en Production.
- Plataforma: Vercel (plan Hobby, gratuito)

## Configuración

| Opción                                   | Valor                                                                                                                        |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Root Directory                           | `apps/web`                                                                                                                   |
| Framework                                | Next.js (detectado por Vercel)                                                                                               |
| Include files outside the root directory | Activado (la app importa `packages/dominio`)                                                                                 |
| Install Command                          | `npm install --prefix ../.. && npm install` (primero la raíz, luego `apps/web`)                                              |
| Variable de entorno                      | `NEXT_PUBLIC_NEXO_API` = `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` (URL pública de la API v2, no es un secreto) |

No hay tokens ni claves en Vercel: la sesión se crea en el navegador de cada persona y el token vive solo en memoria.

## Comprobación (8 de diciembre de 2026)

- `npx tsx scripts/verificar.ts https://nexo-taller-apps.vercel.app`:
  - Frontend `/catalogo` → **200**
  - API `/salud` → **200**
  - Resultado: **✅ Publicación lista**
- Rutas directas en ventana privada, con recarga: `/heroes/3` (Cobalto) y `/formacion/1` (Apagón en el puerto) cargan sin pasar por la portada.
- Ventana privada: ingresar, crear un equipo, recargar, volver a ingresar, encontrarlo en Mis equipos, editarlo y eliminarlo: **funcionó**.
- Cada merge a `main` despliega automáticamente. Los PR generan una URL de vista previa (Preview).
- La rama `main` exige el check `verificar` (CI del paso 27) antes de mergear, así que solo se despliega código que pasó lint, tipos, pruebas y build.

## Ensayo de rollback

- Fecha: 8 de diciembre de 2026
- Volví del commit `8dea029` (PR #28) al commit `bf55595` (PR #27) con «Instant Rollback», con el motivo «Ensayo de rollback del paso 28 (taller NEXO)».
- Tiempo hasta que la URL mostró la versión anterior: menos de 4 segundos (Vercel no reconstruye: solo reasigna el dominio `nexo-taller-apps.vercel.app` a un despliegue que ya existe).
- Luego volví a dejar el commit `8dea029` como producción, también en menos de 4 segundos.

## Prueba de recorrido (Playwright)

- `tests/e2e/recorrido.spec.ts` (de la docente, sin cambios): en su paso 4 hace `page.reload()` y luego `page.goto("/equipos")`. Como la sesión de NEXO vive solo en memoria (paso 19), la recarga cierra la sesión a propósito y la prueba no encuentra el campo «Nombre del equipo» ni la lista. No es un fallo de la app: es la consecuencia esperada de no guardar el token en `localStorage` ni en cookies.
- `tests/e2e/recorrido-sin-recarga.spec.ts` (propia): el mismo flujo completo (ingresar, reclutar dos héroes, guardar, abrir Mis equipos y encontrar el equipo leído de `GET /equipos`, editar, eliminar con confirmación y salir) usando los enlaces de la interfaz, sin recargar. **Pasa contra producción** (9 de diciembre de 2026, con una cuenta de prueba propia: `1 passed`).
- Comando: `NEXO_URL=https://nexo-taller-apps.vercel.app NEXO_ALIAS=… NEXO_CLAVE=… npx playwright test`
