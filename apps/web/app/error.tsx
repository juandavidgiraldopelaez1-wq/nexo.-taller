"use client"; // Los límites de error de Next.js son componentes cliente.

import { useEffect } from "react";

type Props = {
  error: unknown;
  retry: () => void;
};

// Se muestra si una página lanza un error (por ejemplo, la API no responde).
// retry() vuelve a pedir y dibujar la página sin recargar todo el sitio.
export default function ErrorPagina({ error, retry }: Props) {
  useEffect(() => {
    // En producción Next.js oculta el mensaje real al navegador; el detalle queda en la consola.
    console.error(error);
  }, [error]);

  return (
    <main className="pagina estado-pagina">
      <div role="alert">
        <p className="kicker">Sin conexión con la central</p>
        <h1>No pudimos cargar esta página</h1>
        <p>La API de NEXO no respondió como esperábamos. Revisa tu conexión e inténtalo de nuevo.</p>
        <button type="button" className="boton-primario" onClick={() => retry()}>
          Reintentar
        </button>
      </div>
    </main>
  );
}
