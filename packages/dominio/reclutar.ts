import type { Heroe } from "./tipos";

export const MAXIMO_INTEGRANTES = 4;

// Devuelve un equipo NUEVO con spread; el original no se toca.
// Si el héroe ya está o el equipo tiene 4, devuelve el mismo equipo.
export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  const yaEsta = equipo.some(integrante => integrante.id === heroe.id);
  if (yaEsta || equipo.length >= MAXIMO_INTEGRANTES) return equipo;
  return [...equipo, heroe];
}

// filter también crea un array nuevo, así que retirar tampoco muta.
export function retirar(equipo: Heroe[], id: number): Heroe[] {
  return equipo.filter(integrante => integrante.id !== id);
}

// Rest: recibe cualquier cantidad de costes y los junta en un array.
export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((total, coste) => total + coste, 0);
}
