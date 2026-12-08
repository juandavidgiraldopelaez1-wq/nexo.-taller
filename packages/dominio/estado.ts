import { z } from "zod";
import type { Heroe, Mision } from "./tipos";

// Un solo estado para la carga: TypeScript obliga a revisar "estado" antes de leer datos o error.
export type EstadoCarga<T> =
  { estado: "cargando" } | { estado: "error"; mensaje: string } | { estado: "listo"; datos: T };

export function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

// Esquema de un héroe: lo que debe traer la API para poder mostrarlo.
export const esquemaHeroe = z.object({
  id: z.number().int().positive(),
  nombre: z.string().min(1),
  rol: z.string().min(1),
  coste: z.number().nonnegative(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  poder: z.string().optional(),
  arte: z
    .object({
      retrato: z.string(),
      cuerpoCompleto: z.string().optional(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    })
    .optional(),
});

export const esquemaCatalogo = z.object({
  heroes: z.array(esquemaHeroe),
});

// Valida el JSON recibido. Si algo no cumple el esquema, lanza un Error con la causa.
export function validarCatalogo(datos: unknown): Heroe[] {
  if (!esObjeto(datos)) throw new Error("Catálogo inválido: la respuesta no es un objeto");
  const resultado = esquemaCatalogo.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    throw new Error(`Catálogo inválido: ${problema.path.join(".")} → ${problema.message}`);
  }
  return resultado.data.heroes;
}

// Esquema de una misión: presupuesto, objetivo de potencia y roles que pide.
export const esquemaMision = z.object({
  id: z.number().int().positive(),
  nombre: z.string().min(1),
  presupuesto: z.number().nonnegative(),
  objetivo: z.number().nonnegative(),
  rolesRequeridos: z.array(z.string()),
  lugarId: z.number().int().positive().optional(),
  riesgo: z.string().optional(),
  descripcion: z.string().optional(),
});

export const esquemaMisiones = z.object({
  misiones: z.array(esquemaMision),
});

// Igual que validarCatalogo, pero para la lista de misiones del mismo JSON.
export function validarMisiones(datos: unknown): Mision[] {
  const resultado = esquemaMisiones.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    throw new Error(`Misiones inválidas: ${problema.path.join(".")} → ${problema.message}`);
  }
  return resultado.data.misiones;
}
