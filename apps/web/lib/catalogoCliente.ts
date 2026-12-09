import type { Heroe } from "@dominio/tipos";
import { validarCatalogo } from "@dominio/estado";
import { crearCacheCatalogo } from "./cacheCatalogo";
import { pedirJSON } from "./http";

// Cuántas veces se pidió de verdad el catálogo a la API desde este navegador (para medir el efecto de la caché).
let cargasReales = 0;
export const contarCargas = () => cargasReales;

// Caché del catálogo público en el navegador. Es seguro compartirla: no tiene datos privados de ninguna sesión.
export const cacheCatalogo = crearCacheCatalogo<Heroe[]>(async () => {
  cargasReales += 1;
  return validarCatalogo(await pedirJSON("/catalogo"));
});