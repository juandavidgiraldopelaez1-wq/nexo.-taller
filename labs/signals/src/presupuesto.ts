import { computed, signal } from "@preact/signals-core";

// Presupuesto reactivo con signals: "costes" es el estado y "disponible" se deriva solo.
// Cada llamada crea signals nuevas, así dos presupuestos no comparten estado.
export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);
  const disponible = computed(() => limite - costes.value.reduce((suma, coste) => suma + coste, 0));

  // Nunca se muta el array: se asigna uno nuevo para que la signal avise del cambio.
  const añadir = (coste: number) => {
    costes.value = [...costes.value, coste];
  };
  const retirar = (indice: number) => {
    costes.value = costes.value.filter((_, posicion) => posicion !== indice);
  };

  return { costes, disponible, añadir, retirar };
}
