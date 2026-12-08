import { esListaDeRecursos, esRecurso, pedirJSON } from "./http";

export type EntradaAsignacion = { equipoId: number; misionId: number };
export type Asignacion = { id: number; usuarioId: number; equipoId: number; misionId: number };

function comoAsignacion(datos: unknown): Asignacion {
  if (!esRecurso(datos)) throw new Error("Respuesta inválida");
  return datos as Asignacion;
}

// GET /asignaciones: array con las asignaciones de la cuenta.
export async function listarAsignaciones(token: string): Promise<Asignacion[]> {
  const datos = await pedirJSON("/asignaciones", {}, token);
  if (!esListaDeRecursos(datos)) throw new Error("Respuesta inválida");
  return datos as Asignacion[];
}

// GET /asignaciones/{id}
export async function obtenerAsignacion(token: string, id: number): Promise<Asignacion> {
  return comoAsignacion(await pedirJSON(`/asignaciones/${id}`, {}, token));
}

// POST /asignaciones: 201 si el equipo cumple la misión; repetir la misma asignación responde 409.
export async function crearAsignacion(token: string, datos: EntradaAsignacion): Promise<Asignacion> {
  return comoAsignacion(await pedirJSON("/asignaciones", { method: "POST", body: JSON.stringify(datos) }, token));
}

// PUT /asignaciones/{id}: reemplaza equipo y misión.
export async function reemplazarAsignacion(token: string, id: number, datos: EntradaAsignacion): Promise<Asignacion> {
  return comoAsignacion(
    await pedirJSON(`/asignaciones/${id}`, { method: "PUT", body: JSON.stringify(datos) }, token),
  );
}

// PATCH /asignaciones/{id}: cambia solo el campo enviado (por ejemplo, la misión).
export async function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Partial<EntradaAsignacion>,
): Promise<Asignacion> {
  return comoAsignacion(
    await pedirJSON(`/asignaciones/${id}`, { method: "PATCH", body: JSON.stringify(cambios) }, token),
  );
}

// DELETE /asignaciones/{id}: 204 sin cuerpo.
export async function eliminarAsignacion(token: string, id: number): Promise<void> {
  await pedirJSON(`/asignaciones/${id}`, { method: "DELETE" }, token);
}