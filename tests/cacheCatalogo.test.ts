import { describe, expect, it, vi } from "vitest";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo";

// Pruebas del paso 25: deduplicación, invalidación, reintento tras un fallo y pendiente vieja.
describe("caché del catálogo (paso 25)", () => {
  it("dos lecturas simultáneas hacen una sola carga y luego se reutiliza el resultado", async () => {
    const cargar = vi.fn(async () => ["Voltaria"]);
    const cache = crearCacheCatalogo(cargar);
    const [a, b] = await Promise.all([cache.obtener(), cache.obtener()]);
    expect(a).toBe(b);
    await cache.obtener();
    expect(cargar).toHaveBeenCalledTimes(1);
  });

  it("invalidar fuerza una carga nueva", async () => {
    let n = 0;
    const cache = crearCacheCatalogo(async () => ++n);
    expect(await cache.obtener()).toBe(1);
    cache.invalidar();
    expect(await cache.obtener()).toBe(2);
  });

  it("un fallo no queda guardado: la siguiente lectura reintenta", async () => {
    let fallar = true;
    const cache = crearCacheCatalogo(async () => {
      if (fallar) {
        fallar = false;
        throw new Error("red");
      }
      return "ok";
    });
    await expect(cache.obtener()).rejects.toThrow("red");
    expect(await cache.obtener()).toBe("ok");
  });

  it("una petición pendiente invalidada no reemplaza a la caché nueva", async () => {
    let resolver: (valor: string) => void = () => {};
    let llamadas = 0;
    const cache = crearCacheCatalogo(() =>
      ++llamadas === 1 ? new Promise<string>(r => (resolver = r)) : Promise.resolve("nuevo"),
    );
    const viejo = cache.obtener();
    cache.invalidar();
    expect(await cache.obtener()).toBe("nuevo");
    resolver("viejo");
    await viejo;
    expect(await cache.obtener()).toBe("nuevo");
  });
});
