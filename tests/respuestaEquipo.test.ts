import { afterEach, describe, expect, it, vi } from "vitest";
import { crearEquipo, listarEquipos } from "../apps/web/lib/equipos";
import { ErrorApi, ErrorFormato } from "../apps/web/lib/http";
import { esEquipo, interpretarEquipo } from "../apps/web/lib/respuestaEquipo";

// Pruebas del paso 21: validación en tiempo de ejecución del equipo que devuelve la API.
const equipo = {
  id: 83,
  usuarioId: 8,
  nombre: "Guardia",
  integrantes: [2, 4],
  coste: 70,
  potencia: 150,
  roles: ["Control"],
};

function responder(status: number, cuerpo: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: status >= 200 && status < 300, status, json: async () => cuerpo })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("respuesta de equipo (paso 21)", () => {
  it("acepta un equipo completo y lo conserva en el resultado", () => {
    expect(esEquipo(equipo)).toBe(true);
    expect(interpretarEquipo(equipo)).toEqual({ ok: true, equipo });
  });

  it.each([
    ["null", null],
    ["objeto vacío", {}],
    ["id cero", { ...equipo, id: 0 }],
    ["id como texto", { ...equipo, id: "83" }],
    ["usuarioId como texto", { ...equipo, usuarioId: "8" }],
    ["nombre numérico", { ...equipo, nombre: 8 }],
    ["integrantes como texto", { ...equipo, integrantes: ["2"] }],
    ["integrantes que no son array", { ...equipo, integrantes: 2 }],
    ["coste NaN", { ...equipo, coste: NaN }],
    ["coste infinito", { ...equipo, coste: Infinity }],
    ["potencia negativa", { ...equipo, potencia: -1 }],
    ["roles con números", { ...equipo, roles: [7] }],
    ["sin roles", { id: 83, usuarioId: 8, nombre: "Guardia", integrantes: [2, 4], coste: 70, potencia: 150 }],
  ])("rechaza %s", (_caso, dato) => {
    expect(esEquipo(dato)).toBe(false);
    expect(interpretarEquipo(dato)).toEqual({ ok: false, error: "Respuesta inválida" });
  });

  it("crearEquipo devuelve el equipo cuando el JSON cumple el tipo", async () => {
    responder(201, equipo);
    await expect(crearEquipo("token", { nombre: "Guardia", integrantes: [2, 4] })).resolves.toEqual(equipo);
  });

  it("crearEquipo distingue un fallo de formato (ErrorFormato, sin status) de un rechazo HTTP", async () => {
    responder(201, { ...equipo, coste: "70" });
    const formato = await crearEquipo("token", { nombre: "Guardia", integrantes: [2, 4] }).catch((e: unknown) => e);
    expect(formato).toBeInstanceOf(ErrorFormato);
    expect((formato as Error).message).toBe("Respuesta inválida");
    expect((formato as { status?: number }).status).toBeUndefined();

    responder(400, { error: { codigo: "HTTP_400", mensaje: "Héroe inexistente" } });
    const http = await crearEquipo("token", { nombre: "Guardia", integrantes: [2, 99] }).catch((e: unknown) => e);
    expect(http).toBeInstanceOf(ErrorApi);
    expect(http).not.toBeInstanceOf(ErrorFormato);
    expect((http as ErrorApi).status).toBe(400);
  });

  it("listarEquipos rechaza la lista si un solo equipo es inválido", async () => {
    responder(200, [equipo, { ...equipo, id: 84, integrantes: [0] }]);
    await expect(listarEquipos("token")).rejects.toBeInstanceOf(ErrorFormato);
  });
});
