import type { Mision } from "@dominio/tipos";
import { esquemaMision, validarMisiones } from "@dominio/estado";
import { ErrorFormato, pedirJSON } from "./http";

// Según la guía de la API v2: las misiones que publica un coordinador SOLO las ve su cuenta.
// Sin token, /catalogo y /misiones devuelven las misiones comunes; con «Authorization: Bearer <token>»
// devuelven también las propias. Funciones puras (sin React): se pueden probar con Vitest en la raíz.

// Catálogo con el token: las misiones comunes más las propias.
export async function obtenerMisionesConToken(token: string): Promise<Mision[]> {
  return validarMisiones(await pedirJSON("/catalogo", {}, token));
}

// Una misión por id con el token. Una misión ajena o inexistente responde 404 (ErrorApi).
export async function obtenerMision(id: number, token: string): Promise<Mision> {
  const resultado = esquemaMision.safeParse(await pedirJSON(`/misiones/${id}`, {}, token));
  if (!resultado.success) throw new ErrorFormato();
  return resultado.data;
}
