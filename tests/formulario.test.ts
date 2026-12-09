import { describe, expect, it } from "vitest";
import { equipoSchema, formularioEquipoSchema, leerFormulario } from "../apps/web/lib/formulario";

// Pruebas del paso 20: el esquema de Zod con sus límites y la lectura de un FormData.
describe("formulario de equipo (paso 20)", () => {
  it("leerFormulario recorta el nombre y convierte todos los IDs de integrantes", () => {
    const formulario = new FormData();
    formulario.set("nombre", "  Equipo norte  ");
    formulario.append("integrantes", "2");
    formulario.append("integrantes", "9");
    const resultado = leerFormulario(formulario);
    expect(resultado.success).toBe(true);
    expect(resultado.data).toEqual({ nombre: "Equipo norte", integrantes: [2, 9] });
  });

  it.each([
    ["nombre corto", { nombre: "ab", integrantes: [1, 2] }],
    ["nombre largo", { nombre: "x".repeat(61), integrantes: [1, 2] }],
    ["un solo integrante", { nombre: "Alba", integrantes: [1] }],
    ["cinco integrantes", { nombre: "Alba", integrantes: [1, 2, 3, 4, 5] }],
    ["IDs repetidos", { nombre: "Alba", integrantes: [1, 1] }],
    ["ID cero", { nombre: "Alba", integrantes: [0, 2] }],
    ["ID decimal", { nombre: "Alba", integrantes: [1.5, 2] }],
  ])("equipoSchema rechaza %s", (_caso, datos) => {
    expect(equipoSchema.safeParse(datos).success).toBe(false);
  });

  it("acepta los límites válidos: nombre de 3 y de 60 caracteres, 2 y 4 integrantes", () => {
    expect(equipoSchema.safeParse({ nombre: "Ala", integrantes: [1, 2] }).success).toBe(true);
    expect(equipoSchema.safeParse({ nombre: "x".repeat(60), integrantes: [1, 2, 3, 4] }).success).toBe(true);
  });

  it("un ID que no es número hace fallar la lectura del formulario", () => {
    const formulario = new FormData();
    formulario.set("nombre", "Alba");
    formulario.append("integrantes", "letra");
    formulario.append("integrantes", "2");
    expect(leerFormulario(formulario).success).toBe(false);
  });

  it("el esquema del formulario convierte los campos dinámicos y conserva la ruta de cada error", () => {
    const valido = formularioEquipoSchema.safeParse({
      nombre: "  Guardia  ",
      integrantes: [{ heroeId: 1 }, { heroeId: 2 }],
    });
    expect(valido.success && valido.data).toEqual({ nombre: "Guardia", integrantes: [1, 2] });

    const invalido = formularioEquipoSchema.safeParse({ nombre: "a", integrantes: [{ heroeId: 1 }, { heroeId: 1 }] });
    const rutas = invalido.success ? [] : invalido.error.issues.map(problema => problema.path.join("."));
    expect(rutas).toEqual(["nombre", "integrantes"]);
  });
});
