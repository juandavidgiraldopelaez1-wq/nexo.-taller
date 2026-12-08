import type { Heroe, Mision } from "./tipos";

// Estadísticas de una ficha: se recorren con map para no repetir el mismo marcado tres veces.
export const ESTADISTICAS = [
  { clave: "fuerza", etiqueta: "Fuerza" },
  { clave: "inteligencia", etiqueta: "Inteligencia" },
  { clave: "velocidad", etiqueta: "Velocidad" },
] as const;

// reduce suma coste y potencia; map + Set deja los roles sin repetir.
export function resumirEquipo(equipo: Heroe[]) {
  const coste = equipo.reduce((total, heroe) => total + heroe.coste, 0);
  const sumaPromedios = equipo.reduce(
    (total, heroe) => total + (heroe.fuerza + heroe.inteligencia + heroe.velocidad) / 3,
    0,
  );
  const potencia = Math.round(sumaPromedios);
  const roles = [...new Set(equipo.map(heroe => heroe.rol))];
  return { coste, potencia, roles };
}

// find devuelve el primer héroe con ese id, o undefined si no existe.
export function buscarHeroe(heroes: Heroe[], id: number): Heroe | undefined {
  return heroes.find(heroe => heroe.id === id);
}

// every y some revisan los requisitos de la misión; filter lista los roles que faltan.
export function evaluarMision(equipo: Heroe[], mision: Mision) {
  const resumen = resumirEquipo(equipo);
  return {
    ...resumen,
    dentroDelPresupuesto: resumen.coste <= mision.presupuesto,
    alcanzaObjetivo: resumen.potencia >= mision.objetivo,
    cubreRoles: mision.rolesRequeridos.every(rol => equipo.some(heroe => heroe.rol === rol)),
    rolesFaltantes: mision.rolesRequeridos.filter(rol => !resumen.roles.includes(rol)),
  };
}
