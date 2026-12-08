export const ROLES = ["Vanguardia", "Control", "Soporte"] as const;
const MAXIMO_NOMBRE = 40;

// URLSearchParams codifica espacios, ñ, tildes y & por nosotros.
// Si se concatenara texto a mano ("nombre=" + nombre), un & partiría la consulta en dos.
export function serializarFiltros(nombre: string, rol: string): string {
  const params = new URLSearchParams();
  params.set("nombre", nombre);
  params.set("rol", rol);
  return params.toString();
}

// Lectura inversa, con validación: lo que llega por la URL lo puede escribir cualquiera.
// Límites: el nombre se corta a 40 caracteres y un rol desconocido se ignora.
export function leerFiltros(consulta: string): { nombre: string; rol: string } {
  const params = new URLSearchParams(consulta);
  const nombre = (params.get("nombre") ?? "").slice(0, MAXIMO_NOMBRE);
  const rol = params.get("rol") ?? "";
  const rolValido = (ROLES as readonly string[]).includes(rol);
  return { nombre, rol: rolValido ? rol : "" };
}

// Cambia solo nombre y rol en la consulta actual y conserva los demás parámetros (por ejemplo ?fixture).
// Si los dos filtros están vacíos, los quita de la URL.
export function actualizarConsulta(consultaActual: string, nombre: string, rol: string): string {
  const params = new URLSearchParams(consultaActual);
  params.delete("nombre");
  params.delete("rol");
  if (nombre || rol) {
    new URLSearchParams(serializarFiltros(nombre, rol)).forEach((valor, clave) => params.set(clave, valor));
  }
  return params.toString();
}
