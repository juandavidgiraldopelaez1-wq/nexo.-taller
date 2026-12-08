import Link from "next/link";
import { notFound } from "next/navigation";
import { ESTADISTICAS } from "@dominio/resumir";
import { obtenerHeroe } from "../../../lib/catalogo";
import { ErrorApi } from "../../../lib/http";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const numero = Number(id);

  // /heroes/abc, /heroes/0 o /heroes/1.5 no son IDs válidos: página de no encontrado.
  if (!Number.isInteger(numero) || numero <= 0) notFound();

  let heroe;
  try {
    heroe = await obtenerHeroe(numero);
  } catch (error) {
    if (error instanceof ErrorApi && error.status === 404) notFound(); // la API no tiene ese héroe
    throw error; // cualquier otro error lo muestra error.tsx con Reintentar
  }
  const { arte } = heroe;

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <article className="expediente">
        {arte && (
          <div
            className="retrato"
            role="img"
            aria-label={heroe.nombre}
            style={{
              backgroundImage: `url(${arte.retrato})`,
              backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
              backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
            }}
          />
        )}
        <p className="kicker">{heroe.rol}</p>
        <h1>{heroe.nombre}</h1>
        {heroe.poder && <p>Poder: {heroe.poder}</p>}
        <p>{heroe.coste} créditos</p>
        <dl className="estadisticas">
          {ESTADISTICAS.map(({ clave, etiqueta }) => (
            <div key={clave}>
              <dt>{etiqueta}</dt>
              <dd>{heroe[clave]}</dd>
            </div>
          ))}
        </dl>
      </article>
    </main>
  );
}