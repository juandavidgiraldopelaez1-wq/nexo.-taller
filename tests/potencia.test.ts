import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Heroe } from "@dominio/tipos";
import { calcularPotencia, cargarMediaWasm, mediaJS } from "../labs/vite/src/potenciaWasm";

// Pruebas del paso 24: el binario compilado con wat2wasm, el cálculo de potencia y el respaldo en JavaScript.
const binario = readFileSync(new URL("../labs/vite/public/potencia.wasm", import.meta.url));
const respuestaWasm = () => new Response(binario, { headers: { "Content-Type": "application/wasm" } });
const heroe = (fuerza: number, inteligencia: number, velocidad: number): Heroe =>
  ({ id: 1, nombre: "Prueba", rol: "Control", coste: 10, fuerza, inteligencia, velocidad }) as Heroe;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("potencia con WebAssembly (paso 24)", () => {
  it("potencia.wasm exporta media y no redondea", async () => {
    const { instance } = await WebAssembly.instantiate(binario);
    const media = instance.exports.media as (a: number, b: number, c: number) => number;
    for (const [a, b, c] of [
      [60, 61, 61],
      [0, 0, 0],
      [10.5, 20.25, 30.75],
      [90, 30, 60],
    ]) {
      expect(media(a, b, c)).toBeCloseTo((a + b + c) / 3, 9);
    }
  });

  it("calcularPotencia redondea después de sumar las medias, no cada una", () => {
    const equipo = [heroe(10, 10, 11.2), heroe(10, 10, 11.2), heroe(10, 10, 11.2)]; // medias 10.4
    expect(calcularPotencia(equipo, mediaJS)).toBe(31); // redondear cada media daría 30
  });

  it("cargarMediaWasm usa WebAssembly cuando el binario carga", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuestaWasm()),
    );
    const calculadora = await cargarMediaWasm();
    expect(calculadora.origen).toBe("wasm");
    expect(calculadora.media(60, 61, 61)).toBeCloseTo(60.6667, 4);
  });

  it("si la carga falla (404 o red) usa el respaldo JavaScript y guarda el motivo", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("No encontrado", { status: 404 })),
    );
    const sin404 = await cargarMediaWasm();
    expect(sin404.origen).toBe("js");
    expect(sin404.error).toBeTruthy();
    expect(sin404.media(60, 61, 61)).toBeCloseTo(60.6667, 4);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const sinRed = await cargarMediaWasm();
    expect(sinRed.origen).toBe("js");
    expect(sinRed.error).toContain("Failed to fetch");
  });
});
