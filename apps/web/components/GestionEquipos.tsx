"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import { buscarHeroe } from "@dominio/resumir";
import type { EstadoCarga } from "@dominio/estado";
import { normalizarIds } from "@dominio/normalizarIds";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { ErrorApi, ErrorFormato } from "../lib/http";
import {
  actualizarEquipo,
  eliminarEquipo,
  listarEquipos,
  obtenerEquipo,
  reemplazarEquipo,
  type Equipo,
} from "../lib/equipos";
import { asignarEquipo } from "../lib/consultas";
import { useMisiones } from "../lib/misionesPropias";
import {
  actualizarAsignacion,
  eliminarAsignacion,
  listarAsignaciones,
  obtenerAsignacion,
  reemplazarAsignacion,
  type Asignacion,
} from "../lib/asignaciones";

type Props = {
  heroes: Heroe[];
  misiones: Mision[];
};

type Datos = { equipos: Equipo[]; asignaciones: Asignacion[] };
type Aviso = { tipo: "exito" | "error"; texto: string } | null;

// Distingue los tres tipos de fallo: rechazo HTTP (con status), formato inválido y red.
function describirError(error: unknown): string {
  if (error instanceof ErrorApi) return `La API rechazó la operación (${error.status}): ${error.message}`;
  if (error instanceof ErrorFormato) return "La API respondió con un formato inesperado (Respuesta inválida).";
  return "Sin conexión con la API. Revisa tu red y vuelve a intentar.";
}

