import { createContext, useContext, type Dispatch } from "react";
import type { Accion } from "@dominio/equipoReducer";

export type ValorEquipo = {
  ids: number[];
  despachar: Dispatch<Accion>;
};

// El Context y su hook van en un archivo .ts aparte: así EquipoContext.tsx solo exporta
// un componente y el recargado rápido de Vite (Fast Refresh) sigue funcionando.
export const EquipoContext = createContext<ValorEquipo | null>(null);

// Cualquier componente dentro del Provider lee el equipo con useEquipo(), sin pasar props.
export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo debe usarse dentro de EquipoProvider");
  return valor;
}
