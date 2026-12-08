// Petición asíncrona genérica: espera la respuesta, revisa response.ok y pasa la señal
// de cancelación a fetch. Si la respuesta es un error (404, 500…), lanza un Error.
export async function cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const respuesta = await fetch(url, { signal });
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al cargar ${url}`);
  }
  return (await respuesta.json()) as T;
}

type Pagina<T> = { count: number; next: string | null; results: T[] };

// La API entrega 6 resultados por página. Se pide la primera para saber cuántas hay
// y las demás se piden EN PARALELO con Promise.all (todas con la misma señal).
export async function cargarTodasLasPaginas<T>(url: string, signal?: AbortSignal): Promise<T[]> {
  const primera = await cargarJSON<Pagina<T>>(url, signal);
  const porPagina = primera.results.length;
  const totalPaginas = porPagina > 0 ? Math.ceil(primera.count / porPagina) : 1;
  const separador = url.includes("?") ? "&" : "?";

  const resto = await Promise.all(
    Array.from({ length: totalPaginas - 1 }, (_, i) =>
      cargarJSON<Pagina<T>>(`${url}${separador}pagina=${i + 2}`, signal),
    ),
  );

  return [primera, ...resto].flatMap(pagina => pagina.results);
}
