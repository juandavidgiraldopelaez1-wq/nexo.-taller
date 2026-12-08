import { describe, expect, it } from "vitest";
import { equipoReducer, type Accion } from "@dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

// probarReducer recibe acciones con "tipo: string"; este adaptador las pasa al reducer real.
type AccionLibre = { tipo: string; id?: number };
const real = (estado: number[], accion: AccionLibre) => equipoReducer(estado, accion as Accion);

describe("equipoReducer (reglas del equipo)", () => {
  const base = Object.freeze([1, 2]) as number[];

  it("añade un ID nuevo sin mutar el estado", () => {
    expect(equipoReducer(base, { tipo: "añadir", id: 3 })).toEqual([1, 2, 3]);
    expect(base).toEqual([1, 2]);
  });

  it("rechaza duplicados y un quinto integrante", () => {
    expect(equipoReducer(base, { tipo: "añadir", id: 2 })).toEqual([1, 2]);
    expect(equipoReducer([1, 2, 3, 4], { tipo: "añadir", id: 5 })).toEqual([1, 2, 3, 4]);
  });

  it("retira y vacía", () => {
    expect(equipoReducer(base, { tipo: "retirar", id: 1 })).toEqual([2]);
    expect(equipoReducer(base, { tipo: "vaciar" })).toEqual([]);
  });

  it("cumple el contrato completo", () => {
    expect(probarReducer(real)).toBe(true);
  });
});

describe("probarReducer distingue reducers con errores", () => {
  it("detecta duplicados", () => {
    const conDuplicados = (e: number[], a: AccionLibre) => (a.tipo === "añadir" ? [...e, a.id!] : real(e, a));
    expect(probarReducer(conDuplicados)).toBe(false);
  });

  it("detecta una mutación con push", () => {
    const mutante = (e: number[], a: AccionLibre) => {
      if (a.tipo === "añadir" && !e.includes(a.id!) && e.length < 4) {
        e.push(a.id!);
        return e;
      }
      return real(e, a);
    };
    expect(probarReducer(mutante)).toBe(false);
  });

  it("detecta retirar y vaciar defectuosos", () => {
    expect(probarReducer((e, a) => (a.tipo === "retirar" ? e : real(e, a)))).toBe(false);
    expect(probarReducer((e, a) => (a.tipo === "vaciar" ? e : real(e, a)))).toBe(false);
  });
});
