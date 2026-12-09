import { esquemaMision } from "@dominio/estado";
import type { Mision } from "@dominio/tipos";
import { ErrorFormato, esObjeto, pedirJSON } from "./http";

export const ROLES_MISION = ["Vanguardia", "Control", "Soporte"] as const;

export type Lugar = { id: number; nombre: string };
export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

// POST /misiones con el token. Solo una cuenta coordinadora puede publicar: un operador recibe 403.
// La respuesta 201 trae la misión creada con su ID; se valida con el mismo esquema del catálogo.
export async function publicarMision(token: string, datos: EntradaMision): Promise<Mision> {
  const respuesta = await pedirJSON("/misiones", { method: "POST", body: JSON.stringify(datos) }, token);
  const resultado = esquemaMision.safeParse(respuesta);
  if (!resultado.success) throw new ErrorFormato();
  return resultado.data;
}

// Lugares del catálogo (GET /catalogo → lugares) para el selector del formulario.
export function leerLugares(catalogo: unknown): Lugar[] {
  if (!esObjeto(catalogo) || !Array.isArray(catalogo.lugares)) return [];
  return catalogo.lugares.filter(
    (lugar): lugar is Lugar => esObjeto(lugar) && typeof lugar.id === "number" && typeof lugar.nombre === "string",
  );
}