import Link from "next/link";
import type { Heroe, Mision } from "@dominio/tipos";
import { BriefingMision } from "./BriefingMision";
import { EscenarioEquipo } from "./EscenarioEquipo";
import { FiltrosCatalogo } from "./FiltrosCatalogo";
import { PanelEquipo } from "./PanelEquipo";
import "../app/formacion/[id]/formacion.css";
import "./BriefingMision.css";

type Props = {
  mision: Mision;
  numero: string;
  heroes: Heroe[];
};

// Sala de mando de una misión. La usan la página de servidor (misiones comunes) y
// FormacionPropia (cliente), que primero pide con el token una misión publicada por la cuenta.
// La clase tema-formacion cambia el acento a dorado en todo lo que está dentro (paso 31).
export function VistaFormacion({ mision, numero, heroes }: Props) {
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
