import Link from "next/link";
import { validarMisiones } from "@dominio/estado";
import { etiquetaMision } from "@dominio/etiqueta";
import { API_NEXO } from "../lib/config";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { Pendiente } from "../components/Pendiente";

// Campaña: portada y misiones. Es un componente de servidor (SSR): las misiones llegan
// dentro del HTML y esta página no envía JavaScript propio para dibujarlas.
export default async function Campana() {
  const misiones = validarMisiones(await cargarCatalogoServidor(API_NEXO));

  return (
    <main className="pagina">
      <section aria-labelledby="titulo-portada">
        <p className="kicker">Ciudad Nexo / Sector 07</p>
        <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
        <Pendiente pasos={[25, 33]} titulo="Portada">
          Agrega la imagen de Ciudad Nexo con next/image (prioridad y tamaños declarados), el texto de presentación
          y un botón con la clase boton-primario hacia la primera misión.
        </Pendiente>
      </section>

      <section aria-labelledby="titulo-misiones">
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