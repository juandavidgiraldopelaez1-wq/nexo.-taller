import { validarCatalogo } from "@dominio/estado";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { CatalogoActualizable } from "../../components/CatalogoActualizable";

// Catálogo: SSR. El servidor pide el catálogo en cada visita (no-store), valida los datos
// y manda el HTML con los 18 héroes. En el navegador, CatalogoActualizable usa la caché
// del catálogo público para "Leer catálogo" (sin repetir peticiones) y "Actualizar" (invalida).
export default async function Catalogo() {
  const heroes = validarCatalogo(await cargarCatalogoServidor(API_NEXO));

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <CatalogoActualizable heroesIniciales={heroes} />
    </main>
  );
}