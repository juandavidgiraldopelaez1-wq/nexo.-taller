// Catálogo de prueba con un error a propósito: el coste viene como texto.
// Se usa abriendo la app con ?fixture=invalido para comprobar que Zod lo rechaza.
export const catalogoInvalido = {
  heroes: [
    {
      id: 1,
      nombre: "Voltaria",
      rol: "Vanguardia",
      coste: "dieciocho",
      fuerza: 45,
      inteligencia: 50,
      velocidad: 40,
    },
  ],
};
