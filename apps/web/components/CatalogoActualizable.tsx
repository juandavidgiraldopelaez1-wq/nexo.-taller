"use client";

import { useState } from "react";
import type { Heroe } from "@dominio/tipos";
import { cacheCatalogo, contarCargas } from "../lib/catalogoCliente";
import { FiltrosCatalogo } from "./FiltrosCatalogo";

type Props = { heroesIniciales: Heroe[] };
type Fuente = "servidor" | "cache" | "api";

// El catálogo llega primero del servidor (SSR). Desde el navegador se puede volver a leer con la caché
// (sin petición si ya está cargado) o actualizar, que invalida la caché y fuerza una petición nueva.
export function CatalogoActualizable({ heroesIniciales }: Props) {
  const [heroes, setHeroes] = useState(heroesIniciales);
  const [fuente, setFuente] = useState<Fuente>("servidor");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detalle, setDetalle] = useState("");

  const leer = async (invalidar: boolean) => {
    setOcupado(true);
    setError(null);
    if (invalidar) cacheCatalogo.invalidar();
    const antes = contarCargas();
    const inicio = performance.now();
    try {
      const datos = await cacheCatalogo.obtener();
      const ms = Math.round(performance.now() - inicio);
      const huboPeticion = contarCargas() > antes;
      setHeroes(datos);
      setFuente(huboPeticion ? "api" : "cache");
      setDetalle(`${huboPeticion ? "Petición a la API" : "Sin petición (caché)"} · ${ms} ms · cargas reales: ${contarCargas()}`);
    } catch (fallo) {
      setError(`No se pudo cargar el catálogo: ${fallo instanceof Error ? fallo.message : "error de red"}. Vuelve a intentar.`);
    } finally {
      setOcupado(false);
    }
  };

  const textoFuente = { servidor: "servidor (SSR)", cache: "caché del navegador", api: "API (petición nueva)" }[fuente];

  return (
    <>
      <div className="acciones-catalogo">
        <button type="button" onClick={() => void leer(false)} disabled={ocupado}>
          Leer catálogo
        </button>
        <button type="button" onClick={() => void leer(true)} disabled={ocupado}>
          {ocupado ? "Actualizando…" : "Actualizar"}
        </button>
        <p aria-live="polite">
          Datos desde: <strong>{textoFuente}</strong>
          {detalle && ` · ${detalle}`}
        </p>
        {error && <p role="alert">{error}</p>}
      </div>
      <FiltrosCatalogo heroes={heroes} />
    </>
  );
}