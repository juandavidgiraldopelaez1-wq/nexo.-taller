"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import { useSesion } from "../context/sesion";
import { ErrorApi } from "../lib/http";
import { obtenerMision } from "../lib/misionesPropias";
import { VistaFormacion } from "./VistaFormacion";

type Props = {
  id: number;
  heroes: Heroe[];
};

type Estado =
  | { estado: "cargando" }
  | { estado: "lista"; mision: Mision }
  | { estado: "no-existe" }
  | { estado: "error"; mensaje: string };

// Misión que no está entre las comunes: puede ser una que publicó esta cuenta (coordinador).
// La API solo la entrega con el token, así que se pide desde el navegador con la sesión en memoria.
export function FormacionPropia({ id, heroes }: Props) {
  const { sesion } = useSesion();
  const token = sesion?.token;
  const [resultado, setResultado] = useState<{ token: string; datos: Estado } | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!token) return;
    let vigente = true;
    obtenerMision(id, token)
      .then(mision => vigente && setResultado({ token, datos: { estado: "lista", mision } }))
      .catch((error: unknown) => {
        if (!vigente) return;
        const datos: Estado =
          error instanceof ErrorApi && error.status === 404
            ? { estado: "no-existe" }
            : {
                estado: "error",
                mensaje: error instanceof ErrorApi ? `${error.message} (${error.status})` : "Sin conexión con la API.",
              };
        setResultado({ token, datos });
      });
    return () => {
      vigente = false;
    };
  }, [id, token, intento]);

  if (!token) {
    return (
      <main className="pagina estado-pagina">
        <p className="kicker">Misión privada</p>
        <h1>Ingresa para ver esta misión</h1>
        <p>
          Si la publicaste tú, solo tu cuenta puede verla. Ingresa con la cuenta coordinadora que la creó y vuelve a
          abrirla.
        </p>
        <Link href={`/ingresar?volver=/formacion/${id}`} className="boton-primario">
          Ingresar
        </Link>
      </main>
    );
  }

  const estado: Estado = resultado?.token === token ? resultado.datos : { estado: "cargando" };

  if (estado.estado === "lista") {
    return <VistaFormacion mision={estado.mision} numero={String(estado.mision.id).padStart(2, "0")} heroes={heroes} />;
  }

  return (
    <main className="pagina estado-pagina">
      {estado.estado === "cargando" && (
        <p role="status" className="carga-pagina">
          Cargando tu misión…
        </p>
      )}
      {estado.estado === "no-existe" && (
        <>
          <p className="kicker">Misión no encontrada</p>
          <h1>Esta misión no existe o es de otra cuenta</h1>
          <p>La API responde 404 a las misiones ajenas: solo su creador puede verlas y asignarles equipos.</p>
          <Link href="/" className="boton-primario">
            ← Volver a la campaña
          </Link>
        </>
      )}
      {estado.estado === "error" && (
        <>
          <h1>No pudimos cargar la misión</h1>
          <p role="alert">{estado.mensaje}</p>
          <button type="button" className="boton-primario" onClick={() => setIntento(n => n + 1)}>
            Reintentar
          </button>
        </>
      )}
    </main>
  );
}
