import { useEffect, useState } from "react";
import { cargarTodasLasPaginas } from "@dominio/cargar";
import { validarCatalogo, validarMisiones, type EstadoCarga } from "@dominio/estado";
import type { Heroe, Mision } from "@dominio/tipos";

// Hook propio: junta el estado de carga, el efecto con limpieza y el reintento
// para que cualquier componente pueda usar el catálogo con una sola línea.
export function useCatalogo(url: string) {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [misiones, setMisiones] = useState<Mision[]>([]);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const usarFixture = new URLSearchParams(location.search).get("fixture") === "invalido";

    // Import dinámico: el fixture solo se descarga cuando se pide con ?fixture=invalido.
    const pedirDatos = usarFixture
      ? import("./fixtures/catalogoInvalido").then(modulo => modulo.catalogoInvalido)
      : // Héroes y misiones se piden al mismo tiempo; si una falla, falla todo y se muestra el error.
        Promise.all([
          cargarTodasLasPaginas<unknown>(url + "/heroes", controller.signal),
          cargarTodasLasPaginas<unknown>(url + "/misiones", controller.signal),
        ]).then(([heroes, misiones]) => ({ heroes, misiones }));

    pedirDatos
      .then(datos => {
        const heroes = validarCatalogo(datos);
        setMisiones(validarMisiones(datos));
        setCarga({ estado: "listo", datos: heroes });
      })
      .catch(e => {
        if (!controller.signal.aborted)
          setCarga({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) });
      });

    // Limpieza: si el componente se desmonta o se reintenta, la petición anterior se cancela.
    return () => controller.abort();
  }, [url, intento]);

  // Reintentar: vuelve a "cargando" desde el evento (no dentro del efecto) y cambia "intento",
  // lo que ejecuta el efecto otra vez sin recargar la página.
  const reintentar = () => {
    setCarga({ estado: "cargando" });
    setIntento(n => n + 1);
  };

  return { carga, misiones, reintentar };
}
