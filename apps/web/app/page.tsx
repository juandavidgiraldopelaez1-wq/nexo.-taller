import Image from "next/image";
import Link from "next/link";
import { validarCatalogo, validarMisiones } from "@dominio/estado";
import { etiquetaMision } from "@dominio/etiqueta";
import { API_NEXO } from "../lib/config";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { Pendiente } from "../components/Pendiente";

// Campaña: portada y misiones. Es un componente de servidor (SSR): las misiones llegan
// dentro del HTML y esta página no envía JavaScript propio para dibujarlas.
export default async function Campana() {
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const misiones = validarMisiones(catalogo);
  const totalHeroes = validarCatalogo(catalogo).length;
  const primera = misiones[0];

  return (
    <main className="pagina">
      <section className="portada" aria-labelledby="titulo-portada">
        {/* Imagen principal (LCP): next/image la sirve optimizada (WebP/AVIF y del ancho justo según sizes).
            preload la pide desde el <head> y fetchPriority="high" le da prioridad sobre otras imágenes. */}
        <Image
          src="/imagenes/nexo/guardianes.png"
          alt="Tres guardianes de Ciudad Nexo en una azotea al anochecer"
          width={1536}
          height={1024}
          sizes="100vw"
          preload
          fetchPriority="high"
        />
        <div className="portada-texto">
          <p className="kicker">CIUDAD NEXO / SECTOR 07</p>
          <h1 id="titulo-portada">
            El mañana
            <br />
            necesita
            <br />
            <em>un equipo.</em>
          </h1>
          <p>
            Elige a quienes harán la diferencia.
            <br />
            Forma tu escuadrón. Protege la ciudad.
          </p>
          {primera && (
            <Link className="boton-primario" href={`/formacion/${primera.id}`}>
              Ir a la primera misión <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
        <div className="pie-portada">
          <span>01 / PROTOCOLO AMANECER</span>
          <span>
            {totalHeroes} AGENTES · {misiones.length} MISIONES
          </span>
        </div>
        <Pendiente pasos={[33]} titulo="Estilos de la portada">
          Da estilo a la portada (imagen de fondo, texto encima y pie) con los tokens del sistema de diseño.
        </Pendiente>
      </section>

      <section id="misiones" aria-labelledby="titulo-misiones">
        <h2 id="titulo-misiones">Misiones</h2>
        <div className="misiones">
          {misiones.map((mision, indice) => {
            const { nombre, presupuesto } = etiquetaMision(mision);
            const numero = String(indice + 1).padStart(2, "0");
            return (
              <Link
                key={mision.id}
                href={`/formacion/${mision.id}`}
                className="mision dossier-tarjeta"
                aria-label={`Ver misión ${nombre} y sus requisitos`}
              >
                <div className={`mini-escenario escenario-${indice + 1}`}>
                  {mision.riesgo && <span className="riesgo-mision">Riesgo {mision.riesgo.toLowerCase()}</span>}
                </div>
                <div className="resumen-mision">
                  <small>OPERACIÓN {numero}</small>
                  <h3>{nombre}</h3>
                  {mision.descripcion && <p>{mision.descripcion}</p>}
                  <div className="cifras-mision">
                    <span>
                      <b>2–4</b>héroes
                    </span>
                    <span>
                      <b>{presupuesto}</b>créditos máx.
                    </span>
                    <span>
                      <b>{mision.objetivo}</b>potencia mín.
                    </span>
                  </div>
                  <div className="roles-tarjeta">
                    <span>Necesitas</span>
                    {mision.rolesRequeridos.map(rol => (
                      <strong key={rol}>{rol}</strong>
                    ))}
                  </div>
                  <span className="abrir-mision">
                    Ver briefing y requisitos <span aria-hidden="true">↗</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
        <p>
          <Link href="/reglas">Reglas de formación de equipos</Link>
        </p>
      </section>
    </main>
  );
}