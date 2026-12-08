"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { ErrorApi } from "../lib/http";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, salir } = useSesion();
  const { despachar } = useEquipo();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalir, setErrorSalir] = useState<string | null>(null);
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  // Cierra la sesión en el servidor. Solo si llegó la respuesta se limpian los datos y se muestra el login;
  // un fallo de red deja la sesión abierta y muestra el error para reintentar con el mismo botón.
  const manejarSalir = async () => {
    setSaliendo(true);
    setErrorSalir(null);
    try {
      await salir();
      despachar({ tipo: "vaciar" }); // la formación en curso también es dato privado de la cuenta
      router.push("/ingresar");
    } catch (error) {
      setErrorSalir(
        error instanceof ErrorApi
          ? `No se pudo cerrar la sesión: ${error.message}. Pulsa Salir para reintentar.`
          : "Sin conexión: la sesión sigue abierta en el servidor. Pulsa Salir para reintentar.",
      );
    } finally {
      setSaliendo(false);
    }
  };

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map(enlace => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {/* El rol que llega del servidor decide qué enlaces se ven; la API igual verifica cada permiso. */}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>
            {sesion.usuario.usuario} · {sesion.usuario.rol}
          </span>
          <button
            type="button"
            className="boton-primario"
            onClick={() => void manejarSalir()}
            disabled={saliendo}
            aria-busy={saliendo}
          >
            {saliendo ? "Saliendo…" : "Salir"}
          </button>
          {errorSalir && <p role="alert">{errorSalir}</p>}
        </div>
      ) : (
        <Link
          href={ruta === "/ingresar" ? "/ingresar" : `/ingresar?volver=${encodeURIComponent(ruta)}`}
          className="boton-primario"
        >
          Ingresar
        </Link>
      )}
    </header>
  );
}