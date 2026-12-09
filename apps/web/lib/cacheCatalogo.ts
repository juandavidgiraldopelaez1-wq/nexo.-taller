// Caché en memoria de una carga asíncrona (para datos PÚBLICOS, como el catálogo).
// - obtener(): reutiliza el resultado exitoso y también la petición pendiente (dos lecturas a la vez = una carga).
// - invalidar(): la siguiente lectura vuelve a cargar.
// - Un fallo no se guarda: la siguiente lectura reintenta.
// - Si se invalida con una petición pendiente, esa respuesta vieja no reemplaza a la caché nueva.
export function crearCacheCatalogo<T>(cargar: () => Promise<T>): { obtener: () => Promise<T>; invalidar: () => void } {
  let promesa: Promise<T> | null = null;

  function obtener(): Promise<T> {
    if (promesa) return promesa;
    const actual: Promise<T> = cargar().catch(error => {
      if (promesa === actual) promesa = null; // solo se borra si sigue siendo la petición vigente
      throw error;
    });
    promesa = actual;
    return actual;
  }

  function invalidar() {
    promesa = null;
  }

  return { obtener, invalidar };
}