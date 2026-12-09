// Se muestra mientras el servidor prepara la página (por ejemplo, mientras carga los héroes).
export default function Cargando() {
  return (
    <main className="pagina estado-pagina">
      <p role="status" className="carga-pagina">
        Cargando la central NEXO…
      </p>
    </main>
  );
}
