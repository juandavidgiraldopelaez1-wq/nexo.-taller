"use client";

import { useEffect, useState } from "react";
import type { Mision } from "@dominio/tipos";
import { useSesion } from "../context/sesion";
import { obtenerMisionesConToken } from "./misionesApi";

// El servidor de Next no conoce el token (vive en memoria del navegador), así que las misiones
// propias del coordinador se piden en el cliente, después de iniciar sesión (ver lib/misionesApi.ts).

// Hook: empieza con las misiones que mandó el servidor (las comunes) y, si hay sesión,
// las reemplaza por las que devuelve la API con el token. Si la consulta falla, se quedan las comunes.
export function useMisiones(iniciales: Mision[]): Mision[] {
  const { sesion } = useSesion();
  const token = sesion?.token;
  const [conToken, setConToken] = useState<{ token: string; misiones: Mision[] } | null>(null);

  useEffect(() => {
    if (!token) return;
    let vigente = true;
    obtenerMisionesConToken(token)
      .then(misiones => {
        if (vigente) setConToken({ token, misiones });
      })
      .catch(() => {
        // Sin conexión o respuesta inválida: se muestran las misiones comunes.
      });
    return () => {
      vigente = false;
    };
  }, [token]);

  return token && conToken?.token === token ? conToken.misiones : iniciales;
}
