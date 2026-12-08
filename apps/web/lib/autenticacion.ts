import { esObjeto, pedirJSON } from "./http";

export type Credenciales = { usuario: string; clave: string };
export type Rol = "operador" | "coordinador";
export type Usuario = { id: number; usuario: string; rol: Rol };
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };

// Valida los datos externos antes de usarlos: el rol lo asigna el servidor y solo puede ser uno de los dos.
function esUsuario(valor: unknown): valor is Usuario {
  return (
    esObjeto(valor) &&
    typeof valor.id === "number" &&
    typeof valor.usuario === "string" &&
    (valor.rol === "operador" || valor.rol === "coordinador")
  );
}

function esSesion(valor: unknown): valor is Sesion {
  return (
    esObjeto(valor) && typeof valor.token === "string" && typeof valor.expiraEn === "string" && esUsuario(valor.usuario)
  );
}

function comoSesion(datos: unknown): Sesion {
  if (!esSesion(datos)) throw new Error("Respuesta inválida");
  return datos;
}

// POST /auth/registro: crea una cuenta operadora y responde 201 con la sesión.
// Un alias repetido responde 409; campos inválidos, 400.
export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  return comoSesion(await pedirJSON("/auth/registro", { method: "POST", body: JSON.stringify(datos) }));
}

// POST /auth/login: responde 200 con la sesión; credenciales incorrectas, 401.
export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  return comoSesion(await pedirJSON("/auth/login", { method: "POST", body: JSON.stringify(datos) }));
}

// GET /auth/me con Authorization: Bearer. Devuelve el usuario de ese token (con su rol real).
export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  const datos = await pedirJSON("/auth/me", {}, token);
  if (!esUsuario(datos)) throw new Error("Respuesta inválida");
  return datos;
}

// POST /auth/logout: revoca el token y responde 204 sin cuerpo (pedirJSON no lee JSON en un 204).
export async function cerrarSesion(token: string): Promise<void> {
  await pedirJSON("/auth/logout", { method: "POST" }, token);
}