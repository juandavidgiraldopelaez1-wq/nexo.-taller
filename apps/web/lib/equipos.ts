import { esObjeto, pedirJSON } from "./http";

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

function esEquipo(datos: unknown): datos is Equipo {
  return (
    esObjeto(datos) &&
    typeof datos.id === "number" &&
    typeof datos.nombre === "string" &&
    Array.isArray(datos.integrantes)
  );
}

// POST /equipos con el token de la sesión. La API responde 201 con el equipo creado
// (coste, potencia y roles los calcula el servidor).
export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  const respuesta = await pedirJSON("/equipos", { method: "POST", body: JSON.stringify(datos) }, token);
  if (!esEquipo(respuesta)) throw new Error("Respuesta inválida");
  return respuesta;
}