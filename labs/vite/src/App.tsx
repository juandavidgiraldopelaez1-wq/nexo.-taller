import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { reclutar, retirar } from "../../../packages/dominio/reclutar";
import { Catalogo } from "./Catalogo";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

export function App() {
  // El equipo y la misión viven en App: así no se pierden al ocultar el catálogo.
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [misionId, setMisionId] = useState<number | null>(null);

  // Si el héroe ya está, se retira; si no, se recluta. Las dos funciones devuelven un array nuevo.
  const alternarHeroe = (heroe: Heroe) => {
    setEquipo(actual =>
      actual.some(integrante => integrante.id === heroe.id) ? retirar(actual, heroe.id) : reclutar(actual, heroe),
    );
  };

  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>

    <button type="button" className="alternar" aria-expanded={mostrarCatalogo} onClick={() => setMostrarCatalogo(visible => !visible)}>
      {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
    </button>

    {mostrarCatalogo && (
      <Catalogo
        url={API}
        equipo={equipo}
        onAlternar={alternarHeroe}
        misionId={misionId}
        onCambiarMision={setMisionId}
      />
    )}
  </main>;
}