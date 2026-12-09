"use client";

import { useEffect, useState } from "react";
import type { Mision } from "@dominio/tipos";
import { esquemaMision, validarMisiones } from "@dominio/estado";
import { useSesion } from "../context/sesion";
import { ErrorFormato, pedirJSON } from "./http";

// Según la guía de la API v2: las misiones que publica un coordinador SOLO las ve su cuenta.
// Sin token, /catalogo y /misiones devuelven las misiones comunes; con «Authorization: Bearer <token>»
// devuelven también las propias. El servidor de Next no conoce el token (vive en memoria del navegador),
// así que estas consultas se hacen en el cliente, después de iniciar sesión.

// Catálogo con el token: las misiones comunes más las propias.
export async function obtenerMisionesConToken(token: string): Promise<Mision[]> {
  return validarMisiones(await pedirJSON("/catalogo", {}, token));
}

// Una misión por id con el token. Una misión ajena o inexistente responde 404 (ErrorApi).
export async function obtenerMision(id: number, token: string): Promise<Mision> {
  const resultado = esquemaMision.safeParse(await pedirJSON(`/misiones/${id}`, {}, token));
  if (!resultado.success) throw new ErrorFormato();
  return resultado.data;
}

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
