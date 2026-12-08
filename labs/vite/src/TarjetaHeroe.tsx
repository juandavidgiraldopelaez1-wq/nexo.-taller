import type { Heroe } from "../../../packages/dominio/tipos";
import { ESTADISTICAS } from "../../../packages/dominio/resumir";

type Props = {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
  seleccionada?: boolean;
  bloqueada?: boolean;
};

export function TarjetaHeroe({ heroe, onReclutar, seleccionada = false, bloqueada = false }: Props) {
  const { nombre, rol, coste, arte } = heroe;

  return (
    <article className={seleccionada ? "tarjeta seleccionada" : "tarjeta"}>
      {arte && (
        <div
          className="retrato"
          role="img"
          aria-label={nombre}
          style={{
            backgroundImage: `url(${arte.retrato})`,
            backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
            backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
          }}
        />
      )}
      <div className="ficha">
        <small>{rol}</small>
        <h3>{nombre}</h3>
        <p>{coste} créditos</p>
        <ul className="stats">
          {ESTADISTICAS.map(({ clave, etiqueta }) => (
            <li key={clave}>{etiqueta} {heroe[clave]}</li>
          ))}
        </ul>
        <button type="button" aria-pressed={seleccionada} disabled={bloqueada} onClick={() => onReclutar(heroe)}>
          {seleccionada ? "Retirar" : bloqueada ? "Equipo completo" : "Reclutar"}
        </button>
      </div>
    </article>
  );
}