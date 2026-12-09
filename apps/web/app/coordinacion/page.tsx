import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { leerLugares } from "../../lib/misiones";
import { PublicarMision } from "../../components/PublicarMision";

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador, pero
// la API verifica el permiso: un operador que entre por la URL recibe 403.
export default async function Coordinacion() {
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const lugares = leerLugares(catalogo);

  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <p className="intro-pagina">
        Solo una cuenta coordinadora puede publicar misiones: la API responde 403 a cualquier otro rol.
      </p>
      <PublicarMision lugares={lugares} />
    </main>
  );
}
