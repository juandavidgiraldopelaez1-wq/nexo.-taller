import { API_NEXO } from "./config";
import { ErrorApi, ErrorFormato, esObjeto } from "./http";

export type HeroeMision = { id: number; nombre: string; rol: string };
export type MisionDetalle = { nombre: string; lugar: { nombre: string }; heroes: HeroeMision[] };
export type AsignacionGraphql = { id: number; equipoId: number; misionId: number };

// Se piden solo los campos que la pantalla usa: GraphQL devuelve exactamente lo que se pide.
const CONSULTA_MISION = `query Mision($id: Int!) {
  mision(id: $id) {
    nombre
    lugar { nombre }
    heroes { id nombre rol }
  }
}`;

const MUTACION_ASIGNAR = `mutation Asignar($input: AsignarInput!) {
  asignarEquipo(input: $input) {
    id
    equipoId
    misionId
  }
}`;

// POST /graphql con { query, variables }. Una respuesta HTTP 200 puede traer "errors":
// en ese caso se rechaza con el mensaje de GraphQL y el status de extensions (401, 403, 404, 409…).
// Un HTTP fallido sin "errors" se rechaza con su status, y un fallo de red lo lanza fetch.
async function pedirGraphql(
  query: string,
  variables: Record<string, unknown>,
  token?: string,
): Promise<Record<string, unknown>> {
  const cabeceras = new Headers({ "Content-Type": "application/json" });
  if (token) cabeceras.set("Authorization", `Bearer ${token}`);

  const respuesta = await fetch(`${API_NEXO}/graphql`, {
    method: "POST",
    headers: cabeceras,
    body: JSON.stringify({ query, variables }),
  });

  let cuerpo: unknown = null;
  try {
    cuerpo = await respuesta.json();
  } catch {
    // Sin JSON: se decide abajo con el status HTTP.
  }

  const errores = esObjeto(cuerpo) && Array.isArray(cuerpo.errors) ? cuerpo.errors : [];
  if (errores.length > 0) {
    const primero: unknown = errores[0];
    const mensaje = esObjeto(primero) && typeof primero.message === "string" ? primero.message : "Error de GraphQL";
    const estado =
      esObjeto(primero) && esObjeto(primero.extensions) && typeof primero.extensions.status === "number"
        ? primero.extensions.status
        : respuesta.status;
    throw new ErrorApi(estado, mensaje);
  }
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, `Error ${respuesta.status}`);
  if (!esObjeto(cuerpo) || !esObjeto(cuerpo.data)) throw new ErrorFormato();
  return cuerpo.data;
}

function esHeroeMision(valor: unknown): valor is HeroeMision {
  return (
    esObjeto(valor) && typeof valor.id === "number" && typeof valor.nombre === "string" && typeof valor.rol === "string"
  );
}

function esMisionDetalle(valor: unknown): valor is MisionDetalle {
  return (
    esObjeto(valor) &&
    typeof valor.nombre === "string" &&
    esObjeto(valor.lugar) &&
    typeof valor.lugar.nombre === "string" &&
    Array.isArray(valor.heroes) &&
    valor.heroes.every(esHeroeMision)
  );
}

function esAsignacionGraphql(valor: unknown): valor is AsignacionGraphql {
  return (
    esObjeto(valor) &&
    typeof valor.id === "number" &&
    typeof valor.equipoId === "number" &&
    typeof valor.misionId === "number"
  );
}

// Consulta: nombre, lugar y héroes del catálogo con los roles que pide la misión
// (son candidatos, no héroes asignados). Sin token solo responde las misiones comunes;
// con el token también las que publicó la cuenta (si no, una misión propia daría 404).
export async function consultarMision(id: number, token?: string): Promise<MisionDetalle> {
  const datos = await pedirGraphql(CONSULTA_MISION, { id }, token);
  if (!esMisionDetalle(datos.mision)) throw new ErrorFormato();
  return datos.mision;
}

// Mutación privada: asigna un equipo propio a una misión. Usa el mismo token de REST.
export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number },
): Promise<AsignacionGraphql> {
  const datos = await pedirGraphql(MUTACION_ASIGNAR, { input }, token);
  if (!esAsignacionGraphql(datos.asignarEquipo)) throw new ErrorFormato();
  return datos.asignarEquipo;
}
