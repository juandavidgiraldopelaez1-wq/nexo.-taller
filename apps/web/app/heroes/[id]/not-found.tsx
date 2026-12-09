import Link from "next/link";

// Se muestra cuando la página del héroe llama a notFound(): ID inválido o inexistente en la API.
export default function HeroeNoEncontrado() {
  return (
    <main className="pagina estado-pagina">
      <p className="kicker">Error 404</p>
      <h1>Héroe no encontrado</h1>
      <p>No existe un expediente con ese número.</p>
      <Link href="/catalogo" className="boton-primario">
        ← Volver al catálogo
      </Link>
    </main>
  );
}
