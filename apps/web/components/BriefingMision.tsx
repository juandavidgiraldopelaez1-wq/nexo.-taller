"use client";

import { useRef, useState } from "react";
import type { Mision } from "@dominio/tipos";
import { consultarMision, type MisionDetalle } from "../lib/consultas";
import { ErrorApi, ErrorFormato } from "../lib/http";
import { useSesion } from "../context/sesion";

type Props = {
  mision: Mision;
  numero: string;
};

type Detalle =
  | { estado: "inactivo" }
  | { estado: "cargando" }
  | { estado: "listo"; datos: MisionDetalle }
  | { estado: "error"; mensaje: string };

function describirError(error: unknown): string {
  if (error instanceof ErrorApi) return `GraphQL respondió con un error (${error.status}): ${error.message}`;
  if (error instanceof ErrorFormato) return "La respuesta de GraphQL no tiene la forma esperada.";
  return "Sin conexión con la API. Revisa tu red y vuelve a intentar.";
}

// Briefing de la misión en un <dialog> modal: showModal() atrapa el foco dentro del diálogo,
// Escape lo cierra y, al cerrarse, el foco vuelve al botón que lo abrió.
// Presupuesto, objetivo y roles llegan del catálogo; lugar y héroes candidatos, de la consulta GraphQL.
export function BriefingMision({ mision, numero }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const [detalle, setDetalle] = useState<Detalle>({ estado: "inactivo" });
  const { sesion } = useSesion();

  const cargar = async () => {
    setDetalle({ estado: "cargando" });
    try {
      setDetalle({ estado: "listo", datos: await consultarMision(mision.id, sesion?.token) });
    } catch (error) {
      setDetalle({ estado: "error", mensaje: describirError(error) });
    }
  };

  const abrir = () => {
    dialogo.current?.showModal();
    if (detalle.estado !== "listo") void cargar(); // solo se consulta la primera vez (o tras un error)
  };

  const cerrar = () => dialogo.current?.close();

  const lugar = detalle.estado === "listo" ? detalle.datos.lugar.nombre : "Ciudad Nexo";
  const riesgo = mision.riesgo ? `Riesgo ${mision.riesgo.toLowerCase()}` : "Riesgo sin clasificar";

  return (
    <>
      <button ref={boton} type="button" className="ver-briefing" onClick={abrir}>
        Objetivo y condiciones <span aria-hidden="true">↗</span>
      </button>

      <dialog
        ref={dialogo}
        className="briefing"
        aria-labelledby="briefing-titulo"
        onClose={() => boton.current?.focus()}
      >
        <div className="briefing-portada">
          <button type="button" className="briefing-cerrar" onClick={cerrar}>
            Cerrar ×
          </button>
          <div className="briefing-titular">
            <span>EXPEDIENTE DE MISIÓN / {numero}</span>
            <h2 id="briefing-titulo">{detalle.estado === "listo" ? detalle.datos.nombre : mision.nombre}</h2>
            <p>
              {riesgo} · {lugar}
            </p>
          </div>
        </div>

        <div className="briefing-cuerpo">
          {mision.descripcion && (
            <div className="briefing-objetivo">
              <span className="etiqueta-briefing">Tu objetivo</span>
              <p>{mision.descripcion}</p>
              <p className="explicacion-briefing">
                Tu tarea es preparar un equipo que pueda atender esta operación. La misión queda lista cuando cumples{" "}
                <strong>las cuatro condiciones</strong>.
              </p>
            </div>
          )}

          <section aria-labelledby="condiciones-titulo">
            <h3 id="condiciones-titulo">Condiciones para completar la misión</h3>
            <div className="condiciones-mision">
              <dl>
                <div>
                  <dt>Integrantes</dt>
                  <dd>
                    2–4 <span>héroes</span>
                  </dd>
                  <small>Sin repetir personajes</small>
                </div>
                <div>
                  <dt>Presupuesto máximo</dt>
                  <dd>
                    {mision.presupuesto} <span>créditos</span>
                  </dd>
                  <small>Suma del coste del equipo</small>
                </div>
                <div>
                  <dt>Potencia mínima</dt>
                  <dd>
                    {mision.objetivo} <span>puntos</span>
                  </dd>
                  <small>Potencia combinada</small>
                </div>
              </dl>
              <div className="roles-requeridos">
                <span>Roles obligatorios</span>
                <div>
                  {mision.rolesRequeridos.map(rol => (
                    <strong key={rol}>{rol}</strong>
                  ))}
                </div>
                <p>Incluye al menos un héroe de cada rol.</p>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="candidatos-titulo"
            className="candidatos-mision"
            aria-busy={detalle.estado === "cargando"}
          >
            <h3 id="candidatos-titulo">Héroes con los roles requeridos</h3>
            {detalle.estado === "cargando" && <p role="status">Consultando la misión…</p>}
            {detalle.estado === "error" && (
              <div role="alert">
                <p>No pudimos consultar la misión: {detalle.mensaje}</p>
                <button type="button" onClick={() => void cargar()}>
                  Reintentar
                </button>
              </div>
            )}
            {detalle.estado === "listo" && (
              <>
                <p>Lugar: {detalle.datos.lugar.nombre}. Son candidatos del catálogo, no héroes asignados.</p>
                <ul>
                  {detalle.datos.heroes.map(heroe => (
                    <li key={heroe.id}>
                      {heroe.nombre} <span>· {heroe.rol}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <details className="formula-mision">
            <summary>¿Cómo se calcula la potencia?</summary>
            <p>
              Cada héroe aporta el promedio de su fuerza, inteligencia y velocidad. Sumamos los promedios del equipo y
              redondeamos el total al final. No es el precio del héroe.
            </p>
            <code>Potencia = redondear(Σ (fuerza + inteligencia + velocidad) / 3)</code>
          </details>

          <div className="pasos-mision">
            <span>
              <b>1</b>Elige de 2 a 4 héroes
            </span>
            <span>
              <b>2</b>Ajusta coste y roles
            </span>
            <span>
              <b>3</b>Valida tu formación
            </span>
          </div>
        </div>

        <div className="briefing-acciones">
          <p>Puedes cambiar los integrantes mientras preparas la misión.</p>
          <button type="button" className="primario" onClick={cerrar}>
            Formar equipo para esta misión <span aria-hidden="true">↗</span>
          </button>
        </div>
      </dialog>
    </>
  );
}
