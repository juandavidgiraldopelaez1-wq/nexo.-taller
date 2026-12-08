import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { validarCatalogo, type EstadoCarga } from "../../../packages/dominio/estado";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { catalogoInvalido } from "./fixtures/catalogoInvalido";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [elegido, setElegido] = useState<Heroe | null>(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const usarFixture = new URLSearchParams(location.search).get("fixture") === "invalido";
    setCarga({ estado: "cargando" });

    const pedirDatos = usarFixture
      ? Promise.resolve(catalogoInvalido)
      : fetch(API + "/catalogo", { signal: controller.signal }).then(r => {
          if (!r.ok) throw new Error("No pudimos cargar los héroes");
          return r.json();
        });

    pedirDatos
      .then(datos => setCarga({ estado: "listo", datos: validarCatalogo(datos) }))
      .catch(e => {
        if (!controller.signal.aborted) setCarga({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) });
      });

    return () => controller.abort();
  }, [intento]);

  const visibles = carga.estado === "listo" ? filtrarHeroes(carga.datos, busqueda) : [];

  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>

    {carga.estado === "cargando" && <p role="status">Buscando héroes…</p>}

    {carga.estado === "error" && <div role="alert">
      <p>{carga.mensaje}</p>
      <button onClick={() => setIntento(n => n + 1)}>Reintentar</button>
    </div>}

    {carga.estado === "listo" && <>
      <label className="buscador">
        Buscar héroe
        <input type="search" value={busqueda} placeholder="Ej: Bruma" onChange={evento => setBusqueda(evento.target.value)} />
      </label>
      <h2>{visibles.length} de {carga.datos.length} héroes disponibles</h2>
      <p aria-live="polite" className="elegido">
        {elegido ? <>Héroe seleccionado: <strong>{elegido.nombre}</strong></> : "Aún no has elegido un héroe"}
      </p>
      <div className="catalogo">
        {visibles.map(heroe => (
          <TarjetaHeroe
            key={heroe.id}
            heroe={heroe}
            onReclutar={setElegido}
            seleccionada={elegido?.id === heroe.id}
          />
        ))}
      </div>
      {visibles.length === 0 && <p>No hay héroes con ese nombre.</p>}
    </>}
  </main>;
}