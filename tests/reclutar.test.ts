import { describe, expect, it } from "vitest";
import { reclutar, retirar, sumarCreditos } from "@dominio/reclutar";
import type { Heroe } from "@dominio/tipos";

const heroe = (id: number): Heroe => ({
  id,
  nombre: `Héroe ${id}`,
  rol: "Control",
  coste: 10,
  fuerza: 50,
  inteligencia: 50,
  velocidad: 50,
});

describe("reclutar (spread)", () => {
  it("añade un héroe y devuelve un array nuevo", () => {
    const equipo = [heroe(1)];
    const nuevo = reclutar(equipo, heroe(2));
    expect(nuevo.map(h => h.id)).toEqual([1, 2]);
    expect(nuevo).not.toBe(equipo);
  });

  it("detecta una mutación accidental: el equipo congelado no cambia", () => {
    const equipo = Object.freeze([heroe(1)]) as Heroe[];
    // Si reclutar usara push, Object.freeze haría que esto lance un TypeError.
    expect(() => reclutar(equipo, heroe(2))).not.toThrow();
    expect(equipo).toHaveLength(1);
  });

  it("no admite duplicados ni un quinto integrante", () => {
    const cuatro = [heroe(1), heroe(2), heroe(3), heroe(4)];
    expect(reclutar([heroe(1)], heroe(1))).toHaveLength(1);
    expect(reclutar(cuatro, heroe(5))).toHaveLength(4);
  });

  it("retirar tampoco muta", () => {
    const equipo = Object.freeze([heroe(1), heroe(2)]) as Heroe[];
    expect(retirar(equipo, 1).map(h => h.id)).toEqual([2]);
    expect(equipo).toHaveLength(2);
  });
});

describe("sumarCreditos (rest)", () => {
  it("suma cualquier cantidad de costes", () => {
    expect(sumarCreditos(20, 30, 40)).toBe(90);
    expect(sumarCreditos()).toBe(0);
  });
});
