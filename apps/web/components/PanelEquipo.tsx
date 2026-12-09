"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Heroe, Mision } from "@dominio/tipos";
import { buscarHeroe, evaluarMision } from "@dominio/resumir";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo, type Equipo } from "../lib/equipos";
import { formularioEquipoSchema, type DatosEquipo, type ValoresFormularioEquipo } from "../lib/formulario";
import { ErrorApi, ErrorFormato } from "../lib/http";
import { Pendiente } from "./Pendiente";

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
  const cumpleMision = evaluacion.dentroDelPresupuesto && evaluacion.alcanzaObjetivo && evaluacion.rolesFaltantes.length === 0;
  const errorIntegrantes = errors.integrantes?.message ?? errors.integrantes?.root?.message;

  // handleSubmit solo llama a esta función si Zod aprobó los datos (success: true).
  // "datos" ya viene transformado: nombre recortado e integrantes como number[].
  const guardar = async (datos: DatosEquipo) => {
    if (!sesion) return;
    setGuardado(null);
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

  return (
    <aside id="equipo" className="panel-equipo" aria-label="Tu equipo">
      <div className="cabecera-equipo">
        <span>PLANIFICADOR DE MISIÓN</span>
      </div>
      <h2>{mision.nombre}</h2>
      {mision.descripcion && <p>{mision.descripcion}</p>}

      <form className="formulario-equipo" onSubmit={handleSubmit(guardar)} noValidate>
        <fieldset
          className="campo-integrantes"
          aria-invalid={Boolean(errorIntegrantes)}
          aria-describedby={errorIntegrantes ? "error-integrantes" : undefined}
        >
          <legend className="subtitulo-equipo">
            <span>Tu formación</span> <span>{fields.length}/4</span>
          </legend>
          <button type="button" disabled={ids.length === 0} onClick={() => despachar({ tipo: "vaciar" })}>
            Vaciar
          </button>
          <div className="puestos">
            {puestos.map((heroe, i) =>
              heroe ? (
                <div key={fields[i]?.id ?? heroe.id}>
                  <span>{heroe.nombre}</span>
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
                  <span className="plaza-vacia">+</span>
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
          <li className={fields.length >= 2 ? "cumplido" : "pendiente"}>
            {fields.length >= 2 ? "✓" : "○"} {fields.length} de 4 plazas · mínimo 2
          </li>
          <li className={evaluacion.dentroDelPresupuesto ? "cumplido" : "pendiente"}>
            {evaluacion.dentroDelPresupuesto
              ? `✓ ${mision.presupuesto - evaluacion.coste} créditos disponibles`
              : `○ Te pasas por ${evaluacion.coste - mision.presupuesto} créditos`}
          </li>
          <li className={evaluacion.alcanzaObjetivo ? "cumplido" : "pendiente"}>
            {evaluacion.alcanzaObjetivo
              ? "✓ Potencia suficiente"
              : `○ Faltan ${mision.objetivo - evaluacion.potencia} puntos de potencia`}
          </li>
          {mision.rolesRequeridos.map(rol => (
            <li key={rol} className={evaluacion.rolesFaltantes.includes(rol) ? "pendiente" : "cumplido"}>
              {evaluacion.rolesFaltantes.includes(rol) ? `○ Falta ${rol}` : `✓ ${rol}`}
            </li>
          ))}
        </ul>
        {fields.length >= 2 && !cumpleMision && (
          <p className="aviso-mision" role="note">
            Puedes guardar este equipo, pero todavía no cumple esta misión (presupuesto, potencia o roles): no podrás
            asignarlo hasta ajustarlo.
          </p>
        )}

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
            <button type="submit" className="boton-primario" disabled={isSubmitting}>
              {isSubmitting ? "Guardando…" : "Guardar equipo"}
            </button>
            {guardado && (
              <p role="status">
                Equipo guardado: {guardado.nombre} (n.º {guardado.id}). <Link href="/equipos">Ver mis equipos</Link>
              </p>
            )}
            {errors.root?.servidor && <p role="alert">{errors.root.servidor.message}</p>}
          </>
        ) : (
          <p>
            <Link href={`/ingresar?volver=/formacion/${mision.id}`}>Ingresa</Link> para guardar tu equipo.
          </p>
        )}
      </form>

      <Pendiente pasos={[22]} titulo="Asignar a la misión">
        Asigna el equipo guardado a esta misión con asignarEquipo por GraphQL (paso 22).
      </Pendiente>
    </aside>
  );
}