"use client";

import { createContext, useContext, useReducer, type ReactNode } from "react";
import { equipoReducer, type Accion } from "@dominio/equipoReducer";

type ValorEquipo = {
  ids: number[];
  despachar: (accion: Accion) => void;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Estado del equipo en formación, compartido por las tarjetas y el panel.
// Usa el equipoReducer del paso 10: sin repetidos, máximo 4 y sin mutar el estado.
// El Context guarda solo los IDs; los datos de cada héroe vienen del catálogo.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, despachar }}>{children}</EquipoContext.Provider>;
}

export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}