import Link from "next/link";
import { notFound } from "next/navigation";
import type { Heroe } from "@dominio/tipos";
import { API_NEXO } from "../../../lib/config";
import { Pendiente } from "../../../components/Pendiente";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const numero = Number(id);

  // /heroes/abc, /heroes/0 o /heroes/1.5 no son IDs válidos: página de no encontrado.
  if (!Number.isInteger(numero) || numero <= 0) notFound();

  const respuesta = await fetch(`${API_NEXO}/heroes/${numero}`, { cache: "no-store" });
  if (respuesta.status === 404) notFound(); // la API no tiene ese héroe
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al cargar el héroe ${numero}`); // lo muestra error.tsx
  const heroe = (await respuesta.json()) as Heroe;

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">{heroe.rol}</p>
      <h1>{heroe.nombre}</h1>
      <p>{heroe.coste} créditos</p>
      <Pendiente pasos={[17, 5]} titulo="Datos del héroe">
        Consulta obtenerHeroe(Number(id)) (paso 17) en lugar del fetch directo. Muestra el retrato y
        las estadísticas recorriendo el objeto (paso 5).
      </Pendiente>
    </main>
  );
}