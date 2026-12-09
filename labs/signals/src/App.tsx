import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";

// Algunos héroes del catálogo con su coste real, para probar el presupuesto de la misión 1 (100 créditos).
const HEROES = [
  { nombre: "Voltaria", coste: 18 },
  { nombre: "Órbita", coste: 25 },
  { nombre: "Prisma", coste: 23 },
  { nombre: "Bruma", coste: 39 },
  { nombre: "Nébula", coste: 40 },
];

// El presupuesto vive fuera del componente: cualquier componente que lea sus signals se actualiza solo.
const presupuesto = crearPresupuesto(100);

export default function App() {
  // useSignals hace que este componente vuelva a renderizar cuando cambia una signal que lee.
  useSignals();
  const { costes, disponible, añadir, retirar } = presupuesto;

  return (
    <main>
      <h1>Laboratorio de signals</h1>
      <p role="status">
        Disponible: <strong>{disponible.value}</strong> de 100 créditos
        {disponible.value < 0 && " · ¡Te pasaste del presupuesto!"}
      </p>

      <h2>Reclutar</h2>
      <ul>
        {HEROES.map(heroe => (
          <li key={heroe.nombre}>
            <button type="button" onClick={() => añadir(heroe.coste)}>
              Reclutar {heroe.nombre} ({heroe.coste} cr.)
            </button>
          </li>
        ))}
      </ul>

      <h2>Costes en el equipo ({costes.value.length})</h2>
      <ul>
        {costes.value.map((coste, indice) => (
          <li key={indice}>
            {coste} cr.{" "}
            <button type="button" onClick={() => retirar(indice)}>
              Retirar
            </button>
          </li>
        ))}
      </ul>

      <p>No hay useState ni useEffect: «disponible» es un computed que se recalcula solo cuando cambia «costes».</p>
    </main>
  );
}
