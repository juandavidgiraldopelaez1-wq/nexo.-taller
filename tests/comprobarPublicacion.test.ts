import { afterEach, describe, expect, it, vi } from "vitest";
import { comprobarPublicacion } from "../scripts/comprobarPublicacion";

// Pruebas del paso 28 con fetch simulado: combinaciones de 200, error HTTP y fallo de red.
afterEach(() => {
  vi.unstubAllGlobals();
});

function simular(frontend: number | null, api: number | null) {
  const urls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      urls.push(url);
      const estado = url.endsWith("/salud") ? api : frontend;
      if (estado === null) throw new TypeError("Failed to fetch");
      return { status: estado };
    }),
  );
  return urls;
}

describe("comprobarPublicacion (paso 28)", () => {
  it("consulta /catalogo y /salud sin duplicar barras y queda lista con 200/200", async () => {
    const urls = simular(200, 200);
    const resultado = await comprobarPublicacion("https://frontend.test/", "https://api.test/api/nexo/v2/");
    expect(resultado).toEqual({ lista: true, frontend: 200, api: 200 });
    expect(urls.sort()).toEqual(["https://api.test/api/nexo/v2/salud", "https://frontend.test/catalogo"]);
  });

  it.each([
    [404, 200],
    [200, 503],
    [null, 200],
    [200, null],
  ])("frontend %s y api %s no está lista y conserva la otra respuesta", async (frontend, api) => {
    simular(frontend, api);
    expect(await comprobarPublicacion("https://frontend.test", "https://api.test/api/nexo/v2")).toEqual({
      lista: false,
      frontend,
      api,
    });
  });
});
