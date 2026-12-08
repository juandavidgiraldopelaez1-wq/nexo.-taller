import Link from "next/link";

// Ruta del expediente de un héroe. Rechaza IDs que no sean enteros positivos (0, -1, 1.5, NaN).
export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`ID de héroe inválido: ${id}`);
  }
  return `/heroes/${id}`;
}

// Enlace al expediente. Link de Next.js navega sin recargar la página y precarga la ruta.
export function EnlaceHeroe({ heroe }: { heroe: { id: number; nombre: string } }) {
  return <Link href={rutaHeroe(heroe.id)}>{heroe.nombre}</Link>;
}