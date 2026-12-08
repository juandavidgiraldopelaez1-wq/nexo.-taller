import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { equipoReducer, type Accion } from "../../../packages/dominio/equipoReducer";

type ValorEquipo = {
  ids: number[];
  despachar: Dispatch<Accion>;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Provider: guarda los IDs del equipo con useReducer y los comparte con todos sus hijos.
export function EquipoProvider({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, despachar }}>{children}</EquipoContext.Provider>;
}

// Cualquier componente dentro del Provider lee el equipo con useEquipo(), sin pasar props.
export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo debe usarse dentro de EquipoProvider");
  return valor;
}