import Link from "next/link";
import { validarCatalogo } from "@dominio/estado";
import { API_NEXO } from "../../../lib/config";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
// El servidor carga los héroes; el planificador (filtros y panel del equipo) corre en el cliente (CSR).
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  const heroes = validarCatalogo(await cargarCatalogoServidor(API_NEXO));

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <Pendiente pasos={[22, 12]} titulo="Briefing de la misión">
        Consulta la misión con consultarMision(misionId) por GraphQL (paso 22) y muestra nombre, lugar, presupuesto,
        objetivo y roles en un diálogo accesible: foco atrapado, Escape para cerrar y foco de vuelta al botón que lo
        abrió.
      </Pendiente>
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo heroes={heroes} />
          <Pendiente pasos={[17, 25]} titulo="Héroes para reclutar">
            Reutiliza la lista del catálogo con TarjetaHeroe. El botón Reclutar despacha
            {' { tipo: "añadir", id } '} y marca la tarjeta como seleccionada.
          </Pendiente>
        </section>
        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}