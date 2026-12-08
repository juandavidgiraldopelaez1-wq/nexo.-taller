import { validarCatalogo } from "@dominio/estado";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";

// Catálogo: SSR. El servidor pide el catálogo en cada visita (no-store), valida los datos
// y manda el HTML con los 18 héroes. FiltrosCatalogo (cliente) solo filtra lo recibido.
export default async function Catalogo() {
  const heroes = validarCatalogo(await cargarCatalogoServidor(API_NEXO));

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo heroes={heroes} />
      <Pendiente pasos={[17, 25]} titulo="Tarjetas de héroe">
        Cambia los enlaces por {"<TarjetaHeroe heroe={heroe} />"} (paso 17) y usa la caché del paso 25 para no
        repetir peticiones.
      </Pendiente>
    </main>
  );
}