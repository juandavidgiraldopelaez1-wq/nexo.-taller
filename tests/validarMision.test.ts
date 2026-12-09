import { describe, expect, it } from "vitest";
import { validarMision } from "@dominio/validarMision";

const valida = { nombre: "Apagón", presupuesto: 100, objetivo: 180, rolesRequeridos: ["Vanguardia"] };

describe("validarMision", () => {
  it("acepta los límites mínimos y máximos", () => {
    expect(validarMision({ ...valida, presupuesto: 1, objetivo: 1 })).toEqual([]);
    expect(validarMision({ ...valida, presupuesto: 1000, objetivo: 400 })).toEqual([]);
  });

  it("detecta todos los errores y conserva su orden", () => {
    expect(validarMision({ nombre: "  ", presupuesto: 0, objetivo: 401, rolesRequeridos: ["Otro"] })).toEqual([
      "NOMBRE",
      "PRESUPUESTO",
      "OBJETIVO",
      "ROLES",
    ]);
  });

  it("rechaza decimales, NaN y valores fuera de rango", () => {
    expect(validarMision({ ...valida, presupuesto: 10.5 })).toEqual(["PRESUPUESTO"]);
    expect(validarMision({ ...valida, objetivo: Number.NaN })).toEqual(["OBJETIVO"]);
    expect(validarMision({ ...valida, presupuesto: 1001, objetivo: 0 })).toEqual(["PRESUPUESTO", "OBJETIVO"]);
  });

  it("rechaza roles desconocidos o duplicados; acepta roles vacíos", () => {
    expect(validarMision({ ...valida, rolesRequeridos: ["Control", "Control"] })).toEqual(["ROLES"]);
    expect(validarMision({ ...valida, rolesRequeridos: ["Mago"] })).toEqual(["ROLES"]);
    expect(validarMision({ ...valida, rolesRequeridos: [] })).toEqual([]);
  });

  it("no modifica la misión", () => {
    const mision = Object.freeze({ ...valida, rolesRequeridos: Object.freeze(["Soporte"]) as string[] });
    expect(() => validarMision(mision)).not.toThrow();
  });
});