import Link from "next/link";
import { notFound } from "next/navigation";
import { validarMisiones } from "@dominio/estado";
import { API_NEXO } from "../../../lib/config";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { obtenerTodosLosHeroes } from "../../../lib/catalogo";
import { BriefingMision } from "../../../components/BriefingMision";
import { EscenarioEquipo } from "../../../components/EscenarioEquipo";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import "./formacion.css";
import "../../../components/BriefingMision.css";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
// El servidor carga la misión y los héroes (con obtenerHeroes, página por página) en paralelo;
// el planificador (filtros, tarjetas y panel) y el briefing por GraphQL corren en el cliente (CSR).
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  const [catalogo, heroes] = await Promise.all([cargarCatalogoServidor(API_NEXO), obtenerTodosLosHeroes()]);
  const misiones = validarMisiones(catalogo);
  const indice = misiones.findIndex(m => m.id === misionId);
  if (indice === -1) notFound();
  const mision = misiones[indice];
  const numero = String(indice + 1).padStart(2, "0");

  return (
    <main className="vista-formacion tema-formacion">
      <div className="cabecera-formacion">
        <Link href="/">← Volver a la campaña</Link>
        <div>
          <div>
            <p>PREPARACIÓN DEL ESCUADRÓN</p>
            <h1>{mision.nombre}</h1>
          </div>
          <BriefingMision mision={mision} numero={numero} />
        </div>
        <p>Recluta tus unidades. Equilibra los roles. Prepara la operación.</p>
      </div>

      <EscenarioEquipo heroes={heroes} riesgo={mision.riesgo} />

      <div className="operaciones">
        <FiltrosCatalogo
          heroes={heroes}
          variante="cuerpo"
          presupuesto={mision.presupuesto}
          kicker="02 / EL ESCUADRÓN"
          titulo="Arsenal de héroes"
        />
        <PanelEquipo mision={mision} heroes={heroes} />
      </div>
    </main>
  );
}
