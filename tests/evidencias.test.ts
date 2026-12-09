import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { revisarEntrega, type Evidencia } from "@dominio/revisarEntrega";

// Paso 29: usa revisarEntrega sobre el docs/evidencias.md real para detectar huecos.
// Cada sección empieza con "## Paso N ·", y sus líneas son:
//   Archivo y símbolo: `ruta` · `símbolo` ...
//   Prueba o captura: texto
function leerEvidencias(markdown: string): Evidencia[] {
  return markdown
    .split(/^## /m)
    .slice(1)
    .flatMap(seccion => {
      const paso = Number(/^Paso (\d+)/.exec(seccion)?.[1]);
      if (!paso) return [];
      const archivo = /^Archivo y símbolo:(.*)$/m.exec(seccion)?.[1] ?? "";
      const [ruta = "", simbolo = ""] = [...archivo.matchAll(/`([^`]+)`/g)].map(m => m[1]);
      const prueba = /^Prueba o captura:(.*)$/m.exec(seccion)?.[1] ?? "";
      return [{ paso, ruta, simbolo, prueba }];
    });
}

const evidencias = leerEvidencias(readFileSync("docs/evidencias.md", "utf8"));

describe("docs/evidencias.md (paso 29)", () => {
  it("tiene una evidencia completa por cada paso del 1 al 29", () => {
    expect(revisarEntrega(evidencias)).toEqual({ lista: true, faltantes: [] });
  });

  it("cada ruta existe y contiene el símbolo indicado", () => {
    const problemas = evidencias
      .filter(e => !existsSync(e.ruta) || !readFileSync(e.ruta, "utf8").includes(e.simbolo))
      .map(e => `Paso ${e.paso}: ${e.ruta} · ${e.simbolo}`);
    expect(problemas).toEqual([]);
  });
});
