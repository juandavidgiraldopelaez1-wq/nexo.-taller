import { afterEach, describe, expect, it, vi } from "vitest";
import { obtenerMision, obtenerMisionesConToken } from "../apps/web/lib/misionesPropias";
import { consultarMision } from "../apps/web/lib/consultas";
import { ErrorApi } from "../apps/web/lib/http";

// Misiones propias: según la guía de la API v2, una misión publicada por un coordinador solo
// la ve su cuenta, y solo si la petición lleva «Authorization: Bearer <token>».
const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const comun = {
  id: 1,
  nombre: "Apagón en el puerto",
  presupuesto: 100,
  objetivo: 180,
  rolesRequeridos: ["Vanguardia"],
};
const propia = { id: 25, nombre: "holahola", presupuesto: 100, objetivo: 180, rolesRequeridos: ["Control"] };

function responder(status: number, cuerpo: unknown) {
  const fetchFalso = vi.fn(async () => ({ ok: status >= 200 && status < 300, status, json: async () => cuerpo }));
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

const llamada = (fetchFalso: ReturnType<typeof vi.fn>) => {
  const [url, opciones] = fetchFalso.mock.calls[0] as [string, RequestInit];
  return { url, autorizacion: new Headers(opciones.headers).get("Authorization") };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("misiones propias del coordinador", () => {
  it("pide el catálogo con el token y devuelve las comunes más las propias", async () => {
    const fetchFalso = responder(200, { heroes: [], misiones: [comun, propia] });
    await expect(obtenerMisionesConToken("t-123")).resolves.toEqual([comun, propia]);
    expect(llamada(fetchFalso)).toEqual({ url: `${API}/catalogo`, autorizacion: "Bearer t-123" });
  });

  it("pide una misión por id con el token", async () => {
    const fetchFalso = responder(200, propia);
    await expect(obtenerMision(25, "t-123")).resolves.toEqual(propia);
    expect(llamada(fetchFalso)).toEqual({ url: `${API}/misiones/25`, autorizacion: "Bearer t-123" });
  });

  it("una misión ajena o inexistente se rechaza con ErrorApi 404", async () => {
    responder(404, { error: { codigo: "HTTP_404", mensaje: "Recurso inexistente" } });
    await expect(obtenerMision(99, "t-123")).rejects.toMatchObject({ name: "ErrorApi", status: 404 });
    await expect(obtenerMision(99, "t-123")).rejects.toBeInstanceOf(ErrorApi);
  });

  it("el briefing por GraphQL envía el token cuando hay sesión", async () => {
    const fetchFalso = responder(200, {
      data: { mision: { nombre: "holahola", lugar: { nombre: "Puerto" }, heroes: [] } },
    });
    await consultarMision(25, "t-123");
    expect(llamada(fetchFalso).autorizacion).toBe("Bearer t-123");
  });
});
