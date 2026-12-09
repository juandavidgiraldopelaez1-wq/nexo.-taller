// Revisa la estructura del índice de evidencias (docs/evidencias.md):
// - solo cuentan los pasos del 1 al 29 (los demás números se ignoran);
// - un paso está completo si tiene EXACTAMENTE una evidencia con ruta, símbolo y prueba no vacíos (tras trim);
// - un paso repetido queda pendiente, porque no se sabe cuál de las dos evidencias vale;
// - faltantes sale ordenado de menor a mayor y lista es true solo si no falta ninguno.
// Ojo: una ruta escrita no demuestra que el archivo exista ni que la prueba pase; eso lo revisa tests/evidencias.test.ts.
export type Evidencia = { paso: number; ruta: string; simbolo: string; prueba: string };

export const TOTAL_PASOS = 29;

const tieneTexto = (valor: unknown) => typeof valor === "string" && valor.trim() !== "";

export function revisarEntrega(evidencias: Evidencia[]): { lista: boolean; faltantes: number[] } {
  const porPaso = new Map<number, Evidencia[]>();
  for (const evidencia of evidencias) {
    const { paso } = evidencia;
    if (!Number.isInteger(paso) || paso < 1 || paso > TOTAL_PASOS) continue;
    porPaso.set(paso, [...(porPaso.get(paso) ?? []), evidencia]);
  }

  const pasos = Array.from({ length: TOTAL_PASOS }, (_, i) => i + 1);
  const faltantes = pasos.filter(paso => {
    const delPaso = porPaso.get(paso) ?? [];
    if (delPaso.length !== 1) return true; // ausente o duplicado
    const [{ ruta, simbolo, prueba }] = delPaso;
    return ![ruta, simbolo, prueba].every(tieneTexto);
  });

  return { lista: faltantes.length === 0, faltantes };
}
