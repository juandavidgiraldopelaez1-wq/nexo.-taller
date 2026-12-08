import { esListaDeRecursos, esRecurso, pedirJSON } from "./http";

export type EntradaEquipo = { nombre: string; integrantes: number[] };

export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

// Revisa la forma básica antes de usar la respuesta; si no cuadra, "Respuesta inválida".
function comoEquipo(datos: unknown): Equipo {
  if (!esRecurso(datos)) throw new Error("Respuesta inválida");
  return datos as Equipo;
}

// GET /equipos: lista de equipos de la cuenta (un array, no una página).
export async function listarEquipos(token: string): Promise<Equipo[]> {
  const datos = await pedirJSON("/equipos", {}, token);
  if (!esListaDeRecursos(datos)) throw new Error("Respuesta inválida");
  return datos as Equipo[];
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