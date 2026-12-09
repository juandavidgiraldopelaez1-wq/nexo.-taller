import { validarCatalogo } from "@dominio/estado";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { CatalogoActualizable } from "../../components/CatalogoActualizable";
import "./catalogo.css";

// Catálogo: SSR. El servidor pide el catálogo en cada visita (no-store), valida los datos
// y manda el HTML con los 18 héroes. En el navegador, CatalogoActualizable usa la caché
// del catálogo público para "Leer catálogo" (sin repetir peticiones) y "Actualizar" (invalida).
export default async function Catalogo() {
  const heroes = validarCatalogo(await cargarCatalogoServidor(API_NEXO));

  return (
    <main className="vista-catalogo">
      <header className="cabecera-catalogo">
        <p className="kicker">02 / EL ARSENAL</p>
        <h1>Catálogo de héroes</h1>
        <p>Conoce a cada agente, sus estadísticas y su coste antes de formar tu escuadrón.</p>
      </header>
      <CatalogoActualizable heroesIniciales={heroes} />
    </main>
  );
}
