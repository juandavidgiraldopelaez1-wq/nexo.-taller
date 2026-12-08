import { describe, expect, it } from "vitest";
import { filtrarHeroes } from "@dominio/filtrar";
import { evaluarMision, resumirEquipo } from "@dominio/resumir";
import { etiquetaMision } from "@dominio/etiqueta";
import { leerFiltros, serializarFiltros } from "@dominio/filtros";
import type { Heroe, Mision } from "@dominio/tipos";

const heroes: Heroe[] = [
  { id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 20, fuerza: 60, inteligencia: 61, velocidad: 61 },
  { id: 2, nombre: "Bruma", rol: "Vanguardia", coste: 30, fuerza: 70, inteligencia: 70, velocidad: 70 },
  { id: 3, nombre: "Órbita", rol: "Control", coste: 40, fuerza: 80, inteligencia: 80, velocidad: 80 },
];

describe("filtrarHeroes", () => {
  it("ignora mayúsculas y espacios", () => {
    expect(filtrarHeroes(heroes, " BRUMA ").map(h => h.id)).toEqual([2]);
  });
});

describe("resumirEquipo y evaluarMision", () => {
  it("redondea la potencia solo al final", () => {
    expect(resumirEquipo(heroes)).toEqual({ coste: 90, potencia: 211, roles: ["Vanguardia", "Control"] });
    expect(resumirEquipo([heroes[0], heroes[0]]).potencia).toBe(121);
  });

  it("indica los roles que faltan", () => {
    const mision: Mision = {
      id: 1,
      nombre: "Apagón",
      presupuesto: 100,
      objetivo: 180,
      rolesRequeridos: ["Vanguardia", "Control"],
    };
    expect(evaluarMision([heroes[0]], mision).rolesFaltantes).toEqual(["Control"]);
    expect(evaluarMision(heroes, mision).cubreRoles).toBe(true);
  });
});

describe("etiquetaMision", () => {
  it("conserva 0 y texto vacío", () => {
    expect(etiquetaMision()).toEqual({ nombre: "Sin misión", presupuesto: 100 });
    expect(etiquetaMision({ nombre: "", presupuesto: 0 })).toEqual({ nombre: "", presupuesto: 0 });
  });
});

describe("filtros en la URL", () => {
  it("codifica y valida", () => {
    expect(leerFiltros(serializarFiltros("Raíz & Bruma", "Control"))).toEqual({
      nombre: "Raíz & Bruma",
      rol: "Control",
    });
    expect(leerFiltros("rol=Hacker").rol).toBe("");
  });
});
