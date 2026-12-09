"use client";

import Link from "next/link";
import type { Heroe } from "@dominio/tipos";
import { ESTADISTICAS } from "@dominio/resumir";
import { useEquipo } from "../context/equipo";
import { recorteArte } from "../lib/arte";
import { EnlaceHeroe, rutaHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  // "retrato" en el catálogo; "cuerpo" en la formación, donde se ve el héroe de cuerpo completo.
  variante?: "retrato" | "cuerpo";
};

// recorteArte vive en lib/arte.ts; se reexporta aquí para los componentes que ya lo importan desde la tarjeta.
export { recorteArte };

// Tarjeta de un héroe. Recibe los datos por props (no hace peticiones) y recluta o retira con el EquipoContext.
// Paso 36: estilos en TarjetaHeroe.module.css, solo con tokens; dentro de .tema-formacion se vuelve dorada.
export function TarjetaHeroe({ heroe, variante = "retrato" }: Props) {
  const { ids, despachar } = useEquipo();
  const enEquipo = ids.includes(heroe.id);
  const completo = ids.length >= 4;
  const cuerpo = variante === "cuerpo";
  const arte = recorteArte(heroe, cuerpo);

  return (
    <article className={`${styles.tarjeta} ${cuerpo ? styles.formacion : ""} ${enEquipo ? styles.seleccionada : ""}`}>
      <Link href={rutaHeroe(heroe.id)} className={styles.visual} aria-label={`Ver expediente de ${heroe.nombre}`}>
        {arte && (
          <div
            className={cuerpo ? styles.cuerpoCompleto : styles.retrato}
            role="img"
            aria-label={cuerpo ? `${heroe.nombre}, cuerpo completo` : heroe.nombre}
            style={arte}
          />
        )}
        <span className={styles.rol}>{heroe.rol}</span>
        <span className={styles.estado}>{enEquipo ? "En tu equipo" : "Ver expediente ↗"}</span>
      </Link>
      <div className={styles.cuerpo}>
        <div className={styles.identidad}>
          <div>
            {heroe.poder && <small className={styles.poder}>{heroe.poder}</small>}
            <h3 className={styles.nombre}>
              <EnlaceHeroe heroe={heroe} />
            </h3>
          </div>
          <span className={styles.precio}>
            <b>{heroe.coste}</b>créditos
          </span>
        </div>
        <div className={styles.estadisticas}>
          {ESTADISTICAS.map(({ clave, etiqueta }) => (
            <div key={clave}>
              <span className={styles.estadistica}>
                {etiqueta}
                <b>{heroe[clave]}</b>
              </span>
              <meter
                className={styles.barra}
                min={0}
                max={100}
                value={heroe[clave]}
                aria-label={`${etiqueta} de ${heroe.nombre}`}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          className={`boton-primario ${styles.reclutar}`}
          aria-pressed={enEquipo}
          disabled={completo && !enEquipo}
          onClick={() => despachar(enEquipo ? { tipo: "retirar", id: heroe.id } : { tipo: "añadir", id: heroe.id })}
        >
          {enEquipo ? "✓ Retirar agente" : completo ? "Equipo completo" : "+ Reclutar agente"}
        </button>
      </div>
    </article>
  );
}
