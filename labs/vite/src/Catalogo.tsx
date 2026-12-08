import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { evaluarMision, resumirEquipo } from "../../../packages/dominio/resumir";
import { MAXIMO_INTEGRANTES, sumarCreditos } from "../../../packages/dominio/reclutar";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { useCatalogo } from "./useCatalogo";
import { TarjetaHeroe } from "./TarjetaHeroe";

type Props = {
  url: string;
  equipo: Heroe[];
  onAlternar: (heroe: Heroe) => void;
  misionId: number | null;
  onCambiarMision: (id: number | null) => void;
};

export function Catalogo({ url, equipo, onAlternar, misionId, onCambiarMision }: Props) {
  const { carga, misiones, reintentar } = useCatalogo(url);
  const [busqueda, setBusqueda] = useState("");

  const visibles = carga.estado === "listo" ? filtrarHeroes(carga.datos, busqueda) : [];
  const resumen = resumirEquipo(equipo);
  const creditos = sumarCreditos(...equipo.map(heroe => heroe.coste));
  const completo = equipo.length >= MAXIMO_INTEGRANTES;
  const mision = misiones.find(m => m.id === misionId);
  const evaluacion = mision ? evaluarMision(equipo, mision) : null;
  const etiqueta = etiquetaMision(mision);
  const objetivo = mision?.objetivo;

  if (carga.estado === "cargando") return <p role="status">Buscando héroes…</p>;

  if (carga.estado === "error") {
    return <div role="alert">
      <p>{carga.mensaje}</p>
      <button onClick={reintentar}>Reintentar</button>
    </div>;
  }

  return <>
    <section className="panel" aria-label="Resumen del equipo">
      <label className="buscador">
        Misión
        <select value={misionId ?? ""} onChange={evento => onCambiarMision(evento.target.value ? Number(evento.target.value) : null)}>
          <option value="">Sin misión</option>
          {misiones.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
        </select>
      </label>
      <p>Misión: <strong>{etiqueta.nombre}</strong></p>
      <p aria-live="polite" className="elegido">
        Equipo ({equipo.length}/{MAXIMO_INTEGRANTES}): <strong>{equipo.length > 0 ? equipo.map(heroe => heroe.nombre).join(", ") : "vacío"}</strong>
      </p>
      <p>Coste: <strong>{creditos}</strong> / {etiqueta.presupuesto} créditos</p>
      <p>Potencia: <strong>{resumen.potencia}</strong>{objetivo !== undefined && <> / {objetivo} mínima</>}</p>
      <p>Roles: <strong>{resumen.roles.length > 0 ? resumen.roles.join(", ") : "ninguno"}</strong></p>
      {evaluacion && <ul className="requisitos">
        <li>{evaluacion.dentroDelPresupuesto ? "✅" : "❌"} Dentro del presupuesto</li>
        <li>{evaluacion.alcanzaObjetivo ? "✅" : "❌"} Alcanza la potencia mínima</li>
        <li>{evaluacion.cubreRoles ? "✅ Cubre los roles" : `❌ Faltan roles: ${evaluacion.rolesFaltantes.join(", ")}`}</li>
      </ul>}
    </section>

    <label className="buscador">
      Buscar héroe
      <input type="search" value={busqueda} placeholder="Ej: Bruma" onChange={evento => setBusqueda(evento.target.value)} />
    </label>
    <h2>{visibles.length} de {carga.datos.length} héroes disponibles</h2>
    <div className="catalogo">
      {visibles.map(heroe => {
        const enEquipo = equipo.some(integrante => integrante.id === heroe.id);
        return (
          <TarjetaHeroe
            key={heroe.id}
            heroe={heroe}
            onReclutar={onAlternar}
            seleccionada={enEquipo}
            bloqueada={completo && !enEquipo}
          />
        );
      })}
    </div>
    {visibles.length === 0 && <p>No hay héroes con ese nombre.</p>}
  </>;
}