// Mis equipos: lee, edita y elimina equipos y asignaciones guardados en la API.
// Después de cada cambio vuelve a consultar la API, porque el servidor recalcula coste, potencia y roles.
export function GestionEquipos({ heroes, misiones: misionesComunes }: Props) {
  // Con sesión también llegan las misiones que publicó la cuenta (coordinador): se pueden elegir y asignar.
  const misiones = useMisiones(misionesComunes);
  const { sesion, limpiarSesion } = useSesion();
  const { ids: formacionActual, despachar } = useEquipo();
  const router = useRouter();
  const [carga, setCarga] = useState<EstadoCarga<Datos>>({ estado: "cargando" });
  const [aviso, setAviso] = useState<Aviso>(null);
  const [editando, setEditando] = useState<number | null>(null);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [porEliminar, setPorEliminar] = useState<Equipo | null>(null);
  const [detalle, setDetalle] = useState<string>("");
  const [misionElegida, setMisionElegida] = useState<Record<number, number>>({});
  const [idBuscado, setIdBuscado] = useState("");
  const token = sesion?.token;

  const nombreMision = (id: number) => misiones.find(m => m.id === id)?.nombre ?? `Misión ${id}`;
  const nombresIntegrantes = (equipo: Equipo) =>
    equipo.integrantes.map(id => buscarHeroe(heroes, id)?.nombre ?? `Héroe ${id}`).join(", ");

  const recargar = useCallback(async () => {
    if (!token) return;
    try {
      const [equipos, asignaciones] = await Promise.all([listarEquipos(token), listarAsignaciones(token)]);
      setCarga({ estado: "listo", datos: { equipos, asignaciones } });
    } catch (error) {
      if (error instanceof ErrorApi && error.status === 401) limpiarSesion();
      setCarga({ estado: "error", mensaje: describirError(error) });
    }
  }, [token, limpiarSesion]);

  useEffect(() => {
    // Carga inicial al tener sesión (las llamadas a setState ocurren después del await).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void recargar();
  }, [recargar]);

  // Ejecuta una operación, muestra el resultado y vuelve a consultar la lista.
  const operar = async (accion: () => Promise<string>, mensajes409?: string) => {
    if (!token) return;
    setAviso(null);
    try {
      const texto = await accion();
      setAviso({ tipo: "exito", texto });
      await recargar();
    } catch (error) {
      if (error instanceof ErrorApi && error.status === 401) {
        limpiarSesion();
        setAviso({ tipo: "error", texto: "Tu sesión venció. Ingresa de nuevo." });
      } else if (error instanceof ErrorApi && error.status === 409 && mensajes409) {
        setAviso({ tipo: "error", texto: mensajes409 });
      } else if (error instanceof ErrorApi && error.status === 404) {
        setAviso({ tipo: "error", texto: "No encontrado: el recurso ya no existe o no es tuyo." });
      } else {
        setAviso({ tipo: "error", texto: describirError(error) });
      }
    }
  };

  // Carga un equipo guardado en la formación de la misión elegida. Los integrantes vienen de fuera
  // (la API), así que se limpian con normalizarIds antes de pasarlos al reducer: solo enteros positivos, sin repetir.
  const usarEnFormacion = (equipo: Equipo) => {
    const ids = normalizarIds(equipo.integrantes);
    despachar({ tipo: "vaciar" });
    ids.forEach(id => despachar({ tipo: "añadir", id }));
    router.push(`/formacion/${misionElegida[equipo.id] ?? misiones[0]?.id ?? 1}`);
  };

  if (!sesion || !token) {
    return (
      <p>
        <Link href="/ingresar?volver=/equipos">Ingresa</Link> para ver y editar tus equipos.
      </p>
    );
  }

  if (carga.estado === "cargando") return <p role="status">Cargando tus equipos…</p>;
  if (carga.estado === "error") {
    return (
      <div role="alert">
        <p>No pudimos cargar tus equipos: {carga.mensaje}</p>
        <button type="button" onClick={() => void recargar()}>
          Reintentar
        </button>
      </div>
    );
  }

  const { equipos, asignaciones } = carga.datos;

  return (
    <>
      {aviso && <p role={aviso.tipo === "exito" ? "status" : "alert"}>{aviso.texto}</p>}
      {detalle && (
        <p className="detalle-consulta" aria-live="polite">
          {detalle}
        </p>
      )}

      {/* Consulta por número: un equipo de otra cuenta (aunque también sea tuya) responde 404. */}
      <form
        className="buscar-equipo"
        onSubmit={evento => {
          evento.preventDefault();
          const id = Number(idBuscado);
          if (!Number.isInteger(id) || id < 1) {
            setAviso({ tipo: "error", texto: "Escribe un número de equipo válido." });
            return;
          }
          setDetalle("");
          void operar(async () => {
            const leido = await obtenerEquipo(token, id);
            setDetalle(
              `Equipo n.º ${leido.id}: ${leido.nombre}, ${leido.integrantes.length} integrantes, coste ${leido.coste}, potencia ${leido.potencia}.`,
            );
            return "Equipo encontrado en tu cuenta.";
          });
        }}
      >
        <label>
          Buscar equipo por n.º
          <input type="number" min={1} value={idBuscado} onChange={evento => setIdBuscado(evento.target.value)} />
        </label>
        <button type="submit">Buscar</button>
      </form>

      <section aria-labelledby="titulo-equipos">
        <h2 id="titulo-equipos">Equipos ({equipos.length})</h2>
        {equipos.length === 0 ? (
          <p>
            Todavía no tienes equipos. <Link href="/">Elige una misión</Link> y guarda tu formación.
          </p>
        ) : (
          <ul className="lista-equipos">
            {equipos.map(equipo => (
              <li key={equipo.id}>
                <h3>{equipo.nombre}</h3>
                <p>Integrantes: {nombresIntegrantes(equipo)}</p>
                <p>
                  Coste {equipo.coste} · Potencia {equipo.potencia} · Roles {equipo.roles?.join(", ")}
                </p>

                {editando === equipo.id ? (
                  <form
                    onSubmit={evento => {
                      evento.preventDefault();
                      void operar(async () => {
                        const actualizado = await actualizarEquipo(token, equipo.id, { nombre: nuevoNombre.trim() });
                        setEditando(null);
                        return `Nombre actualizado: ${actualizado.nombre ?? nuevoNombre.trim()}`;
                      });
                    }}
                  >
                    <label>
                      Nombre del equipo
                      <input
                        value={nuevoNombre}
                        maxLength={60}
                        onChange={evento => setNuevoNombre(evento.target.value)}
                      />
                    </label>
                    <button type="submit">Guardar cambios</button>
                    <button type="button" onClick={() => setEditando(null)}>
                      Cancelar
                    </button>
                  </form>
                ) : (
                  <div className="acciones">
                    <button
                      type="button"
                      onClick={() => {
                        setEditando(equipo.id);
                        setNuevoNombre(equipo.nombre);
                      }}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void operar(async () => {
                          const leido = await obtenerEquipo(token, equipo.id);
                          setDetalle(
                            `Equipo n.º ${leido.id}: ${leido.nombre}, ${leido.integrantes.length} integrantes, coste ${leido.coste}, potencia ${leido.potencia}.`,
                          );
                          return "Equipo consultado en la API.";
                        })
                      }
                    >
                      Consultar
                    </button>
                    <button
                      type="button"
                      disabled={formacionActual.length < 2}
                      title="Usa los héroes que tienes ahora en la formación"
                      onClick={() =>
                        void operar(async () => {
                          await reemplazarEquipo(token, equipo.id, {
                            nombre: equipo.nombre,
                            integrantes: formacionActual,
                          });
                          return `Integrantes reemplazados con tu formación actual (${formacionActual.length} héroes).`;
                        })
                      }
                    >
                      Reemplazar integrantes
                    </button>
                    <button type="button" onClick={() => usarEnFormacion(equipo)}>
                      Usar en la formación
                    </button>
                    <button type="button" onClick={() => setPorEliminar(equipo)}>
                      Eliminar
                    </button>
                  </div>
                )}

                <div className="asignar">
                  <label>
                    Misión
                    <select
                      value={misionElegida[equipo.id] ?? misiones[0]?.id ?? ""}
                      onChange={evento =>
                        setMisionElegida({ ...misionElegida, [equipo.id]: Number(evento.target.value) })
                      }
                    >
                      {misiones.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      void operar(async () => {
                        // Mutación GraphQL asignarEquipo; al terminar, operar() vuelve a consultar la lista.
                        const misionId = misionElegida[equipo.id] ?? misiones[0].id;
                        const nueva = await asignarEquipo(token, { equipoId: equipo.id, misionId });
                        return `Equipo asignado a ${nombreMision(misionId)} (asignación n.º ${nueva.id}).`;
                      }, "Ese equipo ya está asignado a esa misión.")
                    }
                  >
                    Asignar
                  </button>
                </div>

                {porEliminar?.id === equipo.id && (
                  <div role="dialog" aria-labelledby={`confirmar-${equipo.id}`} className="confirmacion">
                    <p id={`confirmar-${equipo.id}`}>¿Eliminar el equipo «{equipo.nombre}»? No se puede deshacer.</p>
                    <button
                      type="button"
                      onClick={() =>
                        void operar(async () => {
                          setPorEliminar(null);
                          await eliminarEquipo(token, equipo.id);
                          return "Equipo eliminado.";
                        }, "Primero quita sus asignaciones: un equipo asignado no se puede eliminar.")
                      }
                    >
                      Sí, eliminar
                    </button>
                    <button type="button" onClick={() => setPorEliminar(null)}>
                      Cancelar
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="titulo-asignaciones">
        <h2 id="titulo-asignaciones">Asignaciones ({asignaciones.length})</h2>
        {asignaciones.length === 0 ? (
          <p>Sin asignaciones. Usa «Asignar» en un equipo.</p>
        ) : (
          <ul className="lista-asignaciones">
            {asignaciones.map(asignacion => {
              const equipo = equipos.find(e => e.id === asignacion.equipoId);
              const otraMision = misiones.find(m => m.id !== asignacion.misionId);
              return (
                <li key={asignacion.id}>
                  <p>{`${equipo?.nombre ?? `Equipo ${asignacion.equipoId}`} → ${nombreMision(asignacion.misionId)}`}</p>
                  <div className="acciones">
                    <button
                      type="button"
                      onClick={() =>
                        void operar(async () => {
                          const leida = await obtenerAsignacion(token, asignacion.id);
                          setDetalle(
                            `Asignación n.º ${leida.id}: equipo ${leida.equipoId} en ${nombreMision(leida.misionId)}.`,
                          );
                          return "Asignación consultada en la API.";
                        })
                      }
                    >
                      Consultar
                    </button>
                    <label>
                      Cambiar misión
                      <select
                        value={asignacion.misionId}
                        onChange={evento =>
                          void operar(async () => {
                            const misionId = Number(evento.target.value);
                            await actualizarAsignacion(token, asignacion.id, { misionId });
                            return `Misión cambiada a ${nombreMision(misionId)}.`;
                          }, "Ese equipo ya está asignado a esa misión.")
                        }
                      >
                        {misiones.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.nombre}
                          </option>
                        ))}
                      </select>
                    </label>
                    {otraMision && (
                      <button
                        type="button"
                        onClick={() =>
                          void operar(async () => {
                            await reemplazarAsignacion(token, asignacion.id, {
                              equipoId: asignacion.equipoId,
                              misionId: otraMision.id,
                            });
                            return `Asignación reemplazada: ahora va a ${otraMision.nombre}.`;
                          }, "Ese equipo ya está asignado a esa misión.")
                        }
                      >
                        Reemplazar por {otraMision.nombre}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        void operar(async () => {
                          await eliminarAsignacion(token, asignacion.id);
                          return "Asignación eliminada.";
                        })
                      }
                    >
                      Quitar asignación
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
