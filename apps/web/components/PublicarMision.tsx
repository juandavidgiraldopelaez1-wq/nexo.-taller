"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useSesion } from "../context/sesion";
import { ErrorApi, ErrorFormato } from "../lib/http";
import { publicarMision, ROLES_MISION, type Lugar } from "../lib/misiones";
import { validarMision, type ErrorMision } from "@dominio/validarMision";

type Props = { lugares: Lugar[] };
type Errores = Partial<Record<"nombre" | "lugarId" | "presupuesto" | "objetivo" | "rolesRequeridos", string>>;
type Aviso = { tipo: "exito" | "error"; texto: string } | null;


const MENSAJES: Record<ErrorMision, [keyof Errores, string]> = {
  NOMBRE: ["nombre", "El nombre no puede quedar vacío (NOMBRE)."],
  PRESUPUESTO: ["presupuesto", "El presupuesto es un entero de 1 a 1000 (PRESUPUESTO)."],
  OBJETIVO: ["objetivo", "El objetivo es un entero de 1 a 400 (OBJETIVO)."],
  ROLES: ["rolesRequeridos", "Usa solo Vanguardia, Control o Soporte, sin repetir (ROLES)."],
};


function validar(nombre: string, presupuesto: number, objetivo: number, roles: string[], lugarId: number): Errores {
  const errores: Errores = {};
  for (const codigo of validarMision({ nombre, presupuesto, objetivo, rolesRequeridos: roles })) {
    const [campo, mensaje] = MENSAJES[codigo];
    errores[campo] = mensaje;
  }
  if (!errores.nombre && (nombre.length < 3 || nombre.length > 60)) {
    errores.nombre = "El nombre debe tener de 3 a 60 caracteres.";
  }
  if (!Number.isInteger(lugarId) || lugarId < 1) errores.lugarId = "Elige un lugar.";
  if (!errores.rolesRequeridos && roles.length === 0) errores.rolesRequeridos = "Marca al menos un rol.";
  return errores;
}


