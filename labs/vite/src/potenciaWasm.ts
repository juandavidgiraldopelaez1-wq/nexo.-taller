import type { Heroe } from "@dominio/tipos";

export type Media = (fuerza: number, inteligencia: number, velocidad: number) => number;
export type Calculadora = { media: Media; origen: "wasm" | "js"; error?: string };

// Respaldo en JavaScript: misma fórmula que potencia.wat, por si el binario no carga.
export const mediaJS: Media = (fuerza, inteligencia, velocidad) => (fuerza + inteligencia + velocidad) / 3;

// Carga potencia.wasm desde public/ con instantiateStreaming (compila mientras descarga).
// Si falla la red, el archivo no existe o el módulo no exporta "media", usa el respaldo JS y guarda el motivo.
export async function cargarMediaWasm(url = "/potencia.wasm"): Promise<Calculadora> {
  try {
    const { instance } = await WebAssembly.instantiateStreaming(fetch(url));
    const media = instance.exports.media;
    if (typeof media !== "function") throw new Error("El módulo no exporta media");
    return {
      media: (fuerza, inteligencia, velocidad) => Number(media(fuerza, inteligencia, velocidad)),
      origen: "wasm",
    };
  } catch (error) {
    return { media: mediaJS, origen: "js", error: error instanceof Error ? error.message : String(error) };
  }
}

// Potencia del equipo: suma las medias de cada héroe y redondea UNA vez, al final.
export function calcularPotencia(equipo: Heroe[], media: Media): number {
  return Math.round(equipo.reduce((total, h) => total + media(h.fuerza, h.inteligencia, h.velocidad), 0));
}
