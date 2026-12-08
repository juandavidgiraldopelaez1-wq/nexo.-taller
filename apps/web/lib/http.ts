import { API_NEXO } from "./config";

// Error de la API con su código HTTP (400, 401, 404, 409…) y el mensaje que envía el servidor.
export class ErrorApi extends Error {
  status: number;
  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = "ErrorApi";
    this.status = status;
  }
}

// Petición común para todos los servicios: arma la URL con la base de la API, agrega el token
// y el Content-Type cuando hace falta, y convierte las respuestas fallidas en ErrorApi.
// Un fallo de red (sin respuesta) lo lanza fetch y se propaga tal cual, sin status.
// Una respuesta 204 (No Content) no tiene cuerpo: devuelve undefined sin leer JSON.
export async function pedirJSON(ruta: string, opciones: RequestInit = {}, token?: string): Promise<unknown> {
  const cabeceras = new Headers(opciones.headers);
  if (token) cabeceras.set("Authorization", `Bearer ${token}`);
  if (opciones.body !== undefined) cabeceras.set("Content-Type", "application/json");

  const respuesta = await fetch(`${API_NEXO}${ruta}`, { ...opciones, headers: cabeceras });
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`;
    try {
      const cuerpo = (await respuesta.json()) as { error?: { mensaje?: string } };
      if (cuerpo.error?.mensaje) mensaje = cuerpo.error.mensaje;
    } catch {
      // La respuesta de error no traía JSON: se conserva "Error <status>".
    }
    throw new ErrorApi(respuesta.status, mensaje);
  }
  if (respuesta.status === 204) return undefined;
  return respuesta.json();
}

export function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

// Validación mínima de un recurso de la API (equipo o asignación): un objeto con id numérico.
// La validación completa de cada campo del equipo llega en el paso 21 (interpretarEquipo).
export function esRecurso(valor: unknown): valor is { id: number } {
  return esObjeto(valor) && typeof valor.id === "number";
}

export function esListaDeRecursos(valor: unknown): valor is { id: number }[] {
  return Array.isArray(valor) && valor.every(esRecurso);
}