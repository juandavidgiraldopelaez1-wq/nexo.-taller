"use client";

import { useEquipo } from "../context/equipo";

// Botón de reclutar/retirar del expediente. La página del héroe es de servidor;
// solo este botón corre en el cliente porque usa el EquipoContext.
export function BotonReclutar({ id }: { id: number }) {
  const { ids, despachar } = useEquipo();
  const enEquipo = ids.includes(id);
  const completo = ids.length >= 4;

  return (
    <button
      type="button"
      className="boton-primario"
      aria-pressed={enEquipo}
      disabled={completo && !enEquipo}
      onClick={() => despachar(enEquipo ? { tipo: "retirar", id } : { tipo: "añadir", id })}
    >
      {enEquipo ? "✓ Retirar del equipo" : completo ? "Equipo completo" : "+ Reclutar agente"}
    </button>
  );
}
