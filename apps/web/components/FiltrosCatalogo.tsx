"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Heroe } from "@dominio/tipos";
import { filtrarHeroes } from "@dominio/filtrar";
import { ROLES, actualizarConsulta, leerFiltros } from "@dominio/filtros";
import { EnlaceHeroe } from "./EnlaceHeroe";

type Props = {
  heroes: Heroe[];
};

// Componente CLIENTE: recibe los héroes que cargó el servidor y filtra en el navegador,
// sin volver a pedir datos. Los filtros se guardan en la URL para poder compartirlos.
export function FiltrosCatalogo({ heroes }: Props) {
  const parametros = useSearchParams();
  const [filtros, setFiltros] = useState(() => leerFiltros(parametros.toString()));

  // replaceState cambia la URL sin pedir otra vez la página al servidor.
  useEffect(() => {
    const consulta = actualizarConsulta(window.location.search, filtros.nombre, filtros.rol);
    window.history.replaceState(null, "", consulta ? `?${consulta}` : window.location.pathname);
  }, [filtros]);

  const visibles = filtrarHeroes(heroes, filtros.nombre).filter(heroe => !filtros.rol || heroe.rol === filtros.rol);

  return (
    <section aria-labelledby="titulo-filtros">
      <h2 id="titulo-filtros">Buscar héroes</h2>
      <div className="filtros">
        <label>
          Nombre
          <input
            type="search"
            value={filtros.nombre}
            placeholder="Ej: Bruma"
            onChange={evento => setFiltros({ ...filtros, nombre: evento.target.value })}
          />
        </label>
        <label>
          Rol
          <select value={filtros.rol} onChange={evento => setFiltros({ ...filtros, rol: evento.target.value })}>
            <option value="">Todos</option>
            {ROLES.map(rol => (
              <option key={rol} value={rol}>
                {rol}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p aria-live="polite">
        {visibles.length} de {heroes.length} héroes
      </p>
      {visibles.length === 0 ? (
        <p>No hay héroes con esos filtros.</p>
      ) : (
        <ul className="indice-heroes">
          {visibles.map(heroe => (
            <li key={heroe.id}>
              <EnlaceHeroe heroe={heroe} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}