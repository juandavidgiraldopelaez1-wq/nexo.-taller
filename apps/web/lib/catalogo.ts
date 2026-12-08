import type { Heroe } from "@dominio/tipos";
import { esObjeto, pedirJSON } from "./http";

export type Pagina<T> = { count: number; next: string | null; previous: string | null; results: T[] };

const esTextoONulo = (valor: unknown) => typeof valor === "string" || valor === null;

// Validación mínima antes de usar la respuesta: si no tiene la forma esperada, "Respuesta inválida".
function esPagina(datos: unknown): datos is Pagina<Heroe> {
  return (
    esObjeto(datos) &&
    typeof datos.count === "number" &&
    esTextoONulo(datos.next) &&
    esTextoONulo(datos.previous) &&
    Array.isArray(datos.results)
  );
}

function esHeroe(datos: unknown): datos is Heroe {
  return esObjeto(datos) && typeof datos.id === "number" && typeof datos.nombre === "string";
}

// GET /heroes?pagina={pagina}: devuelve la página tal como llega (count, next, previous y results).
export async function obtenerHeroes(pagina: number): Promise<Pagina<Heroe>> {
  const datos = await pedirJSON(`/heroes?pagina=${pagina}`);
  if (!esPagina(datos)) throw new Error("Respuesta inválida");
  return datos;
}

// GET /heroes/{id}: devuelve el héroe recibido. Un id inexistente rechaza con ErrorApi 404.
export async function obtenerHeroe(id: number): Promise<Heroe> {
  const datos = await pedirJSON(`/heroes/${id}`);
  if (!esHeroe(datos)) throw new Error("Respuesta inválida");
  return datos;
}

// Recorre todas las páginas: la primera dice cuántas hay y las demás se piden en paralelo.
export async function obtenerTodosLosHeroes(): Promise<Heroe[]> {
  const primera = await obtenerHeroes(1);
  const porPagina = primera.results.length;
  const total = porPagina > 0 ? Math.ceil(primera.count / porPagina) : 1;
  const resto = await Promise.all(Array.from({ length: total - 1 }, (_, i) => obtenerHeroes(i + 2)));
  return [primera, ...resto].flatMap(pagina => pagina.results);
}