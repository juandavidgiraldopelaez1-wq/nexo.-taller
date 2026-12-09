import Link from "next/link";

// 404 general: rutas que no existen en la app.
export default function NoEncontrado() {
  return (
    <main className="pagina estado-pagina">
      <p className="kicker">Error 404</p>
      <h1>Página no encontrada</h1>
      <p>La ruta que buscas no existe en la central NEXO.</p>
      <Link href="/" className="boton-primario">
        ← Volver a la campaña
      </Link>
    </main>
  );
}
