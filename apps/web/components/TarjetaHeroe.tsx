"use client";

import Link from "next/link";
import type { Heroe } from "@dominio/tipos";
import { ESTADISTICAS } from "@dominio/resumir";
import { useEquipo } from "../context/equipo";
import { EnlaceHeroe, rutaHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props (no hace peticiones) y
// recluta o retira con el EquipoContext. Paso 36: estilos en TarjetaHeroe.module.css, solo con tokens;
// dentro de .tema-formacion la tarjeta seleccionada y el botón se vuelven dorados sin otra regla.
export function TarjetaHeroe({ heroe }: Props) {
  const { ids, despachar } = useEquipo();
  const enEquipo = ids.includes(heroe.id);
  const completo = ids.length >= 4;
  const { arte } = heroe;

  return (
    <article className={`${styles.tarjeta} ${enEquipo ? styles.seleccionada : ""}`}>
      <Link href={rutaHeroe(heroe.id)} className={styles.visual} aria-label={`Ver expediente de ${heroe.nombre}`}>
        {arte && (
          <div
            className={styles.retrato}
            role="img"
            aria-label={heroe.nombre}
            style={{
              backgroundImage: `url(${arte.retrato})`,
              backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
              backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
            }}
          />
        )}
        <span className={styles.rol}>{heroe.rol}</span>
        <span className={styles.estado}>Ver expediente ↗</span>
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