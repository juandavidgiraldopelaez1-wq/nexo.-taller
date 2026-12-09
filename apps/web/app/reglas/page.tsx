import Link from "next/link";

// Página de información ESTÁTICA (SSG): no pide datos ni usa estado, así que Next.js
// la genera una sola vez al compilar y la sirve como HTML ya hecho.
export default function Reglas() {
  return (
    <main className="pagina">
      <Link href="/" className="volver">
        ← Volver a la campaña
      </Link>
      <p className="kicker">Manual de operaciones</p>
      <h1>Reglas de formación</h1>
      <p className="intro-pagina">Cuatro condiciones que tu escuadrón debe cumplir para salir a una misión.</p>
      <ul className="lista-reglas">
        <li>Un equipo tiene de 2 a 4 héroes distintos.</li>
        <li>El coste total no puede superar el presupuesto de la misión.</li>
        <li>El equipo debe cubrir todos los roles que pide la misión.</li>
        <li>
          Potencia = redondeo de la suma de (fuerza + inteligencia + velocidad) / 3 de cada héroe. Debe llegar al
          objetivo de la misión.
        </li>
      </ul>
    </main>
  );
}
