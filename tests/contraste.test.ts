import { describe, expect, it } from "vitest";
import { contraste, cumpleAA, luminancia } from "../packages/estilos/contraste";

// Paso 34: la paleta de NEXO protegida por pruebas. Si alguien cambia un token y rompe el AA, npm test falla.
// Valores de packages/estilos/primitivos.css (los semánticos apuntan a ellos).
const TOKENS = {
  fondo: "#0c181a", // --color-fondo (tinta-900)
  superficie: "#142426", // --color-superficie (pino-800)
  borde: "#304243", // --color-borde (pino-500)
  bordeFuerte: "#6d897a", // --color-borde-fuerte (salvia-400)
  texto: "#eef1e8", // --color-texto (niebla-50)
  textoSuave: "#c0d0c6", // --color-texto-suave (niebla-200)
  textoTenue: "#a4b5b3", // --color-texto-tenue (niebla-300)
  acento: "#c9ee85", // --color-acento (lima-300)
  acentoFormacion: "#dfc48a", // --color-acento en .tema-formacion (oro-300)
  sobreAcento: "#142320", // --color-sobre-acento (musgo-950)
};

describe("contraste WCAG (paso 34)", () => {
  it("negro sobre blanco da 21 en cualquier orden y la luminancia va de 0 a 1", () => {
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#FFFFFF")).toBeCloseTo(1, 9);
  });

  it("distingue texto normal y texto grande", () => {
    expect(contraste("#777777", "#ffffff")).toBe(4.48);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it("rechaza colores que no son #rrggbb", () => {
    for (const malo of ["c9ee85", "#c9ee8", "#ggeeff", "#fff"]) {
      expect(() => contraste(malo, "#000000")).toThrow(Error);
    }
  });

  it("texto, texto suave y texto tenue sobre la superficie cumplen AA", () => {
    expect(cumpleAA(TOKENS.texto, TOKENS.superficie)).toBe(true);
    expect(cumpleAA(TOKENS.textoSuave, TOKENS.superficie)).toBe(true);
    expect(cumpleAA(TOKENS.textoTenue, TOKENS.superficie)).toBe(true);
  });

  it("el acento sobre el fondo y el texto sobre el acento (lima y oro) cumplen AA", () => {
    expect(contraste(TOKENS.acento, TOKENS.fondo)).toBe(13.82);
    expect(cumpleAA(TOKENS.acento, TOKENS.fondo)).toBe(true);
    expect(cumpleAA(TOKENS.acentoFormacion, TOKENS.fondo)).toBe(true);
    expect(contraste(TOKENS.sobreAcento, TOKENS.acento)).toBe(12.43);
    expect(cumpleAA(TOKENS.sobreAcento, TOKENS.acento)).toBe(true);
    expect(cumpleAA(TOKENS.sobreAcento, TOKENS.acentoFormacion)).toBe(true);
  });

  it("el borde normal no alcanza 3:1, por eso los campos usan --color-borde-fuerte", () => {
    expect(contraste(TOKENS.borde, TOKENS.fondo)).toBe(1.71);
    expect(contraste(TOKENS.borde, TOKENS.fondo)).toBeLessThan(3);
    expect(contraste(TOKENS.bordeFuerte, TOKENS.fondo)).toBeGreaterThanOrEqual(3);
  });
});
