"use client";

import Link from "next/link";
import type { Heroe } from "@dominio/tipos";
import { ESTADISTICAS } from "@dominio/resumir";
import { useEquipo } from "../context/equipo";
import { EnlaceHeroe, rutaHeroe } from "./EnlaceHeroe";

type Props = {
  heroe: Heroe;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props (no hace peticiones) y
// recluta o retira con el EquipoContext. Los estilos llegan en TarjetaHeroe.module.css (paso 36).
export function TarjetaHeroe({ heroe }: Props) {
  const { ids, despachar } = useEquipo();
  const enEquipo = ids.includes(heroe.id);
  const completo = ids.length >= 4;
  const { arte } = heroe;

  return (
    <article className={enEquipo ? "heroe seleccionado" : "heroe"}>
      <Link href={rutaHeroe(heroe.id)} className="visual-heroe" aria-label={`Ver expediente de ${heroe.nombre}`}>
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
        <span className="rol-badge">{heroe.rol}</span>
        <span className="estado-agente">Ver expediente ↗</span>
      </Link>
      <div className="heroe-info">
        <div className="identidad">
          <div>
            {heroe.poder && <small>{heroe.poder}</small>}
            <EnlaceHeroe heroe={heroe} />
          </div>
          <span className="precio">
            <b>{heroe.coste}</b>créditos
          </span>
        </div>
        <div className="estadisticas">
          {ESTADISTICAS.map(({ clave, etiqueta }) => (
            <div key={clave}>
              <span>
                {etiqueta}
                <b>{heroe[clave]}</b>
              </span>
              <meter min={0} max={100} value={heroe[clave]} aria-label={`${etiqueta} de ${heroe.nombre}`} />
            </div>
          ))}
        </div>
        <button
          type="button"
          className="agregar"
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