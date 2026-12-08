import Link from "next/link";
import { notFound } from "next/navigation";
import { validarMisiones } from "@dominio/estado";
import { API_NEXO } from "../../../lib/config";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { obtenerTodosLosHeroes } from "../../../lib/catalogo";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
// El servidor carga la misión y los héroes (con obtenerHeroes, página por página) en paralelo;
// el planificador (filtros, tarjetas y panel) corre en el cliente (CSR).
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  const [catalogo, heroes] = await Promise.all([cargarCatalogoServidor(API_NEXO), obtenerTodosLosHeroes()]);
  const mision = validarMisiones(catalogo).find(m => m.id === misionId);
  if (!mision) notFound();

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>{mision.nombre}</h1>
      <Pendiente pasos={[22, 12]} titulo="Briefing de la misión">
        Consulta la misión con consultarMision(misionId) por GraphQL (paso 22) y muestra nombre, lugar, presupuesto,
        objetivo y roles en un diálogo accesible: foco atrapado, Escape para cerrar y foco de vuelta al botón que lo
        abrió.
      </Pendiente>
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo heroes={heroes} />
        </section>
        <PanelEquipo mision={mision} heroes={heroes} />
      </div>
    </main>
  );
}