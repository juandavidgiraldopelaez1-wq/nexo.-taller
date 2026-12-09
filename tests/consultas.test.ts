import { afterEach, describe, expect, it, vi } from "vitest";
import { asignarEquipo, consultarMision } from "../apps/web/lib/consultas";
import { ErrorApi, ErrorFormato } from "../apps/web/lib/http";

// Pruebas del paso 22: GraphQL con fetch simulado (consulta, mutación, errors con HTTP 200, HTTP y red).
const URL_GRAPHQL = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql";
const mision = {
  nombre: "Apagón en el puerto",
  lugar: { nombre: "Puerto Cristal" },
  heroes: [{ id: 2, nombre: "Órbita", rol: "Control" }],
};

function responder(status: number, cuerpo: unknown) {
  const fetchFalso = vi.fn(async () => ({ ok: status >= 200 && status < 300, status, json: async () => cuerpo }));
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

function enviado(fetchFalso: ReturnType<typeof vi.fn>) {
  const [url, opciones] = fetchFalso.mock.calls[0] as [string, RequestInit];
  return { url, opciones, cabeceras: new Headers(opciones.headers), cuerpo: JSON.parse(String(opciones.body)) };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GraphQL (paso 22)", () => {
  it("consultarMision envía la consulta con la variable id y devuelve data.mision", async () => {
    const fetchFalso = responder(200, { data: { mision } });
    await expect(consultarMision(1)).resolves.toEqual(mision);
    const { url, opciones, cabeceras, cuerpo } = enviado(fetchFalso);
    expect(url).toBe(URL_GRAPHQL);
    expect(opciones.method).toBe("POST");
    expect(cabeceras.get("Content-Type")).toBe("application/json");
    expect(cuerpo.variables).toEqual({ id: 1 });
    expect(cuerpo.query).toContain("mision(id: $id)");
    expect(cabeceras.get("Authorization")).toBeNull(); // la consulta es pública
  });

  it("asignarEquipo envía input y el token Bearer, y devuelve data.asignarEquipo", async () => {
    const asignacion = { id: 83, equipoId: 71, misionId: 2 };
    const fetchFalso = responder(200, { data: { asignarEquipo: asignacion } });
    await expect(asignarEquipo("token-falso", { equipoId: 71, misionId: 2 })).resolves.toEqual(asignacion);
    const { cabeceras, cuerpo } = enviado(fetchFalso);
    expect(cuerpo.variables).toEqual({ input: { equipoId: 71, misionId: 2 } });
    expect(cuerpo.query).toContain("asignarEquipo(input: $input)");
    expect(cabeceras.get("Authorization")).toBe("Bearer token-falso");
  });

  it("HTTP 200 con errors rechaza con el mensaje y el status de extensions", async () => {
    responder(200, {
      errors: [{ message: "Asignación repetida", extensions: { status: 409, code: "HTTP_409" } }],
      data: null,
    });
    const error = await asignarEquipo("token", { equipoId: 1, misionId: 1 }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ErrorApi);
    expect(error).toMatchObject({ status: 409, message: "Asignación repetida" });
  });

  it("un HTTP fallido sin errors rechaza con su status", async () => {
    responder(503, {});
    await expect(consultarMision(1)).rejects.toMatchObject({ status: 503 });
  });

  it("un fallo de red rechaza con Error sin status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const error = await consultarMision(1).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect((error as { status?: number }).status).toBeUndefined();
  });

  it("data con forma inesperada rechaza con ErrorFormato", async () => {
    responder(200, { data: { mision: { nombre: "Sin lugar", heroes: [] } } });
    await expect(consultarMision(1)).rejects.toBeInstanceOf(ErrorFormato);
  });
});
