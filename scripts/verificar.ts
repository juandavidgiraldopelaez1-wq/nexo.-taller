import { comprobarPublicacion } from "./comprobarPublicacion";

// Uso: npx tsx scripts/verificar.ts https://tu-app.vercel.app [url-de-la-api]
const API_POR_DEFECTO = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const frontend = process.argv[2];
const api = process.argv[3] ?? API_POR_DEFECTO;

if (!frontend) {
  console.error("Falta la URL del frontend. Uso: npx tsx scripts/verificar.ts https://tu-app.vercel.app");
  process.exit(1);
}

const resultado = await comprobarPublicacion(frontend, api);
console.log(`Frontend ${frontend}/catalogo → ${resultado.frontend ?? "sin respuesta (red)"}`);
console.log(`API ${api}/salud → ${resultado.api ?? "sin respuesta (red)"}`);
console.log(resultado.lista ? "✅ Publicación lista" : "❌ La publicación no está lista");
// exitCode en vez de process.exit(): Node termina solo cuando fetch cerró sus conexiones
// (process.exit en Windows puede cortar ese cierre y mostrar "Assertion failed").
process.exitCode = resultado.lista ? 0 : 1;
