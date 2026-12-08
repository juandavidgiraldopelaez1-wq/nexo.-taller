import { useReducer, type ReactNode } from "react";
import { equipoReducer } from "@dominio/equipoReducer";
import { EquipoContext } from "./equipoContexto";

// Provider: guarda los IDs del equipo con useReducer y los comparte con todos sus hijos.
export function EquipoProvider({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, despachar }}>{children}</EquipoContext.Provider>;
}
