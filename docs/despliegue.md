# Despliegue de NEXO

## Producción
- URL (HTTPS): https://nexo-taller-apps.vercel.app
- Commit desplegado: `bf55595` (Merge pull request #27, rama `main`)
- Plataforma: Vercel (plan Hobby, gratuito)

## Configuración
| Opción | Valor |
| --- | --- |
| Root Directory | `apps/web` |
| Framework | Next.js (detectado por Vercel) |
| Include files outside the root directory | Activado (la app importa `packages/dominio`) |
| Install Command | `npm install --prefix ../.. && npm install` (primero la raíz, luego `apps/web`) |
| Variable de entorno | `NEXT_PUBLIC_NEXO_API` = `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` (URL pública de la API v2, no es un secreto) |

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
- Fecha: __
- Volví del commit __ al commit __ con «Promote to Production» / «Instant Rollback».
- Tiempo hasta que la URL mostró la versión anterior: __ segundos.
- Luego volví a promover el commit __ como producción.

## Prueba de recorrido (Playwright)
Pendiente para el final del taller. Ver la nota sobre `page.goto` y el token en memoria en `docs/evidencias.md`.