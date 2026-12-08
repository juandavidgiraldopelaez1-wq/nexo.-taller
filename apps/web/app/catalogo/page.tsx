import { connection } from "next/server";
import { cargarTodasLasPaginas } from "@dominio/cargar";
import type { Heroe } from "@dominio/tipos";
import { API_NEXO } from "../../lib/config";
import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default async function Catalogo() {
  // Espera una visita real: los héroes se piden en cada solicitud, no al compilar.
  await connection();
  const heroes = await cargarTodasLasPaginas<Heroe>(`${API_NEXO}/heroes`);

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <nav aria-label="Expedientes de héroes">
        <h2>Expedientes ({heroes.length})</h2>
        <ul className="indice-heroes">
          {heroes.map(heroe => (
            <li key={heroe.id}>
              <EnlaceHeroe heroe={heroe} />
            </li>
          ))}
        </ul>
      </nav>
      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas con obtenerHeroes) y
        dibuja {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"}. Usa la caché
        del paso 25 para no repetir peticiones.
      </Pendiente>
    </main>
  );
}