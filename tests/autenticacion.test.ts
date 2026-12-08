import { afterEach, describe, expect, it, vi } from "vitest";
import { cerrarSesion, iniciarSesion, obtenerUsuarioActual, registrarUsuario } from "../apps/web/lib/autenticacion";

// Pruebas del paso 19 con fetch simulado: éxito, error HTTP, fallo de red y respuesta inválida.
const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const credenciales = { usuario: "alias_prueba", clave: "clave-solo-de-prueba" };
const usuario = { id: 8, usuario: "alias_prueba", rol: "operador" as const };
const sesion = { token: "token-falso", expiraEn: "2030-01-01T00:00:00.000Z", usuario };

function responder(status: number, cuerpo?: unknown) {
  const json = vi.fn(async () => cuerpo);
  const fetchFalso = vi.fn(async () => ({ ok: status >= 200 && status < 300, status, json }));
  vi.stubGlobal("fetch", fetchFalso);
  return { fetchFalso, json };
}

function llamada(fetchFalso: ReturnType<typeof vi.fn>) {
  const [url, opciones] = fetchFalso.mock.calls[0] as [string, RequestInit];
  return { url, opciones, cabeceras: new Headers(opciones.headers) };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("autenticación (paso 19)", () => {
  it("registrarUsuario envía las credenciales como JSON y devuelve la sesión", async () => {
    const { fetchFalso } = responder(201, sesion);
    await expect(registrarUsuario(credenciales)).resolves.toEqual(sesion);
    const { url, opciones, cabeceras } = llamada(fetchFalso);
    expect(url).toBe(`${API}/auth/registro`);
    expect(opciones.method).toBe("POST");
    expect(cabeceras.get("Content-Type")).toBe("application/json");
    expect(JSON.parse(String(opciones.body))).toEqual(credenciales);
  });

  it("iniciarSesion rechaza un 401 con status y el mensaje de la API", async () => {
    responder(401, { error: { codigo: "HTTP_401", mensaje: "Credenciales incorrectas" } });
    await expect(iniciarSesion(credenciales)).rejects.toMatchObject({
      status: 401,
      message: "Credenciales incorrectas",
    });
  });

  it("registrarUsuario rechaza un alias repetido con 409", async () => {
    responder(409, { error: { codigo: "HTTP_409", mensaje: "Alias en uso" } });
    await expect(registrarUsuario(credenciales)).rejects.toMatchObject({ status: 409 });
  });

  it("un fallo de red rechaza con Error sin status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const error = await iniciarSesion(credenciales).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect((error as { status?: number }).status).toBeUndefined();
  });

  it("una sesión con forma inesperada se rechaza como «Respuesta inválida»", async () => {
    responder(200, { token: "x", expiraEn: "2030", usuario: { id: 8, usuario: "alias_prueba", rol: "admin" } });
    const error = await iniciarSesion(credenciales).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe("Respuesta inválida");
    expect((error as { status?: number }).status).toBeUndefined();
  });

  it("obtenerUsuarioActual envía Authorization: Bearer y devuelve el usuario", async () => {
    const { fetchFalso } = responder(200, usuario);
    await expect(obtenerUsuarioActual("token-falso")).resolves.toEqual(usuario);
    const { url, opciones, cabeceras } = llamada(fetchFalso);
    expect(url).toBe(`${API}/auth/me`);
    expect(opciones.method ?? "GET").toBe("GET");
    expect(cabeceras.get("Authorization")).toBe("Bearer token-falso");
  });

  it("cerrarSesion termina con un 204 sin leer JSON", async () => {
    const { fetchFalso, json } = responder(204);
    await expect(cerrarSesion("token-falso")).resolves.toBeUndefined();
    const { url, opciones, cabeceras } = llamada(fetchFalso);
    expect(url).toBe(`${API}/auth/logout`);
    expect(opciones.method).toBe("POST");
    expect(opciones.body).toBeUndefined();
    expect(cabeceras.get("Authorization")).toBe("Bearer token-falso");
    expect(json).not.toHaveBeenCalled();
  });

  it("cerrarSesion con un token revocado rechaza con 401", async () => {
    responder(401, { error: { codigo: "HTTP_401", mensaje: "Inicia sesión" } });
    await expect(cerrarSesion("token-viejo")).rejects.toMatchObject({ status: 401 });
  });
});
