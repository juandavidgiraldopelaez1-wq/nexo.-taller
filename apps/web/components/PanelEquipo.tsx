"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Heroe, Mision } from "@dominio/tipos";
import { buscarHeroe, evaluarMision } from "@dominio/resumir";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { asignarEquipo, type AsignacionGraphql } from "../lib/consultas";
import { crearEquipo, type Equipo } from "../lib/equipos";
import { formularioEquipoSchema, type DatosEquipo, type ValoresFormularioEquipo } from "../lib/formulario";
import { ErrorApi, ErrorFormato } from "../lib/http";
import { recorteArte } from "./TarjetaHeroe";
import "./PanelEquipo.css";

type Props = {
  mision: Mision;
  heroes: Heroe[];
};

// Panel lateral de la formación. Es un formulario de React Hook Form validado con Zod (zodResolver):
// los integrantes son campos dinámicos (useFieldArray) que siguen a la formación del Context,
// y cada error aparece junto a su campo. Solo se envía a la API cuando la validación es correcta.
export function PanelEquipo({ mision, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [guardado, setGuardado] = useState<Equipo | null>(null);
  const [asignando, setAsignando] = useState(false);
  const [asignacion, setAsignacion] = useState<AsignacionGraphql | null>(null);
  const [errorAsignar, setErrorAsignar] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    resetField,
    trigger,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<ValoresFormularioEquipo, unknown, DatosEquipo>({
    resolver: zodResolver(formularioEquipoSchema),
    defaultValues: { nombre: "", integrantes: ids.map(heroeId => ({ heroeId })) },
  });
  const { fields, replace } = useFieldArray({ control, name: "integrantes" });

  // Los integrantes del formulario siguen a la formación del Context (reclutar, retirar o vaciar).
  // Si ya se intentó enviar, se vuelve a validar para que el error desaparezca o cambie al momento.
  useEffect(() => {
    replace(ids.map(heroeId => ({ heroeId })));
    if (isSubmitted) void trigger("integrantes");
  }, [ids, replace, trigger, isSubmitted]);

  const integrantes = fields
    .map(campo => buscarHeroe(heroes, campo.heroeId))
    .filter((h): h is Heroe => h !== undefined);
  const evaluacion = evaluarMision(integrantes, mision);
  const puestos = Array.from({ length: 4 }, (_, i) => integrantes[i]);
  const cumpleMision =
    evaluacion.dentroDelPresupuesto && evaluacion.alcanzaObjetivo && evaluacion.rolesFaltantes.length === 0;
  const errorIntegrantes = errors.integrantes?.message ?? errors.integrantes?.root?.message;

  // handleSubmit solo llama a esta función si Zod aprobó los datos (success: true).
  // "datos" ya viene transformado: nombre recortado e integrantes como number[].
  const guardar = async (datos: DatosEquipo) => {
    if (!sesion) return;
    setGuardado(null);
    setAsignacion(null);
    setErrorAsignar(null);
    try {
      const equipo = await crearEquipo(sesion.token, datos);
      setGuardado(equipo);
      resetField("nombre");
    } catch (error) {
      if (error instanceof ErrorApi && error.status === 401) {
        limpiarSesion(); // token vencido o inválido: hay que volver a ingresar
        setError("root.servidor", { message: "Tu sesión venció. Ingresa de nuevo para guardar." });
      } else if (error instanceof ErrorApi) {
        // Errores de validación o de reglas del servidor (400, 409…): se muestran con su mensaje.
        setError("root.servidor", { message: `La API rechazó el equipo (${error.status}): ${error.message}` });
      } else if (error instanceof ErrorFormato) {
        // interpretarEquipo rechazó el JSON: no se renderiza un equipo que no cumple el tipo Equipo.
        setError("root.servidor", {
          message: "La API respondió, pero el equipo no tiene la forma esperada (Respuesta inválida).",
        });
      } else {
        setError("root.servidor", { message: "Sin conexión con la API. Revisa tu red y vuelve a intentar." });
      }
    }
  };

  // El equipo guardado cumple la misión según las cifras que calculó el servidor (coste, potencia y roles).
  const guardadoCumple =
    guardado !== null &&
    guardado.coste <= mision.presupuesto &&
    guardado.potencia >= mision.objetivo &&
    mision.rolesRequeridos.every(rol => guardado.roles.includes(rol));

  // Mutación GraphQL asignarEquipo con el token. Los errores de GraphQL llegan con su status (401, 409, 400…)
  // y se muestran; el botón queda disponible para reintentar.
  const asignar = async () => {
    if (!sesion || !guardado || asignando) return;
    setAsignando(true);
    setErrorAsignar(null);
    try {
      setAsignacion(await asignarEquipo(sesion.token, { equipoId: guardado.id, misionId: mision.id }));
    } catch (error) {
      if (error instanceof ErrorApi && error.status === 401) {
        limpiarSesion();
        setErrorAsignar("Tu sesión venció. Ingresa de nuevo para asignar.");
      } else if (error instanceof ErrorApi && error.status === 409) {
        setErrorAsignar(`Ese equipo ya está asignado a esta misión (409: ${error.message}).`);
      } else if (error instanceof ErrorApi) {
        setErrorAsignar(`GraphQL rechazó la asignación (${error.status}): ${error.message}`);
      } else if (error instanceof ErrorFormato) {
        setErrorAsignar("La respuesta de GraphQL no tiene la forma esperada.");
      } else {
        setErrorAsignar("Sin conexión con la API. Revisa tu red y vuelve a intentar.");
      }
    } finally {
      setAsignando(false);
    }
  };

  const listo = fields.length >= 2 && cumpleMision;
  const excedido = !evaluacion.dentroDelPresupuesto;
  const icono = (cumple: boolean) => <span aria-label={cumple ? "Cumplido" : "Pendiente"}>{cumple ? "✓" : "○"}</span>;

  return (
    <aside id="equipo" className="panel-equipo" aria-label="Tu equipo">
      <div className="cabecera-equipo">
        <span>PLANIFICADOR DE MISIÓN</span>
        <span className={listo ? "estado-listo" : "estado-pendiente"}>{listo ? "Lista" : "En preparación"}</span>
      </div>
      <h2>{mision.nombre}</h2>
      {mision.descripcion && <p>{mision.descripcion}</p>}

      <div className="recordatorio-mision">
        <span>2–4 héroes</span>
        <span>Máx. {mision.presupuesto} cr.</span>
        <span>Mín. {mision.objetivo} pts</span>
        <p>
          Roles: <strong>{mision.rolesRequeridos.join(" + ")}</strong>
        </p>
      </div>
      <div className="nivel-mision">
        <span>
          Riesgo <b>{mision.riesgo ?? "Sin clasificar"}</b>
        </span>
        <span>
          Objetivo <b>{mision.objetivo} pts</b>
        </span>
      </div>

      <form className="formulario-equipo" onSubmit={handleSubmit(guardar)} noValidate>
        <fieldset
          className="campo-integrantes"
          aria-labelledby="titulo-formacion"
          aria-invalid={Boolean(errorIntegrantes)}
          aria-describedby={errorIntegrantes ? "error-integrantes" : undefined}
        >
          <div className="subtitulo-equipo">
            <h3 id="titulo-formacion">Tu formación</h3>
            <span>{fields.length}/4</span>
            <button type="button" disabled={ids.length === 0} onClick={() => despachar({ tipo: "vaciar" })}>
              Vaciar
            </button>
          </div>
          <div className="puestos">
            {puestos.map((heroe, i) =>
              heroe ? (
                <div key={fields[i]?.id ?? heroe.id}>
                  <span className="retrato-mini" role="img" aria-label={heroe.nombre} style={recorteArte(heroe)} />
                  <span className="miembro">
                    <strong>{heroe.nombre}</strong>
                    <small>
                      {heroe.rol} · {heroe.coste} cr.
                    </small>
                  </span>
                  <button
                    type="button"
                    aria-label={`Retirar a ${heroe.nombre}`}
                    onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
                  >
                    ×
                  </button>
                  {errors.integrantes?.[i]?.heroeId?.message && (
                    <p className="error-campo">{errors.integrantes[i]?.heroeId?.message}</p>
                  )}
                </div>
              ) : (
                <div key={`vacio-${i}`}>
                  <span className="plaza-vacia" aria-hidden="true">
                    +
                  </span>
                  <span>Recluta un agente</span>
                </div>
              ),
            )}
          </div>
          {errorIntegrantes && (
            <p id="error-integrantes" className="error-campo">
              {errorIntegrantes}
            </p>
          )}
        </fieldset>

        <div className={excedido ? "indicador excedido" : "indicador"}>
          <div>
            <span>Presupuesto</span>
            <strong>
              {evaluacion.coste}
              <small> / {mision.presupuesto} cr.</small>
            </strong>
          </div>
          <progress
            value={Math.min(evaluacion.coste, mision.presupuesto)}
            max={mision.presupuesto}
            aria-label="Presupuesto utilizado"
          />
        </div>
        <div className="indicador">
          <div>
            <span>Potencia del equipo</span>
            <strong>
              {evaluacion.potencia}
              <small> / {mision.objetivo}</small>
            </strong>
          </div>
          <progress
            value={Math.min(evaluacion.potencia, mision.objetivo)}
            max={mision.objetivo}
            aria-label="Potencia requerida alcanzada"
          />
        </div>
        <ul className="comprobaciones" aria-label="Requisitos de la misión">
          <li className={fields.length >= 2 ? "cumplido" : "pendiente"}>
            {icono(fields.length >= 2)}
            {fields.length} de 4 plazas · mínimo 2
          </li>
          <li className={evaluacion.dentroDelPresupuesto ? "cumplido" : "pendiente"}>
            {icono(evaluacion.dentroDelPresupuesto)}
            {evaluacion.dentroDelPresupuesto
              ? `${mision.presupuesto - evaluacion.coste} créditos disponibles`
              : `Te pasas por ${evaluacion.coste - mision.presupuesto} créditos`}
          </li>
          <li className={evaluacion.alcanzaObjetivo ? "cumplido" : "pendiente"}>
            {icono(evaluacion.alcanzaObjetivo)}
            {evaluacion.alcanzaObjetivo
              ? "Potencia suficiente"
              : `Faltan ${mision.objetivo - evaluacion.potencia} puntos de potencia`}
          </li>
          {mision.rolesRequeridos.map(rol => (
            <li key={rol} className={evaluacion.rolesFaltantes.includes(rol) ? "pendiente" : "cumplido"}>
              {icono(!evaluacion.rolesFaltantes.includes(rol))}
              {rol}
            </li>
          ))}
        </ul>

        <div className={listo ? "estado-despliegue listo" : "estado-despliegue"}>
          <span>{listo ? "LISTA PARA DESPLEGAR" : "PREPARANDO EL DESPLIEGUE"}</span>
          <p>
            {listo
              ? "Tu formación cumple todas las condiciones. Guárdala y asígnala a la misión."
              : fields.length >= 2
                ? "Puedes guardar este equipo, pero todavía no cumple esta misión (presupuesto, potencia o roles): no podrás asignarlo hasta ajustarlo."
                : "Completa los requisitos: recluta entre 2 y 4 héroes con los roles de la misión."}
          </p>
        </div>

        {sesion ? (
          <>
            <div className="campo">
              <label htmlFor="nombre-equipo">Nombre del equipo</label>
              <input
                id="nombre-equipo"
                maxLength={60}
                aria-invalid={Boolean(errors.nombre)}
                aria-describedby={errors.nombre ? "error-nombre-equipo" : undefined}
                {...register("nombre")}
              />
              {errors.nombre && (
                <p id="error-nombre-equipo" className="error-campo">
                  {errors.nombre.message}
                </p>
              )}
            </div>
            <button type="submit" className="primario" disabled={isSubmitting}>
              {isSubmitting ? "Guardando…" : "Guardar equipo"}
              <span aria-hidden="true">↗</span>
            </button>
            {guardado && (
              <p role="status" className="resultado">
                Equipo guardado: {guardado.nombre} (n.º {guardado.id}). <Link href="/equipos">Ver mis equipos</Link>
              </p>
            )}
            {errors.root?.servidor && (
              <p role="alert" className="resultado no-apto">
                {errors.root.servidor.message}
              </p>
            )}
            {guardado && (
              <div className="asignar-mision">
                <button
                  type="button"
                  className="secundario"
                  onClick={() => void asignar()}
                  disabled={!guardadoCumple || asignando || asignacion !== null}
                >
                  {asignando ? "Asignando…" : "Asignar a esta misión"}
                </button>
                {!guardadoCumple && (
                  <p role="note" className="nota">
                    «{guardado.nombre}» no cumple esta misión (presupuesto, potencia o roles). Ajusta la formación y
                    guarda otro equipo para asignarlo.
                  </p>
                )}
                {asignacion && (
                  <p role="status" className="resultado">
                    Equipo asignado a {mision.nombre} (asignación n.º {asignacion.id}).{" "}
                    <Link href="/equipos">Ver en Mis equipos</Link>
                  </p>
                )}
                {errorAsignar && (
                  <p role="alert" className="resultado no-apto">
                    {errorAsignar}
                  </p>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="invitacion">
            <Link href={`/ingresar?volver=/formacion/${mision.id}`}>Ingresa</Link> para guardar tu equipo.
          </p>
        )}
        <small className="nota">La formación permanece en esta sesión hasta que la guardes en tu cuenta.</small>
      </form>
    </aside>
  );
}
