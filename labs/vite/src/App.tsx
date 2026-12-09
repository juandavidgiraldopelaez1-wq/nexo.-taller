import { useState } from "react";
import { Catalogo } from "./Catalogo";
import { EquipoProvider } from "./EquipoContext";
import { EstadoCatalogo, type Props as PropsEstado } from "./EstadoCatalogo";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Datos de ejemplo para ver EstadoCatalogo en sus 4 estados sin depender de la API.
const HEROES_EJEMPLO = [
  { id: 37, nombre: "Raíz" },
  { id: 91, nombre: "Lumbre" },
];
type Demostracion = "cargando" | "error" | "vacio" | "lista";

export function App() {
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const [misionId, setMisionId] = useState<number | null>(null);
  const [demostracion, setDemostracion] = useState<Demostracion>("lista");
  const [mensajeDemo, setMensajeDemo] = useState("");

  const propsDemo: PropsEstado = {
    estado: demostracion === "vacio" || demostracion === "lista" ? "listo" : demostracion,
    heroes: demostracion === "lista" ? HEROES_EJEMPLO : [],
    error: "Servidor ocupado",
    onReintentar: () => setMensajeDemo("Pulsaste Reintentar"),
    onSeleccionar: id => setMensajeDemo(`Seleccionaste el héroe ${id}`),
  };

  // EquipoProvider está POR ENCIMA del catálogo: el equipo no se pierde al ocultarlo.
  return (
    <EquipoProvider>
      <main>
        <header>
          <p className="kicker">RETO 04 / MI LABORATORIO</p>
          <h1>NEXO</h1>
          <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
        </header>

        <section className="panel superficie" aria-labelledby="titulo-estados">
          <h2 id="titulo-estados">Estados del catálogo</h2>
          <label className="buscador">
            Ver estado
            <select
              value={demostracion}
              onChange={evento => {
                setDemostracion(evento.target.value as Demostracion);
                setMensajeDemo("");
              }}
            >
              <option value="cargando">Cargando</option>
              <option value="error">Error</option>
              <option value="vacio">Vacío</option>
              <option value="lista">Lista</option>
            </select>
          </label>
          <EstadoCatalogo {...propsDemo} />
          {mensajeDemo && <p aria-live="polite">{mensajeDemo}</p>}
        </section>

        <button
          type="button"
          className="boton-primario alternar"
          aria-expanded={mostrarCatalogo}
          onClick={() => setMostrarCatalogo(visible => !visible)}
        >
          {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
        </button>

        {mostrarCatalogo && <Catalogo url={API} misionId={misionId} onCambiarMision={setMisionId} />}
      </main>
    </EquipoProvider>
  );
}
