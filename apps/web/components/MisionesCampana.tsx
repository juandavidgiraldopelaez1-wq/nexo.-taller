"use client";

import Link from "next/link";
import type { Mision } from "@dominio/tipos";
import { etiquetaMision } from "@dominio/etiqueta";
import { useMisiones } from "../lib/misionesPropias";
import styles from "../app/page.module.css";

// Cada misión muestra otra parte de la ilustración de la ciudad (6 encuadres que se repiten).
const ESCENARIOS = ["", styles.escenario2, styles.escenario3, "", styles.escenario5, styles.escenario6];

type Props = {
  misiones: Mision[]; // las comunes, que el servidor ya dibujó en el HTML
};

// Rejilla de misiones de la campaña. El servidor manda las misiones comunes (SSR); si hay sesión,
// useMisiones las vuelve a pedir con el token y aparecen también las que publicó esta cuenta.
export function MisionesCampana({ misiones: comunes }: Props) {
  const misiones = useMisiones(comunes);
  const idsComunes = new Set(comunes.map(m => m.id));

  return (
    <div className={styles.misiones}>
      {misiones.map((mision, indice) => {
        const { nombre, presupuesto } = etiquetaMision(mision);
        const propia = !idsComunes.has(mision.id);
        const numero = String(indice + 1).padStart(2, "0");
        return (
          <Link
            key={mision.id}
            href={`/formacion/${mision.id}`}
            className={styles.mision}
            aria-label={`Ver misión ${nombre} y sus requisitos`}
          >
            <div className={`${styles.escenario} ${ESCENARIOS[indice % ESCENARIOS.length]}`}>
              {mision.riesgo && <span className={styles.riesgo}>Riesgo {mision.riesgo.toLowerCase()}</span>}
              {propia && <span className={styles.propia}>Publicada por ti</span>}
            </div>
            <div className={styles.resumen}>
              <small>OPERACIÓN {numero}</small>
              <h3>{nombre}</h3>
              {mision.descripcion && <p>{mision.descripcion}</p>}
              <div className={styles.cifras}>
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
              <div className={styles.roles}>
                <span>Necesitas</span>
                {mision.rolesRequeridos.map(rol => (
                  <strong key={rol}>{rol}</strong>
                ))}
              </div>
              <span className={styles.abrir}>
                Ver briefing y requisitos <span aria-hidden="true">↗</span>
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
