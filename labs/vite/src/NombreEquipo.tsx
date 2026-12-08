import { useState, type FormEvent } from "react";

// Formulario no controlado: los valores se leen al enviar con FormData.
export function NombreEquipo() {
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");

  const guardar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const valor = datos.get("nombre");

    // FormData devuelve texto o archivo (File): primero se revisa el tipo, luego el largo.
    if (typeof valor !== "string") {
      setError("Formato inválido.");
      return;
    }
    const limpio = valor.trim();
    if (limpio.length < 3 || limpio.length > 60) {
      setError("El nombre debe tener entre 3 y 60 caracteres.");
      return;
    }
    setError("");
    setNombre(limpio);
  };

  return (
    <form className="formulario" onSubmit={guardar} noValidate>
      <label className="buscador">
        Nombre del equipo
        <input
          name="nombre"
          maxLength={60}
          placeholder="Ej: Escuadrón Alba"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "error-nombre" : undefined}
        />
      </label>
      <button type="submit">Guardar nombre</button>
      {error && (
        <p id="error-nombre" role="alert">
          {error}
        </p>
      )}
      {nombre && !error && (
        <p>
          Nombre guardado: <strong>{nombre}</strong>
        </p>
      )}
    </form>
  );
}
