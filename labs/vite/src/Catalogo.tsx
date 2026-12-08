import { useEffect, useState } from "react";
import type { Heroe } from "@dominio/tipos";
import { filtrarHeroes } from "@dominio/filtrar";
import { buscarHeroe, evaluarMision, resumirEquipo } from "@dominio/resumir";
import { MAXIMO_INTEGRANTES, sumarCreditos } from "@dominio/reclutar";
import { etiquetaMision } from "@dominio/etiqueta";
import { ROLES, actualizarConsulta, leerFiltros } from "@dominio/filtros";
import { useCatalogo } from "./useCatalogo";
import { useEquipo } from "./equipoContexto";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { NombreEquipo } from "./NombreEquipo";
import { EstadoCatalogo } from "./EstadoCatalogo";

type Props = {
  url: string;
  misionId: number | null;
  onCambiarMision: (id: number | null) => void;
};

export function Catalogo({ url, misionId, onCambiarMision }: Props) {
  const { carga, misiones, reintentar } = useCatalogo(url); // estado remoto
  const [filtros, setFiltros] = useState(() => leerFiltros(location.search)); // estado en la URL
  const { ids, despachar } = useEquipo(); // estado global (Context + reducer)

  // Cada cambio de filtro se escribe en la URL: se puede copiar el enlace y compartirlo.
  useEffect(() => {
    const consulta = actualizarConsulta(location.search, filtros.nombre, filtros.rol);
    history.replaceState(null, "", consulta ? `?${consulta}` : location.pathname);
  }, [filtros]);

  const heroes = carga.estado === "listo" ? carga.datos : [];
  // El Context guarda solo IDs; aquí se convierten en héroes con find.
  const equipo = ids.map(id => buscarHeroe(heroes, id)).filter((heroe): heroe is Heroe => heroe !== undefined);

  const alternarHeroe = (heroe: Heroe) =>
    despachar(ids.includes(heroe.id) ? { tipo: "retirar", id: heroe.id } : { tipo: "añadir", id: heroe.id });

  const visibles = filtrarHeroes(heroes, filtros.nombre).filter(heroe => !filtros.rol || heroe.rol === filtros.rol);
  const resumen = resumirEquipo(equipo);
  const creditos = sumarCreditos(...equipo.map(heroe => heroe.coste));
  const completo = ids.length >= MAXIMO_INTEGRANTES;
  const mision = misiones.find(m => m.id === misionId);
  const evaluacion = mision ? evaluarMision(equipo, mision) : null;
  const etiqueta = etiquetaMision(mision);
  const objetivo = mision?.objetivo;

  // Carga y error usan el componente reutilizable EstadoCatalogo.
  if (carga.estado !== "listo") {
    return (
      <EstadoCatalogo
        estado={carga.estado}
        heroes={[]}
        error={carga.estado === "error" ? carga.mensaje : undefined}
        onReintentar={reintentar}
        onSeleccionar={() => {}}
      />
    );
  }

  return (
    <>
      <section className="panel" aria-label="Resumen del equipo">
        <label className="buscador">
          Misión
          <select
            value={misionId ?? ""}
            onChange={evento => onCambiarMision(evento.target.value ? Number(evento.target.value) : null)}
          >
            <option value="">Sin misión</option>
            {misiones.map(m => (
              <option key={m.id} value={m.id}>
                {m.nombre}
              </option>
            ))}
          </select>
        </label>
        <p>
          Misión: <strong>{etiqueta.nombre}</strong>
        </p>
        <p aria-live="polite" className="elegido">
          Equipo ({equipo.length}/{MAXIMO_INTEGRANTES}):{" "}
          <strong>{equipo.length > 0 ? equipo.map(heroe => heroe.nombre).join(", ") : "vacío"}</strong>
        </p>
        <p>
          Coste: <strong>{creditos}</strong> / {etiqueta.presupuesto} créditos
        </p>
        <p>
          Potencia: <strong>{resumen.potencia}</strong>
          {objetivo !== undefined && <> / {objetivo} mínima</>}
        </p>
        <p>
          Roles: <strong>{resumen.roles.length > 0 ? resumen.roles.join(", ") : "ninguno"}</strong>
        </p>
        {evaluacion && (
          <ul className="requisitos">
            <li>{evaluacion.dentroDelPresupuesto ? "✅" : "❌"} Dentro del presupuesto</li>
            <li>{evaluacion.alcanzaObjetivo ? "✅" : "❌"} Alcanza la potencia mínima</li>
            <li>
              {evaluacion.cubreRoles
                ? "✅ Cubre los roles"
                : `❌ Faltan roles: ${evaluacion.rolesFaltantes.join(", ")}`}
            </li>
          </ul>
        )}
        <NombreEquipo />
        <button
          type="button"
          className="vaciar"
          disabled={ids.length === 0}
          onClick={() => despachar({ tipo: "vaciar" })}
        >
          Vaciar equipo
        </button>
      </section>

      <div className="filtros">
        <label className="buscador">
          Buscar héroe
          <input
            type="search"
            value={filtros.nombre}
            placeholder="Ej: Bruma"
            onChange={evento => setFiltros({ ...filtros, nombre: evento.target.value })}
          />
        </label>
        <label className="buscador">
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
      <h2>
        {visibles.length} de {heroes.length} héroes disponibles
      </h2>
      <div className="catalogo">
        {visibles.map(heroe => {
          const enEquipo = ids.includes(heroe.id);
          return (
            <TarjetaHeroe
              key={heroe.id}
              heroe={heroe}
              onReclutar={alternarHeroe}
              seleccionada={enEquipo}
              bloqueada={completo && !enEquipo}
            />
          );
        })}
      </div>
      {visibles.length === 0 && <p>No hay héroes con esos filtros.</p>}
    </>
  );
}
