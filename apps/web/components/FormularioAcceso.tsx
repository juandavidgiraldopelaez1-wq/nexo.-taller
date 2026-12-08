"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSesion } from "../context/sesion";
import { iniciarSesion, registrarUsuario } from "../lib/autenticacion";
import { ErrorApi } from "../lib/http";

type Modo = "ingresar" | "registro";
type Errores = { alias?: string; clave?: string };

// Antes de enviar solo se revisa que los campos no estén vacíos (el error aparece junto al campo).
// Las reglas de formato las aplica la API: un alias o una clave inválidos responden 400 y se muestra ese error.
function validar(alias: string, clave: string): Errores {
  const errores: Errores = {};
  if (!alias) errores.alias = "Escribe tu alias.";
  if (!clave) errores.clave = "Escribe tu clave.";
  return errores;
}

// Ruta a la que se vuelve después de ingresar (?volver=/equipos). Solo rutas internas de la app,
// así un enlace externo no puede redirigir a otro sitio. Se navega con el router: la sesión en memoria se conserva.
function rutaDeRegreso(): string {
  const volver = new URLSearchParams(window.location.search).get("volver");
  return volver && volver.startsWith("/") && !volver.startsWith("//") ? volver : "/";
}

// Traduce cada tipo de fallo a un mensaje claro. Un error HTTP trae status; un fallo de red no.
function mensajeDeError(error: unknown, modo: Modo): string {
  if (error instanceof ErrorApi) {
    if (error.status === 401) return `Alias o clave incorrectos (401: ${error.message}).`;
    if (error.status === 409) return `Ese alias ya está registrado (409: ${error.message}). Elige otro o ingresa.`;
    if (error.status === 400) return `Datos inválidos (400: ${error.message}).`;
    if (error.status === 429) return "Demasiados intentos (429). Espera un momento y vuelve a intentar.";
    return `${modo === "ingresar" ? "No pudimos iniciar sesión" : "No pudimos crear la cuenta"}: ${error.message}`;
  }
  if (error instanceof Error && error.message === "Respuesta inválida") {
    return "La API respondió con un formato inesperado. Vuelve a intentar.";
  }
  return "Sin conexión con la API. Revisa tu red y vuelve a intentar.";
}

export function FormularioAcceso() {
  const router = useRouter();
  const { sesion, aviso, guardarSesion } = useSesion();
  const [modo, setModo] = useState<Modo>("ingresar");
  const [alias, setAlias] = useState("");
  const [clave, setClave] = useState("");
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (sesion) {
    return (
      <div className="estado-sesion" role="status">
        <p>
          Conectado como <strong>{sesion.usuario.usuario}</strong> ({sesion.usuario.rol}).
        </p>
        <p>
          Ve a la <Link href="/">campaña</Link> o a <Link href="/equipos">Mis equipos</Link>. Para usar otra cuenta,
          primero pulsa Salir.
        </p>
      </div>
    );
  }

  const cambiarModo = (nuevo: Modo) => {
    setModo(nuevo);
    setErrores({});
    setErrorServidor(null);
  };

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (enviando) return; // mientras espera, no se permite otro envío
    const usuario = alias.trim();
    const encontrados = validar(usuario, clave);
    setErrores(encontrados);
    setErrorServidor(null);
    if (encontrados.alias || encontrados.clave) return;

    setEnviando(true);
    try {
      const datos = { usuario, clave };
      const nueva = modo === "ingresar" ? await iniciarSesion(datos) : await registrarUsuario(datos);
      guardarSesion(nueva); // el token queda solo en memoria (Context)
      setClave("");
      router.push(rutaDeRegreso());
    } catch (error) {
      setErrorServidor(mensajeDeError(error, modo)); // sin sesión nueva: el formulario sigue disponible
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      {aviso && <p role="status">{aviso}</p>}

      <div className="modo-acceso" role="group" aria-label="Tipo de acceso">
        <button type="button" aria-pressed={modo === "ingresar"} onClick={() => cambiarModo("ingresar")}>
          Tengo cuenta
        </button>
        <button type="button" aria-pressed={modo === "registro"} onClick={() => cambiarModo("registro")}>
          Crear cuenta nueva
        </button>
      </div>

      <form className="formulario-acceso" onSubmit={evento => void enviar(evento)} noValidate aria-busy={enviando}>
        <div className="campo">
          <label htmlFor="alias">Alias</label>
          <input
            id="alias"
            autoComplete="username"
            value={alias}
            onChange={evento => setAlias(evento.target.value)}
            aria-invalid={Boolean(errores.alias)}
            aria-describedby={errores.alias ? "error-alias" : "ayuda-alias"}
          />
          {errores.alias ? (
            <p id="error-alias" className="error-campo">
              {errores.alias}
            </p>
          ) : (
            <p id="ayuda-alias" className="ayuda-campo">
              Minúsculas, números, - o _ (3 a 40 caracteres).
            </p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="clave">Clave</label>
          <input
            id="clave"
            type="password"
            autoComplete={modo === "ingresar" ? "current-password" : "new-password"}
            value={clave}
            onChange={evento => setClave(evento.target.value)}
            aria-invalid={Boolean(errores.clave)}
            aria-describedby={errores.clave ? "error-clave" : "ayuda-clave"}
          />
          {errores.clave ? (
            <p id="error-clave" className="error-campo">
              {errores.clave}
            </p>
          ) : (
            <p id="ayuda-clave" className="ayuda-campo">
              Usa una clave exclusiva para NEXO, distinta de tus contraseñas personales (10 a 128 caracteres).
            </p>
          )}
        </div>

        {errorServidor && <p role="alert">{errorServidor}</p>}

        <button type="submit" className="boton-primario" disabled={enviando}>
          {modo === "ingresar" ? (enviando ? "Ingresando…" : "Ingresar") : enviando ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </form>
    </>
  );
}