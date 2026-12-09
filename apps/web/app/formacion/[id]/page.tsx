import { notFound } from "next/navigation";
import { validarMisiones } from "@dominio/estado";
import { API_NEXO } from "../../../lib/config";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { obtenerTodosLosHeroes } from "../../../lib/catalogo";
import { FormacionPropia } from "../../../components/FormacionPropia";
import { VistaFormacion } from "../../../components/VistaFormacion";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. El servidor carga en paralelo el catálogo público y los
// héroes (con obtenerHeroes, página por página). Si la misión es una de las comunes, la sala de mando
// se dibuja en el servidor. Si no, puede ser una misión publicada por la cuenta (solo visible con su
// token): FormacionPropia la pide desde el navegador, donde vive la sesión.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!Number.isInteger(misionId) || misionId <= 0) notFound();

  const [catalogo, heroes] = await Promise.all([cargarCatalogoServidor(API_NEXO), obtenerTodosLosHeroes()]);
  const misiones = validarMisiones(catalogo);
  const indice = misiones.findIndex(m => m.id === misionId);
  if (indice === -1) return <FormacionPropia id={misionId} heroes={heroes} />;

  return <VistaFormacion mision={misiones[indice]} numero={String(indice + 1).padStart(2, "0")} heroes={heroes} />;
}
