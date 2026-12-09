import { describe, expect, it } from "vitest";
import { revisarEntrega, type Evidencia } from "@dominio/revisarEntrega";

// Pruebas del paso 29: los mismos casos que pide la plataforma.
const base: Evidencia[] = Array.from({ length: 29 }, (_, i) => ({
  paso: i + 1,
  ruta: "src/paso" + (i + 1) + ".ts",
  simbolo: "funcion",
  prueba: "npm test",
}));

describe("revisarEntrega (paso 29)", () => {
  it("29 evidencias completas producen lista true", () => {
    expect(revisarEntrega(base)).toEqual({ lista: true, faltantes: [] });
  });

  it("detecta pasos ausentes y los devuelve ordenados", () => {
    const sinAlgunos = base.filter(e => ![19, 12].includes(e.paso)).reverse();
    expect(revisarEntrega(sinAlgunos)).toEqual({ lista: false, faltantes: [12, 19] });
  });

  it("un paso duplicado queda pendiente", () => {
    expect(revisarEntrega([...base, base[11]])).toEqual({ lista: false, faltantes: [12] });
  });

  it("un campo vacío o con solo espacios deja el paso pendiente", () => {
    const conHuecos = base.map(e =>
      e.paso === 29
        ? { ...e, prueba: "  " }
        : e.paso === 3
          ? { ...e, ruta: "" }
          : e.paso === 7
            ? { ...e, simbolo: "\t" }
            : e,
    );
    expect(revisarEntrega(conHuecos)).toEqual({ lista: false, faltantes: [3, 7, 29] });
  });

  it("ignora números fuera de 1–29 y una lista vacía deja todo pendiente", () => {
    const extra = { paso: 30, ruta: "x.ts", simbolo: "x", prueba: "x" };
    expect(revisarEntrega([...base, extra, { ...extra, paso: 0 }, { ...extra, paso: 2.5 }])).toEqual({
      lista: true,
      faltantes: [],
    });
    expect(revisarEntrega([])).toEqual({ lista: false, faltantes: Array.from({ length: 29 }, (_, i) => i + 1) });
  });

  it("no modifica la entrada", () => {
    const copia = Object.freeze(base.map(e => Object.freeze({ ...e })));
    expect(() => revisarEntrega(copia as Evidencia[])).not.toThrow();
  });
});
