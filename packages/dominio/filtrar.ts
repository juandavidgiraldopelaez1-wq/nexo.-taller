import type { Heroe } from "./tipos";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const buscado = texto.trim().toLocaleLowerCase();
  return heroes.filter(heroe => heroe.nombre.toLocaleLowerCase().includes(buscado));
};
