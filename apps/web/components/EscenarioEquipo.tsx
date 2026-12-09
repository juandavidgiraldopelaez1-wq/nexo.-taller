"use client";

import Link from "next/link";
import type { Heroe } from "@dominio/tipos";
import { buscarHeroe } from "@dominio/resumir";
import { useEquipo } from "../context/equipo";
import { rutaHeroe } from "./EnlaceHeroe";
import { recorteArte } from "./TarjetaHeroe";

type Props = {
  heroes: Heroe[];
  riesgo?: string;
};

// Cuartel de operaciones: las 4 plazas del escuadrón sobre la ilustración de la ciudad.
// Cada héroe reclutado aparece de cuerpo completo en su plataforma; las plazas libres llevan al arsenal.
export function EscenarioEquipo({ heroes, riesgo }: Props) {
  const { ids } = useEquipo();
  const integrantes = ids.map(id => buscarHeroe(heroes, id)).filter((h): h is Heroe => h !== undefined);
  const plazas = Array.from({ length: 4 }, (_, i) => integrantes[i]);

  return (
    <section className="escenario-equipo" aria-label="Formación del escuadrón">
      <div className="fondo-cuartel" aria-hidden="true" />
      <div className="niebla-cuartel" aria-hidden="true" />
      <div className="escenario-leyenda">
        <span>CUARTEL DE OPERACIONES</span>
        <span>
          {integrantes.length}/4 unidades{riesgo ? ` · ${riesgo}` : ""}
        </span>
      </div>
      <div className="unidades">
        {plazas.map((heroe, i) => (
          <div className="puesto-unidad" key={heroe?.id ?? `plaza-${i}`}>
            <div className="plataforma-unidad" aria-hidden="true" />
            {heroe ? (
              <Link className="unidad" href={rutaHeroe(heroe.id)} aria-label={`Ver expediente de ${heroe.nombre}`}>
                <div
                  className="cuerpo-unidad"
                  role="img"
                  aria-label={`${heroe.nombre}, cuerpo completo`}
                  style={recorteArte(heroe, true)}
                />
                <span className="nombre-unidad">
                  {heroe.nombre}
                  <small>{heroe.rol}</small>
                </span>
              </Link>
            ) : (
              <a className="unidad-vacia" href="#heroes">
                <span aria-hidden="true">+</span>
                <strong>Reclutar unidad</strong>
                <small>Plaza {i + 1}</small>
              </a>
            )}
          </div>
        ))}
      </div>
      <p className="instruccion-cuartel">
        {integrantes.length === 0
          ? "Tu escuadrón comienza aquí. Recluta héroes en el arsenal inferior."
          : "Selecciona un héroe para consultar su expediente."}
      </p>
    </section>
  );
}
