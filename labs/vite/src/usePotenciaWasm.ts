import { useEffect, useState } from "react";
import { cargarMediaWasm, mediaJS, type Calculadora } from "./potenciaWasm";

// Mientras carga el binario se calcula con JavaScript; cuando termina, se usa WebAssembly (o queda el respaldo).
export function usePotenciaWasm(url?: string) {
  const [calculadora, setCalculadora] = useState<Calculadora & { cargando: boolean }>({
    media: mediaJS,
    origen: "js",
    cargando: true,
  });

  useEffect(() => {
    let vigente = true;
    cargarMediaWasm(url).then(resultado => {
      if (vigente) setCalculadora({ ...resultado, cargando: false });
    });
    return () => {
      vigente = false;
    };
  }, [url]);

  return calculadora;
}
