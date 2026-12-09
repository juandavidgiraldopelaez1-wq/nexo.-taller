import type { Mision } from "./tipos";

export type ErrorMision = "NOMBRE" | "PRESUPUESTO" | "OBJETIVO" | "ROLES";
type DatosMision = Pick<Mision, "nombre" | "presupuesto" | "objetivo" | "rolesRequeridos">;

const ROLES_VALIDOS = ["Vanguardia", "Control", "Soporte"];

// Revisa una misión antes de publicarla. Devuelve los errores en orden fijo; [] si todo cumple.
export function validarMision(mision: DatosMision): ErrorMision[] {
  const errores: ErrorMision[] = [];

  if (mision.nombre.trim() === "") errores.push("NOMBRE");

  const presupuesto = mision.presupuesto;
  if (!Number.isInteger(presupuesto) || presupuesto < 1 || presupuesto > 1000) errores.push("PRESUPUESTO");

  const objetivo = mision.objetivo;
  if (!Number.isInteger(objetivo) || objetivo < 1 || objetivo > 400) errores.push("OBJETIVO");

  const roles = mision.rolesRequeridos;
  const rolesValidos = roles.every(rol => ROLES_VALIDOS.includes(rol));
  const sinDuplicados = new Set(roles).size === roles.length;
  if (!rolesValidos || !sinDuplicados) errores.push("ROLES");

  return errores;
}

antes de hacer esObjeto, seguro que sí funciona correctamente para que el ejercicio quede bien hecho? no solo lo que pegue en la pagina si no también mi proyecto