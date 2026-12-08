import { useState } from "react";
import { Catalogo } from "./Catalogo";
import { EquipoProvider } from "./EquipoContext";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

export function App() {
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const [misionId, setMisionId] = useState<number | null>(null);

  // EquipoProvider está POR ENCIMA del catálogo: el equipo no se pierde al ocultarlo.
  return <EquipoProvider>
    <main>
      <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>

      <button type="button" className="alternar" aria-expanded={mostrarCatalogo} onClick={() => setMostrarCatalogo(visible => !visible)}>
        {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
      </button>

      {mostrarCatalogo && <Catalogo url={API} misionId={misionId} onCambiarMision={setMisionId} />}
    </main>
  </EquipoProvider>;
}