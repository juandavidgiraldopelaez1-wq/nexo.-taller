import { esObjeto } from "./http";

// Tipo completo de un equipo tal como lo devuelve la API (coste, potencia y roles los calcula el servidor).
export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

// Resultado discriminado: con ok === true TypeScript sabe que existe "equipo"; con ok === false, "error".
export type ResultadoEquipo = { ok: true; equipo: Equipo } | { ok: false; error: string };

const esEnteroPositivo = (valor: unknown): valor is number =>
  typeof valor === "number" && Number.isInteger(valor) && valor > 0;

const esNumeroNoNegativo = (valor: unknown): valor is number =>
  typeof valor === "number" && Number.isFinite(valor) && valor >= 0;

// Type guard: revisa en tiempo de ejecución cada campo del JSON. Si devuelve true,
// TypeScript trata "valor" como Equipo sin necesidad de convertirlo con "as".
export function esEquipo(valor: unknown): valor is Equipo {
  return (
    esObjeto(valor) &&
    esEnteroPositivo(valor.id) &&
    esEnteroPositivo(valor.usuarioId) &&
    typeof valor.nombre === "string" &&
    Array.isArray(valor.integrantes) &&
    valor.integrantes.every(esEnteroPositivo) &&
    esNumeroNoNegativo(valor.coste) &&
    esNumeroNoNegativo(valor.potencia) &&
    Array.isArray(valor.roles) &&
    valor.roles.every(rol => typeof rol === "string")
  );
}

// Interpreta la respuesta de la API antes de usarla: conserva el equipo válido o informa el error de formato.
export function interpretarEquipo(valor: unknown): ResultadoEquipo {
  if (esEquipo(valor)) return { ok: true, equipo: valor };
  return { ok: false, error: "Respuesta inválida" };
}