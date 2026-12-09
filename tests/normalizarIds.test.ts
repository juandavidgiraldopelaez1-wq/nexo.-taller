import { describe, expect, it } from "vitest";
import { normalizarIds } from "@dominio/normalizarIds";

// Pruebas del paso 26, incluida la comparación con la propuesta de la IA.
const propuestaIA = (valor: unknown[]) => valor.map(Number).filter(Boolean);
const entrada = Object.freeze([2, "2", 0, -3, 1.5, true, NaN, 2, 9]);

describe("normalizarIds (paso 26)", () => {
  it("conserva solo enteros positivos, sin duplicados y en orden", () => {
    expect(normalizarIds(entrada)).toEqual([2, 9]);
    expect(normalizarIds([7, 3, 7, 4])).toEqual([7, 3, 7, 4]);
  });

  it("devuelve [] si la entrada no es un array", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds({})).toEqual([]);
    expect(normalizarIds("2,9")).toEqual([]);
  });

  it("no modifica la entrada (el array congelado no lanza error y queda igual)", () => {
    const lista = [3, 3, 1];
    normalizarIds(lista);
    expect(lista).toEqual([3, 3, 1]);
  });

  it("la propuesta de la IA incumple el contrato", () => {
    // Convierte "2" y true, deja -3 y 1.5, conserva duplicados.
    expect(propuestaIA([...entrada])).toEqual([2, 2, -3, 1.5, 1, 2, 9]);
    // Y con algo que no es array, falla en vez de devolver [].
    expect(() => propuestaIA(null as unknown as unknown[])).toThrow();
  });
});
