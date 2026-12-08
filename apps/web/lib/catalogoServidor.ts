// Error con el código HTTP: así quien llama puede distinguir un 404 de un 500.
export class ErrorHttp extends Error {
  status: number;
  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = "ErrorHttp";
    this.status = status;
  }
}

// Carga el catálogo completo en el SERVIDOR. cache: "no-store" pide datos frescos en cada visita (SSR).
// Si la red falla, fetch lanza su propio error y aquí no se atrapa: se propaga a quien llama.
export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const base = api.replace(/\/+$/, ""); // "…/v2/" y "…/v2" quedan iguales
  const respuesta = await fetch(`${base}/catalogo`, { cache: "no-store" });
  if (!respuesta.ok) {
    throw new ErrorHttp(respuesta.status, `Error ${respuesta.status} al cargar el catálogo`);
  }
  return respuesta.json();
}