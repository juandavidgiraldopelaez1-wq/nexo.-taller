"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cerrarSesion, obtenerUsuarioActual, type Sesion, type Usuario } from "../lib/autenticacion";
import { listarEquipos } from "../lib/equipos";
import { ErrorApi } from "../lib/http";

export type { Sesion, Usuario };

type ValorSesion = {
  sesion: Sesion | null;
  aviso: string | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: (aviso?: string) => void;
  salir: () => Promise<void>;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La API docente pide guardar el token solo en memoria: nada de localStorage ni cookies.
// Al recargar, la persona vuelve a iniciar sesión; sus equipos siguen guardados en la API.
export function SesionProveedor({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // Token vigente en este instante. Sirve para ignorar respuestas que llegan tarde:
  // si la sesión ya se cerró o cambió, esa respuesta no vuelve a conectar a nadie.
  const tokenActual = useRef<string | null>(null);

  const guardarSesion = useCallback((nueva: Sesion) => {
    tokenActual.current = nueva.token;
    setSesion(nueva);
    setAviso(null);
  }, []);

  const limpiarSesion = useCallback((motivo?: string) => {
    tokenActual.current = null;
    setSesion(null);
    setAviso(motivo ?? null);
  }, []);

  const token = sesion?.token;

  // GET /auth/me al iniciar sesión y cada vez que la ventana vuelve a tener el foco:
  // confirma el usuario y su rol con el servidor y detecta un token vencido o revocado (401).
  useEffect(() => {
    if (!token) return;
    const verificar = async () => {
      try {
        const usuario = await obtenerUsuarioActual(token);
        if (tokenActual.current !== token) return; // respuesta tardía de una sesión anterior
        setSesion(actual => (actual && actual.token === token ? { ...actual, usuario } : actual));
      } catch (error) {
        if (tokenActual.current !== token) return;
        if (error instanceof ErrorApi && error.status === 401) {
          limpiarSesion("Tu sesión venció o fue cerrada. Ingresa de nuevo.");
          router.push("/ingresar");
        }
        // Un fallo de red aquí no cierra la sesión: la siguiente petición lo volverá a intentar.
      }
    };
    void verificar();
    const alVolver = () => void verificar();
    window.addEventListener("focus", alVolver);
    return () => window.removeEventListener("focus", alVolver);
  }, [token, limpiarSesion, router]);

  // POST /auth/logout. Si responde 204 (o 401: el token ya no servía) limpia la sesión local.
  // Si falla la red, lanza el error sin limpiar: la cabecera lo muestra y permite reintentar.
  const salir = useCallback(async () => {
    const tokenAnterior = tokenActual.current;
    if (!tokenAnterior) return;
    try {
      await cerrarSesion(tokenAnterior);
    } catch (error) {
      if (error instanceof ErrorApi && error.status === 401) {
        limpiarSesion("Tu sesión ya había vencido. Se cerró en este navegador.");
        return;
      }
      throw error;
    }
    limpiarSesion("Sesión cerrada en el servidor.");
    // Prueba de revocación: el token anterior ya no debe acceder a los equipos privados.
    try {
      await listarEquipos(tokenAnterior);
    } catch (error) {
      if (error instanceof ErrorApi && error.status === 401) {
        setAviso("Sesión cerrada en el servidor. Comprobado: el token anterior ya no accede a tus equipos (401).");
      }
    }
  }, [limpiarSesion]);

  const valor = useMemo(
    () => ({ sesion, aviso, guardarSesion, limpiarSesion, salir }),
    [sesion, aviso, guardarSesion, limpiarSesion, salir],
  );

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}