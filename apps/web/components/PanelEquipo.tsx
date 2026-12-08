"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import { buscarHeroe, evaluarMision } from "@dominio/resumir";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo, type Equipo } from "../lib/equipos";
import { ErrorApi } from "../lib/http";
import { Pendiente } from "./Pendiente";

type Props = {
  mision: Mision;
  heroes: Heroe[];
};

type EstadoGuardado =
  | { estado: "inactivo" }
  | { estado: "guardando" }
  | { estado: "guardado"; equipo: Equipo }
  | { estado: "error"; mensaje: string };

// Panel lateral de la formación: el equipo actual, sus cifras frente a la misión y el formulario para guardar.
export function PanelEquipo({ mision, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [nombre, setNombre] = useState("");
  const [guardado, setGuardado] = useState<EstadoGuardado>({ estado: "inactivo" });

  const integrantes = ids.map(id => buscarHeroe(heroes, id)).filter((h): h is Heroe => h !== undefined);
  const evaluacion = evaluarMision(integrantes, mision);
  const puestos = Array.from({ length: 4 }, (_, i) => integrantes[i]);

  const guardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!sesion) return;
    const limpio = nombre.trim();
    if (limpio.length < 3 || limpio.length > 60) {
      setGuardado({ estado: "error", mensaje: "El nombre del equipo debe tener entre 3 y 60 caracteres." });
      return;
    }
    if (ids.length < 2) {
      setGuardado({ estado: "error", mensaje: "Recluta al menos 2 héroes antes de guardar." });
      return;
    }
    setGuardado({ estado: "guardando" });
    try {
      const equipo = await crearEquipo(sesion.token, { nombre: limpio, integrantes: ids });
      setGuardado({ estado: "guardado", equipo });
    } catch (error) {
      if (error instanceof ErrorApi && error.status === 401) {
        limpiarSesion(); // token vencido o inválido: hay que volver a ingresar
        setGuardado({ estado: "error", mensaje: "Tu sesión venció. Ingresa de nuevo para guardar." });
      } else {
        const mensaje = error instanceof Error ? error.message : "No se pudo guardar el equipo.";
        setGuardado({ estado: "error", mensaje: `No se pudo guardar: ${mensaje}` });
      }
    }
  };

  return (
    <aside id="equipo" className="panel-equipo" aria-label="Tu equipo">
      <div className="cabecera-equipo">
        <span>PLANIFICADOR DE MISIÓN</span>
      </div>
      <h2>{mision.nombre}</h2>
      {mision.descripcion && <p>{mision.descripcion}</p>}

      <div className="subtitulo-equipo">
        <h3>Tu formación</h3>
        <span>{ids.length}/4</span>
        <button type="button" disabled={ids.length === 0} onClick={() => despachar({ tipo: "vaciar" })}>
          Vaciar
        </button>
      </div>
      <div className="puestos">
        {puestos.map((heroe, i) =>
          heroe ? (
            <div key={heroe.id}>
              <span>{heroe.nombre}</span>
              <button
                type="button"
                aria-label={`Retirar a ${heroe.nombre}`}
                onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
              >
                ×
              </button>
            </div>
          ) : (
            <div key={`vacio-${i}`}>
              <span className="plaza-vacia">+</span>
              <span>Recluta un agente</span>
            </div>
          ),
        )}
      </div>

      <div className="indicador">
        <div>
          <span>Presupuesto</span>
          <strong>
            {evaluacion.coste}
            <small> / {mision.presupuesto} cr.</small>
          </strong>
        </div>
        <progress value={Math.min(evaluacion.coste, mision.presupuesto)} max={mision.presupuesto} aria-label="Presupuesto utilizado" />
      </div>
      <div className="indicador">
        <div>
          <span>Potencia del equipo</span>
          <strong>
            {evaluacion.potencia}
            <small> / {mision.objetivo}</small>
          </strong>
        </div>
        <progress value={Math.min(evaluacion.potencia, mision.objetivo)} max={mision.objetivo} aria-label="Potencia requerida alcanzada" />
      </div>
      <ul className="comprobaciones" aria-label="Requisitos de la misión">
        <li className={ids.length >= 2 ? "cumplido" : "pendiente"}>
          {ids.length >= 2 ? "✓" : "○"} {ids.length} de 4 plazas · mínimo 2
        </li>
        <li className={evaluacion.dentroDelPresupuesto ? "cumplido" : "pendiente"}>
          {evaluacion.dentroDelPresupuesto ? "✓" : "○"} {mision.presupuesto - evaluacion.coste} créditos disponibles
        </li>
        <li className={evaluacion.alcanzaObjetivo ? "cumplido" : "pendiente"}>
          {evaluacion.alcanzaObjetivo
            ? "✓ Potencia suficiente"
            : `○ Faltan ${mision.objetivo - evaluacion.potencia} puntos de potencia`}
        </li>
        {mision.rolesRequeridos.map(rol => (
          <li key={rol} className={evaluacion.rolesFaltantes.includes(rol) ? "pendiente" : "cumplido"}>
            {evaluacion.rolesFaltantes.includes(rol) ? "○" : "✓"} {rol}
          </li>
        ))}
      </ul>

      {sesion ? (
        <form className="formulario-equipo" onSubmit={guardar} noValidate>
          <label>
            Nombre del equipo
            <input value={nombre} maxLength={60} onChange={evento => setNombre(evento.target.value)} />
          </label>
          <button type="submit" className="boton-primario" disabled={guardado.estado === "guardando"}>
            {guardado.estado === "guardando" ? "Guardando…" : "Guardar equipo"}
          </button>
          {guardado.estado === "guardado" && (
            <p role="status">
              Equipo guardado: {guardado.equipo.nombre} (n.º {guardado.equipo.id}).{" "}
              <Link href="/equipos">Ver mis equipos</Link>
            </p>
          )}
          {guardado.estado === "error" && <p role="alert">{guardado.mensaje}</p>}
        </form>
      ) : (
        <p>
          <Link href={`/ingresar?volver=/formacion/${mision.id}`}>Ingresa</Link> para guardar tu equipo.
        </p>
      )}

      <Pendiente pasos={[20, 21, 22]} titulo="Validar y asignar">
        Valida el formulario con React Hook Form y Zod (paso 20), interpreta la respuesta con interpretarEquipo (paso
        21) y asigna el equipo a la misión con asignarEquipo por GraphQL (paso 22).
      </Pendiente>
    </aside>
  );
}