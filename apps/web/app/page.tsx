import Image from "next/image";
import Link from "next/link";
import { validarCatalogo, validarMisiones } from "@dominio/estado";
import { API_NEXO } from "../lib/config";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { MisionesCampana } from "../components/MisionesCampana";
import styles from "./page.module.css";

// Campaña: portada y misiones. Es un componente de servidor (SSR): las misiones comunes llegan
// dentro del HTML. MisionesCampana (cliente) agrega las que publicó la cuenta cuando hay sesión.
export default async function Campana() {
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const misiones = validarMisiones(catalogo);
  const totalHeroes = validarCatalogo(catalogo).length;
  const primera = misiones[0];

  return (
    <main>
      <section className={styles.portada} aria-labelledby="titulo-portada">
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
        <div className={styles.texto}>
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
            <Link className={`boton-primario ${styles.llamada}`} href={`/formacion/${primera.id}`}>
              Ir a la primera misión <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
        <div className={styles.pie}>
          <span>01 / PROTOCOLO AMANECER</span>
          <span>
            {totalHeroes} AGENTES · {misiones.length} MISIONES
          </span>
        </div>
      </section>

      <div className={styles.cinta}>
        <span>UN UNIVERSO ORIGINAL</span>
        <p>Distintos poderes. Un mismo propósito.</p>
        <span>RETO 04 / FRONTEND</span>
      </div>

      <section id="misiones" className={styles.seccion} aria-labelledby="titulo-misiones">
        <div className={styles.titulo}>
          <div>
            <p className="kicker">01 / EL OBJETIVO</p>
            <h2 id="titulo-misiones">La ciudad no espera.</h2>
          </div>
          <p>
            Conoce el objetivo y sus condiciones.
            <br />
            Abre una misión antes de reunir a tu equipo.
          </p>
        </div>
        <MisionesCampana misiones={misiones} />
        <p className={styles.reglas}>
          <Link href="/reglas">Reglas de formación de equipos ↗</Link>
        </p>
      </section>
    </main>
  );
}
