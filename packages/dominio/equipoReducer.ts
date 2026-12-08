export type Accion = { tipo: "añadir"; id: number } | { tipo: "retirar"; id: number } | { tipo: "vaciar" };

const MAXIMO_INTEGRANTES = 4;

// Reducer puro: recibe el estado actual y una acción, y devuelve el estado NUEVO.
// Nunca modifica el array recibido (no usa push ni splice).
export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (estado.includes(accion.id) || estado.length >= MAXIMO_INTEGRANTES) return estado;
      return [...estado, accion.id];
    case "retirar":
      return estado.filter(id => id !== accion.id);
    case "vaciar":
      return [];
    default:
      return estado;
  }
}
