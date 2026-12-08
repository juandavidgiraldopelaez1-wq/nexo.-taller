import { useEffect, useState } from "react";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { validarCatalogo, validarMisiones, type EstadoCarga } from "../../../packages/dominio/estado";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { evaluarMision, resumirEquipo } from "../../../packages/dominio/resumir";
import { MAXIMO_INTEGRANTES, reclutar, retirar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { cargarTodasLasPaginas } from "../../../packages/dominio/cargar";
import { TarjetaHeroe } from "./TarjetaHeroe";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [misiones, setMisiones] = useState<Mision[]>([]);
  const [misionId, setMisionId] = useState<number | null>(null);
  const [intento, setIntento] = useState(0);
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const usarFixture = new URLSearchParams(location.search).get("fixture") === "invalido";
    setCarga({ estado: "cargando" });

    // Import dinámico: el fixture solo se descarga cuando se pide con ?fixture=invalido.
    const pedirDatos = usarFixture
      ? import("./fixtures/catalogoInvalido").then(modulo => modulo.catalogoInvalido)
      : // Héroes y misiones se piden al mismo tiempo; si una falla, falla todo y se muestra el error.
        Promise.all([
          cargarTodasLasPaginas<unknown>(API + "/heroes", controller.signal),
          cargarTodasLasPaginas<unknown>(API + "/misiones", controller.signal),
        ]).then(([heroes, misiones]) => ({ heroes, misiones }));

    pedirDatos
      .then(datos => {
        const heroes = validarCatalogo(datos);
        setMisiones(validarMisiones(datos));
        setCarga({ estado: "listo", datos: heroes });
      })
      .catch(e => {
        if (!controller.signal.aborted) setCarga({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) });
      });

    return () => controller.abort();
  }, [intento]);

  // Si el héroe ya está, se retira; si no, se recluta. Las dos funciones devuelven un array nuevo.
  const alternarHeroe = (heroe: Heroe) => {
    setEquipo(actual =>
      actual.some(integrante => integrante.id === heroe.id) ? retirar(actual, heroe.id) : reclutar(actual, heroe),
    );
  };

  const visibles = carga.estado === "listo" ? filtrarHeroes(carga.datos, busqueda) : [];
  const resumen = resumirEquipo(equipo);
  const creditos = sumarCreditos(...equipo.map(heroe => heroe.coste));
  const completo = equipo.length >= MAXIMO_INTEGRANTES;
  const mision = misiones.find(m => m.id === misionId);
  const evaluacion = mision ? evaluarMision(equipo, mision) : null;
  const etiqueta = etiquetaMision(mision);
  const objetivo = mision?.objetivo;

  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>

    {carga.estado === "cargando" && <p role="status">Buscando héroes…</p>}

    {carga.estado === "error" && <div role="alert">
      <p>{carga.mensaje}</p>
      <button onClick={() => setIntento(n => n + 1)}>Reintentar</button>
    </div>}

    {carga.estado === "listo" && <>
      <section className="panel" aria-label="Resumen del equipo">
        <label className="buscador">
          Misión
          <select value={misionId ?? ""} onChange={evento => setMisionId(evento.target.value ? Number(evento.target.value) : null)}>
            <option value="">Sin misión</option>
            {misiones.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
          </select>
        </label>
        <p>Misión: <strong>{etiqueta.nombre}</strong></p>
        <p aria-live="polite" className="elegido">
          Equipo ({equipo.length}/{MAXIMO_INTEGRANTES}): <strong>{equipo.length > 0 ? equipo.map(heroe => heroe.nombre).join(", ") : "vacío"}</strong>
        </p>
        <p>Coste: <strong>{creditos}</strong> / {etiqueta.presupuesto} créditos</p>
        <p>Potencia: <strong>{resumen.potencia}</strong>{objetivo !== undefined && <> / {objetivo} mínima</>}</p>
        <p>Roles: <strong>{resumen.roles.length > 0 ? resumen.roles.join(", ") : "ninguno"}</strong></p>
        {evaluacion && <ul className="requisitos">
          <li>{evaluacion.dentroDelPresupuesto ? "✅" : "❌"} Dentro del presupuesto</li>
          <li>{evaluacion.alcanzaObjetivo ? "✅" : "❌"} Alcanza la potencia mínima</li>
          <li>{evaluacion.cubreRoles ? "✅ Cubre los roles" : `❌ Faltan roles: ${evaluacion.rolesFaltantes.join(", ")}`}</li>
        </ul>}
      </section>

      <label className="buscador">
        Buscar héroe
        <input type="search" value={busqueda} placeholder="Ej: Bruma" onChange={evento => setBusqueda(evento.target.value)} />
      </label>
      <h2>{visibles.length} de {carga.datos.length} héroes disponibles</h2>
      <div className="catalogo">
        {visibles.map(heroe => {
          const enEquipo = equipo.some(integrante => integrante.id === heroe.id);
          return (
            <TarjetaHeroe
              key={heroe.id}
              heroe={heroe}
              onReclutar={alternarHeroe}
              seleccionada={enEquipo}
              bloqueada={completo && !enEquipo}
            />
          );
        })}
      </div>
      {visibles.length === 0 && <p>No hay héroes con ese nombre.</p>}
    </>}
  </main>;
}