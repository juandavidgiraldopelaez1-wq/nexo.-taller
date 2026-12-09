// Limpia una lista de IDs que viene de fuera (por ejemplo, un equipo guardado que se carga en la formación):
// - si no es un array, devuelve [];
// - conserva solo números enteros positivos (no convierte "2" ni true: cambiar el tipo cambiaría el contrato);
// - elimina duplicados conservando el orden (un Set recuerda el orden de inserción);
// - no modifica la entrada: construye un array nuevo.
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<number>();
  for (const id of valor) {
    if (typeof id === "number" && Number.isInteger(id) && id > 0) vistos.add(id);
  }
  return [...vistos];
}
