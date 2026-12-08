type Reducer = (estado: number[], accion: { tipo: string; id?: number }) => number[];

const iguales = (a: number[], b: number[]) => a.length === b.length && a.every((valor, i) => valor === b[i]);

// Prueba un reducer de equipo desde afuera: no implementa otro reducer, solo llama al recibido.
// Devuelve true si cumple todas las reglas y false si falla alguna o si lanza un error.
export function probarReducer(reducer: Reducer): boolean {
  try {
    // Estados congelados: si el reducer usa push o splice, lanza un error y se detecta la mutación.
    const base = Object.freeze([1, 2]) as number[];
    const lleno = Object.freeze([1, 2, 3, 4]) as number[];

    const casos: [number[], { tipo: string; id?: number }, number[]][] = [
      [base, { tipo: "añadir", id: 3 }, [1, 2, 3]], // añade
      [base, { tipo: "añadir", id: 2 }, [1, 2]], // no duplica
      [lleno, { tipo: "añadir", id: 5 }, [1, 2, 3, 4]], // máximo cuatro
      [base, { tipo: "retirar", id: 1 }, [2]], // retira
      [base, { tipo: "vaciar" }, []], // vacía
    ];

    const pasan = casos.every(([estado, accion, esperado]) => iguales(reducer(estado, accion), esperado));

    // El array original debe seguir igual después de todas las llamadas.
    return pasan && iguales(base, [1, 2]) && iguales(lleno, [1, 2, 3, 4]);
  } catch {
    return false;
  }
}
