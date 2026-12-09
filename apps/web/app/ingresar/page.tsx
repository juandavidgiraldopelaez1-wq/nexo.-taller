import { FormularioAcceso } from "../../components/FormularioAcceso";

// Registro e inicio de sesión contra la API docente. El formulario (cliente) llama a
// iniciarSesion o registrarUsuario y guarda la sesión en el Context, solo en memoria.
export default function Ingresar() {
  return (
    <main className="pagina vista-acceso">
      <div>
        <p className="kicker">Acceso de agentes</p>
        <h1>Ingresar</h1>
        <p className="intro-pagina">
          Entra con tu alias para guardar equipos y asignarlos a misiones. Al recargar la página vuelves a ingresar.
        </p>
      </div>
      <div className="tarjeta-acceso">
        <FormularioAcceso />
      </div>
    </main>
  );
}
