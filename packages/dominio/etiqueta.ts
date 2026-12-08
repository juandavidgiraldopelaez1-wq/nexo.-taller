// Destructuring + nullish coalescing (??).
// ?? solo reemplaza null o undefined: un presupuesto 0 o un nombre "" se conservan.
// Con || se perderían, porque 0 y "" también cuentan como "falsos".
export function etiquetaMision(mision?: { nombre?: string | null; presupuesto?: number | null }) {
  const { nombre, presupuesto } = mision ?? {};
  return {
    nombre: nombre ?? "Sin misión",
    presupuesto: presupuesto ?? 100,
  };
}
