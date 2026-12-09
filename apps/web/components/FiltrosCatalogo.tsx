"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Heroe } from "@dominio/tipos";
import { filtrarHeroes } from "@dominio/filtrar";
import { ROLES, actualizarConsulta, leerFiltros } from "@dominio/filtros";
import { useEquipo } from "../context/equipo";
import { TarjetaHeroe } from "./TarjetaHeroe";
import "./FiltrosCatalogo.css";

type Orden = "nombre" | "potencia" | "coste";

type Props = {
  heroes: Heroe[];
  // En la formación: tarjetas de cuerpo completo y el filtro «Dentro del presupuesto».
  variante?: "retrato" | "cuerpo";
  presupuesto?: number;
  kicker?: string;
  titulo?: string;
};

const potencia = (h: Heroe) => (h.fuerza + h.inteligencia + h.velocidad) / 3;

const ORDENES: Record<Orden, (a: Heroe, b: Heroe) => number> = {
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
  potencia: (a, b) => potencia(b) - potencia(a),
  coste: (a, b) => a.coste - b.coste,
};

// Componente CLIENTE: recibe los héroes que cargó el servidor y filtra en el navegador,
// sin volver a pedir datos. Nombre y rol se guardan en la URL para poder compartirlos.
export function FiltrosCatalogo({
  heroes,
  variante = "retrato",
  presupuesto,
  kicker = "FILTRAR Y ORDENAR",
  titulo = "Busca un agente",
}: Props) {
  const parametros = useSearchParams();
  const { ids } = useEquipo();
  const [filtros, setFiltros] = useState(() => leerFiltros(parametros.toString()));
  const [orden, setOrden] = useState<Orden>("nombre");
  const [soloPresupuesto, setSoloPresupuesto] = useState(false);

  // replaceState cambia la URL sin pedir otra vez la página al servidor.
  useEffect(() => {
    const consulta = actualizarConsulta(window.location.search, filtros.nombre, filtros.rol);
    window.history.replaceState(null, "", consulta ? `?${consulta}` : window.location.pathname);
  }, [filtros]);

  // Créditos que quedan: el presupuesto de la misión menos lo que ya cuesta la formación.
  const gastado = heroes.filter(h => ids.includes(h.id)).reduce((total, h) => total + h.coste, 0);
  const restante = (presupuesto ?? 0) - gastado;
  const texto = filtros.nombre.trim().toLowerCase();

  const visibles = heroes
    .filter(h => filtrarHeroes([h], filtros.nombre).length > 0 || (h.poder ?? "").toLowerCase().includes(texto))
    .filter(h => !filtros.rol || h.rol === filtros.rol)
    .filter(h => !soloPresupuesto || ids.includes(h.id) || h.coste <= restante)
    .sort(ORDENES[orden]);

  return (
    <section id="heroes" className="arsenal" aria-labelledby="titulo-arsenal" tabIndex={-1}>
      <div className="titulo-arsenal">
        <div>
          <p className="kicker">{kicker}</p>
          <h2 id="titulo-arsenal">{titulo}</h2>
        </div>
        <span className="conteo" aria-live="polite">
          {visibles.length} / {heroes.length} agentes
        </span>
      </div>

      <div className="filtros">
        <label>
          Buscar agente
          <input
            type="search"
            value={filtros.nombre}
            placeholder="Buscar por nombre o poder…"
            onChange={evento => setFiltros({ ...filtros, nombre: evento.target.value })}
          />
        </label>
        <label>
          Ordenar por
          <select value={orden} onChange={evento => setOrden(evento.target.value as Orden)}>
            <option value="nombre">Nombre A–Z</option>
            <option value="potencia">Mayor potencia</option>
            <option value="coste">Menor coste</option>
          </select>
        </label>
      </div>

      <div className="barra-catalogo">
        <div className="roles" role="group" aria-label="Filtrar especialidad">
          {["", ...ROLES].map(rol => (
            <button
              key={rol || "todos"}
              type="button"
              aria-pressed={filtros.rol === rol}
              onClick={() => setFiltros({ ...filtros, rol })}
            >
              {rol || "Todos"}
            </button>
          ))}
        </div>
        {presupuesto !== undefined && (
          <label className="check-filtro">
            <input type="checkbox" checked={soloPresupuesto} onChange={e => setSoloPresupuesto(e.target.checked)} />
            Dentro del presupuesto
          </label>
        )}
      </div>

      {visibles.length === 0 ? (
        <p className="sin-resultados">No hay héroes con esos filtros.</p>
      ) : (
        <div className={`heroes ${variante === "cuerpo" ? "heroes-formacion" : ""}`}>
          {visibles.map(heroe => (
            <TarjetaHeroe key={heroe.id} heroe={heroe} variante={variante} />
          ))}
        </div>
      )}
    </section>
  );
}