export function PublicarMision({ lugares }: Props) {
  const { sesion, limpiarSesion } = useSesion();
  const [nombre, setNombre] = useState("");
  const [lugarId, setLugarId] = useState(lugares[0]?.id ?? 0);
  const [presupuesto, setPresupuesto] = useState("100");
  const [objetivo, setObjetivo] = useState("180");
  const [roles, setRoles] = useState<string[]>([]);
  const [errores, setErrores] = useState<Errores>({});
  const [aviso, setAviso] = useState<Aviso>(null);
  const [enviando, setEnviando] = useState(false);
  const [publicada, setPublicada] = useState<number | null>(null);

  if (!sesion) {
    return (
      <p>
        <Link href="/ingresar?volver=/coordinacion">Ingresa</Link> con tu cuenta coordinadora para publicar misiones.
      </p>
    );
  }

  const alternarRol = (rol: string) =>
    setRoles(actuales => (actuales.includes(rol) ? actuales.filter(r => r !== rol) : [...actuales, rol]));

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (enviando) return;
    const datos = {
      nombre: nombre.trim(),
      lugarId,
      presupuesto: Number(presupuesto),
      objetivo: Number(objetivo),
      rolesRequeridos: ROLES_MISION.filter(rol => roles.includes(rol)), // sin repetidos y en orden fijo
    };
    const encontrados = validar(datos.nombre, datos.presupuesto, datos.objetivo, datos.rolesRequeridos, datos.lugarId);
    setErrores(encontrados);
    setAviso(null);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      const mision = await publicarMision(sesion.token, datos);
      setAviso({ tipo: "exito", texto: `Misión publicada: n.º ${mision.id} · ${mision.nombre}.` });
      setPublicada(mision.id);
      setNombre("");
      setRoles([]);
    } catch (error) {
      if (error instanceof ErrorApi && error.status === 403) {
        setAviso({
          tipo: "error",
          texto: "Acceso denegado: solo una cuenta coordinadora puede publicar misiones (403).",
        });
      } else if (error instanceof ErrorApi && error.status === 401) {
        limpiarSesion("Tu sesión venció. Ingresa de nuevo.");
      } else if (error instanceof ErrorApi) {
        setAviso({ tipo: "error", texto: `La API rechazó la misión (${error.status}): ${error.message}` });
      } else if (error instanceof ErrorFormato) {
        setAviso({ tipo: "error", texto: "La API respondió con un formato inesperado (Respuesta inválida)." });
      } else {
        setAviso({ tipo: "error", texto: "Sin conexión con la API. Revisa tu red y vuelve a intentar." });
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      {sesion.usuario.rol !== "coordinador" && (
        <p role="note">
          Tu cuenta es <strong>operadora</strong>. Puedes intentar publicar, pero la API responderá 403 (acceso
          denegado).
        </p>
      )}

      <form className="formulario-mision" onSubmit={evento => void enviar(evento)} noValidate aria-busy={enviando}>
        <div className="campo">
          <label htmlFor="mision-nombre">Nombre de la misión</label>
          <input
            id="mision-nombre"
            value={nombre}
            maxLength={60}
            onChange={evento => setNombre(evento.target.value)}
            aria-invalid={Boolean(errores.nombre)}
            aria-describedby={errores.nombre ? "error-mision-nombre" : undefined}
          />
          {errores.nombre && (
            <p id="error-mision-nombre" className="error-campo">
              {errores.nombre}
            </p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="mision-lugar">Lugar</label>
          <select id="mision-lugar" value={lugarId} onChange={evento => setLugarId(Number(evento.target.value))}>
            {lugares.map(lugar => (
              <option key={lugar.id} value={lugar.id}>
                {lugar.nombre}
              </option>
            ))}
          </select>
          {errores.lugarId && <p className="error-campo">{errores.lugarId}</p>}
        </div>

        <div className="campo">
          <label htmlFor="mision-presupuesto">Presupuesto (1 a 1000)</label>
          <input
            id="mision-presupuesto"
            type="number"
            min={1}
            max={1000}
            value={presupuesto}
            onChange={evento => setPresupuesto(evento.target.value)}
            aria-invalid={Boolean(errores.presupuesto)}
            aria-describedby={errores.presupuesto ? "error-mision-presupuesto" : undefined}
          />
          {errores.presupuesto && (
            <p id="error-mision-presupuesto" className="error-campo">
              {errores.presupuesto}
            </p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="mision-objetivo">Objetivo de potencia (1 a 400)</label>
          <input
            id="mision-objetivo"
            type="number"
            min={1}
            max={400}
            value={objetivo}
            onChange={evento => setObjetivo(evento.target.value)}
            aria-invalid={Boolean(errores.objetivo)}
            aria-describedby={errores.objetivo ? "error-mision-objetivo" : undefined}
          />
          {errores.objetivo && (
            <p id="error-mision-objetivo" className="error-campo">
              {errores.objetivo}
            </p>
          )}
        </div>

        <fieldset className="campo">
          <legend>Roles requeridos</legend>
          {ROLES_MISION.map(rol => (
            <label key={rol}>
              <input type="checkbox" checked={roles.includes(rol)} onChange={() => alternarRol(rol)} /> {rol}
            </label>
          ))}
          {errores.rolesRequeridos && <p className="error-campo">{errores.rolesRequeridos}</p>}
        </fieldset>

        {aviso && <p role={aviso.tipo === "exito" ? "status" : "alert"}>{aviso.texto}</p>}
        {aviso?.tipo === "exito" && publicada !== null && (
          <p>
            {/* Navegación del cliente: la sesión sigue abierta y la misión propia se carga con el token. */}
            <Link href={`/formacion/${publicada}`}>Abrir la misión en la sala de mando ↗</Link> ·{" "}
            <Link href="/#misiones">Verla en la campaña</Link>
          </p>
        )}

        <button type="submit" className="boton-primario" disabled={enviando}>
          {enviando ? "Publicando…" : "Publicar misión"}
        </button>
      </form>
    </>
  );
}