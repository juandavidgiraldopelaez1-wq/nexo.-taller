import type { CSSProperties } from "react";
import type { Heroe } from "@dominio/tipos";

// Recorta una ilustración de la hoja de sprites del héroe (columnas × filas) con background-size/position.
// Vive en lib/ (sin "use client") para poder usarse tanto en componentes de servidor como de cliente.
export function recorteArte(heroe: Heroe, cuerpo = false): CSSProperties | undefined {
  const { arte } = heroe;
  const url = cuerpo ? (arte?.cuerpoCompleto ?? arte?.retrato) : arte?.retrato;
  if (!arte || !url) return undefined;
  return {
    backgroundImage: `url(${url})`,
    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
    backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
  };
}
