import Link from "next/link";
import { notFound } from "next/navigation";
import { ESTADISTICAS } from "@dominio/resumir";
import { obtenerHeroe } from "../../../lib/catalogo";
import { ErrorApi } from "../../../lib/http";
import { recorteArte } from "../../../lib/arte";
import { BotonReclutar } from "../../../components/BotonReclutar";
import "./expediente.css";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
// Es un componente de servidor; solo el botón de reclutar corre en el cliente.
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
  const cuerpo = recorteArte(heroe, true);

  return (
    <main className="pagina vista-expediente">
      <Link href="/catalogo" className="volver">
        ← Volver al catálogo
      </Link>
      <article className="expediente" aria-labelledby="nombre-heroe">
        <p className="kicker">EXPEDIENTE / {heroe.rol}</p>
        <div className="contenido-expediente">
          <div className="escena-expediente">
            <div className="halo-expediente" aria-hidden="true" />
            <div className="orbita-expediente" aria-hidden="true" />
            <div className="particulas-expediente" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map(i => (
                <i key={i} style={{ "--particula": i } as React.CSSProperties} />
              ))}
            </div>
            {cuerpo && (
              <div className="figura-expediente">
                <div
                  className="cuerpo-expediente"
                  role="img"
                  aria-label={`${heroe.nombre}, cuerpo completo`}
                  style={cuerpo}
                />
              </div>
            )}
            <span className="identificador-expediente">NEXO / {String(heroe.id).padStart(2, "0")}</span>
          </div>

          <div className="datos-expediente">
            <h1 id="nombre-heroe">{heroe.nombre}</h1>
            <p>
              {heroe.nombre} protege los corredores de Ciudad Nexo. Su especialidad es {heroe.rol.toLowerCase()} y
              coordina operaciones de rescate con su equipo.
            </p>
            <div className="poder-expediente">
              <span>Poder</span>
              <strong>{heroe.poder ?? "Sin registrar"}</strong>
              <span>{heroe.coste} créditos</span>
            </div>
            <dl className="habilidades-expediente">
              {ESTADISTICAS.map(({ clave, etiqueta }) => (
                <div key={clave}>
                  <div>
                    <dt>{etiqueta}</dt>
                    <dd>
                      {heroe[clave]}
                      <small> / 100</small>
                    </dd>
                  </div>
                  <div
                    className="riel-habilidad"
                    role="meter"
                    aria-label={etiqueta}
                    aria-valuenow={heroe[clave]}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span style={{ transform: `scaleX(${heroe[clave] / 100})` }} />
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="acciones-expediente">
          <Link href="/" className="enlace-mision">
            Elegir una misión ↗
          </Link>
          <BotonReclutar id={heroe.id} />
        </div>
      </article>
    </main>
  );
}
