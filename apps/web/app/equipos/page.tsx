import { validarCatalogo, validarMisiones } from "@dominio/estado";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { GestionEquipos } from "../../components/GestionEquipos";

// Equipos y asignaciones guardados en la API. El servidor carga el catálogo (nombres de héroes
// y misiones); GestionEquipos (cliente) lee el token con useSesion() y consulta la API privada.
export default async function MisEquipos() {
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const heroes = validarCatalogo(catalogo);
  const misiones = validarMisiones(catalogo);

  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <p className="intro-pagina">
        Tus escuadrones guardados en la API: edítalos, asígnalos a una misión o cárgalos de nuevo en la formación.
      </p>
      <GestionEquipos heroes={heroes} misiones={misiones} />
    </main>
  );
}
