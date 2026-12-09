import { ErrorFormato, pedirJSON } from "./http";
import { esEquipo, interpretarEquipo, type Equipo } from "./respuestaEquipo";

export type { Equipo };
export type EntradaEquipo = { nombre: string; integrantes: number[] };

// Cada respuesta se interpreta antes de usarla: si no cumple el tipo Equipo campo por campo,
// se lanza ErrorFormato ("Respuesta inválida") y la pantalla no renderiza datos incorrectos.
function comoEquipo(datos: unknown): Equipo {
  const resultado = interpretarEquipo(datos);
  if (!resultado.ok) throw new ErrorFormato(resultado.error);
  return resultado.equipo;
}

// GET /equipos: lista de equipos de la cuenta (un array, no una página). Cada elemento debe ser un Equipo válido.
export async function listarEquipos(token: string): Promise<Equipo[]> {
  const datos = await pedirJSON("/equipos", {}, token);
  if (!Array.isArray(datos) || !datos.every(esEquipo)) throw new ErrorFormato();
  return datos;
}

// GET /equipos/{id}: un equipo propio. Uno ajeno o inexistente responde 404.
export async function obtenerEquipo(token: string, id: number): Promise<Equipo> {
  return comoEquipo(await pedirJSON(`/equipos/${id}`, {}, token));
}

// POST /equipos: la API responde 201 con el equipo creado (coste, potencia y roles los calcula el servidor).
export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  return comoEquipo(await pedirJSON("/equipos", { method: "POST", body: JSON.stringify(datos) }, token));
}

// PUT /equipos/{id}: reemplaza el equipo completo (nombre e integrantes).
export async function reemplazarEquipo(token: string, id: number, datos: EntradaEquipo): Promise<Equipo> {
  return comoEquipo(await pedirJSON(`/equipos/${id}`, { method: "PUT", body: JSON.stringify(datos) }, token));
}

// PATCH /equipos/{id}: cambia solo los campos enviados (por ejemplo, el nombre).
export async function actualizarEquipo(token: string, id: number, cambios: Partial<EntradaEquipo>): Promise<Equipo> {
  return comoEquipo(await pedirJSON(`/equipos/${id}`, { method: "PATCH", body: JSON.stringify(cambios) }, token));
}

// DELETE /equipos/{id}: responde 204 sin cuerpo. Un equipo con asignaciones responde 409.
export async function eliminarEquipo(token: string, id: number): Promise<void> {
  await pedirJSON(`/equipos/${id}`, { method: "DELETE" }, token);
}