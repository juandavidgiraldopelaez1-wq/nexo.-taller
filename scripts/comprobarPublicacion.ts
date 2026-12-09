// Comprueba una publicación desde Node (sin depender del CORS del navegador):
// GET {frontend}/catalogo y GET {api}/salud. "lista" es true solo si las dos responden 200.
// Si una petición falla por red, su status queda en null y la otra se comprueba igual.

const sinBarraFinal = (url: string) => url.replace(/\/+$/, "");

async function consultarEstado(url: string): Promise<number | null> {
  try {
    const respuesta = await fetch(url);
    return respuesta.status;
  } catch {
    return null; // fallo de red: no hubo respuesta
  }
}

export async function comprobarPublicacion(
  frontend: string,
  api: string,
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  // Promise.all lanza las dos a la vez; consultarEstado nunca rechaza, así que una no cancela a la otra.
  const [estadoFrontend, estadoApi] = await Promise.all([
    consultarEstado(`${sinBarraFinal(frontend)}/catalogo`),
    consultarEstado(`${sinBarraFinal(api)}/salud`),
  ]);
  return { lista: estadoFrontend === 200 && estadoApi === 200, frontend: estadoFrontend, api: estadoApi };
}
