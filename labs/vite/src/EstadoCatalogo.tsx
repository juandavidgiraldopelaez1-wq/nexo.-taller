import React from "react";

export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

// Componente reutilizable para los 4 estados del catálogo: carga, error, vacío y lista.
// Solo lee las props; nunca las modifica.
export function EstadoCatalogo(props: Props): React.ReactElement {
  if (props.estado === "cargando") {
    return <p role="status">Buscando héroes…</p>;
  }

  if (props.estado === "error") {
    return (
      <div role="alert">
        <p>{props.error ?? "No pudimos cargar los héroes."}</p>
        <button type="button" onClick={props.onReintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  if (props.heroes.length === 0) {
    return <p>Sin héroes</p>;
  }

  return (
    <ul className="lista-heroes">
      {props.heroes.map(heroe => (
        <li key={heroe.id}>
          <button type="button" onClick={() => props.onSeleccionar(heroe.id)}>
            {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}
